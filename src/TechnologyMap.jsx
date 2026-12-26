import React,{useState,useLayoutEffect} from 'react';
import {Icon} from './UI';
import {catalog,related} from './knowledge';
import {skills} from './profile';
import {setFragment} from './navigation';

const pinned=['salesforce','python','sql','power-bi','llm-evaluation'];
export function TechnologyMap({route}){
  const [selected,pick]=useState(pinned[0]);
  const [filter,setFilter]=useState('All');
  const item=catalog.find(s=>s.key===selected)||catalog[0];
  const links=related(item);
  const groups=['Experience','Projects','Credentials'].filter(g=>links.some(l=>l.group===g));
  function change(key){
    setFilter('All');pick(key);
    setFragment('map-'+key,true);
  }
  useLayoutEffect(()=>{
    if(route.id.startsWith('map-')){
      const entry=catalog.find(s=>s.key===route.id.slice(4));
      if(entry){pick(entry.key);setFilter('All')}
    }
  },[route]);
  const visible=links.filter(l=>filter==='All'||l.group===filter);
  return <div id="technology-map" className="technology-map" role="region" aria-labelledby="map-title">
    <div className="map-source glass paper">
      <a className="link back-skills" href="#skills">Back to skills <Icon id="up" size={16}/></a>
      <h3 id="map-title">Technology map<span>.</span></h3>
      <p>Follow a skill to the roles, projects and credentials where it appears.</p>
      <div className="option-row pins" role="group" aria-label="Popular skills">
        {pinned.map(key=><button key={key} aria-pressed={key===selected} onClick={()=>change(key)}>{catalog.find(t=>t.key===key).label}</button>)}
      </div>
      <label className="select-tech">Explore all {catalog.length} skills
        <select value={item.key} onChange={e=>change(e.target.value)}>
          {skills.map(area=><optgroup label={area.title} key={area.id}>
            {catalog.filter(s=>s.area===area).map(s=><option key={s.key} value={s.key}>{s.label}</option>)}
          </optgroup>)}
        </select>
      </label>
      <div className="source-node">
        <span className="circle"><Icon id={item.area.icon}/></span>
        <div><strong>{item.label}</strong><small>{item.level} · {item.area.title}</small></div>
      </div>
    </div>
    <div className="connection" aria-hidden="true"><i/></div>
    <div className="map-results glass paper" aria-live="polite">
      <h4>{item.label} <span>· {links.length} {links.length===1?'connection':'connections'}</span></h4>
      {!!links.length&&<div className="option-row" role="group" aria-label="Connection type">
        {['All',...groups].map(g=><button key={g} aria-pressed={filter===g} onClick={()=>setFilter(g)}>{g}</button>)}
      </div>}
      <div className="branches" key={selected}>
        {visible.map(l=><a key={l.id} href={'#'+l.id} className="map-node">
          <Icon id={l.icon} size={19}/><span><small>{l.group}</small><b>{l.name}</b></span><Icon id="up" size={16}/>
        </a>)}
        {!links.length&&<div className="listed-only"><p>{item.skill} appears in my résumé under {item.level.toLowerCase()}. I haven’t listed a specific project or role for it.</p><a href="#contact" className="link">Ask about this skill <Icon id="up" size={16}/></a></div>}
      </div>
    </div>
  </div>
}
