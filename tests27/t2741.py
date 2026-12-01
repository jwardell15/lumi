# Lumi 27.4.1: dry powders / drink mixes / concentrates. Joe's report: fdc-168122 "Beverages, coffee, instant, with whitener, reduced calorie" showed a 497 ml
# drink of POWDER (292 tsp), 2530 kcal, and different scores and servings in the header, Negatives, Health and Better choice.
# Checks: gram dry serving (1 tsp dry = 1.7 g), never ml; plausible kcal per serving; one serving across header, Negatives, Nutrition, Health, Better choice, title;
# changing the serving keeps them in step; sane slider/input max; sweet-treat cap applied the same everywhere (lemonade powder, as prepared);
# prepared-version link; prepared rows stay drinks in ml; a sampled node audit of powders and concentrates.
# usage: VER=27.4.1 python3 t2741.py <base> [local]
import sys, os, re, json, time, subprocess
os.environ['LUMI_LATE'] = '1'
exec(open('/workspace/m24/t/t24.py').read().split('with sync_playwright() as p:')[0])
RES = R
def ok(name, cond, info=''):
    RES.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name + ('' if cond else '  :: ' + str(info)[:700]), flush=True)
VER = os.environ.get('VER', '27.4.1')
ML = re.compile(r'\b\d+(?:\.\d+)?\s?ml\b', re.I)
STATE = """()=>{const T=s=>(document.querySelector(s)||{}).innerText||'';const num=s=>{const m=T(s).match(/\\d+/);return m?+m[0]:null};
 const nt=document.getElementById('nt24'); const kc=nt?[...nt.querySelectorAll('tr')].find(r=>/^Calories/.test(r.innerText)):null;
 const bc=[...document.querySelectorAll('#app p,#app div')].map(e=>e.innerText).find(t=>/^This one: Health/.test(t))||'';
 const m=bc.match(/Health (\\d+) · Blood sugar (\\d+).*per serving \\((.*)\\)\\.?$/);
 const ns=[...document.querySelectorAll('#app .n23')].map(e=>parseInt(e.textContent));
 return {title:document.title, hdrH:ns[0], hdrBS:ns[1], hdrLab:[...document.querySelectorAll('#app .ph .bl19')].map(e=>e.innerText).join(' | '),
  sv:(document.querySelector('.sv19b')||{}).innerText, svIn:(document.getElementById('sv19in')||{}).value, svMax:+(document.getElementById('sv19in')||{}).max,
  neg:T('#fx75 .bt75 [data-b=serv]'), hcard:num('#hcard h2 .pill'), hcardLab:T('#hcard .fx-h .small'), nt:T('#nt24 thead'), kcal:kc?+(kc.innerText.match(/[\\d.]+/)||[0])[0]:null,
  bcH:m?+m[1]:null, bcBS:m?+m[2]:null, bcLab:m?m[3]:bc.slice(0,120), slMax:+(document.getElementById('porSlider')||{}).max, porG:T('#porG'),
  app:document.getElementById('app').innerText, dry:T('.dry2741'), cap:T('.tr191'), prepA:(document.querySelector('.dry2741 a')||{}).getAttribute?.('href')}}"""
BCW = "()=>[...document.querySelectorAll('#app p,#app div')].some(e=>/^This one: Health/.test(e.innerText))"
def load(pg, code):
    pg.goto(base + '#/product/' + code); pg.wait_for_selector('#hcard', timeout=40000); pg.wait_for_selector('#nt24', timeout=20000)
    try: pg.wait_for_function(BCW, timeout=8000)
    except Exception: pass
    pg.wait_for_timeout(600); return pg.evaluate(STATE)
def same(s, lab):
    return lab in s['neg'] and lab in s['hcardLab'] and lab in s['nt'] and lab in s['bcLab'] and s['hdrH'] == s['hcard'] == s['bcH'] and s['hdrBS'] == s['bcBS'] and ('— %d/100' % s['hdrBS']) in s['title']
with sync_playwright() as p:
    b = p.chromium.launch(); c = ctx(b); errs = []; pg = page(c, errs)
    s = load(pg, 'fdc-168122')
    ok('version ' + VER, pg.evaluate('VERSION') == VER, pg.evaluate('VERSION'))
    ok('[joe] instant coffee with whitener: 1× serving is the label one, "tsp dry (1.7 g)", in grams; no ml anywhere on the page', s['sv'] == '1× = tsp dry (1.7 g)' and not ML.search(s['app']), (s['sv'], ML.findall(s['app'])[:5]))
    ok('[joe] plausible numbers per serving: under 20 kcal per teaspoon of powder (was 2530 kcal), Blood sugar 90+, Health 50+', s['kcal'] is not None and 0 < s['kcal'] < 20 and s['hdrBS'] >= 90 and s['hdrH'] >= 50, (s['kcal'], s['hdrBS'], s['hdrH']))
    ok('[one serving] header, Negatives, Health rating, Nutrition table, Better choice and the page title all use the same serving and the same two scores', same(s, 'tsp dry (1.7 g)'), {k: s[k] for k in ('hdrH', 'hdrBS', 'neg', 'hcard', 'hcardLab', 'nt', 'bcH', 'bcBS', 'bcLab', 'title')})
    ok('[dry note] the page says the numbers are for the dry powder and the score is for one labeled serving made up as one drink; Health says "beverage, as prepared"', 'per 100 g of the dry powder' in s['dry'] and 'made up as one drink' in s['dry'] and 'beverage, as prepared' in s['app'], (s['dry'], ))
    ok('[sane max] serving input steps 0.1 g up to 100 g of powder (not 2000), the portion slider tops out at 20 g (was 500)', s['svMax'] == 100 and s['svIn'] == '1.7' and s['slMax'] <= 20, (s['svMax'], s['svIn'], s['slMax']))
    pg.click('[data-sv19="2"]'); pg.wait_for_timeout(1800); s2 = pg.evaluate(STATE)
    ok('[2×] after 2×, every section moves to 2 × tsp dry (1.7 g) together and scores stay in step', same(s2, '2 × tsp dry (1.7 g)') and s2['kcal'] < 40, {k: s2[k] for k in ('hdrH', 'hdrBS', 'neg', 'hcardLab', 'nt', 'bcH', 'bcLab', 'kcal', 'title')})
    pg.fill('#sv19in', '10'); pg.dispatch_event('#sv19in', 'change'); pg.wait_for_timeout(1200); s3 = pg.evaluate(STATE)
    ok('[typed 10 g] a typed 10 g of powder flows to every section too (no ml)', same(s3, '10 g') and not ML.search(s3['app']), {k: s3[k] for k in ('hdrH', 'hdrBS', 'neg', 'hcardLab', 'nt', 'bcLab', 'title')})
    pg.click('[data-sv19="1"]'); pg.wait_for_timeout(800)
    # cap: sweetened lemonade powder
    L = load(pg, 'fdc-174858')
    ok('[cap] lemonade powder: grams of powder, judged as prepared; the sweet-treat note says it can\'t score above 30 (per 100 ml as prepared); header, Health card and Better choice agree and are all ≤ 30',
       'g)' in L['sv'] and "can't score above 30" in L['cap'] and 'ml as prepared' in L['cap'] and L['hdrBS'] <= 30 and L['hdrH'] <= 30 and L['hdrH'] == L['hcard'] == L['bcH'] and L['hdrBS'] == L['bcBS'], {k: L[k] for k in ('sv', 'cap', 'hdrH', 'hdrBS', 'hcard', 'bcH', 'bcBS')})
    # prepared link + prepared row
    Q = load(pg, 'fdc-2710482')
    ok('[prepared link] sweetened instant coffee (not reconstituted) is 1 teaspoon dry (3.4 g) and links to its USDA reconstituted row', '3.4 g' in Q['sv'] and (Q['prepA'] or '').startswith('#/product/fdc-') and not ML.search(Q['app']), (Q['sv'], Q['prepA']))
    pg.click('.dry2741 a'); pg.wait_for_selector('#hcard', timeout=30000); pg.wait_for_timeout(1200); Q2 = pg.evaluate(STATE)
    ok('[prepared row] the reconstituted row opens and stays a drink in ml', 'reconstituted' in Q2['app'][:200].lower() and 'ml' in Q2['sv'] and not Q2['dry'], (Q2['sv'], Q2['app'][:120]))
    P = load(pg, 'fdc-174130')
    ok('[prepared row] "instant coffee, prepared with water" keeps its ml serving and has no dry note', 'ml' in P['sv'] and not P['dry'], (P['sv'], P['dry']))
    D = load(pg, 'fdc-171274')
    ok('[dried milk] "Milk, buttermilk, dried" is grams of powder (0.25 cup, 30 g), not 30 ml of milk, in the header, Negatives, Health and Nutrition', '30 g' in D['sv'] and not any(ML.search(D[k]) for k in ('sv', 'neg', 'hcardLab', 'nt', 'bcLab')), (D['sv'], D['neg'], D['nt']))
    C = load(pg, 'fdc-173216')
    ok('[concentrate] frozen lemonade concentrate keeps its ml serving, says it is undiluted concentrate and links the prepared row', 'ml' in C['sv'] and 'undiluted concentrate' in C['dry'] and (C['prepA'] or '').startswith('#/product/'), (C['sv'], C['dry'], C['prepA']))
    ok('no page errors', not errs, errs[:3])
    b.close()
# sampled node audit (all data on this box): powders and concentrates
A = subprocess.run(['node', '-e', r'''
const fs=require('fs'),R='/workspace/diabetes-scanner/';const S=require(R+'js/score.js');global.LumiScore=S;const H=require(R+'js/health.js');
const out={mix:0,mixBad:[],conc:0,concBad:[],prep:0,prepBad:[]};let k=0;
for(const dir of ['g','d']){const fl=fs.readdirSync(R+'data/'+dir).filter(f=>f.endsWith('.json'));for(const f of fl.filter((x,i)=>dir==='g'||i%7===0)){const J=JSON.parse(fs.readFileSync(R+'data/'+dir+'/'+f));
 for(const a of Object.values(J)){if(!Array.isArray(a))continue;const p=S.fromCompact(a),nm=p.name||'';
  if(p.dryMix){if(k++%3)continue;out.mix++;const s=S.score(p),h=H.rate(p);const kc=p.n.kcal==null?0:p.n.kcal*s.servG/100,sg=p.n.sugars==null?0:p.n.sugars*s.servG/100;
   if(p.liquid||!/(\d g\)?|g dry \(no serving size\))$/.test(s.servLabel)||kc>1000||sg>100||(s.treat&&(s.score>30||h.score>30)))out.mixBad.push([p.id,nm,s.servLabel,Math.round(kc),s.score,h.score]);}
  else if(/\b(frozen concentrate|undiluted)\b/i.test(nm)&&!/prepared|diluted with/i.test(nm.replace(/undiluted/ig,''))){out.conc++;if(p.dryForm)out.concBad.push([p.id,nm]);}
  else if(/^fdc-/.test(p.id)&&/\b(beverages?|coffee|tea|cocoa|lemonade|milk)\b.*\bprepared with water\b/i.test(nm)){out.prep++;if(p.dryForm||p.dryMix||(p.liquid&&!/ml/.test(S.score(p).servLabel)))out.prepBad.push([p.id,nm]);}}}}
console.log(JSON.stringify(out));'''], capture_output=True, text=True, timeout=600)
try: a = json.loads(A.stdout.strip().splitlines()[-1])
except Exception: a = {'err': A.stderr[-500:]}
ok('[audit] sampled dry drink mixes (%s): all served in grams of powder (never ml), none above 1000 kcal or 100 g sugar per serving, and every capped one is ≤ 30 on both scores' % a.get('mix'), a.get('mix', 0) > 200 and not a.get('mixBad', [1]), a.get('mixBad', a)[:8] if isinstance(a.get('mixBad'), list) else a)
ok('[audit] concentrates (%s) stay liquid concentrates (not treated as powders)' % a.get('conc'), a.get('conc', 0) > 10 and not a.get('concBad', [1]), a.get('concBad'))
ok('[audit] USDA "prepared with water" drinks (%s) are never treated as powders (and keep ml when they are drinks)' % a.get('prep'), a.get('prep', 0) > 10 and not a.get('prepBad', [1]), a.get('prepBad'))
n = sum(1 for _, v in RES if v); print('t2741: %d/%d passed' % (n, len(RES)))
