import React from 'react';
import {Icon} from './UI';
import {months,salesRows} from './sales';

const revenue=salesRows().map(([value])=>value);
const peak=Math.max(...revenue);

export function SalesPreview({compact=false}){
  return <a className={compact?'sales-preview glass':'sales-preview'} href="#featured-sales-analytics" aria-label="Explore the Salesforce sales dashboard demo">
    <span className="preview-copy">
      <small>Salesforce CRM</small>
      <strong>Sales dashboard</strong>
      <span>Explore demo <Icon id="arrow" size={16}/></span>
    </span>
    <span className="mini-plot" aria-hidden="true">
      <span>{revenue.map((value,i)=><i key={months[i]} style={{height:100*value/peak+'%'}}/>)}</span>
      <small>Sample sales · Jan–Jun</small>
    </span>
  </a>
}
