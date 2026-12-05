"""病院マップ（Mapタブ）をスマホ幅とPC幅で通す: エリア切替→カードを流すとピンが付いてくる→ピンを押すとカードが寄る→カードで詳細
usage: /usr/local/bin/python3 tools/check_map.py [URL]  既定 http://localhost:8772/ （python3 -m http.server 8772 を別に起動）"""
import sys
from playwright.sync_api import sync_playwright
U = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8772/'
ok = True
with sync_playwright() as p:
    for eng, dev, tag in ((p.webkit, p.devices['iPhone 13'], 'iphone13'), (p.chromium, {'viewport': {'width': 1280, 'height': 860}}, 'pc')):
        b = eng.launch(); pg = b.new_page(**dev); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        S = lambda n: pg.screenshot(path=f'shots/map-{tag}-{n}.png')
        click = (lambda s: pg.locator(s).first.tap()) if tag != 'pc' else (lambda s: pg.locator(s).first.click())
        pg.goto(U, wait_until='networkidle')
        click('[data-tab=map]' if tag != 'pc' else '[data-go=map]'); pg.wait_for_selector('.hm-card'); pg.wait_for_timeout(1500)
        S('0-near'); r = {'near': pg.locator('.hm-card').count(), 'heading': pg.locator('.hm h1, .hm h2:not(.hm-dlg h2)').count()}
        click('.hm-seg button[data-z="Tokyo Station · Ginza"]'); pg.wait_for_timeout(900)
        r['zoneCards'] = pg.locator('.hm-card').count(); r['pinsOn'] = pg.locator('.hm-pin:not(.off)').count()
        first = pg.locator('.hm-card').nth(0).get_attribute('data-hid'); second = pg.locator('.hm-card').nth(1).get_attribute('data-hid')
        c0 = pg.evaluate("(()=>{const m=document.querySelector('.leaflet-marker-icon .hm-pin.on');return m&&m.getBoundingClientRect().x})()")
        (pg.hover('.hm-card >> nth=1') if tag == 'pc' else pg.evaluate("(()=>{const cr=document.querySelector('.hm-cr');cr.scrollTo({left:cr.children[1].offsetLeft-20})})()")); pg.wait_for_timeout(1200); S('1-swiped')
        r['swipeCardOn'] = pg.locator('.hm-card.on').get_attribute('data-hid') == second
        # 選ばれたピンが地図の中央近くに来たか
        r['pinCentered'] = pg.evaluate("(()=>{const m=document.querySelector('.hm-pin.on').getBoundingClientRect(),s=document.querySelector('.hm-map').getBoundingClientRect();return Math.abs(m.x+m.width/2-(s.x+s.width/2))<40})()")
        # ピンを押す → 対応カードが寄る（最初のカードのピン）
        r['pinVisible'] = pg.evaluate(f"(()=>{{const m=document.querySelector('.hm-pin[data-hid={first}]').getBoundingClientRect(),s=document.querySelector('.hm-map').getBoundingClientRect();return m.top>=s.top&&m.bottom<=s.bottom&&m.left>=s.left&&m.right<=s.right}})()")
        pg.evaluate(f"document.querySelector('.hm-pin[data-hid={first}]').closest('.leaflet-marker-icon').dispatchEvent(new MouseEvent('click',{{bubbles:true}}))")
        pg.wait_for_timeout(1000); S('2-pin')
        onc = pg.locator('.hm-card.on'); r['pinCardOn'] = onc.count() == 1 and onc.get_attribute('data-hid') == first
        r['cardVisible'] = pg.evaluate("(()=>{const c=document.querySelector('.hm-card.on').getBoundingClientRect(),s=document.querySelector('.hm-cr').getBoundingClientRect();return c.left>=s.left-1&&c.right<=s.right+1})()")
        click('.hm-card.on'); pg.wait_for_timeout(500); S('3-detail')
        r['detail'] = pg.locator('.hm-dlg.show').count() == 1 and 'Not confirmed' in pg.inner_text('.hm-dlg')
        r['dlgFits'] = pg.evaluate("(()=>{const d=document.querySelector('.hm-dlg .in').getBoundingClientRect();return d.left>=0&&d.right<=innerWidth+1&&d.bottom<=innerHeight+1})()")
        click('[data-hclose]'); pg.wait_for_timeout(300); r['closed'] = pg.locator('.hm-dlg.show').count() == 0
        click('.hm-seg button[data-z="Shinjuku"]'); pg.wait_for_timeout(900); click('.hm-card[data-hid=seibo-international-catholic-hospital]'); pg.wait_for_timeout(500); S('4-seibo')
        r['seiboNote'] = '24-hour emergency care not confirmed' in pg.inner_text('.hm-dlg')
        r['overflow'] = pg.evaluate("document.documentElement.scrollWidth>innerWidth")
        good = (r['near'] == 5 and r['heading'] == 0 and r['zoneCards'] == 2 and r['pinsOn'] == 2 and r['swipeCardOn'] and r['pinCentered']
                and r['pinCardOn'] and r['cardVisible'] and r['detail'] and r['dlgFits'] and r['closed'] and r['seiboNote'] and not r['overflow'] and not errs)
        ok &= good; print(tag, 'OK' if good else 'NG', r, errs[:3]); b.close()
sys.exit(0 if ok else 1)
