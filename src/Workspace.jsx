import React,{createContext,useContext,useLayoutEffect,useRef} from 'react';
import {Icon} from './UI';
import {Demo} from './Demo';
import {projects} from './profile';

const Tools=createContext(null);
export const ToolsProvider=Tools.Provider;
export const useTools=()=>useContext(Tools);
export function Launch({project}){
  const open=useTools();
  if(!projects.slice(0,3).includes(project))return null;
  return <button className="demo-launch" aria-haspopup="dialog" onClick={()=>open({type:'demo',id:project.id})}>
    <Icon id="play" size={16}/>Try demo
  </button>
}

export function Workspace({tool,open,close,go}){
  const dialog=useRef(null);
  useLayoutEffect(()=>{
    const el=dialog.current;
    el.showModal();
    return ()=>el.close();
  },[]);
  useLayoutEffect(()=>{dialog.current.scrollTop=0},[tool.type,tool.id]);
  return <dialog ref={dialog} className="workbench glass" aria-labelledby="tool-name" onCancel={close}
    onClick={e=>{
      const link=e.target.closest('a[href^="#"]');
      if(link&&!e.ctrlKey&&!e.metaKey){
        e.preventDefault();close();go(link.hash.slice(1));
      }else if(e.target===dialog.current){
        const r=dialog.current.getBoundingClientRect();
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
      }
    }}>
    <div className="tool-top">
      <p className="eyebrow" id="tool-name">Interactive project demos</p>
      <button aria-label="Close demo" className="circle" onClick={close}><Icon id="close" size={18}/></button>
    </div>
    <Demo id={tool.id} change={id=>open({type:'demo',id})}/>
  </dialog>
}
