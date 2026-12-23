// Keep the encoded frames and their original timings. Omit looping metadata
// and stop at the requested frame boundary, even for infinite GIFs.
function onceGif(bytes,hold){
 const stringAt=(i,n)=>String.fromCharCode(...bytes.subarray(i,i+n));
 if(!/^GIF8[79]a$/.test(stringAt(0,6)))throw Error('Not GIF');
 const palette=flags=>flags&128?3*(2<<(flags&7)):0;
 let i=13+palette(bytes[10]),from=0,time=0,delay=0,frames=0;
 const chunks=[],times=[];
 const skipBlocks=()=>{
  while(i<bytes.length){const n=bytes[i++];if(!n)return;i+=n}
  throw Error('Incomplete GIF');
 };
 while(i<bytes.length){
  const start=i,marker=bytes[i++];
  if(marker===0x3b){i=start;break}
  if(marker===0x21){
   const label=bytes[i++];
   if(label===0xf9)delay=(bytes[i+2]+256*bytes[i+3])/100;
   const loop=label===0xff&&['NETSCAPE2.0','ANIMEXTS1.0'].includes(stringAt(i+1,11));
   skipBlocks();
   if(loop){chunks.push(bytes.subarray(from,start));from=i}
  }else if(marker===0x2c){
   i+=10+palette(bytes[i+8]);
   skipBlocks();
   frames++;times.push(time);
   time+=delay<=.01 ? .1 : delay;delay=0;
   if(hold>0&&time>hold+.00001)break;
  }else if(marker!==0)throw Error('Invalid GIF block');
 }
 if(!frames)throw Error('GIF has no frames');
 chunks.push(bytes.subarray(from,i),new Uint8Array([0x3b]));
 return {blob:new Blob(chunks,{type:'image/gif'}),duration:time,times};
}
