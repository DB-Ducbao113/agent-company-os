import {makeZip} from './zip.js';

self.onmessage = async ({data:files}) => {
  try {
    self.postMessage({blob:await makeZip(files)});
  } catch {
    self.postMessage({error:'Không đóng được ZIP bộ tham chiếu.'});
  }
};
