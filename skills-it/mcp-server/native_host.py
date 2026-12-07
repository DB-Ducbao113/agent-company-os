"""Receive one user-selected Snapshot Pack over Chrome Native Messaging."""

from argparse import ArgumentParser
import base64
import binascii
import json
from pathlib import Path
import struct
import sys

import snapshots

CHUNK_BYTES = 512 * 1024
FRAME_LIMIT = 1024 * 1024
PREFIX = struct.Struct("=I")


def read_frame(reader):
    prefix = reader.read(PREFIX.size)
    if not prefix:
        return None
    if len(prefix) != PREFIX.size:
        raise snapshots.PackageError("Incomplete Chrome message length.")
    size, = PREFIX.unpack(prefix)
    if not 0 < size <= FRAME_LIMIT:
        raise snapshots.PackageError("Chrome message is outside the supported size.")
    payload = reader.read(size)
    if len(payload) != size:
        raise snapshots.PackageError("Incomplete Chrome message body.")
    value = json.loads(payload)
    if not isinstance(value, dict):
        raise snapshots.PackageError("Chrome message must be an object.")
    return value


def send_frame(writer, message):
    payload = json.dumps(message, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    writer.write(PREFIX.pack(len(payload)))
    writer.write(payload)
    writer.flush()


def receive(store, reader, writer):
    staged = None
    try:
        start = read_frame(reader)
        if start is None:
            return
        size = start.get("size")
        if (start.get("type") != "start" or start.get("version") != 1 or
                type(size) is not int or not 0 < size <= snapshots.MAX_ARCHIVE_BYTES):
            raise snapshots.PackageError("Unsupported transfer or ZIP size.")
        capture_id = snapshots.identifier(start.get("captureId"))
        temp = snapshots.stage_zip(store)
        staged = Path(temp.name)
        received = 0
        with temp:
            send_frame(writer, {"ok": True, "received": 0})
            while received < size:
                chunk = read_frame(reader)
                if chunk is None:
                    return
                if chunk.get("type") != "chunk" or chunk.get("offset") != received:
                    raise snapshots.PackageError("Capture chunks arrived out of order.")
                data = chunk.get("data")
                if not isinstance(data, str):
                    raise snapshots.PackageError("Capture chunk is not Base64 text.")
                block = base64.b64decode(data, validate=True)
                if not 0 < len(block) <= min(CHUNK_BYTES, size - received):
                    raise snapshots.PackageError("Capture chunk exceeds the announced size.")
                temp.write(block)
                received += len(block)
                send_frame(writer, {"ok": True, "received": received})
        finish = read_frame(reader)
        if finish is None:
            return
        if finish.get("type") != "finish":
            raise snapshots.PackageError("Capture transfer is incomplete.")
        result = snapshots.publish_capture(store, staged, expected_id=capture_id)
        send_frame(writer, {"ok": True, "captureId": capture_id, "duplicate": result["duplicate"]})
    except (snapshots.PackageError, binascii.Error, UnicodeError, json.JSONDecodeError) as error:
        send_frame(writer, {"ok": False, "error": str(error)})
    except OSError:
        send_frame(writer, {"ok": False, "error": "Cannot write the local capture store."})
    finally:
        if staged is not None:
            staged.unlink(missing_ok=True)


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--store", required=True, type=Path)
    args = parser.parse_args()
    receive(args.store.resolve(), sys.stdin.buffer, sys.stdout.buffer)


if __name__ == "__main__":
    main()
