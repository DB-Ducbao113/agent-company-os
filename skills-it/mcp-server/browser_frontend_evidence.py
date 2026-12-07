"""Record browser-delivered frontend evidence during an explicitly selected review."""

from hashlib import sha256
from urllib.parse import urlsplit


def same_origin_path(candidate, page_url):
    try:
        candidate, page_url = urlsplit(candidate), urlsplit(page_url)
    except ValueError:
        return None
    if (candidate.scheme == page_url.scheme and candidate.netloc.lower() == page_url.netloc.lower()
            and candidate.scheme in ('http', 'https')):
        return candidate.path or '/'
    return None


class FrontendEvidence:
    max_responses = 240
    max_source_bytes = 12 * 1024 * 1024

    def __init__(self, page, url):
        self.page = page
        self.url = url
        self.phase = 'navigation'
        self.responses = []
        self.response_limit_reached = False
        self.console = []
        self.scripts = {}
        page.on('response', self.response)
        page.on('console', self.console_message)
        page.on('pageerror', lambda _: self.record_console('uncaught', None))

    def response(self, response):
        if same_origin_path(response.url, self.url) is None:
            return
        if len(self.responses) >= self.max_responses:
            self.response_limit_reached = True
            return
        self.responses.append((self.phase, response))

    def record_console(self, level, path):
        if len(self.console) < 100:
            self.console.append({'phase': self.phase, 'level': level, 'path': path})

    def console_message(self, message):
        if message.type in ('warning', 'error'):
            self.record_console(message.type, same_origin_path(message.location.get('url', ''), self.url))

    def watch_sources(self, session):
        def script_parsed(event):
            path = same_origin_path(event.get('url', ''), self.url)
            if path and len(self.scripts) < 200:
                self.scripts[path] = {'path': path, 'phase': self.phase,
                                      'sourceMapDeclared': bool(event.get('sourceMapURL'))}

        session.on('Debugger.scriptParsed', script_parsed)
        session.send('Debugger.enable')

    def report(self, source_dir):
        files = set()
        stored_bytes = 0
        resources = []
        for phase, response in self.responses[:]:
            request = response.request
            path = same_origin_path(response.url, self.url)
            mime = response.headers.get('content-type', '').split(';')[0]
            length = response.headers.get('content-length', '')
            row = {'phase': phase, 'path': path, 'method': request.method, 'status': response.status,
                   'type': request.resource_type, 'mime': mime, 'declaredBytes': int(length) if length.isdecimal() else None}
            resources.append(row)
            if not (source_dir and response.ok and request.method == 'GET'
                    and request.resource_type in ('script', 'stylesheet')):
                continue
            if row['declaredBytes'] is not None and row['declaredBytes'] > self.max_source_bytes:
                row['bodyStatus'] = 'size-limit'
                continue
            try:
                body = response.body()
            except Exception:
                row['bodyStatus'] = 'unavailable'
                continue
            digest = sha256(body).hexdigest()
            extension = 'js' if request.resource_type == 'script' else 'css'
            filename = f'{digest}.{extension}.txt'
            if filename not in files:
                if stored_bytes + len(body) > self.max_source_bytes:
                    row['bodyStatus'] = 'size-limit'
                    continue
                (source_dir / filename).write_bytes(body)
                files.add(filename)
                stored_bytes += len(body)
            row.update(bodyStatus='saved', sourceFile=f'{source_dir.name}/{filename}',
                       sha256=digest, bytes=len(body))
        return {'network': resources, 'networkLimitReached': self.response_limit_reached,
                'console': self.console, 'consoleLimitReached': len(self.console) == 100,
                'parsedScripts': list(self.scripts.values()), 'sourceBodyBytes': stored_bytes,
                'scope': 'Same-origin resource paths. Console levels and paths only. '
                         'Response bodies are optional and limited to browser-loaded JS/CSS.'}
