import React from 'react';
import {Out,Icon} from './UI';
import {resume} from './profile';
const proof={
 'sales-analytics':{
   intent:'Manual validation slowed reporting for regional sales teams.',
   change:'I used Python and Pandas to check Salesforce records before reporting in Power BI.',
   metric:['Manual cleaning effort','~40% less',60],page:2,
   source:'Based on the project results in my résumé. The interactive chart uses sample deals.'
 },
 'project-r':{
   intent:'A dataset can contain duplicated requests or invalid message sequences even when every file loads.',
   change:'I compared 10,000 new synthetic examples with 10,010 original prompts. The new batch spans 28 categories, including 1,800 examples of tool grounding and 900 covering memory boundaries.',
   checks:[['20,010','Records checked'],['0','Exact duplicate prompts'],['4 of 4','Reported checks passed']],page:2,
   source:'The new batch passed checks for schema, message order, empty messages and financial-guarantee phrases. These results measure dataset quality. Model accuracy remains untested here. The repository is private.'
 },
 'crm-automation':{
   intent:'Recruiters entered status changes and managed reminders by hand.',
   change:'I used Flow Builder to automate reminders and status updates, with reports for placement tracking.',
   metric:['Manual data entry','~30% less',70],page:2,
   source:'The résumé reports the change in manual entry. The internship certificate documents the Salesforce training.',
   url:'https://smartinternz.com/internships/salesforce_certificates/c2108e7d19cff3b516eaaf618574aeec'
 },
 'e-commerce':{intent:'Shoppers needed a cart that worked on smaller screens.',change:'I paired the responsive storefront with a JavaScript cart. The store checks stock at checkout. My résumé also describes a separate SQL load simulation.',page:3},
 'meal-finder':{intent:'A fixed recipe list limits what people can discover.',change:'I connected search to a live REST API and rendered the returned meals for mobile and desktop.',page:3},
 'atelier':{intent:'Virtual fittings need to work even when a phone loses connectivity.',change:'The Android app processes fitting inputs locally and saves progress so interrupted runs can resume.',page:3},
 'digital-resume':{intent:'A résumé needs to stay readable across screen sizes.',change:'I organized experience, skills and direct contact links in a responsive page. The repository shows the public web version.',page:3}
};
export function Evidence({project}){
 const record=proof[project.id];
 return <div className="proof">
  <h4>Challenge and solution</h4>
  <p>{record.intent}</p><p>{record.change}</p>
  {record.metric&&<div className="before-after">
    <strong>{record.metric[0]}</strong><b>{record.metric[1]}</b>
    {[['Before',100],['After',record.metric[2]]].map(([label,n])=>
     <div key={label}><span>{label}</span><i><i style={{width:n+'%'}}/></i><b>{n===100?'100':'~'+n}</b></div>)}
    <small>Relative effort, with the previous process set to 100. Original hours were not recorded in the résumé.</small>
  </div>}
  {record.checks&&<div id="dataset-results" className="qc-list"><strong>Project-R · Dataset validation</strong>{record.checks.map(([v,label])=><div key={label}><b>{v}</b> {label}</div>)}</div>}
  {record.source&&<p className="evidence-note">{record.source}</p>}
  <div className="proof-links">
   <a href={resume} download="Krishna-Resume.pdf"><Icon id="file" size={17}/>Résumé · p. {record.page}</a>
   {record.url&&<Out href={record.url}>Internship certificate</Out>}
   {project.id==='project-r'&&<a href="#skills-ai">AI skills</a>}
   {project.id==='sales-analytics'&&<a href="#map-python">Python experience</a>}
  </div>
 </div>
}
