import {useEffect, useLayoutEffect, useState} from 'react';
import {projects,skills,jobs,roles,testimonials} from './profile';

export const sections=[
  ['home','Home'],['about','About'],['experience','Experience'],
  ['featured','Featured Projects'],['projects','All Projects','Projects'],
  ['skills','Technical Skills','Skills'],['credentials','Certifications'],
  ['education','Education'],['beyond-work','Beyond Work'],
  ...(testimonials.length?[['testimonials','Testimonials']]:[]),['contact','Contact']
];
export const primarySections=sections.filter(([id])=>['about','experience','projects','skills','contact'].includes(id));
export const secondarySections=sections.filter(section=>section[0]!=='home'&&!primarySections.includes(section));
export const jobID=i=>['hitachi-digital','smartinternz','hydro-tribe'][i];
export const skillID=s=>'skills-'+s.id;
export const areaID=area=>'projects-'+area.toLowerCase();
export const areas=['All',...roles.map(r=>r.area),'Web'];
export const focusID=i=>roles[i]?'focus-'+roles[i].area.toLowerCase():'overview';
export const projectLink=p=>'#'+p.id;
export const wordsMatch=(text,query)=>{
  const full=text.toLowerCase();
  return query.toLowerCase().trim().split(/\s+/).every(word=>full.includes(word));
};

function resolve(id,instant=false){
  const audit=id==="weekly-audits"||id==="data-accuracy";
  const job=audit?0:jobs.findIndex((_,i)=>jobID(i)===id);
  const skill=skills.findIndex(s=>skillID(s)===id);
  const project=projects.find(p=>p.id===(id==="dataset-results"?"project-r":id));
  const area=[...areas,'Saved'].find(a=>areaID(a)===id);
  const focus=roles.findIndex((_,i)=>focusID(i)===id);
  let target=focus!==-1||id==='overview'?'home':id;
  if(id.startsWith('map-'))target='technology-map';
  if(id.startsWith('featured-'))target='featured';
  if(job!==-1)target=audit?'job-details':'experience';
  if(skill!==-1)target='skills';
  if(area)target='projects';
  return {id,target,focus,job,skill,project,area,instant};
}
export function setFragment(id,replace=false){
  const fragment='#'+id;
  if(location.hash===fragment)return;
  try{history[replace?'replaceState':'pushState'](null,'',fragment)}
  catch{location.hash=fragment}
}

// Commit a selection before measuring its new scroll position.
export function useNavigation(){
  const [route,change]=useState(()=>resolve(location.hash.slice(1),true));
  function go(id){
    setFragment(id);
    change(resolve(id));
  }
  useEffect(()=>{
    const onHash=()=>change(resolve(location.hash.slice(1)||'home',true));
    window.addEventListener('hashchange',onHash);
    return ()=>window.removeEventListener('hashchange',onHash);
  },[]);
  useLayoutEffect(()=>{
    if(!route.id)return;
    let alive=true;
    const jump=()=>{
      if(!alive)return;
      const target=document.getElementById(route.target);
      if(!target)return;
      const still=document.documentElement.hasAttribute('data-still')||matchMedia('(prefers-reduced-motion:reduce)').matches;
      target.scrollIntoView({behavior:route.instant||still?'instant':'smooth',block:'start'});
      if(!route.instant){
        target.setAttribute('tabindex','-1');
        target.focus({preventScroll:true});
      }
    };
    if(route.instant)document.fonts.ready.then(()=>requestAnimationFrame(jump));
    else requestAnimationFrame(jump);
    return ()=>{alive=false};
  },[route]);
  function follow(e){
    const anchor=e.target.closest('a[href^="#"]');
    if(!anchor||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
    e.preventDefault();
    go(anchor.hash.slice(1));
  }
  return {route,go,follow};
}
