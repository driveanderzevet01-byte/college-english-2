/* shared helpers for Topic 9 prototypes */
const Q=new URLSearchParams(location.search);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function applyTheme(t){const r=document.documentElement.style;r.setProperty('--bg',t.bg);r.setProperty('--fg',t.fg);r.setProperty('--acc',t.acc);r.setProperty('--acc2',t.acc2);r.setProperty('--panel',t.panel);r.setProperty('--hfont',t.font)}
// --- particles
function Particles(cv,type){const c=cv.getContext('2d');let P=[],W,H,run=1;
 function rs(){W=cv.width=cv.clientWidth*devicePixelRatio;H=cv.height=cv.clientHeight*devicePixelRatio}rs();addEventListener('resize',rs);
 const n=type==='rain'?220:type==='snow'?140:160;
 for(let i=0;i<n;i++)P.push({x:Math.random(),y:Math.random(),v:.5+Math.random(),s:Math.random()});
 function f(){if(!run)return;c.clearRect(0,0,W,H);for(const p of P){
  if(type==='rain'){p.y+=.018*p.v;p.x-=.002*p.v;c.strokeStyle='rgba(170,230,255,'+(.25+p.s*.35)+')';c.lineWidth=1.2*devicePixelRatio;c.beginPath();c.moveTo(p.x*W,p.y*H);c.lineTo(p.x*W-4,p.y*H+18*devicePixelRatio);c.stroke()}
  else if(type==='snow'){p.y+=.0016*p.v;p.x+=Math.sin((p.y+p.s)*12)*.0006;c.fillStyle='rgba(255,255,255,'+(.4+p.s*.5)+')';c.beginPath();c.arc(p.x*W,p.y*H,(1+p.s*2.5)*devicePixelRatio,0,7);c.fill()}
  else{p.y+=.01*p.v;c.strokeStyle='rgba(225,235,240,'+(.15+p.s*.3)+')';c.lineWidth=devicePixelRatio;c.beginPath();c.moveTo(p.x*W,p.y*H);c.lineTo(p.x*W,p.y*H+10*devicePixelRatio);c.stroke();if(Math.random()<.002){c.fillStyle='rgba(255,207,110,.5)';c.fillRect(p.x*W,p.y*H,3,3)}}
  if(p.y>1.05){p.y=-.05;p.x=Math.random()}}requestAnimationFrame(f)}f();
 return{stop(){run=0}}}
// --- ambient + sfx (Web Audio, no files)
const SND=(()=>{let ac,g,on=false,nodes=[];
 function noise(){const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=ac.createBufferSource();s.buffer=b;s.loop=true;return s}
 function start(kind){if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();g=ac.createGain();g.gain.value=.0;g.connect(ac.destination)}
  stopAmb();const n=noise(),f=ac.createBiquadFilter();
  if(kind==='rain'){f.type='highpass';f.frequency.value=900}else if(kind==='wind'){f.type='bandpass';f.frequency.value=400;f.Q.value=.6;const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=.13;lg.gain.value=250;l.connect(lg);lg.connect(f.frequency);l.start();nodes.push(l)}else{f.type='lowpass';f.frequency.value=500}
  n.connect(f);f.connect(g);n.start();nodes.push(n);
  if(kind==='fire'){const t=setInterval(()=>{if(!on)return;const o=ac.createBufferSource(),b=ac.createBuffer(1,800,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<800;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/80);o.buffer=b;const gg=ac.createGain();gg.gain.value=.5*Math.random();o.connect(gg);gg.connect(g);o.start()},140);nodes.push({stop(){clearInterval(t)}})}
  g.gain.setTargetAtTime(kind==='fire'?.12:.09,ac.currentTime,.8);on=true}
 function stopAmb(){nodes.forEach(n=>{try{n.stop()}catch(e){}});nodes=[];on=false}
 function sfx(type){if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),gg=ac.createGain();o.connect(gg);gg.connect(ac.destination);const t=ac.currentTime;
  if(type==='clang'){o.type='square';o.frequency.setValueAtTime(320,t);o.frequency.exponentialRampToValueAtTime(90,t+.4);gg.gain.setValueAtTime(.25,t);gg.gain.exponentialRampToValueAtTime(.001,t+.6)}
  else if(type==='beep'){o.type='sine';o.frequency.setValueAtTime(660,t);o.frequency.setValueAtTime(990,t+.12);gg.gain.setValueAtTime(.2,t);gg.gain.exponentialRampToValueAtTime(.001,t+.5)}
  else if(type==='spark'){o.type='triangle';o.frequency.setValueAtTime(1200,t);o.frequency.exponentialRampToValueAtTime(200,t+.5);gg.gain.setValueAtTime(.18,t);gg.gain.exponentialRampToValueAtTime(.001,t+.5)}
  else{o.type='sine';o.frequency.setValueAtTime(520,t);gg.gain.setValueAtTime(.08,t);gg.gain.exponentialRampToValueAtTime(.001,t+.12)}
  o.start(t);o.stop(t+.7)}
 return{start,stop:stopAmb,sfx,get on(){return on}}})();
// --- voice clips
const VOICE=(()=>{const a=new Audio();let enabled=true;return{play(src,end){a.onended=null;if(!enabled||!src){end&&setTimeout(end,10);return}a.src=src;a.onended=end||null;a.play().catch(()=>{})},stop(){a.pause()},set on(v){enabled=v;if(!v)a.pause()},get on(){return enabled},el:a}})();
const clip=(s,a,l)=>`assets/audio/s${s}a${a}l${l}.mp3`;
// --- glossary marking
function gloss(text,gl){let h=esc(text);Object.keys(gl).sort((a,b)=>b.length-a.length).forEach(w=>{h=h.replace(new RegExp('\\b('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')\\b','i'),`<span class="gw" data-w="${w}">$1</span>`)});return h}
function glossPop(e,gl){const t=e.target.closest('.gw');if(!t)return;e.stopPropagation();const[m,id]=gl[t.dataset.w].split(' · ');let p=document.getElementById('gpop');if(!p){p=document.createElement('div');p.id='gpop';document.body.appendChild(p)}
 p.innerHTML=`<b>${esc(t.dataset.w)}</b><br>${esc(m)}<br><i>${esc(id||'')}</i>`;const r=t.getBoundingClientRect();p.style.left=Math.min(innerWidth-260,Math.max(8,r.left))+'px';p.style.top=(r.top-90)+'px';p.style.display='block';SND.sfx('tick');setTimeout(()=>document.addEventListener('click',()=>p.style.display='none',{once:true}),0)}
// --- hold mechanic: resolves when held for ms
function holdGame(host,label,ms,done){host.innerHTML=`<div class="hold"><div class="holdlab">${esc(label)}</div><button class="holdbtn">Press &amp; hold</button><div class="bar"><i></i></div></div>`;const b=host.querySelector('.holdbtn'),i=host.querySelector('.bar i');let t0=0,raf,p=0;
 const go=e=>{e.preventDefault();t0=performance.now()-p*ms;const f=()=>{p=Math.min(1,(performance.now()-t0)/ms);i.style.width=p*100+'%';if(p>=1){host.innerHTML='';done();return}raf=requestAnimationFrame(f)};f()};
 const up=()=>{cancelAnimationFrame(raf);const f=()=>{if(p<=0||!host.contains(b))return;p=Math.max(0,p-.02);i.style.width=p*100+'%';requestAnimationFrame(f)};f()};
 b.addEventListener('pointerdown',go);b.addEventListener('pointerup',up);b.addEventListener('pointerleave',up);b.addEventListener('keydown',e=>{if(e.key===' '&&!e.repeat)go(e)});b.addEventListener('keyup',up)}
const VARK=(v,a,r,k)=>`<div class="vark"><div><b>V</b>${v}</div><div><b>A</b>${a}</div><div><b>R</b>${r}</div><div><b>K</b>${k}</div></div>`;
