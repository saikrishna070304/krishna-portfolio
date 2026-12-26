import React,{useLayoutEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {COUNT, HEIGHT, WIDTH} from './sequence';
import {createRenderer} from './renderer';
import {Portfolio} from './Portfolio';

// Native scroll is the clock. Keep all 240 source positions in both directions.
function Portrait({frozen}){
  const canvas=useRef(null);
  const engine=useRef(null);
  useLayoutEffect(()=>{
    const surface=canvas.current;
    const phone=matchMedia('(max-aspect-ratio: 4/5)');
    // Never use the smaller desktop stream when the display needs more
    // than 1440 × 810 physical pixels, including high-density displays.
    const desk=matchMedia('(max-width:1440px) and (max-height:810px) and (max-resolution:1dppx)');
    const variant=()=>phone.matches?'phone':desk.matches?'desk':'wide';
    let active=variant();
    let renderer=createRenderer(surface,active);
    let paused=true, requested=true, range=1;
    function follow(){
      if(!paused)renderer.show(Math.min(1,Math.max(0,scrollY/range))*(COUNT-1));
    }
    function measure(){
      range=Math.max(1,document.documentElement.scrollHeight-innerHeight);
      follow();
    }
    function applyVisibility(){
      paused=requested||document.hidden;
      renderer.freeze(paused);
      measure();
    }
    function rotate(){
      if(active===variant())return;
      active=variant();
      renderer.destroy();
      renderer=createRenderer(surface,active);
      applyVisibility();
    }
    engine.current=stop=>{requested=stop;applyVisibility()};
    phone.addEventListener('change',rotate);
    desk.addEventListener('change',rotate);
    document.addEventListener('visibilitychange',applyVisibility);
    const observer=new ResizeObserver(measure);
    observer.observe(document.getElementById('app'));
    window.addEventListener('scroll',follow,{passive:true});
    window.addEventListener('resize',measure);
    return ()=>{
      observer.disconnect();
      phone.removeEventListener('change',rotate);
      desk.removeEventListener('change',rotate);
      document.removeEventListener('visibilitychange',applyVisibility);
      window.removeEventListener('scroll',follow);
      window.removeEventListener('resize',measure);
      renderer.destroy();
    };
  },[]);
  useLayoutEffect(()=>engine.current(frozen),[frozen]);
  return <canvas ref={canvas} width={WIDTH} height={HEIGHT}/>;
}

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const limited=()=>!!navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||'');
function App(){
  const [paused,setPaused]=useState(()=>reduced.matches||limited());
  const [reading,setReading]=useState(false);
  useLayoutEffect(()=>{
    const change=()=>setPaused(reduced.matches||limited());
    reduced.addEventListener('change',change);
    return ()=>reduced.removeEventListener('change',change);
  },[]);
  useLayoutEffect(()=>{
    document.documentElement.toggleAttribute('data-reading',reading);
    document.documentElement.toggleAttribute('data-still',reading||paused);
  },[reading,paused]);
  return <Portfolio portrait={<Portrait frozen={paused||reading}/>} controls={{paused,setPaused,reading,setReading}}/>;
}
createRoot(document.getElementById('app')).render(<App/>);
