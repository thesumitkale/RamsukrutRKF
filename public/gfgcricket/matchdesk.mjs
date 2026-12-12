import {teams,overs,permitted,complete,winner} from './engine.mjs';
import {sync,positions,methods} from './players.mjs';
const $=s=>document.querySelector(s), indices=[0,1,2,3,4,5,6,7];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const opt=(v,s,sel=false)=>'<option value="'+esc(v)+'" '+(sel?'selected':'')+'>'+esc(s)+'</option>';
const menu=(id,label,opts)=>'<label>'+label+'<select id="'+id+'">'+opts+'</select></label>';
const names=(arr,ids=indices,sel=-1)=>opt('','Choose player')+ids.map(i=>opt(i,arr[i],i===sel)).join('');
const bt=(act,s,cls='')=>'<button type="button" class="'+cls+'" data-act="pro:'+act+'">'+s+'</button>';
const val=id=>{const x=$('#'+id)?.value;return x==null||x===''?-1:Number(x)};
const openDetails=(label,content)=>'<details><summary>'+label+'</summary>'+content+'</details>';
const table=(heads,rows)=>'<div class="scroll"><table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
export let squads=[];
try { const stored=JSON.parse(sessionStorage.getItem('cricket-squads')||'[]');if(Array.isArray(stored)&&stored.length===6)squads=stored }catch{}
// Also refresh the options for scorers whose Desk tab predates the squad update.
if(Array.isArray(squads[0])){
 for(const name of ['Prateek','Nisarg']){
  if(!squads[0].some(v=>String(v).trim().split(/\s+/)[0].toLowerCase()===name.toLowerCase()))squads[0].push(name);
 }
 squads[0].sort();
}
export function setup(p){return '<h2>'+p.map(n=>teams[n]).join(' vs ')+'</h2>'+(!squads.length?'<p>Open the organizer desk and choose Cricket scorer to load the six registered squads.</p><a class="launch" href="/#/gfg-desk">Open organizer desk</a>':'<p>Pick exactly eight from each registered squad. The remaining players sit out this fixture.</p><div class="grid">'+p.map(n=>'<fieldset><legend>'+teams[n]+'</legend><small>'+squads[n].length+' squad members · choose 8</small>'+squads[n].map((s,i)=>'<label class="pick"><input type="checkbox" name="side'+n+'" value="'+i+'"> '+esc(s)+'</label>').join('')+'</fieldset>').join('')+'</div><div class="wrap">'+menu('batting','Batting first',p.map(n=>opt(n,teams[n])).join(''))+bt('start','Confirm playing eights','primary')+'</div>')}
function ctx(m){const ss=sync(m),j=ss[0].done?1:0,bs=m.bat,fs=m.pair.find(n=>n!==bs);return {ss,j,x:ss[j],bat:m.sides[j?fs:bs],field:m.sides[j?bs:fs],team:j?fs:bs,def:j?bs:fs}}
function cards(m,j,x){const batting=j?m.pair.find(n=>n!==m.bat):m.bat,fielding=m.pair.find(n=>n!==batting),bb=m.sides[batting],ff=m.sides[fielding];const who=i=>esc(ff[i]);
 const how=d=>!d?'not out':d.how==='Caught'?'c '+who(d.f)+' · b '+who(d.p):d.how==='Run out'?'run out ('+who(d.f)+')':d.how==='Stumped'?'st '+who(d.f)+' · b '+who(d.p):esc(d.how)+' · '+who(d.p);
 return openDetails('Innings '+(j+1)+' scorecard · '+teams[batting]+' · '+x.r+'/'+x.w,table(['Batter','Dismissal','R','B','4s','6s'],x.used.map(i=>[esc(bb[i]),how(x.bats[i].how),x.bats[i].r,x.bats[i].b,x.bats[i].f,x.bats[i].s]))+'<p>Extras: '+x.extra+' · Yet to bat: '+(indices.filter(i=>!x.used.includes(i)).map(i=>esc(bb[i])).join(', ')||'None')+'</p>'+table(['Bowler','O','R','W'],indices.filter(i=>x.balls.some(a=>a.p===i)).map(i=>[who(i),overs(x.bowls[i].b),x.bowls[i].r,x.bowls[i].w]))+'<p>Fall of wickets: '+(x.fall.map(y=>y.r+'/'+y.w+' · '+esc(bb[y.id])+' ('+y.label+')').join('; ')||'None')+'</p>')+
 openDetails('Ball-by-ball · innings '+(j+1),x.balls.slice().reverse().map(e=>'<p><b>'+e.label+'</b> · '+who(e.p)+' to '+esc(bb[e.s])+' · '+(e.how?esc(bb[e.dismissed])+' '+esc(e.how)+(e.fielder>=0?' ('+who(e.fielder)+')':'')+' · ':'')+e.inc+' run(s)'+(e.kind==='Bat'?'':' · '+esc(e.kind))+'</p>').join('')||'<p>No deliveries yet.</p>')
}
export function panel(m,slot){const {ss,j,x,bat,field,team,def}=ctx(m),over=Math.floor(x.b/6)+1;
 let h='<h2>'+m.pair.map(n=>teams[n]).join(' vs ')+'</h2>';
 if(complete(m)){const w=winner(m);h+='<div class="board"><small>RESULT</small><h2>'+(m.noResult?'No result · 1 point each':w==null?'Match tied':teams[w]+' won'+(m.forfeit!=null?' by walkover':m.super!=null?' by Super Over':''))+'</h2></div>';if(slot>=6&&w==null)h+='<p>Play the Super Over, then record its winner.</p>'+m.pair.map(n=>bt('super-'+n,teams[n])).join(' ');
 }else{
 h+='<div class="board"><small>INNINGS '+(j+1)+' · BATTING</small><h2>'+teams[team]+'</h2><strong>'+x.r+'/'+x.w+'</strong> <span>'+overs(x.b)+' / 7 overs</span>'+(j?'<p>Target '+(ss[0].r+1)+' · Need '+(ss[0].r+1-x.r)+' off '+(42-x.b)+'</p>':'')+'</div>';
 if(!x.open)h+='<h3>Open the innings</h3><div class="grid">'+menu('strike','Striker',names(bat))+menu('non','Non-striker',names(bat))+menu('keeper','Wicketkeeper · '+teams[def],names(field))+'</div>'+bt('open','Confirm opening players','primary');
 else {
 h+='<div class="crease"><div><small>ON STRIKE</small><b>'+esc(bat[x.str]||'Incoming batter')+'</b></div><div><small>NON-STRIKER</small><b>'+esc(bat[x.non]||'Incoming batter')+'</b></div></div>';
 if(x.nextEnd)h+='<h3>After the wicket</h3>'+menu('incoming','Incoming batter',names(bat,indices.filter(i=>!x.used.includes(i))))+' '+bt('new','Send in batter','primary');
 else if(x.bowl<0)h+='<h3>'+(over===1?'Opening over':'Over complete')+'</h3>'+menu('nextbowler','Bowler for over '+over,names(field,indices.filter(i=>i!==x.keeper&&permitted(x.log,i+1))))+' <label><input id="power" type="checkbox"> Organizers confirmed powerplay this over</label> '+menu('outside','Fielders outside inner line (powerplay)',[0,1,2].map(n=>opt(n,n)).join(''))+' '+bt('over','Start over '+over,'primary');
 else{
 h+='<p><b>'+(x.freeHit?'FREE HIT · ':'')+(x.power?'POWERPLAY · max 2 outside · ':'')+'</b>Bouncers this over: '+x.bouncers+'</p><label><input id="bouncer" type="checkbox"> Mark this delivery as a bouncer</label>';
 h+='<h3>Over '+over+' · '+esc(field[x.bowl])+' bowling</h3><div class="strip">'+(x.balls.filter(a=>a.label.startsWith((over-1)+'.')).map(a=>'<span>'+(a.how?'W':a.kind==='Bat'?a.runs:a.kind+'+'+a.runs)+'</span>').join('')||'Ready for the first ball')+'</div><div class="keys">'+[0,1,2,3,4,6].map(n=>bt('run-'+n,String(n))).join('')+'</div>';
 h+=openDetails('Extras & other runs','<div class="wrap">'+menu('kind','Delivery',['Wd','Nb','B','Lb','Bat'].map((k,i)=>opt(k,['Wide','No-ball + bat runs','Byes','Leg-byes','Off the bat'][i])).join(''))+menu('additional','Runs excluding automatic extra',[0,1,2,3,4,5,6].map(k=>opt(k,k)).join(''))+bt('extra','Record delivery')+'</div>');
 h+=openDetails('Record a wicket','<div class="grid">'+menu('how','Dismissal',methods.map(k=>opt(k,k)).join(''))+menu('out','Batter dismissed',names(bat,[x.str,x.non],x.str))+menu('fielder','Catcher / run-out fielder',names(field))+menu('wkind','Delivery type',opt('Bat','Legal ball')+opt('Wd','Wide')+opt('Nb','No-ball'))+menu('wruns','Completed runs (run-out only)',[0,1,2,3].map(k=>opt(k,k)).join(''))+'</div>'+bt('wicket','Confirm wicket','danger'));
 }
 h+=openDetails('Set field · '+teams[def],'<p>Assign positions from the playing eight. Keep one wicketkeeper.</p><div class="grid">'+field.map((n,i)=>menu('field'+i,esc(n),opt('','Unassigned')+positions.map(s=>opt(s,s,s===x.field[i])).join(''))).join('')+'</div>'+bt('setfield','Save field'));
 }}
 h+='<div class="wrap tools">'+bt('undo','Undo last action');if(!m.actions.some(a=>a.length)&&m.forfeit==null)h+=bt('reset','Reselect teams')+m.pair.map(n=>bt('walk-'+n,'Walkover: '+teams[n])).join('');if(slot<6&&!complete(m))h+=bt('nr','Declare no result');h+='</div>';
 return h+ss.map((s,i)=>s.open?cards(m,i,s):'').join('')
}
export function doAction(act,m,p,slot){
 if(act==='start'){const sides={};for(const n of p){const rows=[...document.querySelectorAll('input[name="side'+n+'"]:checked')].map(e=>squads[n][+e.value]);if(rows.length!==8)throw Error('Choose exactly eight players for '+teams[n]+'.');sides[n]=rows}return {pair:p,bat:val('batting'),sides,actions:[[],[]],logs:[[],[]]}}
 if(!m)return m;const {x,j}=ctx(m),num=Number(act.split('-')[1]);
 if(act==='reset'){return confirm('Reselect the playing eights for this unstarted match?')?null:m}
 if(act.startsWith('walk-')||act.startsWith('super-')){if(confirm('Confirm result for '+teams[num]+'?'))m[act.startsWith('walk')?'forfeit':'super']=num;return m}
 if(act==='nr'&&slot<6&&!complete(m)){if(confirm('Declare this group match no result? Each team gets one point; its runs and balls are excluded from NRR.'))m.noResult=true;return m}
 if(act==='undo'){if(m.noResult)delete m.noResult;else if(m.forfeit!=null)delete m.forfeit;else if(m.super!=null)delete m.super;else(m.actions[1].length?m.actions[1]:m.actions[0]).pop();sync(m);return m}
 let a;if(act==='open')a={t:'open',s:val('strike'),n:val('non'),k:val('keeper')};
 if(act==='over')a={t:'over',p:val('nextbowler'),power:$('#power').checked,outside:val('outside')};
 if(act==='new')a={t:'new',p:val('incoming')};
 if(act==='setfield')a={t:'field',f:indices.map(i=>$('#field'+i).value)};
 if(act.startsWith('run-'))a={t:'ball',kind:'Bat',runs:num};
 if(act==='extra')a={t:'ball',kind:$('#kind').value,runs:val('additional')};
 if(act==='wicket'){const how=$('#how').value;a={t:'ball',kind:$('#wkind').value,runs:val('wruns'),how,dismissed:val('out'),fielder:how==='Stumped'?x.keeper:how==='Caught & bowled'?x.bowl:val('fielder')}}
 if(a?.t==='ball')a.bouncer=!!$('#bouncer')?.checked;
 if(a){m.actions[j].push(a);try{sync(m)}catch(e){m.actions[j].pop();throw e}}return m
}
