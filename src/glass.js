import {columns,rows,step,light} from './contrast';

// Sample the visible overlap of each panel and the cover-scaled portrait.
// Quantization and hysteresis keep the glass calm as the hand moves.
export function adaptGlass(){
  const canvas=document.querySelector('#portrait canvas');
  const visible=new Set(),observed=new Set();
  let pending=0,timer=0,previous=-Infinity;
  function refresh(){
    pending=0;
    previous=performance.now();
    if(document.hidden||document.documentElement.hasAttribute('data-reading'))return;
    const box=canvas.getBoundingClientRect();
    if(!box.width||!box.height)return;
    const start=Math.floor((Number(canvas.dataset.frame||1)-1)/step)*columns*rows;
    const updates=[];
    const col=x=>Math.max(0,Math.min(columns-1,Math.floor((x-box.left)*columns/box.width)));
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
      const blend=(peak*.68+total/Math.max(1,n)*.32);
      const alpha=Math.min(.48,Math.max(.055,(blend-68)/270));
      const tone=Math.round(alpha*20)/20;
      if(!panel.style.getPropertyValue('--veil')||Math.abs(+panel.style.getPropertyValue('--veil')-alpha)>.055)
        updates.push([panel,String(tone)]);
    }
    for(const [p,a] of updates)p.style.setProperty('--veil',a);
  }
  function schedule(){
    if(pending||timer)return;
    const delay=95-(performance.now()-previous);
    if(delay>0)timer=setTimeout(()=>{timer=0;pending=requestAnimationFrame(refresh)},delay);
    else pending=requestAnimationFrame(refresh);
  }
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target);
    schedule();
  });
  function discover(){
    for(const node of observed)if(!node.isConnected){observed.delete(node);visible.delete(node);observer.unobserve(node)}
    for(const node of document.querySelectorAll('.site .glass'))if(!observed.has(node)){observed.add(node);observer.observe(node)}
    schedule();
  }
  discover();
  const changed=new MutationObserver(discover);
  changed.observe(document.querySelector('.site'),{childList:true,subtree:true});
  const size=new ResizeObserver(schedule);
  size.observe(document.querySelector('#app'));
  const frame=new MutationObserver(schedule);
  frame.observe(canvas,{attributes:true,attributeFilter:['data-frame']});
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  return ()=>{
    observer.disconnect();changed.disconnect();size.disconnect();frame.disconnect();
    window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);
    cancelAnimationFrame(pending);clearTimeout(timer);
  };
}
