import {teams,fixtures,events,blank,overs,total,ended,complete,winner,pairing,permitted,groups,ranks} from './engine.mjs';
import {setup,panel,doAction} from './matchdesk.mjs';
import {sync} from './players.mjs';
const key='rkf-cricket-dec12-v1',$=s=>document.querySelector(s),say=t=>$('#msg').textContent=t;
let data=blank(),slot=0,bowler=0;
const ids=Array.from({length:8},(_,i)=>i+1),label=i=>i<6?'Group '+(i%2?'B':'A'):i===8?'Final':'Semi-final '+(i-5);
function validate(d){
 if(d?.version!==1||!Array.isArray(d.matches)||d.matches.length!==9||!d.playoffs||typeof d.playoffs!=='object')throw Error();
 for(const [k,v] of Object.entries(d.playoffs))if(!/^[0-5](-[0-5]){1,2}$/.test(k)||!Array.isArray(v)||v.length!==new Set(v).size||v.slice().sort().join('-')!==k)throw Error();
 d.matches.forEach((m,i)=>{if(m===null)return;const p=pairing(d,i);
 if(!p||JSON.stringify(m.pair)!==JSON.stringify(p)||!p.includes(m.bat)||!Array.isArray(m.logs)||m.logs.length!==2)throw Error();
 if(m.forfeit!=null&&!p.includes(m.forfeit))throw Error();
 if(m.actions){if(!Array.isArray(m.actions)||m.actions.length!==2||!m.actions.every(a=>Array.isArray(a)&&a.length<=1500)||!p.every(n=>Array.isArray(m.sides?.[n])&&m.sides[n].length===8&&new Set(m.sides[n]).size===8&&m.sides[n].every(s=>typeof s==='string'&&s.length>0&&s.length<=120)))throw Error();
 sync(m);if(m.super!=null&&(!p.includes(m.super)||i<6||!complete(m)||total(m.logs[0]).r!==total(m.logs[1]).r))throw Error();return}
 m.logs.forEach((log,j)=>{if(!Array.isArray(log)||log.length>1000)throw Error();const sofar=[];if(j&&log.length&&!ended(total(m.logs[0])))throw Error();
 for(const entry of log){if(!Array.isArray(entry)||entry.length!==3)throw Error();const [e,n,x]=entry;
 if(!Object.hasOwn(events,e)||!permitted(sofar,n)||!Number.isInteger(x)||x<0||x>6||(!['Wd','Nb'].includes(e)&&x!==0)||ended(total(sofar),j?total(m.logs[0]).r+1:null))throw Error();sofar.push(entry)}
 });if(m.super!=null&&(!p.includes(m.super)||i<6||!complete(m)||total(m.logs[0]).r!==total(m.logs[1]).r))throw Error();
 });return d
}
try{const raw=localStorage.getItem(key);if(raw)data=validate(JSON.parse(raw))}catch{say('Saved scores could not be loaded. Restore a backup before scoring.')}
function save(){try{localStorage.setItem(key,JSON.stringify(data));say('Saved on this device.')}catch{say('Device storage unavailable. Export a backup now.')}render()}
function nextBat(m){return m.pair.find(id=>id!==m.bat)}
const btn=(a,t,cls='')=>'<button type="button" class="'+cls+'" data-act="'+a+'">'+t+'</button>';
function scoreline(m,j){const s=total(m.logs[j]);return teams[j?nextBat(m):m.bat]+' · '+s.r+'/'+s.w+' ('+overs(s.b)+')'}
function matchPanel(){
 const m=data.matches[slot],pair=pairing(data,slot);
 if(!pair)return '<p>Waiting for the qualifying teams and any required playoff result.</p>';
 if(!m)return setup(pair);
 if(m.actions)return panel(m,slot);
 const j=ended(total(m.logs[0]))?1:0,s=total(m.logs[j]),bat=j?nextBat(m):m.bat,def=j?m.bat:nextBat(m),target=total(m.logs[0]).r+1;
 let html='<h2>'+pair.map(x=>teams[x]).join(' vs ')+'</h2>';
 if(complete(m)){const w=winner(m);html+='<h3>Result</h3><h2>'+(w==null?'Match tied':teams[w]+' won'+(m.forfeit!=null?' by forfeit':m.super!=null?' by Super Over':''))+'</h2>';
 if(m.forfeit==null)html+='<p>'+scoreline(m,0)+'<br>'+scoreline(m,1)+'</p>';
 if(w==null&&slot>=6)html+='<p>Play a Super Over. If tied, repeat. Record the winner:</p>'+pair.map(n=>btn('super:'+n,teams[n])).join(' ');
 }else{
 html+='<h3>Innings '+(j+1)+' · '+teams[bat]+'</h3><div class="score">'+s.r+'/'+s.w+'</div><p>'+overs(s.b)+' of 8 overs'+(j?' · Target '+target+' · Need '+(target-s.r)+' from '+(48-s.b)+' balls':'')+'</p>';
 if(j)html+='<p class="muted">First innings: '+scoreline(m,0)+'</p>';
 let options=ids.filter(n=>permitted(m.logs[j],n));if(!options.includes(bowler))bowler=options.length===1?options[0]:0;
 html+='<label>Bowler · '+teams[def]+'<select id="bowler"><option value="0">Choose player number (1–8)</option>'+options.map(n=>'<option value="'+n+'" '+(n===bowler?'selected':'')+'>Player '+n+'</option>').join('')+'</select></label><p class="muted">Assign a fixed number 1–8 to each fielder for this innings. Two bowlers may take a second over; no consecutive overs.</p>';
 html+='<div class="keys">'+Object.keys(events).map(e=>btn('ball:'+e,({W:'Wicket',Wd:'Wide',Nb:'No-ball'})[e]||e)).join('')+'</div><label>Additional runs on a wide / no-ball <select id="extra">'+[0,1,2,3,4,5,6].map(n=>'<option>'+n+'</option>').join('')+'</select></label>';
 if(m.logs[j].length)html+='<p class="muted">Latest deliveries: '+m.logs[j].slice(-8).map(([e,,x])=>e+(x?'+'+x:'')).join(' · ')+'</p>';
 }
 html+='<div class="wrap">'+btn('undo','Undo last entry');
 if(!m.logs.some(l=>l.length)&&m.forfeit==null)html+=btn('cancel','Change batting order')+pair.map(n=>btn('walk:'+n,'Award walkover: '+teams[n])).join('');
 return html+'</div>'
}
function standings(g){const rows=ranks(data,g);let html='<section><h3>Group '+('AB'[g])+'</h3><table><thead><tr><th>Team</th><th>P</th><th>W</th><th>Pts</th><th>NRR</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+teams[r.id]+'</td><td>'+r.p+'</td><td>'+r.w+'</td><td>'+r.pts+'</td><td>'+(r.nrr==null?'—':(r.nrr>=0?'+':'')+r.nrr.toFixed(3))+'</td></tr>').join('')+'</tbody></table>';
 if(rows.every(r=>r.p===2))for(const b of groups(data,g).filter(b=>b.pending)){const list=b.rows.map(r=>r.id),k=list.slice().sort().join('-');html+='<p>Still level. Record the on-field playoff order (first to last):</p>'+list.map((_,i)=>'<label>Place '+(i+1)+' <select data-rank="'+k+'">'+list.map(n=>'<option value="'+n+'">'+teams[n]+'</option>').join('')+'</select></label>').join(' ')+btn('rank:'+k,'Save playoff result')}
 return html+'</section>'}
function render(){const p=pairing(data,slot);$('#app').innerHTML='<section><h3>Match control</h3><label>Fixture <select id="slot">'+data.matches.map((m,i)=>{const pp=pairing(data,i);return '<option value="'+i+'" '+(i===slot?'selected':'')+'>'+String(i+1).padStart(2,'0')+' · '+label(i)+(pp?' · '+pp.map(n=>teams[n]).join(' vs '):'')+'</option>'}).join('')+'</select></label>'+matchPanel()+'</section><h2>Group standings</h2><div class="grid">'+standings(0)+standings(1)+'</div><p class="muted">Completed group matches only. Points → net run rate → two-team head-to-head → playoff if still level. Walkovers award points without runs or balls. All-out innings count as 48 balls for NRR. A dash means no rate yet.</p>'}
function locked(){return slot<6?data.matches.slice(6).some(Boolean):slot<8&&!!data.matches[8]}
$('#app').onchange=e=>{if(e.target.id==='slot'){slot=+e.target.value;bowler=0;render()}if(e.target.id==='bowler')bowler=+e.target.value};
$('#app').onclick=e=>{const el=e.target.closest('[data-act]');if(!el)return;const [a,v]=el.dataset.act.split(':'),m=data.matches[slot],p=pairing(data,slot);
 if(a==='rank'){const order=[...document.querySelectorAll('[data-rank="'+v+'"]')].map(e=>+e.value);if(new Set(order).size!==order.length)return say('Choose each team exactly once.');data.playoffs[v]=order;return save()}
 if(locked())return say('Later knockout matches have started. Earlier results are locked.');
 if(a==='pro'){try{data.matches[slot]=doAction(v,m,p,slot);if(slot<6&&v==='undo')data.playoffs={};save()}catch(err){say(err.message);document.querySelector('#msg')?.scrollIntoView({block:'nearest'})}return}
 if(a==='start'&&p&&!m)data.matches[slot]={pair:p,bat:+v,logs:[[],[]]};
 else if(!m)return;
 else if(a==='ball'&&!complete(m)){const j=ended(total(m.logs[0]))?1:0;if(!permitted(m.logs[j],bowler))return say('Choose an eligible bowler first.');
 const x=['Nb','Wd'].includes(v)?+$('#extra').value:0;m.logs[j].push([v,bowler,x]);if(ended(total(m.logs[j]),j?total(m.logs[0]).r+1:null))bowler=0}
 else if(a==='undo'){if(m.forfeit!=null)delete m.forfeit;else if(m.super!=null)delete m.super;else{const log=m.logs[1].length?m.logs[1]:m.logs[0];if(!log.length)return say('No deliveries to undo.');log.pop()}if(slot<6)data.playoffs={}}
 else if(a==='cancel'&&!m.logs.some(l=>l.length))data.matches[slot]=null;
 else if(a==='walk'&&confirm('Award this match to '+teams[+v]+' by walkover?'))m.forfeit=+v;
 else if(a==='super'&&confirm('Confirm '+teams[+v]+' won the Super Over?'))m.super=+v;
 else return;save()
};
$('#backup').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='games-for-good-cricket-scorebook.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('#import').onclick=()=>$('#restore').click();$('#restore').onchange=async e=>{try{const f=e.target.files[0];if(!f||f.size>3000000)throw Error();const d=validate(JSON.parse(await f.text()));if(confirm('Replace this device’s scorebook with this backup?')){data=d;bowler=0;save()}}catch{say('Invalid scorebook. No scores were changed.')}e.target.value=''};render();
