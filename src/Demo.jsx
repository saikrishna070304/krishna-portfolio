import React,{useState} from 'react';
import {Icon} from './UI';
import {projects} from './profile';

export function Options({label,values,active,choose,style=''}){
  return <div className={'option-row '+style} role="group" aria-label={label}>
    {values.map((item,i)=><button key={item} type="button" aria-pressed={i===active} onClick={()=>choose(i)}>{item}</button>)}
  </div>
}
const months=['Jan','Feb','Mar','Apr','May','Jun'];
const regions=['All regions','North','South','West'];
// Synthetic closed-won revenue (USD thousands), wins and all closed opportunities.
const records=[
  [[18,4,10],[23,5,11],[20,4,10],[35,7,12],[29,6,13],[42,9,14]],
  [[12,3,7],[21,5,8],[32,6,10],[19,4,9],[39,9,13],[44,10,15]],
  [[21,5,11],[15,3,6],[29,7,11],[23,5,9],[27,6,11],[38,8,13]]
];
const total=rows=>rows.reduce((sum,row)=>sum.map((v,i)=>v+row[i]),[0,0,0]);
const asPercent=(n,d)=>(100*n/d).toFixed(1)+'%';
function Sales(){
  const [region,filter]=useState(0),[metric,measure]=useState(0),[month,inspect]=useState(5);
  const rows=months.map((_,i)=>region?records[region-1][i]:total(records.map(r=>r[i])));
  const [revenue,won,closed]=total(rows);
  const series=rows.map(row=>row[metric]);
  const max=Math.max(...series);
  const [amount,wins,opportunities]=rows[month];
  const format=n=>metric?String(n):'$'+n+'k';
  return <>
    <h2>Sales performance<span>.</span></h2>
    <p className="tool-intro">Explore six months of sample CRM data. Select a region, then a month to inspect the pipeline.</p>
    <Options label="Sales region" values={regions} active={region} choose={filter}/>
    <div className="kpi-grid" aria-live="polite" aria-atomic="true">
      <div><small>Revenue</small><b>${revenue}k</b></div>
      <div><small>Deals won</small><b>{won}</b></div>
      <div><small>Win rate</small><b>{asPercent(won,closed)}</b></div>
    </div>
    <div className="plot-panel">
      <Options label="Chart metric" values={['Revenue','Deals won']} active={metric} choose={measure} style="metric-switch"/>
      <div className="sales-plot" role="group" aria-label={metric?'Monthly deals won':'Monthly revenue in US dollars'}>
        {series.map((n,i)=><button key={i} aria-pressed={month===i} onClick={()=>inspect(i)}>
          <span className="bar-track"><span className="bar" style={{height:100*n/max+'%'}}><strong>{format(n)}</strong></span></span>
          <span>{months[i]}</span>
        </button>)}
      </div>
    </div>
    <div className="result-line" role="status"><Icon id="chart"/>
      <p><b>{months[month]} · {regions[region]}</b><br/>${amount},000 in sales from {wins} wins across {opportunities} closed deals. Win rate of {asPercent(wins,opportunities)}.</p>
    </div>
  </>
}

function Pipeline({steps,active}){
  return <ol className="process">{steps.map((name,i)=>
    <li key={name} aria-current={i===active?'step':undefined} className={i<=active?'on':''}><span>{i<active?<Icon id="check" size={15}/>:i+1}</span>{name}</li>)}</ol>
}
function Scholarship(){
  const [gpa,setGpa]=useState(8.2),[need,changeNeed]=useState(true),[state,step]=useState('draft');
  const eligible=gpa>=7.5&&need;
  const reset=()=>{setGpa(8.2);changeNeed(true);step('draft')};
  const message={
    draft:eligible?'This application meets both example criteria. Submit it for a review.':
      [gpa<7.5?'GPA is below 7.5.':'',!need?'Financial need is unconfirmed.':''].filter(Boolean).join(' '),
    review:'Routed to the scholarship committee. Choose a decision to finish the simulation.',
    returned:'Returned for review. Update the application to run the rule again.',
    approved:'The sample award was approved. The student record now shows the decision.',
    revise:'The reviewer requested a correction. Adjust the criteria and resubmit.'
  }[state];
  return <>
    <p className="tool-intro">This sample rule routes applications with a GPA of at least 7.5 and confirmed financial need to a reviewer.</p>
    <div className="input-surface">
      <label className="row" htmlFor="sample-gpa">GPA out of 10 <strong>{gpa.toFixed(1)}</strong></label>
      <input id="sample-gpa" type="range" min="0" max="10" step="0.1" value={gpa} onChange={e=>{setGpa(+e.target.value);step('draft')}}/>
      <label className="check-field"><input type="checkbox" checked={need} onChange={e=>{changeNeed(e.target.checked);step('draft')}}/>Financial need confirmed</label>
    </div>
    <Pipeline active={state==='approved'?2:state==='review'?1:0} steps={['Application','Review','Award']}/>
    <div className="result-line" role="status"><Icon id="workflow"/><p>{message}</p></div>
    <div className="demo-actions">
      {state==='review'?<><button className="solid" onClick={()=>step('approved')}>Approve</button><button onClick={()=>step('revise')}>Request changes</button></>:
        state!=='approved'&&<button className="solid" onClick={()=>step(eligible?'review':'returned')}>Submit application</button>}
      <button onClick={reset}>Reset</button>
    </div>
  </>
}
function Recruitment(){
  const [slot,pick]=useState(0),[state,step]=useState(0);
  const times=['10 am','2 pm','4 pm'];
  return <>
    <p className="tool-intro">Move a fictional candidate through a campus hiring workflow. Each stage updates the CRM record.</p>
    <div className="input-surface">
      <div className="row"><b>Candidate 024</b><span>Analyst</span></div>
      <p>Choose an interview time for Tuesday</p>
      <Options label="Interview time" values={times} active={slot} choose={i=>{pick(i);step(0)}}/>
    </div>
    <Pipeline steps={['Applied','Interview','Decision']} active={Math.min(state,2)}/>
    <div className="result-line" role="status"><Icon id="brief"/><div>
      <b>{['Application received','Interview scheduled','Interview complete','Selected','On hold'][state]}</b>
      <p>{['Schedule an interview to trigger a reminder.', 'Reminder preview — Your analyst interview is on Tuesday at '+times[slot]+'.','The placement tracker is ready for a decision.','The placement report now includes one more hire.','The candidate remains in the review queue.'][state]}</p>
    </div></div>
    <div className="demo-actions">
      {state<2&&<button className="solid" onClick={()=>step(state+1)}>{state?'Complete interview':'Schedule interview'}</button>}
      {state===2&&<><button className="solid" onClick={()=>step(3)}>Select candidate</button><button onClick={()=>step(4)}>Place on hold</button></>}
      <button onClick={()=>{pick(0);step(0)}}>Reset</button>
    </div>
  </>
}
function CRM(){
  const [mode,set]=useState(0);
  return <>
    <h2>Salesforce workflows<span>.</span></h2>
    <Options label="CRM workflow" values={['Scholarships','Campus hiring']} active={mode} choose={set}/>
    {mode?<Recruitment/>:<Scholarship/>}
  </>
}

const commands=[
  ['Research','Find the win rate formula','Divide won deals by all closed deals and multiply by 100.'],
  ['Coding','Write a SQL count query','SELECT COUNT(*) FROM sample_deals WHERE stage = \'Won\''],
  ['Media','Organize photos on my device','The sample album now contains 12 photos.'],
  ['Monitoring','Check my system status','All four simulated agents are available.']
];
function Assistant(){
  const [task,pick]=useState(2),[phase,update]=useState('ready');
  const [owner,command,reply]=commands[task];
  const sensitive=task===2;
  const reset=()=>{pick(2);update('ready')};
  const ended=['done','denied','stopped'].includes(phase);
  return <>
    <h2>Project-R<span>.</span></h2>
    <p className="tool-intro">Pick a simulated voice command. The assistant routes it to a specialist and asks before changing device data.</p>
    <div className="commands" role="group" aria-label="Simulated voice commands">
      {commands.map(([,text],i)=><button key={text} aria-pressed={task===i} onClick={()=>{pick(i);update('ready')}}>
        <Icon id={['search','code','music','target'][i]} size={18}/>{text}</button>)}
    </div>
    <Pipeline steps={['Command',phase==='ready'?'Agent':owner,sensitive?'Permission':'Response']} active={phase==='ready'?0:phase==='review'?1:2}/>
    <div className="result-line" role="status"><Icon id="nodes"/><div>
      <b>{phase==='ready'?'Command ready':owner+' agent'}</b>
      <p>{({ready:command,review:'Moving files requires your permission. Allow this simulated change?',done:reply,denied:'Permission denied. The sample album is unchanged.',stopped:'Emergency stop activated. The pending action was canceled.'})[phase]}</p>
    </div></div>
    <div className="demo-actions">
      {phase==='ready'&&<button className="solid" onClick={()=>update(sensitive?'review':'done')}>Run command</button>}
      {phase==='review'&&<><button className="solid" onClick={()=>update('done')}>Allow</button><button onClick={()=>update('denied')}>Deny</button></>}
      {!ended&&<button onClick={()=>update('stopped')}>Emergency stop</button>}
      {ended&&<button className="solid" onClick={reset}>Try again</button>}
    </div>
    <p className="demo-note">Simulated responses only. Your microphone and files stay private.</p>
  </>
}
export function Demo({id,change}){
  const i=projects.findIndex(p=>p.id===id);
  const Body=[Sales,Assistant,CRM][i];
  return <>
    <Options label="Select a project demo" style="demo-switch" values={['Analytics','Project-R','Salesforce']} active={i} choose={idx=>change(projects[idx].id)}/>
    <div className="demo-view" key={id}>
      <div className="sandbox-label">Simulation · Sample data</div>
      <Body/>
      <a className="link" href={'#'+id}>View full project <Icon id="up" size={16}/></a>
    </div>
  </>
}
