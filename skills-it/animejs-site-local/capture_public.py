"""Capture browser-delivered pages and dependencies of the public Anime.js site."""

import argparse
import base64
import hashlib
import json
import re
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlsplit
from zipfile import ZipFile

from playwright.sync_api import Error, TimeoutError, sync_playwright


ROOT = Path(__file__).resolve().parent
SNAPSHOT = ROOT / 'snapshot'
ORIGIN = 'https://animejs.com'
PAGES = ('/', '/learn', '/documentation', '/editor', '/editor/demo', '/easing-editor', '/animatorkit',
         '/documentation/animation', '/documentation/editor', '/documentation/getting-started')
DATA = {'/documentation/search', '/documentation-demos', '/sponsors/github-sponsors'}
EDITOR_FEATURE = '/editor/unsloppificator'
PUBLISHED = ROOT / 'source/animejs-published-source/animejs-gh-pages-3dc3a3a.zip'


def request_key(url):
    parts = urlsplit(url)
    return parts.path + (f'?{parts.query}' if parts.query else '')


def public_response(response):
    parts = urlsplit(response.url)
    if parts.scheme != 'https' or parts.netloc not in ('animejs.com', 'www.animejs.com'):
        return False
    if response.request.method != 'GET' or response.status != 200:
        return False
    path = parts.path
    return (path.startswith(('/assets/', '/media/', '/documentation/'))
            or (path.rstrip('/') or '/') in PAGES or path in DATA or path == EDITOR_FEATURE)


def persist(objects, response, records):
    key = request_key(response.url)
    if key in records:
        return
    mime = response.headers.get('content-type', 'application/octet-stream')
    if response.request.resource_type == 'media' or mime.startswith(('audio/', 'video/')):
        return  # The byte-verified media archive is loaded by the local server.
    try:
        payload = response.body()
    except Error:
        return
    if not payload:
        return
    digest = hashlib.sha256(payload).hexdigest()
    objects.joinpath(digest).write_bytes(payload)
    records[key] = {'sha256': digest, 'bytes': len(payload), 'type': mime, 'sourceUrl': response.url}


def valid_woff2(payload):
    return payload[:4] == b'wOF2' and len(payload) == int.from_bytes(payload[8:12], 'big')


def recheck_fonts(browser, objects, records):
    pending = [key for key, row in records.items() if urlsplit(key).path.endswith('.woff2')
               and not valid_woff2((objects / row['sha256']).read_bytes())]
    if not pending:
        return
    with browser.new_context() as context:
        page = context.new_page()
        page.goto(ORIGIN + '/', wait_until='domcontentloaded', timeout=30000)
        for key in pending:
            url = records[key]['sourceUrl']
            result = page.evaluate("""async url => {
              const response = await fetch(url, {credentials:'omit',signal:AbortSignal.timeout(10000)});
              const bytes = new Uint8Array(await response.arrayBuffer());
              let value = '';
              for (let i=0;i<bytes.length;i+=16384) value += String.fromCharCode(...bytes.subarray(i,i+16384));
              return {status:response.status, body:btoa(value)};
            }""", url)
            payload = base64.b64decode(result['body'])
            if result['status'] != 200 or not valid_woff2(payload):
                continue
            digest = hashlib.sha256(payload).hexdigest()
            objects.joinpath(digest).write_bytes(payload)
            records[key] = {'sha256': digest, 'bytes': len(payload), 'type': 'font/woff2',
                            'sourceUrl': url, 'transfer': 'Verified Chrome ArrayBuffer'}


def collect_route(browser, route, width, records, objects):
    context = browser.new_context(viewport={'width': width, 'height': 900 if width > 400 else 844},
                                  has_touch=width < 400, is_mobile=width < 400)
    page = context.new_page()
    page.set_default_timeout(5500)
    responses = []
    page.on('response', lambda response: responses.append(response) if public_response(response) else None)
    navigation = page.goto(ORIGIN + route, wait_until='domcontentloaded', timeout=30000)
    outcome = {'route': route, 'status': navigation.status, 'width': width, 'final': page.url}
    page.wait_for_timeout(650)
    if navigation.ok:
        try:
            if route == '/':
                for y in (650, 1100, 1485, 2400, 1485, 650, 0):
                    page.evaluate('y => scrollTo({top:y, behavior:"instant"})', y)
                    page.wait_for_timeout(160)
            if route == '/editor':
                frame = page.locator('iframe[src*="/editor/demo"]').first
                if frame.count():
                    frame.scroll_into_view_if_needed()
                    page.wait_for_timeout(450)
                feature = page.locator('button.carousel-next').first
                if feature.count():
                    feature.scroll_into_view_if_needed()
                    feature.click(timeout=4000)
                    page.wait_for_timeout(450)
            if route == '/documentation' and width > 400:
                button = page.locator('button').filter(has_text=re.compile(r'^\s*Search\s*$')).first
                button.click()
                search = page.get_by_placeholder(re.compile('search documentation', re.I)).first
                with page.expect_response(lambda response: urlsplit(response.url).path == '/documentation/search',
                                          timeout=8000) as fetched:
                    search.fill('timeline')
                outcome['search'] = {'url': fetched.value.url, 'status': fetched.value.status}
            if route in ('/', '/learn', '/editor'):
                page.locator('footer').first.scroll_into_view_if_needed(timeout=3500)
                page.wait_for_timeout(350)
        except TimeoutError:
            outcome['interactionTimeout'] = True
    page.wait_for_timeout(500)
    for response in responses[:]:
        persist(objects, response, records)
    context.close()
    return outcome


def capture_missing_docs(browser, records, objects, visits, *, refresh=False):
    with ZipFile(PUBLISHED) as archive:
        existing = set(archive.namelist())
    with browser.new_context() as context:
        page = context.new_page()
        responses = []
        page.on('response', lambda response: responses.append(response) if public_response(response) else None)
        index = '/documentation' if refresh else '/documentation/editor'
        page.goto(ORIGIN + index, wait_until='domcontentloaded', timeout=30000)
        targets = page.locator('a[href*="/documentation/"]').evaluate_all(
            r"""nodes => [...new Set(nodes.filter(a => a.origin === location.origin)
              .map(a => a.pathname.replace(/\/$/, '')))]""")
        targets = [path for path in targets if path not in records
                   and (refresh or 'anime-gh-pages' + path + '/index.html' not in existing)]
        for offset in range(0, len(targets), 5):
            batch = targets[offset:offset + 5]
            statuses = page.evaluate("""async paths => Promise.all(paths.map(async path => {
              try {
                const response = await fetch(path, {signal: AbortSignal.timeout(10000), credentials: 'omit'});
                await response.arrayBuffer();
                return [path, response.status];
              } catch { return [path, 0]; }
            }))""", batch)
            visits.extend({'route': route, 'status': status, 'mode': 'linked public documentation'}
                          for route, status in statuses)
            for response in responses[:]:
                persist(objects, response, records)
            responses.clear()
            if any(status == 429 for _, status in statuses):
                print('The source requested a lower request rate. Ending this documentation pass.', flush=True)
                break
            if offset and offset % 50 == 0:
                print('Documentation links checked:', min(offset + len(batch), len(targets)), flush=True)
        print('Additional public documentation routes:', len(targets), flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--extend', action='store_true', help='Collect public Editor feature and links missing from the documentation archive')
    parser.add_argument('--route', action='append', default=[], help='Add a public documentation route to the existing snapshot')
    parser.add_argument('--refresh-documentation', action='store_true',
                        help='Collect current public pages linked in the documentation index')
    args = parser.parse_args()
    if any(not route.startswith('/documentation/') for route in args.route):
        parser.error('--route expects a public path under /documentation/')
    objects = SNAPSHOT / 'objects'
    objects.mkdir(parents=True, exist_ok=True)
    extending = args.extend or args.route or args.refresh_documentation
    previous = json.loads((SNAPSHOT / 'manifest.json').read_text(encoding='utf-8')) if extending else {}
    records = previous.get('responses', {})
    visits = previous.get('visits', [])
    with sync_playwright() as playwright, playwright.chromium.launch(channel='chrome') as browser:
        if extending:
            targeted = ([EDITOR_FEATURE] if args.extend else []) + args.route
            routes = [(path, 1440) for path in dict.fromkeys(targeted)]
        else:
            routes = [*((path, 1440) for path in PAGES), ('/', 390), ('/editor', 390)]
        for route, width in routes:
            visit = collect_route(browser, route, width, records, objects)
            visits.append(visit)
            print(route, width, visit['status'], len(records), flush=True)
        if args.extend:
            capture_missing_docs(browser, records, objects, visits)
        if args.refresh_documentation:
            capture_missing_docs(browser, records, objects, visits, refresh=True)
        recheck_fonts(browser, objects, records)
    manifest = {'capturedAt': datetime.now(timezone.utc).isoformat(),
                'visits': visits, 'responses': records}
    temporary = SNAPSHOT / 'manifest.tmp'
    temporary.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    temporary.replace(SNAPSHOT / 'manifest.json')


if __name__ == '__main__':
    main()
