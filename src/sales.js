export const months=['Jan','Feb','Mar','Apr','May','Jun'];
export const regions=['All regions','North','South','West'];
// Synthetic closed-won revenue (USD thousands), wins and all closed opportunities.
const records=[
  [[18,4,10],[23,5,11],[20,4,10],[35,7,12],[29,6,13],[42,9,14]],
  [[12,3,7],[21,5,8],[32,6,10],[19,4,9],[39,9,13],[44,10,15]],
  [[21,5,11],[15,3,6],[29,7,11],[23,5,9],[27,6,11],[38,8,13]]
];
export const total=rows=>rows.reduce((sum,row)=>sum.map((v,i)=>v+row[i]),[0,0,0]);
export const asPercent=(n,d)=>(100*n/d).toFixed(1)+'%';
export const salesRows=(region=0)=>months.map((_,i)=>region?records[region-1][i]:total(records.map(r=>r[i])));
