"""Collect browser evidence and image sequences on a user-selected page."""

import argparse
import json
from pathlib import Path
from urllib.parse import urlsplit

from browser_frontend_evidence import FrontendEvidence, same_origin_path


SECTIONS = """selector => {
  const sections = [...document.querySelectorAll(selector)].filter(node => {
    const rect = node.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }).slice(0, 18);
  const viewport = innerHeight;
  const max = Math.max(0, document.scrollingElement.scrollHeight - viewport);
  const positions = new Map([[0, 'Top']]);
  for (const section of sections) {
    const position = Math.min(max, Math.round(Math.max(0, section.getBoundingClientRect().top + scrollY - viewport * .24)));
    const label = (section.getAttribute('aria-label') || section.textContent || section.tagName).trim().slice(0, 100);
    if (!positions.has(position)) positions.set(position, label);
  }
  if (max && positions.size === 1) {
    for (let step = viewport; step < max && positions.size < 18; step += viewport) positions.set(step, `Scroll ${step}`);
  }
  if (max) positions.set(max, 'Footer/end of page');
  return [...positions].sort((left, right) => left[0] - right[0]);
}"""

SAMPLE = """selectors => {
  const layers = [];
  const seen = new Set();
  for (const selector of selectors) {
    for (const node of [...document.querySelectorAll(selector)].slice(0, 8)) {
      if (seen.has(node) || layers.length >= 24) continue;
      seen.add(node);
      const r = node.getBoundingClientRect();
      const s = getComputedStyle(node);
      layers.push({selector, id: node.id || null, tag: node.localName,
        rect: {x: r.x, y: r.y, width: r.width, height: r.height},
        position: s.position, transform: s.transform, opacity: s.opacity, visibility: s.visibility,
        animation: node.getAnimations().slice(0, 8).map(a => ({
          name: a.animationName || a.transitionProperty || null, state: a.playState,
          time: typeof a.currentTime === 'number' ? a.currentTime : null
        })),
        videoTime: node instanceof HTMLVideoElement && Number.isFinite(node.currentTime) ? node.currentTime : null});
    }
  }
  return {timeMs: performance.now(), scrollX, scrollY, layers};
}"""


SOURCE_PROPERTIES = frozenset({
    'color', 'font-family', 'font-size', 'font-style', 'font-stretch', 'font-weight',
    'font-variation-settings', 'letter-spacing', 'line-height', 'display', 'grid-template-columns',
    'gap', 'position', 'inset', 'perspective', 'transform', 'transform-style', 'opacity',
    'animation-name', 'animation-duration', 'animation-timing-function', 'transition-duration',
})


def inspect_sources(session, stylesheets, page_url, selectors):
    root = session.send('DOM.getDocument', {'depth': 0})['root']['nodeId']
    components = []
    for selector in dict.fromkeys(['h1', 'main h2', 'header a', *selectors]):
        node_id = session.send('DOM.querySelector', {'nodeId': root, 'selector': selector})['nodeId']
        if not node_id:
            continue
        fonts = session.send('CSS.getPlatformFontsForNode', {'nodeId': node_id})['fonts']
        computed = session.send('CSS.getComputedStyleForNode', {'nodeId': node_id})['computedStyle']
        matched = session.send('CSS.getMatchedStylesForNode', {'nodeId': node_id}).get('matchedCSSRules', [])
        authored = []
        for match in reversed(matched):
            rule = match['rule']
            style = rule['style']
            sheet = stylesheets.get(style.get('styleSheetId') or rule.get('styleSheetId'), {})
            path = same_origin_path(sheet.get('sourceURL', ''), page_url)
            if not path or rule.get('origin') != 'regular':
                continue
            declarations = {item['name']: item['value'][:180] for item in style['cssProperties']
                            if item['name'] in SOURCE_PROPERTIES and not item.get('disabled')
                            and item.get('parsedOk', True) and 'url(' not in item['value'].lower()}
            if not declarations:
                continue
            line = style.get('range', {}).get('startLine')
            authored.append({'path': path, 'line': line + 1 if line is not None else None,
                             'selector': rule['selectorList']['text'][:180], 'declarations': declarations})
            if len(authored) == 8:
                break
        components.append({'selector': selector, 'computed': {v['name']: v['value'] for v in computed
                           if v['name'] in SOURCE_PROPERTIES}, 'renderedFonts': fonts,
                           'matchedRules': authored})
    return components


def public_resources(page, stylesheets):
    scripts = page.evaluate("""() => [...new Set([
        ...Array.from(document.scripts, s => s.src).filter(Boolean),
        ...performance.getEntriesByType('resource').filter(r => r.initiatorType === 'script').map(r => r.name)
    ])].slice(0, 120)""")
    css = [sheet.get('sourceURL', '') for sheet in stylesheets.values() if not sheet.get('isInline')]
    return {key: list(dict.fromkeys(path for url in urls
                                  if (path := same_origin_path(url, page.url))))[:40]
            for key, urls in [('scripts', scripts), ('stylesheets', css)]}


def checkpoint(page, requested, label, direction, args, index):
    samples = []

    def sample():
        value = page.evaluate(SAMPLE, args.watch)
        samples.append(value)
        return value['scrollY']

    actual = sample()
    for _ in range(18):
        delta = requested - actual
        if abs(delta) <= 2:
            break
        step = min(abs(delta), args.height * .7)
        page.mouse.wheel(0, round(step if delta > 0 else -step))
        page.wait_for_timeout(100)
        moved = sample()
        if abs(moved - actual) < .5:
            page.wait_for_timeout(120)
            moved = sample()
        if abs(moved - actual) < .5:
            break
        actual = moved

    page.wait_for_timeout(120)
    sample()
    page.wait_for_timeout(280)
    actual = sample()
    image = f'{index:02d}-{direction}.png'
    page.screenshot(path=args.out / image)
    return {'section': label, 'direction': direction, 'requestedScrollY': requested,
            'actualScrollY': actual, 'reached': abs(requested - actual) <= 2, 'image': image, 'samples': samples}


def frame_sequence(page, args):
    maximum = page.evaluate('Math.max(0, document.scrollingElement.scrollHeight - innerHeight)')
    start, end = args.scroll_range or (0, maximum)
    if start > maximum or end > maximum or start >= end:
        raise ValueError(f'Frame range must fit inside 0–{maximum} CSS px with start below end.')
    positions = list(dict.fromkeys(round(start + index * (end - start) / (args.frames - 1))
                                  for index in range(args.frames)))
    folder = args.out / 'frames'
    folder.mkdir()
    sequence = []

    def screenshot(direction, target):
        state = page.evaluate(SAMPLE, args.watch)
        image = f'frames/{len(sequence):03d}-{direction}.png'
        page.screenshot(path=args.out / image)
        after = page.evaluate('scrollY')
        sequence.append({'index': len(sequence), 'direction': direction, 'requestedScrollY': target,
                         'image': image, 'scrollYAfterImage': after, 'state': state,
                         'aligned': abs(target - state['scrollY']) <= 1 and abs(after - state['scrollY']) <= 1})

    # Let scroll handlers and the browser's rendering loop run between each requested position.
    def move_to(target):
        page.evaluate("""y => {
          window.scrollTo({top: y, behavior: 'instant'});
          return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        }""", target)
        page.wait_for_timeout(args.frame_wait_ms)

    move_to(start)
    screenshot('idle', start)
    page.wait_for_timeout(400)
    screenshot('idle', start)
    for direction, pass_positions in [('down', positions), ('up', reversed(positions))]:
        for target in pass_positions:
            move_to(target)
            screenshot(direction, target)
    return {'method': 'sampled-scroll-positions', 'rangeCssPx': [start, end],
            'positionsPerDirection': len(positions), 'waitAfterTwoRafMs': args.frame_wait_ms,
            'idleGapMs': 400, 'capture': 'Viewport PNGs in sequence order', 'frames': sequence}


def run(args):
    from playwright.sync_api import Error, sync_playwright

    with sync_playwright() as playwright, playwright.chromium.launch(channel='chrome') as browser:
        with browser.new_context(viewport={'width': args.width, 'height': args.height}, device_scale_factor=args.dpr,
                                 reduced_motion=args.reduced_motion) as context:
            page = context.new_page()
            session = None
            stylesheets = {}
            devtools = {'status': 'unavailable'} if args.devtools else None
            frontend = FrontendEvidence(page, args.url) if args.devtools else None
            if args.devtools:
                try:
                    session = context.new_cdp_session(page)
                    session.on('CSS.styleSheetAdded', lambda event: stylesheets.update({event['header']['styleSheetId']: event['header']}))
                    session.send('DOM.enable')
                    session.send('CSS.enable')
                    frontend.watch_sources(session)
                except Error:
                    session = None
            response = page.goto(args.url, wait_until='domcontentloaded', timeout=25_000)
            if response is None or not response.ok:
                raise RuntimeError('The selected page did not return a successful navigation.')
            page.evaluate('Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 2500))])')
            if args.ready_selector:
                page.locator(args.ready_selector).first.wait_for(state='visible', timeout=15000)
            if session is not None:
                try:
                    devtools = {'status': 'observed', 'atScrollY': page.evaluate('scrollY'),
                                'components': inspect_sources(session, stylesheets, page.url, args.watch)}
                except Error:
                    devtools = {'status': 'unavailable'}
            page.mouse.move(args.width // 2, args.height // 3)
            if frontend:
                frontend.phase = 'scroll'
            checkpoints = []
            frames = None
            if args.frames:
                frames = frame_sequence(page, args)
            else:
                positions = page.evaluate(SECTIONS, args.sections)
                down_up = [*((position, label, 'down') for position, label in positions),
                           *((position, label, 'up') for position, label in reversed(positions))]
                checkpoints = [checkpoint(page, position, label, direction, args, index)
                               for index, (position, label, direction) in enumerate(down_up)]
            viewport = page.evaluate('({width: innerWidth, height: innerHeight, dpr: devicePixelRatio})')
            report = {'url': page.url, 'browser': browser.version, 'viewportCss': viewport,
                      'reducedMotion': args.reduced_motion, 'scrollInput': 'scrollTo' if args.frames else 'wheel',
                      'watch': args.watch,
                      'checkpoints': checkpoints}
            if frames:
                report['frameReview'] = frames
            if devtools is not None:
                if devtools['status'] == 'observed':
                    try:
                        devtools['resources'] = public_resources(page, stylesheets)
                    except Error:
                        devtools['resourcesStatus'] = 'unavailable'
                report['devtools'] = devtools
                source_dir = args.out / 'browser-source' if args.save_sources else None
                if source_dir:
                    source_dir.mkdir()
                report['frontendEvidence'] = frontend.report(source_dir)
            return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('url', help='Page explicitly chosen for the live review')
    parser.add_argument('--out', type=Path, required=True, help='New output directory for the JSON report and PNGs')
    parser.add_argument('--width', type=int, default=1440)
    parser.add_argument('--height', type=int, default=900)
    parser.add_argument('--dpr', type=float, default=1)
    parser.add_argument('--sections', default='main h1, main h2, [role="main"] h2')
    parser.add_argument('--watch', action='append', default=[], help='Additional CSS selector; repeat to track multiple layers')
    parser.add_argument('--ready-selector', help='Wait for a visible scene or component before collecting evidence')
    parser.add_argument('--frames', type=int, metavar='COUNT', help='Capture COUNT scroll positions in each direction, plus two idle frames')
    parser.add_argument('--scroll-range', type=int, nargs=2, metavar=('START', 'END'), help='Frame sweep bounds in CSS px')
    parser.add_argument('--frame-wait-ms', type=int, default=80, help='Wait after two browser animation frames before each PNG')
    parser.add_argument('--devtools', action='store_true',
                        help='Inspect fonts, CSS rules, network, console levels and parsed scripts with Chrome DevTools')
    parser.add_argument('--save-sources', action='store_true', help='Save bytes of browser-loaded same-origin JS/CSS with --devtools')
    parser.add_argument('--reduced-motion', choices=('no-preference', 'reduce'), default='no-preference')
    args = parser.parse_args()
    url = urlsplit(args.url)
    if url.scheme not in ('http', 'https') or not url.hostname or url.username or url.password:
        parser.error('Use an HTTP or HTTPS URL without credentials.')
    if not (320 <= args.width <= 3840 and 320 <= args.height <= 2160 and 0.5 <= args.dpr <= 4):
        parser.error('Choose a viewport within 320–3840 × 320–2160 CSS px and DPR 0.5–4.')
    if len(args.watch) > 8:
        parser.error('At most eight extra watch selectors are supported.')
    if args.frames is not None and not 2 <= args.frames <= 120:
        parser.error('Choose 2–120 frame positions per direction.')
    if args.scroll_range and (not args.frames or not (0 <= args.scroll_range[0] < args.scroll_range[1])):
        parser.error('Use --scroll-range START END with --frames and 0 <= START < END.')
    if not 0 <= args.frame_wait_ms <= 2000:
        parser.error('Choose a frame wait between 0 and 2000 ms.')
    if args.save_sources and not args.devtools:
        parser.error('--save-sources requires --devtools.')
    args.watch = ['header', 'video', 'canvas', *args.watch]
    args.out.mkdir(parents=True, exist_ok=False)
    report = run(args)
    (args.out / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    if args.frames:
        print(f'{len(report["frameReview"]["frames"])} frames recorded in {args.out}')
    else:
        print(f'{len(report["checkpoints"])} checkpoints recorded in {args.out}')


if __name__ == '__main__':
    main()
