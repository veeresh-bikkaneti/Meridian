
import type{Story}from"./board-rules";
export function dashboard(stories:Story[]){
 const total=stories.length,closed=stories.filter(s=>s.state==="Closed"&&!s.flagged).length;
 const tasks=stories.flatMap(s=>[...s.tasks,...s.tests]),done=tasks.filter(t=>t.state==="closed").length;
 const lead=stories.filter(s=>!s.flagged&&s.state==="Closed"&&s.issue.closedAt).map(s=>(Date.parse(s.issue.closedAt!)-Date.parse(s.issue.createdAt))/864e5).sort((a,b)=>a-b);
 const med=lead.length?(lead.length%2?lead[(lead.length-1)/2]:(lead[lead.length/2-1]+lead[lead.length/2])/2):null;
 const p85=lead.length?lead[Math.min(lead.length-1,Math.floor(lead.length*.85))]:null;
 // CFD + burndown from real created/closed timestamps, last 14 days
 const days=[...Array(14)].map((_,i)=>{const d=new Date(Date.now()-(13-i)*864e5);return d.toISOString().slice(0,10)});
 const cfd=days.map(day=>{const end=Date.parse(day)+864e5;const created=stories.filter(s=>Date.parse(s.issue.createdAt)<end).length;const doneBy=stories.filter(s=>!s.flagged&&s.state==="Closed"&&s.issue.closedAt&&Date.parse(s.issue.closedAt)<end).length;return{day,open:created-doneBy,done:doneBy}});
 const burn=days.map(day=>{const end=Date.parse(day)+864e5;return{day,open:tasks.filter(t=>Date.parse(t.createdAt)<end&&(!t.closedAt||Date.parse(t.closedAt)>=end)).length}});
 return{total,closed,remaining:total-closed,tasks:tasks.length,done,leadMedian:med,leadP85:p85,cfd,burn};
}
