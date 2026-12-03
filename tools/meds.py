"""tools/meds.json（裏取り済みの薬データ）→ img/med/<id>.webp と meds.js を作る。
usage: python3 tools/meds.py   （リポジトリ直下で）
裏取りできなかった項目は meds.json で null のまま → 画面では「Not verified」と出る。"""
import json, io, os, urllib.request
from PIL import Image

KUBUN = {'第1類医薬品': 'Class 1 OTC · pharmacist only', '指定第2類医薬品': 'Designated Class 2 OTC',
         '第2類医薬品': 'Class 2 OTC', '第3類医薬品': 'Class 3 OTC', '医薬部外品': 'Quasi-drug', '指定医薬部外品': 'Designated quasi-drug'}
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'

def thumb(mid, url):
    out = f'img/med/{mid}.webp'
    if not url: return None
    if not os.path.exists(out):
        raw = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=30).read()
        im = Image.open(io.BytesIO(raw)).convert('RGB')
        im.thumbnail((320, 320))
        bg = Image.new('RGB', (320, 320), 'white'); bg.paste(im, ((320 - im.width) // 2, (320 - im.height) // 2))
        bg.save(out, 'WEBP', quality=82)
    return out

def pack(s):
    import re
    if not s: return None
    for ja, en in (('錠', ' tablets'), ('カプセル', ' capsules'), ('包', ' sachets'), ('粒', ' pills')):
        s = re.sub(r'(\d+)' + ja, r'\1' + en, s)
    return s

def main():
    src = json.load(open('tools/meds.json'))
    out = {}
    for m in src:
        k = m.get('kubun') or ''
        out[m['id']] = {
            'ja': m['ja'], 'en': m['en'], 'maker': m.get('maker_en'), 'kubun_en': KUBUN.get(k),
            'age': m.get('age'), 'drowsy': m.get('drowsy'),
            'basis': m.get('basis_en'), 'ing': m.get('ingredients') or None,
            'price': m.get('price_jpy'), 'pack': pack(m.get('pack')), 'checked': m.get('price_checked'),
            'amazon': m.get('amazon_url'), 'official': m.get('official_url'),
            'img': thumb(m['id'], m.get('image_url')),
        }
    open('meds.js', 'w').write('// tools/meds.py が tools/meds.json から生成。手で編集しない\nwindow.MEDS=' + json.dumps(out, ensure_ascii=False, indent=0) + ';\n')
    assert all(v['ja'] and v['en'] for v in out.values())
    print(len(out), 'meds,', sum(1 for v in out.values() if v['price']), 'priced,', sum(1 for v in out.values() if v['ing']), 'with ingredients,', sum(1 for v in out.values() if v['img']), 'thumbs')

if __name__ == '__main__':
    main()
