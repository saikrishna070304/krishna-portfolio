import {exportPdf} from './report';
import {Launch} from './Workspace';
import {Featured} from './Featured';
import {Architecture} from "./Architecture";
import React,{useState,useLayoutEffect,useEffect} from 'react';
import {links,projects} from './profile';
import {Out,Points,Search,Icon,Copy} from './UI';
import {areas,wordsMatch,setFragment,areaID} from './navigation';

const atAGlance={
  'sales-analytics':['1,000+ CRM and sales records',['Python','Pandas','SQL','Power BI']],
  'project-r':['20,010 evaluation and training records',['Python','LLMs','SQLite']],
  'crm-automation':['10+ tasks automated',['Salesforce','Flow Builder']],
  'e-commerce':['Shopping cart and SQL load testing',['JavaScript','SQL','HTML','CSS']],
  'meal-finder':['Live meal search',['JavaScript','REST API']],
  'atelier':['Image uploads and outfit matching',['React','TypeScript','Tailwind CSS']],
  'digital-resume':['Responsive web résumé',['React','GitHub Pages']]
};
const storageKey='krishna-saved-projects';
function readSaved(){
  try{
    const ids=JSON.parse(localStorage.getItem(storageKey)||'[]');
    return projects.filter(p=>ids.includes(p.id)).map(p=>p.id);
  }catch{return []}
}
const urlFor=p=>location.protocol==='file:'?'#'+p.id:new URL('#'+p.id,location.href).href;

function Details({p,move,count,collapse}){
  return <div className="project-body" id={p.id+'-body'}>
    <Architecture project={p}/>
    <div className="implementation">
      <h4 className="label">What I built</h4>
      <Points points={p.points}/>
    </div>
    <div className="technology">
      <h4 className="label">Tech stack</h4>
      <ul className="stack">{p.stack.map(item=><li key={item}>{item}</li>)}</ul>
    </div>
    <div className="resources">
      <Launch project={p}/>
      {p.links?.map(([text,href])=><Out key={text} href={href} className="link">{text}<Icon id="up" size={17}/></Out>)}
      <div className="copy-link"><Copy label={'link to '+p.title} value={urlFor(p)}/>{location.protocol==='file:'?'Section ID':'Project link'}</div>
    </div>
    {move&&<div className="chapter-nav row">
      {count>1&&<button onClick={()=>move(-1)} className="prev"><Icon id="arrow" size={17}/>Previous</button>}
      <button className="fold" onClick={collapse}>Collapse <Icon id="chevron" size={16}/></button>
      {count>1&&<button onClick={()=>move(1)}>Next <Icon id="arrow" size={17}/></button>}
    </div>}
  </div>
}
function Practice(){
  return <div className="practice" id="practice">
    <div className="row glass practice-heading">
      <h2>Coding practice<span>.</span></h2>
      <Out href={links.GitHub} className="link">GitHub profile <Icon id="up"/></Out>
    </div>
    <div>{['Python','Java','C'].map(lang=>{
      const repo='codemind-'+lang.toLowerCase();
      return <Out key={repo} className="glass" href={links.GitHub+'/'+repo}>
        <Icon id="GitHub" size={25}/><div><h3>{lang} practice</h3><p>{repo}</p></div><Icon id="up" size={19}/>
      </Out>
    })}</div>
  </div>
}
export function Projects({route,role}){
  const [area,setArea]=useState('All');
  const [search,setSearch]=useState('');
  const [open,expand]=useState(null);
  const [saved,save]=useState(readSaved);
  const comparing=area==='Saved';
  useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify(saved))}catch{}},[saved]);
  useLayoutEffect(()=>{
    if(route.area||route.project||route.id==='projects'){
      setSearch('');
      setArea(route.area||'All');
      expand(route.project?.id||null);
    }
  },[route]);
  const filtered=projects.filter(p=>{
    const text=[...atAGlance[p.id].flat(),p.title,p.short,p.group,p.highlight,p.state,p.teaser,...p.points,...p.stack].join(' ');
    return (comparing?saved.includes(p.id):area==='All'||p.areas.includes(area))&&wordsMatch(text,search);
  });
  function toggleSaved(id){
    save(ids=>ids.includes(id)?ids.filter(x=>x!==id):[...ids,id]);
  }
  function changeArea(a){
    setSearch('');
    setArea(a);
    expand(null);
    setFragment(a==='All'?'projects':areaID(a),true);
  }
  function show(id,target=id){
    expand(id);
    setFragment(id||(area==='All'?'projects':areaID(area)),true);
    requestAnimationFrame(()=>{
      const card=document.getElementById(target);
      if(!card)return;
      card.querySelector('.project-toggle')?.focus({preventScroll:true});
      card.scrollIntoView({block:'start',behavior:'auto'});
    });
  }
  return <>
    <Featured role={role} route={route} saved={saved} toggleSaved={toggleSaved}/>
    <section id="projects" className="section" aria-labelledby="directory-heading">
    <div className="project-head glass paper">
      <div className="row heading">
        <div><p className="eyebrow">Project directory</p><h2 id="directory-heading">All Projects<span>.</span></h2></div>
        <div className="shortlist"><button className="save-filter" aria-pressed={comparing} onClick={()=>changeArea(comparing?'All':'Saved')}>
          <Icon id={saved.length>1?'compare':'save'} size={18}/>{saved.length>1?'Compare saved':'Saved'} ({saved.length})
        </button>
        {!!saved.length&&<button className="save-filter export-list" onClick={()=>exportPdf(role,null,saved)}><Icon id="download" size={16}/>Shortlist PDF</button>}</div>
      </div>
      <div className="project-filter row">
        <div role="group" aria-label="Project category" className="filters">
          {areas.map(a=><button key={a} aria-pressed={area===a} onClick={()=>changeArea(a)}>{a}{a==='All'?' ('+projects.length+')':''}</button>)}
        </div>
        <Search value={search} setValue={v=>{setSearch(v);expand(null)}} placeholder="Search projects or tools"/>
      </div>
      <div className="row feedback-line">
        <span role="status">{filtered.length} {filtered.length===1?'project':'projects'}</span>
        <span>{comparing?'Saved on this device':saved.length>1?'Select Compare saved to review your picks.':'Save two projects to compare them.'}</span>
      </div>
    </div>
    <div className={'results'+(comparing?' compare':'')}>
      {filtered.map((p,i)=>{
        const selected=saved.includes(p.id);
        const active=comparing||open===p.id;
        const move=offset=>show(filtered[(i+offset+filtered.length)%filtered.length].id);
        const heading=<>
          <span className="meta"><Icon id={p.icon} size={22}/><span className="label">{p.group}</span>{p.state&&<span className="phase">{p.state}</span>}</span>
          <strong>{active?p.title:p.short||p.title}</strong>
          <span className="teaser">{p.teaser}</span>
          {!active&&<span className="project-summary">
            <span className="deliverable">{atAGlance[p.id][0]}</span>
            <span className="stack-sample">{atAGlance[p.id][1].map(s=><span key={s}>{s}</span>)}</span>
          </span>}
        </>;
        return <article key={p.id} id={p.id} className={'project glass'+(active?' chosen':'')} onKeyDown={e=>{
          if(comparing)return;
          if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
          if(e.key==='Escape'&&active)show(null,p.id);
        }}>
          <div className="project-top">
            {comparing?<div className="project-label">{heading}</div>:
              <h3><button className="project-toggle" onClick={()=>show(active?null:p.id,p.id)} aria-expanded={active} aria-controls={active?p.id+'-body':undefined}>
                <span className="project-label">{heading}</span>
                <span className="circle"><Icon id={active?'minus':'plus'}/></span>
              </button></h3>}
            <button className="circle bookmark" aria-pressed={selected} aria-label={'Save '+p.title} title={selected?'Remove from saved':'Save for comparison'} onClick={()=>toggleSaved(p.id)}><Icon id="save" size={18}/></button>
          </div>
          {!active&&p.links?.some(([label])=>label.startsWith('Live')||label.startsWith('GitHub'))&&
            <div className="quick-links">{p.links.map(([label,url])=>
              <Out key={label} className="link" href={url}>{label} <Icon id="up" size={15}/></Out>)}</div>}
          {active&&<Details p={p} count={filtered.length} move={comparing?null:move} collapse={()=>show(null,p.id)}/>}
        </article>
      })}
      {!filtered.length&&<div className="empty glass paper">
        <h3>{comparing&&!search?'No saved projects yet':'No matching projects'}</h3>
        {comparing&&!search&&<p>Use the bookmark on a project to save it for comparison.</p>}
        <button className="link" onClick={()=>changeArea('All')}>Show all projects <Icon id="arrow"/></button>
      </div>}
    </div>
    <Practice/>
  </section>
  </>
}
