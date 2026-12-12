const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let last='',busy=false;
const rate=(r,b,n)=>b?(r*n/b).toFixed(2):'–';
const fmt=b=>Math.floor(b/6)+'.'+b%6;
const openState=new Map();
function fold(id,title,body,show=false){
 return '<details data-key="'+id+'" '+((openState.get(id)??show)?'open':'')+'><summary>'+esc(title)+'</summary>'+body+'</details>';
}
function scorecard(i,m,j){
 const c=i.card,id=m.number+'-'+j,live=m.status==='Live'&&j===m.innings.length-1;
 const heading='<div class="score">'+esc(i.team)+' · '+i.runs+'/'+i.wickets+' ('+esc(i.overs)+' ov)</div>';
 if(!c)return heading;
 const chase=i.target?' · Target '+i.target+(live&&i.target>i.runs&&i.wickets<7&&i.balls<42?' · Need '+(i.target-i.runs)+' off '+(42-i.balls):''):'';
 const bat='<table><thead><tr><th>Batting</th><th>R</th><th>B</th><th>4s</th><th>6s</th><th>SR</th></tr></thead><tbody>'+c.batting.map(a=>'<tr><td><b>'+esc(a.name)+(a.strike?' *':'')+'</b><small>'+esc(a.dismissal)+'</small></td><td><b>'+a.runs+'</b></td><td>'+a.balls+'</td><td>'+a.fours+'</td><td>'+a.sixes+'</td><td>'+rate(a.runs,a.balls,100)+'</td></tr>').join('')+'</tbody></table><p>Extras: '+c.extras+'</p>';
 const bowl='<table><thead><tr><th>Bowling</th><th>O</th><th>R</th><th>W</th><th>Econ</th></tr></thead><tbody>'+c.bowling.map(a=>'<tr><td>'+esc(a.name)+(a.current?' *':'')+'</td><td>'+fmt(a.balls)+'</td><td>'+a.runs+'</td><td><b>'+a.wickets+'</b></td><td>'+rate(a.runs,a.balls,6)+'</td></tr>').join('')+'</tbody></table>';
 const fall=c.fall.length?'<p><b>Fall of wickets</b><br>'+c.fall.map(esc).join('<br>')+'</p>':'';
 const balls=c.deliveries.slice().reverse().map(a=>'<p><b>'+esc(a.ball)+'</b> · '+esc(a.bowler)+' to '+esc(a.batter)+': '+a.runs+(a.runs===1?' run':' runs')+(a.kind==='Bat'?'':' · '+esc(a.kind))+(a.freeHit?' · Free hit':'')+(a.wicket?' · <b>Wicket: '+esc(a.wicket)+'</b>':'')+'</p>').join('');
 return heading+'<p class="hint">Run rate '+rate(i.runs,i.balls,6)+chase+'</p>'+fold(id+'card','Full scorecard',bat+bowl+fall,live)+
 (balls?fold(id+'balls','Ball by ball · latest first',balls):'');
}
async function update(){if(busy)return;busy=true;try{
 const r=await fetch('https://agsnioiywaowamemocck.supabase.co/functions/v1/rkf-cricket-scores?view=public',{cache:'no-store',signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error();const d=await r.json();
 $('#status').textContent=(d.matches.every(m=>m.status==='Upcoming')?'Play has not started. ':'')+'Auto-refreshes every 10 seconds · Checked '+new Date().toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})+' IST';
 const stamp=d.revision+':'+d.rules.version;if(stamp===last)return;last=stamp;
 const picks=d.matches.filter(m=>m.potm);
 $('#picks').innerHTML=picks.map(m=>'<article><small>M'+m.number+' · '+esc(m.stage)+' · '+(m.potm.confirmed?'Confirmed':'Provisional')+'</small><h3>'+esc(m.potm.name)+'</h3><b>'+esc(m.potm.team)+'</b><p>'+esc(m.potm.figures)+'</p><small>'+m.teams.map(esc).join(' vs ')+'</small></article>').join('')||'<p>Waiting for completed scorecards.</p>';
 if(location.hash==='#awards'&&!$('#picks').dataset.loaded)requestAnimationFrame(()=>$('#awards').scrollIntoView());
 $('#picks').dataset.loaded='1';
 $('#timing').textContent=d.rules.scheduleNote||'';
 document.querySelectorAll('#matches details').forEach(el=>openState.set(el.dataset.key,el.open));
 $('#matches').innerHTML=d.matches.map(m=>'<article class="'+(m.status==='Live'?'live ':'')+(m.innings.length?'played':'')+'"><small>M'+m.number+' · '+esc(m.stage)+' · '+esc(m.time)+' IST · '+esc(m.status)+'</small><h3>'+m.teams.map(esc).join(' vs ')+'</h3>'+m.innings.map((i,j)=>scorecard(i,m,j)).join('')+(m.result?'<p>'+esc(m.result)+'</p>':'')+'</article>').join('');
 $('#tables').innerHTML=d.standings.map((rows,i)=>'<article><h3>Group '+('AB'[i])+'</h3><table><thead><tr><th>Team</th><th>P</th><th>W</th><th>Pts</th><th>NRR</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(r.team)+'</td><td>'+r.played+'</td><td>'+r.won+'</td><td>'+r.points+'</td><td>'+(r.nrr==null?'—':(r.nrr>0?'+':'')+r.nrr.toFixed(3))+'</td></tr>').join('')+'</tbody></table></article>').join('');
 if($('#book').dataset.ver!==d.rules.version){$('#book').innerHTML=d.rules.sections.map(([t,rows])=>'<details><summary>'+esc(t)+'</summary>'+rows.map(([k,v])=>'<p><b>'+esc(k)+':</b> '+esc(v)+'</p>').join('')+'</details>').join('');$('#book').dataset.ver=d.rules.version}
 }catch{$('#status').textContent='Live updates unavailable. Showing the last loaded data, if any. Retrying shortly.'}finally{busy=false}}
update();setInterval(()=>{if(!document.hidden)update()},10000);window.addEventListener('focus',update);
