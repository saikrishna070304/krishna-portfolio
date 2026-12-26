import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Icon,ResumeLink,Socials} from './UI';
import {ToolsProvider,Workspace} from './Workspace';
import {Landing} from './Sections';
import {adaptTextShadows} from './glass';
import {Finder} from './Finder';
import {primarySections,secondarySections,sections,useNavigation} from './navigation';

function Header({find,controls:{reading,setReading,paused,setPaused}}){
  const [open,setOpen]=useState(false);
  const [more,setMore]=useState(false);
  const [current,setCurrent]=useState('home');
  const toggle=useRef();
  useLayoutEffect(()=>{
    const items=sections.map(([id])=>document.getElementById(id));
    let offsets=[],edge=0,last=0,active='';
    const update=()=>{
      const y=scrollY;
      const id=y>=last?'contact':sections[offsets.findLastIndex(top=>top<y+edge)]?.[0]||'home';
      if(id!==active){active=id;setCurrent(id)}
    };
    const measure=()=>{
      edge=(innerWidth<=1000||innerWidth<=innerHeight)?innerHeight*.39+38:innerHeight*.33;
      last=document.documentElement.scrollHeight-innerHeight-3;
      const y=scrollY;
      offsets=items.map(el=>el.getBoundingClientRect().top+y);
      update();
    };
    const observer=new ResizeObserver(measure);
    items.forEach(el=>observer.observe(el));
    measure();
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',measure);
    return ()=>{observer.disconnect();window.removeEventListener('scroll',update);window.removeEventListener('resize',measure)};
  },[]);
  useEffect(()=>{
    if(!open){setMore(false);return}
    const close=()=>setOpen(false);
    const esc=e=>{if(e.key==='Escape'){close();toggle.current.focus()}};
    const outside=e=>{if(!e.target.closest('header'))close()};
    window.addEventListener('keydown',esc);
    window.addEventListener('scroll',close,{passive:true});
    document.addEventListener('pointerdown',outside);
    return ()=>{
      window.removeEventListener('keydown',esc);
      window.removeEventListener('scroll',close);
      document.removeEventListener('pointerdown',outside);
    }
  },[open]);
  const activeLink=current==='featured'?'projects':current;
  const motionLabel=reading?'Animation paused':paused?'Resume animation':'Pause animation';
  return <header className="topbar" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}>
    <div className="wrap toolbar glass">
      <a className="wordmark" href="#home" aria-label="Krishna, home" onClick={()=>setOpen(false)}>Krishna<span>.</span></a>
      <nav aria-label="Main" className="primary-nav" onClick={()=>setOpen(false)}>
        {primarySections.map(([id,label,short])=><a key={id} aria-current={id===activeLink?'location':undefined} href={'#'+id}>{short||label}</a>)}
      </nav>
      <div className="header-tools">
        <button aria-label="Search portfolio"  aria-keyshortcuts="/" title="Search portfolio (/)" className="find" onClick={()=>{setOpen(false);find()}}><Icon id="search" size={19}/></button>
        <ResumeLink/>
        <button className="toggle" ref={toggle} aria-controls="menu" aria-expanded={open} aria-label={open?'Close menu':'Open menu'}
          onClick={()=>setOpen(!open)}><Icon id={open?'close':'menu'} size={24}/></button>
      </div>
      <div className="more-panel glass" id="menu" hidden={!open}>
        <div role="navigation" aria-label="Portfolio sections">
          <div className="compact-links" onClick={()=>setOpen(false)}>
            {[sections[0],...primarySections].map(([id,label,short])=>
              <a key={id} aria-current={id===activeLink?'location':undefined} href={'#'+id}>{short||label}</a>)}
          </div>
          <button className="more-sections" aria-controls="other-sections" aria-expanded={more} onClick={()=>setMore(!more)}>
            More sections <Icon id={more?'minus':'plus'} size={17}/>
          </button>
          <div id="other-sections" onClick={()=>setOpen(false)}>
            {secondarySections.map(([id,label])=><a key={id} aria-current={current===id?'location':undefined}
              href={'#'+id}>{label}<Icon id="up" size={15}/></a>)}
          </div>
        </div>
        <div className="view-options">
          <button aria-pressed={reading} title="Stronger text shadows and still portrait" onClick={()=>setReading(!reading)}>
            <Icon id="book" size={18}/>Reading mode<Icon id={reading?'check':'plus'} size={16}/>
          </button>
          <button disabled={reading} title={reading?'Animation is paused in reading mode':motionLabel} onClick={()=>setPaused(!paused)}>
            <Icon id={paused||reading?'play':'pause'} size={18}/>{motionLabel}
          </button>
        </div>
      </div>
      <span className="progress" aria-hidden="true"/>
      <span className="motion-status" role="status" hidden><span className="sr-only">Preparing portrait animation</span></span>
    </div>
  </header>
}
export function Portfolio({portrait,controls}){
  const content=useRef(null);
  useEffect(adaptTextShadows,[]);
  const [tool,openTool]=useState(null);
  const [recruiting,recruit]=useState(false);
  const [finding,find]=useState(false);
  const {route,go,follow}=useNavigation();
  // The page is hidden while a modal is open, which can lose native return focus.
  const opener=useRef(null);
  const wasOpen=useRef(false);
  const overlay=!!(finding||recruiting||tool);
  useLayoutEffect(()=>{
    if(wasOpen.current&&!overlay){
      const origin=opener.current;
      const target=origin?.isConnected&&origin.getClientRects().length?origin:document.querySelector('.header-tools [aria-keyshortcuts]');
      target?.focus({preventScroll:true});
    }
    wasOpen.current=overlay;
  },[overlay]);
  useLayoutEffect(()=>{
    const page=content.current;
    const progress=document.querySelector('.progress');
    let viewport,narrow,range,frame=0;
    const clip=()=>{
      frame=0;
      const y=Math.max(0,scrollY);
      const cut=narrow&&viewport>=530?Math.min(1,Math.max(0,(scrollY-viewport*.12)/(viewport*.68))):0;
      const shield=Math.round(cut*viewport*.185);
      page.style.clipPath='inset(calc('+y+'px + var(--nav) + '+shield+'px) 0 0)';
      progress.style.transform='scaleX('+Math.min(1,y/range)+')';
    };
    const onScroll=()=>{if(!frame)frame=requestAnimationFrame(clip)};
    const measure=()=>{
      viewport=innerHeight;
      narrow=innerWidth<=1000||innerWidth<=viewport;
      range=Math.max(1,document.documentElement.scrollHeight-viewport);
      cancelAnimationFrame(frame);
      clip();
    };
    measure();
    const resize=new ResizeObserver(measure);
    resize.observe(page);
    window.addEventListener('resize',measure);
    window.addEventListener('scroll',onScroll,{passive:true});
    return ()=>{
      window.removeEventListener('resize',measure);
      window.removeEventListener('scroll',onScroll);
      cancelAnimationFrame(frame);
      resize.disconnect();
    };
  },[]);
  useEffect(()=>{
    const key=e=>{
      if(!document.querySelector('dialog[open]')&&e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.target.closest('input,textarea,select,[contenteditable]')){
        e.preventDefault();opener.current=e.target===document.body?null:e.target;find(true);
      }
    };
    window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  },[]);
  useEffect(()=>{
    let speed=0,y=scrollY,time=performance.now();
    const rate=()=>{
      const now=performance.now();
      speed=Math.abs(scrollY-y)/Math.max(1,now-time);time=now;y=scrollY;
    };
    window.addEventListener('scroll',rate,{passive:true});
    const io=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{
      if(!isIntersecting)return;
      // Omit entrances during an express scroll or long anchor jump.
      if(!document.documentElement.hasAttribute('data-still')&&speed<1.75)target.classList.add('entered');
      io.unobserve(target);
    }),{rootMargin:'0px 0px -4%'});
    document.querySelectorAll('.section').forEach(el=>io.observe(el));
    let last,button,tick=0,pointer;
    const reset=()=>{
      last?.style.removeProperty('--glint');
      button?.style.removeProperty('translate');
      last=button=null;
    };
    function paint(){
      tick=0;
      if(document.documentElement.hasAttribute('data-still')){reset();return}
      const {clientX:x,clientY:y,target}=pointer;
      const panel=target.closest('.glass');
      const control=target.closest('.pill,.summary-open,.demo-launch,.map-access');
      if(last!==panel||control!==button)reset();
      if(!panel)return;
      last=panel;
      const rect=panel.getBoundingClientRect();
      const u=x-rect.left,v=y-rect.top;
      const distance=Math.min(u,v,rect.width-u,rect.height-v);
      panel.style.setProperty('--glint',Math.max(.012,.15-distance/760));
      panel.style.setProperty('--px',Math.round(u)+'px');
      panel.style.setProperty('--py',Math.round(v)+'px');
      if(control){
        button=control;
        const r=button.getBoundingClientRect();
        const dx=(x-r.left)/r.width-.5,dy=(y-r.top)/r.height-.5;
        button.style.translate=(dx*5)+'px '+(dy*4)+'px';
      }
    }
    const shine=e=>{
      if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      pointer=e;
      if(!tick)tick=requestAnimationFrame(paint);
    };
    document.addEventListener('pointermove',shine,{passive:true});
    document.addEventListener('pointerleave',reset);
    window.addEventListener('blur',reset);
    return ()=>{
      io.disconnect();window.removeEventListener('scroll',rate);cancelAnimationFrame(tick);reset();
      document.removeEventListener('pointermove',shine);
      document.removeEventListener('pointerleave',reset);
      window.removeEventListener('blur',reset);
    };
  },[]);
  return <>
    <div className="backdrop" aria-hidden="true"><div id="portrait">{portrait}</div></div>
    <div className={'site'+(overlay?' finding':'')} onClick={follow} onFocusCapture={e=>{
      if(!e.target.closest('dialog'))opener.current=e.target;
    }}>
      <a className="skip" href="#home">Skip to main content</a>
      <Header controls={controls} find={()=>find(true)}/>
      <div ref={content}>
        <ToolsProvider value={openTool}><Landing route={route} recruiting={recruiting} recruit={recruit} go={go}/></ToolsProvider>
        <footer className="wrap glass">
          <a className="wordmark" href="#home">Krishna<span>.</span></a>
          <Socials/>
          <a className="link" href="#home">Back to top <Icon id="up" size={17}/></a>
        </footer>
      </div>
    </div>
    {tool&&<Workspace tool={tool} open={openTool} close={()=>openTool(null)} go={go}/>}
    {finding&&<Finder go={id=>id==='job-match'?recruit('match'):go(id)} close={()=>find(false)}/>}
  </>
}
