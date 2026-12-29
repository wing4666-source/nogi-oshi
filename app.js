// NOGI OSHI v1.0 - 乃木坂46 推し活アプリ（完成版）
// 実時刻連動・継続番組の放送日自動延長・全カテゴリCRUD・JSONバックアップ＆復元・オフライン対応PWA

const APP_VERSION = 'v1.1 聖地巡礼';
const STORAGE_KEY = 'nogi_oshi_app_v4';
const SAMPLE_IDS = new Set(['mg-sample-1', 'mg-sample-2', 'gd-1', 'gd-2', 'gd-3', 'gd-4', 'ex-1', 'ex-2']);

const defaultState = {
  oshiIds: ['inoue', 'endo', 'suzuki'],
  activeTab: 'home',
  schedGen: 'all',
  schedMemberId: 'all',
  schedCat: 'all',
  schedOnlyOshi: false,
  schedHidePast: false,
  customSchedules: [],
  hiddenScheduleIds: [],
  doneScheduleIds: [],
  ticketStatuses: {
    'tk-15th-ariake': '未応募',
    'tk-central-2027': '未応募',
    'tk-statan-six': '確認中',
    'tk-15th-dome': '待機中',
    'tk-43rd-meguri': '未応募'
  },
  ticketReminders: ['tk-15th-ariake', 'tk-central-2027'],
  ticketMemos: {},
  customTickets: [],
  hiddenTicketIds: [],
  // メディアタブ状態
  mediaSubTab: 'all', // 'all' | 'lives' | 'variety' | 'radio'
  mediaPlatform: 'all',
  mediaCategory: 'all',
  mediaShow: 'all',
  mediaOnlyOshi: false,
  mediaOnlyFav: false,
  mediaQuery: '',
  favMediaIds: ['m-kimiloss-mv', 'm-rad-ann-ytm-pl', 'm-var-kojichu-1220', 'm-live-nogidoga-bdl'],
  customMedia: [],
  // LIVE一覧状態
  liveCat: 'all',
  liveQuery: '',
  watchedLiveIds: [],
  customLives: [],
  hiddenLiveIds: [],
  // バラエティ＆ラジオ放送日（月日）状態
  activeVarietyId: 'kojichu',
  varietyYearIdx: 0,
  varietyMonth: 'all',
  varietyQuery: '',
  activeRadioId: 'rad-ann',
  radioYearIdx: 0,
  radioMonth: 'all',
  endDates: {}, // 番組ごとの最新放送日オーバーライド（YYYY-MM-DD）
  customEpisodes: {}, // { [showId]: [{ key: 'YYYY-MM-DD', title: string }] }
  editedEpisodeTitles: {}, // { [`${showId}:${key}`]: string }
  watchedEpisodes: [], // "showId:YYYY-MM-DD"
  epMemos: {},
  // 推し活管理タブ（ミーグリ / グッズ / 収支）
  oshikatsuSubTab: 'meguri', // 'meguri' | 'goods' | 'expenses'
  meguriList: null, // 初回のみ DEFAULT_MEGURI で初期化
  goodsList: null,  // 初回のみ DEFAULT_GOODS で初期化
  goodsFilter: 'all',
  expenseList: null, // 初回のみ DEFAULT_EXPENSES で初期化
  expenseCatFilter: 'all',
  pilgrimage: { visited: {} },
  pwaBannerDismissed: false
};

let deferredInstallPrompt = null;
let resetConfirmArmed = false;
let appState = loadState();

function normalizeLoadedState(parsed) {
  const base = structuredClone(defaultState);
  const merged = { ...base, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
  if (!Array.isArray(merged.oshiIds)) merged.oshiIds = [...defaultState.oshiIds];
  if (!Array.isArray(merged.customSchedules)) merged.customSchedules = [];
  if (!Array.isArray(merged.hiddenScheduleIds)) merged.hiddenScheduleIds = [];
  if (!Array.isArray(merged.doneScheduleIds)) merged.doneScheduleIds = [];
  if (!merged.ticketStatuses || typeof merged.ticketStatuses !== 'object') merged.ticketStatuses = { ...defaultState.ticketStatuses };
  if (!Array.isArray(merged.ticketReminders)) merged.ticketReminders = [];
  if (!merged.ticketMemos || typeof merged.ticketMemos !== 'object') merged.ticketMemos = {};
  if (!Array.isArray(merged.customTickets)) merged.customTickets = [];
  if (!Array.isArray(merged.hiddenTicketIds)) merged.hiddenTicketIds = [];
  if (!Array.isArray(merged.favMediaIds)) merged.favMediaIds = [];
  if (!Array.isArray(merged.customMedia)) merged.customMedia = [];
  if (!Array.isArray(merged.watchedLiveIds)) merged.watchedLiveIds = [];
  if (!Array.isArray(merged.customLives)) merged.customLives = [];
  if (!Array.isArray(merged.hiddenLiveIds)) merged.hiddenLiveIds = [];
  if (!merged.endDates || typeof merged.endDates !== 'object') merged.endDates = {};
  if (!merged.customEpisodes || typeof merged.customEpisodes !== 'object') merged.customEpisodes = {};
  if (!merged.editedEpisodeTitles || typeof merged.editedEpisodeTitles !== 'object') merged.editedEpisodeTitles = {};
  if (!Array.isArray(merged.watchedEpisodes)) merged.watchedEpisodes = [];
  if (!merged.epMemos || typeof merged.epMemos !== 'object') merged.epMemos = {};
  if (!Array.isArray(merged.meguriList)) merged.meguriList = structuredClone(DEFAULT_MEGURI);
  if (!Array.isArray(merged.goodsList)) merged.goodsList = structuredClone(DEFAULT_GOODS);
  if (!Array.isArray(merged.expenseList)) merged.expenseList = structuredClone(DEFAULT_EXPENSES);
  if (!merged.pilgrimage || typeof merged.pilgrimage !== 'object' || Array.isArray(merged.pilgrimage)) merged.pilgrimage = { visited: {} };
  if (!merged.pilgrimage.visited || typeof merged.pilgrimage.visited !== 'object' || Array.isArray(merged.pilgrimage.visited)) merged.pilgrimage.visited = {};
  return merged;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
      || localStorage.getItem('nogi_oshi_app_v3')
      || localStorage.getItem('nogi_oshi_app_v2')
      || localStorage.getItem('nogi_oshi_app_v1');
    if (!raw) {
      return normalizeLoadedState(null);
    }
    return normalizeLoadedState(JSON.parse(raw));
  } catch {
    return normalizeLoadedState(null);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch {
    // ignore storage quota errors
  }
}

// ===== 実時刻・日付ユーティリティ =====
function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatIsoDate(y, m, d) {
  return `${y}-${pad2(m)}-${pad2(d)}`;
}

function getTodayIso() {
  const now = new Date();
  return formatIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

function getCurrentYear() {
  return new Date().getFullYear();
}

function formatTodayBanner() {
  const now = new Date();
  const dows = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  return `${now.getFullYear()}.${pad2(now.getMonth() + 1)}.${pad2(now.getDate())} ${dows[now.getDay()]}`;
}

function formatDateParts(isoDate) {
  const fallback = getTodayIso();
  const [y, m, d] = String(isoDate || fallback).split('-').map(Number);
  const dt = new Date(y || getCurrentYear(), (m || 1) - 1, d || 1);
  const dows = ['日', '月', '火', '水', '木', '金', '土'];
  return {
    y: dt.getFullYear(),
    m: dt.getMonth() + 1,
    d: dt.getDate(),
    month: `${dt.getMonth() + 1}月`,
    day: String(dt.getDate()),
    dow: dows[dt.getDay()]
  };
}

function formatMdJa(isoDate) {
  const p = formatDateParts(isoDate);
  return `${p.m}月${p.d}日(${p.dow})`;
}

function formatYmdJa(isoDate) {
  const p = formatDateParts(isoDate);
  return `${p.y}年${p.m}月${p.d}日`;
}

function addDaysIso(isoDate, deltaDays) {
  const fallback = getTodayIso();
  const [y, m, d] = String(isoDate || fallback).split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  return formatIsoDate(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
}

function formatYen(n) {
  return `¥${Number(n || 0).toLocaleString('ja-JP')}`;
}

function isPastTargetIso(targetIso) {
  if (!targetIso) return false;
  const target = new Date(targetIso);
  if (isNaN(target.getTime())) return false;
  return target.getTime() <= Date.now();
}

function formatCountdown(targetIso, label = '') {
  const now = new Date();
  const target = new Date(targetIso);
  const diff = target - now;
  if (isNaN(diff)) return '';
  if (diff <= 0) {
    if (String(label).includes('締切')) return '締切済み';
    if (String(label).includes('開始')) return '受付開始済み';
    return '開催済み／期間経過';
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  if (days > 0) return `あと ${days}日 ${hours}時間`;
  return `あと ${hours}時間 ${mins}分`;
}

function getMember(id) {
  return MEMBERS.find(m => m.id === id);
}

function getColorHex(name) {
  return COLOR_MAP[name] || '#742581';
}

function getAvatarStyle(member) {
  const c1 = getColorHex(member.pl[0]);
  const c2 = getColorHex(member.pl[1]);
  const safe1 = c1 === '#f3f4f6' ? '#9333ea' : c1;
  const safe2 = c2 === '#f3f4f6' ? '#742581' : c2;
  return `background: linear-gradient(135deg, ${safe1}, ${safe2});`;
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.remove('show'), 2500);
}

function isSampleItem(item) {
  return Boolean(item && (item.isSample || SAMPLE_IDS.has(item.id)));
}

function countSampleItems() {
  const m = appState.meguriList.filter(isSampleItem).length;
  const g = appState.goodsList.filter(isSampleItem).length;
  const e = appState.expenseList.filter(isSampleItem).length;
  return m + g + e;
}

function countHiddenDefaults() {
  return (appState.hiddenScheduleIds?.length || 0)
    + (appState.hiddenTicketIds?.length || 0)
    + (appState.hiddenLiveIds?.length || 0);
}

// ===== Google カレンダーワンタップ追加 URL ビルダー =====
function buildGoogleCalendarUrl({ title, datesParam, details = '', location = '' }) {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: datesParam,
    details,
    location,
    ctz: 'Asia/Tokyo'
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function buildScheduleCalendarUrl(item) {
  const [y, m, d] = String(item.date || getTodayIso()).split('-').map(Number);
  const timeMatch = String(item.time || '').match(/^(\d{1,2}):(\d{2})$/);
  let datesParam;
  if (timeMatch) {
    let hh = Number(timeMatch[1]);
    const mm = Number(timeMatch[2]);
    let dayOffset = 0;
    if (hh >= 24) {
      dayOffset = Math.floor(hh / 24);
      hh = hh % 24;
    }
    const startDt = new Date(y, m - 1, d + dayOffset, hh, mm);
    const endDt = new Date(startDt.getTime() + 60 * 60 * 1000);
    const fmt = dt => `${dt.getFullYear()}${pad2(dt.getMonth() + 1)}${pad2(dt.getDate())}T${pad2(dt.getHours())}${pad2(dt.getMinutes())}00`;
    datesParam = `${fmt(startDt)}/${fmt(endDt)}`;
  } else {
    const startDt = new Date(y, m - 1, d);
    const endDt = new Date(y, m - 1, d + 1);
    const fmtDay = dt => `${dt.getFullYear()}${pad2(dt.getMonth() + 1)}${pad2(dt.getDate())}`;
    datesParam = `${fmtDay(startDt)}/${fmtDay(endDt)}`;
  }
  const memberNames = item.members.includes('all')
    ? '乃木坂46 全員'
    : item.members.map(id => getMember(id)?.name || id).join('・');
  const details = [
    `ジャンル: ${item.category}`,
    `出演: ${memberNames}`,
    item.channel ? `場所/放送局: ${item.channel}` : '',
    item.url ? `詳細URL: ${item.url}` : ''
  ].filter(Boolean).join('\n');
  return buildGoogleCalendarUrl({
    title: `【乃木坂46】${item.title}`,
    datesParam,
    details,
    location: item.channel || ''
  });
}

function buildTicketCalendarUrl(tk) {
  let datesParam;
  if (tk.targetIso) {
    const m = String(tk.targetIso).match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    if (m) {
      const startDt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]));
      const endDt = new Date(startDt.getTime() + 30 * 60 * 1000);
      const fmt = dt => `${dt.getFullYear()}${pad2(dt.getMonth() + 1)}${pad2(dt.getDate())}T${pad2(dt.getHours())}${pad2(dt.getMinutes())}00`;
      datesParam = `${fmt(startDt)}/${fmt(endDt)}`;
    }
  }
  if (!datesParam) {
    const startIso = getTodayIso();
    const endIso = addDaysIso(startIso, 1);
    datesParam = `${startIso.replace(/-/g, '')}/${endIso.replace(/-/g, '')}`;
  }
  const label = tk.countdownLabel ? `（${tk.countdownLabel.replace(/まで$/, '')}）` : '';
  const details = [
    `受付: ${tk.round || ''}`,
    `期間: ${tk.period || ''}`,
    `公演: ${tk.dates || ''}`,
    tk.url ? `公式URL: ${tk.url}` : ''
  ].filter(Boolean).join('\n');
  return buildGoogleCalendarUrl({
    title: `【チケット】${tk.title}${label}`,
    datesParam,
    details,
    location: tk.venue || ''
  });
}

function buildMeguriCalendarUrl(mg) {
  const slotTime = {
    '第1部': [10, 0],
    '第2部': [11, 30],
    '第3部': [13, 30],
    '第4部': [15, 0],
    '第5部': [16, 30]
  };
  const [y, m, d] = String(mg.date || getTodayIso()).split('-').map(Number);
  const [hh, mm] = slotTime[mg.slot] || [10, 0];
  const startDt = new Date(y, m - 1, d, hh, mm);
  const endDt = new Date(startDt.getTime() + 60 * 60 * 1000);
  const fmt = dt => `${dt.getFullYear()}${pad2(dt.getMonth() + 1)}${pad2(dt.getDate())}T${pad2(dt.getHours())}${pad2(dt.getMinutes())}00`;
  const member = getMember(mg.memberId)?.name || 'メンバー';
  return buildGoogleCalendarUrl({
    title: `【ミーグリ】${member} ${mg.slot}（${mg.count}枚）`,
    datesParam: `${fmt(startDt)}/${fmt(endDt)}`,
    details: `${mg.eventName}\n状態: ${mg.status}\nメモ: ${mg.memo || ''}`,
    location: 'forTUNE music ミーグリ'
  });
}

function platformMeta(plat) {
  const map = {
    ytmusic: { label: 'YT Music', cls: 'plat-ytmusic', bg: 'plat-bg-ytmusic' },
    youtube: { label: 'YouTube', cls: 'plat-youtube', bg: 'plat-bg-youtube' },
    nogidoga: { label: 'のぎ動画', cls: 'plat-nogidoga', bg: 'plat-bg-nogidoga' },
    bilibili: { label: 'Bilibili', cls: 'plat-bilibili', bg: 'plat-bg-bilibili' },
    vk: { label: 'VK Video', cls: 'plat-vk', bg: 'plat-bg-vk' }
  };
  return map[plat] || { label: plat, cls: 'badge-gray', bg: 'plat-bg-youtube' };
}

// ===== Bilibili / YouTube Music / VK アプリ直接起動（Android intent:// ・iOS/非Chromeカスタムスキーム・Webフォールバック） =====
const KNOWN_BILI_SHORT_SPACES = {
  'x0jijby': '3493131016211048', // 佑捺酱卡哇伊（乃木坂スター誕生）
  'rnxwbzz': '6282921' // みずき天（乃木坂ラジオ）
};

function parseBilibiliDeepLink(rawUrl) {
  const raw = String(rawUrl || '').trim();
  if (!raw) return null;

  let u;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  const host = u.hostname.toLowerCase();
  if (!host.includes('bilibili.com') && host !== 'b23.tv') return null;

  // 1. 既知の b23.tv 短縮チャンネルURL（解決済みUIDへ直接遷移）
  if (host === 'b23.tv') {
    const code = u.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
    if (KNOWN_BILI_SHORT_SPACES[code]) {
      const uid = KNOWN_BILI_SHORT_SPACES[code];
      return {
        app: 'bilibili',
        type: 'space',
        intentScheme: 'bilibili',
        intentPath: `space/${uid}`,
        schemePath: `space/${uid}`,
        schemeUrl: `bilibili://space/${uid}`,
        webUrl: `https://m.bilibili.com/space/${uid}`
      };
    }
    return {
      app: 'bilibili',
      type: 'browser',
      intentScheme: 'bilibili',
      intentPath: `browser?url=${encodeURIComponent(raw)}`,
      schemePath: `browser?url=${encodeURIComponent(raw)}`,
      schemeUrl: `bilibili://browser?url=${encodeURIComponent(raw)}`,
      webUrl: raw
    };
  }

  // 2. チャンネル／ユーザー空間: space.bilibili.com/(ja/)?<uid> または m.bilibili.com/space/<uid>
  const spaceMatch = u.pathname.match(/^(?:\/[a-z]{2})?\/(?:space\/)?(\d+)(?:\/|$)/i);
  if ((host.startsWith('space.bilibili.com') || u.pathname.startsWith('/space/')) && spaceMatch) {
    const uid = spaceMatch[1];
    return {
      app: 'bilibili',
      type: 'space',
      intentScheme: 'bilibili',
      intentPath: `space/${uid}`,
      schemePath: `space/${uid}`,
      schemeUrl: `bilibili://space/${uid}`,
      webUrl: `https://m.bilibili.com/space/${uid}`
    };
  }

  // 3. 動画ページ: /video/BV... または /video/av...
  const videoMatch = u.pathname.match(/\/video\/(BV[0-9A-Za-z]+|av\d+)/i);
  if (videoMatch) {
    const vid = videoMatch[1];
    const norm = vid.toLowerCase().startsWith('av') ? vid.slice(2) : vid;
    return {
      app: 'bilibili',
      type: 'video',
      intentScheme: 'bilibili',
      intentPath: `video/${norm}`,
      schemePath: `video/${norm}`,
      schemeUrl: `bilibili://video/${norm}`,
      webUrl: raw
    };
  }

  // 4. 検索ページ: search.bilibili.com/all?keyword=... または m.bilibili.com/search?keyword=...
  const kw = u.searchParams.get('keyword') || u.searchParams.get('q');
  if (kw && (host.startsWith('search.bilibili.com') || u.pathname.includes('search'))) {
    const encKw = encodeURIComponent(kw);
    return {
      app: 'bilibili',
      type: 'search',
      intentScheme: 'bilibili',
      intentPath: `search?keyword=${encKw}`,
      schemePath: `search?keyword=${encKw}`,
      schemeUrl: `bilibili://search?keyword=${encKw}`,
      webUrl: raw
    };
  }

  // 5. その他の bilibili.com ページ
  return {
    app: 'bilibili',
    type: 'browser',
    intentScheme: 'bilibili',
    intentPath: `browser?url=${encodeURIComponent(raw)}`,
    schemePath: `browser?url=${encodeURIComponent(raw)}`,
    schemeUrl: `bilibili://browser?url=${encodeURIComponent(raw)}`,
    webUrl: raw
  };
}

function parseYtMusicDeepLink(rawUrl) {
  const raw = String(rawUrl || '').trim();
  if (!raw) return null;

  let u;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  const host = u.hostname.toLowerCase();
  if (host !== 'music.youtube.com') return null;

  const pathAndQuery = `${u.pathname}${u.search}${u.hash}`;
  const type = u.pathname.startsWith('/channel/')
    ? 'channel'
    : u.pathname.startsWith('/playlist')
    ? 'playlist'
    : u.pathname.startsWith('/watch')
    ? 'watch'
    : u.pathname.startsWith('/search')
    ? 'search'
    : 'page';

  return {
    app: 'ytmusic',
    type,
    intentScheme: 'https',
    intentPackage: 'com.google.android.apps.youtube.music',
    intentPath: `music.youtube.com${pathAndQuery}`,
    schemeUrl: `youtubemusic://music.youtube.com${pathAndQuery}`,
    androidNonChromeUseWeb: true,
    webUrl: raw
  };
}

function parseVkDeepLink(rawUrl) {
  const raw = String(rawUrl || '').trim();
  if (!raw) return null;

  let u;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  const host = u.hostname.toLowerCase();
  const isVkVideo = host === 'vkvideo.ru' || host.endsWith('.vkvideo.ru');
  const isVkCom = host === 'vk.com' || host.endsWith('.vk.com');
  if (!isVkVideo && !isVkCom) return null;

  const q = u.searchParams.get('q');
  let vkPath = '';
  let type = 'page';

  if (q && (u.pathname === '/' || u.pathname === '' || u.pathname.includes('video') || u.pathname.includes('search'))) {
    vkPath = `vk.com/video?q=${encodeURIComponent(q)}`;
    type = 'search';
  } else {
    const cleanPath = u.pathname && u.pathname !== '/' ? u.pathname : '/video';
    vkPath = `vk.com${cleanPath}${u.search}${u.hash}`;
    type = cleanPath.includes('video') ? 'video' : 'page';
  }

  // package指定を外すことで VK本家(com.vkontakte.android) と VK Video(com.vk.vkvideo) のどちらでも自動起動し、
  // 未インストール時は S.browser_fallback_url（元のWeb URL）へ綺麗にフォールバックする
  return {
    app: 'vk',
    type,
    intentScheme: 'vk',
    intentPath: vkPath,
    schemeUrl: `vk://${vkPath}`,
    webUrl: raw
  };
}

function parseAppDeepLink(rawUrl) {
  return parseBilibiliDeepLink(rawUrl)
    || parseYtMusicDeepLink(rawUrl)
    || parseVkDeepLink(rawUrl);
}

function buildAndroidIntentUrl(info) {
  const pkg = info.intentPackage ? `package=${info.intentPackage};` : '';
  const path = info.intentPath || info.schemePath;
  const scheme = info.intentScheme || 'https';
  return `intent://${path}#Intent;scheme=${scheme};${pkg}action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;S.browser_fallback_url=${encodeURIComponent(info.webUrl)};end`;
}

function buildBilibiliAndroidIntentUrl(info) {
  // package指定を外すことで中国版(tv.danmaku.bili)とGoogle Play国際版(com.bilibili.app.in / com.bstar.intl)の両方を自動起動し、
  // 未インストール時は S.browser_fallback_url へ綺麗にフォールバックする
  return buildAndroidIntentUrl({ ...info, intentScheme: 'bilibili', intentPath: info.intentPath || info.schemePath });
}

function isAndroidDevice() {
  return /Android/i.test(navigator.userAgent || '');
}

function isAndroidIntentBrowser() {
  const ua = navigator.userAgent || '';
  return /Android/i.test(ua) && !/Firefox|FxiOS/i.test(ua);
}

function isIOSDevice() {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent || '');
}

function launchSchemeWithFallback(schemeUrl, webUrl) {
  let leftPage = false;
  const markLeft = () => {
    if (document.hidden || document.visibilityState === 'hidden') leftPage = true;
  };
  const onPageHide = () => { leftPage = true; };
  document.addEventListener('visibilitychange', markLeft);
  window.addEventListener('pagehide', onPageHide, { once: true });

  window.location.href = schemeUrl;

  setTimeout(() => {
    document.removeEventListener('visibilitychange', markLeft);
    window.removeEventListener('pagehide', onPageHide);
    if (!leftPage && !document.hidden) {
      window.open(webUrl, '_blank', 'noopener');
    }
  }, 1100);
}

function openAppDeepLink(rawUrl, event = null) {
  const info = parseAppDeepLink(rawUrl);
  if (!info) return false;

  // デスクトップは通常のWebリンク（新タブ）をそのまま使う
  if (!isAndroidDevice() && !isIOSDevice()) {
    if (!event) window.open(info.webUrl, '_blank', 'noopener');
    return false;
  }

  if (isAndroidDevice() && !isAndroidIntentBrowser() && info.androidNonChromeUseWeb) {
    if (!event) window.open(info.webUrl, '_blank', 'noopener');
    return false;
  }

  if (event) event.preventDefault();

  if (isAndroidIntentBrowser()) {
    window.location.href = buildAndroidIntentUrl(info);
  } else {
    launchSchemeWithFallback(info.schemeUrl, info.webUrl);
  }
  return true;
}

function openBilibiliUrl(rawUrl, event = null) {
  return parseBilibiliDeepLink(rawUrl) ? openAppDeepLink(rawUrl, event) : false;
}

function openExternalMedia(rawUrl) {
  if (parseAppDeepLink(rawUrl)) {
    if (openAppDeepLink(rawUrl)) return;
  }
  window.open(rawUrl, '_blank', 'noopener');
}

function categoryLabel(cat) {
  const map = {
    variety: 'バラエティ',
    live: 'ライブ映像',
    music: '楽曲・MV',
    radio: 'ラジオ'
  };
  return map[cat] || cat;
}

// ===== データ取得ヘルパー（カスタム＋初期収録・非表示反映） =====
function getAllSchedules() {
  const hidden = new Set(appState.hiddenScheduleIds || []);
  const defaults = DEFAULT_SCHEDULES.filter(s => !hidden.has(s.id));
  return [...defaults, ...appState.customSchedules].sort((a, b) =>
    `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
  );
}

function getAllTickets() {
  const hidden = new Set(appState.hiddenTicketIds || []);
  const defaults = DEFAULT_TICKETS.filter(t => !hidden.has(t.id));
  return [...appState.customTickets, ...defaults];
}

function getAllMedia() {
  return [...appState.customMedia, ...DEFAULT_MEDIA];
}

function getAllLives() {
  const hidden = new Set(appState.hiddenLiveIds || []);
  const defaults = ALL_LIVES.filter(l => !hidden.has(l.id));
  return [...appState.customLives, ...defaults];
}

// ===== 放送日（月日 / 年月日）実時刻自動延長ヘルパー =====
function getShowEndDate(show) {
  let end = show.endDate;
  if (show.ongoing) {
    const today = getTodayIso();
    if (today > end) end = today;
  }
  const override = appState.endDates && appState.endDates[show.id];
  if (override && override > end) end = override;
  return end;
}

function generateWeeklyDatesBetween(startExclusiveIso, endInclusiveIso, weekday) {
  if (!startExclusiveIso || !endInclusiveIso || endInclusiveIso <= startExclusiveIso) return [];
  const [sy, sm, sd] = startExclusiveIso.split('-').map(Number);
  const [ey, em, ed] = endInclusiveIso.split('-').map(Number);
  const cur = new Date(sy, sm - 1, sd + 1);
  const endDt = new Date(ey, em - 1, ed);
  const diff = (weekday - cur.getDay() + 7) % 7;
  cur.setDate(cur.getDate() + diff);
  const list = [];
  while (cur <= endDt) {
    list.push(formatIsoDate(cur.getFullYear(), cur.getMonth() + 1, cur.getDate()));
    cur.setDate(cur.getDate() + 7);
  }
  return list;
}

function getShowDates(show) {
  const [sy, sm, sd] = show.startDate.split('-').map(Number);
  const [ey, em, ed] = getShowEndDate(show).split('-').map(Number);
  const startDt = new Date(sy, sm - 1, sd);
  const endDt = new Date(ey, em - 1, ed);
  const targetDow = typeof show.weekday === 'number' ? show.weekday : startDt.getDay();

  const cur = new Date(startDt.getTime());
  const diff = (targetDow - cur.getDay() + 7) % 7;
  cur.setDate(cur.getDate() + diff);

  const dateSet = new Set();
  while (cur <= endDt) {
    dateSet.add(formatIsoDate(cur.getFullYear(), cur.getMonth() + 1, cur.getDate()));
    cur.setDate(cur.getDate() + 7);
  }
  const customList = (appState.customEpisodes && appState.customEpisodes[show.id]) || [];
  for (const ep of customList) {
    if (ep && /^\d{4}-\d{2}-\d{2}$/.test(ep.key)) {
      dateSet.add(ep.key);
    }
  }
  return [...dateSet].sort((a, b) => b.localeCompare(a)); // newest first
}

function getShowYears(dates) {
  const years = [];
  const seen = new Set();
  for (const iso of dates) {
    const y = Number(iso.slice(0, 4));
    if (!seen.has(y)) {
      seen.add(y);
      years.push(y);
    }
  }
  return years;
}

function getShowMonthsInYear(dates, year) {
  const months = [];
  const seen = new Set();
  const prefix = `${year}-`;
  for (const iso of dates) {
    if (!iso.startsWith(prefix)) continue;
    const m = Number(iso.slice(5, 7));
    if (!seen.has(m)) {
      seen.add(m);
      months.push(m);
    }
  }
  return months;
}

function getEpisodeTitleOverride(showId, key) {
  return (appState.editedEpisodeTitles && appState.editedEpisodeTitles[`${showId}:${key}`]) || '';
}

function getRadioEpisodeTitle(show, iso) {
  const edited = getEpisodeTitleOverride(show.id, iso);
  if (edited) return edited;
  const customList = (appState.customEpisodes && appState.customEpisodes[show.id]) || [];
  const custom = customList.find(ep => ep.key === iso);
  if (custom && custom.title) return custom.title;
  return (show.episodeTitles && show.episodeTitles[iso]) || '';
}

function getVarietyEntries(show) {
  const raw = (typeof VARIETY_EPISODES !== 'undefined' && Array.isArray(VARIETY_EPISODES[show.id]))
    ? VARIETY_EPISODES[show.id]
    : [];

  const baseEntries = raw.map(([key, title]) => {
    const isIso = /^\d{4}-\d{2}-\d{2}$/.test(key);
    const year = Number(String(key).slice(0, 4)) || getCurrentYear();
    const month = isIso ? Number(key.slice(5, 7)) : null;
    const dateLabel = isIso ? `${year}年${formatMdJa(key)}` : `${year}年`;
    const override = getEpisodeTitleOverride(show.id, key);
    return {
      key,
      isIso,
      year,
      month,
      dateLabel,
      title: override || title,
      isEdited: Boolean(override),
      isCustom: false,
      isAutoExtended: false
    };
  });

  const existingKeys = new Set(baseEntries.map(e => e.key));
  const latestIso = baseEntries.find(e => e.isIso)?.key || show.endDate;
  const effectiveEnd = getShowEndDate(show);
  const extraIsoEntries = [];

  // 継続放送中番組または手動延長された番組の新着放送週を自動生成
  if (effectiveEnd > latestIso && typeof show.weekday === 'number') {
    const autoDates = generateWeeklyDatesBetween(latestIso, effectiveEnd, show.weekday);
    for (const iso of autoDates) {
      if (existingKeys.has(iso)) continue;
      existingKeys.add(iso);
      const y = Number(iso.slice(0, 4));
      const m = Number(iso.slice(5, 7));
      const override = getEpisodeTitleOverride(show.id, iso);
      extraIsoEntries.push({
        key: iso,
        isIso: true,
        year: y,
        month: m,
        dateLabel: `${y}年${formatMdJa(iso)}`,
        title: override || `${show.name}（${formatYmdJa(iso)} 放送回）`,
        isEdited: Boolean(override),
        isCustom: false,
        isAutoExtended: true
      });
    }
  }

  // ユーザー追加カスタム放送回をマージ（同日があれば優先更新）
  const customList = (appState.customEpisodes && appState.customEpisodes[show.id]) || [];
  for (const ep of customList) {
    if (!ep || !ep.key) continue;
    const isIso = /^\d{4}-\d{2}-\d{2}$/.test(ep.key);
    const y = Number(ep.key.slice(0, 4)) || getCurrentYear();
    const m = isIso ? Number(ep.key.slice(5, 7)) : null;
    const override = getEpisodeTitleOverride(show.id, ep.key);
    const item = {
      key: ep.key,
      isIso,
      year: y,
      month: m,
      dateLabel: isIso ? `${y}年${formatMdJa(ep.key)}` : `${y}年`,
      title: override || ep.title,
      isEdited: Boolean(override),
      isCustom: true,
      isAutoExtended: false
    };
    const existExtraIdx = extraIsoEntries.findIndex(e => e.key === ep.key);
    if (existExtraIdx >= 0) {
      extraIsoEntries[existExtraIdx] = item;
    } else {
      const existBaseIdx = baseEntries.findIndex(e => e.key === ep.key);
      if (existBaseIdx >= 0) {
        baseEntries[existBaseIdx] = { ...baseEntries[existBaseIdx], title: item.title, isCustom: true };
      } else {
        extraIsoEntries.push(item);
      }
    }
  }

  extraIsoEntries.sort((a, b) => String(b.key).localeCompare(String(a.key)));
  return [...extraIsoEntries, ...baseEntries];
}

function findVarietyEntry(show, key) {
  const entries = getVarietyEntries(show);
  const exact = entries.find(e => e.key === key);
  if (exact) return exact;
  if (/^\d{4}-\d{2}-\d{2}$/.test(key)) {
    const nextIso = addDaysIso(key, 1);
    const prevIso = addDaysIso(key, -1);
    return entries.find(e => e.key === nextIso || e.key === prevIso) || null;
  }
  return null;
}

function renderPenlightDots(pl, large = false) {
  return `<span class="penlight-dots">${pl.map(c =>
    `<span class="pl-dot ${large ? 'pl-dot-lg' : ''}" title="${escapeHtml(c)}" style="background:${getColorHex(c)}"></span>`
  ).join('')}</span>`;
}

// ===== Header =====
function renderHeader() {
  const oshiMembers = appState.oshiIds.map(getMember).filter(Boolean);
  const pillText = document.getElementById('headerOshiText');
  const pillDots = document.getElementById('headerOshiDots');
  if (!pillText || !pillDots) return;
  if (oshiMembers.length === 0) {
    pillText.textContent = '推しメン設定';
    pillDots.innerHTML = renderPenlightDots(['紫', '白']);
  } else if (oshiMembers.length === 1) {
    pillText.textContent = oshiMembers[0].name;
    pillDots.innerHTML = renderPenlightDots(oshiMembers[0].pl);
  } else {
    pillText.textContent = `${oshiMembers[0].name.split(' ')[0]} ほか${oshiMembers.length}名`;
    pillDots.innerHTML = renderPenlightDots(oshiMembers[0].pl);
  }
}

// ===== Tab Switching =====
function switchTab(tab) {
  appState.activeTab = tab;
  saveState();
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  const target = document.getElementById(`panel-${tab}`);
  if (target) target.classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });
  if (typeof window !== 'undefined' && window.scrollTo) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  renderAll();
}

// ===== Home Tab =====
function getHomeFocusTicket(tickets) {
  if (!tickets.length) return null;
  const upcoming = tickets
    .filter(t => t.targetIso && !isPastTargetIso(t.targetIso))
    .sort((a, b) => new Date(a.targetIso) - new Date(b.targetIso));
  if (upcoming.length) return upcoming[0];
  return tickets[0];
}

function renderHome() {
  const oshiMembers = appState.oshiIds.map(getMember).filter(Boolean);
  const todayIso = getTodayIso();
  const allSched = getAllSchedules();
  const oshiSchedAll = allSched.filter(s =>
    s.members.includes('all') || s.members.some(id => appState.oshiIds.includes(id))
  );
  const upcomingOshiSched = oshiSchedAll.filter(s => s.date >= todayIso);
  const homeSchedList = upcomingOshiSched.length ? upcomingOshiSched.slice(0, 3) : oshiSchedAll.slice(-3).reverse();

  const allTickets = getAllTickets();
  const activeTickets = allTickets.filter(t => !t.targetIso || !isPastTargetIso(t.targetIso));
  const focusTicket = getHomeFocusTicket(allTickets);
  const totalLives = getAllLives().length;
  const totalMeguriWins = appState.meguriList
    .filter(m => m.status === '当選🎉' || m.status === '参加済')
    .reduce((sum, m) => sum + Number(m.count || 0), 0);

  const container = document.getElementById('panel-home');
  const primaryOshi = oshiMembers[0];
  const heroGreeting = primaryOshi
    ? `${primaryOshi.name} 推し活ダッシュボード`
    : '乃木坂46 推し活ダッシュボード';

  const isStandalone = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;

  container.innerHTML = `
    <div class="oshi-hero">
      <div class="hero-top">
        <div>
          <div class="hero-date">${escapeHtml(formatTodayBanner())} ・ NOGI OSHI</div>
          <h2 class="hero-heading">${escapeHtml(heroGreeting)}</h2>
          <p class="hero-sub">継続番組の自動更新・46ラジオ／乃木坂ラジオ・みずき天・佑捺酱卡哇伊・バックアップ対応</p>
        </div>
      </div>

      <div class="hero-oshi-chips">
        ${oshiMembers.length ? oshiMembers.map(m => `
          <button class="hero-oshi-chip" onclick="jumpToMember('${m.id}')">
            ${renderPenlightDots(m.pl)}
            <span>${escapeHtml(m.name)}</span>
          </button>
        `).join('') : `<button class="hero-oshi-chip" onclick="openOshiModal()">＋ 推しメンを選ぶ</button>`}
        <button class="hero-oshi-chip" onclick="openOshiModal()">✎ 推し編集</button>
        <button class="hero-oshi-chip" onclick="openSettingsModal()">💾 バックアップ</button>
      </div>

      <div class="hero-stats">
        <div class="hero-stat" onclick="openMediaSubTab('lives')">
          <div class="hero-stat-num">${totalLives}</div>
          <div class="hero-stat-label">LIVE掲載件数</div>
        </div>
        <div class="hero-stat" onclick="openMediaSubTab('radio')">
          <div class="hero-stat-num">${RADIO_CATALOG.length}</div>
          <div class="hero-stat-label">YT Musicラジオ</div>
        </div>
        <div class="hero-stat" onclick="openOshikatsuSubTab('meguri')">
          <div class="hero-stat-num">${totalMeguriWins}枚</div>
          <div class="hero-stat-label">ミーグリ確保</div>
        </div>
      </div>
    </div>

    ${(!isStandalone && !appState.pwaBannerDismissed) ? `
      <div class="pwa-banner">
        <div style="font-size:11.5px;color:var(--text-sub);line-height:1.35;">
          <strong style="color:var(--nogi-purple);">📱 Androidホーム画面に追加</strong><br>
          オフライン対応PWAで全画面起動できます
        </div>
        <div style="display:flex;gap:5px;flex-shrink:0;">
          <button class="btn btn-primary btn-sm" onclick="triggerPwaInstall()">追加</button>
          <button class="del-btn" onclick="dismissPwaBanner()" aria-label="閉じる">×</button>
        </div>
      </div>
    ` : ''}

    <!-- 注目チケットアラート -->
    ${focusTicket ? `
      <div class="alert-banner">
        <div class="alert-badge-row">
          <span class="badge ${isPastTargetIso(focusTicket.targetIso) ? 'badge-gray' : 'badge-danger'}">
            🔔 ${escapeHtml(isPastTargetIso(focusTicket.targetIso) ? '最新登録チケット' : focusTicket.badgeText)}
          </span>
          ${focusTicket.targetIso ? `<span class="countdown-box" data-countdown="${focusTicket.targetIso}" data-countdown-label="${escapeHtml(focusTicket.countdownLabel || '')}">${escapeHtml(focusTicket.countdownLabel || '')} ${formatCountdown(focusTicket.targetIso, focusTicket.countdownLabel)}</span>` : ''}
        </div>
        <h3 class="alert-title">${escapeHtml(focusTicket.title)}</h3>
        <p class="alert-meta">${escapeHtml(focusTicket.dates)} ／ ${escapeHtml(focusTicket.venue)}</p>
        <div style="display:flex;gap:7px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" onclick="switchTab('tickets')">チケット一覧 (${activeTickets.length}件進行中)</button>
          <a class="btn-cal" href="${buildTicketCalendarUrl(focusTicket)}" target="_blank" rel="noopener">📅 カレンダー追加 ↗</a>
          ${focusTicket.url ? `<a class="btn btn-outline btn-sm" href="${focusTicket.url}" target="_blank" rel="noopener">公式詳細 ↗</a>` : ''}
        </div>
      </div>
    ` : `
      <div class="alert-banner">
        <h3 class="alert-title">🎫 チケット応募予定を登録しよう</h3>
        <p class="alert-meta">ライブ先行・リセール・一般発売の締切をカウントダウン管理できます。</p>
        <button class="btn btn-primary btn-sm" onclick="openTicketModal()">＋ チケット案件を追加</button>
      </div>
    `}

    <!-- 公式・配信サービス直リンク集 -->
    <div class="section-head">
      <h3 class="section-title"><span class="accent-bar"></span>公式・配信サービス直リンク</h3>
    </div>
    <div class="official-grid">
      ${OFFICIAL_LINKS.map(link => `
        <a class="official-tile" href="${link.url}" target="_blank" rel="noopener">
          <span class="official-tile-icon">${link.icon}</span>
          <span class="official-tile-name">${escapeHtml(link.name)}</span>
          <span class="official-tile-sub">${escapeHtml(link.sub)}</span>
        </a>
      `).join('')}
    </div>

    <!-- LIVE・番組クイックアクセス -->
    <div class="section-head">
      <h3 class="section-title"><span class="accent-bar"></span>LIVE・番組タイトル＆ラジオ</h3>
      <button class="link-btn" onclick="openMediaSubTab('radio')">ラジオを聴く →</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px;">
      <button class="card" style="margin:0;padding:11px 8px;text-align:center;cursor:pointer;" onclick="openMediaSubTab('lives')">
        <div style="font-size:20px;">🎤</div>
        <div style="font-size:12px;font-weight:800;margin-top:3px;">LIVEを探す</div>
        <div style="font-size:10px;color:var(--text-muted);">全ツ・バスラ・卒コン</div>
      </button>
      <button class="card" style="margin:0;padding:11px 8px;text-align:center;cursor:pointer;" onclick="openMediaSubTab('variety')">
        <div style="font-size:20px;">📺</div>
        <div style="font-size:12px;font-weight:800;margin-top:3px;">バラエティ</div>
        <div style="font-size:10px;color:var(--text-muted);">毎週自動更新・検索</div>
      </button>
      <button class="card" style="margin:0;padding:11px 8px;text-align:center;cursor:pointer;border-color:#fbcfe8;background:#fff5f9;" onclick="openMediaSubTab('radio')">
        <div style="font-size:20px;">🎵</div>
        <div style="font-size:12px;font-weight:800;margin-top:3px;color:#be185d;">ラジオ(YTM)</div>
        <div style="font-size:10px;color:#9d174d;">46ラジオ・乃木坂ラジオ</div>
      </button>
    </div>

    <!-- 直近のスケジュール -->
    <div class="section-head">
      <h3 class="section-title"><span class="accent-bar"></span>直近のスケジュール（推し＆全体）</h3>
      <button class="link-btn" onclick="switchTab('schedule')">すべて見る →</button>
    </div>
    ${homeSchedList.length
      ? homeSchedList.map(renderScheduleCard).join('')
      : '<div class="card empty-state" style="padding:18px;">今後の予定がありません。「スケジュール」からマイ予定を追加できます。</div>'}

    <!-- 推し活管理クイック導線 -->
    <div class="section-head">
      <h3 class="section-title"><span class="accent-bar"></span>ミーグリ・グッズ・収支メモ</h3>
      <button class="link-btn" onclick="switchTab('oshikatsu')">推し活タブへ →</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px;">
      <button class="card" style="margin:0;padding:10px 6px;text-align:center;cursor:pointer;" onclick="openOshikatsuSubTab('meguri')">
        <div style="font-size:18px;">🤝</div>
        <div style="font-size:11.5px;font-weight:800;margin-top:2px;">ミーグリ管理</div>
        <div style="font-size:10px;color:var(--nogi-purple);font-weight:700;">${appState.meguriList.length}件登録</div>
      </button>
      <button class="card" style="margin:0;padding:10px 6px;text-align:center;cursor:pointer;" onclick="openOshikatsuSubTab('goods')">
        <div style="font-size:18px;">📸</div>
        <div style="font-size:11.5px;font-weight:800;margin-top:2px;">生写真・グッズ</div>
        <div style="font-size:10px;color:var(--nogi-purple);font-weight:700;">${appState.goodsList.filter(g => g.owned).length}/${appState.goodsList.length}所持</div>
      </button>
      <button class="card" style="margin:0;padding:10px 6px;text-align:center;cursor:pointer;" onclick="openOshikatsuSubTab('expenses')">
        <div style="font-size:18px;">💰</div>
        <div style="font-size:11.5px;font-weight:800;margin-top:2px;">推し活収支</div>
        <div style="font-size:10px;color:var(--nogi-purple);font-weight:700;">${formatYen(appState.expenseList.reduce((s, e) => s + Number(e.amount || 0), 0))}</div>
      </button>
    </div>

    <!-- ピックアップ ラジオ＆動画 -->
    <div class="section-head">
      <h3 class="section-title"><span class="accent-bar"></span>YT Musicラジオ＆ピックアップ</h3>
      <button class="link-btn" onclick="openMediaSubTab('all')">すべて見る →</button>
    </div>
    ${[...getAllMedia().filter(m => m.category === 'radio').slice(0, 2), ...getAllMedia().filter(m => m.category !== 'radio').slice(0, 1)].map(renderMediaCard).join('')}
  `;
}

// ===== Schedule Tab =====
function renderScheduleCard(item) {
  const parts = formatDateParts(item.date);
  const isDone = appState.doneScheduleIds.includes(item.id);
  const memberNames = item.members.includes('all')
    ? '乃木坂46 全員 / 選抜・全体'
    : item.members.map(id => getMember(id)?.name || id).join('・');
  const catBadgeMap = {
    'TV・バラエティ': 'badge-purple',
    'ラジオ': 'badge-ok',
    'ライブ': 'badge-danger',
    'イベント': 'badge-warn',
    '書籍・雑誌': 'badge-gray'
  };
  const badgeCls = catBadgeMap[item.category] || 'badge-gray';
  const calUrl = buildScheduleCalendarUrl(item);

  return `
    <div class="sched-item ${isDone ? 'done' : ''}">
      <div class="sched-date-col">
        <div class="sched-month">${parts.y !== getCurrentYear() ? `${parts.y}/` : ''}${parts.month}</div>
        <div class="sched-day">${parts.day}</div>
        <div class="sched-dow">(${parts.dow})</div>
      </div>
      <div class="sched-body">
        <div class="sched-badges">
          <span class="badge ${badgeCls}">${escapeHtml(item.category)}</span>
          <span class="sched-time">${escapeHtml(item.time)}</span>
          ${item.isCustom ? '<span class="badge badge-warn">マイ予定</span>' : ''}
        </div>
        <h4 class="sched-title">${escapeHtml(item.title)}</h4>
        <p class="sched-members">${escapeHtml(memberNames)} ／ ${escapeHtml(item.channel || '')}</p>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:7px;">
          <a class="btn-cal" href="${calUrl}" target="_blank" rel="noopener">📅 カレンダー追加 ↗</a>
          ${item.url ? `<a href="${item.url}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="padding:4px 8px;font-size:11px;">詳細 ↗</a>` : ''}
        </div>
      </div>
      <div class="sched-actions">
        <button class="check-btn ${isDone ? 'checked' : ''}" title="完了切替" onclick="toggleScheduleDone('${item.id}')">
          ${isDone ? '✓' : ''}
        </button>
        ${item.isCustom ? `
          <div class="mini-actions-row">
            <button class="edit-btn" title="予定を編集" onclick="openScheduleModal('${item.id}')">✎</button>
            <button class="del-btn" title="予定を削除" onclick="deleteSchedule('${item.id}')">×</button>
          </div>
        ` : `
          <button class="del-btn" title="この項目を非表示" onclick="hideDefaultSchedule('${item.id}')">×</button>
        `}
      </div>
    </div>
  `;
}

function renderScheduleTab() {
  const container = document.getElementById('panel-schedule');
  const gens = ['all', '3期生', '4期生', '5期生', '6期生'];
  const cats = ['all', 'TV・バラエティ', 'ラジオ', 'ライブ', 'イベント', '書籍・雑誌'];
  const todayIso = getTodayIso();

  const filteredMembers = MEMBERS.filter(m => {
    if (appState.schedOnlyOshi && !appState.oshiIds.includes(m.id)) return false;
    if (appState.schedGen !== 'all' && m.gen !== appState.schedGen) return false;
    return true;
  });

  const selectedMember = appState.schedMemberId !== 'all' ? getMember(appState.schedMemberId) : null;

  const filteredSchedules = getAllSchedules().filter(s => {
    if (appState.schedHidePast && s.date < todayIso) return false;
    if (appState.schedCat !== 'all' && s.category !== appState.schedCat) return false;
    if (selectedMember) {
      return s.members.includes('all') || s.members.includes(selectedMember.id);
    }
    if (appState.schedOnlyOshi) {
      return s.members.includes('all') || s.members.some(id => appState.oshiIds.includes(id));
    }
    if (appState.schedGen !== 'all') {
      const genIds = MEMBERS.filter(m => m.gen === appState.schedGen).map(m => m.id);
      return s.members.includes('all') || s.members.some(id => genIds.includes(id));
    }
    return true;
  });

  const memberNoSpace = selectedMember ? selectedMember.name.replace(/\s+/g, '') : '';

  container.innerHTML = `
    <div class="section-head">
      <h3 class="section-title"><span class="accent-bar"></span>メンバー別スケジュール</h3>
      <button class="btn btn-primary btn-sm" onclick="openScheduleModal()">＋ マイ予定</button>
    </div>

    <div class="h-scroll">
      <button class="chip ${appState.schedOnlyOshi ? 'active' : ''}" onclick="toggleSchedOshi()">★ 推しメンのみ</button>
      <button class="chip ${appState.schedHidePast ? 'active' : ''}" onclick="toggleSchedHidePast()">📆 今後の予定のみ</button>
      ${gens.map(g => `
        <button class="chip ${appState.schedGen === g ? 'active' : ''}" onclick="setSchedGen('${g}')">
          ${g === 'all' ? '全メンバー(33)' : g}
        </button>
      `).join('')}
    </div>

    <div class="h-scroll" style="padding-bottom:10px;">
      <div class="member-strip-card ${appState.schedMemberId === 'all' ? 'active' : ''}" onclick="setSchedMember('all')">
        <div class="member-avatar" style="background:linear-gradient(135deg,#54175e,#9b42ad);">46</div>
        <div class="member-name">全員表示</div>
        <div class="member-gen">${filteredMembers.length}名対象</div>
      </div>
      ${filteredMembers.map(m => {
        const isOshi = appState.oshiIds.includes(m.id);
        return `
          <div class="member-strip-card ${appState.schedMemberId === m.id ? 'active' : ''}" onclick="setSchedMember('${m.id}')">
            ${isOshi ? '<span class="member-oshi-star">★</span>' : ''}
            <div class="member-avatar" style="${getAvatarStyle(m)}">${escapeHtml(m.name.slice(0, 1))}</div>
            <div class="member-name">${escapeHtml(m.name)}</div>
            <div class="member-gen">${escapeHtml(m.gen)}</div>
          </div>
        `;
      }).join('')}
    </div>

    ${selectedMember ? `
      <div class="member-detail-card">
        <div class="member-detail-top">
          <div class="member-detail-avatar" style="${getAvatarStyle(selectedMember)}">${escapeHtml(selectedMember.name.slice(0, 2))}</div>
          <div class="member-detail-info">
            <h4 class="member-detail-name">
              ${escapeHtml(selectedMember.name)}
              <span class="badge badge-purple">${escapeHtml(selectedMember.gen)}</span>
            </h4>
            <div class="member-detail-meta">
              ${escapeHtml(selectedMember.birth)}生 ・ ${escapeHtml(selectedMember.hometown)} ・ ${escapeHtml(selectedMember.height)}
            </div>
          </div>
          <button class="btn ${appState.oshiIds.includes(selectedMember.id) ? 'btn-primary' : 'btn-soft'} btn-sm" onclick="toggleOshi('${selectedMember.id}')">
            ${appState.oshiIds.includes(selectedMember.id) ? '★ 推し中' : '☆ 推す'}
          </button>
        </div>
        <div class="member-tags">
          <span class="badge badge-gray">ペンライト: ${renderPenlightDots(selectedMember.pl, true)} ${escapeHtml(selectedMember.pl.join('×'))}</span>
          <span class="badge badge-purple">15thバスラ: ${escapeHtml(selectedMember.team)}</span>
          <span class="badge badge-gray">${escapeHtml(selectedMember.note)}</span>
        </div>
        <div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px;">
          <button class="btn btn-soft btn-sm" onclick="searchMemberInMedia('${escapeHtml(memberNoSpace)}')">🎬 動画・ラジオ検索</button>
          <a class="cross-btn plat-nogidoga" href="https://www.nogizaka46.com/s/n46/diary/MEMBER" target="_blank" rel="noopener">✍️ 公式ブログ ↗</a>
          <a class="cross-btn plat-ytmusic" href="https://www.instagram.com/nogizaka46_official/" target="_blank" rel="noopener">📷 Instagram ↗</a>
          <a class="cross-btn badge-purple" href="https://message.nogizaka46.com/" target="_blank" rel="noopener">💌 乃木メ ↗</a>
          <a class="cross-btn plat-tver" href="https://tver.jp/search?keyword=${encodeURIComponent(memberNoSpace)}" target="_blank" rel="noopener">📺 TVer ↗</a>
        </div>
      </div>
    ` : ''}

    <div class="h-scroll">
      ${cats.map(c => `
        <button class="chip chip-sub ${appState.schedCat === c ? 'active' : ''}" onclick="setSchedCat('${c}')">
          ${c === 'all' ? '全ジャンル' : c}
        </button>
      `).join('')}
    </div>

    <div style="margin-top:4px;">
      ${filteredSchedules.length
        ? filteredSchedules.map(renderScheduleCard).join('')
        : '<div class="empty-state">該当するスケジュールがありません。「＋ マイ予定」から自由に追加できます。</div>'}
    </div>
  `;
}

// ===== Tickets Tab =====
function renderTicketsTab() {
  const container = document.getElementById('panel-tickets');
  const tickets = getAllTickets();
  const statusOptions = ['未応募', '応募済', '当選🎉', '入金済', '落選', '確認中', '待機中'];

  container.innerHTML = `
    <div class="section-head">
      <h3 class="section-title"><span class="accent-bar"></span>チケット応募・お知らせ</h3>
      <div style="display:flex;gap:6px;">
        <button class="btn btn-soft btn-sm" onclick="openOshikatsuSubTab('meguri')">🤝 ミーグリ</button>
        <button class="btn btn-primary btn-sm" onclick="openTicketModal()">＋ 案件追加</button>
      </div>
    </div>

    <div class="card" style="background:var(--nogi-purple-soft);border-color:var(--nogi-purple-border);padding:11px 13px;">
      <div style="font-size:12px;font-weight:700;color:var(--nogi-purple);">
        💡 「＋ 案件追加」で新しいツアー・ライブ先行を随時登録できます。各カードの「📅 カレンダー追加」からGoogleカレンダーへ締切日時を登録可能です。
      </div>
    </div>

    ${tickets.length ? tickets.map(tk => {
      const currentStatus = appState.ticketStatuses[tk.id] || '未応募';
      const isReminded = appState.ticketReminders.includes(tk.id);
      const memo = appState.ticketMemos[tk.id] || '';
      const past = isPastTargetIso(tk.targetIso);
      const badgeCls = past
        ? 'badge-gray'
        : tk.stateType === 'urgent'
        ? 'badge-danger'
        : tk.stateType === 'open'
        ? 'badge-ok'
        : tk.stateType === 'upcoming'
        ? 'badge-purple'
        : 'badge-warn';

      return `
        <div class="ticket-card ${past ? '' : tk.stateType}">
          <div class="ticket-header">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="badge ${badgeCls}">${escapeHtml(tk.badgeText)}</span>
              ${tk.targetIso ? `<span class="countdown-box" style="${past ? 'color:var(--text-muted);' : ''}" data-countdown="${tk.targetIso}" data-countdown-label="${escapeHtml(tk.countdownLabel || '')}">${escapeHtml(tk.countdownLabel || 'あと')} ${formatCountdown(tk.targetIso, tk.countdownLabel)}</span>` : ''}
            </div>
            <div class="mini-actions-row">
              ${tk.isCustom ? `<button class="edit-btn" title="チケットを編集" onclick="openTicketModal('${tk.id}')">✎</button>` : ''}
              <button class="del-btn" title="${tk.isCustom ? '削除' : '非表示にする'}" onclick="${tk.isCustom ? `deleteTicket('${tk.id}')` : `hideDefaultTicket('${tk.id}')`}">×</button>
            </div>
          </div>
          <div style="font-size:11.5px;font-weight:700;color:var(--nogi-purple);">${escapeHtml(tk.round)}</div>
          <h4 class="ticket-title">${escapeHtml(tk.title)}</h4>

          <div class="ticket-info-grid">
            <div class="ticket-info-row"><span class="ticket-info-key">受付期間</span><span class="ticket-info-val">${escapeHtml(tk.period)}</span></div>
            <div class="ticket-info-row"><span class="ticket-info-key">公演日程</span><span class="ticket-info-val">${escapeHtml(tk.dates)}</span></div>
            <div class="ticket-info-row"><span class="ticket-info-key">会場</span><span class="ticket-info-val">${escapeHtml(tk.venue)}</span></div>
            <div class="ticket-info-row"><span class="ticket-info-key">料金/条件</span><span class="ticket-info-val">${escapeHtml(tk.price)}</span></div>
          </div>

          <p style="margin:0;font-size:12px;color:var(--text-sub);">${escapeHtml(tk.note || '')}</p>

          ${tk.extraHtml ? `
            <details class="team-accordion">
              <summary>📋 Team EFFORT / Team SMILE 出演メンバー＆日程表を開く</summary>
              <div class="team-list">${tk.extraHtml}</div>
            </details>
          ` : ''}

          <div class="ticket-controls">
            <select class="status-select" onchange="updateTicketStatus('${tk.id}', this.value)">
              ${statusOptions.map(st => `<option value="${st}" ${currentStatus === st ? 'selected' : ''}>状態: ${st}</option>`).join('')}
            </select>
            <button class="btn ${isReminded ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="toggleTicketReminder('${tk.id}')">
              ${isReminded ? '★ 注目中' : '☆ 注目'}
            </button>
            <a class="btn-cal" href="${buildTicketCalendarUrl(tk)}" target="_blank" rel="noopener">📅 Googleカレンダー追加 ↗</a>
            ${tk.url ? `<a class="btn btn-soft btn-sm" href="${tk.url}" target="_blank" rel="noopener">公式申込 ↗</a>` : ''}
          </div>

          <div style="margin-top:9px;">
            <input class="form-input" style="padding:7px 10px;font-size:12px;"
              placeholder="メモ（例: 第1希望、クレカ決済、同行者など）"
              value="${escapeHtml(memo)}"
              onchange="saveTicketMemo('${tk.id}', this.value)" />
          </div>
        </div>
      `;
    }).join('') : '<div class="empty-state">表示中のチケット案件がありません。「＋ 案件追加」から登録できます。</div>'}
  `;
}

// ===== Media Tab (4サブビュー：横断検索 / LIVE / バラエティ / ラジオ) =====
function buildCrossSearchLinks(rawQuery) {
  const base = rawQuery.trim() || '乃木坂46';
  const fullQ = base.includes('乃木坂') || base.includes('NOGI') || base.includes('ノギザカ') || base.includes('沈黙') || base.includes('柴田柚菜') || base.includes('金川紗耶')
    ? base
    : `乃木坂46 ${base}`;
  const enc = encodeURIComponent(fullQ);
  const nogiRaw = rawQuery.trim() || '乃木坂';
  const nogiEnc = encodeURIComponent(nogiRaw);
  return {
    label: fullQ,
    ytm: `https://music.youtube.com/search?q=${enc}`,
    yt: `https://www.youtube.com/results?search_query=${enc}`,
    nogidoga: `https://nogidoga.com/search-result?q=${nogiEnc}`,
    tver: `https://tver.jp/search?keyword=${enc}`,
    lemino: `https://lemino.docomo.ne.jp/search/word/${enc}`,
    radiko: `https://radiko.jp/#!/search/timeshift?key=${enc}`,
    bili: `https://search.bilibili.com/all?keyword=${enc}`,
    vk: `https://vkvideo.ru/?q=${enc}`
  };
}

function renderMediaCard(item) {
  const pm = platformMeta(item.platform);
  const isFav = appState.favMediaIds.includes(item.id);
  const showObj = item.show ? VARIETY_SHOWS.find(v => v.id === item.show) : null;
  const isYtmPrimary = item.platform === 'ytmusic';
  const thumbHtml = item.youtubeId
    ? `<img class="media-thumb" src="https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg" alt="${escapeHtml(item.title)}" loading="lazy" />`
    : `<div class="media-thumb-fallback ${pm.bg}">
         <div class="fallback-kicker">${escapeHtml(pm.label)} ・ ${escapeHtml(categoryLabel(item.category))}</div>
         <div class="fallback-title">${escapeHtml(item.title)}</div>
       </div>`;

  const safeUrl = escapeHtml(item.url);
  const actionCall = (!isYtmPrimary && item.youtubeId)
    ? `openPlayer('${item.id}')`
    : `openExternalMedia('${safeUrl}')`;

  return `
    <div class="media-card">
      <div class="media-thumb-wrap" onclick="${actionCall}">
        ${thumbHtml}
        <div class="play-overlay"><div class="play-circle">${isYtmPrimary ? '🎵' : '▶'}</div></div>
        <span class="media-plat-tag ${pm.cls}">${escapeHtml(pm.label)}</span>
        ${item.duration ? `<span class="media-duration">${escapeHtml(item.duration)}</span>` : ''}
      </div>
      <div class="media-body">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;">
          <div class="sched-badges" style="margin-bottom:5px;">
            <span class="badge badge-purple">${escapeHtml(categoryLabel(item.category))}</span>
            ${showObj ? `<span class="badge badge-gray">📺 ${escapeHtml(showObj.name)}</span>` : ''}
            ${item.isCustom ? '<span class="badge badge-warn">マイ保存</span>' : ''}
            ${item.date ? `<span class="sched-time">${escapeHtml(item.date)}</span>` : ''}
          </div>
          ${item.isCustom ? `
            <div class="mini-actions-row">
              <button class="edit-btn" title="保存リンクを編集" onclick="openMediaModal('${item.id}')">✎</button>
              <button class="del-btn" title="保存リンクを削除" onclick="deleteCustomMedia('${item.id}')">×</button>
            </div>
          ` : ''}
        </div>
        <h4 class="media-title">${escapeHtml(item.title)}</h4>
        <p class="media-desc">${escapeHtml(item.desc || '')}</p>
        <div class="media-footer">
          <button class="fav-btn ${isFav ? 'active' : ''}" onclick="toggleFavMedia('${item.id}')">
            ${isFav ? '★ 保存済' : '☆ 保存'}
          </button>
          <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
            ${isYtmPrimary ? `
              <a class="btn btn-ytm-hero btn-sm" href="${safeUrl}" target="_blank" rel="noopener">🎵 YT Musicで再生 ↗</a>
              ${item.youtubeId ? `<button class="btn btn-outline btn-sm" onclick="openPlayer('${item.id}')">▶ プレビュー</button>` : ''}
            ` : `
              ${item.youtubeId ? `<button class="btn btn-primary btn-sm" onclick="openPlayer('${item.id}')">▶ アプリ内再生</button>` : ''}
              <a class="btn ${item.youtubeId ? 'btn-outline' : 'btn-primary'} btn-sm" href="${safeUrl}" target="_blank" rel="noopener">
                ${escapeHtml(pm.label)}で開く ↗
              </a>
            `}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderMediaTab() {
  const container = document.getElementById('panel-media');
  const sub = appState.mediaSubTab || 'all';

  let bodyHtml = '';
  if (sub === 'all') bodyHtml = renderMediaDiscoveryView();
  else if (sub === 'lives') bodyHtml = renderAllLivesView();
  else if (sub === 'variety') bodyHtml = renderEpisodeCatalogView('variety');
  else if (sub === 'radio') bodyHtml = renderEpisodeCatalogView('radio');

  container.innerHTML = `
    <div class="sub-tabs">
      <button class="sub-tab-btn ${sub === 'all' ? 'active' : ''}" onclick="setMediaSubTab('all')">🎬 横断検索</button>
      <button class="sub-tab-btn ${sub === 'lives' ? 'active' : ''}" onclick="setMediaSubTab('lives')">🎤 LIVE</button>
      <button class="sub-tab-btn ${sub === 'variety' ? 'active' : ''}" onclick="setMediaSubTab('variety')">📺 バラエティ</button>
      <button class="sub-tab-btn ${sub === 'radio' ? 'active' : ''}" onclick="setMediaSubTab('radio')">📻 ラジオ</button>
    </div>
    ${bodyHtml}
  `;
}

// --- SubTab 1: 横断検索＆ピックアップ ---
function renderMediaDiscoveryView() {
  const platforms = [
    { id: 'all', label: 'すべて' },
    { id: 'ytmusic', label: '🎵 YT Music' },
    { id: 'youtube', label: 'YouTube' },
    { id: 'nogidoga', label: '💜 のぎ動画' },
    { id: 'bilibili', label: 'Bilibili' },
    { id: 'vk', label: 'VK Video' }
  ];
  const categories = [
    { id: 'all', label: '全ジャンル' },
    { id: 'radio', label: '📻 ラジオ(YTM)' },
    { id: 'variety', label: '📺 バラエティ' },
    { id: 'live', label: '🎤 ライブ映像' },
    { id: 'music', label: '🎵 楽曲・MV' }
  ];

  const q = appState.mediaQuery.trim().toLowerCase();
  const cross = buildCrossSearchLinks(appState.mediaQuery);

  const items = getAllMedia().filter(item => {
    if (appState.mediaPlatform !== 'all' && item.platform !== appState.mediaPlatform) return false;
    if (appState.mediaCategory !== 'all' && item.category !== appState.mediaCategory) return false;
    if (appState.mediaOnlyFav && !appState.favMediaIds.includes(item.id)) return false;
    if (appState.mediaOnlyOshi) {
      const hit = item.members.includes('all') || item.members.some(id => appState.oshiIds.includes(id));
      if (!hit) return false;
    }
    if (q) {
      const memberText = item.members.map(id => getMember(id)?.name || '').join(' ');
      const hay = `${item.title} ${item.desc || ''} ${memberText} ${item.platform}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return `
    <div class="section-head" style="margin-top:4px;">
      <h3 class="section-title"><span class="accent-bar"></span>横断検索＆ピックアップ</h3>
      <button class="btn btn-primary btn-sm" onclick="openMediaModal()">＋ URL保存</button>
    </div>

    <div class="search-box">
      <div class="search-input-row">
        <span>🔍</span>
        <input id="mediaSearchInput" class="search-input" type="search"
          placeholder="曲名・ラジオ・メンバー・番組名で検索"
          value="${escapeHtml(appState.mediaQuery)}"
          oninput="setMediaQuery(this.value)" />
        ${appState.mediaQuery ? `<button class="link-btn" onclick="setMediaQuery('')">クリア</button>` : ''}
      </div>
      <div class="cross-search-bar">
        <span style="font-size:11px;font-weight:700;color:var(--text-muted);width:100%;">
          「${escapeHtml(cross.label)}」をアプリ／Webで直接検索：
        </span>
        <a class="cross-btn plat-ytmusic" href="${cross.ytm}" target="_blank" rel="noopener">🎵 YT Music ↗</a>
        <a class="cross-btn plat-youtube" href="${cross.yt}" target="_blank" rel="noopener">▶ YouTube ↗</a>
        <a class="cross-btn plat-nogidoga" href="${cross.nogidoga}" target="_blank" rel="noopener">💜 のぎ動画 ↗</a>
        <a class="cross-btn plat-tver" href="${cross.tver}" target="_blank" rel="noopener">📺 TVer ↗</a>
        <a class="cross-btn plat-lemino" href="${cross.lemino}" target="_blank" rel="noopener">🍋 Lemino ↗</a>
        <a class="cross-btn plat-radiko" href="${cross.radiko}" target="_blank" rel="noopener">📻 radiko ↗</a>
        <a class="cross-btn plat-bilibili" href="${cross.bili}" target="_blank" rel="noopener">📺 Bilibili ↗</a>
        <a class="cross-btn plat-vk" href="${cross.vk}" target="_blank" rel="noopener">🎬 VK Video ↗</a>
      </div>
    </div>

    <div class="h-scroll">
      ${platforms.map(p => `
        <button class="chip ${appState.mediaPlatform === p.id ? 'active' : ''}" onclick="setMediaPlatform('${p.id}')">
          ${p.label}
        </button>
      `).join('')}
    </div>

    <div class="h-scroll">
      ${categories.map(c => `
        <button class="chip chip-sub ${appState.mediaCategory === c.id ? 'active' : ''}" onclick="setMediaCategory('${c.id}')">
          ${c.label}
        </button>
      `).join('')}
      <button class="chip chip-sub ${appState.mediaOnlyFav ? 'active' : ''}" onclick="toggleMediaFavFilter()">★ 保存済</button>
      <button class="chip chip-sub ${appState.mediaOnlyOshi ? 'active' : ''}" onclick="toggleMediaOshiFilter()">💜 推し関連</button>
    </div>

    <div style="font-size:11.5px;color:var(--text-muted);margin:0 2px 8px;font-weight:700;">
      収録ピックアップ：${items.length}件
    </div>
    ${items.length
      ? items.map(renderMediaCard).join('')
      : `<div class="empty-state">上の各サービスボタンから直接検索できます！</div>`}
  `;
}

// --- SubTab 2: LIVE一覧 ---
function renderAllLivesView() {
  const allLives = getAllLives();
  const cats = ['all', 'バスラ', '全国ツアー', '卒コン', 'アンダラ', '期別・特別'];
  const q = appState.liveQuery.trim().toLowerCase();

  const filtered = allLives.filter(lv => {
    if (appState.liveCat !== 'all' && lv.cat !== appState.liveCat) return false;
    if (q) {
      const hay = `${lv.title} ${lv.venue} ${lv.date} ${lv.year} ${lv.note} ${lv.cat}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const watchedCount = allLives.filter(l => appState.watchedLiveIds.includes(l.id)).length;
  const pct = allLives.length ? Math.round((watchedCount / allLives.length) * 100) : 0;

  return `
    <div class="section-head" style="margin-top:4px;">
      <h3 class="section-title"><span class="accent-bar"></span>乃木坂46 LIVE一覧（${allLives.length}件）</h3>
      <button class="btn btn-primary btn-sm" onclick="openLiveAddModal()">＋ LIVE追加</button>
    </div>

    <div class="update-bar">
      <div style="flex:1;">
        <div class="update-meta">
          <strong>視聴済み記録：${watchedCount} / ${allLives.length}件（${pct}%）</strong><br>
          歴代シリーズを収録。「＋ LIVE追加」から今後の新着LIVEや配信URLも自由に追加できます。
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      </div>
    </div>

    <div class="search-box" style="padding:8px 11px;">
      <div class="search-input-row">
        <span>🔍</span>
        <input id="liveSearchInput" class="search-input" type="search"
          placeholder="年・会場・メンバー名で検索（例: 東京ドーム、齋藤飛鳥、2027）"
          value="${escapeHtml(appState.liveQuery)}"
          oninput="setLiveQuery(this.value)" />
        ${appState.liveQuery ? `<button class="link-btn" onclick="setLiveQuery('')">クリア</button>` : ''}
      </div>
    </div>

    <div class="h-scroll">
      ${cats.map(c => {
        const cnt = c === 'all' ? allLives.length : allLives.filter(l => l.cat === c).length;
        return `
          <button class="chip ${appState.liveCat === c ? 'active' : ''}" onclick="setLiveCat('${c}')">
            ${c === 'all' ? `すべて(${cnt})` : `${c}(${cnt})`}
          </button>
        `;
      }).join('')}
    </div>

    <div style="margin-top:4px;">
      ${filtered.length ? filtered.map(lv => {
        const watched = appState.watchedLiveIds.includes(lv.id);
        const enc = encodeURIComponent(lv.query || lv.title);
        const nogiEnc = encodeURIComponent(lv.title.replace(/（.*?）/g, '').slice(0, 18));
        const d = lv.direct || {};
        const nogiUrl = d.nogi || `https://nogidoga.com/search-result?q=${nogiEnc}&genreId=live`;
        const ytUrl = d.yt || `https://www.youtube.com/results?search_query=${enc}`;
        const biliUrl = d.bili || `https://search.bilibili.com/all?keyword=${enc}`;
        const vkUrl = d.vk || `https://vkvideo.ru/?q=${enc}`;

        return `
          <div class="live-card ${watched ? 'watched' : ''}">
            <div class="live-top">
              <div style="flex:1;min-width:0;">
                <div class="sched-badges">
                  <span class="badge badge-purple">${escapeHtml(lv.cat)}</span>
                  <span class="badge badge-gray">${lv.year}</span>
                  ${lv.isCustom ? '<span class="badge badge-warn">マイ追加</span>' : ''}
                  <span class="sched-time">${escapeHtml(lv.date)}</span>
                </div>
                <h4 class="live-title">${escapeHtml(lv.title)}</h4>
              </div>
              <div class="mini-actions-row">
                ${lv.isCustom ? `<button class="edit-btn" title="LIVEを編集" onclick="openLiveAddModal('${lv.id}')">✎</button>` : ''}
                ${lv.isCustom ? `<button class="del-btn" title="LIVEを削除" onclick="deleteCustomLive('${lv.id}')">×</button>` : ''}
                <button class="check-btn ${watched ? 'checked' : ''}" title="視聴済切替" onclick="toggleLiveWatched('${lv.id}')">
                  ${watched ? '✓' : ''}
                </button>
              </div>
            </div>
            <p class="live-meta">📍 ${escapeHtml(lv.venue)} ／ ${escapeHtml(lv.note || '')}</p>
            <div class="live-links">
              <a class="cross-btn plat-nogidoga" href="${nogiUrl}" target="_blank" rel="noopener">${d.nogi ? '💜 のぎ動画直 ↗' : '💜 のぎ動画 ↗'}</a>
              <a class="cross-btn plat-youtube" href="${ytUrl}" target="_blank" rel="noopener">${d.yt ? '▶ YouTube直 ↗' : '▶ YouTube ↗'}</a>
              <a class="cross-btn plat-bilibili" href="${biliUrl}" target="_blank" rel="noopener">${d.bili ? '📺 Bilibili直 ↗' : '📺 Bilibili ↗'}</a>
              <a class="cross-btn plat-vk" href="${vkUrl}" target="_blank" rel="noopener">${d.vk ? '🎬 VK直 ↗' : '🎬 VK ↗'}</a>
            </div>
          </div>
        `;
      }).join('') : '<div class="empty-state">該当するLIVEがありません。「＋ LIVE追加」から登録できます。</div>'}
    </div>
  `;
}

// --- SubTab 3 & 4: バラエティ / ラジオ 放送日（月日）＆ 番組タイトル ---
function renderEpisodeCatalogView(mode) {
  const isRadio = mode === 'radio';
  const catalog = isRadio ? RADIO_CATALOG : VARIETY_CATALOG;
  const activeId = isRadio ? appState.activeRadioId : appState.activeVarietyId;
  const show = catalog.find(s => s.id === activeId) || catalog[0];
  const endDate = getShowEndDate(show);

  if (!isRadio) {
    return renderVarietyTitleCatalogView(show, endDate);
  }

  const allDates = getShowDates(show);
  const years = getShowYears(allDates);
  const yearIdx = Math.min(appState.radioYearIdx, Math.max(0, years.length - 1));
  const activeYear = years[yearIdx] || Number(endDate.slice(0, 4));
  const monthsInYear = getShowMonthsInYear(allDates, activeYear);
  const selectedMonth = appState.radioMonth;
  const effectiveMonth = (selectedMonth !== 'all' && monthsInYear.includes(Number(selectedMonth)))
    ? Number(selectedMonth)
    : 'all';

  const visibleDates = allDates.filter(iso => {
    if (Number(iso.slice(0, 4)) !== activeYear) return false;
    if (effectiveMonth !== 'all' && Number(iso.slice(5, 7)) !== effectiveMonth) return false;
    return true;
  });

  const watchedInShow = allDates.filter(iso => appState.watchedEpisodes.includes(`${show.id}:${iso}`)).length;
  const pct = allDates.length ? Math.round((watchedInShow / allDates.length) * 100) : 0;
  const activeRadioCh = (show.ytmChannelUrl && show.ytmChannelName)
    ? { name: show.ytmChannelName, ytmUrl: show.ytmChannelUrl }
    : (typeof RADIO_CHANNEL_YTM !== 'undefined' ? RADIO_CHANNEL_YTM : null);

  return `
    <div class="update-bar">
      <div class="update-meta">
        <strong>📻 ラジオを月日で探す（YT Music優先）</strong><br>
        ${show.ongoing ? '現在日まで毎週の放送日を自動延長中。' : ''}YT Musicは「46 ラジオ fanclubs」（乃木ののは「乃木坂 ラジオ」）、Bilibiliは「みずき天」を優先表示します。
      </div>
      <div style="display:flex;gap:5px;flex-shrink:0;flex-wrap:wrap;justify-content:flex-end;">
        <button class="btn btn-primary btn-sm" onclick="openCustomEpisodeModal('radio', '${show.id}')">＋ 回を追加</button>
        <button class="btn btn-outline btn-sm" onclick="addNextBroadcastDate('radio', '${show.id}')">＋ 翌週</button>
      </div>
    </div>

    ${activeRadioCh ? `
      <div style="display:grid;grid-template-columns:${typeof RADIO_CHANNEL_NOGINONO !== 'undefined' && typeof RADIO_CHANNEL_YTM !== 'undefined' ? '1fr 1fr' : '1fr'};gap:6px;margin-bottom:10px;">
        <a class="btn btn-ytm-hero" style="padding:9px 10px;font-size:12px;justify-content:center;" href="${activeRadioCh.ytmUrl}" target="_blank" rel="noopener">
          🎵 ${escapeHtml(activeRadioCh.name)} ↗
        </a>
        ${typeof RADIO_CHANNEL_NOGINONO !== 'undefined' && typeof RADIO_CHANNEL_YTM !== 'undefined' ? `
          <a class="btn plat-ytmusic" style="padding:9px 10px;font-size:12px;justify-content:center;" href="${activeRadioCh.ytmUrl === RADIO_CHANNEL_NOGINONO.ytmUrl ? RADIO_CHANNEL_YTM.ytmUrl : RADIO_CHANNEL_NOGINONO.ytmUrl}" target="_blank" rel="noopener">
            📻 ${escapeHtml(activeRadioCh.ytmUrl === RADIO_CHANNEL_NOGINONO.ytmUrl ? RADIO_CHANNEL_YTM.name : RADIO_CHANNEL_NOGINONO.name)} ↗
          </a>
        ` : ''}
      </div>
    ` : ''}

    ${typeof RADIO_CHANNEL_BILI !== 'undefined' ? `
      <div style="margin-bottom:10px;">
        <a class="btn plat-bilibili btn-full" style="padding:9px 12px;font-size:12px;justify-content:center;" href="${RADIO_CHANNEL_BILI.url}" target="_blank" rel="noopener">
          📺 ${escapeHtml(RADIO_CHANNEL_BILI.name)}（Bilibili ラジオおすすめチャンネル）を開く ↗
        </a>
      </div>
    ` : ''}

    <!-- 番組切替チップ -->
    <div class="h-scroll">
      ${catalog.map(s => `
        <button class="chip ${s.id === show.id ? 'active' : ''}" onclick="selectCatalogShow('radio', '${s.id}')">
          ${escapeHtml(s.name)}
        </button>
      `).join('')}
    </div>

    <!-- 選択中番組ヘッダー -->
    <div class="card" style="margin-bottom:10px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;">
        <div>
          <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
            <span class="badge badge-purple">ラジオ</span>
            <span class="badge badge-gray">${escapeHtml(show.airSlot || '')}</span>
            ${show.ongoing ? '<span class="badge badge-ok">自動延長中</span>' : ''}
          </div>
          <h4 style="margin:5px 0 3px;font-size:15px;font-weight:800;">${escapeHtml(show.name)}</h4>
        </div>
        ${show.officialFeedUrl ? `<a class="btn btn-outline btn-sm" href="${show.officialFeedUrl}" target="_blank" rel="noopener">公式 ↗</a>` : ''}
      </div>

      ${show.ytmUrl ? `
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 8px;">
          <a class="btn btn-ytm-hero btn-sm" style="flex:1;" href="${show.ytmUrl}" target="_blank" rel="noopener">🎵 ${escapeHtml(show.ytmLabel || 'YouTube Musicで聴く')} ↗</a>
          ${typeof RADIO_CHANNEL_BILI !== 'undefined' ? `<a class="btn plat-bilibili btn-sm" href="${RADIO_CHANNEL_BILI.url}" target="_blank" rel="noopener">📺 ${escapeHtml(RADIO_CHANNEL_BILI.name)} ↗</a>` : ''}
          <a class="btn plat-radiko btn-sm" href="https://radiko.jp/#!/search/timeshift?key=${encodeURIComponent(show.searchBase || show.name)}" target="_blank" rel="noopener">📻 radiko ↗</a>
        </div>
      ` : ''}

      <div style="font-size:11.5px;font-weight:700;color:var(--nogi-purple);">
        視聴済み記録：${watchedInShow} / ${allDates.length}回（${pct}%）
      </div>
      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>

      <!-- 年月日ダイレクトジャンプ -->
      <div style="display:flex;gap:6px;margin-top:10px;">
        <input id="epJumpInput" class="form-input" type="date"
          min="${show.startDate}" max="${addDaysIso(endDate, 365)}" value="${endDate}"
          style="padding:7px 10px;font-size:12.5px;"
          aria-label="放送日でジャンプ" />
        <button class="btn btn-primary btn-sm" style="flex-shrink:0;" onclick="jumpToBroadcastDate('radio', '${show.id}')">日付で開く</button>
      </div>
    </div>

    <!-- 年・月切替＆月日グリッド -->
    <div class="section-head" style="margin-top:14px;">
      <h3 class="section-title"><span class="accent-bar"></span>${activeYear}年の放送日（月日）</h3>
      <span style="font-size:11px;color:var(--text-muted);font-weight:700;">${visibleDates.length}日分</span>
    </div>

    <div class="h-scroll">
      ${years.map((y, idx) => `
        <button class="chip ${idx === yearIdx ? 'active' : ''}" onclick="setCatalogYear('radio', ${idx})">
          ${y}年
        </button>
      `).join('')}
    </div>

    <div class="h-scroll" style="padding-bottom:6px;">
      <button class="chip chip-sub ${effectiveMonth === 'all' ? 'active' : ''}" onclick="setCatalogMonth('radio', 'all')">全月</button>
      ${monthsInYear.map(m => `
        <button class="chip chip-sub ${effectiveMonth === m ? 'active' : ''}" onclick="setCatalogMonth('radio', ${m})">
          ${m}月
        </button>
      `).join('')}
    </div>

    <div class="ep-grid">
      ${visibleDates.map(iso => {
        const key = `${show.id}:${iso}`;
        const watched = appState.watchedEpisodes.includes(key);
        const mdLabel = formatMdJa(iso);
        const epHint = getRadioEpisodeTitle(show, iso);
        return `
          <button class="ep-cell ${watched ? 'watched' : ''} ${epHint ? 'highlight' : ''}"
            onclick="openEpisodeModal('radio', '${show.id}', '${iso}')">
            ${watched ? '<span class="ep-check-mark">✓</span>' : ''}
            <span class="ep-num">${escapeHtml(mdLabel)}</span>
            <span class="ep-tag">${escapeHtml(epHint || (watched ? '視聴済' : 'YT Music'))}</span>
          </button>
        `;
      }).join('')}
    </div>
  `;
}

// --- バラエティ動画：番組タイトル一覧ビュー ---
function renderVarietyTitleCatalogView(show, endDate) {
  const entries = getVarietyEntries(show);
  const q = (appState.varietyQuery || '').trim().toLowerCase();
  const years = [];
  const seenY = new Set();
  for (const e of entries) {
    if (!seenY.has(e.year)) {
      seenY.add(e.year);
      years.push(e.year);
    }
  }
  const yearIdx = Math.min(appState.varietyYearIdx, Math.max(0, years.length - 1));
  const activeYear = years[yearIdx] || Number(endDate.slice(0, 4));
  const months = [...new Set(entries.filter(e => e.year === activeYear && e.month).map(e => e.month))];
  const month = months.includes(Number(appState.varietyMonth)) ? Number(appState.varietyMonth) : 'all';

  const visibleEntries = q
    ? entries.filter(e => `${e.title} ${e.dateLabel} ${e.key}`.toLowerCase().includes(q))
    : entries.filter(e => e.year === activeYear && (month === 'all' || e.month === month));

  const watchedInShow = entries.filter(e => appState.watchedEpisodes.includes(`${show.id}:${e.key}`)).length;
  const pct = entries.length ? Math.round((watchedInShow / entries.length) * 100) : 0;

  return `
    <div class="update-bar">
      <div class="update-meta">
        <strong>📺 バラエティを番組タイトルで探す</strong><br>
        ${show.ongoing ? '継続放送番組は現在日まで毎週自動延長されます。' : ''}各回タップで検索＆タイトル編集できます。
      </div>
      <div style="display:flex;gap:5px;flex-shrink:0;flex-wrap:wrap;justify-content:flex-end;">
        <button class="btn btn-primary btn-sm" onclick="openCustomEpisodeModal('variety', '${show.id}')">＋ 回を追加</button>
        <button class="btn btn-outline btn-sm" onclick="addNextBroadcastDate('variety', '${show.id}')">＋ 翌週</button>
      </div>
    </div>

    <!-- 番組切替チップ -->
    <div class="h-scroll">
      ${VARIETY_CATALOG.map(s => `
        <button class="chip ${s.id === show.id ? 'active' : ''}" onclick="selectCatalogShow('variety', '${s.id}')">
          ${escapeHtml(s.name)}
        </button>
      `).join('')}
    </div>

    <!-- 選択中番組ヘッダー -->
    <div class="card" style="margin-bottom:10px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;">
        <div>
          <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
            <span class="badge badge-purple">バラエティ動画</span>
            <span class="badge badge-gray">${escapeHtml(show.airSlot || '')}</span>
            <span class="badge badge-gray">${entries.length}回掲載</span>
            ${show.ongoing ? '<span class="badge badge-ok">自動延長中</span>' : ''}
          </div>
          <h4 style="margin:5px 0 3px;font-size:15px;font-weight:800;">${escapeHtml(show.name)}</h4>
        </div>
        ${show.officialFeedUrl ? `<a class="btn btn-outline btn-sm" href="${show.officialFeedUrl}" target="_blank" rel="noopener">公式 ↗</a>` : ''}
      </div>

      <div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 8px;">
        ${show.biliChannelUrl ? `<a class="btn plat-bilibili btn-sm" style="flex:1;justify-content:center;" href="${show.biliChannelUrl}" target="_blank" rel="noopener">📺 ${escapeHtml(show.biliChannelName || 'Bilibili')} チャンネルを開く ↗</a>` : ''}
        ${show.tverUrl ? `<a class="cross-btn plat-tver" href="${show.tverUrl}" target="_blank" rel="noopener">📺 TVer ↗</a>` : ''}
        ${show.leminoUrl ? `<a class="cross-btn plat-lemino" href="${show.leminoUrl}" target="_blank" rel="noopener">🍋 Lemino ↗</a>` : ''}
      </div>

      <div style="font-size:11.5px;font-weight:700;color:var(--nogi-purple);">
        視聴済み記録：${watchedInShow} / ${entries.length}回（${pct}%）
      </div>
      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>

      <!-- 番組タイトル検索 -->
      <div class="search-box" style="margin:10px 0 0;padding:7px 10px;">
        <div class="search-input-row">
          <span>🔍</span>
          <input id="varietySearchInput" class="search-input" type="search"
            placeholder="番組タイトル・メンバー名で絞り込み（例: ヒット祈願、B級ニュース）"
            value="${escapeHtml(appState.varietyQuery || '')}"
            oninput="setVarietyQuery(this.value)" />
          ${appState.varietyQuery ? `<button class="link-btn" onclick="setVarietyQuery('')">クリア</button>` : ''}
        </div>
      </div>
    </div>

    <!-- 年切替＆番組タイトル一覧 -->
    <div class="section-head" style="margin-top:14px;">
      <h3 class="section-title"><span class="accent-bar"></span>${q ? `「${escapeHtml(appState.varietyQuery)}」の検索結果` : `${activeYear}年の番組タイトル一覧`}</h3>
      <span style="font-size:11px;color:var(--text-muted);font-weight:700;">${visibleEntries.length}回</span>
    </div>

    ${!q ? `
      <div class="h-scroll" style="padding-bottom:6px;">
        ${years.map((y, idx) => `
          <button class="chip ${idx === yearIdx ? 'active' : ''}" onclick="setCatalogYear('variety', ${idx})">
            ${y}年
          </button>
        `).join('')}
      </div>
      ${months.length ? `<div class="h-scroll" style="padding-bottom:6px;">
        <button class="chip chip-sub ${month === 'all' ? 'active' : ''}" onclick="setCatalogMonth('variety', 'all')">全月</button>
        ${months.map(m => `<button class="chip chip-sub ${month === m ? 'active' : ''}" onclick="setCatalogMonth('variety', ${m})">${m}月</button>`).join('')}
      </div>` : ''}
    ` : ''}

    <div class="ep-title-list">
      ${visibleEntries.length ? visibleEntries.map(entry => {
        const key = `${show.id}:${entry.key}`;
        const watched = appState.watchedEpisodes.includes(key);
        return `
          <button class="ep-title-row ${watched ? 'watched' : ''}"
            onclick="openEpisodeModal('variety', '${show.id}', '${escapeHtml(entry.key)}')">
            <div class="ep-title-body">
              <div class="ep-title-meta">
                <span class="ep-title-date">${escapeHtml(entry.dateLabel)}</span>
                ${entry.isCustom ? '<span class="badge badge-warn" style="padding:1px 6px;font-size:10px;">マイ追加</span>' : ''}
                ${entry.isAutoExtended && !entry.isEdited ? '<span class="badge badge-ok" style="padding:1px 6px;font-size:10px;">自動追加</span>' : ''}
                ${watched ? '<span class="badge badge-purple" style="padding:1px 6px;font-size:10px;">✓ 視聴済</span>' : ''}
              </div>
              <div class="ep-title-main">${escapeHtml(entry.title)}</div>
            </div>
            <span class="ep-title-action">${watched ? '✓ 済' : '▶ 探す'}</span>
          </button>
        `;
      }).join('') : '<div class="empty-state">該当する番組タイトルがありません。「＋ 回を追加」から新着回を登録できます。</div>'}
    </div>
  `;
}

// ===== 放送日（月日）＆ 番組タイトル エピソード視聴モーダル =====
function buildEpisodeLinks(show, isoDate, isRadio, episodeTitle = '') {
  const isIso = /^\d{4}-\d{2}-\d{2}$/.test(isoDate);
  const { y, m, d, dow } = formatDateParts(isIso ? isoDate : getTodayIso());
  const padM = pad2(m);
  const padD = pad2(d);
  const dateJa = isIso ? `${y}年${m}月${d}日` : '';
  const dateDot = isIso ? `${y}.${padM}.${padD}` : '';
  const mdJa = isIso ? `${m}月${d}日(${dow})` : isoDate;
  const baseQ = show.searchBase || show.name;
  const isGenericAuto = episodeTitle && episodeTitle.includes(' 放送回）');
  const cleanTitle = (episodeTitle && !isGenericAuto) ? episodeTitle.replace(/…$/, '').slice(0, 32).trim() : '';
  const query = (!isRadio && cleanTitle)
    ? `${baseQ} ${cleanTitle}`
    : `${baseQ} ${dateJa}`.trim();
  const enc = encodeURIComponent(query);
  const ytmChannelSuffix = isRadio
    ? (show.ytmSearchSuffix || (show.onFanclubs ? '46ラジオfanclubs' : ''))
    : '';
  const ytmQuery = (isRadio && ytmChannelSuffix)
    ? `${baseQ} ${show.dateFormat === 'dot' ? dateDot : dateJa} ${ytmChannelSuffix}`
    : query;
  const ytmEnc = encodeURIComponent(ytmQuery);
  const ytmChannelName = isRadio
    ? (show.ytmChannelName || (typeof RADIO_CHANNEL_YTM !== 'undefined' ? RADIO_CHANNEL_YTM.name : 'YouTube Music'))
    : '';
  const ytmChannelUrl = isRadio
    ? (show.ytmChannelUrl || (typeof RADIO_CHANNEL_YTM !== 'undefined' ? RADIO_CHANNEL_YTM.ytmUrl : null))
    : null;
  const directVid = show.directEpisodes && show.directEpisodes[isoDate];
  const directYtmUrl = directVid ? `https://music.youtube.com/watch?v=${directVid}` : null;
  const dateOnlyQuery = isIso ? `${baseQ} ${dateJa}` : query;

  return {
    isIso,
    dateJa,
    mdJa,
    query,
    dateOnlyQuery,
    ytmQuery,
    ytmChannelSuffix,
    ytmChannelName,
    ytmChannelUrl,
    directYtmUrl,
    ytmUrl: `https://music.youtube.com/search?q=${ytmEnc}`,
    ytUrl: `https://www.youtube.com/results?search_query=${enc}`,
    ytDateUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(dateOnlyQuery)}`,
    nogiUrl: `https://nogidoga.com/search-result?q=${enc}`,
    biliChannelUrl: show.biliChannelUrl || (isRadio && typeof RADIO_CHANNEL_BILI !== 'undefined' ? RADIO_CHANNEL_BILI.url : null),
    biliChannelName: show.biliChannelName || (isRadio && typeof RADIO_CHANNEL_BILI !== 'undefined' ? RADIO_CHANNEL_BILI.name : null),
    biliUrl: `https://search.bilibili.com/all?keyword=${enc}`,
    vkUrl: `https://vkvideo.ru/?q=${encodeURIComponent((!isRadio && cleanTitle) ? `${baseQ} ${cleanTitle}` : `${baseQ} ${y} ${padM} ${padD}`)}`,
    tverUrl: isRadio ? (show.tverUrl || `https://tver.jp/search?keyword=${encodeURIComponent(baseQ)}`) : `https://tver.jp/search?keyword=${enc}`,
    leminoUrl: isRadio ? (show.leminoUrl || `https://lemino.docomo.ne.jp/search/word/${encodeURIComponent(baseQ)}`) : `https://lemino.docomo.ne.jp/search/word/${enc}`,
    radikoUrl: isRadio ? `https://radiko.jp/#!/search/timeshift?key=${encodeURIComponent(baseQ)}` : null
  };
}

function openEpisodeModal(mode, showId, isoDate) {
  const isRadio = mode === 'radio';
  const catalog = isRadio ? RADIO_CATALOG : VARIETY_CATALOG;
  const show = catalog.find(s => s.id === showId);
  if (!show) return;

  const key = `${show.id}:${isoDate}`;
  const watched = appState.watchedEpisodes.includes(key);
  const memo = appState.epMemos[key] || '';
  const varEntry = !isRadio ? findVarietyEntry(show, isoDate) : null;
  const radioHint = isRadio ? getRadioEpisodeTitle(show, isoDate) : '';
  const episodeTitle = varEntry ? varEntry.title : radioHint;
  const links = buildEpisodeLinks(show, isoDate, isRadio, episodeTitle);
  const nextDayIso = links.isIso ? addDaysIso(isoDate, 1) : null;
  const customList = (appState.customEpisodes && appState.customEpisodes[show.id]) || [];
  const isCustomEp = customList.some(ep => ep.key === isoDate);

  const epLabel = (!isRadio && episodeTitle)
    ? episodeTitle
    : `${show.name} ${links.dateJa}${radioHint ? `（${radioHint}）` : ''}`;

  document.getElementById('epModalTitle').textContent = epLabel;
  document.getElementById('epModalBody').innerHTML = `
    <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-bottom:8px;">
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
        <span class="badge badge-purple">${escapeHtml(show.name)}</span>
        ${links.dateJa ? `<span class="badge badge-gray">放送日: ${escapeHtml(links.dateJa)}</span>` : ''}
      </div>
      <div class="mini-actions-row">
        <button class="btn btn-soft btn-sm" style="padding:4px 8px;font-size:11px;" onclick="openCustomEpisodeModal('${mode}', '${show.id}', '${escapeHtml(isoDate)}')">✎ タイトル編集</button>
        ${isCustomEp ? `<button class="btn btn-danger-outline btn-sm" style="padding:4px 8px;font-size:11px;" onclick="deleteCustomEpisode('${mode}', '${show.id}', '${escapeHtml(isoDate)}')">削除</button>` : ''}
      </div>
    </div>

    <div style="font-size:12px;font-weight:700;color:var(--text-sub);margin-bottom:8px;">
      「${escapeHtml(isRadio ? links.ytmQuery : links.query)}」で再生・検索するサービスを選ぶ：
    </div>

    ${isRadio ? `
      ${links.directYtmUrl ? `
        <a class="btn btn-ytm-hero btn-full" style="margin-bottom:8px;padding:11px 14px;font-size:13px;" href="${links.directYtmUrl}" target="_blank" rel="noopener">
          🎵 この放送回を YT Music で直接再生 ↗
        </a>
      ` : ''}
      <a class="btn ${links.directYtmUrl ? 'plat-ytmusic' : 'btn-ytm-hero'} btn-full" style="margin-bottom:8px;padding:10px 14px;font-size:13px;" href="${links.ytmUrl}" target="_blank" rel="noopener">
        🔎 YouTube Music${links.ytmChannelSuffix ? `（${escapeHtml(links.ytmChannelSuffix)}）` : ''}で検索 ↗
      </a>
      ${show.ytmUrl ? `
        <a class="btn plat-ytmusic btn-full" style="margin-bottom:8px;" href="${show.ytmUrl}" target="_blank" rel="noopener">
          🎧 ${escapeHtml(show.ytmLabel || 'YT Music 番組リスト')} を開く ↗
        </a>
      ` : ''}
      ${links.ytmChannelUrl ? `
        <a class="btn btn-outline btn-full" style="margin-bottom:8px;" href="${links.ytmChannelUrl}" target="_blank" rel="noopener">
          📻 ${escapeHtml(links.ytmChannelName)} チャンネルを開く ↗
        </a>
      ` : ''}
      ${links.biliChannelUrl ? `
        <a class="btn plat-bilibili btn-full" style="margin-bottom:8px;justify-content:center;" href="${links.biliChannelUrl}" target="_blank" rel="noopener">
          📺 ${escapeHtml(links.biliChannelName || 'Bilibili')}（Bilibili ラジオおすすめ）で聴く ↗
        </a>
      ` : ''}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:10px;">
        <a class="btn plat-radiko" style="justify-content:center;" href="${links.radikoUrl}" target="_blank" rel="noopener">📻 radiko ↗</a>
        <a class="btn plat-youtube" style="justify-content:center;" href="${links.ytUrl}" target="_blank" rel="noopener">▶ YouTube ↗</a>
        <a class="btn plat-bilibili" style="justify-content:center;" href="${links.biliUrl}" target="_blank" rel="noopener">🔎 Bilibili検索 ↗</a>
        <a class="btn plat-nogidoga" style="justify-content:center;" href="${links.nogiUrl}" target="_blank" rel="noopener">💜 のぎ動画 ↗</a>
      </div>
    ` : `
      ${links.biliChannelUrl ? `
        <a class="btn plat-bilibili btn-full" style="margin-bottom:8px;padding:11px 14px;font-size:13px;justify-content:center;" href="${links.biliChannelUrl}" target="_blank" rel="noopener">
          📺 ${escapeHtml(links.biliChannelName || 'Bilibili')}（Bilibiliチャンネル）で観る ↗
        </a>
      ` : ''}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:10px;">
        <a class="btn plat-youtube" style="justify-content:center;" href="${links.ytUrl}" target="_blank" rel="noopener">▶ YouTube検索 ↗</a>
        <a class="btn plat-tver" style="justify-content:center;" href="${links.tverUrl}" target="_blank" rel="noopener">📺 TVerで探す ↗</a>
        <a class="btn plat-lemino" style="justify-content:center;" href="${links.leminoUrl}" target="_blank" rel="noopener">🍋 Lemino ↗</a>
        <a class="btn plat-nogidoga" style="justify-content:center;" href="${links.nogiUrl}" target="_blank" rel="noopener">💜 のぎ動画 ↗</a>
        <a class="btn plat-bilibili" style="justify-content:center;" href="${links.biliUrl}" target="_blank" rel="noopener">🔎 Bilibili検索 ↗</a>
        <a class="btn plat-vk" style="justify-content:center;" href="${links.vkUrl}" target="_blank" rel="noopener">🎬 VK Video ↗</a>
      </div>
    `}

    ${isRadio && nextDayIso ? `
      <div style="margin-bottom:10px;font-size:11px;color:var(--text-muted);display:flex;align-items:center;justify-content:space-between;gap:6px;">
        <span>深夜枠で翌日表記の場合は切替：</span>
        <button class="link-btn" style="font-size:11px;padding:2px 6px;" onclick="openEpisodeModal('${mode}', '${show.id}', '${nextDayIso}')">${formatMdJa(nextDayIso)} で探す →</button>
      </div>
    ` : (!isRadio && links.isIso ? `
      <div style="margin-bottom:10px;font-size:11px;color:var(--text-muted);display:flex;align-items:center;justify-content:space-between;gap:6px;">
        <span>放送日（${escapeHtml(links.dateJa)}）でも探す：</span>
        <a class="link-btn" style="font-size:11px;padding:2px 6px;text-decoration:none;" href="${links.ytDateUrl}" target="_blank" rel="noopener">日付でYouTube検索 ↗</a>
      </div>
    ` : '')}

    <div style="display:flex;gap:8px;margin-bottom:10px;">
      <button class="btn ${watched ? 'btn-primary' : 'btn-outline'} btn-full" onclick="toggleEpisodeWatched('${mode}', '${show.id}', '${escapeHtml(isoDate)}')">
        ${watched ? '✓ 視聴済（タップで解除）' : '○ この放送回を視聴済にする'}
      </button>
    </div>

    <div class="form-group" style="margin-bottom:0;">
      <label class="form-label">ひとこと感想・推しシーンメモ</label>
      <input class="form-input" placeholder="例: 12:30の和ちゃんの一言が神回！"
        value="${escapeHtml(memo)}"
        onchange="saveEpisodeMemo('${escapeHtml(key)}', this.value)" />
    </div>
  `;
  document.getElementById('episodeModal').classList.add('open');
}

// ===== 5th Tab: 推し活管理（ミーグリ管理 / 生写真・グッズ / 推し活収支） =====
function renderSampleClearBanner() {
  const cnt = countSampleItems();
  if (!cnt) return '';
  return `
    <div class="sample-banner">
      <div>
        <strong>初期サンプル項目が ${cnt} 件残っています</strong><br>
        自分の記録だけにする場合はワンタップで整理できます
      </div>
      <button class="btn btn-outline btn-sm" style="flex-shrink:0;border-color:#f59e0b;color:#92400e;" onclick="clearAllSampleItems()">まとめて削除</button>
    </div>
  `;
}

function renderOshikatsuTab() {
  const container = document.getElementById('panel-oshikatsu');
  const sub = appState.oshikatsuSubTab || 'meguri';

  let bodyHtml = '';
  if (sub === 'meguri') bodyHtml = renderMeguriView();
  else if (sub === 'goods') bodyHtml = renderGoodsView();
  else if (sub === 'expenses') bodyHtml = renderExpensesView();

  container.innerHTML = `
    <div class="sub-tabs-3">
      <button class="sub-tab-btn ${sub === 'meguri' ? 'active' : ''}" onclick="setOshikatsuSubTab('meguri')">🤝 ミーグリ</button>
      <button class="sub-tab-btn ${sub === 'goods' ? 'active' : ''}" onclick="setOshikatsuSubTab('goods')">📸 生写真・グッズ</button>
      <button class="sub-tab-btn ${sub === 'expenses' ? 'active' : ''}" onclick="setOshikatsuSubTab('expenses')">💰 推し活収支</button>
    </div>
    ${renderSampleClearBanner()}
    ${bodyHtml}
  `;
}

function renderMeguriView() {
  const list = [...appState.meguriList].sort((a, b) => `${a.date} ${a.slot}`.localeCompare(`${b.date} ${b.slot}`));
  const winCount = list.filter(m => m.status === '当選🎉' || m.status === '参加済').reduce((s, m) => s + Number(m.count || 0), 0);
  const appliedCount = list.filter(m => m.status === '応募済').reduce((s, m) => s + Number(m.count || 0), 0);
  const statuses = ['応募予定', '応募済', '当選🎉', '落選', '参加済'];

  return `
    <div class="section-head" style="margin-top:4px;">
      <h3 class="section-title"><span class="accent-bar"></span>ミーグリ管理＆会話レポ</h3>
      <button class="btn btn-primary btn-sm" onclick="openMeguriModal()">＋ ミーグリ追加</button>
    </div>

    <div class="update-bar">
      <div class="update-meta">
        <strong>確保・参加済：${winCount}枚 ／ 応募中：${appliedCount}枚</strong><br>
        メンバー・部・枚数・当落ステータスと会話レポをまとめて記録できます。
      </div>
    </div>

    ${list.length ? list.map(mg => {
      const m = getMember(mg.memberId);
      const p = formatDateParts(mg.date);
      return `
        <div class="meguri-card">
          <div class="meguri-top">
            <div style="display:flex;align-items:center;gap:9px;min-width:0;">
              <div class="member-avatar" style="width:38px;height:38px;margin:0;font-size:14px;flex-shrink:0;${m ? getAvatarStyle(m) : 'background:#742581;'}">
                ${escapeHtml(m ? m.name.slice(0, 1) : '46')}
              </div>
              <div style="min-width:0;">
                <div style="font-size:14px;font-weight:800;display:flex;align-items:center;flex-wrap:wrap;gap:4px;">
                  <span>${escapeHtml(m ? m.name : 'メンバー')}</span>
                  <span class="badge badge-purple">${escapeHtml(mg.slot)}</span>
                  <span class="badge badge-warn">${Number(mg.count)}枚</span>
                  ${isSampleItem(mg) ? '<span class="badge badge-gray" style="font-size:9.5px;">サンプル</span>' : ''}
                </div>
                <div style="font-size:11.5px;color:var(--text-sub);">
                  ${p.y}年${p.m}月${p.d}日(${p.dow}) ／ ${escapeHtml(mg.eventName)}
                </div>
              </div>
            </div>
            <div class="mini-actions-row">
              <button class="edit-btn" title="編集" onclick="openMeguriModal('${mg.id}')">✎</button>
              <button class="del-btn" title="削除" onclick="deleteMeguri('${mg.id}')">×</button>
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:7px;align-items:center;margin-bottom:8px;">
            <select class="status-select" style="padding:5px 8px;font-size:11.5px;" onchange="updateMeguriStatus('${mg.id}', this.value)">
              ${statuses.map(st => `<option value="${st}" ${mg.status === st ? 'selected' : ''}>状態: ${st}</option>`).join('')}
            </select>
            <a class="btn-cal" href="${buildMeguriCalendarUrl(mg)}" target="_blank" rel="noopener">📅 カレンダー追加 ↗</a>
          </div>

          <div>
            <label class="form-label" style="font-size:11px;">💬 話すこと・会話レポメモ</label>
            <textarea class="form-input" rows="2" style="padding:7px 10px;font-size:12px;"
              placeholder="話すネタや当日の会話レポを記録..."
              onchange="saveMeguriMemo('${mg.id}', this.value)">${escapeHtml(mg.memo || '')}</textarea>
          </div>
        </div>
      `;
    }).join('') : '<div class="empty-state">「＋ ミーグリ追加」からメンバー・部・枚数・会話レポを登録できます。</div>'}
  `;
}

function renderGoodsView() {
  const filters = ['all', '未所持', '所持済', '生写真', 'ペンライト', 'タオル', 'アクスタ', 'CD・BD', 'その他'];
  const all = appState.goodsList;
  const ownedCount = all.filter(g => g.owned).length;
  const pct = all.length ? Math.round((ownedCount / all.length) * 100) : 0;

  const filtered = all.filter(g => {
    if (appState.goodsFilter === 'all') return true;
    if (appState.goodsFilter === '未所持') return !g.owned;
    if (appState.goodsFilter === '所持済') return g.owned;
    return g.category === appState.goodsFilter;
  });

  return `
    <div class="section-head" style="margin-top:4px;">
      <h3 class="section-title"><span class="accent-bar"></span>生写真・グッズ チェックリスト</h3>
      <button class="btn btn-primary btn-sm" onclick="openGoodsModal()">＋ アイテム追加</button>
    </div>

    <div class="update-bar">
      <div style="flex:1;">
        <div class="update-meta">
          <strong>所持状況：${ownedCount} / ${all.length}点（${pct}%）</strong><br>
          欲しい生写真・推しメンタオル・ペンライト・円盤の回収チェックに。
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      </div>
    </div>

    <div class="h-scroll">
      ${filters.map(f => `
        <button class="chip chip-sub ${appState.goodsFilter === f ? 'active' : ''}" onclick="setGoodsFilter('${f}')">
          ${f === 'all' ? `すべて(${all.length})` : f}
        </button>
      `).join('')}
    </div>

    ${filtered.length ? filtered.map(g => {
      const m = g.memberId && g.memberId !== 'all' ? getMember(g.memberId) : null;
      return `
        <div class="goods-item ${g.owned ? 'owned' : ''}">
          <button class="check-btn ${g.owned ? 'checked' : ''}" onclick="toggleGoodsOwned('${g.id}')" aria-label="所持切替">
            ${g.owned ? '✓' : ''}
          </button>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:2px;">
              <span class="badge badge-purple">${escapeHtml(g.category)}</span>
              ${m ? `<span class="badge badge-gray">${renderPenlightDots(m.pl)} ${escapeHtml(m.name)}</span>` : '<span class="badge badge-gray">グループ全体</span>'}
              ${isSampleItem(g) ? '<span class="badge badge-gray" style="font-size:9.5px;">サンプル</span>' : ''}
            </div>
            <div class="goods-name" style="font-size:13px;font-weight:700;">${escapeHtml(g.name)}</div>
          </div>
          <div class="mini-actions-row">
            <button class="edit-btn" title="編集" onclick="openGoodsModal('${g.id}')">✎</button>
            <button class="del-btn" title="削除" onclick="deleteGoods('${g.id}')">×</button>
          </div>
        </div>
      `;
    }).join('') : '<div class="empty-state">該当するアイテムがありません。「＋ アイテム追加」から登録できます。</div>'}
  `;
}

function renderExpensesView() {
  const cats = ['all', 'チケット', 'CD・ミーグリ', 'グッズ・生写真', '遠征・交通', 'ホテル', 'その他'];
  const all = [...appState.expenseList].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const grandTotal = all.reduce((s, e) => s + Number(e.amount || 0), 0);

  const filtered = all.filter(e => appState.expenseCatFilter === 'all' || e.category === appState.expenseCatFilter);
  const filteredTotal = filtered.reduce((s, e) => s + Number(e.amount || 0), 0);

  const catTotals = {};
  for (const e of all) {
    catTotals[e.category] = (catTotals[e.category] || 0) + Number(e.amount || 0);
  }
  const topCats = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);

  return `
    <div class="section-head" style="margin-top:4px;">
      <h3 class="section-title"><span class="accent-bar"></span>チケット・遠征費 収支ログ</h3>
      <button class="btn btn-primary btn-sm" onclick="openExpenseModal()">＋ 支出を記録</button>
    </div>

    <div class="expense-summary">
      <div style="font-size:11px;opacity:0.86;font-weight:700;">推し活 合計支出（${all.length}件）</div>
      <div style="font-size:26px;font-weight:800;line-height:1.2;margin-top:2px;font-variant-numeric:tabular-nums;">${formatYen(grandTotal)}</div>
      ${topCats.length ? `
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:9px;">
          ${topCats.map(([cat, amt]) => `
            <span style="font-size:10.5px;font-weight:700;background:rgba(255,255,255,0.18);padding:3px 8px;border-radius:999px;">
              ${escapeHtml(cat)} ${formatYen(amt)}
            </span>
          `).join('')}
        </div>
      ` : ''}
    </div>

    <div class="h-scroll">
      ${cats.map(c => `
        <button class="chip chip-sub ${appState.expenseCatFilter === c ? 'active' : ''}" onclick="setExpenseCatFilter('${c}')">
          ${c === 'all' ? 'すべて' : c}
        </button>
      `).join('')}
    </div>

    ${appState.expenseCatFilter !== 'all' ? `
      <div style="font-size:11.5px;font-weight:700;color:var(--nogi-purple);margin:0 2px 8px;">
        ${escapeHtml(appState.expenseCatFilter)} の小計：${formatYen(filteredTotal)}
      </div>
    ` : ''}

    ${filtered.length ? filtered.map(e => `
      <div class="expense-row">
        <div style="flex:1;min-width:0;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:2px;">
            <span class="badge badge-purple">${escapeHtml(e.category)}</span>
            <span class="sched-time">${escapeHtml(e.date)}</span>
            ${isSampleItem(e) ? '<span class="badge badge-gray" style="font-size:9.5px;">サンプル</span>' : ''}
          </div>
          <div style="font-size:13px;font-weight:700;">${escapeHtml(e.title)}</div>
        </div>
        <div style="font-size:14px;font-weight:800;color:var(--text);font-variant-numeric:tabular-nums;white-space:nowrap;">
          ${formatYen(e.amount)}
        </div>
        <div class="mini-actions-row">
          <button class="edit-btn" title="編集" onclick="openExpenseModal('${e.id}')">✎</button>
          <button class="del-btn" title="削除" onclick="deleteExpense('${e.id}')">×</button>
        </div>
      </div>
    `).join('') : '<div class="empty-state">支出の記録がありません。「＋ 支出を記録」からチケット代や遠征費をメモできます。</div>'}
  `;
}

// ===== 設定・バックアップ＆復元モーダル =====
function openSettingsModal() {
  resetConfirmArmed = false;
  renderSettingsModal();
  document.getElementById('settingsModal').classList.add('open');
}

function renderSettingsModal() {
  const sampleCnt = countSampleItems();
  const hiddenCnt = countHiddenDefaults();
  const customEpCount = Object.values(appState.customEpisodes || {}).reduce((s, arr) => s + (Array.isArray(arr) ? arr.length : 0), 0);
  const body = document.getElementById('settingsModalBody');
  if (!body) return;

  body.innerHTML = `
    <div class="backup-stats-grid">
      <div class="backup-stat-cell">
        <div class="backup-stat-num">${appState.oshiIds.length}名</div>
        <div class="backup-stat-label">推しメン</div>
      </div>
      <div class="backup-stat-cell">
        <div class="backup-stat-num">${appState.watchedEpisodes.length + appState.watchedLiveIds.length}</div>
        <div class="backup-stat-label">視聴済み記録</div>
      </div>
      <div class="backup-stat-cell">
        <div class="backup-stat-num">${appState.meguriList.length + appState.goodsList.length + appState.expenseList.length}</div>
        <div class="backup-stat-label">推し活メモ</div>
      </div>
      <div class="backup-stat-cell">
        <div class="backup-stat-num">${appState.customSchedules.length + appState.customTickets.length}</div>
        <div class="backup-stat-label">マイ予定/チケ</div>
      </div>
      <div class="backup-stat-cell">
        <div class="backup-stat-num">${appState.customLives.length + customEpCount}</div>
        <div class="backup-stat-label">追加LIVE/回</div>
      </div>
      <div class="backup-stat-cell">
        <div class="backup-stat-num">${appState.customMedia.length}</div>
        <div class="backup-stat-label">保存URL</div>
      </div>
    </div>

    <div class="settings-section">
      <h4 class="settings-section-title">💾 データバックアップ（JSONエクスポート）</h4>
      <p class="settings-section-desc">
        機種変更やブラウザのキャッシュ消去に備えて、推しメン・予定・チケット・視聴履歴・ミーグリ・グッズ・収支・聖地巡礼の訪問記録（日付・評価・メモ）をすべてJSONで保存できます。※聖地の写真は端末内（IndexedDB）に保存され、JSONには含まれません。
      </p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button class="btn btn-primary btn-sm" onclick="downloadBackupJson()">⬇ JSONを保存</button>
        <button class="btn btn-soft btn-sm" onclick="copyBackupJson()">📋 JSONをコピー</button>
      </div>
    </div>

    <div class="settings-section">
      <h4 class="settings-section-title">📂 データ復元（JSONインポート）</h4>
      <p class="settings-section-desc">
        保存したバックアップJSONファイルを選択するか、コピーしたJSONを貼り付けて復元できます。
      </p>
      <input id="backupFileInput" type="file" accept=".json,application/json" style="display:none;" onchange="importBackupFromFile(this)" />
      <button class="btn btn-outline btn-full btn-sm" style="margin-bottom:8px;" onclick="document.getElementById('backupFileInput').click()">
        📁 バックアップJSONファイルを選択して復元
      </button>
      <details>
        <summary style="font-size:11.5px;font-weight:700;color:var(--nogi-purple);cursor:pointer;">
          📋 コピーしたJSONテキストから復元する
        </summary>
        <div style="margin-top:8px;">
          <textarea id="backupPasteArea" class="form-input" rows="3" style="font-size:11.5px;padding:8px;"
            placeholder='{"app":"NOGI_OSHI",...} を貼り付け'></textarea>
          <button class="btn btn-primary btn-full btn-sm" style="margin-top:6px;" onclick="importBackupFromTextarea()">
            貼り付けたJSONから復元
          </button>
        </div>
      </details>
    </div>

    <div class="settings-section">
      <h4 class="settings-section-title">🧹 データ整理・アプリ設定</h4>
      <div style="display:grid;gap:7px;">
        <button class="btn btn-outline btn-full btn-sm" onclick="clearAllSampleItems()" ${sampleCnt === 0 ? 'disabled style="opacity:0.55;"' : ''}>
          🧹 初期サンプル項目を一括削除（残り ${sampleCnt}件）
        </button>
        <button class="btn btn-outline btn-full btn-sm" onclick="restoreHiddenDefaults()" ${hiddenCnt === 0 ? 'disabled style="opacity:0.55;"' : ''}>
          ↺ 非表示にした公式項目をすべて再表示（${hiddenCnt}件）
        </button>
        <button class="btn btn-soft btn-full btn-sm" onclick="closeModal('settingsModal'); triggerPwaInstall();">
          📱 Androidホーム画面に追加（PWA）
        </button>
        <button class="btn btn-danger-outline btn-full btn-sm" onclick="handleResetAllData()">
          ${resetConfirmArmed ? '⚠ 本当に初期化しますか？（もう一度タップで実行）' : '🗑 保存データを初期状態にリセット'}
        </button>
      </div>
    </div>

    <div class="version-foot">NOGI OSHI ${APP_VERSION} ・ オフライン対応PWA</div>
  `;
}

function buildBackupPayload() {
  return {
    app: 'NOGI_OSHI',
    version: 1,
    exportedAt: new Date().toISOString(),
    state: appState
  };
}

function downloadBackupJson() {
  try {
    const json = JSON.stringify(buildBackupPayload(), null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nogi-oshi-backup-${getTodayIso().replace(/-/g, '')}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('バックアップJSONを保存しました！');
  } catch {
    showToast('ファイル保存に失敗しました。「JSONをコピー」をお試しください');
  }
}

function copyBackupJson() {
  const json = JSON.stringify(buildBackupPayload());
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(json)
      .then(() => showToast('バックアップJSONをコピーしました！'))
      .catch(() => fallbackCopyText(json));
  } else {
    fallbackCopyText(json);
  }
}

function fallbackCopyText(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast('バックアップJSONをコピーしました！');
  } catch {
    showToast('コピーできませんでした。「JSONを保存」をご利用ください');
  }
}

function applyBackupJsonText(text) {
  try {
    const parsed = JSON.parse(String(text || '').trim());
    if (!parsed || typeof parsed !== 'object') {
      showToast('有効なJSONではありません');
      return false;
    }
    const incomingState = (parsed.app === 'NOGI_OSHI' && parsed.state && typeof parsed.state === 'object')
      ? parsed.state
      : (Array.isArray(parsed.oshiIds) || Array.isArray(parsed.meguriList) ? parsed : null);
    if (!incomingState) {
      showToast('NOGI OSHIのバックアップ形式ではありません');
      return false;
    }
    appState = normalizeLoadedState(incomingState);
    saveState();
    renderAll();
    renderSettingsModal();
    showToast('バックアップからデータを復元しました！');
    return true;
  } catch {
    showToast('JSONの読み込みに失敗しました。内容をご確認ください');
    return false;
  }
}

function importBackupFromFile(inputEl) {
  const file = inputEl && inputEl.files && inputEl.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    applyBackupJsonText(reader.result);
    inputEl.value = '';
  };
  reader.onerror = () => {
    showToast('ファイルの読み込みに失敗しました');
    inputEl.value = '';
  };
  reader.readAsText(file, 'UTF-8');
}

function importBackupFromTextarea() {
  const ta = document.getElementById('backupPasteArea');
  if (!ta || !ta.value.trim()) {
    showToast('JSONテキストを貼り付けてください');
    return;
  }
  if (applyBackupJsonText(ta.value)) {
    ta.value = '';
  }
}

function clearAllSampleItems() {
  const before = countSampleItems();
  if (!before) {
    showToast('初期サンプルはすでに整理済みです');
    return;
  }
  appState.meguriList = appState.meguriList.filter(item => !isSampleItem(item));
  appState.goodsList = appState.goodsList.filter(item => !isSampleItem(item));
  appState.expenseList = appState.expenseList.filter(item => !isSampleItem(item));
  saveState();
  renderAll();
  renderSettingsModal();
  showToast(`初期サンプル ${before}件をまとめて削除しました！`);
}

function restoreHiddenDefaults() {
  const cnt = countHiddenDefaults();
  if (!cnt) {
    showToast('非表示の公式項目はありません');
    return;
  }
  appState.hiddenScheduleIds = [];
  appState.hiddenTicketIds = [];
  appState.hiddenLiveIds = [];
  saveState();
  renderAll();
  renderSettingsModal();
  showToast(`非表示の公式項目 ${cnt}件を再表示しました`);
}

function handleResetAllData() {
  if (!resetConfirmArmed) {
    resetConfirmArmed = true;
    renderSettingsModal();
    return;
  }
  resetConfirmArmed = false;
  appState = normalizeLoadedState(null);
  saveState();
  if (typeof window.plResetPilgrimagePhotos === 'function') window.plResetPilgrimagePhotos();
  closeModal('settingsModal');
  renderAll();
  showToast('保存データを初期状態にリセットしました');
}

// ===== Modals & CRUD Actions =====
function openOshiModal() {
  const grid = document.getElementById('oshiPickerGrid');
  grid.innerHTML = MEMBERS.map(m => {
    const sel = appState.oshiIds.includes(m.id);
    return `
      <div class="oshi-pick-item ${sel ? 'selected' : ''}" onclick="toggleOshiInModal('${m.id}')">
        <div class="member-avatar" style="width:36px;height:36px;font-size:13px;${getAvatarStyle(m)}">${escapeHtml(m.name.slice(0, 1))}</div>
        <div class="member-name">${escapeHtml(m.name)}</div>
        <div style="margin-top:3px;">${renderPenlightDots(m.pl, true)}</div>
      </div>
    `;
  }).join('');
  document.getElementById('oshiModal').classList.add('open');
}

function toggleOshiInModal(id) {
  toggleOshi(id, true);
  openOshiModal();
}

function toggleOshi(id, silent = false) {
  const idx = appState.oshiIds.indexOf(id);
  const member = getMember(id);
  if (idx >= 0) {
    appState.oshiIds.splice(idx, 1);
    if (!silent) showToast(`${member?.name || ''} を推しメンから外しました`);
  } else {
    appState.oshiIds.unshift(id);
    if (!silent) showToast(`${member?.name || ''} を推しメンに登録しました！`);
  }
  saveState();
  renderAll();
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('open');
  if (id === 'playerModal') {
    document.getElementById('playerIframeWrap').innerHTML = '';
  }
  if (id === 'episodeModal') {
    document.getElementById('epModalBody').innerHTML = '';
  }
  if (id === 'settingsModal') {
    resetConfirmArmed = false;
  }
}

function populateMemberSelect(selectId, includeAll = true, selectedId = null) {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  const defaultMember = selectedId || (includeAll ? 'all' : (appState.oshiIds[0] || MEMBERS[0].id));
  sel.innerHTML = (includeAll ? `<option value="all" ${defaultMember === 'all' ? 'selected' : ''}>全員 / グループ全体</option>` : '') +
    MEMBERS.map(m => `<option value="${m.id}" ${m.id === defaultMember ? 'selected' : ''}>${escapeHtml(m.name)} (${m.gen})</option>`).join('');
}

// --- スケジュール追加・編集・削除 ---
function openScheduleModal(editId = null) {
  const editing = editId ? appState.customSchedules.find(s => s.id === editId) : null;
  document.getElementById('scEditId').value = editing ? editing.id : '';
  document.getElementById('scModalTitle').textContent = editing ? '✎ マイ予定を編集' : '📅 マイ推し活予定を追加';
  document.getElementById('scSubmitBtn').textContent = editing ? '変更を保存する' : '予定を保存する';
  populateMemberSelect('scMember', true, editing ? (editing.members[0] || 'all') : 'all');
  document.getElementById('scTitle').value = editing ? editing.title : '';
  document.getElementById('scDate').value = editing ? editing.date : getTodayIso();
  document.getElementById('scTime').value = editing && /^\d{2}:\d{2}$/.test(editing.time) ? editing.time : '20:00';
  document.getElementById('scCat').value = editing ? editing.category : 'TV・バラエティ';
  document.getElementById('scChannel').value = editing ? (editing.channel || '') : '';
  document.getElementById('scUrl').value = editing ? (editing.url || '') : '';
  document.getElementById('scheduleModal').classList.add('open');
}

function submitSchedule(e) {
  e.preventDefault();
  const title = document.getElementById('scTitle').value.trim();
  if (!title) return;
  const editId = document.getElementById('scEditId').value;
  const payload = {
    date: document.getElementById('scDate').value || getTodayIso(),
    time: document.getElementById('scTime').value || '終日',
    category: document.getElementById('scCat').value,
    title,
    members: [document.getElementById('scMember').value],
    channel: document.getElementById('scChannel').value.trim() || 'マイ推し活予定',
    url: document.getElementById('scUrl').value.trim(),
    isCustom: true
  };
  if (editId) {
    const idx = appState.customSchedules.findIndex(s => s.id === editId);
    if (idx >= 0) appState.customSchedules[idx] = { ...appState.customSchedules[idx], ...payload };
    showToast('マイ予定を更新しました！');
  } else {
    appState.customSchedules.push({ id: 'custom-sc-' + Date.now(), ...payload });
    showToast('マイ予定を追加しました！');
  }
  saveState();
  closeModal('scheduleModal');
  renderAll();
}

function deleteSchedule(id) {
  appState.customSchedules = appState.customSchedules.filter(s => s.id !== id);
  appState.doneScheduleIds = appState.doneScheduleIds.filter(x => x !== id);
  saveState();
  showToast('マイ予定を削除しました');
  renderAll();
}

function hideDefaultSchedule(id) {
  if (!appState.hiddenScheduleIds.includes(id)) {
    appState.hiddenScheduleIds.push(id);
  }
  saveState();
  showToast('予定を非表示にしました（⚙設定から再表示できます）');
  renderAll();
}

// --- チケット追加・編集・削除 ---
function openTicketModal(editId = null) {
  const editing = editId ? appState.customTickets.find(t => t.id === editId) : null;
  document.getElementById('tkEditId').value = editing ? editing.id : '';
  document.getElementById('tkModalTitle').textContent = editing ? '✎ チケット予定を編集' : '🎫 チケット応募予定を追加';
  document.getElementById('tkSubmitBtn').textContent = editing ? '変更を保存する' : 'チケット一覧に追加';
  document.getElementById('tkTitle').value = editing ? editing.title : '';
  document.getElementById('tkRound').value = editing ? (editing.round || '') : '';
  document.getElementById('tkPeriod').value = editing ? (editing.period === '未設定' ? '' : editing.period) : '';
  const dlMatch = editing && editing.targetIso ? editing.targetIso.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})/) : null;
  document.getElementById('tkDeadline').value = dlMatch ? dlMatch[1] : '';
  document.getElementById('tkDates').value = editing ? (editing.dates === '未設定' ? '' : editing.dates) : '';
  document.getElementById('tkVenue').value = editing ? (editing.venue === '未設定' ? '' : editing.venue) : '';
  document.getElementById('tkPrice').value = editing ? (editing.price === 'メモ欄に記入' ? '' : editing.price) : '';
  document.getElementById('tkUrl').value = editing ? (editing.url || '') : '';
  document.getElementById('ticketModal').classList.add('open');
}

function submitTicket(e) {
  e.preventDefault();
  const title = document.getElementById('tkTitle').value.trim();
  if (!title) return;
  const editId = document.getElementById('tkEditId').value;
  const dl = document.getElementById('tkDeadline').value;
  const payload = {
    title,
    round: document.getElementById('tkRound').value.trim() || 'マイ追加チケット',
    stateType: 'open',
    badgeText: 'マイ登録',
    targetIso: dl ? `${dl}:00+09:00` : '',
    countdownLabel: dl ? '締切まで' : '',
    period: document.getElementById('tkPeriod').value.trim() || '未設定',
    dates: document.getElementById('tkDates').value.trim() || '未設定',
    venue: document.getElementById('tkVenue').value.trim() || '未設定',
    price: document.getElementById('tkPrice').value.trim() || 'メモ欄に記入',
    url: document.getElementById('tkUrl').value.trim(),
    note: '自分で登録したチケット応募予定',
    isCustom: true
  };
  if (editId) {
    const idx = appState.customTickets.findIndex(t => t.id === editId);
    if (idx >= 0) appState.customTickets[idx] = { ...appState.customTickets[idx], ...payload };
    showToast('チケット情報を更新しました！');
  } else {
    const id = 'custom-tk-' + Date.now();
    appState.customTickets.unshift({ id, ...payload });
    appState.ticketStatuses[id] = '未応募';
    showToast('チケット情報を追加しました！');
  }
  saveState();
  closeModal('ticketModal');
  renderAll();
}

function deleteTicket(id) {
  appState.customTickets = appState.customTickets.filter(t => t.id !== id);
  appState.ticketReminders = appState.ticketReminders.filter(x => x !== id);
  delete appState.ticketStatuses[id];
  delete appState.ticketMemos[id];
  saveState();
  showToast('チケット案件を削除しました');
  renderAll();
}

function hideDefaultTicket(id) {
  if (!appState.hiddenTicketIds.includes(id)) {
    appState.hiddenTicketIds.push(id);
  }
  saveState();
  showToast('チケット案件を非表示にしました（⚙設定から再表示できます）');
  renderAll();
}

// --- メディアURL保存・編集・削除 ---
function openMediaModal(editId = null) {
  const editing = editId ? appState.customMedia.find(m => m.id === editId) : null;
  document.getElementById('mdEditId').value = editing ? editing.id : '';
  document.getElementById('mdModalTitle').textContent = editing ? '✎ 保存リンクを編集' : '🎬 動画・曲・ラジオのURLを保存';
  document.getElementById('mdSubmitBtn').textContent = editing ? '変更を保存' : 'ライブラリに保存';
  document.getElementById('mdTitle').value = editing ? editing.title : '';
  document.getElementById('mdUrl').value = editing ? editing.url : '';
  document.getElementById('mdCat').value = editing ? editing.category : 'radio';
  document.getElementById('mdDesc').value = editing ? (editing.desc || '') : '';
  document.getElementById('mediaModal').classList.add('open');
}

function deleteCustomMedia(id) {
  appState.customMedia = appState.customMedia.filter(m => m.id !== id);
  appState.favMediaIds = appState.favMediaIds.filter(x => x !== id);
  saveState();
  showToast('保存リンクを削除しました');
  renderAll();
}

// --- LIVE追加・編集・削除 ---
function openLiveAddModal(editId = null) {
  const editing = editId ? appState.customLives.find(l => l.id === editId) : null;
  document.getElementById('lvEditId').value = editing ? editing.id : '';
  document.getElementById('lvModalTitle').textContent = editing ? '✎ マイLIVEを編集' : '🎤 新着LIVEをカタログに追加';
  document.getElementById('lvSubmitBtn').textContent = editing ? '変更を保存' : 'LIVEカタログに追加';
  document.getElementById('lvAddTitle').value = editing ? editing.title : '';
  document.getElementById('lvAddYear').value = editing ? editing.year : getCurrentYear();
  document.getElementById('lvAddCat').value = editing ? editing.cat : '全国ツアー';
  document.getElementById('lvAddDate').value = editing ? (editing.date || '') : '';
  document.getElementById('lvAddVenue').value = editing ? (editing.venue === '会場未設定' ? '' : editing.venue) : '';
  document.getElementById('lvAddNote').value = editing ? (editing.note === 'マイ追加LIVE' ? '' : (editing.note || '')) : '';
  const directUrl = editing && editing.direct
    ? (editing.direct.yt || editing.direct.bili || editing.direct.nogi || editing.direct.vk || '')
    : '';
  document.getElementById('lvAddUrl').value = directUrl;
  document.getElementById('liveAddModal').classList.add('open');
}

function buildLiveDirectFromUrl(url) {
  if (!url) return undefined;
  const plat = detectPlatform(url);
  if (plat === 'bilibili') return { bili: url };
  if (plat === 'nogidoga') return { nogi: url };
  if (plat === 'vk') return { vk: url };
  return { yt: url };
}

function submitCustomLive(e) {
  e.preventDefault();
  const title = document.getElementById('lvAddTitle').value.trim();
  if (!title) return;
  const editId = document.getElementById('lvEditId').value;
  const year = Number(document.getElementById('lvAddYear').value) || getCurrentYear();
  const directUrl = document.getElementById('lvAddUrl').value.trim();
  const payload = {
    year,
    cat: document.getElementById('lvAddCat').value,
    title,
    date: document.getElementById('lvAddDate').value.trim() || `${year}`,
    venue: document.getElementById('lvAddVenue').value.trim() || '会場未設定',
    note: document.getElementById('lvAddNote').value.trim() || 'マイ追加LIVE',
    query: `乃木坂46 ${title}`,
    direct: buildLiveDirectFromUrl(directUrl),
    isCustom: true
  };
  if (editId) {
    const idx = appState.customLives.findIndex(l => l.id === editId);
    if (idx >= 0) appState.customLives[idx] = { ...appState.customLives[idx], ...payload };
    showToast('LIVE情報を更新しました！');
  } else {
    appState.customLives.unshift({ id: 'custom-lv-' + Date.now(), ...payload });
    showToast('LIVEカタログに追加しました！');
  }
  saveState();
  closeModal('liveAddModal');
  renderAll();
}

function deleteCustomLive(id) {
  appState.customLives = appState.customLives.filter(l => l.id !== id);
  appState.watchedLiveIds = appState.watchedLiveIds.filter(x => x !== id);
  saveState();
  showToast('マイ追加LIVEを削除しました');
  renderAll();
}

// --- バラエティ＆ラジオ カスタム放送回追加・タイトル編集・削除 ---
function openCustomEpisodeModal(mode, showId, editKey = '') {
  const isRadio = mode === 'radio';
  const catalog = isRadio ? RADIO_CATALOG : VARIETY_CATALOG;
  const show = catalog.find(s => s.id === showId);
  if (!show) return;

  let currentTitle = '';
  if (editKey) {
    if (isRadio) {
      currentTitle = getRadioEpisodeTitle(show, editKey);
    } else {
      const entry = findVarietyEntry(show, editKey);
      currentTitle = entry ? entry.title : '';
    }
  }

  document.getElementById('ceMode').value = mode;
  document.getElementById('ceShowId').value = showId;
  document.getElementById('ceOrigKey').value = editKey || '';
  document.getElementById('ceModalTitle').textContent = editKey
    ? `✎ ${show.name} タイトル編集`
    : `＋ ${show.name} 放送回を追加`;
  document.getElementById('ceTitleLabel').textContent = isRadio ? '出演メンバー・放送テーマ' : '番組タイトル・企画名';
  document.getElementById('ceDate').value = /^\d{4}-\d{2}-\d{2}$/.test(editKey) ? editKey : getTodayIso();
  document.getElementById('ceDate').disabled = Boolean(editKey && !/^\d{4}-\d{2}-\d{2}$/.test(editKey));
  document.getElementById('ceTitle').value = currentTitle;
  document.getElementById('ceSubmitBtn').textContent = editKey ? 'タイトルを保存' : '放送回を追加';

  closeModal('episodeModal');
  document.getElementById('customEpisodeModal').classList.add('open');
}

function submitCustomEpisode(e) {
  e.preventDefault();
  const mode = document.getElementById('ceMode').value || 'variety';
  const showId = document.getElementById('ceShowId').value;
  const origKey = document.getElementById('ceOrigKey').value;
  const dateVal = document.getElementById('ceDate').value;
  const title = document.getElementById('ceTitle').value.trim();
  if (!showId || !title) return;

  const targetKey = origKey && !/^\d{4}-\d{2}-\d{2}$/.test(origKey) ? origKey : (dateVal || getTodayIso());

  if (origKey) {
    // 既存回またはカスタム回のタイトル編集
    if (!appState.editedEpisodeTitles) appState.editedEpisodeTitles = {};
    appState.editedEpisodeTitles[`${showId}:${targetKey}`] = title;
    const list = appState.customEpisodes[showId];
    if (Array.isArray(list)) {
      const customHit = list.find(ep => ep.key === origKey);
      if (customHit) {
        customHit.key = targetKey;
        customHit.title = title;
      }
    }
    showToast('放送回タイトルを更新しました！');
  } else {
    if (!appState.customEpisodes) appState.customEpisodes = {};
    if (!Array.isArray(appState.customEpisodes[showId])) appState.customEpisodes[showId] = [];
    const list = appState.customEpisodes[showId];
    const existingIdx = list.findIndex(ep => ep.key === targetKey);
    if (existingIdx >= 0) {
      list[existingIdx].title = title;
    } else {
      list.unshift({ key: targetKey, title });
    }
    if (!appState.editedEpisodeTitles) appState.editedEpisodeTitles = {};
    appState.editedEpisodeTitles[`${showId}:${targetKey}`] = title;
    if (mode === 'radio') { appState.radioYearIdx = 0; appState.radioMonth = 'all'; }
    else { appState.varietyYearIdx = 0; appState.varietyMonth = 'all'; }
    showToast(`${formatYmdJa(targetKey)} の放送回を追加しました！`);
  }

  saveState();
  closeModal('customEpisodeModal');
  renderMediaTab();
}

function deleteCustomEpisode(mode, showId, key) {
  if (appState.customEpisodes && Array.isArray(appState.customEpisodes[showId])) {
    appState.customEpisodes[showId] = appState.customEpisodes[showId].filter(ep => ep.key !== key);
  }
  if (appState.editedEpisodeTitles) {
    delete appState.editedEpisodeTitles[`${showId}:${key}`];
  }
  saveState();
  closeModal('episodeModal');
  renderMediaTab();
  showToast('追加した放送回を削除しました');
}

// --- ミーグリ追加・編集・削除 ---
function openMeguriModal(editId = null) {
  const editing = editId ? appState.meguriList.find(m => m.id === editId) : null;
  document.getElementById('mgEditId').value = editing ? editing.id : '';
  document.getElementById('mgModalTitle').textContent = editing ? '✎ ミーグリを編集' : '🤝 ミーグリを追加';
  document.getElementById('mgSubmitBtn').textContent = editing ? '変更を保存' : 'ミーグリを保存';
  populateMemberSelect('mgMember', false, editing ? editing.memberId : null);
  document.getElementById('mgEvent').value = editing ? editing.eventName : '';
  document.getElementById('mgDate').value = editing ? editing.date : getTodayIso();
  document.getElementById('mgSlot').value = editing ? editing.slot : '第2部';
  document.getElementById('mgCount').value = editing ? String(editing.count) : '2';
  document.getElementById('mgStatus').value = editing ? editing.status : '応募済';
  document.getElementById('mgMemo').value = editing ? (editing.memo || '') : '';
  document.getElementById('meguriModal').classList.add('open');
}

function submitMeguri(e) {
  e.preventDefault();
  const eventName = document.getElementById('mgEvent').value.trim();
  if (!eventName) return;
  const editId = document.getElementById('mgEditId').value;
  const payload = {
    eventName,
    date: document.getElementById('mgDate').value || getTodayIso(),
    memberId: document.getElementById('mgMember').value,
    slot: document.getElementById('mgSlot').value,
    count: Math.max(1, Number(document.getElementById('mgCount').value) || 1),
    status: document.getElementById('mgStatus').value,
    memo: document.getElementById('mgMemo').value.trim(),
    isSample: false
  };
  if (editId) {
    const idx = appState.meguriList.findIndex(m => m.id === editId);
    if (idx >= 0) appState.meguriList[idx] = { ...appState.meguriList[idx], ...payload };
    showToast('ミーグリを更新しました！');
  } else {
    appState.meguriList.unshift({ id: 'mg-' + Date.now(), ...payload });
    showToast('ミーグリを追加しました！');
  }
  saveState();
  closeModal('meguriModal');
  renderAll();
}

function updateMeguriStatus(id, val) {
  const mg = appState.meguriList.find(m => m.id === id);
  if (!mg) return;
  mg.status = val;
  saveState();
  showToast(`ミーグリ状態を「${val}」に更新しました`);
  renderOshikatsuTab();
}

function saveMeguriMemo(id, val) {
  const mg = appState.meguriList.find(m => m.id === id);
  if (!mg) return;
  mg.memo = val;
  saveState();
  showToast('ミーグリ会話レポを保存しました');
}

function deleteMeguri(id) {
  appState.meguriList = appState.meguriList.filter(m => m.id !== id);
  saveState();
  showToast('ミーグリを削除しました');
  renderAll();
}

// --- 生写真・グッズ追加・編集・削除 ---
function openGoodsModal(editId = null) {
  const editing = editId ? appState.goodsList.find(g => g.id === editId) : null;
  document.getElementById('gdEditId').value = editing ? editing.id : '';
  document.getElementById('gdModalTitle').textContent = editing ? '✎ 生写真・グッズを編集' : '📸 生写真・グッズを追加';
  document.getElementById('gdSubmitBtn').textContent = editing ? '変更を保存' : 'リストに追加';
  populateMemberSelect('gdMember', true, editing ? editing.memberId : 'all');
  document.getElementById('gdCat').value = editing ? editing.category : '生写真';
  document.getElementById('gdName').value = editing ? editing.name : '';
  document.getElementById('gdOwned').checked = editing ? Boolean(editing.owned) : false;
  document.getElementById('goodsModal').classList.add('open');
}

function submitGoods(e) {
  e.preventDefault();
  const name = document.getElementById('gdName').value.trim();
  if (!name) return;
  const editId = document.getElementById('gdEditId').value;
  const payload = {
    category: document.getElementById('gdCat').value,
    memberId: document.getElementById('gdMember').value,
    name,
    owned: document.getElementById('gdOwned').checked,
    isSample: false
  };
  if (editId) {
    const idx = appState.goodsList.findIndex(g => g.id === editId);
    if (idx >= 0) appState.goodsList[idx] = { ...appState.goodsList[idx], ...payload };
    showToast('アイテムを更新しました！');
  } else {
    appState.goodsList.unshift({ id: 'gd-' + Date.now(), ...payload });
    showToast('生写真・グッズを追加しました！');
  }
  saveState();
  closeModal('goodsModal');
  renderAll();
}

function toggleGoodsOwned(id) {
  const item = appState.goodsList.find(g => g.id === id);
  if (!item) return;
  item.owned = !item.owned;
  saveState();
  renderAll();
}

function deleteGoods(id) {
  appState.goodsList = appState.goodsList.filter(g => g.id !== id);
  saveState();
  showToast('アイテムを削除しました');
  renderAll();
}

function setGoodsFilter(f) {
  appState.goodsFilter = f;
  saveState();
  renderOshikatsuTab();
}

// --- 収支追加・編集・削除 ---
function openExpenseModal(editId = null) {
  const editing = editId ? appState.expenseList.find(x => x.id === editId) : null;
  document.getElementById('exEditId').value = editing ? editing.id : '';
  document.getElementById('exModalTitle').textContent = editing ? '✎ 支出記録を編集' : '💰 推し活の支出を記録';
  document.getElementById('exSubmitBtn').textContent = editing ? '変更を保存' : '支出を保存';
  document.getElementById('exDate').value = editing ? editing.date : getTodayIso();
  document.getElementById('exCat').value = editing ? editing.category : 'チケット';
  document.getElementById('exTitle').value = editing ? editing.title : '';
  document.getElementById('exAmount').value = editing ? String(editing.amount) : '';
  document.getElementById('expenseModal').classList.add('open');
}

function submitExpense(e) {
  e.preventDefault();
  const title = document.getElementById('exTitle').value.trim();
  const amount = Number(document.getElementById('exAmount').value);
  if (!title || !amount) return;
  const editId = document.getElementById('exEditId').value;
  const payload = {
    date: document.getElementById('exDate').value || getTodayIso(),
    category: document.getElementById('exCat').value,
    title,
    amount,
    isSample: false
  };
  if (editId) {
    const idx = appState.expenseList.findIndex(x => x.id === editId);
    if (idx >= 0) appState.expenseList[idx] = { ...appState.expenseList[idx], ...payload };
    showToast('支出記録を更新しました！');
  } else {
    appState.expenseList.unshift({ id: 'ex-' + Date.now(), ...payload });
    showToast('支出を記録しました！');
  }
  saveState();
  closeModal('expenseModal');
  renderAll();
}

function deleteExpense(id) {
  appState.expenseList = appState.expenseList.filter(e => e.id !== id);
  saveState();
  showToast('支出記録を削除しました');
  renderAll();
}

function setExpenseCatFilter(c) {
  appState.expenseCatFilter = c;
  saveState();
  renderOshikatsuTab();
}

// --- メディアURL判定＆保存 ---
function detectPlatform(url) {
  const u = String(url || '').toLowerCase();
  if (u.includes('music.youtube.com')) return 'ytmusic';
  if (u.includes('nogidoga.com')) return 'nogidoga';
  if (u.includes('bilibili.com') || u.includes('b23.tv')) return 'bilibili';
  if (u.includes('vk.com') || u.includes('vkvideo.ru')) return 'vk';
  return 'youtube';
}

function extractYoutubeId(url) {
  const m = String(url || '').match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

function submitMedia(e) {
  e.preventDefault();
  const title = document.getElementById('mdTitle').value.trim();
  const url = document.getElementById('mdUrl').value.trim();
  if (!title || !url) return;
  const editId = document.getElementById('mdEditId').value;
  const platform = detectPlatform(url);
  const ytId = (platform === 'youtube' || platform === 'ytmusic') ? extractYoutubeId(url) : null;
  const desc = document.getElementById('mdDesc').value.trim() || `${platformMeta(platform).label}から保存した推し活リンク`;
  const payload = {
    title,
    platform,
    category: document.getElementById('mdCat').value,
    youtubeId: ytId,
    url,
    duration: '保存リンク',
    date: getTodayIso().replace(/-/g, '.'),
    members: ['all'],
    desc,
    isCustom: true
  };
  if (editId) {
    const idx = appState.customMedia.findIndex(m => m.id === editId);
    if (idx >= 0) appState.customMedia[idx] = { ...appState.customMedia[idx], ...payload };
    showToast('保存リンクを更新しました！');
  } else {
    const id = 'custom-md-' + Date.now();
    appState.customMedia.unshift({ id, ...payload });
    appState.favMediaIds.unshift(id);
    showToast(`${platformMeta(platform).label}のリンクを保存しました！`);
  }
  saveState();
  closeModal('mediaModal');
  renderAll();
}

function openPlayer(mediaId) {
  const item = getAllMedia().find(m => m.id === mediaId);
  if (!item || !item.youtubeId) return;
  document.getElementById('playerTitle').textContent = item.title;
  document.getElementById('playerIframeWrap').innerHTML = `
    <iframe src="https://www.youtube.com/embed/${item.youtubeId}?autoplay=1&rel=0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowfullscreen></iframe>
  `;
  const ext = document.getElementById('playerExtLink');
  ext.href = item.url;
  ext.textContent = item.platform === 'ytmusic' ? 'YT Musicで開く ↗' : 'YouTubeアプリで開く ↗';
  document.getElementById('playerModal').classList.add('open');
}

// ===== PWA インストール処理 =====
function triggerPwaInstall() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice.then(() => {
      deferredInstallPrompt = null;
    });
  } else {
    document.getElementById('pwaModal').classList.add('open');
  }
}

function dismissPwaBanner() {
  appState.pwaBannerDismissed = true;
  saveState();
  renderHome();
}

// ===== Navigation & Filter Helpers =====
function openMediaSubTab(sub) {
  appState.mediaSubTab = sub;
  switchTab('media');
}

function setMediaSubTab(sub) {
  appState.mediaSubTab = sub;
  saveState();
  renderMediaTab();
}

function openOshikatsuSubTab(sub) {
  appState.oshikatsuSubTab = sub;
  switchTab('oshikatsu');
}

function setOshikatsuSubTab(sub) {
  appState.oshikatsuSubTab = sub;
  saveState();
  renderOshikatsuTab();
}

function jumpToMember(memberId) {
  appState.schedMemberId = memberId;
  appState.schedGen = 'all';
  appState.schedOnlyOshi = false;
  switchTab('schedule');
}

function jumpToVarietyCatalog(showId) {
  appState.activeVarietyId = showId;
  appState.varietyYearIdx = 0;
  appState.varietyMonth = 'all';
  appState.mediaSubTab = 'variety';
  switchTab('media');
}

function jumpToRadioCatalog(showId) {
  appState.activeRadioId = showId;
  appState.radioYearIdx = 0;
  appState.radioMonth = 'all';
  appState.mediaSubTab = 'radio';
  switchTab('media');
}

function searchMemberInMedia(memberName) {
  appState.mediaSubTab = 'all';
  appState.mediaQuery = memberName;
  appState.mediaPlatform = 'all';
  appState.mediaCategory = 'all';
  appState.mediaOnlyFav = false;
  appState.mediaOnlyOshi = false;
  switchTab('media');
}

function setSchedGen(gen) { appState.schedGen = gen; appState.schedMemberId = 'all'; saveState(); renderScheduleTab(); }
function toggleSchedOshi() { appState.schedOnlyOshi = !appState.schedOnlyOshi; appState.schedMemberId = 'all'; saveState(); renderScheduleTab(); }
function toggleSchedHidePast() { appState.schedHidePast = !appState.schedHidePast; saveState(); renderScheduleTab(); }
function setSchedMember(id) { appState.schedMemberId = id; saveState(); renderScheduleTab(); }
function setSchedCat(cat) { appState.schedCat = cat; saveState(); renderScheduleTab(); }

function toggleScheduleDone(id) {
  const idx = appState.doneScheduleIds.indexOf(id);
  if (idx >= 0) appState.doneScheduleIds.splice(idx, 1);
  else appState.doneScheduleIds.push(id);
  saveState();
  renderAll();
}

function updateTicketStatus(id, val) { appState.ticketStatuses[id] = val; saveState(); showToast(`応募状況を「${val}」に更新しました`); }

function toggleTicketReminder(id) {
  const idx = appState.ticketReminders.indexOf(id);
  if (idx >= 0) { appState.ticketReminders.splice(idx, 1); showToast('注目から外しました'); }
  else { appState.ticketReminders.push(id); showToast('注目に追加しました'); }
  saveState();
  renderTicketsTab();
}

function saveTicketMemo(id, val) { appState.ticketMemos[id] = val; saveState(); showToast('メモを保存しました'); }

function setMediaPlatform(p) { appState.mediaPlatform = p; saveState(); renderMediaTab(); }
function setMediaCategory(c) { appState.mediaCategory = c; saveState(); renderMediaTab(); }
function toggleMediaFavFilter() { appState.mediaOnlyFav = !appState.mediaOnlyFav; saveState(); renderMediaTab(); }
function toggleMediaOshiFilter() { appState.mediaOnlyOshi = !appState.mediaOnlyOshi; saveState(); renderMediaTab(); }

function setMediaQuery(val) {
  appState.mediaQuery = val;
  saveState();
  renderMediaTab();
  const inp = document.getElementById('mediaSearchInput');
  if (inp) { inp.focus(); inp.setSelectionRange(val.length, val.length); }
}

function toggleFavMedia(id) {
  const idx = appState.favMediaIds.indexOf(id);
  if (idx >= 0) { appState.favMediaIds.splice(idx, 1); showToast('保存リストから外しました'); }
  else { appState.favMediaIds.unshift(id); showToast('お気に入りに保存しました！'); }
  saveState();
  renderAll();
}

// LIVE フィルター＆チェック
function setLiveCat(c) { appState.liveCat = c; saveState(); renderMediaTab(); }

function setLiveQuery(val) {
  appState.liveQuery = val;
  saveState();
  renderMediaTab();
  const inp = document.getElementById('liveSearchInput');
  if (inp) { inp.focus(); inp.setSelectionRange(val.length, val.length); }
}

function toggleLiveWatched(id) {
  const idx = appState.watchedLiveIds.indexOf(id);
  if (idx >= 0) { appState.watchedLiveIds.splice(idx, 1); showToast('視聴済を解除しました'); }
  else { appState.watchedLiveIds.push(id); showToast('LIVEを視聴済にしました！'); }
  saveState();
  renderMediaTab();
}

// バラエティ＆ラジオ 放送日（月日）アクション
function selectCatalogShow(mode, id) {
  if (mode === 'radio') {
    appState.activeRadioId = id;
    appState.radioYearIdx = 0;
    appState.radioMonth = 'all';
  } else {
    appState.activeVarietyId = id;
    appState.varietyYearIdx = 0;
    appState.varietyMonth = 'all';
    appState.varietyQuery = '';
  }
  saveState();
  renderMediaTab();
}

function setVarietyQuery(val) {
  appState.varietyQuery = val;
  saveState();
  renderMediaTab();
  const inp = document.getElementById('varietySearchInput');
  if (inp) { inp.focus(); inp.setSelectionRange(val.length, val.length); }
}

function setCatalogYear(mode, idx) {
  if (mode === 'radio') { appState.radioYearIdx = idx; appState.radioMonth = 'all'; }
  else { appState.varietyYearIdx = idx; appState.varietyMonth = 'all'; }
  saveState();
  renderMediaTab();
}

function setCatalogMonth(mode, month) {
  if (mode === 'radio') appState.radioMonth = month;
  else appState.varietyMonth = month;
  saveState();
  renderMediaTab();
}

function jumpToBroadcastDate(mode, showId) {
  const inp = document.getElementById('epJumpInput');
  const iso = String(inp?.value || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    showToast('放送日を選択してください');
    return;
  }
  openEpisodeModal(mode, showId, iso);
}

function toggleEpisodeWatched(mode, showId, isoDate) {
  const key = `${showId}:${isoDate}`;
  const idx = appState.watchedEpisodes.indexOf(key);
  if (idx >= 0) appState.watchedEpisodes.splice(idx, 1);
  else appState.watchedEpisodes.push(key);
  saveState();
  openEpisodeModal(mode, showId, isoDate);
  renderMediaTab();
}

function saveEpisodeMemo(key, val) {
  appState.epMemos[key] = val;
  saveState();
  showToast('放送日メモを保存しました');
}

function addNextBroadcastDate(mode, showId) {
  const catalog = mode === 'radio' ? RADIO_CATALOG : VARIETY_CATALOG;
  const show = catalog.find(s => s.id === showId);
  if (!show) return;
  const nextIso = addDaysIso(getShowEndDate(show), 7);
  if (!appState.endDates) appState.endDates = {};
  appState.endDates[show.id] = nextIso;
  if (mode === 'radio') { appState.radioYearIdx = 0; appState.radioMonth = 'all'; }
  else { appState.varietyYearIdx = 0; appState.varietyMonth = 'all'; }
  saveState();
  renderMediaTab();
  showToast(`検索候補に ${formatYmdJa(nextIso)} を追加しました`);
}

function renderAll() {
  renderHeader();
  if (appState.activeTab === 'home') renderHome();
  if (appState.activeTab === 'schedule') renderScheduleTab();
  if (appState.activeTab === 'tickets') renderTicketsTab();
  if (appState.activeTab === 'media') renderMediaTab();
  if (appState.activeTab === 'oshikatsu') renderOshikatsuTab();
  if (appState.activeTab === 'pilgrimage' && typeof renderPilgrimageTab === 'function') renderPilgrimageTab();
}

setInterval(() => {
  document.querySelectorAll('[data-countdown]').forEach(el => {
    const iso = el.getAttribute('data-countdown');
    const label = el.getAttribute('data-countdown-label') || '';
    el.textContent = `${label ? label + ' ' : ''}${formatCountdown(iso, label)}`;
  });
}, 60000);

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

document.addEventListener('DOMContentLoaded', () => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  // 全Bilibili / YouTube Music / VKリンクをAndroid/iOSで直接アプリ起動（未インストール時・PCはWebフォールバック）
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target && typeof e.target.closest === 'function' ? e.target.closest('a[href]') : null;
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href || !/^https?:\/\//i.test(href)) return;
    if (parseAppDeepLink(href)) {
      openAppDeepLink(href, e);
    }
  });
  switchTab(appState.activeTab || 'home');
});
