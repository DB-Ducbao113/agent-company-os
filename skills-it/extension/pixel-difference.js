export const PIXEL_ALGORITHM = 'pixel-rgb-v1';
const MAX_DIMENSION = 8192;
const MAX_PIXELS = 8000000;

export function sizeAllowed(width, height) {
  return Number.isSafeInteger(width) && Number.isSafeInteger(height) && width > 0 && height > 0 &&
    width <= MAX_DIMENSION && height <= MAX_DIMENSION && width * height <= MAX_PIXELS;
}

function assertImage(image) {
  if (!sizeAllowed(image?.width,image?.height) ||
      !(image.data instanceof Uint8Array || image.data instanceof Uint8ClampedArray) ||
      image.data.length !== image.width * image.height * 4) throw new RangeError('Kích thước ảnh ngoài giới hạn.');
}

function onWhite(image, index, channel) {
  const alpha = image[index+3];
  return Math.round((image[index+channel] * alpha + 255 * (255-alpha)) / 255);
}

export function compareNativePixels(reference, candidate, {overlay=false,onProgress}={}) {
  assertImage(reference);
  assertImage(candidate);
  const width = Math.max(reference.width,candidate.width);
  const height = Math.max(reference.height,candidate.height);
  if (!sizeAllowed(width,height)) throw new RangeError('Vùng hợp ảnh vượt giới hạn.');
  const image = new Uint8ClampedArray(width*height*4);
  const blended = overlay ? new Uint8ClampedArray(image.length) : null;
  let unionPx = 0, overlapPx = 0, changedPx = 0, totalDelta = 0;

  for (let y=0; y<height; y++) {
    if(onProgress&&y%Math.max(1,Math.floor(height/10))===0)onProgress(y/height);
    for (let x=0; x<width; x++) {
      const inReference = x<reference.width && y<reference.height;
      const inCandidate = x<candidate.width && y<candidate.height;
      if (!inReference && !inCandidate) continue;
      unionPx++;
      const output = (y*width+x)*4;
      image[output+3] = 255;
      if (!inReference || !inCandidate) {
        changedPx++;
        totalDelta += 765;
        image[output] = 255;
        image[output+1] = 176;
        image[output+2] = 32;
        if(blended) {
          const source=inReference?reference:candidate;
          const input=(y*source.width+x)*4;
          for(let channel=0;channel<3;channel++)blended[output+channel]=onWhite(source.data,input,channel);
          blended[output+3]=255;
        }
        continue;
      }
      overlapPx++;
      const left = (y*reference.width+x)*4;
      const right = (y*candidate.width+x)*4;
      let changed = false;
      for (let channel=0; channel<3; channel++) {
        const a=onWhite(reference.data,left,channel),b=onWhite(candidate.data,right,channel);
        const delta = Math.abs(a-b);
        if(blended)blended[output+channel]=Math.round((a+b)/2);
        totalDelta += delta;
        if (delta > 16) changed = true;
      }
      if(blended)blended[output+3]=255;
      if (changed) {
        changedPx++;
        image[output] = 255;
        image[output+1] = 51;
        image[output+2] = 77;
      }
    }
  }
  return {width,height,image,blended,metrics:{
    algorithmVersion:PIXEL_ALGORITHM,unionPx,overlapPx,changedPx,ratio:changedPx/unionPx,mae:totalDelta/(3*unionPx)
  }};
}

async function decode(png) {
  if (!(png instanceof Blob) || png.type !== 'image/png') throw new TypeError('Cần ảnh PNG.');
  const bitmap = await createImageBitmap(png);
  try {
    if (!sizeAllowed(bitmap.width,bitmap.height)) throw new RangeError('Kích thước PNG ngoài giới hạn.');
    const canvas = new OffscreenCanvas(bitmap.width,bitmap.height);
    const context = canvas.getContext('2d',{willReadFrequently:true,colorSpace:'srgb'});
    context.drawImage(bitmap,0,0);
    return context.getImageData(0,0,bitmap.width,bitmap.height);
  } finally { bitmap.close(); }
}

export async function comparePngs(reference, candidate) {
  const result = compareNativePixels(await decode(reference),await decode(candidate));
  const canvas = new OffscreenCanvas(result.width,result.height);
  canvas.getContext('2d',{colorSpace:'srgb'}).putImageData(new ImageData(result.image,result.width,result.height),0,0);
  return {metrics:result.metrics,blob:await canvas.convertToBlob({type:'image/png'})};
}

export async function comparePngPair(reference,candidate,onProgress) {
  const {width,height,image,blended,metrics}=compareNativePixels(await decode(reference),await decode(candidate),
    {overlay:true,onProgress});
  const canvas=new OffscreenCanvas(width,height);
  const context=canvas.getContext('2d',{colorSpace:'srgb'});
  context.putImageData(new ImageData(image,width,height),0,0);
  const diff=await canvas.convertToBlob({type:'image/png'});
  context.putImageData(new ImageData(blended,width,height),0,0);
  return {metrics:{...metrics,width,height},diff,overlay:await canvas.convertToBlob({type:'image/png'})};
}
