import {config} from './rules.mjs';
import {ended,permitted,events,overs,complete,winner,teams} from './engine.mjs';
export function awardOptions(m){
 if(!m?.actions||!m.sides||!complete(m)||m.noResult||m.forfeit!=null)return [];
 const first=replay(m.actions[0]),second=replay(m.actions[1],first.r+1),win=winner(m);
 return m.pair.flatMap(t=>m.sides[t].map((name,k)=>{
 const [bat,field]=t===m.bat?[first,second]:[second,first],b=bat.bats[k],f=field.bowls[k];
 const plays=field.balls.filter(a=>a.how&&a.fielder===k&&['Caught','Caught & bowled','Stumped','Run out'].includes(a.how)).length;
 const figures=[];
 if(bat.used.includes(k))figures.push(b.r+(b.how?'':'*')+' ('+b.b+' balls)');
 if(field.balls.some(a=>a.p===k))figures.push(f.w+'/'+f.r+' in '+overs(f.b)+' ov');
 if(plays)figures.push(plays+' fielding dismissal'+(plays===1?'':'s'));
 return {id:t+'-'+k,name,team:teams[t],figures:figures.join(' · '),points:b.r+12*f.w+4*plays,won:t===win};
 })).sort((a,b)=>Number(b.won)-Number(a.won)||b.points-a.points);
}
export const methods=['Bowled','Caught','Caught & bowled','LBW','Stumped','Run out','Hit wicket'];
export const positions=['Wicketkeeper','Slip','Point','Cover','Mid-off','Mid-on','Midwicket','Square leg','Fine leg','Third man','Long-on','Long-off','Deep cover','Deep midwicket','Deep square leg','Other'];
const chk=(v,msg)=>{if(!v)throw Error(msg)};
const idx=i=>Number.isInteger(i)&&i>=0&&i<8;
export function replay(actions,target=null){
 let open=false,str=-1,non=-1,bowl=-1,keeper=-1,r=0,w=0,b=0,used=[],out=[],log=[],balls=[],fall=[],extra=0,field=Array(8).fill(''),nextEnd=null;
 let freeHit=false,bouncers=0,power=false,outside=null;
 const bats=Array.from({length:8},()=>({r:0,b:0,f:0,s:0,how:''})),bowls=Array.from({length:8},()=>({r:0,b:0,w:0}));
 const swap=()=>{[str,non]=[non,str]};
 for(const a of actions){
 chk(!ended({r,w,b},target),'This innings is complete.');
 if(a.t==='open'){chk(!open&&[a.s,a.n,a.k].every(idx)&&a.s!==a.n,'Choose two different batters and a keeper.');open=true;str=a.s;non=a.n;keeper=a.k;field[keeper]='Wicketkeeper';used.push(str,non);continue}
 chk(open,'Start the innings first.');
 if(a.t==='new'){chk(nextEnd&&idx(a.p)&&!used.includes(a.p),'Choose a batter who has not batted.');if(nextEnd==='str')str=a.p;else non=a.p;used.push(a.p);nextEnd=null;continue}
 if(a.t==='field'){chk(Array.isArray(a.f)&&a.f.length===8&&a.f.every(x=>x===''||positions.includes(x))&&a.f.filter(x=>x==='Wicketkeeper').length===1,'Select exactly one wicketkeeper.');field=a.f.slice();keeper=field.indexOf('Wicketkeeper');chk(keeper!==bowl,'The bowler cannot also keep wicket.');continue}
 if(a.t==='over'){chk(bowl<0&&!nextEnd&&idx(a.p)&&a.p!==keeper&&permitted(log,a.p+1),'Choose an eligible bowler other than the keeper.');bowl=a.p;bouncers=0;power=a.power===true;outside=a.outside??null;if(power)chk(Number.isInteger(outside)&&outside>=0&&outside<=config.outsideLimit,'Maximum two fielders outside the inner line.');continue}
 chk(a.t==='ball'&&!nextEnd&&bowl>=0,'Set both batters and start the over first.');
 let {kind='Bat',runs=0,how='',dismissed=-1,fielder=-1}=a;
 chk(['Bat','Wd','Nb','B','Lb'].includes(kind)&&Number.isInteger(runs)&&runs>=0&&runs<=6,'Invalid delivery.');
 if(a.bouncer){bouncers++;if(bouncers>config.maxBouncers)kind='Nb'}
 const onFreeHit=freeHit;
 if(how&&onFreeHit)chk(how==='Run out','On a free hit, only a run-out can be recorded.');
 const wide=kind==='Wd',nb=kind==='Nb',legal=!wide&&!nb,wicket=!!how,charged=['Bat','Nb','Wd'].includes(kind),batRuns=kind==='Bat'||nb?runs:0;
 if(wicket){
 chk(methods.includes(how)&&[str,non].includes(dismissed),'Choose the dismissed batter.');
 chk(how==='Run out'||(dismissed===str&&runs===0),'Only a run-out can dismiss the non-striker or include completed runs.');
 chk(!nb||how==='Run out','Only run out is available on a no-ball.');
 chk(!wide||['Stumped','Run out','Hit wicket'].includes(how),'Invalid dismissal on a wide.');
 if(['Caught','Stumped','Run out','Caught & bowled'].includes(how))chk(idx(fielder),'Select the fielder.');
 if(how==='Stumped')chk(fielder===keeper,'Select the wicketkeeper.');
 if(how==='Caught & bowled')chk(fielder===bowl,'Catcher must be the bowler.');
 }
 const inc=runs+(legal?0:1);chk(!(wicket&&target!=null&&r+inc>=target),'The winning run ends the chase; record the runs without a wicket.');
 const marker=wide?(wicket?'WdW':'Wd'):nb?(wicket?'NbW':'Nb'):wicket?'W':kind==='Bat'?String(runs):kind;
 log.push([marker,bowl+1,inc-events[marker][0]]);
 const label=Math.floor(b/6)+'.'+(b%6+1);balls.push({...a,kind,onFreeHit,s:str,n:non,p:bowl,label,inc});r+=inc;b+=Number(legal);
 bats[str].r+=batRuns;bats[str].b+=Number(!wide);bats[str].f+=Number(batRuns===4&&!wicket);bats[str].s+=Number(batRuns===6&&!wicket);
 bowls[bowl].b+=Number(legal);bowls[bowl].r+=charged?inc:0;extra+=inc-batRuns;
 freeHit=nb||(onFreeHit&&!legal);
 if(runs%2)swap();
 if(wicket){w++;out.push(dismissed);bats[dismissed].how={how,p:bowl,f:fielder};if(how!=='Run out')bowls[bowl].w++;fall.push({w,r,label,id:dismissed});if(str===dismissed)str=-1;else non=-1}
 if(legal&&b%6===0){swap();bowl=-1}
 if(wicket&&!ended({r,w,b},target))nextEnd=str===-1?'str':'non';
 }
 return {freeHit,bouncers,power,outside,open,str,non,bowl,keeper,r,w,b,log,used,out,balls,fall,extra,bats,bowls,field,nextEnd,done:ended({r,w,b},target)};
}
export function sync(m){
 const a=replay(m.actions[0]);if(m.actions[1].length&&!a.done)throw Error('First innings not complete.');
 const b=replay(m.actions[1],a.r+1);m.logs=[a.log,b.log];return [a,b]
}
