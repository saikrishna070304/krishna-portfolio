import React from 'react';

export function ProjectSummary({project,expanded=false}){
  const tools=expanded?project.stack:project.tools??project.stack;
  return <>
    <p className="project-description">{project.teaser}</p>
    {project.results?.length>0&&<dl className="project-results">
      {project.results.map(([value,description])=><div key={description}>
        <dt>{description}</dt><dd>{value}</dd>
      </div>)}
    </dl>}
    <div className="project-tools">
      <h4>Technologies</h4>
      <ul className="stack">{tools.map(tool=><li key={tool}>{tool}</li>)}</ul>
    </div>
  </>
}
