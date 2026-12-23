import {catalog,related} from './knowledge';

// Keep the vocabulary explicit. Synonyms of a résumé entry count only once.
// Skill boundaries prevent Java matching JavaScript, SQL matching NoSQL or
// SQLite, and C matching C++ or C#. Never evaluate user input as a pattern.
const aliases={
  salesforce:['sfdc','sales cloud','service cloud','salesforce crm','salesforce administration'],
  agentforce:['agentforce specialist','prompt builder'],
  'flow-builder':['salesforce flows','salesforce flow','flow builder'],
  'custom-objects':['custom object'],'validation-rules':['validation rule'],
  'approval-processes':['approval process','approval workflows'],
  'reports-dashboards':['reports and dashboards','salesforce reporting'],
  'security-access':['permission sets','role hierarchies','sharing rules','owd'],
  'lightning-web-components':['lwc','lightning web component'],'soql-sosl':['soql','sosl'],
  'data-360':['data360'],python:['python3','pandas'],etl:['data wrangling','extract transform load','data pipelines'],
  'power-bi':['powerbi','microsoft power bi'],'microsoft-excel':['excel','ms excel'],
  'erp-data-migration':['lsmw','ltmc','idoc'],'prompt-engineering':['prompt design'],
  'llm-evaluation':['llm evaluations','llm evals','ai evaluation','llm testing','model evaluation','llm qa'],
  'prompt-response-validation':['prompt validation','response validation'],
  'evaluation-datasets':['ner','intent classification','golden datasets','evaluation dataset'],
  'genai-apis':['generative ai apis','genai api'],'multi-agent-orchestration':['multi agent systems','agent orchestration','multi agent'],
  'azure-ai-fundamentals':['ai 900'],'core-java':['java','java programming'],
  'rest-apis':['rest api','restful','restful apis','restful api','web api','web apis'],
  'git-github':['github','git'],'spring-boot':['springboot'],
  'microservices-architecture':['microservices','microservice architecture'],
  html5:['html'],'css3-tailwind-css':['css3','css','tailwind','tailwindcss','tailwind css'],
  'javascript-typescript':['javascript','typescript','js'],'react-vite':['react','react.js','reactjs','vite'],
  'jira-service-management':['jira','jsm'],servicenow:['service now'],
  'root-cause-analysis':['rca'],'technical-documentation':['sop','sops','standard operating procedures'],
  'cross-functional-agile-workflows':['agile','cross functional workflows']
};
// Frequently requested tools with no supporting entry in the supplied profile.
const additional=[
  ['AWS','amazon web services'],['Docker'],['Kubernetes','k8s'],['Terraform'],['Snowflake'],
  ['Databricks'],['Spark','pyspark','apache spark'],['Airflow','apache airflow'],['Kafka'],
  ['dbt'],['Looker'],['BigQuery'],['Redshift'],['S3'],['Azure Data Factory'],['Jenkins'],
  ['Node.js','nodejs','node js'],['Angular'],['Vue','vue.js'],['Next.js','nextjs'],['Django'],['Flask'],
  ['C++','cpp'],['C#','c sharp'],['.NET','dotnet'],['Go','golang'],['Rust'],['PHP'],['Ruby'],['Swift'],
  ['Kotlin'],['PostgreSQL','postgres'],['MySQL'],['NoSQL'],['MongoDB'],['Redis'],['GraphQL'],
  ['TensorFlow'],['PyTorch'],['LangChain'],['RAG','retrieval augmented generation'],['Hadoop'],
  ['Salesforce CPQ','cpq'],['MuleSoft'],['Marketing Cloud'],['OmniStudio'],['Visual Studio'],['Pardot']
];
const normalize=s=>s.toLowerCase().replace(/[‐‑–—_-]/g,' ').replace(/\s+/g,' ').trim();
function hasTerm(text,term){
  const word=normalize(term);
  let index=-1;
  while((index=text.indexOf(word,index+1))>=0){
    const left=text[index-1]||'',right=text[index+word.length]||'';
    if(/[a-z0-9#+]/.test(left+right))continue;
    if(word==='js'&&left==='.')continue;
    if(word==='go'&&!/(golang|go programming|go developer|go language|written in go)/.test(text))continue;
    if(word==='c'&&/^c (sharp|suite|level)\b/.test(text.slice(index)))continue;
    return true;
  }
  return false;
}
const groups=['work','listed','exposure','missing'];
export function compareSkills(input){
  const text=normalize(input);
  const results={work:[],listed:[],exposure:[],missing:[]};
  for(const item of catalog){
    const term=[item.label,...(aliases[item.key]||[])].find(t=>hasTerm(text,t))||
      (item.key==='rest-apis'&&/\bREST\b/.test(input)?'REST':'');
    if(!term)continue;
    const connections=related(item);
    const group=/exposure/i.test(item.level)?'exposure':connections.length?'work':'listed';
    results[group].push({...item,connections,term});
  }
  for(const [label,...other] of additional)
    if([label,...other].some(t=>hasTerm(text,t)))results.missing.push({label});
  const total=groups.reduce((sum,k)=>sum+results[k].length,0);
  return {results,total,listed:total-results.missing.length};
}
