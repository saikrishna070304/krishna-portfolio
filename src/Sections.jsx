import {assetRoot} from './sequence';
import {TechnologyMap} from './TechnologyMap';
import React,{useState,useLayoutEffect} from 'react';
import {name,email,phone,links,roles,jobs,projects,skills,credentials,education,testimonials} from './profile';
import {Icon,Copy,Socials,ResumeLink,Out,Search,Points} from './UI';

import {createPortal} from 'react-dom';
import {Counter,ShareFocus,Recruiter} from './Highlights';
import {SkillEvidence} from './SkillEvidence';
import {Projects} from './Projects';
import {SalesPreview} from './SalesPreview';
import {projectLink,areaID,jobID,focusID,setFragment} from './navigation';

function Hero({selected,select,recruit,stats}){
  const role=roles[selected];
  return <section id="home" className="hero wrap">
    <div className="intro">
      <div className="identity glass">
        <p className="hello">Hi, I’m</p>
        <h1>Krishna<span>.</span></h1>
        <p className="place"><Icon id="pin" size={17}/> Hyderabad, India</p>
        <Socials/>
      </div>
      <div className="focus glass">
        <div aria-live="polite" aria-atomic="true">
          {role?<><div className="focus-label"><button title="Back to all career highlights" aria-label="Clear role focus" className="reset-focus" onClick={()=>select(null)}><Icon id="close" size={15}/>Role focus</button><ShareFocus selected={selected}/></div><h2 key={selected} aria-label={role.title}>{role.lines[0]}{" "}<br/>{role.lines[1]}<span>.</span></h2></>:
          <h2 className="disciplines">Salesforce Certified<br/> Agentforce Specialist<span>.</span></h2>}
          <p>{role?role.intro:'I use Salesforce to route approvals, send interview reminders and track hiring.'}</p>
          {!role&&<div className="areas">Associate Analyst at Hitachi Digital</div>}
        </div>
        <div className="actions">
          <a className="pill primary" href={role?'#'+areaID(role.area):'#projects'}>View projects<span><Icon id="up" size={16}/></span></a>
          <button className="summary-open" onClick={()=>recruit(true)} aria-haspopup="dialog"><Icon id="brief" size={17}/>Recruiter view</button>
        </div>
      </div>
    </div>
    <div className="hero-base">
      <div className="metrics glass">{stats.map(([value,title,icon,href,job],i)=>
        <a key={title} href={job!==undefined?'#'+jobID(job):href} title={title+" · View supporting details"} aria-label={value+" "+title+" — view supporting details"}>
          <Icon id={icon} size={22}/><div><Counter value={value}/><span className="proof-arrow"><Icon id="up" size={14}/></span><small>{(shortLabels[selected]||defaultLabels)[i]}</small></div>
        </a>)}</div>
      <SalesPreview compact/>
    </div>
  </section>
}
const defaultLabels=['Tasks automated','Less manual entry','Data accuracy','Trailhead badges'];
const shortLabels=[
  ['Workflow prototypes','Tasks automated','Less manual entry','Rows imported'],
  ['Less time on issue resolution','Efficiency gain','CRM & sales records','Less manual cleaning'],
  ['AI dataset records','Evaluation categories','Duplicate prompts','Quality checks passed']
];
function Title({label,children}){
  return <><p className="eyebrow">{label}</p><h2>{children}</h2></>
}
const overview=[
  ['10+','Routine hiring tasks automated','workflow','#crm-automation'],
  ['~30%','Less manual data entry','chart','#crm-automation'],
  ['99.9%','Data and application accuracy','target','#data-accuracy'],
  ['229+','Trailhead badges','award','#credential-3']
];
const impact=[
  [
    ['3','Salesforce workflow prototypes','workflow','#experience',1],
    ['10+','Routine tasks automated','cloud',projectLink(projects[2])],
    ['~30%','Less manual data entry','chart',projectLink(projects[2])],
    ['15,746','Rows in one custom object import','database','#experience',1]
  ],
  [
    ['20%','Less time on retrieval and issue resolution','target','#experience',0],
    ['15%','Improvement in operational efficiency','chart','#experience',0],
    ['1,000+','CRM and sales records processed','database',projectLink(projects[0])],
    ['~40%','Less manual data cleaning','workflow',projectLink(projects[0])]
  ],
  [
    ['20,010','SFT and evaluation records','database',projectLink(projects[1])],
    ['28','Evaluation categories','nodes',projectLink(projects[1])],
    ['0','Exact duplicate prompts','copy',projectLink(projects[1])],
    ['100%','Pass rate on dataset quality checks','target',projectLink(projects[1])]
  ]
];
// Show additional work here instead of repeating the four hero numbers.
const workSamples=[impact[0][0],impact[1][2],impact[2][0]];
function About({selected,select,recruit}){
  const stats=impact[selected]??workSamples;
  return <section id="about" className="section split">
    <div className="glass paper sidebar">
      <h2>About me<span>.</span></h2>
      <h3 className="full-name">{name}</h3>
      <p className="body-copy">I specialize in Salesforce automation and reporting. At SmartInternz, I used Flow Builder to send interview reminders and update candidate records.</p>
      <p className="body-copy">At Hitachi Digital, I support Google Cloud by auditing over 500 records a week with SQL and Python. I also build Power BI dashboards.</p>
      <div className="about-links"><button className="link" aria-haspopup="dialog" onClick={()=>recruit('match')}><Icon id="compare" size={17}/>Match a job</button><ShareFocus selected={selected}/></div>
    </div>
    <div className="dashboard glass paper">
      <label className="impact-filter">
        <span>{roles[selected]?.title??'All career highlights'}</span>
        <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 9l7 7 7-7"/></svg>
        <select aria-label="Filter career highlights by role" value={selected??''} onChange={e=>select(e.target.value===''?null:Number(e.target.value))}>
          <option value="">All career highlights</option>
          {roles.map((r,i)=><option key={r.title} value={i}>{r.title}</option>)}
        </select>
      </label>
      <div className="work-samples" aria-live="polite">{stats.map(([value,title,,href,job])=>
        <a key={title} href={job!==undefined?'#'+jobID(job):href}>
          <Counter value={value}/><span>{title}</span><Icon id="up" size={17}/>
        </a>)}
      </div>
    </div>
  </section>
}
function Experience({job,showJob,route}){
  const entry=jobs[job];
  const [folded,fold]=useState(true);
  useLayoutEffect(()=>{if(route.job>=0)fold(false)},[route]);
  const highlights=[['500+ records per week','99.9% accuracy','15% efficiency gain'],['3 prototypes','10+ tasks automated','15,746 rows imported'],['Core Java','REST APIs','SQL integration']];
  return <section className="section split" id="experience">
    <div className="glass paper sidebar">
      <Title label="Career timeline">Experience<span>.</span></Title>
      <div className="job-choice" role="group" aria-label="Select employer">{jobs.map((j,i)=>
        <button key={j.company} aria-pressed={job===i} onClick={()=>{
          showJob(i);fold(true);setFragment(jobID(i),true);
          if(matchMedia('(max-width:800px)').matches)requestAnimationFrame(()=>document.querySelector('#job-details').scrollIntoView());
        }} aria-controls="job-details">
          <span>{j.company}<small>{j.role}</small><small>{j.dates}</small></span><Icon id="arrow"/>
        </button>)}
      </div>
    </div>
    <article aria-live="polite" id="job-details" className="glass paper">
      <p className="label">{entry.dates}</p>
      <h3>{entry.role}</h3>
      <p className="org">{entry.employer}{entry.location&&' · '+entry.location}</p>
      {entry.context&&<p className="org">Client · {entry.context}</p>}
      <ul className="stack milestones">{highlights[job].map((text,k)=><li id={job===0?['weekly-audits','data-accuracy'][k]:undefined} key={text}>{text}</li>)}</ul>
      <Points points={entry.points.slice(0,1)}/>
      <button className="details-toggle row" aria-controls="work-points" aria-expanded={!folded} onClick={()=>fold(!folded)}>{folded?'More responsibilities':'Show less'} <Icon id={folded?'plus':'minus'} size={18}/></button>
      <div id="work-points" hidden={folded}><Points points={entry.points.slice(1)}/></div>
      {job===1&&<Out className="link" href="https://smartinternz.com/internships/salesforce_certificates/c2108e7d19cff3b516eaaf618574aeec">Verify the eight-week internship</Out>}
    </article>
  </section>
}
function Skills({route}){
  const [activeSkill,chooseSkill]=useState(null);
  const [index,pick]=useState(0);
  const [search,query]=useState('');
  useLayoutEffect(()=>{
    if(route.skill>=0){chooseSkill(null);query('');pick(route.skill)}
  },[route]);
  const q=search.trim().toLowerCase();
  const matches=skills.filter(s=>[s.title,...s.groups.flatMap(g=>g[1])].some(str=>str.toLowerCase().includes(q)));
  const item=matches.includes(skills[index])?skills[index]:matches[0];
  return <section className="section split" id="skills">
    <div className="glass paper sidebar">
      <Title label="Skill explorer">Technical Skills<span>.</span></Title>
      <a className="map-access" href="#technology-map"><Icon id="nodes" size={17}/>Explore technology map <Icon id="down" size={16}/></a>
      <Search value={search} setValue={v=>{chooseSkill(null);query(v)}} placeholder="Find a skill or tool"/>
      <div className="skill-choice" role="group" aria-label="Skill areas">
        {matches.map(s=><button key={s.id} aria-controls="skill-details" aria-pressed={item===s} onClick={()=>{
          chooseSkill(null);pick(skills.indexOf(s));
          if(matchMedia('(max-width:800px)').matches)requestAnimationFrame(()=>document.getElementById('skill-details').scrollIntoView());
        }}>
          <Icon id={s.icon}/>{s.title}<Icon id="arrow" size={18}/>
        </button>)}
      </div>
    </div>
    <article className="glass paper" aria-live="polite" id="skill-details">{item?<>
      <h3>{item.title}</h3>
      <p className="hint">Select a skill to see related work or credentials.</p>
      {item.groups.map(([level,items])=><div className="level" key={level}><h4 className="label">{level}</h4>
        <ul>{items.map(t=><li key={t} className={q&&t.toLowerCase().includes(q)?'match':''}><button aria-pressed={activeSkill===t} onClick={()=>chooseSkill(activeSkill===t?null:t)}>{t}</button></li>)}</ul>
        {items.includes(activeSkill)&&<SkillEvidence skill={activeSkill} level={level}/>}</div>)}
      {item.evidence!=null?<a className="link" href={projectLink(projects[item.evidence])}>View related project <Icon id="up" size={17}/></a>:
      <a className="link" href="#hitachi-digital">See my work at Hitachi Digital <Icon id="up" size={17}/></a>}
    </>:<><h3>No matching skills</h3><button className="link" onClick={()=>query('')}>Show all skills <Icon id="arrow"/></button></>}</article>
    {route.target==='technology-map'&&<TechnologyMap route={route}/>}
  </section>
}
const verification=[
  ['Salesforce verification','https://trailhead.salesforce.com/credentials/verification','Credential 5595897 · 6 Jan 2025'],
  ['View on Microsoft Learn','https://learn.microsoft.com/en-in/users/saikrishna-6367/certifications/certification-details/certification.azure-ai-fundamentals','Credential I744-3822 · 10 May 2023'],
  ['View Trailhead profile',links.Trailhead],
  ['View Trailhead profile',links.Trailhead],
  ['View Python (Basic) certificate','https://www.hackerrank.com/certificates/f324bb9beca0','Python · F324BB9BECA0 · 2 Feb 2024']
];
function Credentials(){
  return <section className="section split" id="credentials">
    <div className="glass paper sidebar">
      <Title label="Credentials &amp; achievements">Certifications<span>.</span></Title>
      <Out href={links.Trailhead} className="link">Trailhead profile <Icon id="up"/></Out>
    </div>
    <div className="credentials glass paper">
      {credentials.map(([title,issuer,icon],i)=><div id={"credential-"+i} key={title}>
        <span className="circle"><Icon id={icon} size={23}/></span><div><h3>{title}</h3><p>{issuer}</p>{verification[i][2]&&<p className="proof-id">{verification[i][2]}</p>}
          <Out className="link" href={verification[i][1]}>{verification[i][0]} <Icon id="up" size={15}/></Out>
          {i===2&&<p><a className="link" href={globalThis.krishnaEvidence?.['administrator.jpg']||assetRoot+'evidence/administrator.jpg'} download="Krishna-Salesforce-Administrator-2024.jpg">Administrator certificate · Feb 2024 <Icon id="download" size={15}/></a></p>}</div>
      </div>)}
    </div>
  </section>
}
function Education(){
  return <section id="education" className="section">
    <div className="glass paper"><Title label="Academic background">Education<span>.</span></Title></div>
    <div className="schools glass paper">
      {education.map(([year,degree,place,score,note],i)=><article id={"school-"+i} key={year}>
        <p className="label">{year}</p>
        <div><h3>{degree}</h3><p>{place}</p></div>
        <div className="score"><b>{score}</b><p>{note}</p></div>
      </article>)}
    </div>
  </section>
}
function BeyondWork(){
  return <section id="beyond-work" className="section split beyond">
    <div className="glass paper sidebar">
      <Title label="Personal interests">Beyond Work<span>.</span></Title>
    </div>
    <ul className="interest-grid">
      {[['book','Reading novels'],['music','Listening to music'],['ball','Playing sports'],['code','Learning new technologies and skills']].map(([icon,t])=>
        <li className="glass" key={icon}><Icon id={icon} size={23}/><span>{t}</span></li>)}
    </ul>
  </section>
}
export function Testimonials({items=testimonials}){
  if(!items.length)return null;
  return <section className="section split" id="testimonials" aria-labelledby="testimonials-heading">
    <div className="glass paper sidebar"><h2 id="testimonials-heading">Testimonials<span>.</span></h2></div>
    <div className="glass paper recommendations">
      {items.map(({quote,name,role,company,source})=>
        <figure key={name+quote}>
          <blockquote cite={source}><p>“{quote}”</p></blockquote>
          <figcaption><strong>{name}</strong><span>{[role,company].filter(Boolean).join(' · ')}</span>
            {source&&<Out className="link" href={source}>Read original <Icon id="up" size={16}/></Out>}
          </figcaption>
        </figure>)}
    </div>
  </section>
}
function Contact(){
  return <section id="contact" className="section split">
    <div className="glass paper sidebar">
      <Title label="Let’s talk">Contact<span>.</span></Title>
      <p className="body-copy">{name}</p>
      <p className="place"><Icon id="pin" size={17}/>Hyderabad, India</p>
      <ResumeLink long/>
    </div>
    <div className="contact-list glass paper">
      {[[email,'email','mailto:'+email],[phone,'phone','tel:'+phone.replaceAll(' ','')]].map(([value,id,href])=>
        <div key={id}><a href={href}><Icon id={id}/>{value}</a><Copy value={value} label={id}/></div>)}
      {Object.entries(links).map(([key,href])=><Out key={key} href={href}><Icon id={key}/>{key}<Icon id="up" size={18}/></Out>)}
    </div>
  </section>
}
export function Landing({route,recruiting,recruit,go}){
  const [job,showJob]=useState(0);
  const [selected,pick]=useState(route.focus>=0?route.focus:null);
  function select(index,share=true){
    pick(index);
    if(share)setFragment(focusID(index),true);
  }
  useLayoutEffect(()=>{
    if(route.job>=0)showJob(route.job);
    if(route.focus>=0||route.id==='overview')pick(route.focus>=0?route.focus:null);
  },[route]);
  return <main>
    <Hero selected={selected} select={select} recruit={recruit} stats={impact[selected]??overview}/>
    {recruiting&&createPortal(<Recruiter initialMatch={recruiting==='match'} selected={selected} choose={select} stats={impact[selected]??overview} go={go} close={()=>recruit(false)}/>,document.body)}
    <div className="wrap">
      <About selected={selected} select={i=>select(i,false)} recruit={recruit}/>
      <Experience job={job} showJob={showJob} route={route}/>
      <Projects route={route} role={selected}/>
      <Skills route={route}/>
      <Credentials/>
      <Education/>
      <BeyondWork/>
      <Testimonials/>
      <Contact/>
    </div>
  </main>
}
