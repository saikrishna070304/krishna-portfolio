import {createTrack} from './track';
import {WIDTH,HEIGHT,COUNT,GROUP,compact,photo,batch,bundle} from './sequence';



const LAST=COUNT-1;
const bounded=i=>Math.min(LAST,Math.max(0,i));
const isEnd=i=>i===0||i===LAST;

async function picture(url,urgent){
  const img=new Image();
  img.decoding='async';
  img.fetchPriority=urgent?'high':'low';
  img.src=url;
  await img.decode();
  return img;
}

async function unpack(id,receive,signal){
  const embedded=globalThis.krishnaMotion;
  let stream;
  if(embedded){
    let data;
    if(Uint8Array.fromBase64)data=Uint8Array.fromBase64(embedded[id]);
    else{
      const binary=atob(embedded[id]);
      data=new Uint8Array(binary.length);
      for(let j=0;j<data.length;j++)data[j]=binary.charCodeAt(j);
    }
    stream=new Blob([data]).stream();
  }else{
    const response=await fetch(bundle(id),{signal,cache:'force-cache',priority:'low'});
    if(!response.ok)throw Error('Motion bundle missing');
    stream=response.body;
  }
  const reader=stream.getReader();
  let tail=new Uint8Array();
  while(true){
    const {done,value}=await reader.read();
    if(done||signal.aborted)break;
    const chunk=new Uint8Array(tail.length+value.length);
    chunk.set(tail);
    chunk.set(value,tail.length);
    const data=new DataView(chunk.buffer);
    let offset=0;
    while(offset+6<=chunk.length){
      const index=data.getUint16(offset,true);
      const bytes=data.getUint32(offset+2,true);
      if(index>=LAST||index<1||bytes>3000000||batch(index)!==id)throw Error('Invalid motion record');
      if(offset+bytes+6>chunk.length)break;
      receive(index,new Blob([chunk.subarray(offset+6,offset+6+bytes)],{type:'image/webp'}));
      offset+=bytes+6;
    }
    tail=chunk.slice(offset);
  }
  if(tail.length&&!signal.aborted)throw Error('Incomplete motion bundle');
}

export function createRenderer(surface,variant){
  const ctx=surface.getContext('2d',{alpha:false});
  const mobile=matchMedia('(max-width:760px)').matches||navigator.deviceMemory<=4;
  const small=navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||'');
  const embedded=!!globalThis.krishnaMotion;
  const local=!embedded&&(location.protocol==='file:'||document.documentElement.hasAttribute('data-originals'));
  const bytes=new Map(), decoded=new Map(), inflight=new Set(), packs=new Set(), failed=new Set();
  // A cold jump can request an original before its compressed batch arrives.
  // Keep the same encoding for later visits to that frame, including reverse scroll.
  const originals=new Set();
  const maxDecoded=mobile?9:15;
  const controller=new AbortController();
  let current=0, shown=-1, delta=1, next=[], frozen=true, active=true, waiting=0, ahead=0, moving=false;

  let scheduled=0,warm=0,direct=0,track=null,initialized=false,lastChange=0;
  let stepStart=0,preparing=true;
  const hud=document.querySelector('.motion-status');
  if(hud)hud.hidden=false;
  function ready(){
    if(!preparing)return;
    preparing=false;
    clearTimeout(safety);
    if(hud)hud.hidden=true;
  }
  const safety=setTimeout(ready,4200);
  function frameReady(i){
    if(active&&!frozen&&(i===4||i===current&&i>0))ready();
    queue();
  }
  const read=i=>isEnd(i)?decoded.get(i)||track?.get(i):track?.get(i)||decoded.get(i);
  function queue(){
    if(active&&!scheduled&&shown!==current&&(!frozen||shown<0))scheduled=requestAnimationFrame(paint);
  }
  function paint(now){
    scheduled=0;
    if(!active||shown===current||frozen&&shown>=0)return;
    // Fill small wheel steps over a few display refreshes, with no blending.
    // Larger jumps and continuous fast gestures go directly to the latest
    // position. Never play through a long backlog after the input stops.
    const distance=Math.abs(current-shown),dir=Math.sign(current-shown);
    const elapsed=now-stepStart;
    const limit=shown<0||distance>7||now-lastChange>52?distance:
      Math.min(distance,Math.max(1,Math.ceil(distance/4),Math.floor(elapsed/21)));
    const ideal=shown<0?current:shown+dir*limit;
    let best=ideal;
    if(!read(best)){
      best=shown;
      if(shown<0){if(read(0))best=0}
      else if(read(current))best=current;
      else{
        for(let n=1;n<Math.min(12,distance);n++){
          const candidate=current-dir*n;
          if(read(candidate)){best=candidate;break}
        }
      }
    }
    if(best<0||best===shown)return;
    const frame=read(best);
    const width=frame.displayWidth||frame.naturalWidth||frame.width;
    const w=variant==='desk'&&track&&!globalThis.krishnaTrack?1440:WIDTH;
    if(surface.width!==w){surface.width=w;surface.height=w*9/16}
    if(width===960)ctx.drawImage(frame,(WIDTH-width)/2,0);
    else if(width===surface.width)ctx.drawImage(frame,0,0);
    else ctx.drawImage(frame,0,0,surface.width,surface.height);
    if(shown<0)surface.style.visibility='visible';
    shown=best;stepStart=now;
    surface.dataset.frame=String(best+1);
    if(shown!==current)queue();
    // Small shifts sampled from the portrait. Move only the inner edges,
    // using transforms so scrolling never depends on layout or face detection.
    const root=document.documentElement;
    const phase=best<33?0:best<59?1:best<88?2:best<96?3:best<185?4:best<214?5:6;
    if(root.dataset.pose!==String(phase)){
      root.dataset.pose=String(phase);
      root.style.setProperty('--lean',[0,-.45,-.9,-.58,-.48,-1.25,-1.9][phase]+'vw');
      root.style.setProperty('--hand',[0,.75,1.66,.9,0,0,0][phase]+'vw');
    }

  }

  function trim(){
    while(decoded.size>maxDecoded){
      let remove,score=-Infinity;
      for(const i of decoded.keys()){
        if(i===current||i===shown||i===0)continue;
        const priority=next.indexOf(i);
        const rank=priority<0?1000+Math.abs(i-current):priority;
        if(rank>score){remove=i;score=rank}
      }
      if(remove===undefined)break;
      decoded.get(remove).close?.();
      decoded.delete(remove);
    }
  }

  async function decode(i){
    const blob=originals.has(i)?null:bytes.get(i);
    if(blob){
      if(window.createImageBitmap){
        try{return await createImageBitmap(blob)}catch{/* Try the browser's image decoder. */}
      }
      const url=URL.createObjectURL(blob);
      try{return await picture(url,i===current)}
      finally{URL.revokeObjectURL(url)}
    }
    const image=await picture(photo(i),i===current);
    originals.add(i);
    return image;
  }

  function pump(){
    if(!active)return;
    for(const i of moving?next.slice(0,3):next){
      if(inflight.size>=(moving?2:3))break;
      if(frozen&&shown>=0)break;
      if(decoded.has(i)||inflight.has(i)||failed.has(i))continue;
      if(!isEnd(i)&&!bytes.has(i)&&!local){
        if(embedded)continue;
        // Prioritize a direct original during a cold seek. Never wait for
        // a whole bundle or a scroll-end event to start an exact frame.
        if(i!==current||waiting>=2)continue;
      }
      const direct=!bytes.has(i)&&!isEnd(i);
      if(direct)waiting++;
      inflight.add(i);
      decode(i).then(img=>{
        if(!active){img.close?.();return}
        decoded.set(i,img);trim();
        if(!track&&i===0&&(small||frozen))ready();
        frameReady(i);
      }).catch(()=>failed.add(i)).finally(()=>{
        inflight.delete(i);
        if(direct)waiting--;
        pump();
      });
    }
  }
  function ensure(id){
    if(local||packs.has(id)||id<0||id>Math.ceil(COUNT/GROUP))return;
    packs.add(id);
    unpack(id,(i,blob)=>{
      bytes.set(i,blob);failed.delete(i);
      if(next.includes(i))pump();
    },controller.signal).catch(()=>{ /* Individual frames remain available on disk and on the web. */ });
  }
  function images(){
    // Opening the page or visiting in reading mode needs just the first JPEG.
    if(frozen||current===0&&!moving){next=[current];pump();return}
    const direction=Math.sign(delta)||1;
    const lead=Math.min(18,Math.max(1,Math.abs(delta)));
    const group=Math.floor(current/GROUP)+1;
    const key=Math.round(current/12)*12;
    const candidates=[current,current+delta,current+direction,current+direction*lead*2,
      current+2*direction,current-direction,current+3*direction,current-2*direction,
      current+4*direction,current+5*direction];
    if(!small){
      if(!local)ensure(0);
      if(current>0||embedded)ensure(group);
      if(current>0&&((direction>0&&current%GROUP>=12)||(direction<0&&current%GROUP<12)))
        ensure(group+direction);
      if(!isEnd(current)&&!bytes.has(current)&&!local)candidates.splice(1,0,key,key-direction*12);
      if(!mobile)candidates.push(current+6*direction,current+7*direction,current-3*direction);

    }else if(embedded||!compact&&current>0&&!isEnd(current))ensure(batch(current));
    next=Array.from(new Set(candidates.map(bounded)));
    if(small&&!embedded)next=next.slice(0,2);
    if(embedded)for(const i of next)if(!isEnd(i))ensure(batch(i));
    pump();
  }
  function setup(){
    if(initialized||frozen||!active)return;
    initialized=true;
    if(!small&&!local&&(!embedded||globalThis.krishnaTrack)&&typeof VideoDecoder==='function'){
      track=createTrack(variant,frameReady,()=>{
        track=null;
        if(!active)return;
        clearTimeout(direct);
        surface.dataset.engine='images';
        images();queue();
      });
    }
    surface.dataset.engine=track?'video':'images';
  }
  function plan(){
    if(!frozen)setup();
    if(!track){images();return}
    track.prepare(current,Math.sign(delta)||1);
    // Use high priority originals at both ends. A stalled or cold seek can
    // request one exact full-size WebP without blocking on a network batch.
    next=isEnd(current)?[current]:[];
    if(next.length)pump();
    clearTimeout(direct);
    if(!embedded&&!read(current)&&!isEnd(current)){
      const dest=current;
      direct=setTimeout(()=>{
        if(!active||frozen||dest!==current||read(dest))return;
        next=[dest];pump();
      },85);
    }
  }
  function prime(){
    if(!active||frozen||small)return;
    setup();
    if(track)track.prepare(current,Math.sign(delta)||1);
    else if(!current){moving=true;images();moving=false;pump()}
  }
  return {
    show(i){
      if(!active||frozen||current===i)return;
      lastChange=performance.now();
      if(shown===current)stepStart=lastChange;
      delta=i-current;current=i;
      clearTimeout(warm);clearTimeout(ahead);
      moving=true;
      surface.dataset.target=String(i+1);
      plan();queue();
      if(!track)ahead=setTimeout(()=>{moving=false;pump()},75);
    },
    freeze(stop){
      frozen=stop;
      clearTimeout(warm);clearTimeout(direct);
      track?.pause(stop);
      if(stop)ready();
      if(stop&&shown>=0)current=shown;
      surface.dataset.target=String(current+1);
      if(shown<0){next=[0];pump()}
      if(!stop){
        if(current||initialized)plan();
        else if(!small)warm=setTimeout(prime,0);
        queue();
      }
    },
    destroy(){
      active=false;
      ready();
      controller.abort();track?.close();
      clearTimeout(ahead);clearTimeout(direct);clearTimeout(warm);
      cancelAnimationFrame(scheduled);
      for(const img of decoded.values())img.close?.();
      decoded.clear();bytes.clear();
    }
  };
}
