import {pairing,permitted,events,ended,total,complete} from './engine.mjs';
import {sync,awardOptions} from './players.mjs';
export function validate(d){
 if(d?.version!==1||!Array.isArray(d.matches)||d.matches.length!==9||!d.playoffs||typeof d.playoffs!=='object')throw Error();
 for(const [k,v] of Object.entries(d.playoffs))if(!/^[0-5](-[0-5]){1,2}$/.test(k)||!Array.isArray(v)||v.length!==new Set(v).size||v.slice().sort().join('-')!==k)throw Error();
 d.matches.forEach((m,i)=>{if(m===null)return;const p=pairing(d,i);
 if(!p||JSON.stringify(m.pair)!==JSON.stringify(p)||!p.includes(m.bat)||!Array.isArray(m.logs)||m.logs.length!==2)throw Error();
 if(m.noResult!==undefined&&(m.noResult!==true||i>=6||m.forfeit!=null||m.super!=null))throw Error();
 if(m.forfeit!=null&&!p.includes(m.forfeit))throw Error();
 if(m.actions){if(!Array.isArray(m.actions)||m.actions.length!==2||!m.actions.every(a=>Array.isArray(a)&&a.length<=1500)||!p.every(n=>Array.isArray(m.sides?.[n])&&m.sides[n].length===8&&new Set(m.sides[n]).size===8&&m.sides[n].every(s=>typeof s==='string'&&s.length>0&&s.length<=120)))throw Error();
 sync(m);if(m.super!=null&&(!p.includes(m.super)||i<6||!complete(m)||total(m.logs[0]).r!==total(m.logs[1]).r))throw Error();return}
 m.logs.forEach((log,j)=>{if(!Array.isArray(log)||log.length>1000)throw Error();const sofar=[];if(j&&log.length&&!ended(total(m.logs[0])))throw Error();
 for(const entry of log){if(!Array.isArray(entry)||entry.length!==3)throw Error();const [e,n,x]=entry;
 if(!Object.hasOwn(events,e)||!permitted(sofar,n)||!Number.isInteger(x)||x<0||x>6||(!['Wd','Nb'].includes(e)&&x!==0)||ended(total(sofar),j?total(m.logs[0]).r+1:null))throw Error();sofar.push(entry)}
 });if(m.super!=null&&(!p.includes(m.super)||i<6||!complete(m)||total(m.logs[0]).r!==total(m.logs[1]).r))throw Error();
 });for(const m of d.matches)if(m?.potm!=null&&!awardOptions(m).some(a=>a.id===m.potm))throw Error('Invalid award selection');return d
}
