import {assetRoot,COUNT,WIDTH,HEIGHT} from './sequence';

// Each segment holds four independent five-frame groups. Decode near the
// playhead only. The buffer never holds an entire movie of decoded images.
const GROUP=5, SEGMENT=20;
const dimensions={phone:[960,HEIGHT],desk:[1440,810],wide:[WIDTH,HEIGHT]};
const config=tag=>({codec:'avc1.640029',codedWidth:dimensions[tag][0],codedHeight:dimensions[tag][1],optimizeForLatency:true});
// Publish a group to the decoder as soon as its last packet arrives.
// Limit growth on invalid network responses and keep packet storage contiguous.
async function receive(response,packets,update,signal){
  const reader=response.body.getReader();
  const limit=4*1024*1024;
  let data=new Uint8Array(Math.min(limit,Number(response.headers.get('Content-Length'))||1024*1024));
  let size=0,cursor=0;
  try{
    while(!signal.aborted){
      const {value,done}=await reader.read();
      if(done||signal.aborted)break;
      if(size+value.length>limit)throw Error('Oversized segment');
      if(size+value.length>data.length){
        const expanded=new Uint8Array(Math.min(limit,Math.max(size+value.length,2*data.length)));
        expanded.set(data);data=expanded;
      }
      data.set(value,size);
      size+=value.length;
      const view=new DataView(data.buffer),before=packets.length;
      while(cursor+4<=size){
        const n=view.getUint32(cursor,true);
        if(!n||n>limit||packets.length>=SEGMENT)throw Error('Invalid motion packet');
        if(cursor+4+n>size)break;
        packets.push(data.subarray(cursor+4,cursor+4+n));
        cursor+=4+n;
      }
      if(Math.floor(packets.length/GROUP)>Math.floor(before/GROUP))update();
    }
    if(!signal.aborted&&(packets.length!==SEGMENT||cursor!==size))throw Error('Incomplete segment');
  }finally{reader.releaseLock()}
}
export function createTrack(variant,onFrame,onFailure){
  const embedded=globalThis.krishnaTrack;
  const tag=embedded?'wide':variant;
  const phone=tag==='phone';
  const decoderConfig=config(tag);
  const frames=new Map(),segments=new Map(),pending=new Map();
  let groups=[],stopped=false,paused=false;
  const lanes=[];
  const decoding=new Set();
  function close(){
    if(stopped)return;
    stopped=true;
    for(const lane of lanes)clearTimeout(lane.timer);
    for(const controller of pending.values())controller.abort();
    pending.clear();
    for(const {decoder} of lanes)if(decoder.state!=='closed')decoder.close();
    for(const frame of frames.values())frame.close();
    frames.clear();segments.clear();
  }
  function fail(){
    if(stopped)return;
    close();
    onFailure();
  }
  function output(frame){
    const i=Math.round(frame.timestamp*30/1000000);
    if(stopped||(!groups.includes(Math.floor(i/GROUP))&&!decoding.has(Math.floor(i/GROUP)))||frame.displayWidth!==decoderConfig.codedWidth||frame.displayHeight!==decoderConfig.codedHeight){
      frame.close();return;
    }
    frames.get(i)?.close();
    frames.set(i,frame);
    if(!paused)onFrame(i);
  }
  try{
    // At most two groups can be in flight. An urgent seek can start before
    // the previous speculative group completes, including in software.
    for(let i=0;i<2;i++){
      const decoder=new VideoDecoder({output,error:fail});
      lanes.push({decoder,timer:0,busy:false});
      decoder.configure(decoderConfig);
    }
  }catch{close();return null}
  async function load(id,priority){
    if(segments.has(id)||pending.has(id)||id<0||id>=COUNT/SEGMENT)return;
    const controller=new AbortController();
    pending.set(id,controller);
    try{
      let response;
      if(embedded){
        let bytes;
        const encoded=embedded[id];
        if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(encoded);
        else{
          const raw=atob(encoded);
          bytes=new Uint8Array(raw.length);
          for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
        }
        response=new Response(bytes);
      }else{
        const path=assetRoot+'motion/scroll-' +tag+'-'+id+'.bin';
        response=await fetch(path,{signal:controller.signal,priority,cache:'force-cache'});
        if(!response.ok)throw Error('Missing segment');
      }
      if(stopped||controller.signal.aborted)return;
      const packets=[];
      segments.set(id,packets);
      await receive(response,packets,pump,controller.signal);
    }catch{if(!controller.signal.aborted)fail()}
    finally{if(pending.get(id)===controller)pending.delete(id)}
  }
  function pump(){
    if(stopped||paused)return;
    for(const g of groups){
      const start=g*GROUP, packets=segments.get(Math.floor(start/SEGMENT));
      if(!packets||packets.length<start%SEGMENT+GROUP||decoding.has(g)||frames.has(start))continue;
      const lane=lanes.find(x=>!x.busy);
      if(!lane)return;
      const {decoder}=lane;
      decoding.add(g);
      lane.busy=true;
      try{
        lane.timer=setTimeout(fail,1100);
        for(let n=0;n<GROUP;n++){
          decoder.decode(new EncodedVideoChunk({
            type:n===0?'key':'delta',timestamp:Math.round((start+n)*1000000/30),
            data:packets[(start+n)%SEGMENT]
          }));
        }
        decoder.flush().then(()=>{
          clearTimeout(lane.timer);
          decoding.delete(g);
          if(!groups.includes(g)){
            for(let n=start;n<start+GROUP;n++){frames.get(n)?.close();frames.delete(n)}
          }
          lane.busy=false;
          if(!stopped&&groups.includes(g)&&!paused&&!frames.has(start+GROUP-1)){fail();return}
          pump();
        },fail);
      }catch{fail();return}
    }
  }
  function prepare(i,dir,fast=false){
    if(stopped||paused)return;
    const g=Math.floor(i/GROUP),id=Math.floor(i/SEGMENT);
    // Keep a short reverse buffer and fetch the next phone segment only
    // when the playhead approaches that boundary.
    const candidates=phone?[g,g+dir,fast?g+2*dir:g-dir]:[g,g+dir,g+dir*2,g-dir,g+dir*3];
    const next=candidates.filter(n=>n>=0&&n<COUNT/GROUP);
    const nearEdge=fast||(dir>0?i%SEGMENT>=SEGMENT-2*GROUP:i%SEGMENT<2*GROUP);
    if(next.length===groups.length&&next.every((n,k)=>groups[k]===n)){
      if(i>0&&(!phone||nearEdge))load(id+dir,'low');
      return;
    }
    groups=next;
    for(const [j,frame] of frames){
      if(!groups.includes(Math.floor(j/GROUP))&&!decoding.has(Math.floor(j/GROUP))){frame.close();frames.delete(j)}
    }
    // A quick jump cancels distant speculative downloads. Keep the destination
    // and the next segment ready even when the user reverses direction.
    for(const [key,controller] of pending){
      if(Math.abs(key-id)>1){controller.abort();pending.delete(key);segments.delete(key)}
    }
    load(id,'high');
    if((i>0||dir<0)&&(!phone||nearEdge))load(id+dir,'low');
    if(!phone&&(dir>0?i%SEGMENT<GROUP:i%SEGMENT>=SEGMENT-GROUP))load(id-dir,'low');
    pump();
  }
  return {prepare,get:i=>frames.get(i),pause(stop){
    paused=stop;
    if(stop){
      groups=[];
      for(const frame of frames.values())frame.close();
      frames.clear();
      for(const [id,controller] of pending){controller.abort();segments.delete(id)}
      pending.clear();
    }
  },close};
}
