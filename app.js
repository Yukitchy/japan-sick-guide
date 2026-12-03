// 検索→症状→薬（タップで詳細ポップアップ）→見せる画面→SOS
const H=window.HELP,M=window.MEDS,$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pic=k=>`<img class="il" src="img/${k}.webp" alt="" width="34" height="34">`;
const CHEV='<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const sel=new Set();let q='';
const med=id=>M[id]||{ja:id,en:id};
const hit=s=>{const t=q.trim().toLowerCase();return t&&[s.en,s.ja,s.id,...s.meds.flatMap(m=>[med(m.id).ja,med(m.id).en])].some(x=>String(x).toLowerCase().includes(t))};

const row=(m,what)=>{const d=med(m.id);return `<button class="med" data-med="${m.id}" aria-haspopup="dialog">
  ${d.img?`<img class="th" src="${esc(d.img)}" alt="" width="64" height="64" loading="lazy">`:'<span class="th"></span>'}
  <span><span class="med-ja">${esc(d.ja)}</span><span class="med-en">${esc(d.en)}</span>${what?`<span class="med-what">${esc(m.what)}</span>`:''}</span>${CHEV}</button>`};

function chips(){$('#chips').innerHTML=H.symptoms.map(s=>{const on=sel.has(s.id),dim=q.trim()&&!hit(s)&&!on;
  return `<li><button class="chip${dim?' dim':''}" data-chip="${s.id}" aria-pressed="${on}">${pic(s.id)}${esc(s.en)} <span class="ja">${esc(s.ja)}</span></button></li>`}).join('')}
function results(){
  const list=H.symptoms.filter(s=>sel.has(s.id)||hit(s));
  $('#res').innerHTML=list.length?list.map(s=>`<article class="sym" id="s-${s.id}">
    <div class="sym-h"><h2>${esc(s.en)}<span class="ja">${esc(s.ja)}</span></h2><button class="sel" data-sel="${s.id}">${sel.has(s.id)?'Selected':'Add to list'}</button></div>
    <ul class="meds">${s.meds.map(m=>`<li>${row(m,true)}</li>`).join('')}</ul>
    <p class="see"><b>See a doctor if</b>${esc(s.see)}</p></article>`).join('')+`<p class="disc res-disc">${esc(H.disclaimer)}</p>`
  :`<p class="hint">${q.trim()?'No match. Try “fever”, “throat” or 熱.':'Nothing selected yet. Tap a symptom above.'}</p>`;
}
function bar(){const b=$('#go');b.textContent=`Show to pharmacist (${sel.size})`;b.setAttribute('aria-disabled',sel.size?'false':'true')}
function render(){chips();results();bar()}
function toggle(id){sel.has(id)?sel.delete(id):sel.add(id);render()}

function card(){
  const ss=H.symptoms.filter(s=>sel.has(s.id)),seen=new Set(),ms=[];
  ss.forEach(s=>s.meds.forEach(m=>{if(!seen.has(m.id)){seen.add(m.id);ms.push(m)}}));
  $('#sc').innerHTML=`<div class="show-top"><p class="lab">Show this to the pharmacist</p><button class="close" id="x">Close</button></div>
  ${ss.map(s=>`<p class="say" lang="ja">${esc(s.say.ja)}</p><p class="say-ro">${esc(s.say.ro)}</p>`).join('')}
  <p class="ask" lang="ja">${esc(H.ask.ja)}</p><p class="say-ro">${esc(H.ask.ro)}</p>
  <p class="lab" style="margin-top:24px;color:var(--sub)">I was thinking of</p>
  <ul class="mlist">${ms.map(m=>`<li>${row(m,false)}</li>`).join('')}</ul>
  <p class="tap-hint">Tap a medicine for ingredients and price.</p>
  <p class="disc" style="margin-top:18px">${esc(H.disclaimer)}</p>`;
  $('#show').classList.add('open');$('#show').scrollTop=0;document.body.style.overflow='hidden';
}
function closeCard(){$('#show').classList.remove('open');document.body.style.overflow=''}

const NV='<p class="nv">Not verified — ask the pharmacist.</p>';
const fmtDate=d=>new Date(d+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
function pop(id){
  const d=med(id),p=$('#pop'),what=H.symptoms.flatMap(s=>s.meds).find(m=>m.id===id)?.what;
  const tags=[d.kubun_en,d.age,d.drowsy===true?'May cause drowsiness':null].filter(Boolean);
  $('#pc').innerHTML=`<div class="pc stag"><div class="grab"></div>
  <div class="pc-hero">${d.img?`<img class="th" src="${esc(d.img)}" alt="${esc(d.en)} package" width="104" height="104">`:'<span class="th"></span>'}
    <div><h2 tabindex="-1" autofocus>${esc(d.en)}</h2><p class="med-ja" lang="ja">${esc(d.ja)}</p>${d.maker?`<p class="mk">${esc(d.maker)}</p>`:''}</div></div>
  <div>${what?`<p class="pc-what">${esc(what)}</p>`:''}${tags.length?`<ul class="tags">${tags.map((t,i)=>`<li${/drows|under|not for/i.test(t)?' class="w"':''}>${esc(t)}</li>`).join('')}</ul>`:''}</div>
  <div><h3>Ingredients</h3>${d.ing&&d.ing.length?`<p class="basis">${esc(d.basis)}</p><table class="ing">${d.ing.map(i=>`<tr><td>${esc(i.en)}<small lang="ja">${esc(i.ja)}</small></td><td>${esc(i.amount??'')}</td></tr>`).join('')}</table>`:NV}</div>
  <div><h3>Price</h3>${d.price?`<p class="price"><b>¥${d.price.toLocaleString('en-US')}</b><span>${esc(d.pack||'')}</span></p><p class="disc" style="margin:2px 0 0">Amazon.co.jp, checked ${fmtDate(d.checked)}. Prices change and differ in stores.</p>`:'<p class="nv">Price not verified.</p>'}</div>
  <div class="links">${d.amazon?`<a class="l-amz" href="${esc(d.amazon)}" target="_blank" rel="noopener">View on Amazon.co.jp</a>`:''}${d.official?`<a class="l-mk" href="${esc(d.official)}" target="_blank" rel="noopener">${d.official.includes('pmda.go.jp')?'Official package insert (PMDA)':"Maker's product page"}</a>`:''}<button class="close" data-pclose style="margin:0 auto">Close</button></div>
  <p class="disc">${esc(H.disclaimer)}</p></div>`;
  p.showModal();p.scrollTop=0;
}
function closePop(){const p=$('#pop');if(!p.open||p.classList.contains('out'))return;p.classList.add('out');
  setTimeout(()=>{p.classList.remove('out');p.close()},matchMedia('(prefers-reduced-motion:reduce)').matches?0:190)}

document.addEventListener('click',e=>{
  const m=e.target.closest('[data-med]');if(m)return pop(m.dataset.med);
  if(e.target.closest('[data-pclose]'))return closePop();
  if(e.target===$('#pop'))return closePop(); // 背景タップ
  const c=e.target.closest('[data-chip]');if(c)return toggle(c.dataset.chip);
  const s=e.target.closest('[data-sel]');if(s)return toggle(s.dataset.sel);
  if(e.target.closest('#go')){if(sel.size)card();return}
  if(e.target.closest('#x'))return closeCard();
  if(e.target.closest('[data-sos]')){closeCard();$('#emergency').scrollIntoView({behavior:'smooth',block:'start'})}
});
$('#pop').addEventListener('cancel',e=>{e.preventDefault();closePop()});
$('#q').addEventListener('input',e=>{q=e.target.value;chips();results()});
$('#ph').innerHTML=H.phrases.map(p=>`<div class="ph"><div class="en">${esc(p.en)}</div><div class="jp" lang="ja">${esc(p.ja)}</div><div class="ro">${esc(p.ro)}</div></div>`).join('');
$('#tiers').innerHTML=[['wait','Wait and rest',H.wait],['clinic','See a doctor',H.clinic],['sos','Call 119',H.sos]].map(([k,t,a])=>`<div class="tier t-${k}"><h3>${t}</h3><ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('');
$('#ct').innerHTML=H.contacts.map(c=>`<a class="ct${c.sos?' red':''}" href="tel:${encodeURIComponent(c.tel)}"><span class="n">${esc(c.n)}</span><span class="e">${esc(c.en)}</span><span class="s">${esc(c.sub)}</span></a>`).join('');
$('#d0').textContent=H.disclaimer;
$('#d1').textContent='Medicine names, ingredients and prices were checked against maker pages and Amazon.co.jp on the date shown in each card. Products and prices change. Items marked “not verified” could not be confirmed.';
render();
