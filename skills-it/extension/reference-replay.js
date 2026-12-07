import {hasSignature} from './capture-resource-format.js';

const PNG_PREFIX='data:image/png;base64,';
const SAMPLE_SIZE=64;

async function samplePng(bytes) {
  if(bytes.length<24||!hasSignature('image/png',bytes))return null;
  const header=new DataView(bytes.buffer,bytes.byteOffset,24);
  const width=header.getUint32(16),height=header.getUint32(20);
  if(!width||!height||width>8192||height>8192||width*height>16000000)return null;
  try {
    const bitmap=await createImageBitmap(new Blob([bytes],{type:'image/png'}));
    try {
      const context=new OffscreenCanvas(SAMPLE_SIZE,SAMPLE_SIZE).getContext('2d',{willReadFrequently:true});
      context.drawImage(bitmap,0,0,SAMPLE_SIZE,SAMPLE_SIZE);
      return new Uint32Array(context.getImageData(0,0,SAMPLE_SIZE,SAMPLE_SIZE).data.buffer);
    } finally {bitmap.close();}
  } catch {return null;}
}

function hasCentralDetail(pixels) {
  const colors=new Set();
  const inset=SAMPLE_SIZE/4;
  for(let y=inset;y<SAMPLE_SIZE-inset;y++)for(let x=inset;x<SAMPLE_SIZE-inset;x++) {
    colors.add(pixels[y*SAMPLE_SIZE+x]);
    if(colors.size>=8)return true;
  }
  return false;
}

export function canCheckReferenceReplay(record) {
  const {width,height}=record?.replay??{};
  return record?.schemaVersion===2&&Boolean(record.screenshot?.resourceId)&&!record.screenshot.partial&&
    ['canvas','model-viewer'].includes(record.selection?.tag)&&
    Number.isInteger(width)&&Number.isInteger(height)&&width>0&&height>0;
}

export const replayCanvasSource=stage=>stage?.querySelector(':scope > img[data-rl-root]')?.getAttribute('src');

export async function shouldUseReferenceReplay(record, reference, canvasSource) {
  const tag=record.selection?.tag;
  if(!canCheckReferenceReplay(record)||!reference)return false;
  if(tag==='canvas'&&canvasSource) {
    if(!canvasSource.startsWith(PNG_PREFIX))return false;
    let bytes;
    try {bytes=Uint8Array.from(atob(canvasSource.slice(PNG_PREFIX.length)),char=>char.charCodeAt(0));}
    catch {return false;}
    const sample=await samplePng(bytes);
    if(!sample||sample.some(pixel=>pixel!==sample[0]))return false;
  }
  const sample=await samplePng(reference);
  return Boolean(sample&&hasCentralDetail(sample));
}

export async function referenceReplay(record, reference, referenceDataUrl, canvasSource, replayPolicy) {
  if(!referenceDataUrl?.startsWith(PNG_PREFIX)||!await shouldUseReferenceReplay(record,reference,canvasSource))return null;
  const {width,height}=record.replay;
  return '<!doctype html><html lang="vi"><head><meta charset="utf-8">'+
    `<meta http-equiv="Content-Security-Policy" content="${replayPolicy}">`+
    '<title>Ảnh tham chiếu tĩnh · Skills IT</title><style>'+
    'body{margin:0;background:#fff;color:#172338;font:14px/1.5 system-ui,sans-serif}'+
    'p{margin:0;padding:8px 12px;background:#edf2f8;border-bottom:1px solid #d5dce6}'+
    `#rl-stage{width:${width}px;height:${height}px}#rl-stage img{display:block;width:100%;height:100%}`+
    '</style></head><body><p>Ảnh tham chiếu tĩnh. Mở replay-structure.html để xem cấu trúc đã thu được.</p>'+
    '<div id="rl-stage" data-rl-replay-kind="reference-image">'+
    `<img alt="Ảnh tham chiếu của vùng đã chụp" src="${referenceDataUrl}">`+
    '</div></body></html>';
}
