const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let last='',busy=false;
async function update(){if(busy)return;busy=true;try{
 const r=await fetch('https://agsnioiywaowamemocck.supabase.co/functions/v1/rkf-cricket-scores?view=public',{cache:'no-store',signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error();const d=await r.json();
 $('#status').textContent=(d.matches.every(m=>m.status==='Upcoming')?'Play has not started. ':'')+'Auto-refreshes every 10 seconds · Checked '+new Date().toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})+' IST';
 const stamp=d.revision+':'+d.rules.version;if(stamp===last)return;last=stamp;
 $('#timing').textContent=d.rules.scheduleNote||'';
 $('#matches').innerHTML=d.matches.map(m=>'<article class="'+(m.status==='Live'?'live':'')+'"><small>M'+m.number+' · '+esc(m.stage)+' · '+esc(m.time)+' IST · '+esc(m.status)+'</small><h3>'+m.teams.map(esc).join(' vs ')+'</h3>'+m.innings.map(i=>'<div class="score">'+esc(i.team)+': '+i.runs+'/'+i.wickets+' ('+esc(i.overs)+')</div>').join('')+(m.result?'<p>'+esc(m.result)+'</p>':'')+'</article>').join('');
 $('#tables').innerHTML=d.standings.map((rows,i)=>'<article><h3>Group '+('AB'[i])+'</h3><table><thead><tr><th>Team</th><th>P</th><th>W</th><th>Pts</th><th>NRR</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(r.team)+'</td><td>'+r.played+'</td><td>'+r.won+'</td><td>'+r.points+'</td><td>'+(r.nrr==null?'—':(r.nrr>0?'+':'')+r.nrr.toFixed(3))+'</td></tr>').join('')+'</tbody></table></article>').join('');
 if($('#book').dataset.ver!==d.rules.version){$('#book').innerHTML=d.rules.sections.map(([t,rows])=>'<details><summary>'+esc(t)+'</summary>'+rows.map(([k,v])=>'<p><b>'+esc(k)+':</b> '+esc(v)+'</p>').join('')+'</details>').join('');$('#book').dataset.ver=d.rules.version}
 }catch{$('#status').textContent='Live updates unavailable. Showing the last loaded data, if any. Retrying shortly.'}finally{busy=false}}
update();setInterval(()=>{if(!document.hidden)update()},10000);window.addEventListener('focus',update);
