export const extensions = new Map([
  ['image/png','png'], ['image/jpeg','jpg'], ['image/gif','gif'],
  ['image/webp','webp'], ['image/avif','avif'], ['image/svg+xml','svg'],
  ['font/woff','woff'], ['font/woff2','woff2'], ['font/ttf','ttf'],
  ['font/otf','otf'], ['application/vnd.ms-fontobject','eot']
]);
export const aliases = new Map([
  ['application/font-woff','font/woff'], ['application/x-font-woff','font/woff'],
  ['application/font-woff2','font/woff2'], ['application/x-font-ttf','font/ttf'],
  ['application/x-font-opentype','font/otf'], ['application/x-font-otf','font/otf']
]);
const svgTags = new Set(('svg g defs title desc symbol use path rect circle ellipse line polyline polygon ' +
  'text tspan textPath linearGradient radialGradient stop pattern clipPath mask marker').split(' '));

const fragment = value => /^#[\w.:-]+$/.test(value);

function safeSvg(bytes) {
  if (bytes.length > 1024 * 1024) return false;
  let xml;
  try { xml = new TextDecoder('utf-8',{fatal:true}).decode(bytes); }
  catch { return false; }
  if (/<!DOCTYPE|<\?(?!xml\s)/i.test(xml)) return false;
  if (typeof DOMParser === 'undefined') {
    // The worker stores raster-like SVG sources. Studio also checks the parsed tree before export.
    return /^(?:\uFEFF)?\s*(?:<\?xml[^?]*\?>\s*)?<svg[\s>]/i.test(xml) &&
      !/<\/?(?:script|foreignObject|iframe|embed|object|animate\w*|set|style|link)\b|\son[a-z]+\s*=|(?:href|src)\s*=\s*["'](?!#)|url\(\s*(?!#)/i.test(xml);
  }
  const document = new DOMParser().parseFromString(xml,'image/svg+xml');
  if (document.documentElement.localName !== 'svg' || document.doctype) return false;
  return Array.from(document.querySelectorAll('*')).every(element =>
    element.namespaceURI === 'http://www.w3.org/2000/svg' && svgTags.has(element.localName) &&
    Array.from(element.attributes).every(({localName,name,value}) => {
      if (/^xmlns(?::\w+)?$/.test(name)) return true;
      if (localName === 'href') return fragment(value);
      if (['base','style'].includes(localName) || /^on/i.test(localName) || /[\\]/.test(value)) return false;
      return !/url\(/i.test(value) || /^url\(#[\w.:-]+\)$/.test(value);
    }));
}

export function hasSignature(mime, bytes) {
  const word = (offset, count) => String.fromCharCode(...bytes.subarray(offset,offset+count));
  switch (mime) {
    case 'image/png': return word(0,8) === '\x89PNG\r\n\x1a\n' && word(12,4) === 'IHDR';
    case 'image/jpeg': return word(0,3) === '\xff\xd8\xff';
    case 'image/gif': return ['GIF87a','GIF89a'].includes(word(0,6));
    case 'image/webp': return word(0,4) === 'RIFF' && word(8,4) === 'WEBP';
    case 'image/avif': {
      if (bytes.length < 16 || word(4,4) !== 'ftyp') return false;
      const end = new DataView(bytes.buffer,bytes.byteOffset).getUint32(0);
      if (end < 16 || end > bytes.length || end > 4096 || end % 4) return false;
      for (let offset=8; offset<end; offset+=4) {
        if (offset !== 12 && ['avif','avis'].includes(word(offset,4))) return true;
      }
      return false;
    }
    case 'image/svg+xml': return safeSvg(bytes);
    case 'font/woff': return word(0,4) === 'wOFF';
    case 'font/woff2': return word(0,4) === 'wOF2';
    case 'font/ttf': return word(0,4) === '\x00\x01\x00\x00';
    case 'font/otf': return word(0,4) === 'OTTO';
    case 'application/vnd.ms-fontobject': return bytes.length >= 36 && word(34,2) === 'LP' &&
      new DataView(bytes.buffer,bytes.byteOffset).getUint32(0,true) === bytes.length;
    default: return false;
  }
}
