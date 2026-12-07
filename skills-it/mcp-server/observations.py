"""Read Studio observation evidence and describe measured motion."""

from bisect import bisect_right
from itertools import groupby, pairwise
import math
import re

from snapshots import PackageError, digest, identifier, json_object, png

SESSION_PATH = re.compile(r"observation/([a-fA-F0-9-]{36})/session\.json\Z")
TIME_TOLERANCE_SECONDS = 0.075
RECT_TOLERANCE_CSS_PX = 0.75
RECT_FIELDS = ("x", "y", "width", "height")
GEOMETRY_WINDOW_MS = 520
GEOMETRY_MAX_SAMPLE_AGE_MS = 260

SCENE_MOTION_PLAN = {
    "evidenceType": "review-guidance",
    "appliesWhen": "A canvas, model viewer, or CSS 3D scene occupies or appears pinned in the viewport.",
    "checkpoints": [
        "Capture two idle frames and include the pinned section entry and exit.",
        "Repeat at least three measured positions down and up. Include initial orientation, first visible turn, first visible separation and the end when observed.",
        "When the observation image budget is limited, prioritize initial, turned-but-assembled, and separated poses. "
        "Use browser_review_playwright.py --frames COUNT --scroll-range START END to review intermediate image pairs and narrow the interval around each change.",
        "With scroll held, try dragging on open space near an edge. Check touch scroll and reduced motion when relevant.",
    ],
    "recordSeparately": [
        "Canvas and parent rects, pin range, and visible title or controls in the overlay.",
        "Projected direction or tilt of the whole object and its screen position, using the same visible landmarks across images.",
        "Relative gaps between the parts. Determine whether turning is already visible while the parts are still together.",
    ],
    "evidenceLimit": "Stationary DOM geometry describes layout. Inspect images for internal motion and use separate evidence for the driver, camera versus object transform, and renderer.",
    "rebuild": "Keep the observed overlay hierarchy in HTML. Reproduce group orientation, screen path, part separation and direct manipulation with separate controls or animation tracks.",
}


def session_ids(archive):
    ids = [match[1] for name in archive.namelist() if (match := SESSION_PATH.fullmatch(name))]
    if not ids:
        raise PackageError("ZIP has no Studio observation session.")
    return sorted(ids)


def object_value(value):
    return value if isinstance(value, dict) else {}


def number(value):
    return value if type(value) in (int, float) and math.isfinite(value) else None


def load_session(archive, session_id):
    session_id = identifier(session_id)
    if session_id not in session_ids(archive):
        raise PackageError("Observation session ID is not in this ZIP.")
    session = json_object(archive, f"observation/{session_id}/session.json")
    ref = object_value(session.get("analysisRef"))
    analysis_id = identifier(ref.get("id"))
    analysis_hash = digest(ref.get("contentHash"))
    digest(session.get("contentHash"))
    analysis = json_object(archive, "analysis.json")
    if analysis.get("id") != analysis_id:
        analysis = json_object(archive, f"analyses/{analysis_id}/analysis.json")
    if (session.get("schemaVersion") != 1 or session.get("id") != session_id
            or analysis.get("schemaVersion") != 1 or analysis.get("id") != analysis_id
            or analysis.get("contentHash") != analysis_hash
            or session.get("documentSessionId") != analysis.get("documentSessionId")):
        raise PackageError("Observation session does not match its analysis reference.")
    for group in ("targets", "tracks", "events", "checkpoints", "gaps"):
        if not isinstance(session.get(group), list):
            raise PackageError(f"Observation is missing {group}.")
    if any(not isinstance(row, dict) for group in ("events", "checkpoints") for row in session[group]):
        raise PackageError("Observation events and checkpoints must be objects.")
    if not session["targets"] or len(session["targets"]) > 50 or len(session["checkpoints"]) > 2000:
        raise PackageError("Observation targets or checkpoint counts are outside the format limits.")
    for group in ("regions", "findings", "evidence", "recommendations"):
        if not isinstance(analysis.get(group), list):
            raise PackageError(f"Page analysis is missing {group}.")
    if any(not isinstance(fact, dict) for fact in analysis["evidence"]):
        raise PackageError("Page evidence must be an object for each measured fact.")
    return analysis, session


def checkpoint_row(mark):
    geometry = object_value(mark.get("geometry"))
    conditions = object_value(mark.get("conditions"))
    viewport = object_value(geometry.get("viewport"))
    return {
        "checkpointId": mark.get("id"), "label": mark.get("label"),
        "observedAtMs": number(mark.get("requestedAtMs")),
        "clock": conditions.get("requestClock"), "mediaTimeSeconds": number(mark.get("mediaTime")),
        "animationPhase": mark.get("animationPhase"), "viewport": viewport,
        "rect": geometry.get("rect"), "imageSha256": mark.get("resourceId"),
        "coverage": object_value(mark.get("coverage")).get("status"),
        "limitations": mark.get("limitations"),
    }


def scroll_video(rows, video, events, target):
    unknown = {"classification": "insufficient-evidence", "evidenceType": "paired-checkpoints"}
    if video is None:
        return {**unknown, "reason": "First observation target has no video metadata."}
    points = []
    for row in rows:
        time = row["mediaTimeSeconds"]
        x = number(row["viewport"].get("scrollY"))
        if x is not None and time is not None and time >= 0 and row["clock"] == "source-monotonic":
            points.append((x, time, row))
    if len(points) < 5:
        return {**unknown, "reason": "Need timed media checkpoints at distinct scroll positions in both directions."}
    clocks = [point[2]["observedAtMs"] for point in points]
    if any(clock is None for clock in clocks) or clocks != sorted(clocks):
        return {**unknown, "reason": "Checkpoint order or source clock is unavailable."}
    dimensions = {tuple(number(point[2]["viewport"].get(field)) for field in ("width", "height", "dpr", "scrollX"))
                  for point in points}
    source_changed = any(event.get("type") == "video" and event.get("nodeKey") == target
                         and event.get("signal") == "source-change" and number(event.get("tMs")) is not None
                         and clocks[0] < event["tMs"] <= clocks[-1] for event in events)
    if len(dimensions) != 1 or None in next(iter(dimensions)) or source_changed:
        return {**unknown, "reason": "Viewport or video source changed between checkpoints."}
    down, up = {}, {}
    directions = []
    for left, right in zip(points, points[1:]):
        if left[0] == right[0]:
            if abs(right[1] - left[1]) > TIME_TOLERANCE_SECONDS:
                return {**unknown, "reason": "Media time changed at a repeated scroll position without reversing direction."}
            continue
        if (right[0] - left[0]) * (right[1] - left[1]) < -abs(right[0] - left[0]) * TIME_TOLERANCE_SECONDS:
            return {**unknown, "reason": "Media time did not increase consistently with the measured scroll range."}
        direction = down if right[0] > left[0] else up
        if not directions or directions[-1] is not direction:
            directions.append(direction)
        if len(directions) > 2:
            return {**unknown, "reason": "Use one descending and one ascending sweep for this comparison."}
        direction.update({left[0]: left[1], right[0]: right[1]})
    shared = sorted(down.keys() & up.keys())
    if len(shared) < 3 or max(down.values()) - min(down.values()) <= TIME_TOLERANCE_SECONDS:
        return {**unknown, "reason": "Need repeated positions and changing media time across descending and ascending sweeps."}
    delta = max(abs(down[position] - up[position]) for position in shared)
    return {
        "classification": "consistent-bidirectional-correlation" if delta <= TIME_TOLERANCE_SECONDS else "direction-dependent-correlation",
        "evidenceType": "paired-checkpoints", "causality": "not-established", "nodeKey": target,
        "observedScrollRangeCssPx": [shared[0], shared[-1]], "maximumDirectionDeltaSeconds": delta,
        "positions": [{"scrollCssPx": position, "downSeconds": down[position], "upSeconds": up[position]}
                      for position in shared],
    }


def scroll_geometry_sweeps(checkpoints, events, gaps):
    """Find stationary sampling windows for one vertical sweep and its return."""
    anchors = []
    last_clock = -1
    dimensions = set()
    scrolls = [(time, event) for event in events if event.get("type") == "scroll"
               and (time := number(event.get("tMs"))) is not None]
    scrolls.sort(key=lambda item: item[0])
    scroll_times = [item[0] for item in scrolls]
    gap_ranges = [(start, end) for gap in gaps if isinstance(gap, dict)
                  and (start := number(gap.get("startMs"))) is not None
                  and (end := number(gap.get("endMs"))) is not None]
    for mark in checkpoints:
        geometry = object_value(mark.get("geometry"))
        viewport = object_value(geometry.get("viewport"))
        at = number(mark.get("sampleAtMs"))
        y = number(viewport.get("scrollY"))
        dims = tuple(number(viewport.get(field)) for field in ("width", "height", "dpr", "scrollX"))
        if (at is None or at <= last_clock or y is None or None in dims
                or object_value(mark.get("conditions")).get("requestClock") != "source-monotonic"):
            return None
        last_clock = at
        dimensions.add(dims)
        start = max(0, at - GEOMETRY_WINDOW_MS)
        preceding = bisect_right(scroll_times, at) - 1
        stable = True
        if preceding >= 0:
            event_time, event = scrolls[preceding]
            start = max(start, event_time + 120)
            stable = event.get("scrollY") == y and event.get("scrollX") == dims[-1]
        if any(start <= end and at >= begin for begin, end in gap_ranges):
            stable = False
        anchors.append((y, at, start if stable else None, mark))
    if len(dimensions) != 1:
        return None
    stops = [(y, list(items)) for y, items in groupby(anchors, key=lambda item: item[0])]
    directions = [right[0] > left[0] for left, right in pairwise(stops)]
    turns = [index for index, (left, right) in enumerate(pairwise(directions), 1) if left != right]
    if len(turns) != 1:
        return None
    turn = turns[0]
    first, second = dict(stops[:turn + 1]), dict(stops[turn:])
    down, up = (first, second) if directions[0] else (second, first)
    shared = sorted(down.keys() & up.keys())
    if len(shared) < 3 or shared[-1] - shared[0] < 64:
        return None
    # Use every stop to check stability, including any stops visited in just one direction.
    return shared, down, up


def motion_snapshot(properties):
    properties = object_value(properties)
    rect = object_value(properties.get("rect"))
    values = tuple(number(rect.get(field)) for field in RECT_FIELDS)
    return None if None in values else (values, properties.get("transform"))


def same_rect(left, right):
    return all(abs(a - b) <= RECT_TOLERANCE_CSS_PX for a, b in zip(left, right))


def stable_geometry(anchors, samples, times, primary):
    snapshots = []
    for _, at, start, mark in anchors:
        if start is None:
            return None
        window = samples[bisect_right(times, start):bisect_right(times, at)]
        if len(window) < 2 or window[-1][0] < at - GEOMETRY_MAX_SAMPLE_AGE_MS or window[-1][0] - window[0][0] < 80:
            return None
        latest = window[-1][1]
        if primary:
            checkpoint = motion_snapshot(mark.get("geometry"))
            if checkpoint is None or not same_rect(checkpoint[0], latest[0]):
                return None
        snapshots.extend(state for _, state in window)
    latest = snapshots[-1]
    if any(not same_rect(state[0], latest[0]) or state[1] != latest[1] for state in snapshots):
        return None
    return latest


def classify_geometry(shared, down, up, position):
    first, last = shared[0], shared[-1]
    delta = max(abs(down[y][0][1] - up[y][0][1]) for y in shared)
    reverse_matches = all(same_rect(down[y][0], up[y][0]) and down[y][1] == up[y][1] for y in shared)
    if not reverse_matches:
        return "direction-dependent", None, delta
    start_y = down[first][0][1]
    slope = (down[last][0][1] - start_y) / (last - first)
    steps = [(right - left, down[right][0][1] - down[left][0][1]) for left, right in pairwise(shared)]
    if all(abs(down[y][0][1] - start_y) <= RECT_TOLERANCE_CSS_PX for y in shared):
        classification = {"sticky": "sticky", "fixed": "fixed"}.get(position, "viewport-stationary")
    elif all(abs(dy + dx) <= max(1.25, 0.015 * dx) for dx, dy in steps):
        classification = "normal-scroll"
    elif all(abs(dy - dx * slope) <= max(1.25, 0.015 * dx) for dx, dy in steps):
        classification = "differential-scroll"
    else:
        return "variable-scroll", None, delta
    return classification, round(slope, 6), delta


def scroll_geometry(session, evidence):
    result = {"evidenceType": "stationary-windows-at-paired-checkpoints", "causality": "not-established"}
    sweeps = scroll_geometry_sweeps(session["checkpoints"], session["events"], session["gaps"])
    if not sweeps:
        return {**result, "status": "insufficient-evidence",
                "reason": "Need ordered source-clock checkpoints at the same viewport and at least three repeated positions spanning 64 CSS px."}
    shared, down, up = sweeps
    # Bound the response while classifying against all observed stops.
    marker_count = min(len(shared), 9)
    markers = [shared[round(index * (len(shared) - 1) / (marker_count - 1))] for index in range(marker_count)]
    layouts = {fact["nodeKey"]: object_value(fact.get("value")).get("position")
               for fact in evidence if fact.get("property") == "layout" and isinstance(fact.get("nodeKey"), str)}
    targets = [key for key in session["targets"] if isinstance(key, str)]
    tracks = {track["nodeKey"]: track["samples"] for track in session["tracks"] if isinstance(track, dict)
              and isinstance(track.get("nodeKey"), str) and isinstance(track.get("samples"), list)}
    layers = []
    for key in targets[:12]:
        samples = [(at, state) for sample in tracks.get(key, []) if isinstance(sample, dict)
                   and (at := number(sample.get("tMs"))) is not None
                   and (state := motion_snapshot(sample.get("properties"))) is not None]
        samples.sort(key=lambda sample: sample[0])
        times = [sample[0] for sample in samples]
        states = [{y: stable_geometry(anchors, samples, times, key == session["targets"][0])
                   for y, anchors in sweep.items()} for sweep in (down, up)]
        layer = {"nodeKey": key, "cssPosition": layouts.get(key)}
        if any(state is None for sweep in states for state in sweep.values()):
            layers.append({**layer, "classification": "insufficient-evidence",
                           "reason": "A checkpoint lacks a stable sample window for this layer."})
            continue
        down_states, up_states = states
        classification, rate, delta = classify_geometry(shared, down_states, up_states, layouts.get(key))
        transforms = [state[1] for sweep in states for state in sweep.values()]
        varies = len(set(transforms)) > 1 if all(isinstance(value, str) for value in transforms) else None
        layers.append({**layer, "classification": classification, "viewportYPerScrollCssPx": rate,
                       "maximumDirectionDeltaCssPx": round(delta, 3),
                       "transformVaries": varies,
                       "positions": [{"scrollCssPx": y,
                                      "downRect": dict(zip(RECT_FIELDS, down_states[y][0])),
                                      "upRect": dict(zip(RECT_FIELDS, up_states[y][0]))} for y in markers]})
    status = "measured" if any(layer["classification"] != "insufficient-evidence" for layer in layers) else "insufficient-evidence"
    return {**result, "status": status, "pairedPositionCount": len(shared), "layersOmitted": max(0, len(targets) - 12),
            "observedScrollRangeCssPx": [shared[0], shared[-1]], "layers": layers}


def scene_motion_review(evidence, targets, rows, scroll):
    canvas = {fact.get("nodeKey") for fact in evidence if fact.get("api") == "HTMLCanvasElement"
              and fact.get("property") == "backingSize" and isinstance(fact.get("nodeKey"), str)}
    selected = [key for key in targets[:12] if isinstance(key, str) and key in canvas]
    if not selected:
        return None

    viewport = rows[0]["viewport"] if rows else {}
    width, height = number(viewport.get("width")), number(viewport.get("height"))
    layers = {layer["nodeKey"]: layer for layer in scroll.get("layers", [])}
    surfaces = []
    for key in selected:
        layer = layers.get(key, {})
        positions = layer.get("positions", [])
        layout = layer.get("classification", "insufficient-evidence")
        placement = "insufficient-evidence"
        if positions and width is not None and height is not None and width > 0 and height > 0:
            fills_viewport = all(same_rect(tuple(position[direction][field] for field in RECT_FIELDS),
                                           (0, 0, width, height))
                                 for position in positions for direction in ("downRect", "upRect"))
            placement = ("stationary-full-viewport"
                         if fills_viewport and layout in ("sticky", "fixed", "viewport-stationary")
                         else "other-observed-placement")
        surface = {"nodeKey": key, "placement": placement, "layoutClassification": layout,
                   "checkedPairedPositions": len(positions), "internalMotion": "unverified"}
        if key == targets[0]:
            surface["checkpointsWithImages"] = [row["checkpointId"] for row in rows
                                               if row["imageSha256"] and isinstance(row["checkpointId"], str)][:24]
        surfaces.append(surface)

    return {"evidenceType": "canvas-metadata-and-scroll-geometry",
            "surfaces": surfaces, "renderer": "unverified", "plan": SCENE_MOTION_PLAN}


def summary(archive, session_id, offset, limit):
    if offset < 0 or not 1 <= limit <= 60:
        raise PackageError("Use a nonnegative checkpoint offset and a limit between 1 and 60.")
    ids = session_ids(archive)
    if session_id is None and len(ids) > 1:
        return {"sessionIds": ids, "selectionRequired": True}
    analysis, session = load_session(archive, session_id or ids[0])
    target = session["targets"][0]
    video = next((fact for fact in analysis["evidence"] if fact.get("nodeKey") == target
                  and fact.get("property") == "videoMetadata" and fact.get("api") == "HTMLVideoElement"), None)
    rows = [checkpoint_row(mark) for mark in session["checkpoints"]]
    measured = {"borderBox", "layout", "typography", "cssDepth", "backingSize", "animationDeclaration", "animations"}
    structure = [fact for fact in analysis["evidence"] if fact.get("property") in measured]
    end = min(offset + limit, len(rows))
    geometry = scroll_geometry(session, analysis["evidence"])
    scene = scene_motion_review(analysis["evidence"], session["targets"], rows, geometry)
    return {
        "sessionId": session["id"], "sessionIds": ids, "analysisId": analysis["id"],
        "sourceUrl": analysis.get("url"), "targets": session["targets"],
        "elapsedMs": session.get("elapsedMs"), "environment": session.get("environment"),
        "coverage": session.get("coverage"), "gapCount": len(session["gaps"]),
        "videoMetadata": None if video is None else video.get("value"),
        "scrollVideo": scroll_video(rows, video, session["events"], target),
        "scrollGeometry": geometry,
        **({"sceneMotionReview": scene} if scene is not None else {}),
        "regions": analysis["regions"][:30], "findings": analysis["findings"][:30], "structureEvidence": structure[:36],
        "checkpoints": rows[offset:end], "nextCheckpointOffset": end if end < len(rows) else None,
    }


def checkpoint_image(archive, session_id, checkpoint_id):
    _, session = load_session(archive, session_id)
    checkpoint_id = identifier(checkpoint_id)
    marks = [entry for entry in session["checkpoints"] if entry.get("id") == checkpoint_id]
    if len(marks) != 1:
        raise PackageError("Checkpoint ID does not identify one checkpoint in this session.")
    if marks[0].get("resourceId") is None:
        raise PackageError("This checkpoint carries measurements without an image.")
    expected_hash = digest(marks[0].get("resourceId"))
    return png(archive, f"observation/{session_id}/checkpoints/{checkpoint_id}.png", expected_hash)
