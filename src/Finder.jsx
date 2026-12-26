import React,{useEffect,useRef,useState} from 'react';
import {projects,jobs,skills,credentials,education,roles,name,email,phone,testimonials} from './profile';
import {areaID,jobID,skillID,wordsMatch} from './navigation';
import {Icon} from './UI';

function entry(id,type,title,text='',icon='arrow'){
  return {id,type,title,icon,text:[type,title,text].join(' ')};
}
const shortcuts=[
  entry('home','Home','Professional introduction','focus career roles','target'),
  entry('about','Profile','Career highlights',name,'target'),
  entry('job-match','Recruiter','Match a job description','compare qualifications keywords skills posting','compare'),
  entry('experience','Career','Work experience','','workflow'),
  entry('featured','Featured Projects','Three case studies','flagship project presentation','chart'),
  entry('projects','All Projects','All seven projects','portfolio filter search compare bookmarks','code'),
  entry('practice','GitHub','Coding practice','repos codemind Python Java C','GitHub'),
  entry('skills','Toolkit','Technical skills','technologies','database'),
  entry('technology-map','Skills','Technology map','connections evidence graph','nodes'),
  entry('credentials','Learning','Certifications & achievements','credentials','award'),
  entry('education','Education','Academic background','degree college school','book'),
  entry('beyond-work','Beyond Work','Personal interests','hobbies reading music sports novels learning new technologies','music'),
  ...(testimonials.length?[entry('testimonials','Experience','Testimonials','recommendations feedback')]:[]),
  entry('contact','Connect','Contact Krishna',[email,phone,name,'Hyderabad India LinkedIn GitHub Trailhead resume résumé download'].join(' '),'email')
];
const entries=[
  ...jobs.map((j,i)=>entry(jobID(i),'Experience',j.company+' · '+j.role,[j.dates,j.location,j.context,...j.points].join(' '),'workflow')),
  ...projects.map(p=>entry(p.id,'Project',p.title,[...p.stack,...p.points,p.group,p.state,p.teaser].join(' '),p.icon)),
  ...skills.map(s=>entry(skillID(s),'Skills',s.title,s.groups.flat(2).join(' '),s.icon)),
  ...credentials.map(([title,issuer,icon],i)=>entry('credential-'+i,'Credential',title,issuer,icon)),
  ...education.map(([year,title,...rest],i)=>entry('school-'+i,'Education',title,[year,...rest].join(' '),'book')),
  ...roles.map(r=>entry(areaID(r.area),'Projects',r.title,r.intro,'code')),
  ...shortcuts
];

export function Finder({close,go}){
  const box=useRef(null);
  const field=useRef(null);
  const [query,setQuery]=useState('');
  const [active,setActive]=useState(0);
  const results=query.trim()?entries.filter(x=>wordsMatch(x.text,query)):shortcuts;
  function choose(i){
    if(!results[i])return;
    close();
    go(results[i].id);
  }
  useEffect(()=>{
    const el=box.current;
    el.showModal();
    field.current.focus({preventScroll:true});
    return ()=>el.close();
  },[]);
  useEffect(()=>{
    box.current.querySelector('[aria-selected="true"]')?.scrollIntoView({block:'nearest',behavior:'instant'});
  },[active,query]);
  function keys(e){
    if(e.key==='Enter'){e.preventDefault();choose(active)}
    if(['ArrowDown','ArrowUp'].includes(e.key)&&results.length){
      e.preventDefault();
      setActive((active+results.length+(e.key==='ArrowDown'?1:-1))%results.length);
    }
  }
  return <dialog className="glass finder" ref={box} aria-label="Search portfolio" onCancel={close} onClick={e=>{
    if(e.target!==box.current)return;
    const r=box.current.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
  }}>
    <div className="finder-input">
      <Icon id="search" size={24}/>
      <input ref={field} value={query} type="text" role="combobox" aria-expanded="true" aria-controls="hits" aria-activedescendant={results.length?'hit-'+active:undefined}
        aria-label="Search the portfolio" placeholder="Find a skill, project or role" onKeyDown={keys}
        onChange={e=>{setQuery(e.target.value);setActive(0)}}/>
      <button aria-label="Close search" className="circle" onClick={close}><Icon id="close" size={18}/></button>
    </div>
    <div className="finder-caption" aria-live="polite">{query.trim()?results.length+' results':'Jump to a section'}</div>
    <div role="listbox" id="hits" aria-label="Results">
      {results.map(({title,type,id,icon},i)=><div key={id} id={'hit-'+i} role="option" aria-selected={i===active} onClick={()=>choose(i)}>
        <Icon id={icon}/><div><small>{type}</small><strong>{title}</strong></div><Icon id="up" size={16}/>
      </div>)}
    </div>
    {!results.length&&<p className="no-hits">No results. Try “SQL”, “Salesforce” or “Google Cloud”.</p>}
  </dialog>
}
