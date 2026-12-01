# Lumi 27.4.2 chain-data tests: the Dec 1, 2026 restaurant refresh (49 chains) is in the catalog exactly as parsed, with sources and dates.
# usage: python3 tests27/t2742.py   (reads data/ and /workspace/m27/c2742/rest-2742.json)
import json, re, functools, collections, sys
REPO = '/workspace/diabetes-scanner'; D = REPO + '/data/'; RES = []
def ok(name, cond, info=''):
    RES.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name + ('' if cond else '  :: ' + str(info)[:600]), flush=True)
gh = lambda i: functools.reduce(lambda h, c: (h * 31 + ord(c)) & 0xffffffff, i, 0) % 40
slug = lambda s: re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', re.sub(r"['’]", '', s.lower())))
REST = json.load(open('/workspace/m27/c2742/rest-2742.json')); IG = json.load(open(D + 'index-g.json')); META = json.load(open(D + 'meta.json'))
chains = sorted({r['chain'] for r in REST}); sh = {}
def comp(i):
    k = gh(i)
    if k not in sh: sh[k] = json.load(open(D + f'g/{k}.json'))
    return sh[k].get(i)
want = collections.Counter(r['chain'] for r in REST)
have = collections.Counter(d[2] for d in IG['docs'] if d[0].startswith('r-') and d[2] in want)
ok(f'[chains] all {len(chains)} refreshed chains have exactly their parsed row count in the catalog', len(chains) == 49 and all(have[c] == want[c] for c in chains), [(c, want[c], have[c]) for c in chains if have[c] != want[c]][:5])
ms = [d[0] for d in IG['docs'] if d[0].startswith('ms-') and d[2] in ('Bojangles', 'Bonefish Grill')]
ok('[chains] Bojangles and Bonefish Grill: old MenuStat rows replaced by the official guides', not ms and have['Bojangles'] == 146 and have['Bonefish Grill'] == 234, ms[:3])
nosrc = []
for d in IG['docs']:
    if d[0].startswith('r-') and d[2] in want:
        c = comp(d[0]); m = c[14]
        if not (m.get('url', '').startswith('http') and m.get('date') and m.get('src')): nosrc.append(d[0])
ok('[source] every refreshed item carries its source link, date and label (shown on the item page)', not nosrc, nosrc[:5])
byname = {(d[2], d[1]): d for d in IG['docs'] if d[0].startswith('r-')}
def val(ch, nm):
    d = byname.get((ch, nm)); c = d and comp(d[0]); n = c and c[8]
    if not c: return None
    g = 1 if c[14].get('perItem') else c[13][0][1] / 100
    return tuple(None if x is None else round(x * g) for x in (n[9], n[0], n[1]))
SPOT = [('Olive Garden', 'Chicken Alfredo (with grilled chicken)', (1480, 79, 5)), ('Bonefish Grill', 'Bang Bang Shrimp', (740, 28, 4)), ('Chicken Salad Chick', 'Classic Carol', (410, 0, 0)),
        ('Bojangles', 'Cajun Filet Biscuit®', (570, 57, 4)), ('Cold Stone Creamery', 'Peppermint Chocolate Swirl (Like It)', (570, 66, 56)), ("Lenny's Grill & Subs", '15" Grilled Sandwich, Meatball, Cheddar', (1870, 137, 24))]
bad = [(c, n, val(c, n), v) for c, n, v in SPOT if not val(c, n) or any(abs(a - b) > 1 for a, b in zip(val(c, n), v))]  # per-100 g storage can move kcal by 1
ok('[values] spot items equal the official PDFs (kcal, carbs, sugar)', not bad, bad)
ALC = re.compile(r'\b(beer|wine|margarita|martini|sangria|mimosa|cocktail|lager|ipa|vodka|whiske?y|rum|tequila|bourbon|mojito|daiquiri|spritz|sake|hard seltzer)\b', re.I)
FOOD = re.compile(r'beer cheese|tequila bbq sauce|bourbon (glaze|sauce|bbq)|whiskey (glaze|sauce)|beer[- ]battered|vodka sauce|wine vinegar|pina colada cake|fruit cocktail|ginger beer|mocktail|buzz-free|alla vodka|vodka penne|champagne cheesecake|rice wine|bourbon[- ]glazed|bourbon brownie|rum raisin|wine sauce|white wine|sake|ipa', re.I)
OLDALC = collections.Counter(); BAK = '/workspace/m27/c2742/bak/index-g.json'
for d in json.load(open(BAK))['docs']:
    if ALC.search(d[1]) and not FOOD.search(d[1]) and not re.search(r'root beer|ginger ale|shrimp cocktail|cocktail sauce|juice cocktail|non-alc', d[1], re.I): OLDALC[d[2]] += 1
NEWALC = collections.Counter(r['chain'] for r in REST if ALC.search(r['item']) and not FOOD.search(r['item']) and not re.search(r'root beer|ginger ale|shrimp cocktail|cocktail sauce|juice cocktail|non-alc', r['item'], re.I))
ok('[values] the refresh adds no alcoholic drinks: chains carry no more than before (the app labels and hides alcohol as before)', all(NEWALC[c] <= OLDALC[c] for c in NEWALC), [(c, OLDALC[c], NEWALC[c]) for c in NEWALC if NEWALC[c] > OLDALC[c]])
lto = [r for r in REST if r['chain'] == 'Cold Stone Creamery' and 'Promotional' in r['source']]
ok('[seasonal] Cold Stone holiday promo items are marked seasonal', len(lto) == 21 and all(re.search(r'seasonal|limited', r.get('note', ''), re.I) for r in lto), [r['item'] for r in lto if not re.search(r'seasonal|limited', r.get('note', ''), re.I)][:3])
CS = META['chainSources']
ok('[meta] every chain source re-checked 2026-12-01 (Ci Ci\'s has no source)', all(v.get('checked') == '2026-12-01' for k, v in CS.items() if k != "Ci Ci's Pizza"), [k for k, v in CS.items() if v.get('checked') != '2026-12-01'][:5])
ok('[meta] refreshed chains are marked refreshed with a dated source', all(CS[c]['status'] == 'refreshed' and CS[c]['date'] for c in chains), [c for c in chains if CS[c]['status'] != 'refreshed'][:5])
ok('[meta] blocked newer guides are marked blocked (Pizza Ranch, Huddle House, Hopdoddy, Yoshinoya); Bonchon and Hurricane deferred', all(CS[c]['status'] == 'blocked' for c in ('Pizza Ranch', 'Huddle House', 'Hopdoddy', 'Yoshinoya')) and CS['Bonchon']['status'] == 'deferred' and CS['Hurricane Grill & Wings']['status'] == 'deferred')
ok('[meta] Chick-fil-A source is the working official nutrition page', CS['Chick-fil-A']['url'] == 'https://www.chick-fil-a.com/nutrition-allergens')
cc = {c[0]: c[1] for c in META['chainCounts']}
ok('[meta] chain counts match the catalog for refreshed chains', all(cc.get(c) == have[c] for c in chains), [(c, cc.get(c), have[c]) for c in chains if cc.get(c) != have[c]][:5])
M = json.load(open(D + 'meals13.json')); miss = [(k, it['id']) for k, v in M['rest'].items() for m in v['meals'] for it in m if not comp(it['id']) and not it['id'].startswith(('fdc-', 'ms-'))]
ok('[meals] every restaurant meal idea points at a real catalog item', not miss, miss[:5])
n = len(IG['docs']); side = {s: json.load(open(D + f'{s}/g.json'))['n'] for s in ('f22', 'n272', 'aw26')}
ok('[sidecars] f22, n272 (sodium) and aw26 (additives) line up with index-g', all(v == n for v in side.values()), (n, side))
print(f'{sum(RES)}/{len(RES)} passed'); sys.exit(0 if all(RES) else 1)
