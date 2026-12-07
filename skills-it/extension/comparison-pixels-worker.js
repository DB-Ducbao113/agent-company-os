import {comparePngPair} from './pixel-difference.js';

self.onmessage=async ({data:{reference,candidate}})=>{
  try {
    const result=await comparePngPair(reference,candidate,progress=>self.postMessage({progress}));
    self.postMessage({result});
  } catch {
    self.postMessage({error:'Không tính được ảnh sai khác. Hãy thử lại hoặc chụp một vùng nhỏ hơn.'});
  }
};
