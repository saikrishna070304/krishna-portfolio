import {skills,jobs,projects,credentials} from './profile';
import {jobID} from './navigation';

// Only list work which explicitly mentions the tool or activity in the résumé.
const evidence=[
  [/^Salesforce/,[1],[2,0],[0,2,3]],
  [/^Agentforce/,[],[],[0]],
  [/^(Flow Builder|Validation Rules|Approval Processes|Custom Objects)/,[1],[2]],
  [/^Reports/,[1],[0,2]],
  [/^Security/,[1],[]],
  [/^Data Loader|^ETL/,[],[0]],
  [/^SQL$/,[0,2],[0,1,3]],
  [/^Python/,[0],[0,1],[4]],
  [/^Power BI/,[0],[0]],
  [/^Microsoft Excel/,[0],[1]],
  [/^Azure/,[],[],[1]],
  [/^(LLM|Prompt|Golden|Multi-Agent|SQLite)/,[],[1]],
  [/^Core Java/,[0,2],[],[4]],
  [/^REST/,[2],[4]],
  [/^Git/,[0],[0,3,4,5,6]],
  [/^(Spring Boot|Microservices)/,[2],[]],
  [/^(HTML|CSS|JavaScript)/,[],[1,3,4,5,6]],
  [/^React/,[],[5,6]],
  [/^C$/,[],[],[4]],
  [/^(Jira|ServiceNow|Root Cause|SOP|Cross-Functional|Tableau)/,[0],[]]
];
// Names stay linked to the original skill groups and proficiency labels.
const concise=[
  [/^Salesforce Administration/,'Salesforce'],[/^LLM /,'LLM evaluation'],[/^Golden/,'Evaluation datasets'],
  [/^ETL/,'ETL'],[/^SOP/,'Technical documentation'],[/^ERP/,'ERP data migration']
];
export const catalog=skills.flatMap(area=>area.groups.flatMap(([level,names])=>names.map(skill=>{
  const label=concise.find(([test])=>test.test(skill))?.[1]||skill.split(' (')[0];
  const key=label.toLowerCase().replaceAll(/[^a-z0-9]+/g,'-').replace(/-$/,'');
  return {key,label,skill,level,area};
})));

export function related(item){
  const [,work=[],builds=[],awards=[]]=evidence.find(([test])=>test.test(item.skill))||[];
  return [
    ...work.map(i=>({group:'Experience',icon:'brief',id:jobID(i),name:jobs[i].company,info:jobs[i].role})),
    ...builds.map(i=>({group:'Projects',icon:projects[i].icon,id:projects[i].id,name:projects[i].short||projects[i].title,info:projects[i].group})),
    ...awards.map(i=>({group:'Credentials',icon:'award',id:'credential-'+i,name:i===4?'HackerRank · '+(item.label==='Core Java'?'Java':item.label):credentials[i][0],info:credentials[i][1]}))
  ];
}
