/* Lumi 26.7 "Simple UI": bottom bar Home | Search | Scan | Places | More, a short Home (about 1.5 screens), a Places screen (Costco and Whole Foods pinned, Restaurants,
   other stores behind "More stores"), a grouped More screen, and a collapsed "More checks" group on the product page.
   Nothing was deleted: every existing #/route still works (the old Browse hub is #/browse, the old Home is #/classic); this file loads last and only
   (a) answers the new routes #/places and #/more and the new Home, handing every other route to the previous handler chain, (b) re-maps which tab is lit,
   (c) tidies the product page and Settings after they render. The route table below (R27) is the single list the More screen and the tests read. */
(() => {
'use strict';
const hv = () => location.hash.replace(/^#\/?/, '').split('/')[0];
/* ---------- route table (27.4): group -> [hash, title, one-line description, icon, extra search words]; the More screen, its filter and the tests read this one list.
   A hash of 'scan' is an action (opens the barcode scanner), not a route. Groups marked open start expanded. The last group, About & data, is collapsed and holds the technical items. ---------- */
const R27 = window.R27 = [
  ['Scan & check', [['scan', 'Scan a barcode', 'Camera on a barcode, instant grade', 'scan', 'camera upc product'], ['#/photo', 'Grade a label photo', 'Snap or paste a label; read on your phone', 'camera', 'label picture paste ocr nutrition facts'],
    ['#/compare', 'Compare', 'Foods you picked, side by side', 'compare', 'versus vs'], ['#/menuscan', 'Scan a menu', 'Photo of a menu, best choices first', 'menu', 'restaurant camera'], ['#/recipescore', 'Score a recipe', 'Paste ingredients, get a per-serving grade', 'recipe', 'cook homemade'],
    ['#/additives', 'Additives & ingredients', 'Look up what an ingredient is', 'flask', 'hidden sugar e-number dye'], ['#/addwatch', 'Additive and dye watch', 'What FDA and states say about dyes', 'shield', 'red 40 ban titanium']], 1],
  ['My stuff', [['#/myfoods', 'My foods', 'Favorites, recent foods and your own foods', 'heart', 'favorites custom'], ['#/history', 'Scan history', 'Everything you scanned, newest first', 'clock', 'recent scans past'],
    ['#/saved', 'Saved', 'Products you saved', 'star', 'favorites bookmark'], ['#/lists', 'Shopping lists', 'Lists you made', 'list', 'grocery shop'], ['#/alerts', 'Watch list', 'Ingredients Lumi warns you about', 'bell', 'ingredient alerts allergy avoid'],
    ['#/custom', 'Add your own food', 'Enter a food that is not in Lumi', 'plus', 'custom manual'], ['#/prices', 'Price history', 'Prices you checked over time', 'tag', 'cost cheap']]],
  ['Meals & glucose', [['#/today', 'Today', "Today's meals and totals", 'sun', 'insights day'], ['#/log', 'Food log', 'Everything you logged', 'book', 'diary journal'], ['#/quick', 'Quick log', 'Log carbs fast without a product', 'bolt', 'fast add'],
    ['#/ideas', 'Meal ideas', 'Ready-made low-sugar ideas, best first', 'bulb', 'breakfast lunch dinner snack'], ['#/plan', 'Meal plan', 'Plan the week', 'cal', 'week schedule'], ['#/grocery', 'Grocery list', 'Built from your meal plan', 'cart', 'shopping'],
    ['#/meal', 'Meal builder', "Add up a plate's carbs and sugar", 'plate', 'plate total'], ['#/meals', 'Saved meals', 'Meals you log with one tap', 'bookmark', 'favorite meals'], ['#/recipes', 'Recipes', 'Your saved recipes', 'recipe', 'cook'],
    ['#/glucose', 'Glucose import', 'Bring in a Dexcom Clarity CSV', 'drop', 'dexcom cgm blood sugar'], ['#/review', 'Glucose after meals', 'How your numbers moved after each meal', 'chart', 'cgm spike'], ['#/patterns', 'Patterns', 'What moves your numbers', 'trend', 'insights'],
    ['#/weekly', 'Weekly report', 'A one-week summary for your doctor', 'file', 'endo endocrinologist'], ['#/report', 'Log report', 'Printable carb summary', 'print', 'pdf print'], ['#/overview', 'Overview', 'Your scan and log stats', 'grid', 'stats'], ['#/applehealth', 'Apple Health', 'Send meals to Apple Health', 'apple', 'iphone health']]],
  ['Food out', [['#/places', 'Stores', 'Whole Foods, Costco and other stores', 'pin', 'places grocery costco whole foods'], ['#/browse/rest', 'Restaurants', 'Chains with full nutrition, best first', 'fork', 'chains fast food'],
    ['#/near', 'Near you', 'Restaurant chains close by', 'nav', 'nearby location'], ['#/rmeal', 'Restaurant meal builder', 'Several menu items, one meal total', 'plate', 'combine'],
    ['#/order', 'Build a meal at a chain', 'Main, side and drink', 'bag', 'combo order'], ['#/bowl', 'Build your own', 'Bowls, subs and pizza', 'bowl', 'chipotle subway pizza']]],
  ['Home & body', [['#/hb', 'Personal care and cleaning', 'Shampoo, sunscreen, soap, laundry', 'home', 'cosmetics laundry detergent skin care'], ['#/recalls', 'Recalls', 'CPSC and FDA recalls', 'alert', 'recall'],
    ['#/water', 'Local water quality', 'Violations, lead and PFAS by ZIP', 'water', 'tap lead'], ['#/supp', 'Supplements', 'Sugar and carbs per serving', 'pill', 'vitamins gummies'], ['#/otc', 'Medicines', 'Sweeteners and ingredients in OTC meds', 'pill', 'cough syrup otc drug'],
    ['#/pfas', 'PFAS in products', 'EPA and Minnesota data', 'atom', 'forever chemicals'], ['#/kitchen', 'Kitchen and food contact', 'PFAS and BPA in cookware and packaging', 'pot', 'nonstick bpa'], ['#/fish', 'Fish and mercury', "FDA and EPA's chart", 'fish', 'tuna seafood'],
    ['#/pesticides', 'Pesticide residue', 'USDA testing results by food', 'leaf', 'produce organic'], ['#/air', 'Air quality by ZIP', "EPA's yearly summary", 'wind', 'pollution'], ['#/pet', 'Pet food', 'Search or scan pet food', 'paw', 'dog cat'], ['#/pet/toxic', 'Dog-toxic ingredients', 'Xylitol, chocolate and more', 'paw', 'xylitol dog poison']]],
  ['Settings & help', [['#/settings', 'Settings', 'Carb targets, alerts, offline, your data', 'gear', 'preferences options theme'], ["#/whatsnew", "What's new", 'Release notes', 'spark', 'changes updates'],
    ['#/privacy', 'Privacy', "What's stored and what's sent", 'lock', 'data'], ['#/disclaimer', 'Not medical advice', 'What Lumi is and is not', 'info', 'disclaimer']]],
  ['About & data', [['#/about', 'How scores work', 'Health and Blood sugar scores explained', 'info', 'about method'], ['#/credits', 'Data sources and credits', 'Where the food data and photos come from', 'db', 'credits sources usda open food facts'],
    ['#/browse', 'All browse sections', 'The full old Browse list', 'grid', 'categories aisles'], ['#/classic', 'Classic home', 'The old, longer Home', 'home', 'old']]],
];
/* old addresses that now open the same page as another item (kept working, not listed twice) */
window.ALIAS274 = { '#/cosmetics': '#/hb', '#/hb/laundry': '#/hb', '#/favorites': '#/saved', '#/insights': '#/today', '#/dexcom': '#/glucose', '#/label': '#/photo' };
function install27() { const prevHome = viewHome, prevTab = tab19;
/* ---------- which tab is lit ---------- */
tab19 = function (view, arg) { const t = prevTab.apply(this, arguments);
  if (view === '' || view === 'home' || view === 'classic') return 'home'; if (t === 'home' || t === 'search') return t;
  if (view === 'picks') return 'picks'; if (view === 'photo') return 'search'; return 'more'; };
/* ---------- route handler ---------- */
viewHome = function () { const v = hv();
  if (v === '' || v === 'home') return viewHome27(); if (v === 'places') return viewPlaces27(); if (v === 'more') return viewMore27(); if (v === 'picks') return viewPicks27();
  return prevHome.apply(this, arguments); };
}
/* installed now, and again after the late bundle loads, so this layer is always the outermost wrapper (the same order as before 26.8, when ui27.js simply loaded last) */
const shell = (cls, title, inner) => { document.title = title + ' — Lumi'; app.className = (app.className || '').replace(/\b(log11|logw11|rp12|prodv)\b/g, '').trim(); app.innerHTML = `<section class="${cls} pg27"><h1>${title}</h1>${inner}</section>`; const h = app.querySelector('h1'); if (h) h.setAttribute('tabindex', '-1'); };
const ic = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
/* ---------- Home (27.0): a short greeting, a big chat-style search box, example prompts, Scan ---------- */
const FILLER270 = /^\s*(?:(?:hey|hi|please|can you|could you|would you)\s+)*(?:show me|find me|find|search for|search|look up|i want|i need|get me|give me)\s+/i;
window.cleanQuery270 = q => { const s = String(q || '').replace(FILLER270, '').replace(/\s+/g, ' ').trim(); return s || String(q || '').trim(); };
const ARROW270 = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
const EXAMPLES270 = ['Low sugar yogurt', 'Costco snacks', 'Chipotle bowl'];
function viewHome27() {
  document.title = 'Lumi — food scanner';
  let sc = []; try { sc = histItems('scans').slice(0, 3); } catch {}
  app.className = (app.className || '').replace(/\b(log11|logw11|rp12|prodv)\b/g, '').trim();
  app.innerHTML = `<section class="home27 home270">
    <h1>${greeting()}</h1><p class="ask270">What are you eating?</p>
    <form class="sbox chat270" id="sform" autocomplete="off" role="search"><div class="sfield chat270f"><textarea id="q" rows="3" enterkeyhint="search" placeholder="Ask about a food, brand, or restaurant…" aria-label="Search foods, brands or restaurants"></textarea><button type="button" class="clear" id="qclear" hidden aria-label="Clear">✕</button><button class="sbtn send270" type="submit" aria-label="Search">${ARROW270}</button></div><div class="sugg" id="sugg" role="listbox"></div></form>
    <div class="ex270" role="group" aria-label="Examples">${EXAMPLES270.map(x => `<button type="button" class="chip ex270c" data-ex="${esc(x)}">${esc(x)}</button>`).join('')}</div>
    <button class="scan27 scan270" id="heroScan" type="button" aria-label="Scan a barcode">${ic('<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M10 8v8M13 8v8M17 8v8"/>')}<span>Scan a barcode</span></button>
    <p class="lk27"><button class="lnk74" id="typeBc" type="button">Type a barcode</button><span aria-hidden="true"> · </span><a class="lnk74" href="#/photo">Scan a label photo</a></p>
    ${sc.length ? `<div class="rec270"><span>Recent</span>${sc.map(it => `<a class="chip" href="#/product/${esc(it.id)}">${esc(String(it.name || '').slice(0, 28))}</a>`).join('')}</div>` : ''}</section>`;
  bindSearch(); $('#heroScan').onclick = startScan; $('#typeBc').onclick = () => typeBarcode('');
  const f = $('#sform'), q = $('#q'), grow = () => { q.style.height = 'auto'; q.style.height = Math.min(q.scrollHeight, 180) + 'px'; };
  f.addEventListener('submit', () => { q.value = cleanQuery270(q.value); }, true);
  q.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !e.defaultPrevented) { e.preventDefault(); if (q.value.trim()) f.requestSubmit(); } });
  q.addEventListener('input', grow);
  app.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => { q.value = b.dataset.ex; f.requestSubmit(); });
}
/* ---------- Picks (27.0: the old Home suggestions live here) ---------- */
function viewPicks27() {
  document.title = 'Picks — Lumi';
  let logged = ''; try { const e = typeof todayEntries === 'function' ? todayEntries() : null, n = e && e.length; if (n) logged = `<a class="td27" href="#/today">${n} item${n === 1 ? '' : 's'} logged today ›</a>`; } catch {}
  let sc = []; try { sc = histItems('scans').slice(0, 4); } catch {}
  app.className = (app.className || '').replace(/\b(log11|logw11|rp12|prodv)\b/g, '').trim();
  app.innerHTML = `<section class="home27 picks270">
    <h1>Picks</h1><p class="small">Top-scoring foods today, per serving. Health on the left, Blood sugar on the right.</p>
    <div class="sec-h sh27h"><h2>Top picks</h2><span class="xs">Updated daily · per serving</span></div><div id="picks">${skel(3)}</div><button class="btn sm" id="allPicks27" type="button" hidden aria-expanded="false">See all picks</button>
    <details class="rest74" id="restBest"><summary>Good picks at restaurants</summary><div class="list" id="restList"></div><a class="lnk74" href="#/browse/rest">All chains ›</a></details></section>`;
    const el = $('#picks'), btn = $('#allPicks27');
  const trim = () => { const cols = el.querySelectorAll('.du14c ul'); if (!cols.length) return; let more = false; cols.forEach(u => [...u.children].forEach((li, i) => { li.classList.toggle('x27', i >= 3); if (i >= 3) more = true; })); btn.hidden = !more && !el.classList.contains('all27'); };
  btn.onclick = () => { const on = el.classList.toggle('all27'); btn.textContent = on ? 'Show fewer' : 'See all picks'; btn.setAttribute('aria-expanded', on); };
  new MutationObserver(trim).observe(el, { childList: true, subtree: true }); setTimeout(trim, 700);
  const plain = err => { let p = []; try { p = homePicks(); } catch (e) { console.warn(e); } const e2 = $('#picks'); if (!e2) return;
    e2.innerHTML = p.length ? `<div class="list">${p.slice(0, 3).map(d => rowHTML(itemFromDoc(d))).join('')}</div>` : `<div class="card" role="status"><p class="small">${err ? "Top picks couldn't load. Check your connection." : 'No top picks to show right now.'} <a class="lnk" href="#/browse">Browse all</a></p>${err ? '<button class="btn" id="picksRetry" type="button">Try again</button>' : ''}</div>`;
    const r = $('#picksRetry'); if (r) r.onclick = () => { e2.innerHTML = skel(3); go27(); }; };
  const go27 = () => homeLite().then(() => { let A = [], B = []; try { [A, B] = homeCols141(); } catch (e) { console.warn(e); } if (A.length || B.length) home14(); else plain(false);
    const rl = $('#restList'); if (rl) rl.innerHTML = restPicks74().slice(0, 3).map(d => rowHTML(itemFromDoc(d))).join(''); }).catch(() => plain(true));
  go27();
}
/* ---------- Places ---------- */
function viewPlaces27() {
  const all = stores181(), P = pins181(), by = Object.fromEntries(all.map(s => [s.id, s])), order = ['wholefoods', 'costco'].concat(P.filter(i => i !== 'wholefoods' && i !== 'costco')),
    feat = order.map(i => by[i]).filter(Boolean), rest = all.filter(s => !order.includes(s.id)), grid = L => `<div class="sg181">${L.map(s => card181(s, false)).join('')}</div>`;
  shell('places27', 'Places', `
    <div class="fg181">${feat.map(s => card181(s, true, true)).join('')}</div>
    <div class="sec-h"><h2>Restaurants</h2></div>
    <div class="rest27"><a class="rb27" href="#/browse/rest"><b>🍽️ Restaurants</b><span>Chains with full nutrition, best picks first</span></a>
      <a href="#/rmeal"><b>Restaurant meal builder</b><span>Pick several items, see the total</span></a><a href="#/order"><b>Build a meal at a chain</b><span>Main, side and drink</span></a><a href="#/bowl"><b>Build your own</b><span>Bowls, subs and pizza</span></a><a href="#/near"><b>Near you</b><span>Chains close by</span></a><a href="#/menuscan"><b>Scan a menu</b><span>Photo of a menu</span></a></div>
    ${aisleTiles()}
    <div class="sec-h"><h2>Categories</h2></div><div class="chips">${C.TOP.map(k => `<a class="chip" href="#/browse/${k}">${C.CATS[k][1]}</a>`).join('')}</div>
    <details class="ms27" id="moreStores"><summary>More stores (${rest.length})</summary><p class="small hint181">Tap ☆ on any store to pin it under Costco and Whole Foods. Pins are saved on this device only.</p>
      <h3 class="h181">Grocery stores</h3>${grid(rest.filter(s => !s.c))}<h3 class="h181">Convenience and drugstores</h3>${grid(rest.filter(s => s.c))}</details>
    <p class="small"><a class="lnk" href="#/browse">All browse sections ›</a></p>`);
}
/* ---------- More ---------- */
const IC274 = { find: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5', scan: 'M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M11 8v8M14 8v8M17 8v8', camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7', compare: 'M8 3v18M16 3v18M3 8h5M16 16h5', menu: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4',
  recipe: 'M5 3h11l3 3v15H5zM9 9h6M9 13h6M9 17h3', flask: 'M9 3h6M10 3v6l-5 10a1.5 1.5 0 0 0 1.3 2h11.4a1.5 1.5 0 0 0 1.3-2L14 9V3M7.5 15h9', shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4', heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2', star: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z', list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4', plus: 'M12 5v14M5 12h14',
  tag: 'M3 12V4h8l10 10-8 8zM7.5 8.5h.01', sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4', book: 'M4 4h6a3 3 0 0 1 2 1 3 3 0 0 1 2-1h6v15h-6a2 2 0 0 0-2 2 2 2 0 0 0-2-2H4zM12 5v16',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z', bulb: 'M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z', cal: 'M4 5h16v16H4zM4 10h16M9 3v4M15 3v4', cart: 'M3 4h2l2.4 11h10.2L20 8H6.2M9 20h.01M17 20h.01', plate: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
  bookmark: 'M6 3h12v18l-6-4-6 4z', drop: 'M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12z', chart: 'M4 20V4M4 20h16M8 16l4-5 3 3 5-7', trend: 'M3 17l6-6 4 4 8-8M15 7h6v6', file: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7', print: 'M7 9V3h10v6M7 17H4v-8h16v8h-3M7 14h10v7H7z',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', apple: 'M12 7c0-2 1.5-4 3.5-4M12 7c-3-2-8-1-8 5 0 4 3 9 5.5 9 1.2 0 1.6-.6 2.5-.6s1.3.6 2.5.6C17 21 20 16 20 12c0-6-5-7-8-5z', pin: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5',
  fork: 'M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 0-3 3-3 7h3v11', nav: 'M3 11l18-8-8 18-2-8z', bag: 'M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2', bowl: 'M3 11h18a9 9 0 0 1-18 0zM8 7c0-2 1-3 2-4M13 7c0-2 1-3 2-4', home: 'M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6',
  alert: 'M12 3l10 18H2zM12 10v5M12 18h.01', water: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11zM9 15a3 3 0 0 0 3 3', pill: 'M10.5 20.5a5 5 0 0 1-7-7l6-6a5 5 0 0 1 7 7zM8.5 8.5l7 7', atom: 'M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM12 3c4 0 7 4 7 9s-3 9-7 9-7-4-7-9 3-9 7-9z',
  pot: 'M4 10h16v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2 10h2M20 10h2M9 6V4M15 6V4', fish: 'M3 12c3-5 9-6 14-2l4-3v10l-4-3c-5 4-11 3-14-2zM15 11h.01', leaf: 'M5 21c0-9 5-15 15-16 0 10-6 15-15 16zM5 21l8-8', wind: 'M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8',
  paw: 'M12 20c-3 0-5-2-5-4s2.5-4 5-4 5 2 5 4-2 4-5 4zM6 10h.01M10 6h.01M14 6h.01M18 10h.01', gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6', lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5h.01', db: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3' };
const ic274 = k => `<i class="i274" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${IC274[k] || IC274.info}"/></svg></i>`;
const norm274 = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ');
function viewMore27() {
  const last = R27.length - 1, prev = (() => { try { return JSON.parse(sessionStorage.getItem('lumi.more274') || 'null'); } catch { return null; } })();
  const item = ([h, t, d, k, w]) => { const kw = esc(norm274(t + ' ' + d + ' ' + (w || '') + ' ' + h.replace(/[#/]/g, ' '))), body = `${ic274(k)}<span class="t274"><b>${esc(t)}</b><small>${esc(d)}</small></span>`;
    return h === 'scan' ? `<button type="button" class="it274" data-act="scan" data-kw="${kw}">${body}</button>` : `<a class="it274" href="${h}" data-kw="${kw}">${body}</a>`; };
  const grp = ([g, L, op], i) => { const open = prev ? prev.includes(i) : !!op; const peek = L.slice(0, 3).map(x => x[1]).join(', ') + (L.length > 3 ? ` +${L.length - 3}` : '');
    return `<details class="mg274${i === last ? ' ab274' : ''}" data-g="${i}"${open ? ' open' : ''}><summary><span class="gh274"><b>${esc(g)}</b><small>${esc(peek)}</small></span><span class="gn274" aria-label="${L.length} items">${L.length}</span></summary><div class="ml274">${L.map(item).join('')}</div></details>`; };
  const bld = (document.querySelector('script[src*="dist/app."]') || {}).src || '';
  shell('more27 more274', 'More', `<label class="ff274"><span class="vh274">Find a feature</span>${ic274('find')}<input id="ff274" type="search" placeholder="Find a feature" autocomplete="off" enterkeyhint="search" aria-describedby="ffn274"></label>
    <p class="small ffn274" id="ffn274" role="status" aria-live="polite"></p>
    ${R27.map(grp).join('')}
    <p class="foot more270 dg274">Lumi ${VERSION}${bld ? ` · build ${esc((bld.match(/app\.([0-9a-f]+)\.js/) || [])[1] || '')}` : ''} · <span id="sw274">offline: checking…</span></p>`);
  const inp = $('#ff274'), note = $('#ffn274'), G = [...app.querySelectorAll('.mg274')];
  const keep = () => { try { sessionStorage.setItem('lumi.more274', JSON.stringify(G.filter(d => d.open).map(d => +d.dataset.g))); } catch {} };
  G.forEach(d => d.addEventListener('toggle', () => { if (!inp.value.trim()) keep(); }));
  const filt = () => { const q = norm274(inp.value).trim().split(/\s+/).filter(Boolean); let n = 0;
    G.forEach(d => { let m = 0; d.querySelectorAll('.it274').forEach(a => { const hit = !q.length || q.every(w => a.dataset.kw.split(' ').some(x => x.startsWith(w))); a.hidden = !hit; if (hit) m++; });
      d.hidden = !!q.length && !m; const gn = d.querySelector('.gn274'); if (gn) gn.textContent = q.length ? m : d.querySelectorAll('.it274').length; if (q.length) { if (d.dataset.o == null) d.dataset.o = d.open ? 1 : 0; d.open = m > 0; } else if (d.dataset.o != null) { d.open = d.dataset.o === '1'; delete d.dataset.o; } n += m; });
    note.innerHTML = !q.length ? '' : n ? `${n} feature${n === 1 ? '' : 's'}` : `No feature matches “${esc(inp.value.trim())}”. <a class="lnk" href="#/search/${encodeURIComponent(inp.value.trim())}">Search foods for it</a>`; };
  inp.addEventListener('input', filt); inp.addEventListener('keydown', e => { if (e.key === 'Enter') { const a = app.querySelector('.it274:not([hidden])'); if (a && inp.value.trim()) { e.preventDefault(); a.click(); } } if (e.key === 'Escape') { inp.value = ''; filt(); } });
  app.querySelectorAll('[data-act=scan]').forEach(b => b.onclick = () => { try { startScan(); } catch (e) { console.warn(e); } });
  const sw = $('#sw274'); if (sw) { if (!('serviceWorker' in navigator)) sw.textContent = 'offline: not supported'; else navigator.serviceWorker.getRegistration().then(r => { sw.textContent = r && r.active ? 'offline: ready' : 'offline: not set up yet'; }, () => { sw.textContent = 'offline: unknown'; }); }
  if (typeof navBadge221 === 'function') try { navBadge221(); } catch {}
}
/* ---------- product page: extra checks fold into "More checks"; Settings: optional sections collapse ---------- */
const MORE_IDS = ['dog261', 'fish262', 'pest262', 'ym26', 'dl242'], MORE_CLS = ['dcheck'];
function productMore() { if (!/^#\/product\//.test(location.hash) || !app.classList.contains('prodv')) return;
  const cards = [...app.children].filter(c => MORE_IDS.includes(c.id) || MORE_CLS.some(k => c.classList && c.classList.contains(k))); let d = $('#more27');
  if (!cards.length) { if (d && !d.querySelector('.card')) d.remove(); return; }
  if (!d) { d = document.createElement('details'); d.id = 'more27'; d.className = 'card more27'; d.innerHTML = '<summary><b>More checks</b><span class="mc27"></span></summary><div class="mb27"></div>'; }
  const anchor = $('#nt24') || app.querySelector(':scope > .foot'); if (anchor) { if (d.nextElementSibling !== anchor) anchor.before(d); } else if (!d.parentNode) app.append(d);
  const box = d.querySelector('.mb27'); cards.forEach(c => box.append(c));
  const names = [...box.children].map(c => (c.querySelector('h2,h3,summary') || {}).textContent || '').map(t => t.replace(/\s+/g, ' ').trim()).filter(Boolean); d.querySelector('.mc27').textContent = names.slice(0, 3).join(' · ') + (names.length > 3 ? ' · +' + (names.length - 3) : ''); }
function settingsTidy() { if (!/^#\/settings/.test(location.hash)) return;
  [...app.querySelectorAll('.card')].forEach(c => { if (c.dataset.c27 || c.parentElement.tagName === 'DETAILS') return; const h = c.querySelector(':scope > h2, :scope > .fx-h > h2'); if (!h) return;
    if (!/^(Insulin-to-carb ratio|Fat\/protein note|Save for offline|Data$)/i.test(h.textContent.trim())) return; c.dataset.c27 = 1;
    const d = document.createElement('details'); d.className = 'card col27'; const s = document.createElement('summary'); s.textContent = h.textContent.trim(); const fx = h.parentElement.classList.contains('fx-h') ? h.parentElement : h; fx.remove(); d.append(s); while (c.firstChild) d.append(c.firstChild); c.replaceWith(d); }); }
let q = 0; const kick = () => { if (!q) q = requestAnimationFrame(() => { q = 0; try { productMore(); settingsTidy(); } catch (e) { console.warn(e); } }); };
new MutationObserver(kick).observe(app, { childList: true, subtree: true }); addEventListener('hashchange', kick);
/* the jump buttons at the top of a product (e.g. 'Dog-toxic: Xylitol ↓') point at cards that now live in the collapsed More checks group: open it first so the scroll lands on the card */
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button[id$="j261"],button[id$="j262"]'); if (b) { const d = document.getElementById('more27'); if (d && !d.open) d.open = true; } }, true);
const addNews27 = () => {
if (typeof V7_NEWS !== 'undefined' && !V7_NEWS.some(x => /A simpler Lumi/.test(String(x[1] || '')))) V7_NEWS.unshift(['✨', 'A simpler Lumi (26.7)', 'The bottom bar is now Home, Search, Scan, Places and More. Home is shorter: scan or search at the top, then Top picks (Overall health on the left, Blood sugar on the right). Places pins Whole Foods and Costco, then Restaurants, with other stores behind More stores. More groups every other tool. Product pages keep the scores and hidden sugars on top and fold the extra checks into More checks. Lumi also loads and searches faster, and the scanner now works offline. The old Home is at #/classic and the old Browse list at #/browse.']);
};
/* ---------- bottom bar height -> --tabh27 (the product action bar sits right above it) ---------- */
{ const sync = () => { const t = document.querySelector('.tabbar'); if (!t) return; const r = t.getBoundingClientRect(); const bottom = r.width > r.height * 2 && r.bottom >= innerHeight - 2; document.documentElement.style.setProperty('--tabh27', bottom ? Math.ceil(innerHeight - r.top) + 'px' : '0px'); };
  sync(); addEventListener('resize', sync); addEventListener('orientationchange', sync); addEventListener('load', sync); if (window.ResizeObserver) { const t = document.querySelector('.tabbar'); if (t) new ResizeObserver(sync).observe(t); } if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync); }
/* ---------- 26.8: late bundle ----------
   The feature modules that only non-Home screens need (Better choice / order builder / share cards, planner, aisle mode, Home & Body, recalls, supplements / OTC / water,
   restaurant meal builder + additive watch, pets, kitchen / fish / pesticides / air) are in a second bundle (dist/late.<hash>.js, files marked data-late in index.src.html).
   It loads on idle shortly after Home is drawn, and always BEFORE the first route other than Home / Places / More, so every screen runs exactly the code it ran before. */
let lateP = null; window.lateDone27 = false; const lateQ = [];
window.onLate27 = fn => (window.lateDone27 ? fn() : lateQ.push(fn));
window.loadLate27 = () => lateP || (lateP = new Promise((res, rej) => {
  if (!window.LATE27) { window.lateDone27 = true; return res(); }
  const sc = document.createElement('script'); sc.src = window.LATE27;
  sc.onload = () => { window.lateDone27 = true; try { install27(); } catch (e) { console.warn(e); } lateQ.splice(0).forEach(f => { try { f(); } catch (e) { console.warn(e); } }); res(); };
  sc.onerror = () => { lateP = null; rej(new Error('Lumi could not load a part of the app')); };
  document.head.appendChild(sc);
}));
onLate27(addNews27);
const addNews270 = () => { if (typeof V7_NEWS === 'undefined') return; if (!V7_NEWS.some(x => /Simpler Home/.test(String(x[1] || '')))) V7_NEWS.push(['🧡', 'Simpler Home, orange Lumi (27.0)', 'Home is now just a big search box, three example prompts and Scan. Top picks moved to their own Picks tab. Places live under More. New warm orange colors, light and dark.']);
  [/A simpler Lumi/, /Easier search/, /Simpler Home/].forEach(re => { const i = V7_NEWS.findIndex(x => re.test(String(x[1] || ''))); if (i > 0) V7_NEWS.unshift(V7_NEWS.splice(i, 1)[0]); }); }; /* newest first: 27.0, 26.9, 26.7 */
const addNews271 = () => { if (typeof V7_NEWS === 'undefined') return; if (!V7_NEWS.some(x => /Better search/.test(String(x[1] || '')))) V7_NEWS.push(['🔎', 'Better search (27.1)', 'Search now understands "low sugar", "high protein", "keto", "unsweetened", store names and questions. It shows products of the thing you asked for (a low sugar creamer, not cheese) and applies the matching filters, which you can remove with one tap.']);
  const i = V7_NEWS.findIndex(x => /Better search/.test(String(x[1] || ''))); if (i > 0) V7_NEWS.unshift(V7_NEWS.splice(i, 1)[0]); };
const addNews272 = () => { if (typeof V7_NEWS === 'undefined') return; if (!V7_NEWS.some(x => /Sodium filter/.test(String(x[1] || '')))) V7_NEWS.push(['🧂', 'Sodium filter and cleaner results (27.2)', 'Filter by sodium per serving (Low sodium 140 mg or less, Under 600 mg); products with no sodium listed are never counted as low. Search results have a new card with one photo frame, Health and Blood sugar side by side, and sugar, carbs and sodium per serving. Search filters you type (like "low sugar") now show up in the Filters sheet.']);
  const i = V7_NEWS.findIndex(x => /Sodium filter/.test(String(x[1] || ''))); if (i > 0) V7_NEWS.unshift(V7_NEWS.splice(i, 1)[0]); };
const addNews273 = () => { if (typeof V7_NEWS === 'undefined') return; if (!V7_NEWS.some(x => /Grade a label photo/.test(String(x[1] || '')))) V7_NEWS.push(['📷', 'Grade a label photo (27.3)', 'Paste, drop or take a photo of a Nutrition Facts or ingredient label in the search box and Lumi reads it on your phone (nothing is uploaded), then grades it per serving with the usual Health and Blood sugar scores and ingredient notes. Anything it could not read is marked, and you can fix the numbers before saving.']);
  const i = V7_NEWS.findIndex(x => /Grade a label photo/.test(String(x[1] || ''))); if (i > 0) V7_NEWS.unshift(V7_NEWS.splice(i, 1)[0]); };
const addNews274 = () => { if (typeof V7_NEWS === 'undefined') return; if (!V7_NEWS.some(x => /A clearer More tab/.test(String(x[1] || '')))) V7_NEWS.push(['🧭', 'A clearer More tab (27.4)', 'More now has six labeled groups (Scan & check, My stuff, Meals & glucose, Food out, Home & body, Settings & help) and a "Find a feature" box at the top. Every item has an icon and a one-line description, closed groups show what is inside, and technical pages moved to a folded About & data section. "Scan a label photo" now opens the new photo grading.']);
  const i = V7_NEWS.findIndex(x => /A clearer More tab/.test(String(x[1] || ''))); if (i > 0) V7_NEWS.unshift(V7_NEWS.splice(i, 1)[0]); };
const addNews2742 = () => { if (typeof V7_NEWS === 'undefined') return; if (!V7_NEWS.some(x => /Restaurant nutrition refreshed/.test(String(x[1] || '')))) V7_NEWS.push(['🍽️', 'Restaurant nutrition refreshed (27.4.2)', 'Lumi re-checked the official nutrition source for all 314 chains on Dec 1, 2026 and loaded the newer ones: 49 chains, including Olive Garden, LongHorn, PF Chang\u2019s, Denny\u2019s, Red Lobster, Buffalo Wild Wings, Qdoba, Chicken Salad Chick and Golden Corral. Bonefish Grill and Bojangles now use their own official guides instead of old MenuStat numbers, and seasonal items are labeled. Where a chain\u2019s newer guide is blocked to automated reading, Lumi keeps the previous data and its date, and every item shows the source and date it came from.']);
  const i = V7_NEWS.findIndex(x => /Restaurant nutrition refreshed/.test(String(x[1] || ''))); if (i > 0) V7_NEWS.unshift(V7_NEWS.splice(i, 1)[0]); };
const addNews2741 = () => { if (typeof V7_NEWS === 'undefined') return; if (!V7_NEWS.some(x => /Powders and drink mixes/.test(String(x[1] || '')))) V7_NEWS.push(['🥄', 'Powders and drink mixes, fixed (27.4.1)', 'Instant coffee, cocoa mix, drink and protein powders, dried milk and other dry products are now measured in grams of powder (for example 1 tsp dry, 1.7 g), never as millilitres. Drink mixes are judged as the one drink a labeled serving makes. The header, Negatives, Nutrition and Better choice now all use the same serving, the sweet-treat cap note reads the same everywhere, and USDA powders link to their prepared version when there is one.']);
  const i = V7_NEWS.findIndex(x => /Powders and drink mixes/.test(String(x[1] || ''))); if (i > 0) V7_NEWS.unshift(V7_NEWS.splice(i, 1)[0]); };
addNews270(); addNews271(); addNews272(); addNews273(); addNews274(); addNews2741(); addNews2742(); onLate27(addNews270); onLate27(addNews271); onLate27(addNews272); onLate27(addNews273); onLate27(addNews274); onLate27(addNews2741); onLate27(addNews2742);
const EAGER27 = new Set(['', 'home', 'places', 'more', 'picks']);
const route0 = route;
route = function () {
  if (!window.lateDone27 && !EAGER27.has(hv())) { try { app.innerHTML = skel(3); } catch (e) {} loadLate27().then(() => route0(), () => route0()); return; }
  return route0.apply(this, arguments);
};
removeEventListener('hashchange', route0); addEventListener('hashchange', route);
install27();
if (!window.__routed27) { window.__routed27 = 1; route(); } /* the first route(), now that every module is in place */
{ const idle = () => (window.requestIdleCallback || (f => setTimeout(f, 200)))(() => { loadLate27().catch(() => {}); }, { timeout: 3000 }); const go = () => setTimeout(idle, 1200); document.readyState === 'complete' ? go() : addEventListener('load', go); }
})();
