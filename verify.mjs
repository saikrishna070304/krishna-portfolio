import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';
import {createServer} from 'vite';
import {COUNT,WIDTH,HEIGHT,photo,bundle,GROUP,batch} from './src/sequence.js';

export async function inspectFrames(root,write){
  const seen=new Set();
  const check=async file=>{
    const {width,height}=await sharp(file).metadata();
    assert.equal(width,WIDTH);
    assert.equal(height,HEIGHT);
  };
  for(let n=0;n<COUNT;n++)await check(root+'/'+(n===0||n===COUNT-1?photo(n):photo(n).replace('.jpg','.webp')));
  for(let id=0;id<=Math.ceil(COUNT/GROUP);id++){
    const data=await readFile(root+'/'+bundle(id));
    let offset=0;
    while(offset<data.length){
      const n=data.readUInt16LE(offset), length=data.readUInt32LE(offset+2);
      offset+=6;
      assert(n>0&&n<COUNT-1&&batch(n)===id&&!seen.has(n),'Invalid index in motion pack');
      assert(length>0&&offset+length<=data.length,'Truncated motion pack');
      const webp=data.subarray(offset,offset+length);
      await check(webp);
      if(write)await write(n,webp);
      seen.add(n);
      offset+=length;
    }
  }
  assert.equal(seen.size,COUNT-2);
  for(const variant of ['wide','desk','phone']){
    for(let id=0;id<COUNT/20;id++){
      const packets=await readFile(root+'/motion/scroll-'+variant+'-'+id+'.bin');
      let offset=0;
      for(let i=0;i<20;i++){
        const size=packets.readUInt32LE(offset);
        assert(size>0&&offset+4+size<=packets.length,'Bad motion packet');
        offset+=4+size;
      }
      assert.equal(offset,packets.length);
    }
  }
  assert.equal((await readFile(root+'/Krishna-Resume.pdf')).subarray(0,5).toString(),'%PDF-');
  console.log('Verified the complete frame sequence, compressed tracks and résumé.');
}
async function validate(){
  await inspectFrames('public',async (n,data)=>{
    const frame=await readFile('public/'+photo(n).replace('.jpg','.webp'));
    assert(frame.equals(data),'Individual frame does not match its motion pack');
  });
  const html=await readFile('index.html','utf-8');
  assert(html.includes('data-optimized'));
  assert(!html.includes('github.io/'),'The portfolio URL and preview must be independent of GitHub Pages.');
  for (const img of ['krishna-card.jpg','administrator.jpg','store.jpg','recipes.jpg']){
    const meta=await sharp('public/evidence/'+img).metadata();
    assert(meta.width>0&&meta.height>0);
    if(img==='krishna-card.jpg')assert(meta.width===1200&&meta.height===630);
  }
  const vite=await createServer({server:{middlewareMode:true,watch:null,hmr:false},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}});
  try{
    const {catalog,related}=await vite.ssrLoadModule('/src/knowledge.js');
    const {compareSkills}=await vite.ssrLoadModule('/src/matching.js');
    const {projects}=await vite.ssrLoadModule('/src/profile.js');
    assert.equal(new Set(catalog.map(s=>s.key)).size,catalog.length);
    assert.equal(catalog.length,45);
    assert.equal(projects.length,7);
    for(const item of catalog){
      assert(related(item).every(r=>r.id&&r.name));
      const match=compareSkills(item.label);
      assert(Object.values(match.results).flat().some(m=>m.key===item.key),item.label);
    }
    for(const [text,listed,total] of [['Python, Pandas, SQL, Python, Power BI, Apex, Docker, AWS',4,6],['JavaScript SQLite C# NoSQL',2,4],['C-level summary',0,0],['The rest of the team',0,0],['REST',1,1]]){
      const r=compareSkills(text);
      assert.deepEqual([r.listed,r.total],[listed,total],text);
    }
    assert.equal(compareSkills('Apex SOQL LWC').results.exposure.length,3);
    console.log('Validated project count, all skill keys, evidence links and matcher examples.');
  }finally{await vite.close()}
}
if(process.argv[1]?.endsWith('verify.mjs'))await validate();
