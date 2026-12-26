import React,{useLayoutEffect,useRef,useState} from 'react';
import {roles} from './profile';
import {Icon,Copy} from './UI';
import {focusID} from './navigation';

export function Counter({value}){ return <b>{value}</b> }

export function ShareFocus({selected}){
  if(location.protocol==='file:')return <Copy text="Copy section ID" label="section ID for a hosted portfolio" value={'#'+focusID(selected)}/>;
  return <Copy text={selected==null?'Copy overview link':'Copy role link'} label={selected==null?'overview link':'link for '+roles[selected].title} value={new URL('#'+focusID(selected),location.href).href}/>
}

const Brief=React.lazy(()=>import('./Brief').catch(()=>({default:BriefUnavailable})));
function BriefUnavailable(){
  return <p id="summary-title" role="alert">The summary couldn’t load. Refresh the page to try again.</p>
}
export function Recruiter({selected,choose,stats,close,go,initialMatch}){
  const [matching,match]=useState(initialMatch);
  function switchMode(to){
    match(to);
    requestAnimationFrame(()=>{
      if(!box.current)return;
      box.current.scrollTop=0;
      box.current.querySelector(to?'textarea':'.match-access')?.focus({preventScroll:true});
    });
  }
  const box=useRef();
  useLayoutEffect(()=>{
    const dialog=box.current;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  return <dialog ref={box} className={'recruiter glass'+(matching?' matching':'')} aria-labelledby="summary-title" onCancel={close} onClick={e=>{
    const link=e.target.closest('a[href^="#"]');
    if(link){
      e.preventDefault();e.stopPropagation();close();go(link.hash.slice(1));
    }else if(e.target===box.current){
      const r=box.current.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
    }
  }}>
    <div className="row"><p className="eyebrow">{matching?'Recruiter view':'30-second overview'}</p><button className="circle" aria-label="Close recruiter view" onClick={close}><Icon id="close"/></button></div>
    <React.Suspense fallback={<p id="summary-title" role="status">Loading summary…</p>}>
      <Brief matching={matching} switchMode={switchMode} selected={selected} choose={choose} stats={stats}/>
    </React.Suspense>
  </dialog>
}
