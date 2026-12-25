const fs=require('fs');const B=require('/tmp/land/npm/basis_transcoder.cjs');const sharp=require('/tmp/land/npm/node_modules/sharp');
const [,,file,out,re]=process.argv;const f=fs.readFileSync(file),n=f.readUInt32LE(12),j=JSON.parse(f.slice(20,20+n)),bin=f.slice(28+n);
B({wasmBinary:fs.readFileSync('/tmp/land/npm/basis_transcoder.wasm')}).then(async M=>{M.initializeBasis();fs.mkdirSync(out,{recursive:true});
for(const im of j.images){if(re&&!new RegExp(re).test(im.name))continue;const v=j.bufferViews[im.bufferView],d=new Uint8Array(bin.buffer,bin.byteOffset+(v.byteOffset||0),v.byteLength);
 const k=new M.KTX2File(new Uint8Array(d));if(!k.isValid()){console.log('bad',im.name);continue}const w=k.getWidth(),h=k.getHeight();k.startTranscoding();const sz=k.getImageTranscodedSizeInBytes(0,0,0,13),o=new Uint8Array(sz);
 if(!k.transcodeImage(o,0,0,0,13,0,-1,-1)){console.log('fail',im.name);continue}
 await sharp(Buffer.from(o),{raw:{width:w,height:h,channels:4}}).png().toFile(out+'/'+im.name+'.png');console.log(im.name,w,h);k.close();k.delete()}});
