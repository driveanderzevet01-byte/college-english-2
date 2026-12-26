/* CE2 notification box: put <div id="ce2notif"></div> on a page and load this file after config.js */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const base=(document.currentScript&&document.currentScript.src||'').replace(/notif\.js.*$/,'');
const ML={I:'individual',P:'pair',G:'group'};
const fmt=t=>new Date(t).toLocaleString('en-GB',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'});
const left=t=>{const d=t-Date.now(),h=d/36e5;return h<48?Math.ceil(h)+' h left':Math.ceil(h/24)+' days left'};
function render(N){const box=document.getElementById('ce2notif');if(!box||!N||N.err)return;
 let acc={};try{acc=JSON.parse(localStorage.getItem('ce2vd_acct')||'{}')}catch(e){}const me=String(acc.name||'').toLowerCase(),now=N.now||Date.now(),wk=14*864e5;
 const alerts=[],todo=[],done=[],info=[];
 N.teams.forEach(t=>{
  if(t.by.toLowerCase()!==me&&now-t.at<wk){const o=t.members.filter(m=>m.toLowerCase()!==me&&m!==t.by);alerts.push(`📣 <b>${esc(t.by)}</b> added you to a Week ${t.w} ${ML[t.mode]} challenge${o.length?' with '+esc(o.join(', ')):''}.`)}
  if(t.extra){const mine=t.extra.toLowerCase()===me;alerts.push(t.xs==='pending'?`⏳ Week ${t.w}: ${mine?'your request to join':'adding <b>'+esc(t.extra)+'</b>'} is waiting for lecturer approval.`:t.xs==='approved'?`✅ Week ${t.w}: ${mine?'you were':'<b>'+esc(t.extra)+'</b> was'} approved as the 6th member.`:`❌ Week ${t.w}: ${mine?'you were':'<b>'+esc(t.extra)+'</b> was'} not approved as the 6th member.`)}
  (t.log||[]).forEach(l=>{if(/left/.test(l[1])&&now-l[0]<wk&&!l[1].toLowerCase().startsWith(me))alerts.push(`👋 Week ${t.w}: ${esc(l[1].replace(' ("not me")',''))} your team.`)});
  if(t.sub&&(t.sub.score!==''&&t.sub.score!=null||t.sub.fb))alerts.push(`🏅 Week ${t.w} challenge has feedback from your lecturer.`)});
 const curW=Math.floor((now-N.start)/(7*864e5))+1;
 Object.keys(N.dl).map(Number).sort((a,b)=>a-b).forEach(w=>{const dl=N.dl[w],t=N.teams.find(x=>x.w===w);if(w>curW)return;
  if(t&&t.sub){done.push(`✅ Week ${w} challenge submitted (v${t.sub.ver})`);return}
  if(now>dl)return;
  todo.push(`🏆 Week ${w} challenge: ${!t?'not started':!t.ch?'team ready, choose a challenge':'not submitted yet'} · due ${fmt(dl)} <b>(${left(dl)})</b>`)});
 info.push(`👤 Individual challenge slots left: <b>${Math.max(0,4-N.indiv)}/4</b>`);
 (N.repeats||[]).filter(r=>r.n>=2).forEach(r=>info.push(`🔁 ${esc(r.members.join(' + '))}: ${r.n}/3 times together`));
 info.push(`📖 Vocab drill: <b>${N.vocab}</b>/40 days done`);
 info.push(`📚 Readings done: <b>${N.readings}</b>/30`);
 info.push(`🧱 Basics topics practised: <b>${N.basics}</b>/18`);
 info.push(`📝 Weekly quizzes done: <b>${(N.quizzes||[]).length?esc(N.quizzes.map(q=>q.replace(/^Q0?/,'Quiz ')).join(', ')):'none yet'}</b>`);
 const n=alerts.length+todo.length;
 box.innerHTML=`<div style="background:#161d33;border:1px solid ${n?'#ffc857':'#3a4680'};border-radius:16px;padding:14px 16px;margin:10px 0;color:#e7e9f5;font-family:system-ui,sans-serif;font-size:14.5px;line-height:1.5">
 <div style="display:flex;align-items:center;gap:8px;cursor:pointer" id="ce2nh"><b style="font-size:16px;flex:1">🔔 Notifications ${n?`<span style="background:#ff6b7a;color:#fff;border-radius:999px;padding:1px 8px;font-size:12px">${n}</span>`:''}</b><span style="color:#9aa3c7;font-size:13px" id="ce2nt">▾</span></div>
 <div id="ce2nb">${alerts.map(a=>`<div style="margin:6px 0">${a}</div>`).join('')}
 ${todo.length?`<div style="margin-top:8px;color:#ffc857;font-weight:600">To do</div>${todo.map(a=>`<div style="margin:4px 0">${a}</div>`).join('')}`:''}
 ${done.length?`<div style="margin-top:8px;color:#3ecf8e;font-weight:600">Submitted</div>${done.map(a=>`<div style="margin:4px 0">${a}</div>`).join('')}`:''}
 <div style="margin-top:8px;color:#a5abff;font-weight:600">Your progress</div>${info.map(a=>`<div style="margin:3px 0;color:#c9cde6">${a}</div>`).join('')}
 ${location.pathname.indexOf('/challenge/')<0?`<a href="${base}challenge/index.html" style="display:inline-block;margin-top:10px;color:#a5abff">🏆 Open Weekly Challenges ▸</a>`:''}</div></div>`;
 const k='ce2vd_notif_closed';try{if(localStorage.getItem(k)==='1'&&!n){document.getElementById('ce2nb').style.display='none';document.getElementById('ce2nt').textContent='▸'}}catch(e){}
 document.getElementById('ce2nh').onclick=()=>{const b=document.getElementById('ce2nb'),c=b.style.display==='none';b.style.display=c?'':'none';document.getElementById('ce2nt').textContent=c?'▾':'▸';try{localStorage.setItem(k,c?'0':'1')}catch(e){}}}
window.ce2NotifRender=render;
async function auto(){if(typeof CH!=='undefined')return;let acc=null;try{acc=JSON.parse(localStorage.getItem('ce2vd_acct')||'null')}catch(e){}
 if(!acc||!window.CE2_API||!document.getElementById('ce2notif'))return;
 try{const r=await fetch(window.CE2_API+'?a=notif&name='+encodeURIComponent(acc.name)+'&pin='+encodeURIComponent(acc.pin));render(await r.json())}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',auto);else auto();
})();
