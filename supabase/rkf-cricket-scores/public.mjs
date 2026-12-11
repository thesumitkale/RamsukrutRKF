import {config} from './rules.mjs';
import {teams,ranks,pairing,total,overs,complete,winner} from './engine.mjs';
export function spectator(row){
 const state=row.book;
 const matches=state.matches.map((m,i)=>{
 const pair=m?.pair||pairing(state,i),s=i<6?'Group '+(i%2?'B':'A'):i===8?'Final':'Semi-final '+(i-5);
 const fallback=i===6?['Winner A','Runner-up B']:i===7?['Winner B','Runner-up A']:['Winner SF1','Winner SF2'];
 const o={number:i+1,time:config.matchTimes[i],stage:s,teams:pair?pair.map(n=>teams[n]):fallback,status:'Upcoming',innings:[],result:null};
 if(!m)return o;
 o.status=complete(m)?'Complete':'Live';const w=winner(m);
 if(o.status==='Complete')o.result=m.noResult?'No result':w==null?'Tied':teams[w]+' won'+(m.super!=null?' by Super Over':m.forfeit!=null?' by walkover':'');
 for(let j=0;j<2;j++){if(!m.logs[j].length&&!m.actions?.[j]?.length)continue;const x=total(m.logs[j]);o.innings.push({team:teams[j?pair.find(n=>n!==m.bat):m.bat],runs:x.r,wickets:x.w,overs:overs(x.b)})}
 return o;
 });
 return {rules:config,revision:row.revision,at:row.updated_at,matches,standings:[0,1].map(g=>ranks(state,g).map(r=>({team:teams[r.id],played:r.p,won:r.w,points:r.pts,nrr:r.nrr})))};
}
