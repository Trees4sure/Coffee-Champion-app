// Sechs spielbare Pfade plus der vollständige Katalog. Keine eigenen Kaufregeln.
// Die Darstellung merkt sich nur den zuletzt geöffneten Pfad in dieser Sitzung.
const CCResearchView = (() => {
  let page = 0;
  let mode = 'paths';
  let selected = '';
  const extras = {
    anbau: ['kaffeepflanze', 'biogarten'],
    technik: ['fahrende_roesterei', 'ki_kaffee_genie'],
    handwerk: ['eigene_tasse', 'barista_kunstwerk'],
    mobilitaet: ['fahrender_haendler', 'weltkonzern'],
    natur: ['kaffeepflanze', 'bio_zertifikat'],
    gastronomie: ['biogarten', 'natur_cafe']
  };
  const labels = { paths: 'Pfade', all: 'Stufen', combos: 'Kombinationen', space: 'Weltraum' };

  function mount(el, research) {
    const paths = Object.entries(RESEARCH_PATHS);
    const all = [...getAllResearchItems(), ...RESEARCH_COMBOS];
    const byId = new Map(all.map(it => [it.id, it]));
    const missing = it => (it.requires || []).filter(key => !research[key]);
    const status = it => research[it.id] ? 'done' : missing(it).length ? 'locked' : 'ready';
    const cost = it => it.cost ? _impCostHtml(it.cost) : 'Gratis';
    const tier = it => it.tier ? 'T' + it.tier : 'Kombi';
    const stamp = {done: 'check', ready: 'star', locked: 'lock'};
    const words = {done: 'Erforscht', ready: 'Erforschbar', locked: 'Gesperrt'};
    const badge = s => `<i class="path-seal ${s}">${ccIcon(stamp[s])}</i>`;
    const legend = Object.entries(words).map(([s, label]) => `<span>${badge(s)}${label}</span>`).join('');
    const effect = it => [it.perCup && '+' + it.perCup.toLocaleString('de-DE') + ' CC je Tasse',
      it.perDay && '+' + it.perDay.toLocaleString('de-DE') + ' CC pro Tag'].filter(Boolean).join(' · ');
    const tabs = Object.entries(labels).map(([k, label]) =>
      `<button type="button" aria-pressed="${k === mode}" data-catalog="${k}">${label}</button>`).join('');
    el.innerHTML = `<div class="catalog-nav">${tabs}</div><div class="catalog-body"></div>`;
    const body = el.querySelector('.catalog-body');

    function details(it) {
      const unmet = missing(it);
      const note = it.desc || ({
        erstes_cafe: 'Schaltet den Café-Simulator frei.',
        iot_roester: 'Verdoppelt den Forschungsbonus pro Tasse.',
        sensorik: 'Schaltet einen weiteren Titel frei.',
        wildnis_camp: 'Schaltet das Zen-Design frei.',
        weltreise: 'Steigert die Forschungserträge um 50 %.',
        lim_edition: 'Erhöht den Achievement-Bonus um 25 %.',
        kunstobjekt: 'Erhöht den Achievement-Bonus um 50 %.'
      })[it.id];
      const next = all.filter(t => t.requires?.includes(it.id) && !research[t.id]);
      const needs = unmet.map(k => byId.get(k)?.name || k).join(', ');
      return `<div class="path-info" aria-live="polite">
        <div class="path-kicker">${it.tier ? 'Stufe ' + it.tier + ' · ' + TIER_NAMES[it.tier].name : 'Kombination'}</div>
        <div class="path-name"><strong>${_esc2(it.name)}</strong><span>${effect(it)}</span></div>
        ${note ? `<p>${_esc2(note)}</p>` : ''}
        ${research[it.id] ? `<p class="path-earned">${ccIcon('check')} Erforscht</p>` :
            unmet.length ? `<p>${ccIcon('lock')} Noch erforderlich · ${_esc2(needs)}</p>` :
            `<button class="cc-buy-btn" data-buy="${it.id}">${it.cost ? 'Erforschen' : 'Freischalten'} <span>${cost(it)}</span></button>`}
        ${next.length ? `<p>Danach möglich · ${_esc2(next.map(t => t.name).join(', '))}</p>` : ''}
      </div>`;
    }

    function drawPath() {
      const [key, path] = paths[page];
      const items = [...path.items, ...(extras[key] || []).map(k => byId.get(k)).filter(Boolean)];
      const ids = new Set(items.map(it => it.id));
      // Nach Abhängigkeiten anordnen. Pfadfremde Voraussetzungen stehen im Detail.
      const depths = new Map();
      function depth(it) {
        if (depths.has(it.id)) return depths.get(it.id);
        const parents = (it.requires || []).filter(k => ids.has(k));
        const d = Math.max(0, ...parents.map(k => depth(byId.get(k)) + 1));
        depths.set(it.id, d);
        return d;
      }
      const rows = [];
      for (const it of items) (rows[depth(it)] ||= []).push(it);
      const current = items.find(it => it.id === selected) ||
        rows.flat().find(it => status(it) === 'ready') || items.find(it => !research[it.id]) || items[0];
      selected = current.id;
      const node = it => `<button type="button" data-node="${it.id}" class="path-node ${status(it)}"
          aria-pressed="${it.id === selected}" aria-label="${_esc2(it.name)}, ${words[status(it)]}">
        <span class="path-rim">${CCArt.picture(it.id, it.icon)}<span class="path-tier">${tier(it)}</span>${badge(status(it))}</span>
        <span class="path-label">${_esc2(it.name)}</span>${research[it.id] ? '' : `<small>${cost(it)}</small>`}
      </button>`;
      body.innerHTML = `<section class="path-land ${key}">
        <div class="path-head">
          <button type="button" data-step="-1" aria-label="Vorheriger Pfad">‹</button>
          <div><div class="path-kicker">Pfad ${page + 1} von ${paths.length}</div><h2>${path.name}</h2></div>
          <button type="button" data-step="1" aria-label="Nächster Pfad">›</button>
        </div>
        <div class="path-legend">${legend}</div>
        <div class="path-chart">
          <svg aria-hidden="true" class="path-links"></svg>
          ${rows.map(row => `<div class="path-row">${row.map(node).join('')}</div>`).join('')}
        </div>
        <div class="path-panel">${details(current)}</div>
      </section>`;
      const chart = body.querySelector('.path-chart');
      const nodes = [...chart.querySelectorAll('[data-node]')];
      const coords = new Map(nodes.map(btn => [btn.dataset.node, btn.querySelector('.path-rim')]));
      // Nur Verbindungen zu echten Voraussetzungen, auch wenn ein Label umbricht.
      function link() {
        const rect = chart.getBoundingClientRect();
        const point = k => {
          const r = coords.get(k).getBoundingClientRect();
          return [r.left - rect.left + r.width/2, r.top - rect.top + r.height/2];
        };
        const edges = [];
        for (const it of items) for (const p of it.requires || []) {
          if (!coords.has(p)) continue;
          const [x,y] = point(p), [u,v] = point(it.id), mid = (y + v) / 2;
          const d = `M${x} ${y} C${x} ${mid+25} ${u} ${mid-10} ${u} ${v}`;
          edges.push(`<path class="rim" d="${d}"/><path class="${research[p] ? 'lit' : 'dim'}" d="${d}"/>`);
        }
        chart.querySelector('svg').innerHTML = edges.join('');
      }
      link();
      if (typeof ResizeObserver === 'function') {
        const ro = new ResizeObserver(() => chart.isConnected ? link() : ro.disconnect());
        ro.observe(chart);
      }
      chart.onclick = e => {
        const btn = e.target.closest('[data-node]');
        if (!btn) return;
        selected = btn.dataset.node;
        nodes.forEach(n => n.setAttribute('aria-pressed', n === btn));
        body.querySelector('.path-panel').innerHTML = details(byId.get(selected));
      };
    }

    function render() {
      el.querySelectorAll('[data-catalog]').forEach(n => n.setAttribute('aria-pressed', n.dataset.catalog === mode));
      if (mode === 'paths') drawPath();
      else if (mode === 'space') body.innerHTML = _buildWeltraumZweig(research);
      else body.innerHTML = _buildForschungsbaum(research, mode);
    }
    el.querySelector('.catalog-nav').onclick = e => {
      const b = e.target.closest('[data-catalog]');
      if (b) { mode = b.dataset.catalog; render(); }
    };
    body.onclick = e => {
      const b = e.target.closest('[data-step]');
      if (!b) return;
      page = (page + Number(b.dataset.step) + paths.length) % paths.length;
      selected = '';
      drawPath();
      body.querySelector(`[data-step="${b.dataset.step}"]`).focus({preventScroll:true});
    };
    render();
  }
  // Auf der Rangliste jeweils die aktive Phase zählen, ohne eigene Freischaltregeln.
  function shortcut(button, member) {
    const r = member.research || {};
    const earthDone = isAllResearchComplete(r);
    const inSpace = earthDone && spaceBranchComplete(r);
    const items = inSpace ? SPACE_TECH : earthDone ? SPACE_RESEARCH : [...getAllResearchItems(), ...RESEARCH_COMBOS];
    const done = items.filter(item => inSpace ? wrHasTech(member, item.key) : r[item.id]).length;
    const label = inSpace ? 'Weltraum-Technik' : earthDone ? 'Raumhafen' : 'Forschung auf der Erde';
    button.innerHTML = `${earthDone ? ccIcon('rocket') : CCArt.picture('kaffeepflanze')}
      <span class="research-count">${label}<span>${done} / ${items.length}</span>
        <span class="research-meter"><i style="width:${100 * done / items.length}%"></i></span>
      </span><span aria-hidden="true">›</span>`;
    button.onclick = () => {
      if (inSpace) {
        _wrTab = 'tech';
        switchView('imperium');
      } else {
        mode = earthDone ? 'space' : 'paths';
        switchView('imperium', 'baum');
      }
    };
  }
  return { mount, shortcut };
})();
