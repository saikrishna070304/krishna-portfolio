import {name,email,phone,roles,links,projects} from './profile';

const profiles=[
 ['Salesforce Certified Agentforce Specialist with hands-on experience in approval routing, Flow Builder and CRM reporting. At SmartInternz, I configured three workflow prototypes and managed a 15,746-row import.', 'I automated more than ten recurring tasks in the campus hiring workflow, reducing manual data entry by about 30%.'],
 ['I use SQL, Python and Core Java to audit more than 500 enterprise records a week at Hitachi Digital, maintaining 99.9% data and application accuracy.', 'I paired Salesforce reporting with Power BI and automated validation with Pandas, reducing manual cleaning by about 40%.'],
 ['I build evaluation datasets and test how AI assistants handle tool permissions and sensitive requests. Project-R combines four specialist agents with human approval and an independent stop command.', 'I checked 20,010 synthetic records across 28 categories and found zero exact duplicate prompts. Project-R is in progress.'],
 ['I’m a Salesforce Certified Agentforce Specialist. I used Flow Builder to automate over ten recurring hiring tasks, reducing manual data entry by about 30%.', 'As an Associate Analyst at Hitachi Digital, I support Google Cloud. I audit more than 500 records a week using SQL, Python and Core Java, maintaining 99.9% data and application accuracy.']
];
export const summaryFor=selected=>profiles[selected??3];
export const roleFor=selected=>roles[selected]?.title||'Salesforce automation and reporting';
export const sectionsFor=result=>[
 ['Linked work or credentials',result.results.work],
 ['Listed skills',result.results.listed],
 ['Foundational knowledge or exposure',result.results.exposure],
 ['Not listed in the résumé',result.results.missing]
];
export const followUps=result=>{
  const {listed,exposure,missing}=result.results;
  const advice=[];
  if(listed.length)advice.push('Ask for a work example using '+listed.map(x=>x.label).join(', ')+'.');
  if(exposure.length)advice.push('Check hands-on depth in '+exposure.map(x=>x.label).join(', ')+'. These are listed as foundational skills or exposure.');
  if(missing.length)advice.push('Confirm whether '+missing.map(x=>x.label).join(', ')+' are required. The résumé gives no evidence for these terms.');
  if(!advice.length&&result.total)advice.push('All recognized groups have related work or credentials. Confirm the scope and duration of that experience.');
  return advice;
};
const address=()=>location.protocol==='https:'&&!location.hostname.endsWith('preview.chatgpt.site')?location.origin+location.pathname:'';
export function summaryText(selected,result=null){
  const rows=[roleFor(selected),...summaryFor(selected)];
  if(result?.results.work.length)rows.push('Relevant to this role — '+result.results.work.map(x=>x.label).join(', ')+'.');
  return rows.join('\n\n');
}
export function makeRows(selected,result,saved){
  const rows=[['title',saved?'Project shortlist':result?'Job description review':'Candidate overview'],
    ['heading',roleFor(selected)],...summaryFor(selected).map(s=>['text',s])];
  if(result){
    rows.push(['heading',result.listed+' of '+result.total+' recognized groups appear in the résumé'],
      ['note','Counts include exposure. Keywords cannot establish years, depth or suitability. Unrecognized requirements are omitted.']);
    for(const [label,items] of sectionsFor(result)){
      if(!items.length)continue;
      rows.push(['sub',label+' ('+items.length+')']);
      for(const item of items){
        const evidence=item.connections?.map(c=>c.name).join(' / ');
        rows.push(['detail',item.label+(evidence?'  —  '+evidence:'')]);
      }
    }
    rows.push(['heading','Interview follow-up'],...followUps(result).map(s=>['text',s]));
  }
  const picks=saved?projects.filter(p=>saved.includes(p.id)):
    result?projects.filter(p=>result.results.work.some(i=>i.connections.some(link=>link.id===p.id))).slice(0,3):
    (selected==null?[2,0,1]:[[2,0],[0,3],[1]][selected]).map(i=>projects[i]);
  if(picks.length)rows.push(['heading',saved?'Saved projects ('+picks.length+')':'Relevant projects']);
  for(const p of picks){
    rows.push(['sub',p.title+(p.state?'  ·  '+p.state:'')],['text',p.teaser]);
    if(p.results?.length)rows.push(['detail',p.results.map(([value,label])=>value+' '+label).join('  ·  ')]);
    rows.push(['detail',(p.tools??p.stack).join('  /  ')]);
    if(address())rows.push(['url',address()+'#'+p.id]);
    for(const [,url] of p.links||[])rows.push(['url',url]);
  }
  rows.push(['heading','Credentials and contact'],['text','Salesforce Certified Agentforce Specialist  ·  Credential 5595897'],
    ['text','Microsoft Azure AI Fundamentals  ·  Credential I744-3822'],['url',links.LinkedIn],['url',links.GitHub]);
  return rows;
}

// Portable, offline PDF. Every object is built from ASCII bytes with WinAnsi
// literals. Text in a pasted job description is never copied into the file.
const win={8211:150,8212:151,8216:145,8217:146,8220:147,8221:148,8226:149,8230:133};
const hex=s=>'<'+Array.from(s,ch=>{
 const c=ch.codePointAt(0);
 return (win[c]??(c>=32&&c<=255?c:63)).toString(16).padStart(2,'0');
}).join('')+'>';
const ink='.113 .074 .126',rust='.67 .195 .065',slate='.295 .23 .31';
const styles={title:[23,31,ink,2],heading:[14,22,rust,2],sub:[12,18,ink,2],text:[11,16,ink,1],detail:[10,14,slate,1],note:[10,15,slate,1],url:[9,14,rust,1]};
function wrap(t,size){
  const lines=[];let line='';
  const measure=s=>Array.from(s,c=>/[MW@%]/.test(c)?.99:/[lIijt.,: ']/.test(c)?.32:/[A-Z]/.test(c)?.78:.605).reduce((a,b)=>a+b,0)*size;
  for(let w of t.split(/\s+/)){
    if(line&&measure(line+' '+w)>500){lines.push(line);line=''}
    while(measure(w)>500){
      let cut=w.length-1;
      while(measure(w.slice(0,cut))>500)cut--;
      lines.push(w.slice(0,cut));w=w.slice(cut);
    }
    line+=(line?' ':'')+w;
  }
  if(line)lines.push(line);
  return lines;
}
export function renderPdf(rows){
  const pages=[];let y,page;
  function text(t,x,y,size,color,font=1){
    page.commands+='BT /F'+font+' '+size+' Tf '+color+' rg '+x+' '+y+' Td '+hex(t)+' Tj ET\n';
  }
  function start(){
    page={commands:'0.12 0.055 0.095 rg 0 751 595 91 re f\n1 0.39 0.16 rg 0 747 595 4 re f\n',links:[]};
    pages.push(page);
    text(name,42,803,18,'1 1 1',2);text('Associate Analyst at Hitachi Digital  /  Supporting Google Cloud',42,781,11,'1 .84 .77');
    text('Hyderabad, India    /    '+email+'    /    '+phone,42,35,9,slate);
    text(String(pages.length),538,35,10,rust,2);
    y=707;
  }
  start();
  for(const [kind,t] of rows){
    const [size,leading,color,font]=styles[kind];
    const lines=wrap(t,size);
    if(y-lines.length*leading-(['heading','sub'].includes(kind)?48:0)<54)start();
    if(kind==='heading'||kind==='sub')y-=9;
    for(const line of lines){
      if(y<59)start();
      text(line,42,y,size,color,font);
      if(kind==='url'&&t.startsWith('https://'))page.links.push([y,t]);
      y-=leading;
    }
    y-=4;
  }
  const objects=['','<< /Type /Catalog /Pages 2 0 R >>','',
     ...['Helvetica','Helvetica-Bold'].map(f=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+f+' /Encoding /WinAnsiEncoding >>')];
  const kids=[];
  for(const {commands,links} of pages){
    const annotations=links.map(([y,u])=>'<< /Type /Annot /Subtype /Link /Rect [42 '+(y-3)+' 551 '+(y+10)+'] /Border [0 0 0] /A << /S /URI /URI '+hex(u)+' >> >>');
    const stream=objects.length;
    objects.push('<< /Length '+commands.length+' >>\nstream\n'+commands+'endstream');
    kids.push(objects.length+' 0 R');
    objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+stream+' 0 R /Annots ['+annotations.join(' ')+'] >>');
  }
  objects[2]='<< /Type /Pages /Count '+pages.length+' /Kids ['+kids.join(' ')+'] >>';
  let pdf='%PDF-1.4\n',index='0000000000 65535 f \n';
  objects.slice(1).forEach((s,i)=>{index+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=(i+1)+' 0 obj\n'+s+'\nendobj\n'});
  return pdf+'xref\n0 '+objects.length+'\n'+index+'trailer\n<< /Root 1 0 R /Size '+objects.length+' >>\nstartxref\n'+pdf.length+'\n%%EOF\n';
}
export function exportPdf(selected,result=null,saved=null){
 const url=URL.createObjectURL(new Blob([renderPdf(makeRows(selected,result,saved))],{type:'application/pdf'}));
 const a=document.createElement('a');
 a.href=url;a.download='Krishna-'+(saved?'Shortlist':result?'Job-Match':'Candidate-Summary')+'.pdf';a.click();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
}
