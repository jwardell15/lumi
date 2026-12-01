# Lumi 27.4: More tab redesign — labeled groups, icon + name + one-line description per item, Find a feature filter, collapsed About & data,
# every item reachable, every old route (and alias) still works, label link -> #/photo, photo page lights Search, dark mode, no overflow at 390 px.
# usage: VER=27.4 python3 t274.py <base> [local]
import sys, os, re, json, time
os.environ['LUMI_LATE'] = '1'
exec(open('/workspace/m24/t/t24.py').read().split('with sync_playwright() as p:')[0])
RES = R
def ok(name, cond, info=''):
    RES.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name + ('' if cond else '  :: ' + str(info)[:700]), flush=True)
VER = os.environ.get('VER', '27.4')
TAB = "[...document.querySelectorAll('.tabbar a,.tabbar button')].filter(e=>e.offsetParent!==null).map(e=>({t:e.innerText.trim(),on:e.classList.contains('on')}))"
# every route the 27.3 More screen linked to (audit), plus pages that were missing from More
OLD = ['#/places', '#/browse/rest', '#/myfoods', '#/saved', '#/lists', '#/compare', '#/alerts', '#/today', '#/log', '#/ideas', '#/plan', '#/grocery', '#/meal', '#/meals', '#/recipes', '#/recipescore',
       '#/additives', '#/addwatch', '#/label', '#/menuscan', '#/hb', '#/hb/laundry', '#/cosmetics', '#/pfas', '#/recalls', '#/water', '#/supp', '#/otc', '#/kitchen', '#/fish', '#/pesticides', '#/air',
       '#/pet', '#/pet/toxic', '#/patterns', '#/glucose', '#/applehealth', '#/weekly', '#/report', '#/overview', '#/prices', '#/settings', '#/privacy', '#/disclaimer', '#/whatsnew', '#/about', '#/credits', '#/browse', '#/classic']
NEW = ['#/photo', '#/history', '#/quick', '#/review', '#/custom', '#/near', '#/rmeal', '#/order', '#/bowl']
GROUPS = ['Scan & check', 'My stuff', 'Meals & glucose', 'Food out', 'Home & body', 'Settings & help', 'About & data']
def bad_page(pg):
    t = pg.evaluate("document.getElementById('app').innerText"); return len(t.strip()) < 25 or 'undefined' in t or 'NaN' in t, t[:80]
with sync_playwright() as p:
    b = p.chromium.launch(); t0 = time.time()
    c = ctx(b); errs = []; pg = page(c, errs)
    pg.goto(base + '#/more'); pg.wait_for_selector('.mg274', timeout=40000); pg.wait_for_timeout(800)
    ok('version ' + VER, pg.evaluate('VERSION') == VER, pg.evaluate('VERSION'))
    G = pg.evaluate("[...document.querySelectorAll('.mg274')].map(d=>({g:d.querySelector('.gh274 b').innerText,peek:d.querySelector('.gh274 small').innerText,n:+d.querySelector('.gn274').innerText,items:d.querySelectorAll('.it274').length,open:d.open,ab:d.classList.contains('ab274')}))")
    ok('[groups] six labeled groups plus a collapsed About & data section, in order: ' + ', '.join(GROUPS), [g['g'] for g in G] == GROUPS and G[-1]['ab'] and not G[-1]['open'], G)
    ok('[groups] only the most-used group (Scan & check) starts open; closed groups show a peek of what is inside and an item count', G[0]['open'] and not any(g['open'] for g in G[1:]) and all(g['peek'] and g['n'] == g['items'] for g in G), G)
    ok('[groups] each of the six groups holds 4-16 items (no group is a wall)', all(4 <= g['items'] <= 16 for g in G[:-1]), [(g['g'], g['items']) for g in G])
    I = pg.evaluate("[...document.querySelectorAll('.it274')].map(a=>({h:a.getAttribute('href')||a.dataset.act,t:a.querySelector('.t274 b').textContent,d:a.querySelector('.t274 small').textContent,ic:!!a.querySelector('.i274 svg path[d]')}))")
    ok('[items] every item has an icon, a plain name and a one-line description (' + str(len(I)) + ' items)', all(x['ic'] and x['t'] and 6 <= len(x['d']) <= 42 for x in I), [x for x in I if not (x['ic'] and x['t'] and 6 <= len(x['d']) <= 42)])
    H = [x['h'] for x in I]; AL = pg.evaluate('ALIAS274')
    ok('[items] no duplicates: every destination is listed once', len(H) == len(set(H)), [h for h in H if H.count(h) > 1])
    ok('[items] every route from the old More screen is listed or folded into the item that opens the same page', all(h in H or (h in AL and AL[h] in H) for h in OLD), [h for h in OLD if not (h in H or (h in AL and AL[h] in H))])
    ok('[items] pages that were hard to find are now listed (label photo, scan history, quick log, restaurant builders...)', all(h in H for h in NEW), [h for h in NEW if h not in H])
    ok('[items] most-used first: Scan a barcode, Grade a label photo and Compare open the list', [x['t'] for x in I[:3]] == ['Scan a barcode', 'Grade a label photo', 'Compare'], [x['t'] for x in I[:3]])
    # every item is visible and reachable by tapping it
    pg.evaluate("document.querySelectorAll('.mg274').forEach(d=>d.open=true)"); pg.wait_for_timeout(200)
    V = pg.evaluate("[...document.querySelectorAll('.it274')].map(a=>{const r=a.getBoundingClientRect();return {h:a.getAttribute('href')||a.dataset.act,w:r.width,hh:r.height,right:r.right}})")
    ok('[reach] with groups open every item is visible, at least 44 px tall and inside 390 px', all(v['w'] > 200 and v['hh'] >= 44 and v['right'] <= 390 for v in V), [v for v in V if not (v['w'] > 200 and v['hh'] >= 44 and v['right'] <= 390)])
    ok('[layout] no horizontal overflow at 390 px with every group open', pg.evaluate("document.documentElement.scrollWidth") <= 390, pg.evaluate("document.documentElement.scrollWidth"))
    pg.evaluate("()=>{window.__sc274=0; window.startScan=()=>{window.__sc274++}}"); pg.click('.it274[data-act=scan]'); ok('[reach] Scan a barcode opens the scanner', pg.evaluate('window.__sc274') == 1)
    badl, tabs = [], []
    for i, h in enumerate([x for x in H if x != 'scan']):
        pg.goto(base + '#/more'); pg.wait_for_selector('.mg274'); pg.evaluate("document.querySelectorAll('.mg274').forEach(d=>d.open=true)")
        pg.click(f'.it274[href="{h}"]'); pg.wait_for_timeout(900)
        if pg.evaluate("location.hash") != h: badl.append((h, 'hash ' + pg.evaluate('location.hash'))); continue
        bp, txt = bad_page(pg)
        if bp: pg.wait_for_timeout(2500); bp, txt = bad_page(pg)
        if bp: badl.append((h, txt))
    ok('[reach] tapping every item opens a real page (no blank, undefined or NaN)', not badl, badl)
    badr = []
    for h in OLD + list(AL):
        pg.goto(base + h); pg.wait_for_timeout(700); bp, txt = bad_page(pg)
        if bp: pg.wait_for_timeout(2500); bp, txt = bad_page(pg)
        if bp: badr.append((h, txt))
    ok('[routes] every old deep link and alias still opens its page (' + str(len(OLD) + len(AL)) + ')', not badr, badr)
    # filter
    pg.evaluate("sessionStorage.removeItem('lumi.more274')"); pg.goto(base + '#/about'); pg.goto(base + '#/more'); pg.wait_for_selector('#ff274')
    def F(q):
        pg.fill('#ff274', q); pg.wait_for_timeout(150)
        return pg.evaluate("({items:[...document.querySelectorAll('.it274')].filter(a=>!a.hidden&&a.offsetParent!==null).map(a=>a.querySelector('b').innerText),groups:[...document.querySelectorAll('.mg274')].filter(d=>!d.hidden).map(d=>d.querySelector('.gh274 b').innerText+':'+d.querySelector('.gn274').innerText),note:document.getElementById('ffn274').innerText})")
    r = F('water'); ok('[filter] "water" shows only Local water quality, its group opened, count shown', r['items'] == ['Local water quality'] and r['groups'] == ['Home & body:1'] and '1 feature' in r['note'], r)
    r = F('dexcom'); ok('[filter] matches extra words too: "dexcom" finds Glucose import', 'Glucose import' in r['items'], r)
    r = F('hist'); ok('[filter] prefix match: "hist" finds Scan history and Price history', 'Scan history' in r['items'] and 'Price history' in r['items'], r)
    r = F('version'); r2 = F('credits'); ok('[filter] technical items are found inside About & data', 'Data sources and credits' in r2['items'], r2)
    r = F('label photo'); ok('[filter] several words must all match: "label photo" finds Grade a label photo', r['items'] == ['Grade a label photo'], r)
    r = F('xyzzy'); ok('[filter] no match says so and offers a food search', not r['items'] and 'No feature matches' in r['note'] and pg.evaluate("!!document.querySelector('#ffn274 a[href^=\"#/search/\"]')"), r)
    r = F(''); G2 = pg.evaluate("[...document.querySelectorAll('.mg274')].map(d=>d.open)")
    ok('[filter] clearing it restores every group and the original open state', len(r['items']) == len(I) and G2 == [True] + [False] * (len(GROUPS) - 1), (len(r['items']), G2))
    F('recalls'); pg.press('#ff274', 'Enter'); pg.wait_for_timeout(600); ok('[filter] Enter opens the first match', pg.evaluate('location.hash') == '#/recalls', pg.evaluate('location.hash'))
    # About & data: version + build + offline status
    pg.goto(base + '#/more'); pg.wait_for_selector('.dg274'); pg.wait_for_timeout(500); dg = pg.inner_text('.dg274')
    ok('[about] version, build and offline status sit at the bottom', ('Lumi ' + VER) in dg and 'build' in dg and 'offline:' in dg, dg)
    tb = pg.evaluate(TAB); ok('[nav] More is lit on #/more', [x['t'] for x in tb if x['on']] == ['More'], tb)
    # label link + photo page tab
    pg.goto(base + '#/'); pg.wait_for_selector('#heroScan'); lk = pg.evaluate("[...document.querySelectorAll('.lk27 a')].map(a=>[a.innerText,a.getAttribute('href')])")
    ok('[label] Home "Scan a label photo" opens the 27.3 photo grading (#/photo), not the old page', ['Scan a label photo', '#/photo'] in lk and not pg.evaluate("!!document.querySelector('a[href=\"#/label\"]')"), lk)
    pg.click('.lk27 a[href="#/photo"]'); pg.wait_for_selector('#ph273in', state='attached', timeout=30000); pg.wait_for_timeout(500)
    tb = pg.evaluate(TAB); ok('[nav] the photo page lights Search (like products), not More', [x['t'] for x in tb if x['on']] == ['Search'], tb)
    pg.set_input_files('#ph273in', REPO + '/tests27/fx273/label-nfonly.png'); pg.wait_for_selector('#ph273t', timeout=120000)
    tb = pg.evaluate(TAB); ok('[nav] the photo result page lights Search', [x['t'] for x in tb if x['on']] == ['Search'], tb)
    ok('[perf] no page errors', not errs, errs)
    c.close()
    # dark mode
    c = ctx(b, 'dark'); errs3 = []; pg = page(c, errs3); pg.goto(base + '#/more'); pg.wait_for_selector('.mg274'); pg.wait_for_timeout(500)
    pg.evaluate("document.querySelectorAll('.mg274').forEach(d=>d.open=true)")
    D = pg.evaluate("""(()=>{const cs=e=>getComputedStyle(e),lum=s=>{const n=s.match(/[\\d.]+/g).slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*n[0]+.7152*n[1]+.0722*n[2]},cr=(a,b)=>{const x=Math.max(lum(a),lum(b)),y=Math.min(lum(a),lum(b));return (x+.05)/(y+.05)};
      const g=document.querySelector('.mg274'),it=document.querySelector('.it274'),bg=cs(g).backgroundColor,ic=document.querySelector('.it274 .i274');
      return {theme:document.documentElement.dataset.theme,bg,name:cr(cs(it.querySelector('b')).color,bg),desc:cr(cs(it.querySelector('small')).color,bg),icon:cr(cs(ic).color,cs(ic).backgroundColor),sw:document.documentElement.scrollWidth,dark:lum(bg)<.05}})()""")
    ok('[dark] More is dark with readable names (>= 7:1), descriptions (>= 4.5:1) and icons (>= 3:1); no overflow', D['dark'] and D['name'] >= 7 and D['desc'] >= 4.5 and D['icon'] >= 3 and D['sw'] <= 390, D)
    ok('[dark] no page errors', not errs3, errs3)
    c.close()
    # light contrast too
    c = ctx(b); pg = page(c, []); pg.goto(base + '#/more'); pg.wait_for_selector('.mg274')
    L = pg.evaluate("""(()=>{const cs=e=>getComputedStyle(e),lum=s=>{const n=s.match(/[\\d.]+/g).slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*n[0]+.7152*n[1]+.0722*n[2]},cr=(a,b)=>{const x=Math.max(lum(a),lum(b)),y=Math.min(lum(a),lum(b));return (x+.05)/(y+.05)};
      const g=document.querySelector('.mg274'),it=document.querySelector('.it274'),bg=cs(g).backgroundColor,ic=document.querySelector('.it274 .i274');return {desc:cr(cs(it.querySelector('small')).color,bg),icon:cr(cs(ic).color,cs(ic).backgroundColor),h:document.documentElement.scrollHeight}})()""")
    ok('[light] descriptions >= 4.5:1, orange icons >= 3:1; the closed screen is compact (< 1.8 screens)', L['desc'] >= 4.5 and L['icon'] >= 3 and L['h'] < 844 * 1.8, L)
    c.close(); b.close()
    print('done in %.1fs  %d/%d passed' % (time.time()-t0, sum(1 for _,x in RES if x), len(RES)))
