import {columns,rows,step,light} from './contrast';

// Use the precomputed brightness grid instead of reading pixels on scroll.
// A small dead band prevents flicker as the portrait moves.
export function shadowLevel(peak,average,previous='normal'){
  const brightness=peak*.72+average*.28;
  if(brightness>112||(previous==='strong'&&brightness>96))return 'strong';
  if(brightness>72||(previous!=='normal'&&brightness>60))return 'medium';
  return 'normal';
}

export function adaptTextShadows(){
  const canvas=document.querySelector('#portrait canvas');
  const visible=new Set(),observed=new Set();
  let pending=0,timer=0,previous=-Infinity;
  function refresh(){
    pending=0;
    previous=performance.now();
    if(document.hidden)return;
    const box=canvas.getBoundingClientRect();
    if(!box.width||!box.height)return;
    const start=Math.floor((Number(canvas.dataset.frame||1)-1)/step)*columns*rows;
    const updates=[];
    // The phone track holds only the middle half of each source frame.
    const phone=canvas.width===960;
    const col=x=>{
      const u=(x-box.left)/box.width;
      return Math.max(0,Math.min(columns-1,Math.floor(columns*(phone ? .25+u*.5 : u))));
    };
    const row=y=>Math.max(0,Math.min(rows-1,Math.floor((y-box.top)*rows/box.height)));
    for(const panel of visible){
      const r=panel.getBoundingClientRect();
      if(r.top>=innerHeight||r.bottom<=0||!r.width||!r.height)continue;
      const x0=col(r.left+8),x1=col(r.right-8),y0=row(Math.max(r.top+6,0)),y1=row(Math.min(r.bottom-6,innerHeight));
      let peak=0,total=0,n=0;
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const l=light[start+y*columns+x];
        peak=Math.max(peak,l);
        total+=l;n++;
      }
      const level=shadowLevel(peak,total/Math.max(1,n),panel.dataset.light);
      if(panel.dataset.light!==level)updates.push([panel,level]);
    }
    for(const [p,level] of updates)p.dataset.light=level;
  }
  function schedule(){
    if(pending||timer)return;
    const delay=58-(performance.now()-previous);
    if(delay>0)timer=setTimeout(()=>{timer=0;pending=requestAnimationFrame(refresh)},delay);
    else pending=requestAnimationFrame(refresh);
  }
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target);
    schedule();
  });
  function discover(){
    for(const node of observed)if(!node.isConnected){observed.delete(node);visible.delete(node);observer.unobserve(node)}
    for(const node of document.querySelectorAll('.glass'))if(!observed.has(node)){observed.add(node);observer.observe(node)}
    schedule();
  }
  discover();
  const changed=new MutationObserver(discover);
  changed.observe(document.body,{childList:true,subtree:true});
  const size=new ResizeObserver(schedule);
  size.observe(document.querySelector('#app'));
  const frame=new MutationObserver(schedule);
  frame.observe(canvas,{attributes:true,attributeFilter:['data-frame']});
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  document.addEventListener('visibilitychange',schedule);
  return ()=>{
    observer.disconnect();changed.disconnect();size.disconnect();frame.disconnect();
    window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);
    document.removeEventListener('visibilitychange',schedule);
    cancelAnimationFrame(pending);clearTimeout(timer);
  };
}
