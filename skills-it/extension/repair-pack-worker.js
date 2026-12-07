import {buildRepairPack} from './repair-pack.js';

self.onmessage=async ({data:{reviewId}})=>{
  try {
    const pack=await buildRepairPack(reviewId);
    self.postMessage({pack});
  } catch(error) {
    self.postMessage({error:error.message||'Không tạo được gói sửa.'});
  }
};
