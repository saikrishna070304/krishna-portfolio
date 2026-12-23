import {exportPdf,followUps,summaryText} from './report';
import {Copy} from './UI';
import React,{useState,useRef} from 'react';
import {compareSkills} from './matching';
import {Icon} from './UI';

const samples=[
  'Seeking a Salesforce developer with Flow Builder, Apex, Lightning Web Components, SOQL and MuleSoft experience.',
  'Data analyst with Python, SQL, Power BI and Excel skills. Experience with Airflow and Snowflake is a plus.',
  'AI operations specialist with LLM evaluation, prompt engineering, Python, SQL, multi-agent orchestration and LangChain.'
];
const categories=[['work','Linked work or credentials'],['listed','Listed in skills'],['exposure','Foundational or exposure'],['missing','Not listed in the résumé']];
export function JobMatch({selected}){
  const [draft,set]=useState('');
  const [result,show]=useState(null);
  const field=useRef(null);
  const output=useRef(null);
  function update(text){set(text);show(null)}
  function submit(e){
    e.preventDefault();
    if(!draft.trim())return;
    show(compareSkills(draft));
    requestAnimationFrame(()=>{
      output.current?.focus({preventScroll:true});
      output.current?.scrollIntoView({block:'nearest',behavior:'instant'});
    });
  }
  return <div className="matcher">
    <h2 id="summary-title">Match a job description<span>.</span></h2>
    <p>Compare the tools and skills in a job posting with Krishna’s résumé. Text stays in this tab and clears when you leave the matcher.</p>
    <form onSubmit={submit}>
      <label htmlFor="posting">Job description</label>
      <textarea id="posting" ref={field} value={draft} onChange={e=>update(e.target.value)}
        placeholder="Paste a role description or a list of skills…" spellCheck="false" autoComplete="off" maxLength={18000} rows={5}/>
      <div className="demo-actions">
        <button className="solid" disabled={!draft.trim()}>Compare skills</button>
        <button type="button" onClick={()=>{update(samples[selected??1]);field.current.focus()}}>Use example</button>
        <button type="button" disabled={!draft} onClick={()=>{update('');field.current.focus()}}>Clear</button>
      </div>
    </form>
    {result&&<div className="match-summary">
      <div ref={output} tabIndex="-1" role="status" className="match-heading">
        {result.total?<><b>{result.listed} of {result.total}</b> recognized skill groups appear in the résumé.</>:<b>No recognized skills. Try a technology name such as Python or SQL.</b>}
      </div>
      {!!result.total&&<>
        <div className="exports">
          <button onClick={()=>exportPdf(selected,result)}><Icon id="download" size={16}/>Export match PDF</button>
          <Copy text="Copy summary" label="summary" value={summaryText(selected,result)}/>
        </div>
        <div className="match-set tailored">
          <h3>Candidate summary</h3>
          <p>{result.results.work.length?('For this posting, my documented work and credentials cover '+result.results.work.map(x=>x.label).join(', ')+'. '):''}
          {result.results.work[0]?.connections[0]?'See '+result.results.work[0].connections[0].name+' for a relevant example.':'Review the evidence levels below before assessing fit.'}</p>
          <h3>Skills to clarify</h3>{followUps(result).map(s=><p key={s}>{s}</p>)}
        </div>
      </>}
      {categories.map(([key,label])=>{
        const items=result.results[key];
        if(!items.length)return null;
        return <div className={'match-set '+key} key={key}>
          <h3>{label} <span>({items.length})</span></h3>
          <ul>{items.map(item=><li key={item.label}>{key==='missing'?<span>{item.label}</span>:
            <a href={'#map-'+item.key} title={'Open '+item.label+' on the technology map'}>
              <span><b>{item.label}</b><small>{item.connections.map(c=>c.name).slice(0,2).join(' · ')||item.level}</small></span><Icon id="up" size={16}/>
            </a>}</li>)}</ul>
        </div>
      })}
    </div>}
    <p className="match-note">This keyword check groups aliases and counts each skill once. It includes exposure, skips unknown terms and can’t interpret context, years of experience or hiring suitability.</p>
  </div>
}
