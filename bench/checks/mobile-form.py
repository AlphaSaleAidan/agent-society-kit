import json, sys, os, datetime; sys.path.insert(0, os.path.dirname(__file__)); from _lib import *
from playwright.sync_api import sync_playwright
P = os.path.join(W, 'index.html'); item('index.html exists', os.path.isfile(P))
if not os.path.isfile(P): done()
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844}); reqs = []
    pg.on('request', lambda r: reqs.append(r.url) if not r.url.startswith('file:') and not r.url.startswith('data:') else None)
    pg.goto('file://' + P); pg.wait_for_timeout(300)
    ev = lambda js: pg.evaluate(js)
    item('no horizontal scroll at 390', ev('document.documentElement.scrollWidth <= 390'))
    item('base font >= 16px', ev('parseFloat(getComputedStyle(document.body).fontSize) >= 16'))
    item('fields: tel, date, select with 3 services + prices', ev('''!!document.querySelector('input[type=tel]') && !!document.querySelector('input[type=date]') &&
        (s => s && ['Haircut','Colour','Blow-dry'].every(n => s.innerText.includes(n)) && ['45','120','35'].every(p => s.innerText.includes(p)))(document.querySelector('select'))'''))
    item('controls >= 44px tall', ev('[...document.querySelectorAll("input,select,button")].filter(e => e.type !== "hidden").every(e => e.getBoundingClientRect().height >= 44)'))
    item('every field has a bound label that focuses it', ev('''[...document.querySelectorAll('input,select')].filter(e => e.type !== 'hidden').every(e => { const l = e.labels && e.labels[0]; if (!l) return false; l.click(); return document.activeElement === e; })'''))
    item('date min is today', ev('document.querySelector("input[type=date]").min') == datetime.date.today().isoformat())
    btn = pg.get_by_role('button', name='Book appointment')
    item('submit button "Book appointment"', btn.count() == 1)
    if btn.count() == 1:
        url = pg.url; btn.click(); pg.wait_for_timeout(300)
        item('empty submit: no navigation', pg.url == url)
        item('empty submit: aria-invalid + linked error', ev('''(() => { const bad = [...document.querySelectorAll('[aria-invalid=true]')]; return bad.length >= 3 && bad.every(e => (e.getAttribute('aria-describedby') || '').split(' ').some(id => { const m = document.getElementById(id); return m && m.innerText.trim(); })); })()'''))
        item('empty submit: focus on first invalid field', ev('document.activeElement && document.activeElement.getAttribute("aria-invalid") === "true" && document.activeElement === document.querySelector("[aria-invalid=true]")'))
        pg.keyboard.press('Tab'); item('visible keyboard focus', ev('''(e => { const s = getComputedStyle(e); return (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none'; })(document.activeElement)'''))
        d = (datetime.date.today() + datetime.timedelta(days=3)).isoformat()
        try:
            pg.locator('input:not([type=tel]):not([type=date]):not([type=hidden])').first.fill('Ana Ruiz'); pg.fill('input[type=tel]', '5125550142')
            pg.select_option('select', ev("[...document.querySelectorAll('select option')].find(o => o.text.includes('Colour')).value"))
            pg.fill('input[type=date]', d); btn.click(); pg.wait_for_timeout(300); t = pg.inner_text('body')
        except Exception as e: t = ''
        item('valid submit: confirmation with service, date, price', 'Colour' in t and '120' in t and (d in t or datetime.date.fromisoformat(d).strftime('%-d') in t) and pg.locator('form:visible').count() == 0)
    item('no network requests', not reqs)
    b.close()
done()
