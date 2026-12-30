// Nur Darstellung. IDs aus dem Spiel bleiben die Quelle für alle Grafiken.
function ccIcon(name) {
  return `<svg class="cc-icon" aria-hidden="true"><use href="assets/art/ui.svg#${name}"/></svg>`;
}

const CCArt = (() => {
  const sheets = {
    coffee: [4, 3, [
      'kaffeesamen', 'wasserquelle', 'kaffeepflanze', 'duengemittel',
      'biogarten', 'kaffeegarten', 'erzeugerkonzession', 'kaffeekette',
      'popup_stand', 'kiosk', 'erstes_cafe', 'natur_cafe'
    ]],
    workshop: [6, 5, [
      'handmuehle', 'thermometer', 'el_muehle', 'siebtraeger', 'roestmaschine', 'halbautomatik',
      'iot_roester', 'ton', 'toepferei', 'kunstbuch', 'lim_edition', 'kunstobjekt',
      'fahrradkurier', 'rollwagen', 'kaffeemobil', 'lieferwagen', 'lieferflotte', 'logistikzentrum',
      'kompost', 'kaffee_buch', 'barista_kurs', 'regenwasser', 'sensorik', 'wildnis_camp',
      'weltreise', 'online_shop', 'plantage', 'exportplantage', 'ki_kaffee_genie', 'weltkonzern'
    ]],
    gear: [4, 4, [
      'weapon', 'armor', 'talisman', 'feet', 'espresso', 'latte', 'coldbrew', 'mokka',
      'scan', 'welthandelslizenz', 'estate', 'balloon', 'torch', 'lantern', 'pack', 'chart'
    ]],
    buildings: [4, 4, [
      'kaffeeplantage', 'oekodorf', 'sammelhuette', 'toepferei',
      'serverraum', 'steinbruch', 'wasserquelle', 'wassermuehle',
      'handelshafen', 'roesterei', 'cafe', 'aktenlager',
      'verpackungsfabrik', 'logistikzentrum', 'aussichtsturm', 'baustelle'
    ].map(key => 'build-' + key)],
    tools: [6, 4, [
      'pferd_mount', 'pegasus_mount', 'greif_mount', 'dino_mount', 'falke_mittelalter', 'pudel_europa',
      'kamel_orient', 'lama_suedamerika', 'kaffeeglas_scan', 'wirbelsud_scan', 'orakel_scan', 'bohrer',
      'ramme_siege', 'katapult_siege', 'trebuchet_siege', 'moerser_siege', 'granate', 'waage',
      'rapier', 'saebel', 'keule', 'bogen', 'dolch', 'armbrust'
    ]],
    vestments: [4, 4, [
      'wams', 'kaftan', 'kettenhemd', 'umhang', 'tarnumhang', 'mantel', 'reitstiefel', 'sandalen',
      'siegelring', 'basaramulett', 'sonnenscheibe', 'feder', 'kompass', 'streitkolben', 'entermesser', 'schuhe'
    ]],
    enemies: [6, 4, [
      't1-0','t1-1','t1-2','t2-0','t2-1','t2-2',
      't3-0','t3-1','t3-2','t4-0','t4-1','t4-2',
      't5-0','t5-1','t5-2','t6-0','t6-1','t6-2',
      't7-0','t7-1','t7-2','boss-0','gate','lord'
    ]]
  };
  const sprites = new Map();
  for (const [file, [cols, rows, ids]] of Object.entries(sheets)) {
    ids.forEach((key, index) => sprites.set(key, {file, cols, rows, index}));
  }
  const alias = {
    eigene_tasse: 'espresso', fahrende_roesterei: 'kaffeemobil', bio_zertifikat: 'erzeugerkonzession',
    barista_kunstwerk: 'lim_edition', fahrender_haendler: 'rollwagen',
    ristretto_doppio: 'espresso', karamell: 'latte', siege: 'gate',
    degen: 'rapier', fernrohr: 'kaffeeglas_scan', wurfmesser: 'dolch', kriegsbogen: 'bogen',
    goldscheibe: 'sonnenscheibe', wesiramulett: 'basaramulett', siegel: 'siegelring',
    adelssiegel: 'siegelring', lamellen: 'kettenhemd', robe: 'kaftan', seestiefel: 'reitstiefel',
    walking_boots: 'schuhe', trail_runner: 'feet', coffee_nose: 'kaffeeglas_scan',
    compass: 'kompass', old_map: 'chart', thermos: 'espresso', backpack: 'pack',
    ruestung_mittelalter_t1: 'kettenhemd'
  };
  function picture(key, fallback = '') {
    const s = sprites.get(key) || sprites.get(alias[key]);
    if (!s) return fallback;
    const {file, cols, rows, index} = s;
    const x = (index % cols) * 100 / (cols - 1);
    const y = Math.floor(index / cols) * 100 / (rows - 1);
    return `<i class="cc-art art-${file}" aria-hidden="true" style="background-size:${cols*100}% ${rows*100}%;background-position:${x}% ${y}%"></i>`;
  }
  function portrait(tier, flavor, fallback) {
    return picture(tier + '-' + flavor, fallback);
  }
  function equipment(item, slot = item?.slot) {
    if (!item) return picture(slot);
    const kind = item.key.split('_')[0];
    return picture(item.key) || picture(kind) || picture(slot, item.icon);
  }
  function drawBuilding(ctx, image, key, x, y, size) {
    const s = sprites.get('build-' + key);
    return !!s && CCScene.cell(ctx, image, s.cols, s.rows, s.index, x, y, size);
  }
  return { picture, portrait, equipment, drawBuilding };
})();

// Ein Bild pro Datei. Während des Ladens zählt nur der neueste Ausschnitt des Canvas.
const CCScene = (() => {
  const sheets = new Map(), pending = new WeakMap();
  function load(canvas, files, repaint) {
    const images = {};
    let waiting = false;
    for (const key of files) {
      if (!sheets.has(key)) {
        const image = new Image();
        const ready = new Promise(resolve => { image.onload = image.onerror = resolve; });
        sheets.set(key, { image, ready });
        image.src = 'assets/art/' + key + '.webp';
      }
      const {image} = sheets.get(key);
      if (!image.complete) waiting = true;
      else if (image.naturalWidth) images[key] = image;
    }
    if (waiting) {
      if (!pending.has(canvas)) {
        Promise.all(files.map(key => sheets.get(key).ready)).then(() => {
          const latest = pending.get(canvas);
          pending.delete(canvas);
          if (canvas.isConnected && latest) latest();
        });
      }
      pending.set(canvas, repaint);
    }
    return images;
  }
  function cell(ctx, image, cols, rows, index, x, y, size) {
    if (!image) return false;
    const w = image.naturalWidth / cols, h = image.naturalHeight / rows;
    ctx.drawImage(image, index % cols * w + 1, Math.floor(index / cols) * h + 1,
      w - 2, h - 2, x - size/2, y - size/2, size, size);
    return true;
  }
  return { load, cell };
})();
