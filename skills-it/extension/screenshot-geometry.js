export function screenshotViewport(viewport) {
  const visual = viewport.visualViewport;
  if (visual?.scale !== 1 || visual.offsetLeft !== 0 || visual.offsetTop !== 0) return viewport;

  // Page zoom can leave a fractional CSS viewport while innerWidth/Height are
  // integers. A larger discrepancy may come from scrollbars or pinch zoom.
  const exactSize = axis => visual[axis] > 0 && Math.round(visual[axis]) === viewport[axis]
    ? visual[axis] : viewport[axis];
  return {width: exactSize('width'), height: exactSize('height')};
}
