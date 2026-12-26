import React,{useState} from 'react';
import {Icon} from './UI';
import {Evidence} from './Evidence';

const flows={
  'sales-analytics':[
    ['Salesforce','cloud','The pipeline starts with more than 1,000 CRM and sales records from Salesforce.'],
    ['Validation','code','Python and Pandas automate data checks. I track the scripts in Git and use SQL to work with the records.'],
    ['Reporting','chart','Salesforce reports and Power BI show conversion, pipeline velocity and regional performance.']
  ],
  'project-r':[
    ['Input','nodes','Voice and hand gestures provide input. The assistant uses speech recognition and camera-based tracking.'],
    ['Agents','workflow','Four specialist agents handle research, coding, media and monitoring.'],
    ['Approval','check','High-impact device actions need human approval. An independent voice command can stop the system.']
  ],
  'crm-automation':[
    ['Records','database','Custom objects hold scholarship applications. The campus tracker uses Sales Cloud accounts, opportunities and contacts.'],
    ['Rules','workflow','Validation rules check applications. GPA thresholds and financial need determine approval routing. Flow Builder manages interview reminders and status updates.'],
    ['Results','chart','The scholarship process routes approvals automatically. Campus reports show hiring trends, with over ten recurring tasks automated.']
  ],
  'e-commerce':[
    ['Storefront','bag','A responsive HTML and CSS layout presents shoes across screen sizes.'],
    ['Cart','code','JavaScript handles the interactive shopping cart.'],
    ['Database','database','The SQL schema was optimized for concurrent sessions and tested under simulated peak traffic.']
  ],
  'meal-finder':[
    ['Browse','meal','The responsive interface lets visitors explore meals from their browser.'],
    ['REST API','code','Client-side JavaScript fetches current meal information through a live API.'],
    ['Results','target','The page displays the returned meals across desktop and mobile layouts.']
  ],
  atelier:[
    ['Photos','up','The app prepares a pose and garment photo for a fitting.'],
    ['Try-on','hanger','Six ONNX models run on the phone to generate and score fitting candidates.'],
    ['Results','target','The app displays the selected fitting. The web demo shows recorded comparisons.']
  ],
  'digital-resume':[
    ['Profile','file','The résumé brings together experience, technical skills and projects.'],
    ['Interface','code','CSS media queries adapt the résumé to different screens.'],
    ['Contact','email','Direct contact links let visitors reach out from the résumé.']
  ]
};

// Concrete inputs, operations and outputs for the selected subsystem.
const traces={
 'sales-analytics':[
  ['CRM objects','Salesforce','Sales records'],['Sales records','Python + Pandas','Checked rows'],['Checked rows','Reports + Power BI','Regional KPIs']],
 'project-r':[
  ['Voice / gesture','Speech + vision','Command'],['Command','Task routing','Specialist agent'],['Sensitive action','User decision','Allow / deny']],
 'crm-automation':[
  ['Application','Custom objects','Student record'],['GPA + need','Validation rules','Review queue'],['Interview status','Flow Builder','Reminder']],
 'e-commerce':[['Product data','Responsive UI','Shoe catalog'],['Selected shoe','JavaScript','Updated cart'],['Concurrent sessions','SQL schema','Load test']],
 'meal-finder':[['Search terms','Browser','Request'],['Request','REST API','Recipe data'],['Recipe data','JavaScript','Meal results']],
 atelier:[['Photos','Preparation','Pose and garment'],['Inputs','ONNX Runtime','Candidates'],['Candidates','Scoring','Selected fitting']],
 'digital-resume':[['Résumé details','Sections','Profile'],['Profile','Web layout','Responsive page'],['Contact link','Browser','Email or profile']]
};
export function Architecture({project}){
  const [step,pick]=useState(0);
  const flow=flows[project.id];
  const trace=traces[project.id][step];
  return <div className="architecture">
    <h4 className="label">Architecture</h4>
    <div className="flow" role="group" aria-label={project.title+' architecture'}>
      {flow.map(([name,icon],i)=><React.Fragment key={name}>
        {i>0&&<Icon id="arrow" size={17}/>}
        <button aria-pressed={step===i} onClick={()=>pick(i)} onKeyDown={e=>{
          if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
          e.preventDefault();e.stopPropagation();
          const next=(i+(e.key==='ArrowLeft'?2:1))%3;
          pick(next);
          e.currentTarget.parentElement.querySelectorAll('button')[next].focus();
        }}><Icon id={icon} size={19}/>{name}</button>
      </React.Fragment>)}
    </div>
    <div aria-live="polite">
      <div className="trace" key={step}>
        {trace.map((label,i)=><div key={i}>
          <Icon id={['database',flow[step][1],'target'][i]} size={20}/>
          <small>{['Input','Process','Output'][i]}</small><strong>{label}</strong>
        </div>)}
      </div>
      <p>{flow[step][2]}</p>
    </div>
    <Evidence project={project}/>
  </div>
}
