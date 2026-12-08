import {config} from './rules.mjs';
export const teams=config.teams,quota=config.overs*config.ballsPerOver;
export const fixtures=config.fixtures;
export const overs=b=>Math.floor(b/6)+'.'+b%6;
export const events={'0':[0,1,0],'1':[1,1,0],'2':[2,1,0],'3':[3,1,0],'4':[4,1,0],'5':[5,1,0],'6':[6,1,0],W:[0,1,1],Wd:[1,0,0],Nb:[1,0,0]};
Object.assign(events,{WdW:[1,0,1],NbW:[1,0,1],B:[0,1,0],Lb:[0,1,0]});
export function total(log){return log.reduce((s,[e,,extra=0])=>{let [r,b,w]=events[e];return {r:s.r+r+extra,b:s.b+b,w:s.w+w}}, {r:0,b:0,w:0})}
export const ended=(s,target)=>s.b>=quota||s.w>=7||(target!=null&&s.r>=target);
export function permitted(log,n){
 if(!Number.isInteger(n)||n<1||n>8)return false;
 let ball=0;const by=[];
 for(const [e,p] of log){by[Math.floor(ball/6)]=p;ball+=events[e][1]}
 const i=Math.floor(ball/6);
 if(i>=config.overs)return false;
 if(by[i]!==undefined)return by[i]===n;
 const count=by.filter(v=>v===n).length;
 return n!==by[i-1] && (count===0 || (count===1 && by.filter((v,j)=>by.indexOf(v)!==j).length<config.maxRepeatBowlers));
}
export function complete(m){if(!m)return false;if(m.noResult||m.forfeit!=null)return true;const a=total(m.logs[0]),b=total(m.logs[1]);return ended(a)&&ended(b,a.r+1)}
export function winner(m){if(!complete(m)||m.noResult)return null;if(m.forfeit!=null)return m.forfeit;const [a,b]=m.logs.map(total);return a.r===b.r?(m.super??null):a.r>b.r?m.bat:m.pair.find(x=>x!==m.bat)}
export function standings(matches){
 const t=teams.map((_,id)=>({id,p:0,w:0,pts:0,rf:0,bf:0,ra:0,ba:0}));
 matches.slice(0,6).forEach(m=>{if(!complete(m))return;if(m.noResult){for(const id of m.pair){t[id].p++;t[id].pts++}return}if(m.forfeit!=null){m.pair.forEach(id=>t[id].p++);t[m.forfeit].w++;t[m.forfeit].pts+=2;return}const [a,b]=m.logs.map(total),f=t[m.bat],s=t[m.pair.find(x=>x!==m.bat)];for(const [row,x,y] of [[f,a,b],[s,b,a]]){
 row.p++;row.w+=Number(x.r>y.r);row.pts+=x.r>y.r?2:x.r===y.r?1:0;row.rf+=x.r;row.ra+=y.r;row.bf+=x.w===7?quota:x.b;row.ba+=y.w===7?quota:y.b;
 }});return t.map(v=>({...v,nrr:v.bf&&v.ba?6*v.rf/v.bf-6*v.ra/v.ba:null}));
}
const rateCmp=(a,b)=>{if(a.nrr===null||b.nrr===null)return a.nrr===b.nrr?0:a.nrr===null?1:-1;return Math.abs(a.nrr-b.nrr)<1e-10?0:b.nrr-a.nrr};
export function groups(state,g){
 const ts=standings(state.matches), sorted=config.groups[g].map(i=>ts[i]).sort((a,b)=>b.pts-a.pts),blocks=[];
 for(const pts of new Set(sorted.map(r=>r.pts))){
 const cohort=sorted.filter(r=>r.pts===pts), ids=cohort.map(r=>r.id);
 const direct=ids.length===2?winner(state.matches.slice(0,6).find(m=>m&&ids.every(id=>m.pair.includes(id)))):null;
 if(direct!=null){cohort.sort((a,b)=>Number(b.id===direct)-Number(a.id===direct));blocks.push(...cohort.map(r=>({rows:[r]})));continue}
 cohort.sort(rateCmp);let block;
 for(const r of cohort){if(!block||rateCmp(block.rows[0],r)){block={rows:[]};blocks.push(block)}block.rows.push(r)}
 }
 for(const b of blocks){if(b.rows.length<config.maxRepeatBowlers)continue;const ids=b.rows.map(r=>r.id),order=state.playoffs[ids.slice().sort().join('-')];if(order&&order.length===ids.length&&new Set(order).size===ids.length&&order.every(i=>ids.includes(i)))b.rows.sort((a,c)=>order.indexOf(a.id)-order.indexOf(c.id));else b.pending=true}return blocks
}
export const ranks=(state,g)=>groups(state,g).flatMap(b=>b.rows);
export function qualified(state,g){return ranks(state,g).every(x=>x.p===2)&&!groups(state,g).some(b=>b.pending)}
export function pairing(state,i){if(i<6)return fixtures[i];if(i===8){const p=[winner(state.matches[6]),winner(state.matches[7])];return p.includes(null)?null:p}
 if(!qualified(state,0)||!qualified(state,1))return null;
 const a=ranks(state,0),b=ranks(state,1);return i===6?[a[0].id,b[1].id]:[b[0].id,a[1].id]}
export const blank=()=>({version:1,matches:Array(9).fill(null),playoffs:{}});
