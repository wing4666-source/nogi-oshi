// NOGI OSHI — 聖地巡礼マップ（乃木坂46）
// 地図(Leaflet/OSM)・オフライン簡易SVGマップ・現在地から近い順・訪問記録(IndexedDB写真)・制覇率/バッジ・モデルコース
(function () {
  'use strict';

  const PLACES = Array.isArray(window.PILGRIMAGE_PLACES) ? window.PILGRIMAGE_PLACES : [];
  const META = window.PILGRIMAGE_META || {};
  const PLACE_MAP = new Map(PLACES.map(p => [p.id, p]));
  const REGION_ORDER = META.regionOrder || [...new Set(PLACES.map(p => p.region))];
  const PREF_ORDER = META.prefOrder || [...new Set(PLACES.map(p => p.pref))];
  const CONF_RANK = { featured: 0, 'official-video': 1, video: 2, possible: 3 };
  const CONF_LABEL = { featured: '公式紹介', 'official-video': '公式動画', video: '動画', possible: '地名一致・未確認' };
  const TAG_ICON = {
    'さくさんぽ': '🌿', '筒井喫茶探訪': '☕', 'おひとりさま天国公認店': '🍝', '乃木坂野球部': '⚾',
    'スポーツ観戦': '🏀', '全ツ連動': '🚌', '1分店長': '💿', 'MV': '🎵', 'LIVE会場': '🏟',
    '路上ライブの聖地': '🎸', '乃木坂配信中': '📺', '公式YouTube': '🎬'
  };
  const FILTER_TAGS = ['さくさんぽ', '筒井喫茶探訪', 'おひとりさま天国公認店', '乃木坂野球部', '全ツ連動', 'LIVE会場', '1分店長', 'MV', '路上ライブの聖地', 'スポーツ観戦'];

  const PRESET_BASES = [
    { key: 'nagoya', label: '名古屋駅', group: '主要駅', lat: 35.1709, lng: 136.8815 },
    { key: 'tokyo', label: '東京駅', group: '主要駅', lat: 35.6812, lng: 139.7671 },
    { key: 'shinosaka', label: '新大阪駅', group: '主要駅', lat: 34.7335, lng: 135.5000 },
    { key: 'sendai', label: '仙台駅', group: '主要駅', lat: 38.2601, lng: 140.8824 },
    { key: 'hakata', label: '博多駅', group: '主要駅', lat: 33.5902, lng: 130.4207 },
    { key: 'sapporo', label: '札幌駅', group: '主要駅', lat: 43.0687, lng: 141.3508 },
    { key: 'hiroshima', label: '広島駅', group: '主要駅', lat: 34.3974, lng: 132.4756 },
    { key: 'v-meijijingu', label: '明治神宮野球場', group: '遠征LIVE会場', lat: 35.6745, lng: 139.7170 },
    { key: 'v-yoyogi', label: '国立代々木競技場', group: '遠征LIVE会場', lat: 35.6675, lng: 139.6995 },
    { key: 'v-tokyo-dome', label: '東京ドーム', group: '遠征LIVE会場', lat: 35.7056, lng: 139.7519 },
    { key: 'v-ariake', label: '有明アリーナ', group: '遠征LIVE会場', lat: 35.6360, lng: 139.7940 },
    { key: 'v-yokohama', label: '横浜アリーナ', group: '遠征LIVE会場', lat: 35.5122, lng: 139.5920 },
    { key: 'v-pia', label: 'ぴあアリーナMM', group: '遠征LIVE会場', lat: 35.4590, lng: 139.6320 },
    { key: 'v-saitama', label: 'さいたまスーパーアリーナ', group: '遠征LIVE会場', lat: 35.8950, lng: 139.6300 },
    { key: 'v-belluna', label: 'ベルーナドーム', group: '遠征LIVE会場', lat: 35.7685, lng: 139.4205 },
    { key: 'v-vantelin', label: 'バンテリンドーム ナゴヤ', group: '遠征LIVE会場', lat: 35.1860, lng: 136.9470 },
    { key: 'v-gaishi', label: '日本ガイシ スポーツプラザ', group: '遠征LIVE会場', lat: 35.1120, lng: 136.9420 },
    { key: 'v-ecopa', label: 'エコパアリーナ', group: '遠征LIVE会場', lat: 34.7440, lng: 137.9960 },
    { key: 'v-kyocera', label: '京セラドーム大阪', group: '遠征LIVE会場', lat: 34.6694, lng: 135.4761 },
    { key: 'v-osakajo', label: '大阪城ホール', group: '遠征LIVE会場', lat: 34.6893, lng: 135.5310 },
    { key: 'v-marine', label: 'マリンメッセ福岡', group: '遠征LIVE会場', lat: 33.6050, lng: 130.4000 },
    { key: 'v-paypay', label: 'みずほPayPayドーム福岡', group: '遠征LIVE会場', lat: 33.5956, lng: 130.3620 },
    { key: 'v-sekisui', label: 'セキスイハイムスーパーアリーナ', group: '遠征LIVE会場', lat: 38.3200, lng: 140.9700 },
    { key: 'v-hiroshima', label: '広島グリーンアリーナ', group: '遠征LIVE会場', lat: 34.3950, lng: 132.4530 },
    { key: 'v-makomanai', label: '真駒内セキスイハイムアイスアリーナ', group: '遠征LIVE会場', lat: 42.9850, lng: 141.3450 },
    { key: 'v-okinawa', label: '沖縄アリーナ', group: '遠征LIVE会場', lat: 26.3150, lng: 127.7450 }
  ];

  const ui = {
    view: 'map',
    query: '',
    region: 'all',
    pref: 'all',
    tag: 'all',
    status: 'all',
    base: null,
    mapMode: 'auto',
    leafletFailed: false,
    courseBase: '',
    courseStops: 4,
    courseUnvisited: true,
    courseResult: null,
    courseError: '',
    year: new Date().getFullYear(),
    day: '',
    detailId: null
  };
  let queryTimer = null;
  let leafletPromise = null;
  let leafletMap = null;
  let mapLayerGroup = null;
  let locMarker = null;
  let tileErrorCount = 0;
  const photoCache = new Map();
  const memPhotos = new Map();

  function esc(v) {
    if (typeof window.escapeHtml === 'function') return window.escapeHtml(v == null ? '' : v);
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function safeUrl(value) {
    const raw = String(value == null ? '' : value).trim();
    if (!raw) return '';
    try {
      const url = new URL(raw, window.location.href);
      return /^https?:$/.test(url.protocol) ? esc(url.href) : '';
    } catch (e) { return ''; }
  }
  function placeIdentified(p) { return p.identification !== 'unidentified'; }
  function placeApproximate(p) { return p.coordinatePrecision === 'approximate' || !placeIdentified(p); }
  function placeLocationLabel(p) { return placeApproximate(p) ? '推定地点' : '位置確認済み'; }
  function placeCaution(p) {
    if (!placeApproximate(p)) return '';
    return p.identification === 'unidentified'
      ? '店舗は未特定です。表示位置は周辺エリアの推定で、正確な店舗所在地・経路を示しません。現地で必ず確認してください。'
      : '表示位置は概略です。正確な店舗所在地・経路を示すものではありません。現地で確認してください。';
  }
  function placeGenre(p) { return p.genre || p.category || p.shopType || p.type || ''; }
  function placeDetailsHtml(p, compact) {
    const rows = [
      ['エリア', p.area || p.city || p.region || ''],
      ['住所', p.address || ''],
      ['ジャンル', placeGenre(p)],
      ['ヒント', p.shopNote || p.identificationNote || '']
    ].filter(row => row[1]);
    return rows.length ? `<div class="pl-place-details ${compact ? 'is-compact' : ''}">${rows.map(([label, value]) => `<div class="pl-place-detail-row"><b>${esc(label)}</b><span>${esc(value)}</span></div>`).join('')}</div>` : '';
  }
  function placeLinksHtml(p, includeEvidence) {
    const links = [];
    const shopUrl = safeUrl(p.shopUrl);
    const evidenceUrl = safeUrl(p.evidenceUrl);
    if (shopUrl) links.push(`<a href="${shopUrl}" target="_blank" rel="noopener noreferrer">店舗公式／食べログ</a>`);
    if (includeEvidence && evidenceUrl) links.push(`<a href="${evidenceUrl}" target="_blank" rel="noopener noreferrer">${esc(p.evidenceLabel || '情報出典')}</a>`);
    return links.length ? `<div class="pl-place-links">${links.join('')}</div>` : '';
  }
  function toast(msg) {
    if (typeof window.showToast === 'function') window.showToast(msg);
  }
  function todayIso() {
    if (typeof window.getTodayIso === 'function') return window.getTodayIso();
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function plState() {
    if (typeof appState === 'undefined' || !appState) return { visited: {} };
    if (!appState.pilgrimage || typeof appState.pilgrimage !== 'object') appState.pilgrimage = { visited: {} };
    if (!appState.pilgrimage.visited || typeof appState.pilgrimage.visited !== 'object' || Array.isArray(appState.pilgrimage.visited)) appState.pilgrimage.visited = {};
    return appState.pilgrimage;
  }
  function persist() {
    if (typeof window.saveState === 'function') window.saveState();
  }
  function entryOf(id) {
    const st = plState();
    return st.visited[id] || null;
  }
  function isVisited(id) {
    const e = entryOf(id);
    return !!(e && e.done);
  }
  function ensureEntry(id) {
    const st = plState();
    let e = st.visited[id];
    if (!e) {
      e = { done: true, date: todayIso(), memo: '', rating: 0, photos: [], doneAt: Date.now() };
      st.visited[id] = e;
    }
    if (!Array.isArray(e.photos)) e.photos = [];
    return e;
  }

  // ===== 距離・日時 =====
  function haversine(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const toRad = v => v * Math.PI / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
  }
  function fmtDist(km) {
    if (km < 1) return `${Math.max(10, Math.round(km * 1000 / 10) * 10)}m`;
    if (km < 10) return `${km.toFixed(1)}km`;
    return `${Math.round(km)}km`;
  }
  function travelMin(km) {
    const speed = km < 15 ? 20 : (km < 60 ? 38 : 60);
    return Math.max(8, Math.round(km / speed * 60));
  }
  function fmtClock(mins) {
    const m = ((Math.round(mins) % 1440) + 1440) % 1440;
    return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  }

  // ===== 地図リンク =====
  function mapSearchUrl(p) {
    const query = [p.pref, p.city, p.area, p.address, p.name].filter(Boolean).join(' ');
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }
  function routeUrl(p) {
    return `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}&travelmode=transit`;
  }

  // ===== IndexedDB（写真） =====
  const PL_DB = 'nogi-oshi-pilgrimage-db';
  const PL_STORE = 'photos';
  function openDb() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) { reject(new Error('indexedDB unavailable')); return; }
      const req = indexedDB.open(PL_DB, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(PL_STORE)) db.createObjectStore(PL_STORE, { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('indexedDB error'));
    });
  }
  async function photoPut(rec) {
    try {
      const db = await openDb();
      await new Promise((res, rej) => {
        const tx = db.transaction(PL_STORE, 'readwrite');
        tx.objectStore(PL_STORE).put(rec);
        tx.oncomplete = () => res();
        tx.onerror = () => rej(tx.error);
      });
    } catch (e) {
      memPhotos.set(rec.id, rec);
    }
  }
  async function photoGet(id) {
    if (photoCache.has(id)) return photoCache.get(id);
    if (memPhotos.has(id)) return memPhotos.get(id);
    try {
      const db = await openDb();
      const rec = await new Promise((res, rej) => {
        const tx = db.transaction(PL_STORE, 'readonly');
        const r = tx.objectStore(PL_STORE).get(id);
        r.onsuccess = () => res(r.result || null);
        r.onerror = () => rej(r.error);
      });
      if (rec) photoCache.set(id, rec);
      return rec;
    } catch (e) { return null; }
  }
  async function photoDel(id) {
    photoCache.delete(id);
    memPhotos.delete(id);
    try {
      const db = await openDb();
      await new Promise((res, rej) => {
        const tx = db.transaction(PL_STORE, 'readwrite');
        tx.objectStore(PL_STORE).delete(id);
        tx.oncomplete = () => res();
        tx.onerror = () => rej(tx.error);
      });
    } catch (e) { /* ignore */ }
  }
  window.plResetPilgrimagePhotos = async function () {
    photoCache.clear();
    memPhotos.clear();
    try {
      const db = await openDb();
      await new Promise((res, rej) => {
        const tx = db.transaction(PL_STORE, 'readwrite');
        tx.objectStore(PL_STORE).clear();
        tx.oncomplete = () => res();
        tx.onerror = () => rej(tx.error);
      });
    } catch (e) { /* ignore */ }
  };

  // ===== 集計 =====
  function stats() {
    const visited = PLACES.filter(p => isVisited(p.id));
    const prefSet = new Set(visited.map(p => p.pref));
    const fullPrefs = PREF_ORDER.filter(pref => {
      const list = PLACES.filter(p => p.pref === pref);
      return list.length > 0 && list.every(p => isVisited(p.id));
    });
    return {
      total: PLACES.length,
      count: visited.length,
      rate: PLACES.length ? Math.round(visited.length / PLACES.length * 100) : 0,
      prefCount: prefSet.size,
      fullPrefs
    };
  }
  function badgeDefs() {
    const s = stats();
    const prefPlaces = prefs => PLACES.filter(p => prefs.includes(p.pref));
    const regionBadge = (id, icon, name, prefs) => {
      const list = prefPlaces(prefs);
      const cur = list.filter(p => isVisited(p.id)).length;
      return { id, icon, name, desc: prefs.join('・') + ' の全' + list.length + 'か所', cur, max: list.length, done: list.length > 0 && cur === list.length };
    };
    const milestones = [
      { id: 'first', icon: '🌱', name: '初めの一歩', desc: '聖地を1か所訪問', cur: Math.min(s.count, 1), max: 1 },
      { id: 'ten', icon: '📍', name: '聖地ハンター', desc: '10か所を訪問', cur: Math.min(s.count, 10), max: 10 },
      { id: 'twentyfive', icon: '🧭', name: '巡礼マスター', desc: '25か所を訪問', cur: Math.min(s.count, 25), max: 25 },
      { id: 'fifty', icon: '👑', name: '聖地コレクター', desc: '50か所を訪問', cur: Math.min(s.count, 50), max: 50 }
    ].map(b => ({ ...b, done: b.cur >= b.max }));
    return [
      ...milestones,
      regionBadge('hokkaido', '❄️', '北海道制覇', ['北海道']),
      regionBadge('tohoku', '🍃', '東北制覇', ['宮城', '秋田']),
      regionBadge('kanto', '🗼', '関東制覇', ['東京', '神奈川', '千葉', '埼玉']),
      regionBadge('hokuriku', '🏔️', '北陸・甲信越制覇', ['福井', '石川', '長野']),
      regionBadge('tokai', '🍵', '東海制覇', ['愛知', '静岡', '三重']),
      regionBadge('kinki', '⛩️', '近畿制覇', ['大阪', '京都', '兵庫']),
      regionBadge('chugoku', '🌊', '中国制覇', ['島根', '広島']),
      regionBadge('shikoku', '🍊', '四国制覇', ['香川', '高知']),
      regionBadge('kyushu', '🌺', '九州・沖縄制覇', ['福岡', '宮崎', '沖縄']),
      { id: 'zenkoku', icon: '🏆', name: '全国制覇', desc: `全${s.total}か所を訪問`, cur: s.count, max: s.total, done: s.count >= s.total }
    ];
  }

  // ===== フィルター =====
  function filtered() {
    const q = String(ui.query || '').normalize('NFKC').toLowerCase().trim().split(/\s+/).filter(Boolean);
    return PLACES.filter(p => {
      if (ui.region !== 'all' && p.region !== ui.region) return false;
      if (ui.pref !== 'all' && p.pref !== ui.pref) return false;
      if (ui.tag !== 'all' && !(p.tags || []).includes(ui.tag)) return false;
      const v = isVisited(p.id);
      if (ui.status === 'visited' && !v) return false;
      if (ui.status === 'unvisited' && v) return false;
      if (q.length) {
        const hay = [p.pref, p.region, p.area, p.city, p.address, p.name, p.title, p.source, p.shopNote, p.identificationNote, placeGenre(p), (p.tags || []).join(' ')].filter(Boolean).join(' ').normalize('NFKC').toLowerCase();
        if (!q.every(w => hay.includes(w))) return false;
      }
      return true;
    }).sort((a, b) =>
      REGION_ORDER.indexOf(a.region) - REGION_ORDER.indexOf(b.region) ||
      PREF_ORDER.indexOf(a.pref) - PREF_ORDER.indexOf(b.pref) ||
      CONF_RANK[a.confidence] - CONF_RANK[b.confidence] ||
      a.id.localeCompare(b.id));
  }

  // ===== 部品 =====
  function tagChips(p, max) {
    const tags = (p.tags || []).filter(t => TAG_ICON[t]).slice(0, max || 4);
    return tags.map(t => `<span class="pl-tag">${TAG_ICON[t]} ${esc(t)}</span>`).join('');
  }
  function cardHtml(p, opts) {
    opts = opts || {};
    const v = isVisited(p.id);
    const dist = opts.dist != null ? `<span class="pl-dist">${fmtDist(opts.dist)}</span>` : '';
    const caution = placeCaution(p);
    return `<div class="pl-card ${v ? 'is-visited' : ''}">
      <div class="pl-card-head" onclick="plOpenDetail('${p.id}')" role="button" tabindex="0">
        <div class="pl-card-chips">
          <span class="pl-chip-pref">${esc(p.pref)}</span>
          <span class="pl-conf pl-conf-${p.confidence}">${CONF_LABEL[p.confidence] || ''}</span>
          ${v ? '<span class="pl-chip-visited">✓ 訪問済み</span>' : ''}${dist}
        </div>
        <div class="pl-card-name">${esc(p.name || '名称未特定')}</div>
        ${p.identification === 'unidentified' ? '<span class="pl-unidentified">店舗未特定</span>' : ''}
        <div class="pl-card-title">${esc(p.title)}</div>
        ${placeDetailsHtml(p, true)}
        ${caution ? `<div class="pl-place-caution">⚠ ${esc(caution)}</div>` : ''}
        ${placeLinksHtml(p, true)}
        <div class="pl-card-tags">${tagChips(p, 4)}</div>
      </div>
      <div class="pl-card-actions">
        <button class="pl-act ${v ? 'is-on' : ''}" onclick="plToggleVisited('${p.id}')">${v ? '✓ 行った' : '＋ 行った'}</button>
        ${safeUrl(p.youtubeUrl) ? `<a class="pl-act" href="${safeUrl(p.youtubeUrl)}" target="_blank" rel="noopener noreferrer">▶ 動画</a>` : ''}
        ${safeUrl(p.officialUrl) && p.officialUrl !== p.youtubeUrl ? `<a class="pl-act" href="${safeUrl(p.officialUrl)}" target="_blank" rel="noopener noreferrer">📰 記事</a>` : ''}
        <a class="pl-act" href="${mapSearchUrl(p)}" target="_blank" rel="noopener">🗺 地図</a>
      </div>
    </div>`;
  }
  function filterBarHtml() {
    const prefOpts = ['<option value="all">すべての都道府県</option>']
      .concat(PREF_ORDER.map(pref => `<option value="${esc(pref)}" ${ui.pref === pref ? 'selected' : ''}>${esc(pref)}（${PLACES.filter(p => p.pref === pref).length}）</option>`)).join('');
    const regionOpts = ['<option value="all">すべての地域</option>']
      .concat(REGION_ORDER.map(r => `<option value="${esc(r)}" ${ui.region === r ? 'selected' : ''}>${esc(r)}</option>`)).join('');
    const tagBtns = [`<button class="pl-tag-chip ${ui.tag === 'all' ? 'active' : ''}" onclick="plSetTag('all')">すべて</button>`]
      .concat(FILTER_TAGS.map(t => `<button class="pl-tag-chip ${ui.tag === t ? 'active' : ''}" onclick="plSetTag('${t}')">${TAG_ICON[t] || ''} ${esc(t)}</button>`)).join('');
    return `<div class="pl-filters">
      <input class="form-input pl-search" type="search" placeholder="🔍 場所・動画・タグで検索" value="${esc(ui.query)}" oninput="plSetQuery(this.value)">
      <div class="pl-filter-row">
        <select class="form-select" onchange="plSetFilter('region', this.value)" aria-label="地域">${regionOpts}</select>
        <select class="form-select" onchange="plSetFilter('pref', this.value)" aria-label="都道府県">${prefOpts}</select>
        <select class="form-select" onchange="plSetFilter('status', this.value)" aria-label="訪問状態">
          <option value="all" ${ui.status === 'all' ? 'selected' : ''}>すべて</option>
          <option value="unvisited" ${ui.status === 'unvisited' ? 'selected' : ''}>未訪問</option>
          <option value="visited" ${ui.status === 'visited' ? 'selected' : ''}>訪問済み</option>
        </select>
      </div>
      <div class="pl-tag-row">${tagBtns}</div>
    </div>`;
  }
  function emptyHtml() {
    return '<div class="empty-state">条件に合う聖地がありません。<br>検索やフィルターを変えてみてください。</div>';
  }

  // ===== ヒーロー / タブ =====
  const VIEWS = [
    ['map', '🗺 地図'], ['nearby', '📍 近い順'], ['list', '📋 リスト'],
    ['stamps', '🏆 制覇'], ['courses', '🚶 コース'], ['record', '📔 記録']
  ];
  function renderHero() {
    const s = stats();
    const ring = document.getElementById('plRing');
    if (ring) {
      const r = 21, c = 2 * Math.PI * r;
      ring.innerHTML = `<svg viewBox="0 0 54 54" aria-hidden="true">
        <circle cx="27" cy="27" r="${r}" class="pl-ring-bg"/>
        <circle cx="27" cy="27" r="${r}" class="pl-ring-fg" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - s.rate / 100)).toFixed(1)}" transform="rotate(-90 27 27)"/>
      </svg><div class="pl-ring-text"><b>${s.rate}%</b><span>制覇</span></div>`;
    }
    const hb = document.getElementById('plHeroBadges');
    if (hb) {
      const badges = badgeDefs();
      const unlocked = badges.filter(b => b.done).length;
      hb.innerHTML = `<span class="pl-hero-chip">✓ ${s.count} / ${s.total} か所</span>
        <span class="pl-hero-chip">🗾 ${s.prefCount} / ${PREF_ORDER.length} 都道府県</span>
        <span class="pl-hero-chip">🏅 バッジ ${unlocked} / ${badges.length}</span>`;
    }
  }
  function renderViewTabs() {
    const host = document.getElementById('plViewTabs');
    if (!host) return;
    host.innerHTML = VIEWS.map(([key, label]) =>
      `<button class="pl-view-tab ${ui.view === key ? 'active' : ''}" onclick="plSetView('${key}')">${label}</button>`).join('');
  }

  // ===== 地図ビュー =====
  function mapViewHtml() {
    const svgMode = ui.mapMode === 'svg' || ui.leafletFailed || navigator.onLine === false;
    const toggleLabel = svgMode ? '🗺 地図に切替' : '🧭 簡易マップ';
    return `${filterBarHtml()}
      <div class="pl-map-toolbar">
        <button class="btn btn-primary btn-sm" onclick="plLocateAndNearby()">📍 現在地から近い順</button>
        <button class="btn btn-outline btn-sm" onclick="plLocate()">🎯 現在地ピン</button>
        <button class="btn btn-outline btn-sm" onclick="plToggleMapMode()">${toggleLabel}</button>
      </div>
      <div id="plMapWrap" class="pl-map-wrap">
        <div id="plMap" class="pl-map"></div>
        <div id="plMapStatus" class="pl-map-status"></div>
      </div>
      <div class="pl-map-note">📍 ピンをタップすると聖地の詳細・「行った」記録ができます${ui.base ? ` ・ 現在地: ${esc(ui.base.label)}` : ''}</div>
      <div class="pl-results-head"><span>表示中 <b id="plCount">0</b> 件</span><span class="pl-results-sub">地図のピン一覧</span></div>
      <div id="plResults" class="pl-results"></div>`;
  }

  function ensureLeaflet() {
    if (window.L && window.L.map) return Promise.resolve(true);
    if (leafletPromise) return leafletPromise;
    if (navigator.onLine === false) return Promise.resolve(false);
    leafletPromise = new Promise(resolve => {
      let settled = false;
      const finish = ok => { if (settled) return; settled = true; resolve(ok); };
      const addCss = href => {
        const l = document.createElement('link');
        l.rel = 'stylesheet'; l.href = href;
        document.head.appendChild(l);
      };
      addCss('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css');
      addCss('https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.css');
      addCss('https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.Default.css');
      const s = document.createElement('script');
      s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      s.async = true;
      s.onload = () => {
        const mc = document.createElement('script');
        mc.src = 'https://unpkg.com/leaflet.markercluster@1.5.3/dist/leaflet.markercluster.js';
        mc.async = true;
        mc.onload = () => finish(true);
        mc.onerror = () => finish(true);
        document.head.appendChild(mc);
        setTimeout(() => finish(true), 3000);
      };
      s.onerror = () => finish(false);
      setTimeout(() => finish(false), 9000);
      document.head.appendChild(s);
    });
    return leafletPromise;
  }

  async function mountMap() {
    const list = filtered();
    const forceSvg = ui.mapMode === 'svg' || ui.leafletFailed || navigator.onLine === false;
    if (forceSvg) { renderSvgMap(list); return; }
    const ok = await ensureLeaflet();
    const el = document.getElementById('plMap');
    if (!el) return;
    if (!ok || !window.L || !window.L.map) {
      ui.leafletFailed = true;
      renderSvgMap(list);
      return;
    }
    if (leafletMap) { try { leafletMap.remove(); } catch (e) { /* ignore */ } leafletMap = null; }
    tileErrorCount = 0;
    leafletMap = L.map(el, { zoomControl: true, attributionControl: true, scrollWheelZoom: false, zoomSnap: 0.25 });
    leafletMap.setView([36.2, 137.5], 5);
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    });
    tiles.on('tileerror', () => {
      if (ui.mapMode === 'svg' || ui.leafletFailed) return;
      tileErrorCount += 1;
      if (tileErrorCount >= 8) {
        ui.leafletFailed = true;
        ui.mapStatus = '地図タイルを読み込めないため簡易マップに切り替えました';
        plRenderView();
      }
    });
    tiles.addTo(leafletMap);
    updateMapMarkers(list, true);
    setTimeout(() => { try { if (leafletMap) leafletMap.invalidateSize(); } catch (e) { /* ignore */ } }, 140);
  }

  function updateMapMarkers(list, fit) {
    const items = list || filtered();
    if (ui.mapMode === 'svg' || ui.leafletFailed || !leafletMap) {
      renderSvgMap(items);
      return;
    }
    if (mapLayerGroup) { try { leafletMap.removeLayer(mapLayerGroup); } catch (e) { /* ignore */ } mapLayerGroup = null; }
    if (locMarker) { try { leafletMap.removeLayer(locMarker); } catch (e) { /* ignore */ } locMarker = null; }
    let group;
    if (typeof L.markerClusterGroup === 'function') {
      group = L.markerClusterGroup({
        showCoverageOnHover: false,
        maxClusterRadius: 38,
        iconCreateFunction: cluster => {
          const n = cluster.getChildCount();
          return L.divIcon({ className: 'pl-cluster-wrap', html: `<div class="pl-cluster">${n}</div>`, iconSize: [36, 36] });
        }
      });
    } else {
      group = L.layerGroup();
    }
    items.forEach(p => {
      const v = isVisited(p.id);
      const icon = L.divIcon({
        className: 'pl-marker-wrap',
        html: `<div class="pl-pin ${v ? 'is-visited' : ''} ${placeApproximate(p) ? 'is-approximate' : ''}"><span>${placeApproximate(p) ? '?' : (v ? '✓' : '★')}</span></div>`,
        iconSize: [28, 34],
        iconAnchor: [14, 32]
      });
      const markerTitle = `${p.name || '名称未特定'}（${placeLocationLabel(p)}）`;
      const m = L.marker([p.lat, p.lng], { icon, title: markerTitle, keyboard: false });
      m.on('click', () => window.plOpenDetail(p.id));
      group.addLayer(m);
    });
    mapLayerGroup = group;
    leafletMap.addLayer(group);
    if (ui.base) {
      const locIcon = L.divIcon({ className: 'pl-marker-wrap', html: '<div class="pl-loc-dot"></div>', iconSize: [20, 20], iconAnchor: [10, 10] });
      locMarker = L.marker([ui.base.lat, ui.base.lng], { icon: locIcon, interactive: false }).addTo(leafletMap);
    }
    if (fit) {
      if (items.length === 1) leafletMap.setView([items[0].lat, items[0].lng], 12);
      else if (items.length > 1) {
        const bounds = L.latLngBounds(items.map(p => [p.lat, p.lng]));
        leafletMap.fitBounds(bounds.pad(0.06), { maxZoom: 12 });
      }
    } else {
      try { leafletMap.invalidateSize(); } catch (e) { /* ignore */ }
    }
  }

  const SVG_ISLANDS = [
    [[45.6, 141.9], [45.4, 142.6], [44.3, 145.3], [43.3, 145.8], [42.9, 144.3], [42.0, 143.2], [41.4, 140.0], [42.0, 139.8], [43.3, 140.4], [43.3, 141.3], [44.5, 141.6], [45.4, 141.7]],
    [[41.4, 140.3], [41.5, 141.5], [40.5, 141.9], [39.5, 142.0], [38.3, 141.5], [37.8, 141.0], [36.9, 140.9], [35.7, 140.9], [35.3, 140.4], [34.9, 139.9], [35.1, 139.2], [34.6, 138.8], [34.6, 137.5], [34.7, 136.9], [33.9, 136.2], [33.5, 135.8], [34.3, 135.0], [34.4, 134.2], [34.7, 133.5], [34.4, 132.2], [34.0, 131.0], [34.4, 130.9], [35.4, 132.7], [35.6, 134.2], [35.6, 135.5], [36.2, 136.2], [37.0, 136.8], [37.5, 137.3], [37.2, 138.3], [38.0, 139.2], [39.0, 139.9], [40.0, 139.9], [40.8, 140.0], [41.2, 140.3]],
    [[34.3, 134.4], [34.2, 134.7], [33.8, 134.7], [33.5, 134.3], [32.7, 133.0], [33.3, 132.4], [33.9, 132.7], [34.3, 133.5], [34.4, 134.1]],
    [[33.9, 130.9], [33.6, 131.7], [32.8, 131.9], [31.6, 131.4], [31.0, 130.7], [31.4, 130.2], [32.6, 130.2], [33.2, 129.6], [33.6, 130.3], [33.9, 130.6]]
  ];
  const SVG_LABELS = [
    ['北海道', 43.6, 142.9], ['東北', 39.4, 140.6], ['関東', 36.1, 139.9], ['北陸', 36.6, 136.6],
    ['東海', 35.1, 137.6], ['近畿', 34.6, 135.3], ['中国', 35.0, 132.6], ['四国', 33.7, 133.6],
    ['九州', 32.3, 130.9], ['沖縄', 26.4, 128.4]
  ];
  function renderSvgMap(list) {
    const wrap = document.getElementById('plMapWrap');
    if (!wrap) return;
    const W = 360, H = 430;
    const proj = (lat, lng) => [
      +(18 + (lng - 127.2) / (146.5 - 127.2) * 324).toFixed(1),
      +(16 + (46.2 - lat) / (46.2 - 24.0) * 392).toFixed(1)
    ];
    const toPath = pts => pts.map((pt, i) => {
      const [x, y] = proj(pt[0], pt[1]);
      return (i ? 'L' : 'M') + x + ' ' + y;
    }).join(' ') + ' Z';
    const land = SVG_ISLANDS.map(pts => `<path d="${toPath(pts)}" class="pl-svg-land"/>`).join('');
    const okinawa = `<ellipse cx="${proj(26.5, 127.9)[0]}" cy="${proj(26.5, 127.9)[1]}" rx="7" ry="3.5" class="pl-svg-land" transform="rotate(28 ${proj(26.5, 127.9)[0]} ${proj(26.5, 127.9)[1]})"/>`;
    const labels = SVG_LABELS.map(([name, lat, lng]) => {
      const [x, y] = proj(lat, lng);
      return `<text x="${x}" y="${y}" class="pl-svg-label">${esc(name)}</text>`;
    }).join('');
    const placed = [];
    const pins = list.map(p => {
      let [x, y] = proj(p.lat, p.lng);
      let tries = 0;
      while (placed.some(q => Math.hypot(q[0] - x, q[1] - y) < 9) && tries < 30) {
        const ang = tries * 2.3;
        const rad = 5 + Math.floor(tries / 6) * 4.5;
        x += Math.cos(ang) * rad;
        y += Math.sin(ang) * rad;
        tries += 1;
      }
      placed.push([x, y]);
      const v = isVisited(p.id);
      return `<g class="pl-svg-pin ${v ? 'is-visited' : ''} ${placeApproximate(p) ? 'is-approximate' : ''}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" onclick="plOpenDetail('${p.id}')">
        <title>${esc(p.pref + ' ' + p.name)}</title>
        <circle r="6.5" class="pl-svg-pin-circle"/>
        <text y="2.6" class="pl-svg-pin-mark">${placeApproximate(p) ? '?' : (v ? '✓' : '★')}</text>
      </g>`;
    }).join('');
    let loc = '';
    if (ui.base) {
      const [lx, ly] = proj(ui.base.lat, ui.base.lng);
      loc = `<g class="pl-svg-loc" transform="translate(${lx.toFixed(1)} ${ly.toFixed(1)})"><circle r="9" class="pl-svg-loc-pulse"/><circle r="4" class="pl-svg-loc-core"/><title>${esc(ui.base.label)}</title></g>`;
    }
    wrap.innerHTML = `<div class="pl-svg-map-wrap">
      <svg class="pl-svg-map" viewBox="0 0 ${W} ${H}" role="img" aria-label="聖地の簡易マップ">
        <defs>
          <linearGradient id="plOcean" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#f3ecf9"/><stop offset="1" stop-color="#e6effa"/>
          </linearGradient>
        </defs>
        <rect width="${W}" height="${H}" fill="url(#plOcean)"/>
        <g class="pl-svg-grid">${[1, 2, 3, 4].map(i => `<line x1="${i * 72}" y1="0" x2="${i * 72}" y2="${H}"/>`).join('')}${[1, 2, 3, 4, 5].map(i => `<line x1="0" y1="${i * 72}" x2="${W}" y2="${i * 72}"/>`).join('')}</g>
        ${land}${okinawa}${labels}${pins}${loc}
      </svg>
      <div class="pl-map-fallback-badge">🧭 簡易マップ${navigator.onLine === false ? '（オフライン）' : ''}</div>
    </div>`;
    const status = document.getElementById('plMapStatus');
    if (status && ui.mapStatus) status.textContent = ui.mapStatus;
  }

  // ===== 結果リスト =====
  function groupedListHtml(list) {
    if (!list.length) return emptyHtml();
    const byPref = new Map();
    list.forEach(p => {
      if (!byPref.has(p.pref)) byPref.set(p.pref, []);
      byPref.get(p.pref).push(p);
    });
    return [...byPref.entries()]
      .sort((a, b) => PREF_ORDER.indexOf(a[0]) - PREF_ORDER.indexOf(b[0]))
      .map(([pref, arr]) => {
        const vc = arr.filter(p => isVisited(p.id)).length;
        return `<div class="pl-group">
          <div class="pl-group-head"><span class="pl-group-name">${esc(pref)}</span><span class="pl-group-count">${vc} / ${arr.length} 訪問</span></div>
          ${arr.map(p => cardHtml(p)).join('')}
        </div>`;
      }).join('');
  }
  function updateResults() {
    const list = filtered();
    const countEl = document.getElementById('plCount');
    if (countEl) countEl.textContent = list.length;
    const res = document.getElementById('plResults');
    if (!res) return;
    if (ui.view === 'list') {
      res.innerHTML = groupedListHtml(list);
    } else if (ui.view === 'nearby' && ui.base) {
      const sorted = list.map(p => ({ p, d: haversine(ui.base.lat, ui.base.lng, p.lat, p.lng) })).sort((a, b) => a.d - b.d);
      res.innerHTML = sorted.length ? sorted.map(x => cardHtml(x.p, { dist: x.d })).join('') : emptyHtml();
    } else {
      res.innerHTML = list.length ? list.map(p => cardHtml(p)).join('') : emptyHtml();
    }
  }

  // ===== 近い順ビュー =====
  function baseSelectHtml(selectedKey) {
    const groups = {};
    PRESET_BASES.forEach(b => { (groups[b.group] = groups[b.group] || []).push(b); });
    const opts = Object.entries(groups).map(([g, arr]) =>
      `<optgroup label="${esc(g)}">${arr.map(b => `<option value="${b.key}" ${selectedKey === b.key ? 'selected' : ''}>${esc(b.label)}</option>`).join('')}</optgroup>`).join('');
    return opts;
  }
  function nearbyHtml() {
    const base = ui.base;
    const baseSelect = `<select class="form-select" onchange="plSetBaseFromSelect(this.value)" aria-label="基準地点">
      <option value="">基準地点をえらぶ…</option>${baseSelectHtml(base ? base.key : '')}</select>`;
    if (!base) {
      return `${filterBarHtml()}
        <div class="pl-near-cta">
          <div class="pl-near-cta-icon">📍</div>
          <div class="pl-near-cta-title">現在地から近い聖地を探す</div>
          <p class="pl-near-cta-desc">位置情報の許可は、この機能を使うときだけ使います。許可しない場合は主要駅・LIVE会場を基準にできます。</p>
          <button class="btn btn-primary btn-full" onclick="plLocate()">📍 現在地を取得して近い順に並べる</button>
          <div class="pl-near-or">または基準地点を選ぶ</div>
          ${baseSelect}
        </div>
        <div class="pl-results-head"><span>表示中 <b id="plCount">0</b> 件</span></div>
        <div id="plResults" class="pl-results"></div>`;
    }
    return `${filterBarHtml()}
      <div class="pl-base-bar">
        <div class="pl-base-info"><span class="pl-base-pin">📍</span><div><b>${esc(base.label)}</b><span class="pl-base-coord">${base.lat.toFixed(3)}, ${base.lng.toFixed(3)}</span></div></div>
        <div class="pl-base-actions">
          <button class="btn btn-primary btn-sm" onclick="plLocate()">🎯 現在地を更新</button>
        </div>
      </div>
      <div class="pl-base-select-row">${baseSelect}</div>
      <div class="pl-near-warning">⚠ 「近い順」の距離は座標との直線距離です。未特定・概略地点は周辺の目安で、目的地や経路として利用しないでください。</div>
      <div class="pl-results-head"><span>近い順 <b id="plCount">0</b> 件</span><span class="pl-results-sub">現在地・基準地点からの距離</span></div>
      <div id="plResults" class="pl-results"></div>`;
  }

  // ===== リストビュー =====
  function listViewHtml() {
    return `${filterBarHtml()}
      <div class="pl-results-head"><span>聖地リスト <b id="plCount">0</b> 件</span><span class="pl-results-sub">都道府県別</span></div>
      <div id="plResults" class="pl-results"></div>`;
  }

  // ===== 制覇ビュー =====
  function stampsHtml() {
    const s = stats();
    const badges = badgeDefs();
    const unlocked = badges.filter(b => b.done).length;
    const badgeHtml = badges.map(b => `
      <div class="pl-badge ${b.done ? 'is-unlocked' : ''}">
        <div class="pl-badge-icon">${b.done ? b.icon : '🔒'}</div>
        <div class="pl-badge-name">${esc(b.name)}</div>
        <div class="pl-badge-desc">${esc(b.desc)}</div>
        <div class="pl-badge-progress"><span style="width:${b.max ? Math.round(b.cur / b.max * 100) : 0}%"></span></div>
        <div class="pl-badge-count">${b.cur} / ${b.max}</div>
      </div>`).join('');
    const regionHtml = REGION_ORDER.map(region => {
      const list = PLACES.filter(p => p.region === region);
      const cur = list.filter(p => isVisited(p.id)).length;
      const pct = list.length ? Math.round(cur / list.length * 100) : 0;
      return `<div class="pl-region-row">
        <div class="pl-region-name">${esc(region)}</div>
        <div class="pl-region-bar"><span style="width:${pct}%"></span></div>
        <div class="pl-region-count">${cur}/${list.length}</div>
      </div>`;
    }).join('');
    const prefHtml = PREF_ORDER.map(pref => {
      const list = PLACES.filter(p => p.pref === pref);
      const cur = list.filter(p => isVisited(p.id)).length;
      const full = list.length > 0 && cur === list.length;
      const pct = list.length ? Math.round(cur / list.length * 100) : 0;
      return `<button class="pl-stamp ${full ? 'is-full' : (cur ? 'is-partial' : '')}" onclick="plShowPref('${esc(pref)}')">
        <div class="pl-stamp-ring" style="--pct:${pct}"><span>${full ? '制覇' : pct + '%'}</span></div>
        <div class="pl-stamp-pref">${esc(pref)}</div>
        <div class="pl-stamp-count">${cur}/${list.length}</div>
      </button>`;
    }).join('');
    return `
      <div class="pl-stamp-card">
        <div class="pl-stamp-head">
          <div>
            <div class="pl-stamp-kicker">STAMP RALLY</div>
            <div class="pl-stamp-title">聖地制覇スタンプラリー</div>
            <div class="pl-stamp-sub">${s.count} / ${s.total} か所 ・ ${s.prefCount} / ${PREF_ORDER.length} 都道府県 ・ 完全制覇 ${s.fullPrefs.length} 県</div>
          </div>
          <div class="pl-stamp-big">${s.rate}<small>%</small></div>
        </div>
        <div class="pl-stamp-bar"><span style="width:${s.rate}%"></span></div>
        <div class="pl-stamp-badges-line">🏅 獲得バッジ <b>${unlocked}</b> / ${badges.length}</div>
      </div>
      <div class="pl-section-title"><span class="accent-bar"></span>バッジ</div>
      <div class="pl-badge-grid">${badgeHtml}</div>
      <div class="pl-section-title"><span class="accent-bar"></span>地域別の制覇率</div>
      <div class="card pl-region-card">${regionHtml}</div>
      <div class="pl-section-title"><span class="accent-bar"></span>都道府県スタンプ</div>
      <p class="pl-stamp-hint">スタンプをタップすると、その都道府県の聖地リストへ。</p>
      <div class="pl-stamp-grid">${prefHtml}</div>`;
  }

  // ===== モデルコースビュー =====
  function resolveCourseBase() {
    const key = ui.courseBase || (ui.base ? 'current' : 'nagoya');
    if (key === 'current' && ui.base) return { label: ui.base.label, lat: ui.base.lat, lng: ui.base.lng };
    if (key.indexOf('pref:') === 0) {
      const pref = key.slice(5);
      const list = PLACES.filter(p => p.pref === pref);
      if (!list.length) return null;
      const lat = list.reduce((sum, p) => sum + p.lat, 0) / list.length;
      const lng = list.reduce((sum, p) => sum + p.lng, 0) / list.length;
      return { label: pref + 'の聖地エリア', lat, lng };
    }
    const b = PRESET_BASES.find(x => x.key === key);
    return b ? { label: b.label, lat: b.lat, lng: b.lng } : null;
  }
  function computeCourse() {
    const base = resolveCourseBase();
    ui.courseError = '';
    if (!base) { ui.courseResult = null; ui.courseError = '基準地点を選んでください'; return; }
    const maxStops = Math.max(1, Number(ui.courseStops) || 4);
    const STAY = 40;
    const START = 10 * 60;
    const LIMIT = 19 * 60;
    let note = '';
    let pool = PLACES.filter(p => !placeApproximate(p)).map(p => ({ p, d: haversine(base.lat, base.lng, p.lat, p.lng) }));
    if (PLACES.some(placeApproximate)) note = '未特定・概略地点は誤案内防止のためコース候補から除外しています。';
    if (ui.courseUnvisited) {
      const unvisited = pool.filter(x => !isVisited(x.p.id));
      if (unvisited.length) pool = unvisited;
      else note += (note ? ' ' : '') + '未訪問の聖地が残っていないため、訪問済みも含めて提案します。';
    }
    pool = pool.filter(x => x.d <= 250).sort((a, b) => a.d - b.d).slice(0, 16);
    if (!pool.length) {
      pool = PLACES.filter(p => !placeApproximate(p)).map(p => ({ p, d: haversine(base.lat, base.lng, p.lat, p.lng) })).sort((a, b) => a.d - b.d).slice(0, 8);
    }
    const stops = [];
    let cur = { lat: base.lat, lng: base.lng };
    let totalDist = 0;
    let totalMin = 0;
    while (stops.length < maxStops && pool.length) {
      let bestIdx = -1;
      let bestDist = Infinity;
      for (let i = 0; i < pool.length; i++) {
        const d = haversine(cur.lat, cur.lng, pool[i].p.lat, pool[i].p.lng);
        if (d < bestDist) { bestDist = d; bestIdx = i; }
      }
      const cand = pool[bestIdx];
      const tMin = travelMin(bestDist);
      if (stops.length > 0 && totalMin + tMin + STAY > LIMIT - START) {
        pool.splice(bestIdx, 1);
        continue;
      }
      stops.push({ p: cand.p, fromDist: bestDist, travelMin: tMin, arrive: START + totalMin + tMin, stay: STAY });
      totalDist += bestDist;
      totalMin += tMin + STAY;
      cur = { lat: cand.p.lat, lng: cand.p.lng };
      pool.splice(bestIdx, 1);
    }
    ui.courseResult = { base, stops, totalDist, totalMin, note, start: START };
    if (!stops.length) ui.courseError = 'この条件ではルートを作成できませんでした。';
  }
  function courseRouteUrl(result) {
    const stops = result.stops;
    if (!stops.length) return '';
    const origin = `${result.base.lat.toFixed(5)},${result.base.lng.toFixed(5)}`;
    const dest = `${stops[stops.length - 1].p.lat.toFixed(5)},${stops[stops.length - 1].p.lng.toFixed(5)}`;
    const waypoints = stops.slice(0, -1).slice(0, 9).map(s => `${s.p.lat.toFixed(5)},${s.p.lng.toFixed(5)}`).join('|');
    return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}${waypoints ? '&waypoints=' + encodeURIComponent(waypoints) : ''}&travelmode=driving`;
  }
  function coursesHtml() {
    const currentLabel = ui.base ? `現在地（${ui.base.label}）` : '現在地（未取得）';
    const stationOpts = PRESET_BASES.filter(b => b.group === '主要駅').map(b => `<option value="${b.key}" ${ui.courseBase === b.key ? 'selected' : ''}>${esc(b.label)}</option>`).join('');
    const venueOpts = PRESET_BASES.filter(b => b.group === '遠征LIVE会場').map(b => `<option value="${b.key}" ${ui.courseBase === b.key ? 'selected' : ''}>${esc(b.label)}</option>`).join('');
    const prefOpts = PREF_ORDER.map(pref => `<option value="pref:${esc(pref)}" ${ui.courseBase === 'pref:' + pref ? 'selected' : ''}>${esc(pref)}</option>`).join('');
    let resultHtml = '';
    if (ui.courseError) resultHtml += `<div class="pl-course-error">${esc(ui.courseError)}</div>`;
    const r = ui.courseResult;
    if (r) {
      const stopsHtml = r.stops.map((s, i) => `
        <div class="pl-timeline-item">
          <div class="pl-timeline-time"><b>${fmtClock(s.arrive)}</b><span>${fmtClock(s.arrive + s.stay)} 発</span></div>
          <div class="pl-timeline-dot"><span>${i + 1}</span></div>
          <div class="pl-timeline-card" onclick="plOpenDetail('${s.p.id}')">
            <div class="pl-timeline-chips"><span class="pl-chip-pref">${esc(s.p.pref)}</span><span class="pl-timeline-travel">${fmtDist(s.fromDist)} ・ 移動 約${s.travelMin}分</span></div>
            <div class="pl-timeline-name">${esc(s.p.name)}</div>
            <div class="pl-timeline-title">${esc(s.p.title)}</div>
          </div>
        </div>`).join('');
      const endMin = r.start + r.totalMin;
      resultHtml += `<div class="pl-course-result">
        <div class="pl-course-summary">
          <div class="pl-course-sum-item"><b>${r.stops.length}</b><span>か所</span></div>
          <div class="pl-course-sum-item"><b>${fmtDist(r.totalDist)}</b><span>総移動距離</span></div>
          <div class="pl-course-sum-item"><b>${fmtClock(r.start)}〜${fmtClock(endMin)}</b><span>所要目安</span></div>
        </div>
        ${r.note ? `<div class="pl-course-note">※ ${esc(r.note)}</div>` : ''}
        <div class="pl-course-base">🚩 スタート: ${esc(r.base.label)}（${fmtClock(r.start)}）</div>
        <div class="pl-timeline">${stopsHtml}</div>
        <a class="btn btn-primary btn-full" href="${courseRouteUrl(r)}" target="_blank" rel="noopener">🗺 Googleマップでルートを開く</a>
        <p class="pl-course-disclaimer">移動時間は直線距離からの目安です。実際の交通・営業時間は現地でご確認ください。</p>
      </div>`;
    }
    return `
      <div class="card pl-course-form">
        <div class="pl-course-title">🚶 1日モデルコースを自動提案</div>
        <p class="pl-course-desc">基準地点から近い聖地を、移動距離が短くなる順にめぐる日帰りルートを作ります。遠征先のLIVE会場を選べば、公演前後の聖地巡りも提案できます。</p>
        <div class="form-group">
          <label class="form-label">スタート地点</label>
          <select class="form-select" onchange="plSetCourseOption('courseBase', this.value)">
            <option value="current" ${ui.courseBase === 'current' ? 'selected' : ''}>${esc(currentLabel)}</option>
            <optgroup label="主要駅">${stationOpts}</optgroup>
            <optgroup label="遠征LIVE会場">${venueOpts}</optgroup>
            <optgroup label="都道府県">${prefOpts}</optgroup>
          </select>
        </div>
        <div class="pl-course-form-row">
          <div class="form-group">
            <label class="form-label">立ち寄り数</label>
            <select class="form-select" onchange="plSetCourseOption('courseStops', this.value)">
              ${[2, 3, 4, 5, 6].map(n => `<option value="${n}" ${Number(ui.courseStops) === n ? 'selected' : ''}>${n}か所</option>`).join('')}
            </select>
          </div>
          <div class="form-group pl-course-check">
            <label class="pl-check-label"><input type="checkbox" ${ui.courseUnvisited ? 'checked' : ''} onchange="plSetCourseOption('courseUnvisited', this.checked)"> 未訪問の聖地を優先</label>
          </div>
        </div>
        <button class="btn btn-primary btn-full" onclick="plBuildCourse()">✨ コースを提案する</button>
      </div>
      ${resultHtml}`;
  }

  // ===== 記録ビュー =====
  function heatmapHtml() {
    const year = Number(ui.year) || new Date().getFullYear();
    const counts = {};
    Object.values(plState().visited).forEach(e => {
      if (e && e.done && e.date && e.date.indexOf(year + '-') === 0) counts[e.date] = (counts[e.date] || 0) + 1;
    });
    const jan1 = new Date(year, 0, 1);
    const dec31 = new Date(year, 11, 31);
    const start = new Date(jan1);
    start.setDate(start.getDate() - start.getDay());
    const totalDays = Math.round((dec31 - start) / 86400000) + 1;
    const weeks = Math.ceil(totalDays / 7);
    const cells = [];
    for (let i = 0; i < weeks * 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const inYear = d.getFullYear() === year;
      const c = counts[iso] || 0;
      const lvl = c === 0 ? 0 : (c === 1 ? 1 : (c === 2 ? 2 : 3));
      const isToday = iso === todayIso();
      cells.push(`<button class="pl-heat-cell lvl-${lvl} ${inYear ? '' : 'is-out'} ${ui.day === iso ? 'is-selected' : ''} ${isToday ? 'is-today' : ''}" ${inYear ? `onclick="plSelectDay('${iso}')"` : 'disabled'} title="${iso}${c ? ' 訪問' + c + '件' : ''}"></button>`);
    }
    const monthLabels = [];
    for (let m = 0; m < 12; m++) {
      const first = new Date(year, m, 1);
      const col = Math.floor((first - start) / 86400000 / 7) + 1;
      monthLabels.push(`<span style="grid-column:${col} / span 4;">${m + 1}月</span>`);
    }
    return `<div class="pl-heat-card">
      <div class="pl-heat-head">
        <button class="pl-year-btn" onclick="plChangeYear(-1)" aria-label="前年">‹</button>
        <b>${year}年の訪問カレンダー</b>
        <button class="pl-year-btn" onclick="plChangeYear(1)" aria-label="次年">›</button>
      </div>
      <div class="pl-heat-months" style="grid-template-columns:repeat(${weeks}, 1fr);">${monthLabels.join('')}</div>
      <div class="pl-heat-scroll"><div class="pl-heat-grid" style="grid-template-columns:repeat(${weeks}, 1fr);">${cells.join('')}</div></div>
      <div class="pl-heat-legend"><span>少</span><i class="lvl-0"></i><i class="lvl-1"></i><i class="lvl-2"></i><i class="lvl-3"></i><span>多</span></div>
    </div>`;
  }
  function recordHtml() {
    const entries = Object.keys(plState().visited)
      .map(id => ({ id, e: plState().visited[id], p: PLACE_MAP.get(id) }))
      .filter(x => x.p && x.e && x.e.done);
    entries.sort((a, b) => String(b.e.date || '').localeCompare(String(a.e.date || '')) || (Number(b.e.doneAt) || 0) - (Number(a.e.doneAt) || 0));
    const photoCount = entries.reduce((s, x) => s + (Array.isArray(x.e.photos) ? x.e.photos.length : 0), 0);
    const ratings = entries.map(x => Number(x.e.rating) || 0).filter(r => r > 0);
    const avg = ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : '—';
    const prefCount = new Set(entries.map(x => x.p.pref)).size;
    const shown = ui.day ? entries.filter(x => x.e.date === ui.day) : entries;
    const histHtml = shown.length ? shown.map(x => {
      const r = Number(x.e.rating) || 0;
      const stars = r ? `<span class="pl-hist-stars">${'★'.repeat(r)}${'☆'.repeat(5 - r)}</span>` : '';
      const pc = Array.isArray(x.e.photos) ? x.e.photos.length : 0;
      return `<div class="pl-hist-card">
        <div class="pl-hist-date"><b>${esc(x.e.date || '日付未設定')}</b><span>${esc(x.p.pref)}</span></div>
        <div class="pl-hist-main" onclick="plOpenDetail('${x.p.id}')">
          <div class="pl-hist-name">${esc(x.p.name)} ${stars}</div>
          <div class="pl-hist-title">${esc(x.p.title)}</div>
          ${x.e.memo ? `<div class="pl-hist-memo">📝 ${esc(x.e.memo)}</div>` : ''}
          ${pc ? `<div class="pl-hist-photos" data-hist-photos="${x.p.id}">📷 ${pc}枚</div>` : ''}
        </div>
      </div>`;
    }).join('') : `<div class="empty-state">${ui.day ? 'この日の訪問記録はありません。' : 'まだ訪問記録がありません。聖地の詳細から「行った！」を記録すると、ここに履歴が残ります。'}</div>`;
    return `
      <div class="pl-record-stats">
        <div class="pl-record-stat"><b>${entries.length}</b><span>訪問した聖地</span></div>
        <div class="pl-record-stat"><b>${prefCount}</b><span>都道府県</span></div>
        <div class="pl-record-stat"><b>${photoCount}</b><span>写真</span></div>
        <div class="pl-record-stat"><b>${avg}</b><span>平均評価</span></div>
      </div>
      ${heatmapHtml()}
      <div class="pl-results-head">
        <span>${ui.day ? `${esc(ui.day)} の訪問` : '訪問履歴'} <b>${shown.length}</b> 件</span>
        ${ui.day ? '<button class="pl-link-inline" onclick="plSelectDay(\'\')">全日程を表示</button>' : ''}
      </div>
      <div class="pl-hist-list">${histHtml}</div>`;
  }
  function hydrateRecordThumbs() {
    document.querySelectorAll('[data-hist-photos]').forEach(async el => {
      const id = el.getAttribute('data-hist-photos');
      const e = entryOf(id);
      if (!e || !Array.isArray(e.photos) || !e.photos.length) return;
      const rec = await photoGet(e.photos[0]);
      if (!rec) return;
      el.innerHTML = `<img class="pl-hist-thumb" src="${rec.dataUrl}" alt="訪問写真">` + (e.photos.length > 1 ? `<span class="pl-hist-more">+${e.photos.length - 1}</span>` : '');
    });
  }

  // ===== ビュー切替 =====
  async function plRenderView() {
    const host = document.getElementById('plView');
    if (!host) return;
    if (ui.view === 'map') {
      host.innerHTML = mapViewHtml();
      updateResults();
      await mountMap();
    } else if (ui.view === 'nearby') {
      host.innerHTML = nearbyHtml();
      updateResults();
    } else if (ui.view === 'list') {
      host.innerHTML = listViewHtml();
      updateResults();
    } else if (ui.view === 'stamps') {
      host.innerHTML = stampsHtml();
    } else if (ui.view === 'courses') {
      host.innerHTML = coursesHtml();
    } else if (ui.view === 'record') {
      host.innerHTML = recordHtml();
      hydrateRecordThumbs();
      const hs = host.querySelector('.pl-heat-scroll');
      if (hs && (Number(ui.year) || new Date().getFullYear()) === new Date().getFullYear()) {
        hs.scrollLeft = hs.scrollWidth;
      }
    }
    renderHero();
    renderViewTabs();
  }

  function refreshAfterChange(modalId) {
    renderHero();
    if (ui.view === 'map') {
      updateResults();
      updateMapMarkers();
    } else if (ui.view === 'list' || ui.view === 'nearby') {
      updateResults();
    } else {
      plRenderView();
    }
    if (modalId) {
      const p = PLACE_MAP.get(modalId);
      const body = document.getElementById('pilgrimageModalBody');
      if (p && body) {
        const sheet = body.closest('.modal-sheet');
        const top = sheet ? sheet.scrollTop : 0;
        body.innerHTML = detailHtml(p);
        renderDetailPhotos(modalId);
        if (sheet) sheet.scrollTop = top;
      }
    }
  }

  // ===== 詳細モーダル =====
  function detailHtml(p) {
    const v = entryOf(p.id);
    const done = isVisited(p.id);
    const rating = v ? (Number(v.rating) || 0) : 0;
    const hasArticle = p.officialUrl && p.officialUrl !== p.youtubeUrl;
    const youtubeUrl = safeUrl(p.youtubeUrl);
    const officialUrl = safeUrl(p.officialUrl);
    const approximate = placeApproximate(p);
    return `<div class="modal-head">
        <h3 class="modal-title">📍 聖地詳細</h3>
        <button class="close-btn" onclick="plCloseDetail()" aria-label="閉じる">×</button>
      </div>
      <div class="pl-detail-hero">
        <div class="pl-detail-chips">
          <span class="pl-chip-pref">${esc(p.pref)}</span>
          <span class="pl-chip-region">${esc(p.region)}</span>
          <span class="pl-conf pl-conf-${p.confidence}">${CONF_LABEL[p.confidence] || ''}</span>
        </div>
        <div class="pl-detail-name">${esc(p.name || '名称未特定')}</div>
        ${p.identification === 'unidentified' ? '<div class="pl-unidentified pl-unidentified-detail">店舗未特定</div>' : ''}
        <div class="pl-detail-title">${esc(p.title)}</div>
        <div class="pl-detail-meta">${esc(p.source)}${p.publishedAt ? ' ・ ' + esc(p.publishedAt) : ''}</div>
        <div class="pl-card-tags">${tagChips(p, 6)}</div>
      </div>
      ${placeDetailsHtml(p, false)}
      ${placeCaution(p) ? `<div class="pl-place-caution pl-place-caution-detail">⚠ ${esc(placeCaution(p))}</div>` : ''}
      ${placeLinksHtml(p, true)}
      <div class="pl-detail-actions">
        ${youtubeUrl ? `<a class="pl-link-btn is-primary" href="${youtubeUrl}" target="_blank" rel="noopener noreferrer">▶ YouTubeで見る</a>` : ''}
        ${hasArticle && officialUrl ? `<a class="pl-link-btn" href="${officialUrl}" target="_blank" rel="noopener noreferrer">📰 公式記事</a>` : ''}
        <a class="pl-link-btn" href="${mapSearchUrl(p)}" target="_blank" rel="noopener">🗺 Googleマップ</a>
        ${approximate ? '<span class="pl-link-btn is-disabled" aria-disabled="true" title="正確な店舗地点が確認できないため利用できません">🧭 経路は利用不可</span>' : `<a class="pl-link-btn" href="${routeUrl(p)}" target="_blank" rel="noopener noreferrer">🧭 経路を調べる</a>`}
      </div>
      <div class="pl-visit-box">
        <button class="pl-visit-toggle ${done ? 'is-on' : ''}" onclick="plToggleVisited('${p.id}', true)">
          ${done ? '✓ 行った！（タップで取消）' : '＋ 行った！と記録する'}
        </button>
        ${done ? `
          <div class="pl-visit-form">
            <div class="pl-form-row">
              <label class="pl-form-label">訪問日</label>
              <input class="form-input pl-date-input" type="date" value="${esc(v.date || todayIso())}" onchange="plSetVisitField('${p.id}','date',this.value)">
            </div>
            <div class="pl-form-row">
              <label class="pl-form-label">評価</label>
              <div class="pl-stars">${[1, 2, 3, 4, 5].map(n => `<button class="pl-star ${n <= rating ? 'is-on' : ''}" onclick="plSetRating('${p.id}',${n})" aria-label="${n}つ星">★</button>`).join('')}</div>
            </div>
            <div class="pl-form-row">
              <label class="pl-form-label">メモ</label>
              <textarea class="form-input" rows="2" placeholder="例: 感想・混雑・おすすめの時間" onchange="plSetVisitField('${p.id}','memo',this.value)">${esc(v.memo || '')}</textarea>
            </div>
            <div class="pl-form-row">
              <label class="pl-form-label">写真</label>
              <input id="plPhotoInput" type="file" accept="image/*" multiple style="display:none" onchange="plAddPhotos('${p.id}', this)">
              <button class="btn btn-soft btn-sm" onclick="document.getElementById('plPhotoInput').click()">📷 写真を追加</button>
              <div id="plPhotoGrid" class="pl-photo-grid"></div>
            </div>
          </div>` : '<p class="pl-visit-hint">「行った！」を押すと、訪問日・評価・メモ・写真を残せます。</p>'}
      </div>`;
  }
  async function renderDetailPhotos(id) {
    const grid = document.getElementById('plPhotoGrid');
    if (!grid) return;
    const e = entryOf(id);
    const ids = (e && Array.isArray(e.photos)) ? e.photos : [];
    if (!ids.length) { grid.innerHTML = '<span class="pl-photo-empty">まだ写真がありません</span>'; return; }
    const recs = (await Promise.all(ids.map(pid => photoGet(pid)))).filter(Boolean);
    if (!recs.length) { grid.innerHTML = '<span class="pl-photo-empty">写真データが見つかりません</span>'; return; }
    grid.innerHTML = recs.map(rec => `<div class="pl-photo-thumb">
      <img src="${rec.dataUrl}" alt="聖地の写真" onclick="plViewPhoto('${rec.id}')">
      <button onclick="plDeletePhoto('${id}','${rec.id}')" aria-label="写真を削除">×</button>
    </div>`).join('');
  }

  // ===== 写真 =====
  function resizeImage(file, maxSide, quality) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('read error'));
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          try {
            let w = img.naturalWidth || img.width;
            let h = img.naturalHeight || img.height;
            const scale = Math.min(1, maxSide / Math.max(w, h));
            w = Math.max(1, Math.round(w * scale));
            h = Math.max(1, Math.round(h * scale));
            const canvas = document.createElement('canvas');
            canvas.width = w; canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            resolve(canvas.toDataURL('image/jpeg', quality));
          } catch (err) { reject(err); }
        };
        img.onerror = () => reject(new Error('image decode error'));
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // ===== 公開ハンドラ =====
  window.renderPilgrimageTab = function () {
    const container = document.getElementById('panel-pilgrimage');
    if (!container) return;
    if (!container.dataset.plReady) {
      container.dataset.plReady = '1';
      container.innerHTML = `<div class="pl-hero">
          <div class="pl-hero-deco"></div>
          <div class="pl-hero-row">
            <div>
              <div class="pl-hero-kicker">NOGIZAKA46 PILGRIMAGE</div>
              <h2 class="pl-hero-title">聖地巡礼マップ</h2>
              <div class="pl-hero-sub">${esc(META.total || PLACES.length)}か所 ・ ${esc(META.prefCount || PREF_ORDER.length)}都道府県</div>
            </div>
            <div class="pl-ring" id="plRing"></div>
          </div>
          <div class="pl-hero-badges" id="plHeroBadges"></div>
        </div>
        <div id="plViewTabs" class="pl-view-tabs"></div>
        <div id="plView"></div>`;
    }
    renderHero();
    renderViewTabs();
    plRenderView();
  };
  window.plSetView = function (view) {
    ui.view = view;
    if (view === 'map' && navigator.onLine === false) ui.mapMode = 'svg';
    plRenderView();
    if (typeof window.scrollTo === 'function') window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  window.plSetFilter = function (key, value) {
    if (key === 'region') { ui.region = value; ui.pref = 'all'; }
    else if (key === 'pref') { ui.pref = value; }
    else if (key === 'status') { ui.status = value; }
    plRenderView();
  };
  window.plSetTag = function (tag) {
    ui.tag = tag === ui.tag ? 'all' : tag;
    plRenderView();
  };
  window.plSetQuery = function (value) {
    ui.query = value;
    clearTimeout(queryTimer);
    queryTimer = setTimeout(() => {
      if (ui.view === 'map') { updateResults(); updateMapMarkers(); }
      else if (ui.view === 'list' || ui.view === 'nearby') updateResults();
    }, 180);
  };
  window.plToggleMapMode = function () {
    const showingSvg = ui.mapMode === 'svg' || ui.leafletFailed || navigator.onLine === false;
    if (showingSvg) { ui.mapMode = 'leaflet'; ui.leafletFailed = false; ui.mapStatus = ''; tileErrorCount = 0; }
    else { ui.mapMode = 'svg'; ui.mapStatus = ''; }
    plRenderView();
  };
  window.plLocate = function () {
    return new Promise(resolve => {
      if (!navigator.geolocation) { toast('この端末では位置情報を利用できません'); resolve(false); return; }
      toast('現在地を取得中…');
      navigator.geolocation.getCurrentPosition(pos => {
        ui.base = { key: 'current', label: '現在地', lat: pos.coords.latitude, lng: pos.coords.longitude };
        toast('現在地を取得しました');
        if (ui.view === 'map') { updateMapMarkers(); }
        else { plRenderView(); }
        resolve(true);
      }, () => {
        toast('位置情報を取得できませんでした（許可設定をご確認ください）');
        resolve(false);
      }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
    });
  };
  window.plLocateAndNearby = async function () {
    ui.view = 'nearby';
    plRenderView();
    if (typeof window.scrollTo === 'function') window.scrollTo({ top: 0, behavior: 'smooth' });
    await window.plLocate();
  };
  window.plSetBaseFromSelect = function (key) {
    const b = PRESET_BASES.find(x => x.key === key);
    if (!b) return;
    ui.base = { key: b.key, label: b.label, lat: b.lat, lng: b.lng };
    plRenderView();
  };
  window.plShowPref = function (pref) {
    ui.pref = pref; ui.region = 'all'; ui.tag = 'all'; ui.status = 'all'; ui.query = '';
    ui.view = 'list';
    plRenderView();
    if (typeof window.scrollTo === 'function') window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  window.plSetCourseOption = function (key, value) {
    if (key === 'courseUnvisited') ui.courseUnvisited = !!value;
    else ui[key] = value;
    ui.courseResult = null;
    ui.courseError = '';
    plRenderView();
  };
  window.plBuildCourse = function () {
    computeCourse();
    plRenderView();
    if (ui.courseResult && ui.courseResult.stops.length) {
      toast(`モデルコースを提案しました（${ui.courseResult.stops.length}か所）`);
    }
  };
  window.plSelectDay = function (iso) {
    ui.day = ui.day === iso ? '' : iso;
    plRenderView();
  };
  window.plChangeYear = function (delta) {
    ui.year = (Number(ui.year) || new Date().getFullYear()) + delta;
    plRenderView();
  };
  window.plOpenDetail = function (id) {
    const p = PLACE_MAP.get(id);
    const body = document.getElementById('pilgrimageModalBody');
    const modal = document.getElementById('pilgrimageModal');
    if (!p || !body || !modal) return;
    ui.detailId = id;
    body.innerHTML = detailHtml(p);
    modal.classList.add('open');
    renderDetailPhotos(id);
  };
  window.plCloseDetail = function () {
    const modal = document.getElementById('pilgrimageModal');
    if (modal) modal.classList.remove('open');
    ui.detailId = null;
  };
  window.plToggleVisited = function (id, fromModal) {
    const st = plState();
    const cur = st.visited[id];
    const was = !!(cur && cur.done);
    if (was) {
      cur.done = false;
      cur.doneAt = Date.now();
      toast('訪問記録を取り消しました');
    } else {
      const e = cur || { memo: '', rating: 0, photos: [], date: todayIso() };
      e.done = true;
      if (!e.date) e.date = todayIso();
      if (!Array.isArray(e.photos)) e.photos = [];
      e.doneAt = Date.now();
      st.visited[id] = e;
      toast('✓ 行った！に記録しました');
    }
    persist();
    refreshAfterChange(fromModal ? id : null);
  };
  window.plSetVisitField = function (id, field, value) {
    const e = ensureEntry(id);
    if (field === 'date' || field === 'memo') e[field] = value;
    persist();
    refreshAfterChange(id);
  };
  window.plSetRating = function (id, rating) {
    const e = ensureEntry(id);
    e.rating = Number(rating) || 0;
    persist();
    refreshAfterChange(id);
  };
  window.plAddPhotos = async function (id, input) {
    const files = input && input.files ? Array.from(input.files) : [];
    if (!files.length) return;
    const e = ensureEntry(id);
    let added = 0;
    for (const file of files) {
      try {
        const dataUrl = await resizeImage(file, 720, 0.72);
        const pid = `ph_${id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        const rec = { id: pid, placeId: id, dataUrl, createdAt: Date.now() };
        await photoPut(rec);
        photoCache.set(pid, rec);
        e.photos.push(pid);
        added += 1;
      } catch (err) {
        toast('写真の読み込みに失敗しました');
      }
    }
    input.value = '';
    if (added) {
      persist();
      await renderDetailPhotos(id);
      if (ui.view === 'record') plRenderView();
      toast(`写真を${added}枚保存しました`);
    }
  };
  window.plDeletePhoto = async function (id, pid) {
    const e = entryOf(id);
    if (e && Array.isArray(e.photos)) {
      e.photos = e.photos.filter(x => x !== pid);
      persist();
    }
    await photoDel(pid);
    await renderDetailPhotos(id);
    if (ui.view === 'record') plRenderView();
    toast('写真を削除しました');
  };
  window.plViewPhoto = async function (pid) {
    const rec = await photoGet(pid);
    if (!rec) return;
    const overlay = document.createElement('div');
    overlay.className = 'pl-lightbox';
    overlay.innerHTML = `<img src="${rec.dataUrl}" alt="聖地の写真"><button aria-label="閉じる">×</button>`;
    overlay.addEventListener('click', () => overlay.remove());
    document.body.appendChild(overlay);
  };

  // 初期化時、万が一タブが開かれていれば描画
  if (document.readyState !== 'loading') {
    if (typeof appState !== 'undefined' && appState.activeTab === 'pilgrimage') {
      setTimeout(() => { try { window.renderPilgrimageTab(); } catch (e) { /* ignore */ } }, 0);
    }
  } else {
    document.addEventListener('DOMContentLoaded', () => {
      if (typeof appState !== 'undefined' && appState.activeTab === 'pilgrimage') {
        setTimeout(() => { try { window.renderPilgrimageTab(); } catch (e) { /* ignore */ } }, 0);
      }
    });
  }
})();
