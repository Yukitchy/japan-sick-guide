"""スマホ幅で全フローを通す: 検索→症状2つ→結果の薬タップ→ポップアップ→見せる画面→薬タップ→ポップアップ→閉じる→SOS
usage: python3 tools/check.py [URL]   既定は http://localhost:8772/ （python3 -m http.server 8772 を別に起動）"""
import sys
from playwright.sync_api import sync_playwright
U = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8772/'
ok = True
with sync_playwright() as p:
    runs = ((p.webkit, p.devices['iPhone 13'], 'iphone13'), (p.webkit, p.devices['iPhone SE'], 'iphoneSE'),
            (p.chromium, {'viewport': {'width': 360, 'height': 780}, 'device_scale_factor': 2, 'is_mobile': True, 'has_touch': True}, 'android360'),
            (p.chromium, {'viewport': {'width': 1280, 'height': 860}}, 'pc'))
    for eng, dev, tag in runs:
        b = eng.launch(); pg = b.new_page(**dev); errs = []; bad = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('response', lambda r: r.status >= 400 and bad.append(r.url))
        S = lambda n: pg.screenshot(path=f'shots/{tag}-{n}.png')
        tap = (lambda s: pg.click(s)) if tag == 'pc' else (lambda s: pg.tap(s))
        pg.goto(U, wait_until='networkidle'); pg.wait_for_timeout(500); S('0-top')
        r = {}
        try:
            pg.fill('#q', '熱'); pg.wait_for_timeout(200); r['search'] = pg.locator('#res .sym').count(); pg.fill('#q', '')
            tap('[data-chip=fever]'); tap('[data-chip=cough]'); pg.wait_for_timeout(300)
            pg.locator('#res').scroll_into_view_if_needed(); S('1-results'); r['res'] = pg.locator('#res .sym').count()
            pg.locator('#res [data-med]').first.tap() if tag != 'pc' else pg.locator('#res [data-med]').first.click()
            pg.wait_for_timeout(600); S('2-pop-from-list'); r['pop1'] = pg.evaluate("document.querySelector('#pop').open")
            tap('[data-pclose]'); pg.wait_for_timeout(400); r['closed1'] = not pg.evaluate("document.querySelector('#pop').open")
            tap('#go'); pg.wait_for_selector('#show.open'); pg.wait_for_timeout(300); S('3-show')
            r['showmeds'] = pg.locator('#sc [data-med]').count()
            pg.locator('#sc [data-med]', has_text='新コンタック').first.scroll_into_view_if_needed()
            pg.locator('#sc [data-med]', has_text='新コンタック').first.click(); pg.wait_for_timeout(700); S('4-pop-contac')
            box = pg.evaluate("(()=>{const r=document.querySelector('#pop').getBoundingClientRect();return [r.left,r.right,r.top,r.bottom,innerWidth,innerHeight]})()")
            r['popfits'] = box[0] >= -1 and box[1] <= box[4] + 1 and box[2] >= 0 and box[3] <= box[5] + 1
            r['popwide'] = pg.evaluate("document.querySelector('#pop').scrollWidth<=document.querySelector('#pop').clientWidth")
            pg.evaluate("document.querySelector('#pop').scrollTop=9999"); pg.wait_for_timeout(150); S('5-pop-bottom')
            pg.keyboard.press('Escape'); pg.wait_for_timeout(400); r['closed2'] = not pg.evaluate("document.querySelector('#pop').open")
            tap('#x'); pg.wait_for_timeout(200); tap('[data-sos]'); pg.wait_for_timeout(1000); S('6-sos')
            r['sosTop'] = round(pg.evaluate("document.querySelector('#emergency').getBoundingClientRect().top"))
            r['overflow'] = pg.evaluate("document.documentElement.scrollWidth>innerWidth")
            r['broken'] = pg.evaluate("[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)")
        except Exception as e:
            errs.append(repr(e)[:300])
        good = (r.get('search') == 1 and r.get('res') == 2 and r.get('pop1') and r.get('closed1') and r.get('showmeds', 0) >= 5
                and r.get('popfits') and r.get('popwide') and r.get('closed2') and -2 <= r.get('sosTop', -99) < 200
                and not r.get('overflow') and not r.get('broken') and not errs and not bad)
        ok &= bool(good)
        print(tag, 'OK' if good else 'NG', r, errs[:2], bad[:3]); b.close()
sys.exit(0 if ok else 1)
