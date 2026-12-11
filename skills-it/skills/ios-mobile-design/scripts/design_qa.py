#!/usr/bin/env python3
"""Validate proposed flows and audit explicitly measured UI geometry."""
import argparse
import json
import math
from pathlib import Path
from collections import deque

ROOT = Path(__file__).resolve().parents[1]

def read(path):
    return json.loads(Path(path).read_text())

def validate_flows(data, reference_ids):
    issues = []
    ids = set()
    for flow in data["flows"]:
        fid = flow["id"]
        if fid in ids:
            issues.append(f"{fid}: duplicate flow")
        ids.add(fid)
        states = {s["id"]: s for s in flow["states"]}
        if len(states) != len(flow["states"]):
            issues.append(f"{fid}: duplicate state")
        if flow["initial"] not in states:
            issues.append(f"{fid}: unknown initial state")
            continue
        refs = flow["reference_ids"]
        if len(set(refs)) < 3 or set(refs) - reference_ids:
            issues.append(f"{fid}: missing reference evidence")
        edges = {}
        for e in flow["transitions"]:
            key = (e["from"], e["action"])
            if key in edges:
                issues.append(f"{fid}: ambiguous action {key}")
            edges[key] = e["to"]
            if e["from"] not in states or e["to"] not in states:
                issues.append(f"{fid}: unknown transition endpoint")
            elif states[e["from"]]["terminal"]:
                issues.append(f"{fid}: terminal has outgoing edge")
        def reach(start):
            seen, queue = {start}, deque([start])
            while queue:
                src = queue.popleft()
                for (origin, _), dest in edges.items():
                    if origin == src and dest not in seen:
                        seen.add(dest)
                        queue.append(dest)
            return seen
        if set(states) - reach(flow["initial"]):
            issues.append(f"{fid}: unreachable states")
        terminals = {k for k, s in states.items() if s["terminal"]}
        for state in states:
            if not reach(state) & terminals:
                issues.append(f"{fid}: no completion from {state}")
    return issues

def luminance(color):
    if len(color) != 7 or color[0] != "#":
        raise ValueError("expected opaque #RRGGBB")
    rgb = [int(color[i:i+2], 16)/255 for i in (1,3,5)]
    lin = [x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in rgb]
    return sum(x*y for x,y in zip(lin, (.2126,.7152,.0722)))

def contrast(a,b):
    x,y = sorted((luminance(a), luminance(b)))
    return (y+.05)/(x+.05)

def rect(value):
    if not isinstance(value,list) or len(value)!=4 or not all(type(x) in (int,float) and math.isfinite(x) for x in value) or min(value[2:])<=0:
        raise ValueError("invalid rectangle [x,y,width,height]")
    x,y,w,h=value
    return x,y,x+w,y+h

def audit(doc):
    findings=[]
    def add(rule, status, where, detail):
        findings.append(dict(rule=rule,status=status,element=where,detail=detail))
    for screen in doc["screens"]:
        sid=screen["id"]
        start=len(findings)
        viewport=rect(screen["viewport"])
        elements={}
        for el in screen["elements"]:
            eid=el["id"]
            key=f"{sid}/{eid}"
            if eid in elements:
                raise ValueError(f"duplicate element {key}")
            bounds=rect(el["bounds"])
            elements[eid]=(el,bounds)
            if el.get("must_be_visible",False):
                inside=all((bounds[i]>=viewport[i]-.5 if i<2 else bounds[i]<=viewport[i]+.5) for i in range(4))
                add("bounds","PASS" if inside else "FAIL",key,"required visible element inside viewport" if inside else "outside viewport")
            if el.get("interactive",False):
                size=min(el["bounds"][2:])
                add("touch","PASS" if size>=44 else "FAIL",key,f"minimum dimension {size:.1f} pt")
                label=el.get("accessible_label")
                add("label","NOT_VERIFIED" if label is None else ("PASS" if label.strip() else "FAIL"),key,"provided accessibility label; traversal not verified")
            if el.get("text",False):
                clipped=el.get("clipped")
                add("text_clipping","NOT_VERIFIED" if clipped is None else ("FAIL" if clipped else "PASS"),key,"measured text clipping")
                if "foreground" in el and "background" in el:
                    ratio=contrast(el["foreground"],el["background"])
                    target=el.get("min_contrast",4.5)
                    if target not in (3,4.5,7):
                        raise ValueError("invalid contrast threshold")
                    add("contrast","PASS" if ratio>=target else "FAIL",key,f"{ratio:.2f}:1; requires {target}:1")
                else:
                    add("contrast","NOT_VERIFIED",key,"opaque resolved color pair not provided")
                if "font_size" in el and "min_font_size" in el:
                    add("typography","PASS" if el["font_size"]>=el["min_font_size"] else "FAIL",key,"against project typography minimum")
                else:
                    add("typography","NOT_VERIFIED",key,"project typography minimum or measurement absent")
            if el.get("icon",False):
                valid=el.get("icon_rendered")
                add("icon","NOT_VERIFIED" if valid is None else ("PASS" if valid else "FAIL"),key,"runtime icon observation")
        for pair in screen.get("non_overlapping",[]):
            a,b=[elements[k][1] for k in pair]
            overlap=min(a[2],b[2])-max(a[0],b[0])>.5 and min(a[3],b[3])-max(a[1],b[1])>.5
            add("overlap","FAIL" if overlap else "PASS",f"{sid}/{'/'.join(pair)}","declared independent elements")
        for gap in screen.get("gaps",[]):
            a,b=[elements[k][1] for k in (gap["before"],gap["after"])]
            if gap["axis"] not in ("x","y"):
                raise ValueError("invalid gap axis")
            axis=0 if gap["axis"]=="x" else 1
            actual=b[axis]-a[axis+2]
            good=abs(actual-gap["expected"])<=gap.get("tolerance",1)
            add("spacing","PASS" if good else "FAIL",f"{sid}/{gap['before']}→{gap['after']}",f"{actual:.1f} pt; expected {gap['expected']}")
        for group in screen.get("consistent",[]):
            values=[elements[k][0].get(group["field"]) for k in group["elements"]]
            status="NOT_VERIFIED" if any(v is None for v in values) else ("PASS" if all(v==values[0] for v in values) else "FAIL")
            add("consistency",status,sid,group["field"]+": "+str(values))
        observed={f["rule"] for f in findings[start:]}
        for rule in screen.get("required_rules",[]):
            if rule not in observed:
                add(rule,"NOT_VERIFIED",sid,"required rule has no evidence")
    if not findings:
        raise ValueError("no auditable findings")
    return findings

def check_font(root, family):
    """Verify manifest entries and nonempty local font files, not glyph appearance."""
    root=Path(root).resolve()
    manifest=read(root/"FontManifest.json")
    entries=[f["asset"] for item in manifest if item["family"]==family for f in item["fonts"]]
    files=[]
    for asset in entries:
        file=(root/asset).resolve()
        if not file.is_relative_to(root):
            raise ValueError("font asset outside bundle")
        files.append({"asset":asset,"bytes":file.stat().st_size if file.is_file() else 0})
    return {"family":family,"present":bool(files) and all(f["bytes"]>0 for f in files),
            "files":files,"scope":"manifest and file presence; runtime glyph appearance not verified"}

def main():
    p=argparse.ArgumentParser(description=__doc__)
    sub=p.add_subparsers(dest="action",required=True)
    sub.add_parser("flows")
    font=sub.add_parser("font")
    font.add_argument("assets",type=Path); font.add_argument("--family",required=True)
    q=sub.add_parser("audit")
    q.add_argument("input",type=Path); q.add_argument("--output",type=Path,required=True)
    q.add_argument("--require-complete",action="store_true")
    args=p.parse_args()
    if args.action=="font":
        result=check_font(args.assets,args.family)
        print(json.dumps(result,indent=2))
        return int(not result["present"])
    if args.action=="flows":
        data=read(ROOT/"components/flutter/assets/user-flows.json")
        refs={r["id"] for r in read(ROOT/"references/reference-index.json")["records"]}
        issues=validate_flows(data,refs)
        print(json.dumps({"flows":len(data["flows"]),"states":sum(len(f["states"]) for f in data["flows"]),"transitions":sum(len(f["transitions"]) for f in data["flows"]),"issues":issues},indent=2))
        return int(bool(issues))
    doc=read(args.input)
    findings=audit(doc)
    counts={s:sum(f["status"]==s for f in findings) for s in ("PASS","FAIL","NOT_VERIFIED")}
    result={"evidence":doc.get("evidence","unspecified"),"counts":counts,"findings":findings}
    args.output.write_text(json.dumps(result,indent=2)+"\n")
    print(json.dumps(counts))
    return int(counts["FAIL"]>0 or (args.require_complete and counts["NOT_VERIFIED"]>0))

if __name__=="__main__":
    raise SystemExit(main())
