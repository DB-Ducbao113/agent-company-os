"""Read Studio's exported comparison evidence and its existing qualification status."""

from typing import Literal

from snapshots import PackageError, digest, identifier, json_object, png

ComparisonImage = Literal["reference", "candidate", "overlay", "diff"]


def dimensions(analysis):
    keys = ("width", "height", "unionPixelCount", "changedPixelCount")
    width, height, union, changed = (analysis.get(key) for key in keys)
    if (any(type(value) is not int for value in (width, height, union, changed))
            or not (0 < width <= 8192 and 0 < height <= 8192
                    and 0 <= changed <= union <= width * height <= 8000000 and union > 0)):
        raise PackageError("Invalid Studio comparison dimensions or pixel counts.")
    ratio, mae = analysis.get("changedPixelRatio"), analysis.get("meanAbsoluteError")
    if (type(ratio) not in (int, float) or type(mae) not in (int, float)
            or not 0 <= mae <= 255 or abs(ratio - changed / union) > 1e-9):
        raise PackageError("Invalid Studio comparison metrics.")
    return width, height


def read_report(archive):
    bundle = json_object(archive, "comparison.json")
    review = json_object(archive, "review.json")
    pair, analysis = bundle.get("comparison"), bundle.get("analysis")
    if (bundle.get("schemaVersion") != 1 or review.get("schemaVersion") != 1
            or not isinstance(pair, dict) or pair.get("schemaVersion") != 1):
        raise PackageError("Unsupported Studio repair ZIP schema.")
    pair_id = identifier(pair.get("id"))
    if review.get("comparisonId") != pair_id:
        raise PackageError("The review does not refer to the comparison in this ZIP.")
    identifier(review.get("id"))
    digest(review.get("contentHash"))
    digest(pair.get("contentHash"))
    ids = []
    for role in ("reference", "candidate"):
        source = pair.get(role)
        if not isinstance(source, dict):
            raise PackageError("A comparison capture reference is missing.")
        ids.append(identifier(source.get("captureId")))
        digest(source.get("contentHash"))
    if ids[0] == ids[1]:
        raise PackageError("A comparison requires two different captures.")
    reasons = pair.get("reasons")
    status = pair.get("status")
    if not isinstance(reasons, list) or not all(isinstance(reason, str) and reason for reason in reasons):
        raise PackageError("Invalid comparison reasons.")
    if not {"reference.png", "candidate.png"} <= set(archive.namelist()):
        raise PackageError("Studio repair ZIP is missing a source image.")
    if status == "comparable":
        recipe = pair.get("recipe")
        if (reasons or pair.get("stateConfirmed") is not True or not isinstance(analysis, dict)
                or not isinstance(recipe, dict) or analysis.get("algorithmVersion") != recipe.get("algorithmVersion")
                or not {"diff.png", "overlay.png"} <= set(archive.namelist())):
            raise PackageError("Comparable Studio repair ZIP is missing eligible comparison evidence.")
        dimensions(analysis)
    elif status == "reference-only":
        if not reasons or analysis is not None or {"diff.png", "overlay.png"} & set(archive.namelist()):
            raise PackageError("Reference-only report cannot contain pixel metrics or difference images.")
    else:
        raise PackageError("Unsupported Studio comparison status.")
    if not isinstance(review.get("checklist"), list) or not isinstance(review.get("issues"), list):
        raise PackageError("Studio review checklist or issues are missing.")
    return pair, analysis, review


def summary(archive, offset, limit):
    if offset < 0 or not 1 <= limit <= 10:
        raise PackageError("Use a nonnegative issue offset and a limit between 1 and 10.")
    pair, analysis, review = read_report(archive)
    issues = review["issues"]
    end = min(offset + limit, len(issues))
    return {
        "comparisonId": pair["id"],
        "comparisonHash": pair["contentHash"],
        "status": pair["status"],
        "reasons": pair["reasons"],
        "reference": pair["reference"],
        "candidate": pair["candidate"],
        "analysis": analysis,
        "reviewId": review["id"],
        "reviewStatus": review.get("status"),
        "acceptance": review.get("acceptance"),
        "checklist": review["checklist"],
        "notes": review.get("notes"),
        "issues": issues[offset:end],
        "nextIssueOffset": end if end < len(issues) else None,
    }


def image(archive, kind: ComparisonImage):
    pair, analysis, _ = read_report(archive)
    if kind in ("overlay", "diff"):
        if analysis is None:
            reasons = ", ".join(pair["reasons"])
            raise PackageError(f"Studio marked this pair reference-only ({reasons}). Request a source image instead.")
        return png(archive, kind + ".png", dimensions=dimensions(analysis))
    return png(archive, kind + ".png")
