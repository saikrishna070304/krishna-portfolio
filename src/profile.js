import {assetRoot} from './sequence';

export const name = 'Modukuri SaiMohanKrishna Subrahmanyam';
export const email = 'm.saimohan070304@gmail.com';
export const phone = '+91 8369091902';
export const resume = assetRoot + 'Krishna-Resume.pdf';
export const links = {
  LinkedIn: 'https://www.linkedin.com/in/modukuri-saimohankrishna-subrahmanyam-a70b2422a/',
  GitHub: 'https://github.com/saikrishna070304',
  Trailhead: 'https://www.salesforce.com/trailblazer/bcgdadi0y3ba36wz7w'
};

// Only publication-approved feedback belongs here. See README for the fields.
export const testimonials = [];

export const roles = [
  {title:'Salesforce Developer', label:'Salesforce Developer', lines:['Salesforce','Developer'], area:'Salesforce',
    intro:'I automate approvals, connect sales data and build dashboards with Salesforce.'},
  {title:'Associate Data & Ops Engineer', label:'Data & Ops Engineer', lines:['Data & Ops','Engineer'], area:'Data',
    intro:'I use SQL and Python to audit 500+ production records a week with 99.9% accuracy.'},
  {title:'Analyst – Generative AI (Support & Operations)', label:'Generative AI Analyst', lines:['Generative AI','Analyst'], area:'AI',
    intro:'I build evaluation datasets and test how AI agents handle tools, permissions and memory.'}
];

export const jobs = [
  {
    company:'Hitachi Digital', employer:'Hitachi Digital Pvt. Ltd', role:'Associate Analyst',
    dates:'Oct 3, 2025 – Present', context:'Google Cloud / GCP', location:'Hyderabad, India',
    points:[
      'I query, validate and audit **500+ complex enterprise production records weekly** across API data flows and content QA checks. I use SQL, Python and Core Java to maintain **99.9% data and application accuracy**.',
      'I use root cause analysis (RCA) to debug recurring application, workflow and database bottlenecks. Optimizing SQL queries and Core Java routines cut data retrieval and issue resolution time by **20%**.',
      'I build and maintain operational dashboards in **Power BI, Tableau and Excel**, along with SOPs and technical documentation, to track stakeholder KPIs and spot anomalies early.',
      'I work with **10+ global engineering, support and operations teams** through Git, Jira Service Management and ServiceNow. Our workflow reviews and process fixes improved operational efficiency by **15%**.'
    ]
  },
  {
    company:'SmartInternz', employer:'SmartInternz', role:'Salesforce Administrator Intern',
    dates:'Aug 2023 – Oct 2023', location:'8-week virtual internship',
    points:[
      'I configured **3 Salesforce sandbox workflow prototypes** with Flow Builder, Approval Processes and Validation Rules. They automated **10+ routine operational tasks**, including interview reminders, status updates and multi-criteria approval routing, cutting manual data entry by **about 30%**.',
      'I set up org-wide security and access controls through Organizational Setup, Profiles, Permission Sets, Role Hierarchies, Org-Wide Defaults (OWD) and Sharing Rules.',
      'I created custom Lightning Reports and Dashboards to track operational KPIs, sales pipelines and department-level metrics. I also completed the **Trailhead Admin Super Set**.',
      'I managed Sales Cloud and Service Cloud custom objects, object relationships, Chatter and bulk imports, including a **15,746-row** custom object import from Machine Information.csv.'
    ]
  },
  {
    company:'Hydro Tribe', employer:'Hydro Tribe', role:'Backend Web Developer Intern',
    dates:'May 22, 2023 – Jul 21, 2023', points:[
      'I developed backend services and core business logic with **Core Java, Spring Boot and Microservices Architecture**.',
      'I built and tested **REST APIs** and worked with the engineering team on SQL database queries and schema integration.'
    ]
  }
];

function publicLinks(repo,label='Live product'){
  const github=links.GitHub+'/'+repo;
  return [[label,'https://saikrishna070304.github.io/'+repo+'/'],['GitHub',github]];
}

export const projects = [
  {
    id:'sales-analytics', title:'Sales Operations Analytics & Salesforce CRM Dashboard', short:'Sales operations analytics',
    group:'Data & CRM Analytics', areas:['Salesforce','Data'], icon:'chart', highlight:'1,000+ records',
    teaser:'I automated checks on Salesforce records and built a Power BI dashboard to compare sales, conversion rates and pipeline activity across regions.',
    results:[['~40%','less manual cleaning'],['1,000+','CRM and sales records']],
    tools:['Salesforce','Python','Pandas','SQL','Power BI'],
    stack:['Salesforce CRM (Custom Reports & Dashboards, Data Loader)','Python (Pandas)','SQL','Power BI','Git'],
    points:[
      'I built an end-to-end analytics pipeline for **1,000+ Salesforce CRM and sales records**. It reduced manual cleaning and gave stakeholders a clearer view of pipeline KPIs, trends and anomalies.',
      'I automated data validation with Python and Pandas scripts tracked in Git, cutting **manual cleaning effort by about 40%**.',
      'I paired native Salesforce custom reports and dashboards with Power BI dashboards to track deal conversion, pipeline velocity and regional metrics.'
    ]
  },
  {
    id:'project-r', title:'Project-R (R.A.D.H.A.) — Personal Multi-Agent AI Assistant', short:'Project-R (R.A.D.H.A.)',
    group:'Multi-agent AI', state:'In progress', areas:['AI','Data'], icon:'nodes', highlight:'20,010 records',
    teaser:'A personal assistant routes voice and gesture commands to specialist agents. It asks for approval before taking sensitive actions.',
    results:[['20,010','dataset records'],['0','exact duplicate prompts']],
    tools:['Python','LLMs','SQLite','MediaPipe','OpenCV'],
    stack:['OpenAI Codex','LLMs (Multi-Agent Orchestration)','Python','HTML / CSS / JavaScript','SQL (SQLite)','Microsoft Excel (Intent & NER Datasets)','Speech-to-Text / TTS','MediaPipe / OpenCV','Windows & Android Wrapper (Electron/Tauri or WebView/Capacitor)'],
    points:[
      'I designed **R.A.D.H.A. (Reasoning Autonomous Deep-learning Holographic Agent)** as a private assistant for Windows and Android. It supports voice interaction, camera-based hand-gesture tracking and three visual forms that users can switch between (brain, cyborg and human). Specialized agents handle research, coding, media and monitoring.',
      'I built and validated **20,010 SFT and evaluation records** (10,010 original and 10,000 additional) across **28 categories**, including tool grounding, prompt-injection defense, memory boundaries and agent authorization.',
      'I found **0 exact duplicate prompts**. The new batch passed **100%** of the checks for schema, role order, empty messages and financial-guarantee phrases.',
      'I implemented a human-in-the-loop permission and approval step for high-impact device actions, backed by an independent voice-activated emergency kill switch.'
    ]
  },
  {
    id:'crm-automation', title:'Salesforce CRM Automation Projects', short:'Salesforce CRM automation',
    group:'Salesforce Platform', areas:['Salesforce'], icon:'workflow', highlight:'10+ tasks automated',
    teaser:'I built Salesforce workflows that route scholarship applications for review and keep campus recruiters up to date with interview reminders and candidate status changes.',
    results:[['10+','hiring tasks automated'],['~30%','less manual entry']],
    tools:['Salesforce','Sales Cloud','Flow Builder','Approval Processes'],
    stack:['Salesforce','Sales Cloud','Custom Objects','Validation Rules','Approval Processes','Flow Builder','Reports & Dashboards'],
    points:[
      '**Automated Student Scholarship Management System** — I reduced manual processing with Custom Objects, Validation Rules and an automated Approval Process that routes applications by GPA thresholds and financial need.',
      '**Campus Recruitment & Placement Tracker** — I centralized campus hiring in Sales Cloud using Accounts, Opportunities and Contacts. Flow Builder handles interview reminders and status updates, and Reports & Dashboards show hiring trends. The tracker automates **10+ routine tasks** and cuts manual data entry by **about 30%**.'
    ], links:[['Trailhead profile',links.Trailhead]]
  },
  {
    id:'e-commerce',title:'E-commerce Store', group:'Web & Database', areas:['Web','Data'],icon:'bag',
    teaser:'SHOOOZ lets shoppers filter shoes and sportswear by size or price, compare colors, save favorites and add items to their cart.',
    results:[['81','styles'],['338','product variants']],
    stack:['JavaScript','HTML','CSS','SQL','Cloudflare D1'],
    points:[
      'I built a mobile-friendly **shoe store** with a functional shopping cart and a responsive layout for multiple devices.',
      'I optimized the underlying **SQL database schema** to handle concurrent user sessions during a peak-traffic simulation.'
    ],links:publicLinks('e-commerce-store')
  },
  {
    id:'meal-finder',title:'Meal Finder Web App',group:'Frontend & REST APIs',areas:['Web'],icon:'meal',
    teaser:'Search for a dish or browse categories to find recipes, ingredients and cooking instructions from TheMealDB.',
    stack:['JavaScript','HTML','CSS','TheMealDB API','GitHub Pages'],
    points:['I replaced static meal browsing with instant, up-to-date results through a **live REST API** and responsive client-side data fetching across screen sizes.'],
    links:publicLinks('Meal-Finder')
  },
  {
    id:'atelier', title:'Krishna Atelier',group:'Android & virtual try-on',areas:['AI','Web'],icon:'hanger',
    teaser:'An Android wardrobe app that lets people try on clothes virtually, even offline. The web demo compares recorded fittings with the original photo.',
    results:[['6','on-device models'],['3','looks in the web demo']],
    stack:['Kotlin','Jetpack Compose','ONNX Runtime','Android'],
    points:['The Android app runs the **virtual fitting room on the device**. It prepares the garment and pose, generates candidates and scores them locally.',
      'The web demo uses **recorded examples** so visitors can compare outfits without installing the app.'],
    links:[...publicLinks('krishna-atelier','Web demo'),['Android release',links.GitHub+'/krishna-atelier/releases/latest']]
  },
  {
    id:'digital-resume',title:'Digital Resume',group:'Web Portfolio',areas:['Web'],icon:'file',
    teaser:'A responsive résumé that brings together my background, skills, certificates and contact links on one page.',
    stack:['HTML','CSS','JavaScript','GitHub Pages'],
    points:['I developed a responsive, interactive web résumé presenting my **experience, technical skills, projects and contact links**.'],
    links:publicLinks('digital-resume')
  }
];

export const skills = [
  {id:'salesforce', title:'Salesforce Platform',icon:'cloud', groups:[
    ['Core',['Salesforce Administration & Configuration','Agentforce (Prompt Builder, Grounding, Trust Layer, Testing)','Flow Builder','Custom Objects','Validation Rules','Approval Processes','Reports & Dashboards','Data Loader','Security & Access (Profiles, Permission Sets, Role Hierarchies, OWD, Sharing Rules)']],
    ['Foundational / Exposure',['Apex','Lightning Web Components (LWC)','Visualforce','SOQL/SOSL','Data 360']]
  ],evidence:2},
  {id:'data',title:'Data, Analytics & ETL',icon:'database',groups:[
    ['Core',['SQL','Python (Pandas, data validation & cleaning automation)','ETL & data-wrangling workflows','Power BI','Microsoft Excel']],
    ['Additional',['Tableau','Alteryx','ERP Data Migration (LSMW, LTMC, IDoc)']]
  ],evidence:0},
  {id:'ai',title:'AI & LLM Operations',icon:'nodes',groups:[
    ['Skills & technologies',['Prompt Engineering','LLM / AI Evaluation & QA','Prompt-Response Validation','Golden Evaluation Datasets (Intent Classification & NER)','GenAI APIs','Multi-Agent Orchestration','Azure AI Fundamentals']]
  ],evidence:1},
  {id:'engineering',title:'Backend, Web & Engineering',icon:'code',groups:[
    ['Core',['Core Java (OOP, backend business logic)','REST APIs','Git & GitHub']],
    ['Exposure',['Spring Boot','Microservices Architecture','HTML5','CSS3 / Tailwind CSS','JavaScript / TypeScript','React / Vite','C','SQLite']]
  ],evidence:4},
  {id:'operations',title:'Operations & Tooling',icon:'workflow',groups:[
    ['Skills & technologies',['Jira Service Management','ServiceNow','Root Cause Analysis (RCA)','SOP & Technical Documentation','Cross-Functional Agile Workflows']]
  ]}
];

export const credentials = [
  ['Salesforce Certified Agentforce Specialist','Salesforce','cloud'],
  ['Microsoft Azure AI Fundamentals','Microsoft','windows'],
  ['Salesforce Administration & Admin Super Set','Salesforce Trailhead','trail'],
  ['Trailhead Triple Star Ranger','229+ badges · 50,000+ points','award'],
  ['Programming & Database Certifications','HackerRank · Python, Java, C and SQL','code']
];
export const education = [
  ['May 2025','B.Tech in CSE (AI & ML)','Aditya College of Engineering and Technology, Jawaharlal Technological University, Kakinada (JNTUK), Surampalem','7.41 CGPA','First Class'],
  ['2021','Intermediate / 12th (M.P.C)','Sri Chaitanya Junior College, Rajahmundry','86.80%','868 / 1000, Grade A'],
  ['2019','SSC / 10th','Sai English High Schools (Maharashtra State Board)','73.40%','367 / 500']
];
