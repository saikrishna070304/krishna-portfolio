import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';

// Exercise the renderer with a deterministic phone surface and a mock network.
// Node has no native VideoDecoder, so verify both image fallback and request timing.
export async function checkMobile(vite){
  const poster='./motion/phone-start.webp';
  const bytes=await readFile('public/'+poster);
  for(const file of [bytes,'public/motion/phone-end.webp']){
    const {width,height}=await sharp(file).metadata();
    assert.deepEqual([width,height],[960,1080]);
  }
  assert(bytes.length<100000);
  const images=[],requests=[];
  const mocks={
    document:{documentElement:{dataset:{},style:{setProperty(){}},hasAttribute:key=>key==='data-optimized'},querySelector:()=>null},
    location:{protocol:'https:'},
    Image:class {
      async decode(){images.push(this.src);this.naturalWidth=this.src.includes('/phone-')?960:1920}
    },
    requestAnimationFrame:cb=>setImmediate(()=>cb(performance.now())),
    cancelAnimationFrame:clearImmediate,
    fetch:(url,{signal})=>new Promise((_,reject)=>{
      requests.push({url,signal});
      signal.addEventListener('abort',()=>reject(signal.reason),{once:true});
    })
  };
  const old=new Map();
  const stub=(key,value)=>{
    old.set(key,Object.getOwnPropertyDescriptor(globalThis,key));
    Object.defineProperty(globalThis,key,{configurable:true,value});
  };
  const blends=[];
  const canvas={width:1920,height:1080,style:{},dataset:{},getContext:()=>({drawImage(){
    if(this.globalAlpha>0&&this.globalAlpha<1)blends.push(this.globalAlpha);
  }})};
  const tick=()=>new Promise(resolve=>setImmediate(resolve));
  const settle=async()=>{await tick();await tick()};
  let engine;
  try{
    for(const [key,value] of Object.entries(mocks))stub(key,value);
    const {createRenderer,followDelay}=await vite.ssrLoadModule('/src/renderer.js');
    assert(followDelay(.1,16)>followDelay(.4,16));
    assert.equal(followDelay(.8,16),0);
    assert.equal(followDelay(-.4,8),0);
    engine=createRenderer(canvas,'phone');
    engine.freeze(false);
    await settle();
    assert.deepEqual(images,[poster]);
    assert.equal(requests.length,0);
    assert.deepEqual([canvas.width,canvas.height,canvas.dataset.frame],[960,1080,'1']);
    for(const i of [52,239,0]){
      engine.show(i);
      await settle();
      assert.equal(canvas.dataset.frame,String(i+1));
    }
    assert(images.includes('./frames/ezgif-frame-053.webp')&&images.includes('./motion/phone-end.webp'));
    assert(images.includes('./frames/ezgif-frame-054.webp'),'Upcoming frame should be prefetched');
    const start=performance.now()+1000;
    engine.show(.4,start);
    for(let n=0;n<18;n++)await settle();
    assert(blends.length>1&&Math.abs(blends.at(-1)-.4)<.001,'Sub-frame scroll should blend the two neighboring images');
    for(const [step,pos] of [1.4,2.4,3.4,2.4,1.4].entries()){
      engine.show(pos,start+(step+1)*16);
      await settle();
      assert.equal(+canvas.dataset.frame,Math.round(pos)+1,'Fast scrolling should track the latest position in either direction');
    }
    engine.show(0,start+96);
    for(let n=0;n<18;n++)await settle();
    assert.equal(canvas.dataset.frame,'1');
    assert.equal(requests.length,0);
    engine.destroy();

    stub('VideoDecoder',class {configure(){} close(){}});
    engine=createRenderer(canvas,'phone');
    engine.freeze(false);
    await new Promise(resolve=>setTimeout(resolve,10));
    assert.equal(requests.length,0,'Poster must load before the phone stream warms up');
    engine.show(3);
    assert.equal(requests[0]?.url,'./motion/scroll-phone-0.bin');
    engine.show(16);
    assert.equal(requests[1]?.url,'./motion/scroll-phone-1.bin');
    await new Promise(resolve=>setTimeout(resolve,80));
    await settle();
    assert.equal(canvas.dataset.frame,'17','A blocked video segment should fall back to the current image');
    engine.freeze(true);
    assert(requests.every(r=>r.signal.aborted));
    console.log('Verified phone poster, forward and reverse seeks, delayed segment loading and pause.');
  }finally{
    engine?.destroy();
    for(const [key,descriptor] of old){
      if(descriptor)Object.defineProperty(globalThis,key,descriptor);
      else delete globalThis[key];
    }
  }
}
