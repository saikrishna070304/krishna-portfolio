import {Launch} from './Workspace';
import React,{useLayoutEffect,useState} from 'react';
import {projects} from './profile';
import {Icon} from './UI';
import {Counter} from './Highlights';
import {setFragment} from './navigation';

const stories=[
  {
    id:'sales-analytics',label:'Sales operations analytics',
    tools:'Salesforce · Python · Power BI',
    problem:'Sales teams needed to track conversion and pipeline velocity, but cleaning CRM records by hand slowed reporting.',
    solution:'I automated validation with Python and Pandas and paired Salesforce reports with Power BI dashboards to highlight regional trends and anomalies.',
    results:[['~40%','less manual cleaning'],['1,000+','CRM and sales records']]
  },
  {
    id:'project-r',label:'Project-R (R.A.D.H.A.)',
    tools:'Python · LLMs · SQLite',
    problem:'How can an assistant respond to voice and gestures while keeping sensitive actions under the user’s control?',
    solution:'I designed four specialist agents, a human approval step and a voice emergency stop. I tested data across 28 categories, including permissions and memory boundaries.',
    results:[['20,010','dataset records'],['0','exact duplicate prompts']]
  },
  {
    id:'crm-automation',label:'Salesforce CRM automation',
    tools:'Sales Cloud · Flow Builder',
    problem:'Scholarship reviews depended on several criteria. Recruiters also tracked interviews and placements by hand.',
    solution:'I routed applications by GPA and financial need. In Sales Cloud, Flow Builder sends reminders and updates interview status, while dashboards show hiring trends.',
    results:[['10+','hiring tasks automated'],['~30%','less manual entry']]
  }
];

export function Featured({role,route,saved,toggleSaved}){
  const [active,select]=useState(0);
  useLayoutEffect(()=>{
    if(role!==null)select([2,0,1][role]);
    else select(0);
  },[role]);
  useLayoutEffect(()=>{
    const index=stories.findIndex(s=>'featured-'+s.id===route.id);
    if(index>=0)select(index);
  },[route]);
  const story=stories[active];
  const p=projects.find(item=>item.id===story.id);
  const selected=saved.includes(p.id);
  function show(i){
    select(i);
    setFragment('featured-'+stories[i].id,true);
    if(matchMedia('(max-width:800px)').matches){
      const el=document.getElementById('case-study');
      if(el.getBoundingClientRect().top>innerHeight*.5)
        requestAnimationFrame(()=>el.scrollIntoView({block:'start'}));
    }
  }
  return <section id="featured" aria-labelledby="featured-heading" className="section split showcase">
    <div className="glass paper pick-story">
      <p className="eyebrow">Selected work</p>
      <h2 id="featured-heading">Featured<br/> Projects<span>.</span></h2>
      <div className="story-list" role="group" aria-label="Select a case study">
        {stories.map((s,i)=><button key={s.id} aria-controls="case-study" aria-pressed={active===i}
          onClick={()=>show(i)} onKeyDown={e=>{
            if(!['ArrowUp','ArrowDown'].includes(e.key))return;
            e.preventDefault();
            const next=(i+(e.key==='ArrowUp'?2:1))%3;
            e.currentTarget.parentElement.querySelectorAll('button')[next].focus({preventScroll:true});
            show(next);
          }}>
          <span className="story-no">0{i+1}</span>
          <span>{s.label}<small>{s.tools}</small></span>
          <Icon id="arrow" size={19}/>
        </button>)}
      </div>
      <a href="#projects" className="link">Browse all seven projects <Icon id="down" size={17}/></a>
    </div>
    <article id="case-study" className="glass paper case" aria-label="Selected project">
      <div className="row">
        <span className="label"><Icon id={p.icon} size={21}/>Case study 0{active+1} / 03</span>
        {p.state&&<span className="phase">{p.state}</span>}
        <button className="circle star-story" aria-pressed={selected} aria-label={(selected?'Remove from saved projects, ':'Save project, ')+p.title}
          title={selected?'Remove from saved':'Save for comparison'} onClick={()=>toggleSaved(p.id)}><Icon id="save" size={18}/></button>
      </div>
      <div aria-live="polite">
        <div key={p.id} className="case-body">
          <h3>{p.short}</h3>
          <div className="case-results">{story.results.map(([v,title])=><div key={title}><Counter value={v}/><small>{title}</small></div>)}</div>
          <h4>The challenge</h4><p>{story.problem}</p>
          <h4>My approach</h4><p>{story.solution}</p>
        </div>
      </div>
      <div className="case-actions">
        <Launch project={p}/>
        <a className="link full-case" href={'#'+p.id}>Architecture &amp; evidence</a>
        {saved.length>1?<a className="link" href="#projects-saved"><Icon id="compare" size={17}/>Compare saved ({saved.length})</a>:
        <button onClick={()=>show((active+1)%3)}>Next case <Icon id="arrow" size={18}/></button>}
      </div>
    </article>
  </section>
}
