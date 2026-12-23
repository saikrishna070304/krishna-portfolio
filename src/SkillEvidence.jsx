import React,{useLayoutEffect,useRef} from 'react';
import {Icon} from './UI';
import {catalog,related} from './knowledge';
export function SkillEvidence({skill,level}){
  const ref=useRef();
  useLayoutEffect(()=>{
    if(ref.current.getBoundingClientRect().bottom>innerHeight)ref.current.scrollIntoView({block:'nearest'});
  },[skill]);
  const entry=catalog.find(item=>item.skill===skill);
  const links=related(entry);
  return <div ref={ref} role="region" className="evidence" aria-label={'Examples for '+skill}>
    <b>{entry.label} · {level}</b>
    {links.map(({id,icon,name})=><a key={id} href={'#'+id}><Icon id={icon} size={17}/>{name}<Icon id="up" size={15}/></a>)}
    {!links.length&&<a href="#contact">Ask about this skill <Icon id="up" size={15}/></a>}
    <a href={'#map-'+entry.key}><Icon id="nodes" size={17}/>Show on technology map <Icon id="down" size={15}/></a>
  </div>
}
