// Start: node --test tests/*.test.js
// Lädt die echten Dateien und ersetzt nur die Datenbank durch eine im Speicher.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const JS = path.join(__dirname, '..', 'app', 'js');
const G = 'g1', M = 'm1', H = 3600e3;
const vor = h => new Date(Date.now() - h * H).toISOString();

function app(db, { noDelete = [], payFails = false } = {}) {
  const get = (r, k) => k.includes('->>') ? (r[k.split('->>')[0]] || {})[k.split('->>')[1]] ?? null : r[k];
  const from = t => {
    const f = []; let op = 'select', val, one = false, lim = 1e9;
    const run = () => {
      const all = db[t]; if (!all) return { data: null, error: { code: '42P01', message: 'fehlt' } };
      let hit = all.filter(r => f.every(([k, v]) => get(r, k) === v));
      if (op === 'delete') { if (noDelete.includes(t)) hit = []; db[t] = all.filter(r => !hit.includes(r)); }
      if (op === 'update') hit.forEach(r => Object.assign(r, structuredClone(val)));
      if (op === 'upsert') { const o = all.find(r => r.group_id === val.group_id); o ? Object.assign(o, structuredClone(val)) : all.push(structuredClone(val)); }
      const d = structuredClone(hit.slice(0, lim));
      return { data: one ? d[0] || null : d, error: null };
    };
    const q = new Proxy({}, { get: (_, k) => {
      if (k === 'then') return (a, b) => Promise.resolve().then(run).then(a, b);
      return (...x) => {
        if (k === 'eq' || k === 'is') f.push(x);
        if (['delete', 'update', 'upsert'].includes(k)) { op = k; val = x[0]; }
        if (k === 'single' || k === 'maybeSingle') one = true;
        if (k === 'limit') lim = x[0];
        return q;
      };
    } });
    return q;
  };
  const rpc = async (n, p) => {
    if (n === 'add_coins') { if (payFails) return { data: null, error: { message: 'x' } }; db.members.find(m => m.id === p.p_member_id).coins += p.p_amount; }
    if (n === 'save_map_data') db.members.find(m => m.id === p.p_member_id).map_data = structuredClone(p.p_map_data);
    return { data: n === 'get_member_country_ranks' ? [] : null, error: null };
  };
  const c = vm.createContext({ window: { supabase: { createClient: () => ({ from, rpc }) } }, SUPABASE_URL: '', SUPABASE_ANON_KEY: '',
    console: { ...console, warn() {}, error() {} }, structuredClone, setTimeout });
  for (const n of ['research.js', 'db.js']) vm.runInContext(fs.readFileSync(path.join(JS, n), 'utf8'), c);
  const DB = vm.runInContext('DB', c); DB.init(); DB.setGroup(G); return DB;
}
const spieler = (x = {}) => ({ id: M, group_id: G, name: 'Test', coins: 50, research: {}, cosmetics: {}, map_data: {}, join_date: vor(240).slice(0, 10), ...x });
const volleKasse = () => ({ group_id: G, balance: 50000, contributions: { alt: 50000 }, unlocked_goals: { kaffeesatellit: {}, wbc: {} } });

test('Reset leert die Gruppenkasse auch, wenn Löschen dort nicht erlaubt ist', async () => {
  const db = { members: [spieler()], group_treasury: [volleKasse()], world_producer_tracks: [{ group_id: G }, { group_id: 'andere' }] };
  const DB = app(db, { noDelete: ['group_treasury'] });
  assert.deepEqual([...await DB.resetGroup()], []);
  assert.equal(db.members.length, 0);
  assert.equal(db.world_producer_tracks.length, 1, 'fremde Gruppe bleibt');
  db.members.push(spieler({ cosmetics: { lastPassiveClaim: vor(24) } }));
  assert.equal(await DB.claimPassive(M), 0, 'kein Einkommen aus der alten Kasse');
});
test('Reset nennt Tabellen, in denen etwas stehen bleibt', async () => {
  const db = { members: [spieler()], group_treasury: [], world_buildings: [{ group_id: G }] };
  assert.deepEqual([...await app(db, { noDelete: ['world_buildings'] }).resetGroup()], ['world_buildings']);
});
test('Erste Tages-Forschung wird nicht rückwirkend ab Beitritt bezahlt', async () => {
  const db = { members: [spieler()], group_treasury: [] }, DB = app(db);
  await DB.claimPassive(M);
  db.members[0].research = { wasserquelle: true };
  assert.equal(await DB.claimPassive(M), 0); assert.equal(db.members[0].coins, 50);
});
test('Ohne Einkommen läuft die Uhr mit', async () => {
  const db = { members: [spieler({ cosmetics: { lastPassiveClaim: vor(200) } })], group_treasury: [] }, DB = app(db);
  await DB.claimPassive(M);
  db.members[0].research = { wasserquelle: true };
  assert.equal(await DB.claimPassive(M), 0);
});
test('Normale Auszahlung: 24 Stunden Wasserquelle = 1 CC, Kosmetik bleibt', async () => {
  const db = { members: [spieler({ research: { wasserquelle: true }, cosmetics: { lastPassiveClaim: vor(24), trophies: 3 } })], group_treasury: [] };
  assert.equal(await app(db).claimPassive(M), 1);
  assert.equal(db.members[0].coins, 51); assert.equal(db.members[0].cosmetics.trophies, 3);
});
test('Zwei Geräte gleichzeitig: nur eine Auszahlung', async () => {
  const db = { members: [spieler({ research: { wasserquelle: true }, cosmetics: { lastPassiveClaim: vor(24) } })], group_treasury: [] };
  await Promise.all([app(db).claimPassive(M), app(db).claimPassive(M)]);
  assert.equal(db.members[0].coins, 51);
});
test('Gutschrift scheitert: Zeit geht nicht verloren', async () => {
  const alt = vor(24), db = { members: [spieler({ research: { wasserquelle: true }, cosmetics: { lastPassiveClaim: alt } })], group_treasury: [] };
  assert.equal(await app(db, { payFails: true }).claimPassive(M), 0);
  assert.equal(db.members[0].cosmetics.lastPassiveClaim, alt);
});
