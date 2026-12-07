"""Inventory browser image candidates and save explicitly selected raster references."""

import argparse
import hashlib
import io
import json
import sys
from pathlib import Path
from urllib.error import URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen


IMAGE_INVENTORY = """nodes => nodes.filter(node => node instanceof HTMLImageElement).map(img => ({
  alt: img.alt,
  currentSrc: img.currentSrc || null,
  src: img.src || null,
  srcset: img.getAttribute('srcset'),
  lazySrc: img.getAttribute('data-src'),
  lazySrcset: img.getAttribute('data-srcset'),
  link: img.closest('a[href]')?.href ?? null,
  naturalWidth: img.naturalWidth,
  naturalHeight: img.naturalHeight,
  sources: [...(img.closest('picture')?.querySelectorAll('source') ?? [])].map(source => ({
    srcset: source.getAttribute('srcset'),
    lazySrcset: source.getAttribute('data-srcset'),
    media: source.media,
    type: source.type,
  })),
}))"""


def http_url(value):
    if not isinstance(value, str):
        raise ValueError("URL must be a string")
    parsed = urlsplit(value)
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        raise ValueError("Expected an HTTP(S) URL without credentials")
    if parsed.username is not None or parsed.password is not None:
        raise ValueError("Expected an HTTP(S) URL without credentials")
    return value


def inventory(args):
    from playwright.sync_api import Error, sync_playwright

    try:
        with sync_playwright() as playwright, playwright.chromium.launch(channel=args.channel) as browser:
            page = browser.new_page(viewport={"width": args.width, "height": args.height})
            response = page.goto(http_url(args.page_url), wait_until="domcontentloaded")
            if response is None or not response.ok:
                status = response.status if response else "no response"
                raise ValueError(f"Cannot open the source page ({status})")
            for selector in args.click:
                page.locator(selector).click()
            if args.ready:
                page.locator(args.ready).first.wait_for()
            images = page.locator(args.selector)
            images.first.wait_for(state="attached")
            result = {
                "pageUrl": page.url,
                "title": page.title(),
                "viewport": page.viewport_size,
                "images": images.evaluate_all(IMAGE_INVENTORY),
            }
    except Error as error:
        raise ValueError(f"Could not inventory images: {error}") from error
    print(json.dumps(result, indent=2))
    return 0


def read_selection(path):
    selection = json.loads(path.read_text(encoding="utf-8-sig"))
    if not isinstance(selection, list) or not selection:
        raise ValueError("Selection must be a non-empty JSON array")
    for item in selection:
        if not isinstance(item, dict):
            raise ValueError("Each selection entry must be an object")
        http_url(item.get("pageUrl"))
        http_url(item.get("assetUrl"))
    return selection


def fetch_raster(url, limit):
    from PIL import Image

    request = Request(url, headers={"Accept": "image/avif,image/webp,image/*,*/*;q=0.1"})
    with urlopen(request, timeout=30) as response:
        final_url = http_url(response.geturl())
        content_type = response.headers.get_content_type()
        payload = response.read(limit + 1)
    if len(payload) > limit:
        raise ValueError("Response exceeds the download byte limit")

    with Image.open(io.BytesIO(payload)) as image:
        image.verify()
    with Image.open(io.BytesIO(payload)) as image:
        image.load()
        width, height = image.size
        orientation = image.getexif().get(274, 1)
        if orientation in (5, 6, 7, 8):
            width, height = height, width
        file_format = image.format

    digest = hashlib.sha256(payload).hexdigest()
    return payload, {
        "finalUrl": final_url,
        "contentType": content_type,
        "width": width,
        "height": height,
        "format": file_format,
        "orientation": orientation,
        "bytes": len(payload),
        "sha256": digest,
        "file": f"{digest}.{file_format.lower()}",
    }


def save(args):
    from PIL import Image

    selection = read_selection(args.selection)
    args.output.mkdir(parents=True, exist_ok=False)
    results = {}
    for item in selection:
        url = item["assetUrl"]
        if url in results:
            continue
        try:
            payload, result = fetch_raster(url, args.max_mib * 1024 * 1024)
        except (URLError, OSError, SyntaxError, ValueError, Image.DecompressionBombError) as error:
            results[url] = {"error": str(error)}
            continue
        path = args.output / result["file"]
        if not path.exists():
            path.write_bytes(payload)
        results[url] = result
    manifest = [{"source": item, **results[item["assetUrl"]]} for item in selection]
    (args.output / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    failures = sum("error" in record for record in manifest)
    print(f"{len(manifest) - failures} decoded, {failures} failed. Manifest: {args.output / 'manifest.json'}")
    return 1 if failures else 0


def positive_int(value):
    number = int(value)
    if number < 1:
        raise argparse.ArgumentTypeError("Expected a positive integer")
    return number


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    discover = commands.add_parser("inventory", help="Inspect candidate URLs in the rendered HTML")
    discover.add_argument("page_url")
    discover.add_argument("--selector", default="img", help="Selector matching image elements")
    discover.add_argument("--click", action="append", default=[], help="Click a unique control before inventory")
    discover.add_argument("--ready", help="Wait for a visible gallery selector after opening the page")
    discover.add_argument("--channel", default="chrome")
    discover.add_argument("--width", type=positive_int, default=1600)
    discover.add_argument("--height", type=positive_int, default=1000)
    discover.set_defaults(run=inventory)
    collect = commands.add_parser("save", help="Download and validate a JSON list of selected raster URLs")
    collect.add_argument("selection", type=Path)
    collect.add_argument("output", type=Path, help="New output directory for files and manifest")
    collect.add_argument("--max-mib", type=positive_int, default=25, help="Download limit per response")
    collect.set_defaults(run=save)
    args = parser.parse_args()
    try:
        return args.run(args)
    except (OSError, ValueError) as error:
        print(str(error), file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
