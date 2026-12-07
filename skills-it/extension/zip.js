const table=new Uint32Array(256);
const zipEncoder=new TextEncoder();
export const zipEntrySize=data=>typeof data==='string'?zipEncoder.encode(data).byteLength:
  data instanceof Blob?data.size:data.byteLength;
export const fitsZipBudget=(entries,bytes)=>entries<=2000&&bytes<=128*1024*1024;
export function assertZipBudget(entries,bytes,recovery) {
  if(!fitsZipBudget(entries,bytes))
    throw new Error('Gói vượt giới hạn 128 MiB hoặc 2.000 tệp. '+recovery);
}
for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;table[i]=c>>>0;}
function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
function h(size){const bytes=new Uint8Array(size);return {bytes,view:new DataView(bytes.buffer)};}
export async function makeZip(files){
  const enc=new TextEncoder(),parts=[],central=[];let offset=0;
  for(const file of files){
    const name=enc.encode(file.name),data=typeof file.data==='string'?enc.encode(file.data):file.data instanceof Blob?new Uint8Array(await file.data.arrayBuffer()):file.data;
    const crc=crc32(data),local=h(30);
    local.view.setUint32(0,0x04034b50,true);local.view.setUint16(4,20,true);local.view.setUint16(6,0x800,true);local.view.setUint32(14,crc,true);local.view.setUint32(18,data.length,true);local.view.setUint32(22,data.length,true);local.view.setUint16(26,name.length,true);
    parts.push(local.bytes,name,data);
    const entry=h(46);entry.view.setUint32(0,0x02014b50,true);entry.view.setUint16(4,20,true);entry.view.setUint16(6,20,true);entry.view.setUint16(8,0x800,true);entry.view.setUint32(16,crc,true);entry.view.setUint32(20,data.length,true);entry.view.setUint32(24,data.length,true);entry.view.setUint16(28,name.length,true);entry.view.setUint32(42,offset,true);central.push(entry.bytes,name);offset+=30+name.length+data.length;
  }
  const centralSize=central.reduce((n,b)=>n+b.length,0),end=h(22);end.view.setUint32(0,0x06054b50,true);end.view.setUint16(8,files.length,true);end.view.setUint16(10,files.length,true);end.view.setUint32(12,centralSize,true);end.view.setUint32(16,offset,true);return new Blob([...parts,...central,end.bytes],{type:'application/zip'});
}
