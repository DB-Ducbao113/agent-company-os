"""Local search over the published documentation titles and routes."""

import re
from html import escape, unescape
from urllib.parse import quote


TITLE = re.compile(r'<title\b[^>]*>(.*?)</title\s*>', re.I | re.S)


def page_title(html, path):
    match = TITLE.search(html.decode('utf-8', errors='replace'))
    if match:
        return unescape(match[1]).split(' | ')[0].strip()
    return path.rsplit('/', 1)[-1].replace('-', ' ').title()


def render_results(index, query, scope):
    words = tuple(re.findall(r'\w+', query.casefold()))
    if not words:
        return b''
    ranked = []
    for path, title in index.items():
        is_editor = path.startswith('/documentation/editor')
        if scope == 'editor' and not is_editor:
            continue
        if scope == 'engine' and is_editor:
            continue
        label = 'Editor' if is_editor else 'Engine'
        lower_title = title.casefold()
        keywords = (lower_title + ' ' + path.casefold().replace('-', ' ')).strip()
        if all(word in keywords for word in words):
            title_matches = sum(word in lower_title for word in words)
            rank = (lower_title != query.casefold(), -title_matches, len(path))
            ranked.append((rank, path, title, label))
    anchors = []
    for _, path, title, label in sorted(ranked)[:50]:
        anchors.append(f'<a class="docs-search-result" data-color="3" title="{escape(title)}" '
                       f'href="{quote(path, safe="/")}"><h2 class="text-s">{escape(title)}</h2>'
                       f'<p class="breadcrumb text-ui">{label}</p></a>')
    return '\n'.join(anchors).encode()
