import {config} from './rules.mjs';
import {replay,awardOptions} from './players.mjs';
function card(m,j,bat){
 const x=replay(m.actions[j],j?total(m.logs[0]).r+1:null);
 const bb=m.sides[bat],ff=m.sides[m.pair.find(id=>id!==bat)];
 const how=d=>!d?'Not out':d.how==='Caught'?'c '+ff[d.f]+' b '+ff[d.p]:d.how==='Stumped'?'st '+ff[d.f]+' b '+ff[d.p]:d.how==='Run out'?'Run out ('+ff[d.f]+')':d.how+' · '+ff[d.p];
 const active=!x.done&&!complete(m);
 return {extras:x.extra,batting:x.used.map(i=>{const b=x.bats[i];return {name:bb[i],runs:b.r,balls:b.b,fours:b.f,sixes:b.s,dismissal:how(b.how),strike:active&&i===x.str}}),
 bowling:[...new Set([...x.balls.map(a=>a.p),...(x.bowl>=0?[x.bowl]:[])])].map(i=>({name:ff[i],balls:x.bowls[i].b,runs:x.bowls[i].r,wickets:x.bowls[i].w,current:active&&x.bowl===i})),
 fall:x.fall.map(f=>f.r+'/'+f.w+' · '+bb[f.id]+' ('+f.label+')'),
 deliveries:x.balls.map(a=>({ball:a.label,bowler:ff[a.p],batter:bb[a.s],runs:a.inc,kind:a.kind,wicket:a.how?bb[a.dismissed]+': '+how(x.bats[a.dismissed].how):'',freeHit:a.onFreeHit}))};
}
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
 for(let j=0;j<2;j++){
 if(!m.logs[j].length&&!m.actions?.[j]?.length)continue;
 const x=total(m.logs[j]),bat=j?pair.find(n=>n!==m.bat):m.bat;
 const inn={team:teams[bat],runs:x.r,wickets:x.w,overs:overs(x.b),balls:x.b};
 if(m.actions?.[j]?.length&&m.sides)inn.card=card(m,j,bat);
 if(j)inn.target=total(m.logs[0]).r+1;
 o.innings.push(inn);
 }
 const choices=awardOptions(m),pick=choices.find(a=>a.id===m.potm)??choices[0];
 if(pick)o.potm={name:pick.name,team:pick.team,figures:pick.figures,confirmed:pick.id===m.potm};
 return o;
 });
 return {rules:config,revision:row.revision,at:row.updated_at,matches,standings:[0,1].map(g=>ranks(state,g).map(r=>({team:teams[r.id],played:r.p,won:r.w,points:r.pts,nrr:r.nrr})))};
}
