import argparse
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit


HERE = Path(__file__).resolve().parent
DEFAULT_PODIUM = Path('E:/Formula 1/Podium-Effet-De-Sol')


def main():
    parser = argparse.ArgumentParser(description='Run the local FP-04 RB F1 playground')
    parser.add_argument('--port', type=int, default=4192)
    parser.add_argument('--podium', type=Path, default=DEFAULT_PODIUM)
    args = parser.parse_args()
    podium_assets = args.podium.resolve() / 'apps/web/public'
    detail_model = HERE / '.generated/fp04rb-detail.glb'
    routes = {
        '/': HERE / 'index.html',
        '/style.css': HERE / 'style.css',
        '/f1.js': HERE / '.generated/f1.js',
        '/garage.ttf': Path(os.environ.get('WINDIR', 'C:/Windows')) / 'Fonts/bahnschrift.ttf',
        '/podium.png': podium_assets / 'logo/logo-compact.png',
        '/fp04rb-engineering.glb': podium_assets / 'models/fp04rb-engineering-v1.glb',
        '/fp04rb-detail.glb': detail_model,
        '/favicon.ico': podium_assets / 'logo/icon-192.png',
    }
    for route in ('/f1.js', '/fp04rb-engineering.glb', '/podium.png'):
        if not routes[route].is_file():
            parser.error(f'{routes[route]} is missing. Build f1.js with node build.mjs and check the Podium project path.')

    class PreviewHandler(SimpleHTTPRequestHandler):
        extensions_map = {'.glb': 'model/gltf-binary', '.js': 'text/javascript', '.ttf': 'font/ttf'}

        def translate_path(self, request):
            return str(routes.get(urlsplit(request).path, HERE / '.missing'))

        def send_head(self):
            if urlsplit(self.path).path == '/fp04rb-detail.glb' and not detail_model.is_file():
                self.send_response(204)
                self.end_headers()
                return None
            return super().send_head()

        def end_headers(self):
            self.send_header('Cache-Control', 'no-store')
            super().end_headers()

    with ThreadingHTTPServer(('127.0.0.1', args.port), PreviewHandler) as server:
        print(f'FP-04 RB F1 playground at http://127.0.0.1:{args.port}/', flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    main()
