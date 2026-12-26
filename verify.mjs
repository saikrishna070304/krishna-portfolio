import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';
import {createServer} from 'vite';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {salesRows,total,regions} from './src/sales.js';
import {COUNT,WIDTH,HEIGHT,photo,bundle,GROUP,batch} from './src/sequence.js';
import {checkMobile} from './verify-mobile.mjs';

async function checkContrast(vite){
  const {shadowLevel}=await vite.ssrLoadModule('/src/glass.js');
  const {light,columns,rows,step}=await vite.ssrLoadModule('/src/contrast.js');
  assert.equal(light.length,columns*rows*Math.ceil(COUNT/step));
  assert.equal(shadowLevel(25,15),'normal');
  assert.equal(shadowLevel(115,55),'medium');
  assert.equal(shadowLevel(200,100),'strong');
  assert.equal(shadowLevel(125,115,'strong'),'strong');
  assert.equal(shadowLevel(25,15,'strong'),'normal');
  const html=await readFile('index.html','utf8');
  const css=(await Promise.all([...html.matchAll(/href="\.\/(src\/[^"]+\.css)"/g)].map(m=>readFile(m[1],'utf8')))).join('\n');
  assert(!/\.backdrop::?(before|after)|--shade-copy|--veil|backdrop-filter/.test(css));
  assert(!/#portrait[^{}]*\{[^{}]*(?:opacity|mask-image|filter):/.test(css));
  assert(css.includes('.glass,dialog.glass::backdrop {background:transparent}'));
  for(const level of ['medium','strong'])assert(css.includes('.glass[data-light='+level+']'));
  assert(css.includes('-webkit-text-stroke:.38px'));
  console.log('Verified unshaded portrait, clear panels, brightness map and adaptive text shadows.');
}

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
async function validatePortfolio(vite){
  const {sections,primarySections,secondarySections}=await vite.ssrLoadModule('/src/navigation.js');
  const {demos,DemoView}=await vite.ssrLoadModule('/src/Demo.jsx');
  const {Featured}=await vite.ssrLoadModule('/src/Featured.jsx');
  const {Projects}=await vite.ssrLoadModule('/src/Projects.jsx');
  const {Workspace}=await vite.ssrLoadModule('/src/Workspace.jsx');
  const {projects,testimonials}=await vite.ssrLoadModule('/src/profile.js');
  const {Landing,Testimonials}=await vite.ssrLoadModule('/src/Sections.jsx');
  const {default:Brief}=await vite.ssrLoadModule('/src/Brief.jsx');
  const render=(component,props)=>renderToStaticMarkup(createElement(component,props));
  const destinations=items=>items.map(([id])=>id);
  assert.deepEqual(destinations(primarySections),['about','experience','projects','skills','contact']);
  assert.deepEqual(['home',...destinations(primarySections),...destinations(secondarySections)].sort(),destinations(sections).sort());
  assert.equal(destinations(sections).includes('testimonials'),testimonials.length>0);
  assert.equal(render(Testimonials,{items:[]}), '');
  for(const item of testimonials){
    assert(['quote','name','role','company'].every(key=>item[key]?.trim()),'Missing testimonial attribution');
    if(item.source)assert.equal(new URL(item.source).protocol,'https:');
  }
  const quote=render(Testimonials,{items:[{name:'Test author',role:'Role',company:'Organization',quote:'Test <text>',source:'https://example.com/'}]});
  assert(quote.includes('Test &lt;text&gt;')&&quote.includes('Test author')&&quote.includes('Read original'));
  const oldLocation=globalThis.location;
  try{
    globalThis.location=new URL('http://localhost/');
    const landing=render(Landing,{route:{id:'home',target:'home'}});
    for(const id of destinations(sections))assert(landing.includes('id="'+id+'"'),id);
    assert(landing.includes('id="work-points" hidden')&&!landing.includes('id="technology-map"'));
    assert(render(Landing,{route:{id:'map-python',target:'technology-map'}}).includes('id="technology-map"'));
    assert(render(Brief,{selected:null,stats:[]}).includes('Summary PDF'));
    assert(render(Brief,{matching:true,selected:null,stats:[]}).includes('textarea'));
  }finally{
    if(oldLocation===undefined)delete globalThis.location;
    else globalThis.location=oldLocation;
  }
  console.log('Verified section destinations, expandable content, testimonials and the recruiter tools.');
  const route={id:'featured'};
  const directory=render(Projects,{role:null,route});
  assert.match(directory,/data-demo="crm-automation"/);
  for(const [role,{id,title}] of demos.entries()){
    const demo=render(DemoView,{id});
    assert(demo.includes(title)&&demo.includes('Sample data'));
    assert(render(Featured,{role,route,saved:[]}).includes('data-demo="'+id+'"'));
    assert(directory.includes('id="'+id+'"'));
  }
  const publicRepos={'e-commerce':'e-commerce-store','meal-finder':'Meal-Finder','digital-resume':'digital-resume',atelier:'krishna-atelier'};
  for(const {id,results} of projects){
    const card=directory.split('<article id="'+id+'"')[1].split('</article>')[0];
    const description=card.indexOf('project-description'),stats=card.indexOf('project-results');
    const tools=card.indexOf('project-tools'),actions=card.indexOf('project-actions');
    assert(description>=0 && description<tools && tools<actions,id);
    assert(results?description<stats && stats<tools:stats===-1,id);
    assert(!card.includes('<img')&&!card.includes('sales-preview'),id);
    const repo=publicRepos[id];
    if(repo){
      for(const url of ['https://saikrishna070304.github.io/'+repo+'/','https://github.com/saikrishna070304/'+repo]){
        const anchor=card.split('<a ').find(a=>a.startsWith('href="'+url+'"'));
        assert(anchor?.includes('target="_blank" rel="noopener noreferrer"'),url);
        assert(card.indexOf(url)>actions);
      }
      assert(!card.includes('Try demo'));
    }else{
      assert(card.indexOf('Try demo')>actions,id);
      assert(render(Workspace,{tool:{type:'demo',id}}).includes('data-demo="'+id+'"'));
    }
  }
  const regionalTotals=regions.slice(1).map((_,i)=>total(salesRows(i+1)));
  assert.deepEqual(total(salesRows()),total(regionalTotals));
  assert.deepEqual(total(salesRows()),[487,106,193]);
  console.log('Verified menu destinations, project order, public links, private demos and dashboard totals.');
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
    await checkMobile(vite);
    await checkContrast(vite);
    await validatePortfolio(vite);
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
