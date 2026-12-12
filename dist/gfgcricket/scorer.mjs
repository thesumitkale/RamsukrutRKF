import {teams,fixtures,events,blank,overs,total,ended,complete,winner,pairing,permitted,groups,ranks} from './engine.mjs';
import {config} from './rules.mjs';
import {setup,panel,doAction} from './matchdesk.mjs';
import {sync,awardOptions} from './players.mjs';
const safe=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function awards(){
 return '<section id="awards"><h2>Player of the Match</h2><p>Suggestions use the winning team’s runs + 12 per wicket + 4 per fielding dismissal. Choose either side and confirm to publish the official award.</p>'+data.matches.map((m,i)=>{
 const opts=awardOptions(m);if(!opts.length)return '';
 return '<fieldset><legend>M'+(i+1)+' · '+m.pair.map(t=>teams[t]).join(' vs ')+'</legend><label>'+(m.potm?'Confirmed':'Provisional')+'<select style="width:100%" id="award'+i+'">'+opts.map(a=>'<option value="'+a.id+'" '+(m.potm===a.id?'selected':'')+'>'+safe(a.name+' · '+a.team+' · '+a.figures)+'</option>').join('')+'</select></label>'+btn('award:'+i,m.potm?'Update award':'Confirm award')+'</fieldset>';
 }).join('')+'</section>';
}
const key='rkf-cricket-dec12-v1',$=s=>document.querySelector(s),say=t=>$('#msg').textContent=t;
let data=blank(),slot=0,bowler=0;
const ids=Array.from({length:8},(_,i)=>i+1),label=i=>config.matchTimes[i]+' IST · '+(i<6?'Group '+(i%2?'B':'A'):i===8?'Final':'Semi-final '+(i-5));
import {validate} from './validate.mjs';
const endpoint='https://agsnioiywaowamemocck.supabase.co/functions/v1/rkf-cricket-scores', clockey=key+'-cloud', pendingKey=key+'-unsent';
let rev=-1,ready=false,busy=false,polling=false,pending=null,recovery=null,legacy=null;
function readStore(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
try{const old=validate(readStore(key+'-legacy')||(!readStore(clockey)&&readStore(key)));if(old.matches.some(Boolean)){legacy=old;remember(key+'-legacy',old)}}catch{}
try{const v=readStore(pendingKey);if(v?.book){validate(v.book);pending=v}}catch{}
function remember(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{say('Browser storage is full or unavailable. Export a backup before closing.')}}
function gate(){const lock=!ready||busy||!!pending;$('#app').inert=lock;$('#import').disabled=lock;$('#restore').disabled=lock;$('#app').hidden=!ready;$('#backupSection').hidden=!ready;$('#retry').hidden=busy||(!pending&&ready);$('#recover').hidden=!ready||!(recovery||pending||legacy);$('#migrate').hidden=!ready||busy||data.matches.some(Boolean)||!legacy||!!pending}
function cloud(t){$('#cloud').textContent=t;gate()}
async function request(payload){const code=sessionStorage.getItem('gfg-desk');if(!code)throw Object.assign(Error('Open the organizer desk, sign in, then choose Cricket scorer.'),{status:401});
 const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','x-desk-code':code},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000),cache:'no-store'});if(!res.ok)throw Object.assign(Error('Server returned '+res.status),{status:res.status});return res.json()}
function cache(){remember(key,data);remember(clockey,{revision:rev})}
function clearPending(){pending=null;try{localStorage.removeItem(pendingKey)}catch{}}
const synced=()=> 'Saved to cloud · revision '+rev+'. Other desk devices can resume here.';
async function refresh(force=false){if(polling||busy||(!force&&pending))return;polling=true;const base=rev;
 try{const o=await request({action:'load',revision:force?-1:rev});
 if(busy||rev!==base||(!force&&pending))return;
 if(o.book){const fresh=validate(o.book);data=fresh;rev=o.revision;cache();if(!ready||o.revision!==base)render()}
 ready=true;
 if(pending&&pending.write_id===o.write_id){clearPending()}
 else if(pending&&pending.revision!==rev){recovery=pending.book;remember(key+'-recovery',recovery);clearPending();say('Another device saved first. The latest cloud score is loaded. Check it before re-entering your last action.')}
 recovery=recovery||readStore(key+'-recovery');
 cloud(pending?'Unsynced entry recovered. Reconnect to save it.':legacy&&!data.matches.some(Boolean)?'Cloud scorebook is empty. A previous local scorebook is available; import it only if it is the official one.':synced());
 }catch(e){if(e.status===401){ready=false;cloud('Desk sign-in required. Open the organizer desk and select Cricket scorer.')}else{cloud('Cloud connection unavailable. Reconnect before handing over the scorebook.');$('#retry').hidden=false}}
 finally{polling=false}}
async function push(){if(!pending||busy||!ready)return;busy=true;cloud('Saving to cloud…');
 try{const o=await request({action:'save',...pending});data=validate(pending.book);rev=o.revision;clearPending();cache();render();cloud(synced())}
 catch(e){if(e.status===409){busy=false;await refresh(true);return}
 if(e.status===401)ready=false;cloud(e.status===401?'Desk session unavailable. Sign in again.':'Not saved to cloud. The entry is held on this device. Reconnect before scoring another ball.')}
 finally{busy=false;gate()}}
function save(){if(!ready||busy||pending)return;pending={book:structuredClone(data),revision:rev,write_id:crypto.randomUUID()};remember(pendingKey,pending);render();void push()}
function nextBat(m){return m.pair.find(id=>id!==m.bat)}
const btn=(a,t,cls='')=>'<button type="button" class="'+cls+'" data-act="'+a+'">'+t+'</button>';
function scoreline(m,j){const s=total(m.logs[j]);return teams[j?nextBat(m):m.bat]+' · '+s.r+'/'+s.w+' ('+overs(s.b)+')'}
function matchPanel(){
 const m=data.matches[slot],pair=pairing(data,slot);
 if(!pair)return '<p>Waiting for the qualifying teams and any required umpire’s ruling.</p>';
 if(!m)return setup(pair);
 if(m.actions)return panel(m,slot);
 const j=ended(total(m.logs[0]))?1:0,s=total(m.logs[j]),bat=j?nextBat(m):m.bat,def=j?m.bat:nextBat(m),target=total(m.logs[0]).r+1;
 let html='<h2>'+pair.map(x=>teams[x]).join(' vs ')+'</h2>';
 if(complete(m)){const w=winner(m);html+='<h3>Result</h3><h2>'+(w==null?'Match tied':teams[w]+' won'+(m.forfeit!=null?' by forfeit':m.super!=null?' by Super Over':''))+'</h2>';
 if(m.forfeit==null)html+='<p>'+scoreline(m,0)+'<br>'+scoreline(m,1)+'</p>';
 if(w==null&&slot>=6)html+='<p>Play a Super Over. If tied, repeat. Record the winner:</p>'+pair.map(n=>btn('super:'+n,teams[n])).join(' ');
 }else{
 html+='<h3>Innings '+(j+1)+' · '+teams[bat]+'</h3><div class="score">'+s.r+'/'+s.w+'</div><p>'+overs(s.b)+' of 7 overs'+(j?' · Target '+target+' · Need '+(target-s.r)+' from '+(42-s.b)+' balls':'')+'</p>';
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
 if(rows.every(r=>r.p===2))for(const b of groups(data,g).filter(b=>b.pending)){const list=b.rows.map(r=>r.id),k=list.slice().sort().join('-');html+='<p>Still level. Record the order confirmed by the umpire (first to last):</p>'+list.map((_,i)=>'<label>Place '+(i+1)+' <select data-rank="'+k+'">'+list.map(n=>'<option value="'+n+'">'+teams[n]+'</option>').join('')+'</select></label>').join(' ')+btn('rank:'+k,'Save umpire’s ruling')}
 return html+'</section>'}
function render(){const p=pairing(data,slot);$('#app').innerHTML='<section><a href="#awards">Player of the Match</a><h3>Match control</h3><label>Fixture <select id="slot">'+data.matches.map((m,i)=>{const pp=pairing(data,i);return '<option value="'+i+'" '+(i===slot?'selected':'')+'>'+String(i+1).padStart(2,'0')+' · '+label(i)+(pp?' · '+pp.map(n=>teams[n]).join(' vs '):'')+'</option>'}).join('')+'</select></label>'+matchPanel()+'</section>'+awards()+'<h2>Group standings</h2><div class="grid">'+standings(0)+standings(1)+'</div><p class="muted">Completed group matches only. Points → head-to-head → net run rate → playoff if still level. No result: 1 point each. No-results and walkovers do not count for NRR. All-out innings count as 42 balls for NRR. A dash means no rate yet.</p>'}
function locked(){return slot<6?data.matches.slice(6).some(Boolean):slot<8&&!!data.matches[8]}
$('#app').onchange=e=>{if(e.target.id==='slot'){slot=+e.target.value;bowler=0;render()}if(e.target.id==='bowler')bowler=+e.target.value};
$('#app').onclick=e=>{const el=e.target.closest('[data-act]');if(!el)return;const [a,v]=el.dataset.act.split(':'),m=data.matches[slot],p=pairing(data,slot);
 if(!ready||busy||pending)return;
 if(a==='award'){
 const match=data.matches[+v],pick=awardOptions(match).find(a=>a.id===$('#award'+v).value);
 if(pick&&confirm('Publish '+pick.name+' as Player of the Match for M'+(+v+1)+'?')){match.potm=pick.id;save()}
 return;
 }
 if(a==='rank'){const order=[...document.querySelectorAll('[data-rank="'+v+'"]')].map(e=>+e.value);if(new Set(order).size!==order.length)return say('Choose each team exactly once.');data.playoffs[v]=order;return save()}
 if(locked())return say('Later knockout matches have started. Earlier results are locked.');
 if(a==='pro'){try{data.matches[slot]=doAction(v,m,p,slot);if(v==='undo'&&data.matches[slot])delete data.matches[slot].potm;if(slot<6&&v==='undo')data.playoffs={};save()}catch(err){say(err.message);document.querySelector('#msg')?.scrollIntoView({block:'nearest'})}return}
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
$('#import').onclick=()=>$('#restore').click();$('#restore').onchange=async e=>{try{const f=e.target.files[0];if(!f||f.size>3000000)throw Error();const d=validate(JSON.parse(await f.text()));if(ready&&!busy&&!pending&&confirm('Replace the shared tournament scorebook for ALL desk users with this backup?')){data=d;bowler=0;save()}}catch{say('Invalid scorebook. No scores were changed.')}e.target.value=''};
$('#retry').onclick=async()=>{await refresh(true);if(pending&&ready)await push()};
$('#migrate').onclick=()=>{if(ready&&!data.matches.some(Boolean)&&!pending&&legacy&&confirm('Use this existing scorebook as the shared tournament?')){data=legacy;legacy=null;save()}};
$('#recover').onclick=()=>{const v=recovery||pending?.book||legacy;if(!v)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(v)],{type:'application/json'}));a.download='cricket-recovery.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
gate();refresh(true);setInterval(()=>{if(!document.hidden&&!pending)refresh()},5000);window.addEventListener('focus',()=>refresh());
