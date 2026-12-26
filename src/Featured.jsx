import React,{useLayoutEffect,useRef,useState} from 'react';
import {DemoView,demos} from './Demo';
import {projects} from './profile';
import {Icon} from './UI';
import {ProjectSummary} from './ProjectSummary';
import {setFragment} from './navigation';

export function Featured({role,route,saved,toggleSaved}){
  const tabs=useRef(null);
  const [active,select]=useState(role??0);
  useLayoutEffect(()=>select(role??0),[role]);
  useLayoutEffect(()=>{
    const index=demos.findIndex(d=>'featured-'+d.id===route.id);
    if(index>=0)select(index);
  },[route]);
  const {id}=demos[active];
  const p=projects.find(item=>item.id===id);
  const selected=saved.includes(id);
  function show(i){
    select(i);
    setFragment('featured-'+demos[i].id,true);
  }
  function nextCase(){
    const next=(active+1)%demos.length;
    show(next);
    const bar=tabs.current;
    bar.children[next].focus({preventScroll:true});
    bar.scrollIntoView({block:'start'});
  }
  return <section id="featured" aria-labelledby="featured-heading" className="section showcase glass">
    <div className="showcase-heading">
      <h2 id="featured-heading">Featured Projects<span>.</span></h2>
      <a href="#projects" className="link">All projects <Icon id="down" size={17}/></a>
    </div>
    <div ref={tabs} className="demo-tabs" role="group" aria-label="Select a case study">
      {demos.map((demo,i)=><button key={demo.id} aria-controls="case-study" aria-pressed={active===i}
        onClick={()=>show(i)} onKeyDown={e=>{
          if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
          e.preventDefault();
          const next=(i+(e.key==='ArrowLeft'?-1:1)+demos.length)%demos.length;
          e.currentTarget.parentElement.children[next].focus({preventScroll:true});
          show(next);
        }}>
        <Icon id={projects.find(item=>item.id===demo.id).icon} size={19}/>{demo.tab}
      </button>)}
    </div>
    <article id="case-study" aria-label="Selected project">
      <div className="case">
        <div className="row">
          <span className="label">Case study 0{active+1} / 0{demos.length}</span>
          {p.state&&<span className="phase">{p.state}</span>}
          <button className="circle star-story" aria-pressed={selected} aria-label={(selected?'Remove from saved projects, ':'Save project, ')+p.title}
            title={selected?'Remove from saved':'Save for comparison'} onClick={()=>toggleSaved(id)}><Icon id="save" size={18}/></button>
        </div>
        <div aria-live="polite">
          <div key={id} className="case-body">
            <h3>{p.short}</h3>
            <ProjectSummary project={p}/>
          </div>
        </div>
        <div className="case-actions">
          <a className="link full-case" href={'#'+id}>Architecture &amp; evidence <Icon id="down" size={16}/></a>
          {saved.length>1?<a className="link" href="#projects-saved"><Icon id="compare" size={17}/>Compare saved ({saved.length})</a>:
          <button onClick={nextCase}>Next case <Icon id="arrow" size={18}/></button>}
        </div>
      </div>
      <DemoView id={id}/>
    </article>
  </section>
}
