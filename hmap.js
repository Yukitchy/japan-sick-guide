// 英語対応の病院マップ = 見比べボード mina-sgj-hospital-map-01 案3「エリアのタブ＋地図の上を横に流すカード」(2026-12-05 決定)
// スマホ(app.js)・PC(pc.js)どちらも HMAP.mount(要素) を呼ぶだけ。Leaflet は初めて開いた時に読む
(()=>{
const H=window.HOSP,esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DEMO={lat:35.6984,lng:139.7731,label:'Akihabara Station',demo:true};
const ZONES=['Tokyo Station · Ginza','Ueno · Akihabara','Minato','Shinjuku','Shibuya'];
const LOC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>';
let me={...DEMO},map,pins={},meMk,root,zone='',LS=[],lock=false,t;
const $=s=>root.querySelector(s);
const km=h=>{const R=6371,r=x=>x*Math.PI/180,a=r(h.lat-me.lat),b=r(h.lng-me.lng);
  return 2*R*Math.asin(Math.sqrt(Math.sin(a/2)**2+Math.cos(r(me.lat))*Math.cos(r(h.lat))*Math.sin(b/2)**2))};
const dist=h=>{const d=km(h);return d<1?Math.round(d*100)*10+' m':d.toFixed(1)+' km'};
const walk=h=>{const m=Math.round(km(h)*1000/80*1.3);return m<=40?m+' min walk':Math.round(km(h)*4)+' min by taxi'}; // ponytail: 直線距離×1.3の目安。経路APIは要るなら
const sorted=(l=H)=>[...l].sort((a,b)=>km(a)-km(b));
const get=id=>H.find(h=>h.id===id);
const tags=h=>(h.er24?'<span class="hm-tag er">24h ER</span>':'')+(h.depts||[]).filter(d=>d!=='Emergency').slice(0,3).map(d=>`<span class="hm-tag">${esc(d)}</span>`).join('');
const card=h=>`<button class="hm-card" data-hid="${h.id}"><h3>${esc(h.name)}</h3><p class="d"><b>${dist(h)}</b><span>${walk(h)}</span></p><span class="meta">${esc(h.area)} · ${h.type==='hospital'?'Hospital':'Clinic'}</span><span class="hm-tags">${tags(h)}</span></button>`;
const detail=h=>{const tel=(h.phone||'').replace(/[^\d+]/g,'');return `<p class="lab">${h.type==='hospital'?'Hospital':'Clinic'} · ${esc(h.area)}</p><h2>${esc(h.name)}</h2>
  <p class="hm-sub">${dist(h)} · ${walk(h)}</p><div class="hm-tags">${tags(h)}</div>
  <div class="hm-row"><a class="hm-btn p" href="https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lng}" target="_blank" rel="noopener">Directions</a>${tel?`<a class="hm-btn" href="tel:${tel}">Call</a>`:''}</div>
  <dl>${h.hours?`<dt>Hours</dt><dd>${esc(h.hours)}</dd>`:''}<dt>Address</dt><dd>${esc(h.address)}</dd>${h.phone?`<dt>Phone</dt><dd>${esc(h.phone)}</dd>`:''}<dt>Language</dt><dd>${esc((h.languages||['English']).join(', '))}</dd>${h.note?`<dt>Note</dt><dd>${esc(h.note)}</dd>`:''}<dt class="w">Not confirmed</dt><dd class="w">${esc(h.check)}</dd></dl>
  <p class="hm-src">Call ahead to confirm English is available today. In an emergency, call 119. <a href="${esc(h.url)}" target="_blank" rel="noopener">Official site</a> · <a href="${esc(h.source)}" target="_blank" rel="noopener">Source</a></p>`};

function mark(id){for(const[k,m]of Object.entries(pins))m.getElement()?.querySelector('.hm-pin')?.classList.toggle('on',k===id);
  root.querySelectorAll('.hm-card').forEach(c=>c.classList.toggle('on',c.dataset.hid===id))}
function draw(){LS=zone?sorted(H.filter(h=>h.zone===zone)):sorted().slice(0,5);
  $('.hm-cr').innerHTML=LS.map(card).join('');$('.hm-cr').scrollLeft=0;
  for(const[k,m]of Object.entries(pins))m.getElement()?.querySelector('.hm-pin')?.classList.toggle('off',!LS.some(h=>h.id===k));
  $('.hm-wh').textContent=me.demo?`Distances from ${me.label} (demo)`:'Distances from you';
  const pts=LS.map(h=>[h.lat,h.lng]);if(!zone)pts.push([me.lat,me.lng]);
  map.fitBounds(pts,{paddingTopLeft:[40,72],paddingBottomRight:[40,170],maxZoom:15});close();mark(LS[0]?.id)}
function open(id){const h=get(id);mark(id);map.panTo([h.lat,h.lng],{animate:true});$('.hm-dlg .in').innerHTML='<button class="hm-x" data-hclose aria-label="Close">×</button>'+detail(h);$('.hm-dlg').classList.add('show');$('.hm-dlg .in').scrollTop=0}
function close(){root&&$('.hm-dlg').classList.remove('show')}
function fromPin(id){if(!LS.some(h=>h.id===id)){zone=get(id).zone;root.querySelectorAll('.hm-seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.z===zone));draw()}
  mark(id);const el=$(`.hm-cr [data-hid="${id}"]`);lock=true;$('.hm-cr').scrollTo({left:el.offsetLeft-20,behavior:'smooth'});setTimeout(()=>lock=false,600)}

function build(){
  root.innerHTML=`<div class="hm"><div class="hm-seg" role="group" aria-label="Area">${['',...ZONES].map(z=>`<button data-z="${z}" aria-pressed="${z===zone}">${z||'Near me'}</button>`).join('')}</div>
  <div class="hm-stage"><div class="hm-map"></div><button class="hm-loc" aria-label="Use my location">${LOC}</button><p class="hm-wh"></p><div class="hm-cr"></div>
  <div class="hm-dlg"><div class="in" role="dialog" aria-label="Details"></div></div></div></div>`;
  map=L.map($('.hm-map'),{zoomControl:false,scrollWheelZoom:false}).setView([35.68,139.75],12);
  const E='https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_',o={maxNativeZoom:16,maxZoom:18};
  L.tileLayer(E+'Base/MapServer/tile/{z}/{y}/{x}',{...o,attribution:'Tiles © Esri'}).addTo(map);L.tileLayer(E+'Reference/MapServer/tile/{z}/{y}/{x}',o).addTo(map);
  pins={};for(const h of H){const p=L.marker([h.lat,h.lng],{icon:L.divIcon({className:'',html:`<div data-hid="${h.id}" class="hm-pin${h.er24?' er':''}"><i>${h.type==='hospital'?'H':'+'}</i></div>`,iconSize:[30,30],iconAnchor:[15,34]})}).addTo(map);
    p.on('click',()=>fromPin(h.id));pins[h.id]=p}
  meMk=L.marker([me.lat,me.lng],{icon:L.divIcon({className:'',html:'<div class="hm-me"></div>',iconSize:[16,16]}),interactive:false}).addTo(map);
  root.onclick=e=>{const g=s=>e.target.closest(s);let x;
    if(x=g('.hm-seg button')){zone=x.dataset.z;root.querySelectorAll('.hm-seg button').forEach(b=>b.setAttribute('aria-pressed',b===x));x.scrollIntoView({inline:'nearest',block:'nearest'});draw()}
    else if(x=g('.hm-card'))open(x.dataset.hid);
    else if(g('[data-hclose]')||e.target===$('.hm-dlg'))close();
    else if(g('.hm-loc'))navigator.geolocation?.getCurrentPosition(p=>{me={lat:p.coords.latitude,lng:p.coords.longitude,demo:false};meMk.setLatLng([me.lat,me.lng]);draw()},()=>{},{timeout:8000})};
  // PC（マウス）はカードが全部見えて流れないので、カードに乗せるとピンが付いてくる
  root.onmouseover=e=>{const c=matchMedia('(hover:hover)').matches&&e.target.closest('.hm-card');if(c&&!c.classList.contains('on')){const h=get(c.dataset.hid);mark(h.id);map.panTo([h.lat,h.lng],{animate:true})}};
  $('.hm-cr').onscroll=()=>{if(lock)return;clearTimeout(t);t=setTimeout(()=>{const cr=$('.hm-cr'),c=[...cr.children].reduce((a,b)=>Math.abs(b.offsetLeft-cr.scrollLeft-20)<Math.abs(a.offsetLeft-cr.scrollLeft-20)?b:a);
    const h=get(c.dataset.hid);mark(h.id);map.panTo([h.lat,h.lng],{animate:true})},120)};
  draw();
}
let ready;
const leaflet=()=>ready||=new Promise(ok=>{const c=document.createElement('link');c.rel='stylesheet';c.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.append(c);
  const s=document.createElement('script');s.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';s.onload=ok;document.head.append(s)});
document.addEventListener('keydown',e=>{e.key==='Escape'&&close()});
window.HMAP={mount(el){map?.remove();map=null;root=el;leaflet().then(()=>{if(root===el&&el.isConnected)build()})},select:open};
})();
