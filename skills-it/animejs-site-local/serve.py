"""Serve the captured public Anime.js frontend on loopback."""

import argparse
import json
import mimetypes
import re
from dataclasses import dataclass
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlsplit
from zipfile import ZipFile

from search_index import page_title, render_results


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / 'source'
SNAPSHOT = ROOT / 'snapshot'
ARCHIVE = SOURCE / 'animejs-published-source/animejs-gh-pages-3dc3a3a.zip'
OFFICIAL = 'https://animejs.com'
ORIGINS = (b'https://animejs.com', b'https://www.animejs.com')
AUTH_PATHS = ('/account', '/login', '/logout', '/checkout', '/billing')
TYPES = {'.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm',
         '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml'}


def mime_for(path):
    return TYPES.get(Path(path).suffix.lower()) or mimetypes.guess_type(path)[0] or 'application/octet-stream'


def key_for(url):
    parts = urlsplit(url)
    path = unquote(parts.path)
    return path + (f'?{parts.query}' if parts.query else '')


@dataclass(frozen=True)
class Asset:
    file: Path
    mime: str

    def read(self):
        return self.file.read_bytes(), self.mime


class Site:
    def __init__(self):
        self.archive = ZipFile(ARCHIVE)
        self.archive_paths = set(self.archive.namelist())
        self.archive_versions = set(re.findall(rb'[?&]v=(\d+)', self.archive.read('anime-gh-pages/index.html')))
        self.latest = {}
        self.exact = {}
        self._index_json(SOURCE / 'animejs-public-assets/manifest.json', 'assets')
        self._index_json(SOURCE / 'animejs-source-extraction/network-sources.json', 'responses')
        capture = json.loads((SNAPSHOT / 'manifest.json').read_text(encoding='utf-8'))
        for url, row in capture['responses'].items():
            self._index(url, Asset(SNAPSHOT / 'objects' / row['sha256'], row['type']))
        self.index = self._documentation()

    def _documentation(self):
        pages = {}
        for member in self.archive_paths:
            if member.startswith('anime-gh-pages/documentation/') and member.endswith('/index.html'):
                path = '/' + member.removeprefix('anime-gh-pages/').removesuffix('/index.html')
                pages[path] = page_title(self.archive.read(member), path)
        for path, asset in self.latest.items():
            if path.startswith('/documentation/') and path != '/documentation/search' and 'text/html' in asset.mime:
                pages[path] = page_title(asset.file.read_bytes(), path)
        return pages

    def _index_json(self, path, column):
        for row in json.loads(path.read_text(encoding='utf-8'))[column]:
            if row.get('file'):
                url = row['url']
                content_type = row.get('mime') or mime_for(urlsplit(url).path)
                self._index(url, Asset(path.parent / row['file'], content_type))

    def _index(self, url, asset):
        path = unquote(urlsplit(url).path).rstrip('/') or '/'
        self.exact[key_for(url)] = asset
        self.latest[path] = asset

    def _archived(self, path):
        prefix = 'anime-gh-pages/' + path.lstrip('/')
        for member in (prefix, prefix.rstrip('/') + '/index.html'):
            if member in self.archive_paths and not member.endswith('/'):
                return self.archive.read(member), mime_for(member)
        return None

    def load(self, request):
        parts = urlsplit(request)
        path = unquote(parts.path)
        key = key_for(request)
        if key in self.exact:
            return self.exact[key].read()
        if path == '/documentation/search':
            parameters = parse_qs(parts.query)
            query = parameters.get('q', [''])[0][:180]
            scope = parameters.get('in', ['api'])[0]
            return render_results(self.index, query, scope), 'text/html; charset=utf-8'
        # A versioned URL from the older published HTML should get the archive's file.
        version = parse_qs(parts.query).get('v', [''])[0]
        if version.encode() in self.archive_versions:
            archived = self._archived(path)
            if archived:
                return archived
        candidate = self.latest.get(path.rstrip('/') or '/')
        if candidate:
            return candidate.read()
        return self._archived(path)

    def close(self):
        self.archive.close()


def byte_range(header, size):
    match = re.fullmatch(r'bytes=(\d*)-(\d*)', header)
    if not match or size == 0:
        return None
    start, end = match.groups()
    if not start and not end:
        return None
    if not start:
        length = int(end)
        return (max(0, size - length), size - 1) if length else None
    left = int(start)
    right = min(int(end), size - 1) if end else size - 1
    return (left, right) if left <= right else None


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self._get(send_body=True)

    def do_HEAD(self):
        self._get(send_body=False)

    def do_POST(self):
        if urlsplit(self.path).path == '/cdn-cgi/rum':
            self.send_response(204)
            self.end_headers()
        else:
            self.send_error(405)

    def _get(self, send_body):
        parts = urlsplit(self.path)
        path = unquote(parts.path)
        if '\\' in path or any(part == '..' for part in path.split('/')) or '\0' in path:
            self.send_error(400)
            return
        if path == '/favicon.ico':
            path = '/assets/images/favicon.png'
        if any(path == base or path.startswith(base + '/') for base in AUTH_PATHS):
            self.send_response(302)
            self.send_header('Location', OFFICIAL + parts.path)
            self.end_headers()
            return
        target = path + (f'?{parts.query}' if parts.query else '')
        asset = self.server.site.load(target)
        if asset is None:
            self.send_error(404)
            return
        payload, mime = asset
        if mime.split(';')[0] in ('text/html', 'text/javascript', 'application/javascript',
                                   'text/css', 'application/json'):
            for origin in ORIGINS:
                payload = payload.replace(origin, self.server.origin)
        size = len(payload)
        if range_header := self.headers.get('Range'):
            span = byte_range(range_header, size)
            if span is None:
                self.send_response(416)
                self.send_header('Content-Range', f'bytes */{size}')
                self.end_headers()
                return
            left, right = span
            self.send_response(206)
            self.send_header('Content-Range', f'bytes {left}-{right}/{size}')
            payload = payload[left:right + 1]
        else:
            self.send_response(200)
        self.send_header('Content-Type', mime)
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Length', str(len(payload)))
        self.end_headers()
        if send_body:
            try:
                self.wfile.write(payload)
            except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                pass


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=4190)
    args = parser.parse_args()
    host = '127.0.0.1'
    with ThreadingHTTPServer((host, args.port), Handler) as server:
        server.site = Site()
        server.origin = f'http://{host}:{server.server_port}'.encode()
        print(f'Anime.js public frontend: {server.origin.decode()}', flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
        finally:
            server.site.close()


if __name__ == '__main__':
    main()
