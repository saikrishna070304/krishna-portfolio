import React from 'react';
import {exportPdf,summaryFor,summaryText} from './report';
import {JobMatch} from './JobMatch';
import {roles,name,email,projects,jobs} from './profile';
import {Icon,Copy,ResumeLink} from './UI';
import {ShareFocus} from './Highlights';
import {jobID} from './navigation';

const examples=[
  [2,0],[0,3],[1]
];
const tools=['Salesforce administration · Flow Builder · Reports & dashboards','SQL · Python · Pandas · Power BI · Excel','LLM evaluation · Prompt engineering · Multi-agent orchestration'];

export default function Brief({matching,switchMode,selected,choose,stats}){
  const picks=examples[selected]||[2,0,1];
  return matching?<><button className="back-summary" onClick={()=>switchMode(false)}><Icon id="arrow" size={16}/>Back to summary</button>
      <JobMatch selected={selected}/></>:<>
    <button className="match-access" onClick={()=>switchMode(true)}><Icon id="compare" size={17}/>Match a job description <Icon id="arrow" size={17}/></button>
    <h2 id="summary-title">{name}</h2>
    <p>{jobs[0].role} at Hitachi Digital · Hyderabad<br/>Supporting Google Cloud since October 2025</p>
    <a className="link" href="#credentials">Salesforce Certified Agentforce Specialist <Icon id="up" size={15}/></a>
    <p>B.Tech in CSE (AI &amp; ML) · 2025 · 7.41 CGPA</p>
    <div className="summary-roles" role="group" aria-label="Recruiter focus">
      {['Overview','Salesforce','Data','GenAI'].map((label,i)=><button key={label} aria-pressed={(selected??-1)===i-1} onClick={()=>choose(i?i-1:null)}>{label}</button>)}
    </div>
    <div aria-live="polite">
      <h3>{roles[selected]?.title||'Career highlights'}</h3>
      <div className="brief-copy">{summaryFor(selected).map(s=><p key={s}>{s}</p>)}</div>
      <div className="exports">
        <button onClick={()=>exportPdf(selected)}><Icon id="download" size={16}/>Summary PDF</button>
        <Copy text="Copy summary" label="summary" value={summaryText(selected)}/>
      </div>
      <p>{tools[selected]||'Salesforce · SQL · Python · Power BI · LLM evaluation'}</p>
      <div className="summary-metrics">{stats.slice(0,2).map(([v,title,,href,job])=><a href={job===undefined?href:'#'+jobID(job)} key={title}><b>{v}</b> {title}</a>)}</div>
      <div className="examples">{picks.map(i=><a href={'#'+projects[i].id} key={i}><Icon id={projects[i].icon} size={18}/>{projects[i].short||projects[i].title}<Icon id="up" size={16}/></a>)}</div>
    </div>
    <div className="summary-actions"><ResumeLink/><a href={'mailto:'+email} className="link">Email Krishna <Icon id="email" size={18}/></a><ShareFocus selected={selected}/></div>
    </>;
}
