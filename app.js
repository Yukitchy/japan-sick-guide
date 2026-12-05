// スマホ表示（1023px以下）= 見比べボード mina-jsg-tabbar-01 案3「症状を押して進む」をそのまま移植（2026-12-04 決定）
window.V={"tabs": [{"id": "med", "label": "Symptoms", "icon": "med", "blocks": ["symTiles"], "title": "What hurts?", "cls": ""}, {"id": "ph", "label": "Counter", "icon": "talk", "blocks": ["phrases", "xl"], "title": "At the counter", "cls": ""}, {"id": "doc", "label": "Doctor?", "icon": "doc", "blocks": ["tiers"], "title": "Pharmacy or doctor?", "cls": ""}, {"id": "map", "label": "Map", "icon": "pin", "blocks": ["hmap"], "title": "Doctor map", "cls": ""}, {"id": "sos", "label": "119", "icon": "sos", "blocks": ["contacts", "gap", "disc"], "title": "Emergency", "cls": "red"}]};
// 5案共通エンジン。各案の index.html は window.V（タブ構成と症状の見せ方）だけを持つ
const H=window.HELP,M=window.MEDS,V=window.V,$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const med=id=>M[id]||{ja:id,en:id};
const pic=(k,w=34)=>`<img class="il" src="img/${k}.webp" alt="" width="${w}" height="${w}">`;
const CHEV='<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const IC={ // 線幅1.75・角丸で統一
  med:'<rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="M9.5 9.5l5 5"/>',
  talk:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  doc:'<path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/><path d="M12 10v5M9.5 12.5h5"/>',
  sos:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>',
  pin:'<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
  shelf:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  back:'<path d="M15 5l-7 7 7 7"/>'};
const svg=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;

let tab=V.tabs[0].id,sym=null,push=false,shelfSym='all';
const S=()=>H.symptoms.find(s=>s.id===sym);
const row=(m,what=true)=>{const d=med(m.id);return `<button class="med" data-med="${m.id}" aria-haspopup="dialog">
  ${d.img?`<img class="th" src="${esc(d.img)}" alt="" width="64" height="64" loading="lazy">`:'<span class="th"></span>'}
  <span><span class="med-ja">${esc(d.ja)}</span><span class="med-en">${esc(d.en)}</span>${what?`<span class="med-what">${esc(m.what)}</span>`:''}</span>${CHEV}</button>`};
const medsOf=s=>`<ul class="meds">${s.meds.map(m=>`<li>${row(m)}</li>`).join('')}</ul><p class="see"><b>See a doctor if</b>${esc(s.see)}</p>`;

const B={
  // 症状4×2の絵タイル＋下に選んだ症状の薬
  symGrid:()=>`<ul class="sg">${H.symptoms.map(s=>`<li><button data-sym="${s.id}" aria-pressed="${s.id===sym}">${pic(s.id,40)}<span class="en">${esc(s.en)}</span></button></li>`).join('')}</ul>
    <div class="out">${S()?medsOf(S()):'<p class="hint">Tap a symptom to see medicines.</p>'}</div>`,
  // 症状を横スクロール1行＋薬
  symChips:()=>`<ul class="chips row">${H.symptoms.map(s=>`<li><button class="chip" data-sym="${s.id}" aria-pressed="${s.id===sym}">${pic(s.id)}${esc(s.en)} <span class="ja">${esc(s.ja)}</span></button></li>`).join('')}</ul>
    <div class="out">${S()?`<h2 class="lab">${esc(S().en)} <span class="ja">${esc(S().ja)}</span></h2>${medsOf(S())}`:'<p class="hint">Swipe and tap a symptom.</p>'}</div>`,
  // 症状の大タイル2×4。タップで薬の画面へ進む（戻るあり）
  symTiles:()=>push&&S()?`<button class="back" data-back>${svg('back')}All symptoms</button>
      <div class="ph-h">${pic(S().id,56)}<div><h2>${esc(S().en)}</h2></div></div>${medsOf(S())}`
    :`<ul class="st">${H.symptoms.map(s=>`<li><button data-sym="${s.id}" data-push>${pic(s.id,64)}<span class="en">${esc(s.en)}</span></button></li>`).join('')}</ul>`,
  // 8行の開閉リスト。開くのは1つだけ
  symAcc:()=>`<ul class="acc">${H.symptoms.map(s=>{const o=s.id===sym;return `<li class="${o?'o':''}"><button data-sym="${s.id}" aria-expanded="${o}">${pic(s.id)}<span class="en">${esc(s.en)}</span><span class="n">${s.meds.length}</span>${CHEV}</button>${o?`<div class="in"><ul class="mrow">${s.meds.map(m=>{const d=med(m.id);return `<li><button data-med="${m.id}">${d.img?`<img src="${esc(d.img)}" alt="" width="64" height="64">`:''}<span class="ja">${esc(d.ja)}</span></button></li>`}).join('')}</ul><p class="see"><b>See a doctor if</b>${esc(s.see)}</p></div>`:''}</li>`}).join('')}</ul>`,
  // 18品の棚。症状で絞り込む
  shelf:()=>{const ids=shelfSym==='all'?[...new Set(H.symptoms.flatMap(s=>s.meds.map(m=>m.id)))]:H.symptoms.find(s=>s.id===shelfSym).meds.map(m=>m.id);
    const s=H.symptoms.find(x=>x.id===shelfSym);
    return `<ul class="chips row"><li><button class="chip" data-shelf="all" aria-pressed="${shelfSym==='all'}">All <span class="ja">すべて</span></button></li>${H.symptoms.map(x=>`<li><button class="chip" data-shelf="${x.id}" aria-pressed="${x.id===shelfSym}">${pic(x.id)}${esc(x.en)}</button></li>`).join('')}</ul>
    <ul class="shelf ${shelfSym==='all'?'all':'few'}">${ids.map(id=>{const d=med(id);return `<li><button data-med="${id}">${d.img?`<img src="${esc(d.img)}" alt="" width="96" height="96" loading="lazy">`:''}<span class="ja">${esc(d.ja)}</span></button></li>`}).join('')}</ul>
    ${s?`<p class="see"><b>See a doctor if</b>${esc(s.see)}</p>`:''}`},
  phrases:()=>`<div class="phs">${H.phrases.map(p=>`<div class="ph"><div class="en">${esc(p.en)}</div><div class="jp" lang="ja">${esc(p.ja)}</div><div class="ro">${esc(p.ro)}</div></div>`).join('')}</div>`,
  tiers:()=>[['wait','Wait and rest',H.wait],['clinic','See a doctor',H.clinic],['sos','Call 119',H.sos]].map(([k,t,a])=>`<div class="tier t-${k}"><h3>${t}</h3><ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join(''),
  contacts:()=>`<div class="cts">${H.contacts.map(c=>`<a class="ct${c.sos?' red':''}" href="tel:${encodeURIComponent(c.tel)}"><span class="n">${esc(c.n)}</span><span class="e">${esc(c.en)}</span><span class="s">${esc(c.sub)}</span></a>`).join('')}</div>`,
  disc:()=>`<p class="disc">${esc(H.disclaimer)}</p><p class="disc">Medicine names, ingredients and prices were checked against maker pages and Amazon.co.jp on the date shown in each card. Products and prices change. Items marked “not verified” could not be confirmed.</p>
    <p class="credit">Illustrations: <a href="https://www.irasutoya.com/" rel="noopener">いらすとや (irasutoya.com)</a> · Medicine photos: Amazon.co.jp product pages</p>`,
  about:()=>`<p class="disc big">${esc(H.disclaimer)}</p><p class="disc">Medicine names, ingredients and prices were checked against maker pages and Amazon.co.jp on the date shown in each card. Products and prices change. Items marked “not verified” could not be confirmed.</p>
    <p class="credit">Illustrations: <a href="https://www.irasutoya.com/" rel="noopener">いらすとや (irasutoya.com)</a> · Medicine photos: Amazon.co.jp product pages</p>`,
  xl:()=>window.XLCARD,
  hmap:()=>'<div id="hm"></div>',
  gap:()=>'<div class="gap"></div>',
  lab:t=>`<h2 class="lab sec">${esc(t)}</h2>`};

function render(){
  const t=V.tabs.find(x=>x.id===tab);
  $('#top').innerHTML=`<img class="brand" src="img/sgj-mark-t.png" alt="" width="54" height="54"><div class="bname">Sick Guide Japan<small>FEELING SICK IN JAPAN?</small></div><span class="tpill">${esc(t.title||t.label)}</span><button class="help" data-about aria-label="About this site">?</button>`;
  $('#main').innerHTML=t.blocks.map(b=>Array.isArray(b)?B[b[0]](b[1]):B[b]()).join('');
  $('#tb').innerHTML=V.tabs.map(x=>`<button data-tab="${x.id}" class="${x.cls||''}" aria-current="${x.id===tab?'page':'false'}">${svg(x.icon)}<span>${esc(x.label)}</span></button>`).join('');
  document.body.dataset.tab=tab;
  if(tab==='map')HMAP.mount($('#hm'));
}
function go(t,s=null,p=false){tab=t;sym=s;push=p;render();$('#main').scrollTop=0}
window.go=go;window.setShelf=k=>{shelfSym=k;render()};

const fmtDate=d=>new Date(d+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const NV='<p class="nv">Not verified — ask the pharmacist.</p>';
function pop(id){
  const d=med(id),what=H.symptoms.flatMap(s=>s.meds).find(m=>m.id===id)?.what;
  const tags=[d.kubun_en,d.age,d.drowsy===true?'May cause drowsiness':null].filter(Boolean);
  $('#pc').innerHTML=`<div class="pc stag"><div class="grab"></div>
  <div class="pc-hero">${d.img?`<img class="th" src="${esc(d.img)}" alt="${esc(d.en)} package" width="104" height="104">`:'<span class="th"></span>'}
    <div><h2 tabindex="-1" autofocus>${esc(d.en)}</h2><p class="med-ja" lang="ja">${esc(d.ja)}</p>${d.maker?`<p class="mk">${esc(d.maker)}</p>`:''}</div></div>
  <div>${what?`<p class="pc-what">${esc(what)}</p>`:''}${tags.length?`<ul class="tags">${tags.map(t=>`<li${/drows|under|not for/i.test(t)?' class="w"':''}>${esc(t)}</li>`).join('')}</ul>`:''}</div>
  <div><h3>Ingredients</h3>${d.ing&&d.ing.length?`<p class="basis">${esc(d.basis)}</p><table class="ing">${d.ing.map(i=>`<tr><td>${esc(i.en)}<small lang="ja">${esc(i.ja)}</small></td><td>${esc(i.amount??'')}</td></tr>`).join('')}</table>`:NV}</div>
  <div><h3>Price</h3>${d.price?`<p class="price"><b>¥${d.price.toLocaleString('en-US')}</b><span>${esc(d.pack||'')}</span></p><p class="disc" style="margin:2px 0 0">Amazon.co.jp, checked ${fmtDate(d.checked)}. Prices change and differ in stores.</p>`:'<p class="nv">Price not verified.</p>'}</div>
  <div class="links">${d.amazon?`<a class="l-amz" href="${esc(d.amazon)}" target="_blank" rel="noopener">View on Amazon.co.jp</a>`:''}${d.official?`<a class="l-mk" href="${esc(d.official)}" target="_blank" rel="noopener">${d.official.includes('pmda.go.jp')?'Official package insert (PMDA)':"Maker's product page"}</a>`:''}<button class="close" data-pclose style="margin:0 auto">Close</button></div>
  <p class="disc">${esc(H.disclaimer)}</p></div>`;
  $('#pop').showModal();$('#pop').scrollTop=0;
}
function aboutPop(){
  $('#pc').innerHTML=`<div class="pc stag"><div class="grab"></div>
  <h2 tabindex="-1" autofocus>About Sick Guide Japan</h2>
  <p class="ab">Feeling sick in Japan? Pick what hurts, and this site shows you over-the-counter medicines you can buy at a Japanese pharmacy \u2014 with ingredients, prices, and the Japanese words to show the pharmacist.</p>
  <p class="ab">It also helps you tell when a pharmacy is not enough and a doctor is the better call. In an emergency, call <b>119</b>.</p>
  <p class="disc">${esc(H.disclaimer)}</p>
  <div class="links"><button class="close" data-pclose style="margin:0 auto">Close</button></div></div>`;
  $('#pop').showModal();$('#pop').scrollTop=0;
}
function sheet(){ // 案2の右上SOS：緊急連絡先だけのシート
  $('#pc').innerHTML=`<div class="pc stag"><div class="grab"></div><h2 class="lab sos-lab" tabindex="-1" autofocus>Emergency</h2>${B.contacts()}<button class="close" data-pclose style="display:block;margin:8px auto 0">Close</button></div>`;
  $('#pop').showModal();
}
window.pop=pop;window.sheet=sheet;
function closePop(){const p=$('#pop');if(!p.open||p.classList.contains('out'))return;p.classList.add('out');
  setTimeout(()=>{p.classList.remove('out');p.close()},matchMedia('(prefers-reduced-motion:reduce)').matches?0:190)}

document.addEventListener('click',e=>{
  const g=k=>e.target.closest(`[data-${k}]`);let x;
  if(x=g('med'))return pop(x.dataset.med);
  if(g('pclose')||e.target===$('#pop'))return closePop();
  if(g('sosheet'))return sheet();
  if(g('about'))return aboutPop();
  if(x=g('sym')){const id=x.dataset.sym;if(x.hasAttribute('data-push'))return go(tab,id,true);sym=sym===id?null:id;render();
    if(sym)requestAnimationFrame(()=>{const el=document.querySelector('#main .out, #main .acc .o');el&&el.scrollIntoView({block:'nearest',behavior:'smooth'})})}
  if(g('back'))return go(tab);
  if(x=g('shelf'))return setShelf(x.dataset.shelf);
  if(x=g('tab')){if(x.closest('#tb'))return go(x.dataset.tab)}
});
$('#pop').addEventListener('cancel',e=>{e.preventDefault();closePop()});
render();
