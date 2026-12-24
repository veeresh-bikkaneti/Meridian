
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
 // Flow baseline from the same timestamps: WIP by state, throughput
 // (valid story closes + task closes) in the last 14 days, blocked
 // count. No sprint exists in this data, so no sprint velocity.
 const byState:Record<string,number>={};
 for(const st of["New","Active","Resolved","QA","Closed"])byState[st]=stories.filter(s=>s.state===st).length;
 const since=Date.now()-14*864e5;
 const throughput={stories:stories.filter(s=>!s.flagged&&s.state==="Closed"&&s.issue.closedAt&&Date.parse(s.issue.closedAt)>=since).length,
  tasks:tasks.filter(t=>t.closedAt&&Date.parse(t.closedAt)>=since).length};
 const blockedOpen=stories.reduce((n,s)=>n+[...s.tasks,...s.tests].filter(k=>k.state==="open"&&k.labels.includes("blocked")).length,0)
  +stories.filter(s=>s.state!=="Closed"&&s.issue.labels.includes("blocked")).length;
 return{total,closed,remaining:total-closed,tasks:tasks.length,done,leadMedian:med,leadP85:p85,cfd,burn,byState,throughput,blockedOpen};
}
