// Counter の翻訳リンクカード = 見比べボード mina-jsg-xlate-card-01 案1「シンプルな1枚カード」（2026-12-05 決定）
// 押した瞬間に入力文を事前入力したURLへ差し替える（DeepL はハッシュ内の「/」を「\/」に逃がす）
const XL={
  g:t=>'https://translate.google.com/?sl=en&tl=ja&op=translate'+(t?'&text='+encodeURIComponent(t):''),
  d:t=>'https://www.deepl.com/translator#en/ja/'+encodeURIComponent(t.replace(/\//g,'\\/'))
};
const XARR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>';
window.XLCARD=`<section class="xl x1"><h3>Not on the list?</h3><p>Type it in English. We open it in Japanese to show the pharmacist.</p>
<textarea data-xin rows="2" placeholder="e.g. I have a sore throat and a cough" aria-label="Your words in English"></textarea>
<div class="row"><a class="xb pri" data-xl="g" href="${XL.g('')}" target="_blank" rel="noopener">Google Translate${XARR}</a><a class="xb" data-xl="d" href="${XL.d('')}" target="_blank" rel="noopener">DeepL${XARR}</a></div></section>`;
const xlSet=a=>{a.href=XL[a.dataset.xl]((a.closest('.xl').querySelector('[data-xin]').value||'').trim())};
document.addEventListener('input',e=>{if(e.target.matches('[data-xin]'))e.target.closest('.xl').querySelectorAll('[data-xl]').forEach(xlSet)});
document.addEventListener('click',e=>{const a=e.target.closest('[data-xl]');if(a)xlSet(a)},true);
