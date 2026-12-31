/* CE2 notification bell (top-right). Load after config.js: <script src="notif.js" defer></script> */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const base=(document.currentScript&&document.currentScript.src||'').replace(/notif\.js.*$/,'');
const ML={I:'individual',P:'pair',G:'group'},KEY='ce2vd_nfcache',SEEN='ce2vd_nfseen';
const fmt=t=>new Date(t).toLocaleString('en-GB',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'});
const left=t=>{const h=(t-Date.now())/36e5;return h<48?Math.ceil(h)+' h left':Math.ceil(h/24)+' days left'};
let acc=null;try{acc=JSON.parse(localStorage.getItem('ce2vd_acct')||'null')}catch(e){}
if(!acc||!acc.name)return;
const css=`#ce2bell{position:fixed;top:10px;right:12px;z-index:900;width:44px;height:44px;border-radius:50%;background:#1d2642;border:1px solid #3a4680;color:#fff;font-size:20px;cursor:pointer;box-shadow:0 4px 14px #0007}
#ce2bell i{position:absolute;top:-4px;right:-4px;background:#ff6b7a;color:#fff;border-radius:999px;font:700 11px system-ui;padding:2px 6px;font-style:normal}
#ce2panel{position:fixed;top:62px;right:12px;z-index:900;width:min(380px,calc(100vw - 24px));max-height:75vh;overflow:auto;background:#161d33;border:1px solid #3a4680;border-radius:16px;padding:14px 16px;color:#e7e9f5;font:14px/1.5 system-ui,sans-serif;box-shadow:0 10px 30px #000a;display:none}
#ce2panel h4{margin:10px 0 4px;font-size:13px}body h1:first-of-type{padding-right:50px}#ce2panel .it{margin:5px 0}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const bell=document.createElement('button');bell.id='ce2bell';bell.title='Notifications';bell.innerHTML='🔔';
const panel=document.createElement('div');panel.id='ce2panel';
document.body.appendChild(bell);document.body.appendChild(panel);
bell.onclick=e=>{e.stopPropagation();const o=panel.style.display==='block';panel.style.display=o?'none':'block';if(!o){localStorage.setItem(SEEN,String(Date.now()));badge(0)}};
document.addEventListener('click',e=>{if(!panel.contains(e.target)&&e.target!==bell)panel.style.display='none'});
function badge(n){const b=bell.querySelector('i');if(b)b.remove();if(n){const i=document.createElement('i');i.textContent=n;bell.appendChild(i)}}
function render(N){if(!N||N.err)return;const me=acc.name.toLowerCase(),now=Date.now(),wk=14*864e5,seen=+(localStorage.getItem(SEEN)||0);
 const alerts=[],todo=[],done=[],info=[];let fresh=0;const A=(t,txt)=>{alerts.push(txt);if(t>seen)fresh++};
 N.teams.forEach(t=>{
  if(t.by.toLowerCase()!==me&&now-t.at<wk){const o=t.members.filter(m=>m.toLowerCase()!==me&&m!==t.by);A(t.at,`📣 <b>${esc(t.by)}</b> added you to a Week ${t.w} ${ML[t.mode]} challenge${o.length?' with '+esc(o.join(', ')):''}.`)}
  if(t.extra){const mine=t.extra.toLowerCase()===me,lt=(t.log||[]).filter(l=>/extra/.test(l[1])).map(l=>l[0]).pop()||t.at;
   A(lt,t.xs==='pending'?`⏳ Week ${t.w}: ${mine?'your request to join':'adding <b>'+esc(t.extra)+'</b>'} is waiting for lecturer approval.`:t.xs==='approved'?`✅ Week ${t.w}: ${mine?'you were':'<b>'+esc(t.extra)+'</b> was'} approved as the 6th member.`:`❌ Week ${t.w}: ${mine?'you were':'<b>'+esc(t.extra)+'</b> was'} not approved as the 6th member.`)}
  (t.log||[]).forEach(l=>{if(/left/.test(l[1])&&now-l[0]<wk&&!l[1].toLowerCase().startsWith(me))A(l[0],`👋 Week ${t.w}: ${esc(l[1].replace(' ("not me")',''))} your team.`)});
  if(t.sub&&(t.sub.score!==''&&t.sub.score!=null||t.sub.fb))alerts.push(`🏅 Week ${t.w} challenge has feedback from your lecturer.`)});
 const curW=Math.floor((now-N.start)/(7*864e5))+1;
 Object.keys(N.dl).map(Number).sort((a,b)=>a-b).forEach(w=>{const dl=N.dl[w],t=N.teams.find(x=>x.w===w);if(w>curW)return;
  if(t&&t.sub){done.push(`✅ Week ${w} challenge submitted (v${t.sub.ver})`);return}if(now>dl)return;
  todo.push(`🏆 Week ${w} challenge: ${!t?'not started':!t.ch?'team ready, choose a challenge':'not submitted yet'} · due ${fmt(dl)} <b>(${left(dl)})</b>`)});
 (N.kits||[]).forEach(k=>{if(k.pend)todo.push(`📘 ${k.w===10?'Topic 10':'Week '+k.w} kit: homework for meeting ${esc(k.pend)} started but not submitted`)});
 info.push(`📘 Kit homework submitted: <b>${(N.kits||[]).reduce((a,k)=>a+(k.hw?k.hw.split(' · ').length:0),0)}</b>`);
 info.push(`👤 Individual challenge slots left: <b>${Math.max(0,4-N.indiv)}/4</b>`);
 (N.repeats||[]).filter(r=>r.n>=2).forEach(r=>info.push(`🔁 ${esc(r.members.join(' + '))}: ${r.n}/3 times together`));
 info.push(`📖 Vocab drill: <b>${N.vocab}</b>/40 days`,`📚 Readings: <b>${N.readings}</b>/30`,`🧱 Basics topics: <b>${N.basics}</b>/18`,`📝 Quizzes done: <b>${(N.quizzes||[]).length?esc(N.quizzes.map(q=>q.replace(/^Q0?/,'')).join(', ')):'none yet'}</b>`);
 const sec=(t,c,a)=>a.length?`<h4 style="color:${c}">${t}</h4>${a.map(x=>`<div class="it">${x}</div>`).join('')}`:'';
 panel.innerHTML=`<b style="font-size:16px">🔔 Notifications</b>${!alerts.length&&!todo.length?'<div class="it" style="color:#9aa3c7">Nothing new.</div>':''}${sec('','#e7e9f5',alerts)}${sec('To do','#ffc857',todo)}${sec('Submitted','#3ecf8e',done)}${sec('Your progress','#a5abff',info)}<a href="${base}challenge/index.html" style="display:inline-block;margin-top:10px;color:#a5abff">🏆 Open Weekly Challenges ▸</a>`;
 badge(fresh+todo.filter(x=>/h left/.test(x)).length)}
try{render(JSON.parse(localStorage.getItem(KEY)||'null'))}catch(e){}
async function load(){if(!window.CE2_API)return;try{const r=await fetch(window.CE2_API+'?a=notif&name='+encodeURIComponent(acc.name)+'&pin='+encodeURIComponent(acc.pin));const N=await r.json();if(!N.err){localStorage.setItem(KEY,JSON.stringify(N));render(N)}}catch(e){}}
const go=()=>setTimeout(load,300);if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
