// Start mit node --test tests/*.test.js. Verwendet die echten Spielkataloge ohne Netzwerk.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const app = path.join(__dirname, '..', 'app');
const read = file => fs.readFileSync(path.join(app, file), 'utf8');
const env = vm.createContext({ window: {}, console, localStorage: { getItem: () => null } });
const run = source => vm.runInContext(source, env);
for (const name of ['art', 'achievements', 'research', 'research-view', 'karte', 'krieger', 'weltraum', 'world', 'alliances', 'cafe', 'kaffeemobil']) {
  vm.runInContext(read('js/' + name + '.js'), env, { filename: name + '.js' });
}
const { CCArt, CCScene, wrFlightAngle } = run('({CCArt, CCScene, wrFlightAngle})');

test('Alle Forschungseinträge und Kombinationen haben eine Grafik', () => {
  for (const { id } of run('[...getAllResearchItems(), ...RESEARCH_COMBOS]')) {
    assert.match(CCArt.picture(id), /class="cc-art /, id);
  }
  assert.equal(CCArt.picture('unbekannt', 'Ersatz'), 'Ersatz');
});

test('Alle regulären Gegner und der Boss haben eigene Porträts, unabhängig von der Zonenreihenfolge', () => {
  const portraits = new Set();
  for (const { tier, flavor } of run('KRIEGER_ENEMIES')) {
    for (let i = 0; i < flavor.length; i++) {
      const portrait = CCArt.portrait(tier, i);
      assert.match(portrait, /art-enemies/, flavor[i]);
      assert.ok(!portraits.has(portrait), flavor[i]);
      portraits.add(portrait);
    }
  }
  assert.equal(CCArt.portrait('unbekannt', 0, 'Ersatz'), 'Ersatz');
});

test('Kriegerausrüstung und Verbrauchsgüter verwenden die richtigen Bildgruppen', () => {
  const seen = new Set();
  for (const item of run('KRIEGER_ITEMS')) {
    const art = CCArt.equipment(item);
    assert.match(art, /art-(knights|sea|steppe|sun|relics|tools|vestments)/, item.key);
    assert.equal(art, CCArt.picture(item.key), item.key);
    assert.ok(!seen.has(art), item.key);
    seen.add(art);
  }
  assert.equal(seen.size, 115);
  for (const { key } of run('[...KRIEGER_MOUNTS, ...KRIEGER_COMPANIONS, ...KRIEGER_TOOLS, ...KRIEGER_POTIONS]')) {
    assert.match(CCArt.picture(key), /art-(gear|tools)/, key);
  }
  assert.notEqual(CCArt.equipment({ key: 'ramme_siege' }), CCArt.equipment({ key: 'moerser_siege' }));
});

test('Kartenansicht und Bauauswahl haben für jedes Gebäude dasselbe Sprite', () => {
  const seen = new Set();
  const image = { naturalWidth: 640, naturalHeight: 640 };
  const ctx = { drawImage(img, x, y, w, h, dx, dy, dw, dh) {
    assert.equal(img, image);
    assert.ok(x >= 0 && y >= 0 && x + w <= 640 && y + h <= 640);
    assert.deepEqual([dx, dy, dw, dh], [10, 20, 20, 20]);
    const pos = [x, y].join(',');
    assert.ok(!seen.has(pos));
    seen.add(pos);
  }};
  for (const key of run("[...KARTE_BUILDINGS.map(b => b.key), 'baustelle']")) {
    assert.match(CCArt.picture('build-' + key), /art-buildings/, key);
    assert.ok(CCArt.drawBuilding(ctx, image, key, 20, 30, 20), key);
  }
  assert.equal(CCArt.drawBuilding(ctx, null, 'cafe', 20, 30, 20), false);
});

test('Alle Schiffe zeigen beim Hin- und Rückflug entlang ihres Kurses', () => {
  const angles = run('WR_BOW_DEGREES');
  for (const { art } of run('SPACE_SHIPS')) {
    assert.ok(fs.existsSync(path.join(app, 'assets/space', art + '.png')), art);
    assert.ok(Number.isFinite(angles[art]), art);
    for (const [dx, dy] of [[1, 0], [1, -3], [-2, 1], [0, -1]]) {
      for (const back of [false, true]) {
        const a = wrFlightAngle(art, dx, dy, back) + angles[art] * Math.PI / 180;
        const length = Math.hypot(dx, dy) * (back ? -1 : 1);
        assert.ok(Math.abs(Math.cos(a) * length - dx) < 1e-8, art);
        assert.ok(Math.abs(Math.sin(a) * length - dy) < 1e-8, art);
      }
    }
  }
});

test('Nur der neueste Kartenausschnitt wird nachgeladen, entfernte Canvas bleiben inaktiv', async () => {
  const images = [];
  env.Image = class { constructor() { images.push(this); } };
  const canvas = { isConnected: true }, old = { isConnected: true }, calls = [];
  CCScene.load(canvas, ['atlas'], () => calls.push('alt'));
  CCScene.load(canvas, ['atlas'], () => calls.push('neu'));
  CCScene.load(old, ['atlas'], () => calls.push('entfernt'));
  old.isConnected = false;
  assert.equal(images.length, 1);
  images[0].onload();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(calls, ['neu']);
});

test('Symbol- und Bildverweise führen zu vorhandenen Dateien', () => {
  const svg = read('assets/art/ui.svg');
  const files = ['index.html', '../index.html', ...fs.readdirSync(path.join(app, 'js'))
    .filter(n => n.endsWith('.js')).map(n => 'js/' + n)];
  for (const file of files) {
    for (const [, id] of read(file).matchAll(/(?:ui\.svg#|ccIcon\(['"])([\w-]+)/g)) {
      assert.ok(svg.includes('id="' + id + '"'), file + ' / ' + id);
    }
  }
  for (const [, file] of read('css/art.css').matchAll(/url\('([^']+)'\)/g)) {
    assert.ok(fs.existsSync(path.join(app, 'css', file)), file);
  }
});

test('Die Startseite trennt Erde, Raumhafen und Weltraum-Technik', () => {
  const button = {}, member = { research: { kaffeesamen: true } };
  const view = run('CCResearchView');
  const visits = [];
  env.switchView = (...args) => visits.push(args);
  view.shortcut(button, member);
  assert.match(button.innerHTML, /Forschung auf der Erde.*1 \/ 48/);
  button.onclick();

  for (const it of run('[...getAllResearchItems(), ...RESEARCH_COMBOS]')) member.research[it.id] = true;
  view.shortcut(button, member);
  assert.match(button.innerHTML, /Raumhafen.*0 \/ 3/);
  button.onclick();

  for (const id of run('SPACE_GATE_ITEMS')) member.research[id] = true;
  member.space = { tech: { wt_a3: true } };
  view.shortcut(button, member);
  assert.match(button.innerHTML, /Weltraum-Technik.*1 \/ 42/);
  button.onclick();
  assert.equal(run('_wrTab'), 'tech');
  assert.deepEqual(visits, [['imperium', 'baum'], ['imperium', 'baum'], ['imperium']]);
});

test('Spezialisten, Garnison, Mauerwächter und Herrscher haben 20 eigene Porträts', () => {
  const enemies = run(`[...KRIEGER_SPECIALISTS, ...KRIEGER_GARRISON, KRIEGER_CASTLE_WALL,
    KRIEGER_CASTLE_LORD, ...Object.values(KRIEGER_CITADEL_STATS).filter(e => e.tier.endsWith('_herr'))]`);
  const faces = enemies.map(e => CCArt.portrait(e.tier, 0));
  faces.forEach(face => assert.match(face, /art-guards/));
  assert.equal(new Set(faces).size, 20);
});

test('32 Sonderorte nutzen dieselben Motive auf der Karte und im Dialog, auch nach Eroberung', () => {
  const sites = run('kriegerSpecialSites(81)');
  const status = run('kriegerSiteStatus');
  const sprites = new Set();
  assert.equal(sites.length, 32);
  for (const site of sites) {
    const {def, kind} = site;
    const key = def.key || def.tier;
    const pic = CCArt.picture(key);
    assert.match(pic, kind === 'specialist' ? /art-guards/ : /art-sites/);
    const images = {guards:{naturalWidth:1000,naturalHeight:800},sites:{naturalWidth:640,naturalHeight:960}};
    assert.ok(CCArt.drawSprite({drawImage(img,x,y) {
      const col = (x-1)/(img === images.guards ? 200 : 160);
      const row = (y-1)/(img === images.guards ? 200 : 160);
      const coords = col*100/(img === images.guards ? 4 : 3)+'% '+row*100/(img === images.guards ? 3 : 5)+'%';
      assert.ok(pic.includes('background-position:'+coords), key);
    }},images,key,10,10,20));
    sprites.add(pic);
    assert.equal(status({}, site), '');
    if (kind === 'specialist') {
      assert.equal(status({seals:{[def.gateCulture]:1}},site),'taken');
    } else {
      const state = {wall:1,hex:{}};
      const dd = {[kind === 'castle' ? 'castles' : 'citadels']:{[key]:state}};
      assert.equal(status(dd,site),'open');
      state.lord = 2;
      assert.equal(status(dd,site),'taken');
    }
  }
  assert.equal(sprites.size,32);
});

test('Weltraum hat getrennte Werft- und Hafenstufen sowie Bilder für alle Technologien', () => {
  // Auf main ist das allgemeine Werftbild identisch mit Stufe I.
  const spacePng = id => fs.readFileSync(path.join(app, 'assets/space', id + '.png'));
  assert.ok(spacePng('base_werft').equals(spacePng('base_werft_1')));
  const bases = ['base_station','base_raffinerie','base_kristallreactor','base_erzraffinerie'];
  for (let level=1; level<=3; level++) {
    const space = {yard:{level},base:{level}};
    bases.push('base_werft_' + run('wrYardLevel')({space}), 'base_' + run('wrBaseLevel')({space}));
  }
  const files = bases.map(id => 'assets/space/' + id + '.png');
  for (const {art} of run('SPACE_TECH')) files.push('assets/weltraum/' + art + '.png');
  const unique = new Set();
  for (const file of files) {
    const data = fs.readFileSync(path.join(app,file));
    assert.equal(data.toString('ascii', 1,4), 'PNG', file);
    if (file.startsWith('assets/space/')) {
      assert.ok(!unique.has(data.toString('base64')),file);
      unique.add(data.toString('base64'));
    }
  }
});

test('Vier unterscheidbare Gebäude je Land, sechs Produktionswege, drei Bündnisse und ein Mobil', () => {
  const { WORLD_COUNTRIES, WORLD_BUILDINGS, worldBuildingArt, PRODUCER_TRACKS,
    WORLD_TRACK_ART, ALLIANCE_TYPES } = run('({WORLD_COUNTRIES, WORLD_BUILDINGS, worldBuildingArt, PRODUCER_TRACKS, WORLD_TRACK_ART, ALLIANCE_TYPES})');
  assert.equal(WORLD_COUNTRIES.length, 39);
  for (const { id } of WORLD_COUNTRIES) {
    const images = WORLD_BUILDINGS[id].map(worldBuildingArt);
    assert.equal(images.length, 4, id);
    for (const img of images) assert.match(img, /class="cc-art /, id);
    assert.equal(new Set(images).size, 4, id);
  }
  const tracks = PRODUCER_TRACKS.map(t => CCArt.picture(WORLD_TRACK_ART[t.id]));
  tracks.forEach(img => assert.match(img, /class="cc-art /));
  assert.equal(new Set(tracks).size, 6);
  const icons = [...ALLIANCE_TYPES.map(t => t.id), 'mobil'].map(key => CCArt.picture('trade-' + key));
  icons.forEach(img => assert.match(img, /art-trade/));
  assert.equal(new Set(icons).size, 4);
});

test('Café zeigt jede Ausbaustufe, bei Mengen bleiben Tisch und Barista erkennbar', () => {
  const art = run('cafeItemArt');
  const images = new Set();
  for (const [key, def] of Object.entries(run('({...CAFE_EQUIP,...CAFE_MOEBEL,...CAFE_STAFF})'))) {
    assert.equal(art(key, 0), art(key, 1));
    for (let lvl = 1; lvl <= def.max; lvl++) {
      const img = art(key, lvl);
      assert.match(img, /art-interior/, key);
      if (key === 'tische' || key === 'barista') assert.equal(img, art(key, 1));
      else assert.ok(!images.has(img), key);
      images.add(img);
    }
  }
  assert.equal(images.size, 20);
});

test('Kampfdialoge verbinden die richtige Festung mit ihrer Garnison oder ihrem Herrscher', () => {
  // Eigene Umgebung ohne Browser-Ereignisse oder Zugriff auf einen Spielstand.
  const context = vm.createContext({ CCArt });
  for (const file of ['krieger', 'imperium']) vm.runInContext(read('js/' + file + '.js'), context);
  const { _krFightArt: render, KRIEGER_CASTLES, KRIEGER_CITADELS, kriegerCitadelGrade,
    KRIEGER_GARRISON, KRIEGER_CASTLE_WALL, KRIEGER_CASTLE_LORD } = vm.runInContext(
    '({_krFightArt, KRIEGER_CASTLES, KRIEGER_CITADELS, kriegerCitadelGrade, KRIEGER_GARRISON, KRIEGER_CASTLE_WALL, KRIEGER_CASTLE_LORD})', context);
  for (const castle of KRIEGER_CASTLES) {
    for (const { tier } of [KRIEGER_CASTLE_WALL, ...KRIEGER_GARRISON, KRIEGER_CASTLE_LORD]) {
      const html = render(tier, 0, '', { castleKey: castle.key });
      assert.ok(html.includes(CCArt.picture(castle.key)) && html.includes(CCArt.picture(tier)), tier);
    }
  }
  KRIEGER_CITADELS.forEach(({ key }, i) => {
    const { wall, lord } = kriegerCitadelGrade(i);
    const gate = render(wall, 0, '', { kind: 'cit_wall', citKey: key });
    const leader = render(lord, 0, '', { kind: 'cit_lord', citKey: key });
    assert.ok(gate.includes(CCArt.picture(key)) && !gate.includes('art-guards'), key);
    assert.ok(leader.includes(CCArt.picture(key)) && leader.includes(CCArt.picture(lord)), key);
  });
  const regular = render('t1', 0);
  assert.match(regular, /art-enemies/);
  assert.doesNotMatch(regular, /art-sites|kr-location/);
});

test('Labor, Hafen und Kolonie nutzen dieselben Bilder für Geschütze und Generatoren', () => {
  const { SPACE_TECH, SPACE_TURRETS, SPACE_POWER, SPACE_TECH_ASTE, wrTurretImg, wrTechHtml } =
    run('({SPACE_TECH,SPACE_TURRETS,SPACE_POWER,SPACE_TECH_ASTE,wrTurretImg,wrTechHtml})');
  const html = wrTechHtml({ space: { tech: {}, base: {}, yard: {} } });
  assert.equal(SPACE_TECH.length, 42);
  assert.equal(new Set(SPACE_TECH.map(t => t.art)).size, 42);
  assert.equal((html.match(/<button [^>]+data-wr-techinfo=/g) || []).length, 42);
  for (const t of SPACE_TURRETS) {
    assert.ok(SPACE_TECH.some(item => item.art === t.art), t.key);
    assert.ok(wrTurretImg(t).includes('assets/weltraum/' + t.art + '.png'), t.key);
  }
  for (const t of [...SPACE_TECH_ASTE, ...SPACE_POWER]) {
    const file = 'assets/' + (t.folder || 'space') + '/' + t.art + '.png';
    assert.ok(fs.existsSync(path.join(app, file)), file);
  }
});

test('Alle elf Talente haben Bilder und auf jeder fünften Stufe kommt ein Punkt hinzu', () => {
  const talents = run('KRIEGER_TALENTS');
  assert.equal(talents.length, 11);
  const pictures = new Set();
  for (const {key, level} of talents) {
    const img = CCArt.picture(key);
    assert.match(img, /cc-art/, key);
    pictures.add(img);
    const points = run('kriegerTalentPoints');
    assert.equal(points({ level }), points({ level: level - 1 }) + 1);
  }
  assert.equal(pictures.size, 11);
});

test('85 Erfolge, fünf Kassenstufen und zehn Gruppenziele nutzen lokale Motive', () => {
  const entries = run('ACHIEVEMENTS');
  assert.equal(entries.length, 85);
  for (const { id } of entries) {
    const html = CCArt.achievement(id);
    assert.match(html, /class="cc-art /, id);
    if (id.startsWith('space_')) {
      const match = html.match(/src="(assets\/(?:space|weltraum)\/[^"]+\.png)"/);
      assert.ok(match && fs.existsSync(path.join(app,match[1])), id);
    }
  }
  assert.equal(CCArt.achievement('unbekannt'), '');
  for (const { level } of run('KASSE_LEVELS')) assert.match(CCArt.picture('award-tier' + level), /art-badges/);
  const goals = run('KASSE_GOALS').map(g => CCArt.goal(g.id));
  assert.equal(new Set(goals).size, 10);
  goals.forEach(img => assert.match(img, /class="cc-art /));
});

test('Quiz unterbricht Erfolgsmeldungen und erhält ihre Reihenfolge', () => {
  const timers = new Map(), fields = {}, queue = read('js/app.js');
  const popup = {
    querySelector(key) { return fields[key] ||= {}; },
    classList: { add() { popup.visible = true; }, remove() { popup.visible = false; } }
  };
  let quiz = false, seq = 0;
  const ctx = vm.createContext({
    CCArt,
    document: { getElementById: () => popup, querySelector: () => quiz },
    setTimeout(fn) { timers.set(++seq, fn); return seq; },
    clearTimeout(id) { timers.delete(id); }
  });
  vm.runInContext(queue.slice(queue.indexOf('let _achQueue'), queue.indexOf('// ── State')), ctx);
  const tick = () => {
    const [[id, fn]] = timers;
    timers.delete(id);
    fn();
  };
  ctx.showAchievementPopup({id:'first_cup', name:'Erste Tasse'});
  assert.equal(popup.visible, true);
  quiz = true;
  ctx._pauseAchQueue();
  ctx.showAchievementPopup({id:'space_first', name:'Erster Start'});
  assert.equal(popup.visible, false);
  assert.equal(timers.size, 0);
  quiz = false;
  ctx._drainAchQueue();
  assert.equal(fields['.ach-name'].textContent, 'Erste Tasse');
  tick();
  tick();
  assert.equal(fields['.ach-name'].textContent, 'Erster Start');
  assert.match(fields['.ach-icon'].innerHTML, /assets\/space\/ship_jaeger\.png/);
  tick();
  tick();
  assert.equal(timers.size, 0);
  assert.equal(popup.visible, false);
});

test('Bohnenverkauf bietet nur vorhandene Sorten mit dem tatsächlichen Tagespreis an', () => {
  const { _renderSellSection, producerBeanPrices, producerPerks } =
    run('({_renderSellSection, producerBeanPrices, producerPerks})');
  const m = { id:'lokal', map_data:{ rohstoffe:{} } };
  const stock = m.map_data.rohstoffe;
  assert.equal(_renderSellSection(m), '');
  stock.oeko = 1749.8;
  const one = _renderSellSection(m);
  assert.match(one, /data-prod-sell="oeko"/);
  assert.doesNotMatch(one, /data-prod-sell="std"/);
  stock.std = 2504.3;
  const prices = producerBeanPrices(m.id, producerPerks(m));
  const html = _renderSellSection(m);
  for (const kind of ['oeko','std']) {
    const row = html.split('data-prod-sell="' + kind + '">')[1].split('</button>')[0];
    assert.match(row, /art-coffee/);
    assert.ok(row.includes('+' + Math.round(stock[kind] * prices[kind]) + ' CC'));
  }
});

test('Kaffeemobil zeigt Straßen-, Flug- und Fährsymbol sowie Wartezeit und bekannten Preis', () => {
  const render = run(`(member => {
    _kmMember = member;
    _kmGraph = {cities:{hamburg:{name:'Hamburg'}},adj:{hamburg:[]}};
    for (const kind of ['land','air','sea']) {
      _kmGraph.cities[kind] = {name:kind,dist_rank:2};
      _kmGraph.adj.hamburg.push({to:kind,kind,cost:50,dur:15});
    }
    return kmDestList();
  })`);
  const html = render({coins:100, mobil:{visited:{air:{count:1}},
    edgeCooldown:{'hamburg|sea':new Date(Date.now()+3600000).toISOString()}}});
  for (const id of ['van','anchor','plane','clock','star']) assert.ok(html.includes('ui.svg#'+id));
  assert.match(html, /data-km-go="sea" disabled/);
  assert.match(html, /−30<\/span>/);
  assert.equal((html.match(/−50<\/span>/g) || []).length, 2);
});

test('Weltraum-Kennzahlen nutzen die Originalgrafiken und behalten exakte Bestände', () => {
  const { wrIc, wrHudHtml, wrHudShort, wrFleetPickerHtml, wrWerftHtml } =
    run('({wrIc, wrHudHtml, wrHudShort, wrFleetPickerHtml, wrWerftHtml})');
  const icons = ['atk','def','mine','time','colony','travel','wreck','salvage','help','yield','fleet','yard'];
  for (const id of icons) {
    const file = 'ic_' + id + '.png';
    const png = fs.readFileSync(path.join(app,'assets','space',file));
    assert.equal(png.toString('ascii', 1, 4), 'PNG', file);
    assert.ok(png.readUInt32BE(16) > 0 && png.readUInt32BE(20) > 0, file);
    if (!['fleet','yard'].includes(id)) assert.ok(wrIc(id).includes(file));
  }
  assert.match(wrIc('fleet'), /ic_travel\.png/);
  assert.match(wrIc('yard'), /base_werft\.png/);
  const m = { id:'lokal', research:{}, space:{erz:1298765, kristall:9000, fleets:{home:{ships:{jaeger:2, ernter:1}}}} };
  assert.equal(wrHudShort(m.space.erz), '1,2M');
  assert.match(wrHudHtml(m), /aria-label="Erz · 1\.298\.765"/);
  assert.equal((wrHudHtml(m).match(/class="wr-res"/g) || []).length, 4);
  m.space.plasmoid = 1;
  m.space.quantum = 2;
  const hud = wrHudHtml(m);
  assert.equal((hud.match(/class="wr-res"/g) || []).length, 6);
  for (const img of ['res_erz','res_kristall','res_plasmoid','res_quantum','ic_fleet','ic_colony']) {
    assert.ok(hud.includes(img + '.png'), img);
  }
  assert.match(wrFleetPickerHtml(m), /ic_fleet\.png/);
  assert.match(wrWerftHtml(m), /ic_time\.png/);
});

test('Sechs Café-Rezepte behalten Preis, Kühlungsbedingung und Besitzstatus', () => {
  const { CAFE_REZEPTE, cafeDefaultBranch, _cafeRezeptePanel } =
    run('({CAFE_REZEPTE,cafeDefaultBranch,_cafeRezeptePanel})');
  const b = cafeDefaultBranch();
  const st = {kasse:700, rezepte:{}};
  const cards = () => _cafeRezeptePanel({}, st, b);
  const pictures = new Set();
  for (const id of Object.keys(CAFE_REZEPTE)) {
    const art = CCArt.picture('recipe-' + id);
    assert.match(art, /art-recipes/);
    pictures.add(art);
    assert.ok(cards().includes(art));
  }
  assert.equal(pictures.size, 6);
  assert.match(cards(), /Es fehlen 500 CC/);
  assert.doesNotMatch(cards(), /data-cafe-recipe="coldbrew"/);
  st.kasse = 9000;
  b.equip.kuehlung = 1;
  for (const [id, d] of Object.entries(CAFE_REZEPTE)) {
    assert.ok(cards().includes('data-cafe-recipe="' + id + '" data-cost="' + d.cost + '">'));
    st.rezepte[id] = true;
    assert.ok(!cards().includes('data-cafe-recipe="' + id + '"'));
  }
  assert.equal((cards().match(/cc-rez-owned/g) || []).length, 6);
});

test('Flotten- und Hafenberichte bleiben in Reihenfolge lesbar, auch bei mehreren Rückkehrern', () => {
  const fields = {}, mounted = new Map();
  const document = {
    getElementById: id => mounted.get(id),
    body: { appendChild(box) { mounted.set(box.id, box); } },
    createElement() {
      return {
        setAttribute() {},
        querySelector(key) { return fields[key] ||= {focus() {}}; },
        remove() { mounted.delete(this.id); }
      };
    }
  };
  const ctx = vm.createContext({document, window:{}, console});
  for (const name of ['art','weltraum']) vm.runInContext(read('js/' + name + '.js'), ctx);
  ctx.wrReport({intent:'attack', won:true, planet:'Vega', power:500, enemy:100,
    cc:1450, erz:40, kristall:30, plasmoid:20, quantum:10, shipsLost:1, lost:{jaeger:1}});
  const body = fields['.wr-report-body'];
  assert.match(body.innerHTML, /Sieg über die Wächter von Vega/);
  assert.match(body.innerHTML, /Verluste: 1 Schiff\b/);
  assert.match(body.innerHTML, /1× Jäger/);
  for (const type of ['erz','kristall','plasmoid','quantum']) assert.ok(body.innerHTML.includes('res_'+type+'.png'));
  body.scrollTop = 90;
  ctx.wrWaveReport({won:true, strength:950, defense:1200});
  ctx.wrReport({intent:'attack', recalled:true, planet:'Sol'});
  assert.equal(mounted.size, 1);
  assert.equal(fields['footer span'].textContent, '1 von 3');
  assert.match(body.innerHTML, /Vega/);
  assert.equal(body.scrollTop, 90);
  fields.button.onclick();
  assert.match(body.innerHTML, /Angriff abgewehrt/);
  assert.match(body.innerHTML, /foe_mutterschiff.png/);
  assert.equal(body.scrollTop, 0);
  fields.button.onclick();
  assert.match(body.innerHTML, /Verband zurückgerufen/);
  assert.doesNotMatch(body.innerHTML, /Wächter/);
  assert.equal(fields.button.textContent, 'Schließen');
  fields.button.onclick();
  assert.equal(mounted.size, 0);
});

test('Sternkarte trifft jeden eigenen Verband auf Hin- und Rückflug', () => {
  const { wrTripAt, wrPlanetPos, wrTripLeg, wrClearLayoutCache, setPlanets, restore } = run(`(() => {
    const saved = _wrGalaxy;
    return {wrTripAt, wrPlanetPos, wrTripLeg, wrClearLayoutCache,
      setPlanets: planets => { _wrGalaxy = {planets}; },
      restore: () => { _wrGalaxy = saved; }};
  })()`);
  const planets = [[-2,1],[2,-1],[0,-2],[0,2],[1,-2]].map(([qx,qy], i) => ({
    id:'planet' + i, qx, qy, quadrant:qx + ',' + qy, richness:4
  }));
  const time = ms => new Date(ms).toISOString();
  const trips = planets.map((p, i) => ({id:'f'+i, planetId:p.id,
    startAt:time(0), arriveAt:time(600000), returnAt:time(1800000)}));
  try {
    wrClearLayoutCache();
    setPlanets(planets);
    for (const [now, phase] of [[300000, 'Hinflug'],[1200000, 'Rückflug']]) {
      for (const [i, p] of planets.entries()) {
        const {x,y} = wrPlanetPos(p,320,360,56);
        assert.equal(wrTripAt(trips, (320+x)/2, (360+y)/2, 320,360,56,now)?.id, trips[i].id);
        assert.equal(wrTripLeg(trips[i], now).phase, phase);
        assert.equal(wrTripLeg(trips[i], now).progress, 50);
      }
    }
    assert.equal(wrTripAt(trips, 0,0,320,360,56,300000), null);
    assert.equal(wrTripAt(trips, 320,360,320,360,56,1800000).id, 'f4');
    assert.equal(wrTripLeg(trips[0], 1800000).phase, 'Im Hafen');
  } finally { restore(); wrClearLayoutCache(); }
});

test('Rückruf behält das Kolonieschiff und sperrt weitere Reiseaktionen', () => {
  const { wrTripHtml, wrTripShipsDisplay, wrTripStripHtml } = run('({wrTripHtml, wrTripShipsDisplay, wrTripStripHtml})');
  const m = {id:'lokal', coins:4000, space:{}};
  const time = minutes => new Date(Date.now()+minutes*60000).toISOString();
  const trip = {id:'f3', intent:'colonize', ships:{kolonie:1,jaeger:3},
    startAt:time(-100), arriveAt:time(55), returnAt:time(120)};
  assert.match(wrTripHtml(m,trip), /data-wr-boost="f3"/);
  assert.match(wrTripHtml(m,trip), /data-wr-recall="f3"/);
  assert.match(wrTripStripHtml(m,[trip]), /data-wr-jump="f3"/);
  trip.arriveAt = time(25);
  assert.doesNotMatch(wrTripHtml(m,trip), /data-wr-boost=/);
  trip.arriveAt = time(-1);
  assert.equal(wrTripShipsDisplay(trip).kolonie, 0);
  assert.equal(trip.ships.kolonie, 1);
  trip.recalled = true;
  assert.equal(wrTripShipsDisplay(trip).kolonie, 1);
  const html = wrTripHtml(m,trip);
  assert.match(html, /Rückruf/);
  assert.match(html, /ship_kolonie.png/);
  assert.doesNotMatch(html, /data-wr-(boost|recall|claim)=/);
  trip.returnAt = time(-1);
  assert.match(wrTripHtml(m,trip), /data-wr-claim=/);
});

test('Garnison zeigt dieselbe Reise im Hafen und in der Flotte, auch bei gesperrtem Boost', () => {
  const { wrGarrisonFleetHtml, wrGarrisonHtml } = run('({wrGarrisonFleetHtml, wrGarrisonHtml})');
  const trip = {id:'g2',planetId:'p1',kind:'recall',ships:{jaeger:8,schlachtschiff:2},
    arriveAt:new Date(Date.now()+7200000).toISOString()};
  const m = {id:'lokal',space:{fleets:{},garrison:{p1:{ships:{kutter:2}}},garrisonTrips:[trip]}};
  const p = {id:'p1',ring:2,colony_level:3};
  const views = () => [wrGarrisonFleetHtml(m),wrGarrisonHtml(m,p)];
  for (const html of views()) {
    assert.match(html,/ship_jaeger\.png/);
    assert.match(html,/data-wr-gareta="g2"/);
    assert.match(html,/data-wr-boost="g2"/);
    assert.match(html,/ship_schlachtschiff.png/);
    assert.match(html,/300 CC\/Tag/);
    assert.doesNotMatch(html,/data-wr-garsend/);
  }
  trip.arriveAt = new Date(Date.now()+1200000).toISOString();
  for (const html of views()) assert.doesNotMatch(html,/data-wr-boost=/);
  m.space.fleets.mothballed = {jaeger:1};
  assert.match(wrGarrisonFleetHtml(m), /data-wr-garpull="p1"\s+disabled/);
  assert.doesNotMatch(wrGarrisonHtml(m,p),/300 CC\/Tag/);
});

test('Abbau und Bergung haben getrennte Ziele, Frachtraum und keine automatische Buchung', () => {
  const { wrRoutePanelHtml, wrRoutesHtml } = run('({wrRoutePanelHtml,wrRoutesHtml})');
  const p = {id:'a',resource_type:'erz',richness:5,wreck_left:5500,cleared_by:'ich'};
  const a = {planetId:'a',type:'erz',richness:5,count:3,kutter:1,lastClaim:new Date().toISOString()};
  const m = {id:'ich',space:{routes:{a,'a:w':{...a,mode:'wreck',count:4}},fleets:{home:{ships:{kutter:12345}}}}};
  const html = wrRoutePanelHtml(m,p);
  assert.match(html,/data-wr-panel="a"/);
  assert.match(html,/ship_berger\.png/);
  assert.match(html,/data-wr-panel="a:w"/);
  assert.match(html,/20 von 60 benötigten Einheiten/);
  assert.match(html,/data-wr-fill="a" data-count="3"/);
  assert.doesNotMatch(html,/data-wr-routeset=/);
  assert.equal(a.kutter,1);
  a.kutter = 0;
  assert.match(wrRoutesHtml(m),/Planet noch nicht geladen/);
  assert.doesNotMatch(wrRoutesHtml(m),/Feld abgetragen|data-wr-edit-route=/);
  p.wreck_left = 0;
  assert.doesNotMatch(wrRoutePanelHtml(m,p),/data-wr-panel="a:w"/);
  assert.match(wrRoutePanelHtml(m,p),/data-wr-routeset="a:3:res:3"/);
});

test('Nur offene fremde Hilferufe bieten eine Verstärkung an, die Frist sperrt den Versand', () => {
  const { render, tick, restore } = run(`(() => {
    const waves = _wrAllWaves, helpers = _wrHelp;
    return {
      render(list) {
        _wrAllWaves = list;
        _wrHelp = [{wave_id:'schon', helper_id:'ich', power:20}];
        return wrHelpCallsHtml({id:'ich'});
      },
      tick:wrTickHelp,
      restore() { _wrAllWaves = waves; _wrHelp = helpers; }
    };
  })()`);
  const w = {id:'offen',member_id:'andere',strength:950,help_open:true,
    arrive_at:new Date(Date.now()+60000).toISOString()};
  try {
    const html = render([w,{...w,id:'schon'},{...w,id:'meins',member_id:'ich'},
      {...w,id:'alt',arrive_at:new Date(0).toISOString()},{...w,id:'zu',help_open:false}]);
    assert.match(html,/ic_help\.png/);
    assert.match(html,/Du hilfst/);
    assert.deepEqual(html.match(/data-wr-help="[^"]+"/g), ['data-wr-help="offen"']);
    const send = {disabled:false};
    const clock = {dataset:{wrHelpEnd:'0'},closest:()=>({querySelector:()=>send})};
    tick({querySelectorAll:()=>[clock]});
    assert.equal(clock.textContent,'Zeit abgelaufen');
    assert.equal(send.disabled,true);
    assert.equal(render([]),'');
  } finally { restore(); }
});

test('Nur die eigene Kolonie zeigt die Verteidigungsansicht mit Garnison', () => {
  const { wrPlanetDefHtml } = run('({wrPlanetDefHtml})');
  const m = {id:'ich',space:{tech:{},fleets:{home:{ships:{}}}}};
  const p = {id:'a',colonized_by:'ich',cleared_by:'ich',resource_type:'erz',ring:1,
    quadrant:'1,0',colony_level:2,richness:3,turrets:{}};
  const html = wrPlanetDefHtml(m,p);
  assert.match(html,/ic_colony\.png/);
  assert.match(html,/data-wr-garmode="garrison"/);
  assert.match(html,/data-wr-pbuild="a:colony_upgrade"/);
  assert.equal(wrPlanetDefHtml(m,{...p,colonized_by:'andere'}),'');
});

test('Abbau, Frachtraum und Bergung bleiben auch am selben Planeten getrennt erreichbar', () => {
  const { setup, restore } = run(`(() => {
    const galaxy = _wrGalaxy, member = _wrMember;
    return {
      setup(m,p) {
        _wrGalaxy = {planets:[p]};
        _wrMember = m;
        return wrRoutesHtml(m);
      },
      restore() { _wrGalaxy = galaxy; _wrMember = member; }
    };
  })()`);
  const a = {name:'Test',planetId:'a',type:'quantum',count:3,kutter:0,richness:4,lastClaim:new Date().toISOString()};
  const m = {id:'ich',space:{tech:{},routes:{a,'a:w':{...a,mode:'wreck'}}}};
  const p = {id:'a',cleared_by:'ich',ring:2,quadrant:'2,0',wreck_left:6000};
  try {
    const html = setup(m,p);
    assert.match(html,/data-wr-edit-route="a">Kutter zuweisen/);
    assert.match(html,/data-wr-edit-route="a:w">Bergung anpassen/);
    p.wreck_left = 0;
    const empty = setup(m,p);
    assert.match(empty,/Feld abgetragen/);
    assert.doesNotMatch(empty,/data-wr-edit-route="a:w"/);
  } finally { restore(); }
});

test('Auftragswechsel füllt alte Plätze sofort und zeichnet keinen späteren Reiter neu', async () => {
  const saved = [];
  let finish, panel, renders = 0;
  const member = {id:'ich', space:{}, map_data:{wrTasks:{active:[
    {id:'bleibt',tpl:'k_frei3',base:2}, {id:'alt',tpl:'nicht_mehr_im_katalog'}, null
  ], done:[]}}};
  const document = {
    createElement:()=>({addEventListener(){}}),
    getElementById:()=>null, head:{appendChild(){}},
    querySelector:()=>({appendChild(box){panel = box;}})
  };
  const ctx = vm.createContext({document, currentUserData:member, console:{info(){},warn:console.warn},
    WR_TABS:[], _wrTab:'aufgaben', wrLive:()=>({}), wrStatsOf:()=>({}), wrRender:()=>renders++,
    DB:{fetchMemberMapData:async()=>member.map_data,
      updateMapData:(id,data)=>new Promise(resolve=>{saved.push(data);finish=resolve;})}});
  ctx.window = ctx;
  vm.runInContext(read('js/weltraum_aufgaben.js'),ctx);
  ctx.wrRender();
  assert.equal(panel.innerHTML.match(/class="wrt-card/g).length,3);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(saved.length,1);
  assert.equal(saved[0].wrTasks.active[0].id,'bleibt');
  assert.equal(saved[0].wrTasks.active[0].base,2);
  assert.equal(new Set(saved[0].wrTasks.active.map(a=>a.tpl)).size,3);
  ctx._wrTab='log';
  finish();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(renders,1);
  assert.equal(member.map_data.wrTasks.active.length,3);
});

test('Nur das aktuelle Protokoll zeigt Ergebnisse, Fehler und leere Listen bleiben unterscheidbar', async () => {
  const retry = {};
  let el = {querySelector:()=>retry}, answer;
  const ctx = vm.createContext({window:{},document:{getElementById:()=>el},
    DB:{fetchMessages:()=>new Promise(resolve=>{answer=resolve;})}});
  vm.runInContext(read('js/weltraum.js'),ctx);
  const old = el, first = ctx.wrLoadProtokoll(), late = answer;
  el = {querySelector:()=>retry};
  const second = ctx.wrLoadProtokoll();
  answer([]); await second;
  late([{message:'[[wr]] alt'}]); await first;
  assert.doesNotMatch(old.innerHTML,/\[\[wr\]\] alt/);
  assert.match(el.innerHTML,/Noch keine Einträge/);
  ctx.DB.fetchMessages = async()=>{throw new Error('offline');};
  await ctx.wrLoadProtokoll();
  assert.match(el.innerHTML,/Erneut laden/);
  assert.doesNotMatch(el.innerHTML,/Noch keine Einträge/);
  ctx.DB.fetchMessages = async()=>[...Array.from({length:85},(_,i)=>({message:'[[wr]] Nr. '+i})),null,{message:'Chat'}];
  await retry.onclick();
  assert.equal(el.innerHTML.match(/class="wr-log-row"/g).length,80);
  assert.ok(el.innerHTML.indexOf('Nr. 84') < el.innerHTML.indexOf('Nr. 83'));
  assert.doesNotMatch(el.innerHTML,/Nr\. 4<|>Chat</);
});

test('Kolonie zeigt fehlende Abbautechnik und für ein Geschützwrack nur Reparatur', () => {
  const {wrPlanetDefHtml, SPACE_TURRETS} = run('({wrPlanetDefHtml, SPACE_TURRETS})');
  for(const [type,tech,amount] of [['quantum','wt_f5',3],['plasmoid','wt_e7',5]]) {
    const m = {id:'ich',space:{tech:{wt_e10:true},fleets:{home:{ships:{}}}}};
    const p = {id:'a',colonized_by:'ich',cleared_by:'ich',resource_type:type,ring:2,
      quadrant:'2,0',colony_level:1,richness:5,turrets:{g0:{type:SPACE_TURRETS[0].key,level:2,wreck:true}}};
    const locked = wrPlanetDefHtml(m,p);
    const value = html => html.match(/class="wr-pdef-val">([\s\S]*?)<\/div>/)[1];
    assert.match(value(locked),/Benötigt/);
    assert.match(locked,/data-wr-repair="a:g0"/);
    assert.doesNotMatch(locked,/data-wr-pturret="a:[^"]*:g0/);
    m.space.tech[tech] = true;
    assert.ok(value(wrPlanetDefHtml(m,p)).endsWith(' '+amount+'/Tag'));
  }
});

test('Bergung nennt Minuten für kleine Reste und zählt bereitliegende Mengen nur einmal', () => {
  const {wrRouteModeHtml} = run('({wrRouteModeHtml})');
  const p = {id:'a',ring:2,wreck_left:1};
  const route = {mode:'wreck',count:4,lastClaim:new Date().toISOString()};
  const m = {space:{routes:{'a:w':route},fleets:{home:{ships:{}}}}};
  assert.match(wrRouteModeHtml(m,p,'wreck'),/leer in 14 Min/);
  route.lastClaim = new Date(Date.now()-86400000).toISOString();
  const ready = wrRouteModeHtml(m,p,'wreck');
  assert.match(ready,/Restbestand: <strong>0/);
  assert.match(ready,/Zur Abholung bereit: <strong>1/);
  assert.doesNotMatch(ready,/leer in/);
});

test('Inaktive Reiter laden keine Werft oder Forschung, die Flugleiste läuft weiter', () => {
  const panel = {}, strip = {}, trip = {id:'a',intent:'scout',ships:{sonde:1},
    startAt:new Date(Date.now()-120000), arriveAt:new Date(Date.now()-5000), returnAt:new Date(Date.now()+90000)};
  const document = {getElementById:()=>null, querySelector:()=>null, querySelectorAll:()=>[]};
  const ctx = vm.createContext({window:{},document,panel,trip,console});
  for (const n of ['art','weltraum']) vm.runInContext(read('js/'+n+'.js'), ctx);
  panel.querySelectorAll = q=>q==='[data-wr-jump]' ? [{dataset:{wrJump:'a',phase:'Hinflug'}}] : [];
  panel.querySelector = q=>q==='.wr-tripstrip' ? strip : null;
  vm.runInContext(`
    _wrEl=panel;
    _wrGalaxy={planets:[],revealed:{}};
    _wrMember={id:'ich',space:{fleets:{home:{ships:{}},away:{trips:[trip]}}}};
    _wrTab='stats';
    wrRender();
    wrTickTrip(trip,Date.now());
  `,ctx);
  assert.match(panel.innerHTML,/id="wr-canvas"/);
  assert.doesNotMatch(panel.innerHTML,/data-wr-techinfo|data-wr-tripcard|class="wr-yard-scene"/);
  assert.match(strip.outerHTML,/data-phase="Rückflug"/);
  vm.runInContext("wrSetTab('flotten')",ctx);
  assert.match(panel.innerHTML,/data-wr-tripcard="a"/);
  vm.runInContext("wrSetTab('tech')",ctx);
  assert.match(panel.innerHTML,/data-wr-techinfo/);
});
