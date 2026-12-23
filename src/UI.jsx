import React,{useState} from 'react';
import {links,resume} from './profile';

const paths = {
  pause:'M6 5h4v14H6zM14 5h4v14h-4z',
  play:'M7 4v16l13-8Z',
  brief:'M3 7h18v13H3zM8 7V4h8v3M3 11l9 3 9-3M12 12v4',
  share:'M9 15l6-6m-4-2 3-3a5 5 0 0 1 7 7l-3 3m-5 3-3 3a5 5 0 1 1-7-7l3-3',
  plus:'M5 12h14M12 5v14',
  minus:'M5 12h14',
  save:'M6 3h12v18l-6-4-6 4Z',
  compare:'M3 4h7v16H3zM14 4h7v16h-7z',
  chevron:'M5 9l7 7 7-7',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  up:'M5 19 19 5M6 5h13v13',
  down:'M12 3v17m-6-6 6 6 6-6',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4',
  pin:'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0ZM15 10a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
  trail:'M2 19 10 4l5 9 2-4 5 10ZM7 10l3 2 3-2m2 3 3 6',
  phone:'M5 3h3l2 5-2 2c1.3 3 3 4.7 6 6l2-2 5 2v3c0 1.5-1 2-3 2C11 21 3 13 3 6c0-2 1-3 2-3Z',
  email:'M3 5h18v14H3zM3 6l9 7 9-7',
  copy:'M8 8h12v13H8zM16 5V3H4v13h1',
  check:'M4 12l5 5L20 6',
  close:'M5 5l14 14M5 19 19 5',
  menu:'M3 8h18M3 16h18',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  chart:'M3 3v18h18M7 16v-3m6 3V9m6 7V5M6 8l4-3 3 1 5-4',
  cloud:'M8 18H6a4.3 4.3 0 0 1-.5-8.6 6.5 6.5 0 0 1 12.7-.9A4.8 4.8 0 0 1 18 18Z',
  award:'M18 9a6 6 0 1 1-12 0 6 6 0 1 1 12 0ZM8 14 6 22l6-3 6 3-2-8M10 9l1.5 1.5L14 8',
  windows:'M3 3h7.5v7.5H3zM13.5 3H21v7.5h-7.5zM3 13.5h7.5V21H3zm10.5 0H21V21h-7.5z',
  nodes:'M14.5 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM7 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm15 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM10.5 7 6 15.5M13.5 7l4.5 8.5M7 18h10',
  database:'M20 6c0 4-16 4-16 0s16-4 16 0Zm0 0v12c0 4-16 4-16 0V6m0 6c0 4 16 4 16 0',
  code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  workflow:'M3 3h7v7H3zM14 14h7v7h-7zM14 6h4v4M6 14v4h4',
  bag:'M5 7h14l2 14H3zM9 10V6a3 3 0 0 1 6 0v4',
  meal:'M3 3v5a3 3 0 0 0 6 0V3M6 3v18m13 0V3c-4 1-5 6-5 11h5',
  hanger:'M9 6a3 3 0 1 1 3 3v2L2 18v1h20v-1l-10-7',
  file:'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h4',
  book:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14',
  music:'M9 17V5l12-2v12M9 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm12-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM9 9l12-2',
  ball:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2v20M5 5c5 4 5 10 0 14M19 5c-5 4-5 10 0 14',
  target:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 9-9m-5 1v4h4'
};
export function Icon({id,size=20}){
  if(id==='GitHub'||id==='LinkedIn')return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
    <path d={id==='GitHub'?'M12 .8A11.5 11.5 0 0 0 8.4 23.2c.6.1.8-.2.8-.6v-2.2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.4-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1a2.4 2.4 0 0 1 .7-1.5c-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11.3 11.3 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.1c0 .4.2.7.8.6A11.5 11.5 0 0 0 12 .8Z':'M20 2H4a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2ZM8 19H5V9h3ZM6.5 7.7a1.75 1.75 0 1 1 0-3.5 1.75 1.75 0 0 1 0 3.5ZM19 19h-3v-5.1c0-3-3-2.7-3 0V19h-3V9h3v1.3c1.8-2.7 6-2.1 6 2.9Z'} fillRule="evenodd"/>
  </svg>;
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[id==='Trailhead'?'trail':id]}/></svg>
}

export function Out({href,children,...props}){
  return <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}</a>
}
export function Socials(){
  return <div className="socials">{Object.entries(links).map(([key,href])=>
    <Out aria-label={key} title={key} key={key} href={href}><Icon id={key} size={21}/></Out>)}</div>
}
export function ResumeLink({long=false}){
  return <a href={resume} className="pill" download="Krishna-Resume.pdf" aria-label="Download résumé PDF">{long?'Download résumé':'Résumé'}<span><Icon id="download" size={16}/></span></a>
}
export function Points({points}){
  return <ul className="points">{points.map(item=><li key={item}>{item.split('**').map((text,i)=>i%2?<strong key={i}>{text}</strong>:text)}</li>)}</ul>
}
export function Copy({value,label,text}){
  const [state,setState]=useState('');
  async function copy(){
    try{await navigator.clipboard.writeText(value);setState('Copied')}
    catch{
      const field=document.createElement('textarea');
      field.value=value;
      (document.querySelector('dialog[open]')||document.body).appendChild(field);
      field.select();
      const ok=document.execCommand('copy');
      field.remove();
      if(!ok){window.prompt('Copy '+label,value);return}
      setState('Copied');
    }
    setTimeout(()=>setState(''),2000);
  }
  return <button type="button" className={text?'share-link':'copy circle'} aria-label={'Copy '+label} title={'Copy '+label} onClick={copy}><Icon id={state?'check':text?'share':'copy'} size={16}/><span role="status">{state||text}</span></button>
}
export function Search({value,setValue,placeholder}){
  return <div className="search"><Icon id="search" size={18}/><input type="search" value={value} onChange={e=>setValue(e.target.value)} placeholder={placeholder} aria-label={placeholder}/>
    {value&&<button onClick={()=>setValue('')} aria-label="Clear search"><Icon id="close" size={17}/></button>}
  </div>
}
