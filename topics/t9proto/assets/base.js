/* shared shell for prototypes 2–10 */
const $=id=>document.getElementById(id);
let SI=0,ST;
const ACT_NAME=a=>ST.acts[a].h.split('· ')[1];
const nameOf=sp=>ST.names[sp]||'';
function pickScreen(title,sub,vark,onStart){
  document.body.insertAdjacentHTML('afterbegin',`<div id="pick"><a class="back" href="index.html">← All prototypes</a><h1>${title}</h1><div class="sub">${sub}</div><div class="grid">${STORY.map((s,i)=>`<button class="sc" data-i="${i}"><div class="th"><img src="${sceneSrc(i,0)}" alt=""></div><div class="in"><b>${esc(s.title)}</b><span>${esc(s.src)}</span></div></button>`).join('')}</div><div class="vark">${['V','A','R','K'].map((k,i)=>`<div><b>${k}</b>${vark[i]}</div>`).join('')}</div></div>`);
  document.querySelectorAll('#pick .sc').forEach(b=>b.onclick=()=>go(+b.dataset.i));
  function go(i){SI=i;ST=STORY[i];applyTheme(THEME[i]);$('pick').style.display='none';VOICE.stop();onStart(i)}
  window.toMenu=()=>{VOICE.stop();SND.stop();$('pick').style.display='block';scrollTo(0,0)};
  if(Q.get('s'))go(+Q.get('s')-1);
}
/* one act as readable HTML: narration paragraphs + dialogue lines with portraits */
function actHTML(a,opt={}){const L=opt.lines||ST.acts[a].lines.slice(opt.from||0,opt.to==null?undefined:opt.to);let h='',buf=[];
  const flush=()=>{if(buf.length){h+=`<p class="nar">${buf.map(t=>gloss(t,ST.gl)).join(' ')}</p>`;buf=[]}};
  L.forEach(l=>{if(l[0]==='N')buf.push(l[1]);else{flush();const p=portOf(SI,l[0],l[2],a+1);h+=`<div class="say">${p?`<img src="${p}" alt="">`:''}<div><b style="color:${ST.col[l[0]]||'var(--acc)'}">${esc(nameOf(l[0]))}</b><br>${gloss(l[1],ST.gl)}</div></div>`}});flush();return h}
function wireGloss(root){root.querySelectorAll('.gw').forEach(g=>g.onclick=e=>{e.stopPropagation();glossPop(e,ST.gl)})}
function endCard(el,extra){el.innerHTML=`<div class="card"><h2>The end · ${esc(ST.title)}</h2>${extra||''}
<p><b>Think and write</b></p><p>1. ${esc(ST.ref[0])}</p><textarea id="r1"></textarea><p>2. ${esc(ST.ref[1])}</p><textarea id="r2"></textarea>
<div class="row"><button class="btn" id="sv">⬇ Save my writing</button><button class="btn" onclick="location.reload()">↺ Play again</button><button class="btn" onclick="toMenu()">☰ Other stories</button></div></div>`;
 $('sv').onclick=()=>{const t=`${ST.title}\n\n1. ${ST.ref[0]}\n${$('r1').value}\n\n2. ${ST.ref[1]}\n${$('r2').value}\n`;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/plain'}));a.download='my_reflection.txt';a.click()}}
/* MCQ options: similar length, correct never the longest, shuffled */
function mcqOpts(correct,pool){pool=[...new Set(pool.filter(x=>x!==correct))];const L=correct.length;
  let d=pool.sort((x,y)=>Math.abs(x.length-L)-Math.abs(y.length-L)).slice(0,3);
  if(d.every(x=>x.length<L)){const longer=pool.filter(x=>x.length>L&&!d.includes(x)).sort((x,y)=>x.length-y.length)[0];if(longer){d.sort((x,y)=>x.length-y.length);d[0]=longer}}
  const o=[correct,...d];for(let i=o.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}return o}
const glDef=w=>ST.gl[w].split(' · ')[0];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* play all voiced lines of an act in order; cb(i) on each line */
function playAct(a,onLine,onEnd){let i=0;const L=ST.acts[a].lines;const nx=()=>{if(i>=L.length){onEnd&&onEnd();return}onLine&&onLine(i);const u=clip(SI+1,a+1,i+1);i++;VOICE.on=true;VOICE.play(u,nx)};nx();return{stop(){i=1e9;VOICE.stop()}}}

const xLines=xs=>(xs||[]).map(t=>['N',t]);
function toast(t){let d=document.getElementById('toast');if(!d){d=document.createElement('div');d.id='toast';document.body.appendChild(d)}d.innerHTML=t;d.className='on';clearTimeout(d._t);d._t=setTimeout(()=>d.className='',2600)}
const shakeEl=el=>{el.classList.remove('shk');void el.offsetWidth;el.classList.add('shk')};
