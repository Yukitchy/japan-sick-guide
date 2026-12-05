// PC表示（1024px以上）= 見比べボード mina-jsg-pc-01 案3「3列ペイン」をそのまま移植。PC幅ではスマホ用の .app と app.js は使わない
document.body.innerHTML="<aside class=\"col c1\"><span id=\"lg\"></span>\n  <label class=\"search\" id=\"sr\"><input id=\"q\" type=\"search\" placeholder=\"fever, throat, 熱…\" autocomplete=\"off\" aria-label=\"Search symptoms\"></label>\n  <div><p class=\"lab\">What hurts?</p><ul class=\"list\" id=\"l1\"></ul></div>\n  <div><p class=\"lab\">Guide</p><ul class=\"list\" id=\"l2\"></ul></div>\n  <div class=\"foot\"><button data-go=\"about\">About & disclaimer</button></div>\n</aside>\n<section class=\"col c2\" id=\"c2\"></section>\n<section class=\"col c3\" id=\"c3\"></section>\n<dialog class=\"pop\" id=\"pop\"><div id=\"pc\"></div></dialog>";
// 5案共通：本番 data.js / meds.js をそのまま読み、部品のHTMLだけ返す。並べ方は各案の index.html が決める
const H=window.HELP,M=window.MEDS,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const P='';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const med=id=>M[id]||{ja:id,en:id};
const sym=id=>H.symptoms.find(s=>s.id===id);
const ill=(k,w=34)=>`<img class="il" src="${P}img/${k}.webp" alt="" width="${w}" height="${w}">`;
const thumb=(id,w=64)=>{const d=med(id);return d.img?`<img class="th" src="${P}${esc(d.img)}" alt="" width="${w}" height="${w}" loading="lazy">`:'<span class="th"></span>'};
const CHEV='<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const SEARCH='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
const LOGO=`<img class="logo" src="${P}img/sgj-logo-6.png" alt="Sick Guide Japan" width="155" height="43">`;
const allMeds=()=>[...new Set(H.symptoms.flatMap(s=>s.meds.map(m=>m.id)))];
const whatOf=id=>H.symptoms.flatMap(s=>s.meds).find(m=>m.id===id)?.what;
const symsOf=id=>H.symptoms.filter(s=>s.meds.some(m=>m.id===id));
const hit=(s,q)=>{const t=q.trim().toLowerCase();return !!t&&[s.en,s.ja,s.id,...s.meds.flatMap(m=>[med(m.id).ja,med(m.id).en])].some(x=>String(x).toLowerCase().includes(t))};

const medRow=(m,what=true)=>{const d=med(m.id);return `<button class="med" data-med="${m.id}" aria-haspopup="dialog">${thumb(m.id)}
  <span><span class="med-en">${esc(d.en)}</span><span class="med-ja" lang="ja">${esc(d.ja)}</span>${what?`<span class="med-what">${esc(m.what)}</span>`:''}</span>${CHEV}</button>`};
const seeHTML=s=>`<p class="see"><b>See a doctor if</b>${esc(s.see)}</p>`;
const phrasesHTML=()=>H.phrases.map(p=>`<div class="ph"><div class="en">${esc(p.en)}</div><div class="jp" lang="ja">${esc(p.ja)}</div><div class="ro">${esc(p.ro)}</div></div>`).join('');
const TIERS=()=>[['wait','Wait and rest',H.wait],['clinic','See a doctor',H.clinic],['sos','Call 119',H.sos]];
const tiersHTML=()=>TIERS().map(([k,t,a])=>`<div class="tier t-${k}"><h3>${t}</h3><ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('');
const contactsHTML=()=>H.contacts.map(c=>`<a class="ct${c.sos?' red':''}" href="tel:${encodeURIComponent(c.tel)}"><span class="n">${esc(c.n)}</span><span class="e">${esc(c.en)}</span><span class="s">${esc(c.sub)}</span></a>`).join('');
const D1='Medicine names, ingredients and prices were checked against maker pages and Amazon.co.jp on the date shown in each card. Products and prices change. Items marked “not verified” could not be confirmed.';
const discHTML=()=>`<p class="disc">${esc(H.disclaimer)}</p><p class="disc">${D1}</p><p class="disc credit">Illustrations: <a href="https://www.irasutoya.com/" rel="noopener">いらすとや (irasutoya.com)</a> · Medicine photos: Amazon.co.jp product pages</p>`;

const fmtDate=d=>new Date(d+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const NV='<p class="nv">Not verified — ask the pharmacist.</p>';
// 薬の詳細（成分・値段・Amazon）。ポップアップでも、案3の右ペインでも同じ中身
function detailHTML(id,{close=true}={}){
  const d=med(id),what=whatOf(id),tags=[d.kubun_en,d.age,d.drowsy===true?'May cause drowsiness':null].filter(Boolean);
  return `<div class="pc stag"><div class="pc-hero">${d.img?`<img class="th" src="${P}${esc(d.img)}" alt="${esc(d.en)} package" width="104" height="104">`:'<span class="th"></span>'}
    <div><h2 tabindex="-1">${esc(d.en)}</h2><p class="med-ja" lang="ja">${esc(d.ja)}</p>${d.maker?`<p class="mk">${esc(d.maker)}</p>`:''}</div></div>
  <div>${what?`<p class="pc-what">${esc(what)}</p>`:''}${tags.length?`<ul class="tags">${tags.map(t=>`<li${/drows|under|not for/i.test(t)?' class="w"':''}>${esc(t)}</li>`).join('')}</ul>`:''}</div>
  <div><h3>Ingredients</h3>${d.ing&&d.ing.length?`<p class="basis">${esc(d.basis)}</p><table class="ing">${d.ing.map(i=>`<tr><td>${esc(i.en)}<small lang="ja">${esc(i.ja)}</small></td><td>${esc(i.amount??'')}</td></tr>`).join('')}</table>`:NV}</div>
  <div><h3>Price</h3>${d.price?`<p class="price"><b>¥${d.price.toLocaleString('en-US')}</b><span>${esc(d.pack||'')}</span></p><p class="disc">Amazon.co.jp, checked ${fmtDate(d.checked)}. Prices change and differ in stores.</p>`:'<p class="nv">Price not verified.</p>'}</div>
  <div class="links">${d.amazon?`<a class="l-amz" href="${esc(d.amazon)}" target="_blank" rel="noopener">View on Amazon.co.jp</a>`:''}${d.official?`<a class="l-mk" href="${esc(d.official)}" target="_blank" rel="noopener">${d.official.includes('pmda.go.jp')?'Official package insert (PMDA)':"Maker's product page"}</a>`:''}${close?'<button class="close" data-pclose>Close</button>':''}</div></div>`;
}
function pop(id){const p=$('#pop');$('#pc').innerHTML=detailHTML(id);p.showModal();p.scrollTop=0;p.querySelector('h2').focus()}
function closePop(){const p=$('#pop');if(!p?.open||p.classList.contains('out'))return;p.classList.add('out');
  setTimeout(()=>{p.classList.remove('out');p.close()},matchMedia('(prefers-reduced-motion:reduce)').matches?0:180)}
// 各案は window.onMed を差し替えると、薬クリックの行き先を変えられる（既定はポップアップ）
window.onMed=pop;
document.addEventListener('click',e=>{
  const m=e.target.closest('[data-med]');if(m)return window.onMed(m.dataset.med);
  if(e.target.closest('[data-pclose]'))return closePop();
  if(e.target.id==='pop')return closePop();
});
document.addEventListener('DOMContentLoaded',()=>{$('#pop')?.addEventListener('cancel',e=>{e.preventDefault();closePop()})});
$('#lg').innerHTML=LOGO;$('#sr').insertAdjacentHTML('afterbegin',SEARCH);
const G={phrases:['02','At the counter','Point at a phrase, or read it out.','pharmacist'],doctor:['03','Pharmacy or doctor?','Signs that medicine is not enough.','doctor'],map:['04','English-speaking doctors'],emergency:['05','Emergency','Free numbers. Call from any phone.','ambulance']};
let cur='fever',m=null,q='';
function left(){
  $('#l1').innerHTML=H.symptoms.map(s=>`<li><button class="it${q.trim()&&!hit(s,q)?' dim':''}" data-go="${s.id}" aria-current="${cur===s.id}">${ill(s.id,30)}${esc(s.en)}</button></li>`).join('');
  $('#l2').innerHTML=Object.entries(G).map(([k,[n,t]])=>`<li><button class="it${k==='emergency'?' red':''}" data-go="${k}" aria-current="${cur===k}"><span class="n">${n}</span>${t}</button></li>`).join('')}
function render(){left();const s=sym(cur);
  if(s){document.body.style.gridTemplateColumns='';$('#c2').hidden=false;
    $('#c2').innerHTML=`<div class="head"><div><h1>01 Find your medicine</h1><h2>${esc(s.en)}</h2></div>${ill(s.id,96)}</div>
    <ul class="meds">${s.meds.map(x=>`<li>${medRow(x).replace('<button','<button aria-current="'+(m===x.id)+'"')}</li>`).join('')}</ul>${seeHTML(s)}`;
    $('#c3').innerHTML=m?detailHTML(m,{close:false}):`<div class="empty"><img class="il" src="img/pharmacy.webp" alt="" width="160" height="146"><p>Click a medicine to see<br>ingredients, price and where to buy.</p></div>`;
  }else if(cur==='map'){document.body.style.gridTemplateColumns='272px 1fr';$('#c2').hidden=true;
    if(!$('#c3 .hm'))HMAP.mount($('#c3'));
  }else{document.body.style.gridTemplateColumns='272px 1fr';$('#c2').hidden=true;
    const [n,t,sub,img]=cur==='about'?['','About this guide','',null]:G[cur];
    const body={phrases:`<div>${phrasesHTML()}</div>${window.XLCARD}`,doctor:`<div class="tiers">${tiersHTML()}</div>`,emergency:`<div class="cts">${contactsHTML()}</div>`,about:discHTML()}[cur];
    $('#c3').innerHTML=`<div class="wide stag"><div style="display:flex;justify-content:space-between;align-items:end;border-bottom:1px solid var(--ink);margin-bottom:8px"><div><p class="lab"${cur==='emergency'?' style="color:var(--sos)"':''}>${n}</p><h2>${t}</h2><p class="sub">${sub}</p></div>${img?ill(img,120):''}</div>${body}</div>`}
}
window.onMed=id=>{m=id;render();$('#c3').scrollTop=0};
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b)return;cur=b.dataset.go;m=sym(cur)?sym(cur).meds[0].id:null;render()});
$('#q').addEventListener('input',e=>{q=e.target.value;const h=H.symptoms.filter(s=>hit(s,q));if(h.length){cur=h[0].id;m=h[0].meds[0].id;render()}else left()});
m='tylenol';render();
