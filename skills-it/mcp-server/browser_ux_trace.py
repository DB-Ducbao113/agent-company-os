"""Capture the visible and interactive changes around a Playwright action."""

import argparse
import json
import re
from pathlib import Path
from urllib.parse import urlsplit


ARM = """({event, trigger, watch, duration}) => {
  const capture = () => Object.fromEntries(watch.map(selector => {
    const node = document.querySelector(selector);
    if (!node) return [selector, null];
    const s = getComputedStyle(node);
    const r = node.getBoundingClientRect();
    return [selector, {
      rect: [r.x, r.y, r.width, r.height],
      display: s.display, visibility: s.visibility, opacity: s.opacity, transform: s.transform,
      color: s.color, backgroundColor: s.backgroundColor, clipPath: s.clipPath,
      open: Boolean(node.open), focus: node === document.activeElement, label: node.getAttribute('aria-label'),
      selected: node.getAttribute('aria-selected'), expanded: node.getAttribute('aria-expanded'),
      pressed: node.getAttribute('aria-pressed'), value: node.value ?? null,
      media: node instanceof HTMLMediaElement ? {
        time: node.currentTime, paused: node.paused, readyState: node.readyState, rate: node.playbackRate
      } : null,
      running: node.getAnimations().filter(animation => animation.playState === 'running').length
    }];
  }));

  const trace = {before: capture(), samples: [], event: null, after: null, done: false};
  window.__rebuildLensUxTrace = trace;
  const onAction = input => {
    if (trigger && !input.target.closest?.(trigger)) return;
    document.removeEventListener(event, onAction, true);
    const start = performance.now();
    trace.event = {type: input.type, trusted: input.isTrusted, key: input.key ?? null,
                   pointerType: input.pointerType ?? null};
    const frame = now => {
      trace.samples.push({elapsedMs: Math.max(0, now - start), elements: capture()});
      if (now - start < duration) requestAnimationFrame(frame);
      else {
        trace.after = capture();
        trace.done = true;
      }
    };
    requestAnimationFrame(frame);
  };
  document.addEventListener(event, onAction, {capture: true});
  trace.disarm = () => document.removeEventListener(event, onAction, true);
}"""


def trace_action(page, folder, name, action, *, watch, trigger=None, event='click', duration_ms=550):
    """Record before/after PNGs and event-relative rAF samples for one non-navigating action."""
    if not re.fullmatch(r'[a-zA-Z0-9_-]+', name):
        raise ValueError('Use a plain file label for the action.')
    if not 80 <= duration_ms <= 5000 or not 1 <= len(watch) <= 12:
        raise ValueError('Use 1–12 watched selectors and a sample window of 80–5000 milliseconds.')
    folder.mkdir(parents=True, exist_ok=True)
    before = f'{name}-before.png'
    after = f'{name}-after.png'
    page.screenshot(path=folder / before)
    page.evaluate(ARM, dict(event=event, trigger=trigger, watch=watch, duration=duration_ms))
    try:
        action()
        page.wait_for_function('window.__rebuildLensUxTrace?.done', timeout=duration_ms + 4000)
        result = page.evaluate("""() => {
          const {disarm, ...trace} = window.__rebuildLensUxTrace;
          return trace;
        }""")
    finally:
        page.evaluate('window.__rebuildLensUxTrace?.disarm()')
    page.screenshot(path=folder / after)
    result.update(beforeImage=before, afterImage=after, trigger=trigger, url=page.url,
                  viewport=page.viewport_size, dpr=page.evaluate('devicePixelRatio'))
    (folder / f'{name}.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n',
                                        encoding='utf-8')
    return result


EVENTS = {'click': 'click', 'tap': 'click', 'press': 'keydown', 'fill': 'input',
          'hover': 'pointerover', 'focus': 'focusin'}


def run_scenario(page, folder, steps):
    for step in steps:
        action = step['action']
        selector = step['selector']
        if action not in EVENTS:
            raise ValueError(f'Unknown interaction: {action}')
        target = page.locator(selector).first
        target.wait_for(state='visible')
        target.scroll_into_view_if_needed()
        arguments = [step['value']] if action in ('press', 'fill') else []
        trace_action(page, folder, step['name'], lambda: getattr(target, action)(*arguments),
                     watch=step['watch'], trigger=selector, event=EVENTS[action],
                     duration_ms=step.get('durationMs', 550))


def main():
    from playwright.sync_api import sync_playwright

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('url')
    parser.add_argument('--actions', required=True, type=Path, help='JSON steps using CSS selectors')
    parser.add_argument('--out', required=True, type=Path)
    parser.add_argument('--width', type=int, default=1440)
    parser.add_argument('--height', type=int, default=900)
    parser.add_argument('--dpr', type=float, default=1)
    parser.add_argument('--touch', action='store_true')
    parser.add_argument('--reduced-motion', choices=('no-preference', 'reduce'), default='no-preference')
    parser.add_argument('--video', action='store_true', help='Record a continuous Playwright video')
    args = parser.parse_args()
    parsed = urlsplit(args.url)
    if parsed.scheme not in ('http', 'https') or not parsed.hostname or parsed.username or parsed.password:
        parser.error('Use a browser URL without credentials.')
    steps = json.loads(args.actions.read_text(encoding='utf-8'))
    if not isinstance(steps, list) or not steps:
        parser.error('Provide a nonempty list of action steps.')
    args.out.mkdir(parents=True, exist_ok=False)
    options = {'viewport': {'width': args.width, 'height': args.height}, 'device_scale_factor': args.dpr,
               'has_touch': args.touch, 'reduced_motion': args.reduced_motion}
    if args.video:
        options['record_video_dir'] = args.out / 'video'
    with sync_playwright() as playwright, playwright.chromium.launch(channel='chrome') as browser:
        with browser.new_context(**options) as context:
            page = context.new_page()
            page.goto(args.url, wait_until='domcontentloaded')
            run_scenario(page, args.out, steps)
    print(f'{len(steps)} actions recorded in {args.out}')


if __name__ == '__main__':
    main()
