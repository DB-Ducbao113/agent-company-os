"""Open verified Skills IT exports without extracting or running their contents."""

from contextlib import contextmanager
from hashlib import sha256
import json
import os
from pathlib import Path, PurePosixPath
import re
import stat
import struct
from tempfile import NamedTemporaryFile
from zipfile import BadZipFile, ZIP_DEFLATED, ZIP_STORED, ZipFile

MAX_DATA_BYTES = 128 * 1024 * 1024
MAX_ARCHIVE_BYTES = MAX_DATA_BYTES + 2 * 1024 * 1024
MAX_ENTRIES = 2000
SAFE_ID = re.compile(r"[a-zA-Z0-9_-]{1,120}\Z")
DIGEST = re.compile(r"[a-f0-9]{64}\Z")


class PackageError(ValueError):
    pass


def identifier(value):
    if not isinstance(value, str) or not SAFE_ID.fullmatch(value):
        raise PackageError("Invalid capture or report ID.")
    return value


def digest(value):
    if not isinstance(value, str) or not DIGEST.fullmatch(value):
        raise PackageError("Invalid SHA-256 value in package metadata.")
    return value


def default_store():
    return Path(os.environ.get("LOCALAPPDATA", Path.home() / ".local" / "share")) / "RebuildLens" / "mcp"


def inbox_file(inbox, name):
    if not name.endswith(".zip") or name in {".zip", "..zip"} or any(c in name for c in "/\\:\x00"):
        raise PackageError("Choose a ZIP by filename inside the configured inbox.")
    path = inbox / name
    if path.resolve().parent != inbox or not path.is_file():
        raise PackageError("ZIP was not found in the configured inbox.")
    return path


def safe_entry(name):
    parts = name.split("/")
    return (
        all(part and part not in {".", ".."} for part in parts)
        and not PurePosixPath(name).is_absolute()
        and not any(c in name for c in "\\:\x00")
    )


@contextmanager
def open_pack(path):
    try:
        if not path.is_file() or path.stat().st_size > MAX_ARCHIVE_BYTES:
            raise PackageError("ZIP is missing or exceeds the archive limit.")
        with ZipFile(path) as archive:
            entries = archive.infolist()
            names = {entry.filename for entry in entries}
            if len(entries) > MAX_ENTRIES or sum(entry.file_size for entry in entries) > MAX_DATA_BYTES:
                raise PackageError("ZIP exceeds the Skills IT entry or size limit.")
            if len({name.casefold() for name in names}) != len(entries) or any(
                not safe_entry(entry.orig_filename)
                or entry.flag_bits & 1
                or stat.S_ISLNK(entry.external_attr >> 16)
                or entry.compress_type not in (ZIP_STORED, ZIP_DEFLATED)
                for entry in entries
            ):
                raise PackageError("ZIP contains unsupported, duplicate or unsafe entries.")
            yield archive
    except (BadZipFile, RuntimeError, UnicodeError, RecursionError, EOFError, json.JSONDecodeError) as error:
        raise PackageError("ZIP or its metadata is malformed.") from error


def read_entry(archive, name):
    try:
        return archive.read(name)
    except KeyError as error:
        raise PackageError(f"ZIP is missing {name}.") from error


def json_object(archive, name):
    value = json.loads(read_entry(archive, name).decode("utf-8"),
                       object_pairs_hook=unique_fields, parse_constant=reject_constant)
    if not isinstance(value, dict):
        raise PackageError(f"{name} must contain a JSON object.")
    return value


def unique_fields(pairs):
    result = dict(pairs)
    if len(result) != len(pairs):
        raise PackageError("Duplicate JSON field in package metadata.")
    return result


def reject_constant(value):
    raise PackageError(f"Unsupported JSON value {value}.")


def png(archive, name, expected_digest=None, dimensions=None):
    data = read_entry(archive, name)
    if len(data) < 33 or data[:16] != b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR":
        raise PackageError(f"{name} is not a PNG.")
    width, height = struct.unpack_from(">II", data, 16)
    if not width or not height or (dimensions and (width, height) != dimensions):
        raise PackageError(f"{name} dimensions disagree with the capture.")
    if expected_digest and sha256(data).hexdigest() != expected_digest:
        raise PackageError(f"{name} SHA-256 disagrees with the capture.")
    return data


def visual_evidence(row, screenshot):
    viewport = row.get("viewport") or {}
    environment = row.get("environment")
    readiness = row.get("readiness")
    environment = environment if isinstance(environment, dict) else {}
    readiness = readiness.get("status") if isinstance(readiness, dict) else None
    reasons = []
    if screenshot is None:
        reasons.append("screenshot-missing")
    elif screenshot["partial"]:
        reasons.append("partial-capture")
    if row["schemaVersion"] == 1:
        reasons.append("metadata-unknown")
    elif readiness != "stable":
        reasons.append("readiness-not-stable")
    shot = screenshot or {}
    return {
        "status": "diagnostic" if screenshot is None else "reference-only" if reasons else "requires-pair-preflight",
        "singleCaptureReasons": reasons,
        "viewportCss": {key: viewport.get(key) for key in ("width", "height")},
        "dpr": viewport.get("dpr"),
        "zoomFactor": environment.get("zoomFactor"),
        "clipCss": shot.get("clipCss"),
        "cropBitmap": {"width": shot["cropBitmapWidth"], "height": shot["cropBitmapHeight"]} if screenshot else None,
        "bitmapScale": {"x": shot.get("scaleX"), "y": shot.get("scaleY")} if screenshot else None,
        "readiness": readiness,
    }


def capture_appearance(archive, capture_id):
    if "assets.json" not in archive.namelist():
        return None
    manifest = json_object(archive, "assets.json")
    appearance = manifest.get("appearance")
    if appearance is None:
        return None
    if (manifest.get("captureId") != capture_id or not isinstance(appearance, dict)
            or type(appearance.get("schemaVersion")) is not int or appearance["schemaVersion"] != 1
            or not isinstance(appearance.get("layers"), list) or len(appearance["layers"]) > 12
            or type(appearance.get("omittedLayers")) is not int or appearance["omittedLayers"] < 0):
        raise PackageError("Invalid capture appearance metadata or capture ID.")
    # Derived metadata is page data. Bound the result independently of the ZIP size.
    if len(json.dumps(appearance, ensure_ascii=False).encode("utf-8")) > 384 * 1024:
        raise PackageError("Capture appearance metadata exceeds its size limit.")
    return appearance


def capture_summary(archive, verify_image=False, expected_id=None, include_visual_evidence=False):
    public = json_object(archive, "capture.json")
    row = public
    if public.get("kind") == "legacy-capture":
        row = public.get("record")
        if (public.get("viewVersion") != 1 or public.get("sourceSchemaVersion") != 1
                or not isinstance(row, dict) or row.get("schemaVersion") != 1
                or public.get("id") != row.get("id")):
            raise PackageError("Invalid legacy capture metadata.")
    schema = row.get("schemaVersion")
    if type(schema) is not int or schema not in (1, 2):
        raise PackageError("Unsupported Skills IT capture schema.")
    capture_id = identifier(row.get("id"))
    if expected_id is not None and capture_id != expected_id:
        raise PackageError("ZIP does not match the expected capture ID.")
    if schema == 1 and public.get("contentHash") is None:
        raise PackageError("Legacy ZIP is missing verified metadata. Re-export the capture from Studio.")
    content_hash = digest(public.get("contentHash"))
    screenshot = row.get("screenshot")
    selection, viewport = row.get("selection"), row.get("viewport")
    if schema == 1:
        selection = {} if selection is None else selection
        viewport = {} if viewport is None else viewport
        if isinstance(screenshot, dict) and screenshot.get("resourceId") is None:
            screenshot = None
    if not isinstance(selection, dict) or not isinstance(viewport, dict):
        raise PackageError("Capture selection or viewport is missing.")
    status = "diagnostic"
    if screenshot is not None:
        if not isinstance(screenshot, dict) or type(screenshot.get("partial")) is not bool:
            raise PackageError("Invalid screenshot metadata.")
        digest(screenshot.get("resourceId"))
        dimensions = (screenshot.get("cropBitmapWidth"), screenshot.get("cropBitmapHeight"))
        if any(type(side) is not int or side <= 0 for side in dimensions):
            raise PackageError("Invalid screenshot dimensions.")
        if verify_image:
            png(archive, "reference.png", screenshot["resourceId"], dimensions)
        status = "partial" if screenshot["partial"] else "complete"
    elif "reference.png" in archive.namelist():
        raise PackageError("Unexpected reference.png in a diagnostic capture.")
    result = {
        "captureId": capture_id,
        "contentHash": content_hash,
        "schemaVersion": schema,
        "status": status,
        "title": row.get("title"),
        "url": row.get("url"),
        "viewport": {key: viewport.get(key) for key in ("width", "height", "dpr")},
        "selection": {key: selection.get(key) for key in ("tag", "rect", "nodeCount")},
        "screenshot": screenshot,
        "readiness": (row.get("readiness") or {}).get("status") if isinstance(row.get("readiness"), dict) else None,
    }
    if include_visual_evidence:
        result["visualEvidence"] = visual_evidence(row, screenshot)
    return result


def verify_capture(archive, expected_id=None):
    summary = capture_summary(archive, verify_image=True, expected_id=expected_id)
    if not read_entry(archive, "rebuild.md").decode("utf-8").strip():
        raise PackageError("ZIP contains an empty rebuild brief.")
    return summary


def capture_path(store, capture_id):
    return store / f"capture-{identifier(capture_id)}.zip"


def stage_zip(store):
    store.mkdir(parents=True, exist_ok=True)
    return NamedTemporaryFile(prefix="incoming-", suffix=".zip.part", dir=store, delete=False)


def publish_capture(store, staged, expected_id=None):
    with open_pack(staged) as archive:
        result = verify_capture(archive, expected_id=expected_id)
    target = capture_path(store, result["captureId"])
    try:
        os.link(staged, target)
    except FileExistsError:
        with open_pack(target) as archive:
            existing = verify_capture(archive, expected_id=result["captureId"])
        if existing["contentHash"] != result["contentHash"]:
            raise PackageError("Capture ID already exists with different content.")
        return {**existing, "duplicate": True}
    return {**result, "duplicate": False}


def recent_captures(store, limit):
    if not 1 <= limit <= 30:
        raise PackageError("Use a capture list limit between 1 and 30.")
    captured = []
    for path in store.glob("capture-*.zip"):
        try:
            captured.append((path.stat().st_mtime_ns, path))
        except FileNotFoundError:
            continue
    result = []
    for _, path in sorted(captured, reverse=True):
        try:
            with open_pack(path) as archive:
                result.append(capture_summary(archive, expected_id=path.stem.removeprefix("capture-")))
        except PackageError:
            continue
        if len(result) == limit:
            break
    return result


def import_capture(store, source):
    temp = stage_zip(store)
    staged = Path(temp.name)
    try:
        with temp, source.open("rb") as stream:
            remaining = MAX_ARCHIVE_BYTES
            while chunk := stream.read(1024 * 1024):
                remaining -= len(chunk)
                if remaining < 0:
                    raise PackageError("ZIP exceeds the archive limit.")
                temp.write(chunk)
        return publish_capture(store, staged)
    finally:
        staged.unlink(missing_ok=True)
