/* Clima — app de clima com visual vítreo */
(() => {
  'use strict';

  const WEATHER_API = 'https://api.open-meteo.com/v1/forecast';
  const GEO_API = 'https://geocoding-api.open-meteo.com/v1/search';
  const REVERSE_API = 'https://api.bigdatacloud.net/data/reverse-geocode-client';
  const STORE_KEY = 'clima:place:v1';
  const FAV_KEY = 'clima:favorites:v1';
  const FAV_LIMIT = 12;
  const CACHE_KEY = 'clima:weather:v1';
  const CACHE_LIMIT = 40;

  const DEFAULT_PLACE = {
    name: 'São Paulo',
    admin1: 'São Paulo',
    country: 'Brasil',
    countryCode: 'BR',
    latitude: -23.5505,
    longitude: -46.6333,
  };

  /* Códigos WMO: descrição e família de ícone */
  const WMO = {
    0: ['Céu limpo', 'clear'],
    1: ['Predomínio de sol', 'mostly-clear'],
    2: ['Parcialmente nublado', 'partly'],
    3: ['Nublado', 'cloud'],
    45: ['Neblina', 'fog'],
    48: ['Neblina com gelo', 'fog'],
    51: ['Garoa leve', 'drizzle'],
    53: ['Garoa', 'drizzle'],
    55: ['Garoa forte', 'drizzle'],
    56: ['Garoa congelante', 'sleet'],
    57: ['Garoa congelante', 'sleet'],
    61: ['Chuva leve', 'rain'],
    63: ['Chuva', 'rain'],
    65: ['Chuva forte', 'rain'],
    66: ['Chuva congelante', 'sleet'],
    67: ['Chuva congelante', 'sleet'],
    71: ['Neve leve', 'snow'],
    73: ['Neve', 'snow'],
    75: ['Neve forte', 'snow'],
    77: ['Grãos de neve', 'snow'],
    80: ['Pancadas de chuva', 'rain'],
    81: ['Pancadas de chuva', 'rain'],
    82: ['Pancadas fortes', 'rain'],
    85: ['Pancadas de neve', 'snow'],
    86: ['Pancadas de neve', 'snow'],
    95: ['Tempestade', 'thunder'],
    96: ['Tempestade com granizo', 'thunder'],
    99: ['Tempestade com granizo', 'thunder'],
  };

  const ICONS = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3.2v2.1M12 18.7v2.1M3.2 12h2.1M18.7 12h2.1M5.9 5.9l1.5 1.5M16.6 16.6l1.5 1.5M18.1 5.9l-1.5 1.5M7.4 16.6l-1.5 1.5"/>',
    moon: '<path d="M20 14.3A8.2 8.2 0 0 1 9.7 4a8.2 8.2 0 1 0 10.3 10.3Z"/>',
    cloud: '<path d="M7.1 17.2h9.2a3.4 3.4 0 0 0 .3-6.8 4.8 4.8 0 0 0-9-1.2 3.8 3.8 0 0 0-.5 8Z"/>',
    'cloud-sun': '<circle cx="7.4" cy="7" r="2.1"/><path d="M7.4 2.9v1.1M2.9 7h1.1M4 3.6l.8.8M10.8 3.6l-.8.8"/><path d="M9.7 18.6h7.6a2.9 2.9 0 0 0 .3-5.8 4.1 4.1 0 0 0-7.7-1 3.2 3.2 0 0 0-.2 6.8Z"/>',
    'cloud-moon': '<path d="M10.6 9.1A5 5 0 0 1 4.9 3.8a5 5 0 1 0 5.7 5.3Z"/><path d="M10.2 18.9h7.1a2.9 2.9 0 0 0 .3-5.8 4.1 4.1 0 0 0-7.7-1 3.2 3.2 0 0 0 .3 6.8Z"/>',
    rain: '<path d="M7.1 16h9.2a3.4 3.4 0 0 0 .3-6.8 4.8 4.8 0 0 0-9-1.2A3.8 3.8 0 0 0 7.1 16Z"/><path d="M9 18.8v2.2M12.5 18.8v2.2M16 18.8v2.2"/>',
    drizzle: '<path d="M7.1 16h9.2a3.4 3.4 0 0 0 .3-6.8 4.8 4.8 0 0 0-9-1.2A3.8 3.8 0 0 0 7.1 16Z"/><path d="M9.2 18.8v1.6M13 19.4v1.6M16.6 18.6v1.6"/>',
    snow: '<path d="M7.1 16h9.2a3.4 3.4 0 0 0 .3-6.8 4.8 4.8 0 0 0-9-1.2A3.8 3.8 0 0 0 7.1 16Z"/><path d="M9.4 20v1.6M8.6 20.8h1.6M8.8 20.2l1.2 1.2M10 20.2l-1.2 1.2M15 19.6v1.6M14.2 20.4h1.6M14.4 19.8l1.2 1.2M15.6 19.8l-1.2 1.2"/>',
    sleet: '<path d="M7.1 16h9.2a3.4 3.4 0 0 0 .3-6.8 4.8 4.8 0 0 0-9-1.2A3.8 3.8 0 0 0 7.1 16Z"/><path d="M9.2 19l-1 2.2M13.2 19l-1 2.2M16.8 19l-1 2.2"/>',
    fog: '<path d="M4 9.4h9.4M7.4 9.4h9.2M5 14h11M8.6 18.6h9.6"/>',
    thunder: '<path d="M7.1 16h9.2a3.4 3.4 0 0 0 .3-6.8 4.8 4.8 0 0 0-9-1.2A3.8 3.8 0 0 0 7.1 16Z"/><path d="M12.7 17.6 10 21h2.2l-.7 2.2"/>',
  };

  const COMPASS = ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO'];

  const DROP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.4c3.1 3.5 5.2 6 5.2 8.5a5.2 5.2 0 1 1-10.4 0c0-2.5 2.1-5 5.2-8.5Z"/></svg>';

  const BAD_IMAGE = /munic[ií]p|mesorregi|microrregi|locator|coat[ _-]?of[ _-]?arms|seal|logo|diagram|relief|satellite|location[ _-]?map|localiza(?:ç|c)[aã]o[ _-]?map|administrative[ _-]?map|districts?[ _-]?map|regions?[ _-]?map|provinces?[ _-]?map|states?[ _-]?map|(^|[ _\s(])map([ _\s.)]|$)|map_of_|_map_|mapa|flag[ _-]of|flags[ _-]of|_flag_|banner|signature|escudo|brasão|bandeira|ref_|boundary/i;
  const BAD_IMAGE_SOURCE = /\.svg(\?|$|\.)/i;

  const SKY = {
    clear: {
      day: ['#2f6fc2', '#6f9fd8', '#e9c39a', 'rgba(255, 208, 140, 0.45)'],
      night: ['#0a1230', '#182449', '#2a2a4c', 'rgba(255, 190, 120, 0.16)'],
    },
    partly: {
      day: ['#2a5a99', '#5f88b3', '#d9b596', 'rgba(255, 200, 150, 0.35)'],
      night: ['#101a35', '#1d2a4d', '#2f3355', 'rgba(255, 190, 130, 0.14)'],
    },
    cloud: {
      day: ['#39485a', '#5b6b7e', '#9a938c', 'rgba(230, 205, 170, 0.28)'],
      night: ['#121722', '#232c3b', '#3a404e', 'rgba(210, 200, 190, 0.1)'],
    },
    fog: {
      day: ['#58636e', '#7b8792', '#b9bfc4', 'rgba(240, 240, 240, 0.25)'],
      night: ['#14181f', '#2a3038', '#454b54', 'rgba(220, 225, 230, 0.1)'],
    },
    drizzle: {
      day: ['#274a52', '#466b71', '#7a8f8c', 'rgba(200, 220, 210, 0.22)'],
      night: ['#0e1d24', '#1f343c', '#36494e', 'rgba(200, 220, 210, 0.1)'],
    },
    rain: {
      day: ['#1f3a44', '#365761', '#5e7679', 'rgba(180, 205, 210, 0.22)'],
      night: ['#0b1a22', '#1a2f38', '#2c4248', 'rgba(180, 205, 215, 0.1)'],
    },
    storm: {
      day: ['#1b1a30', '#2e2444', '#4a3557', 'rgba(190, 150, 255, 0.2)'],
      night: ['#0a0a18', '#181328', '#2b2138', 'rgba(170, 140, 240, 0.14)'],
    },
    snow: {
      day: ['#5b7fa3', '#8fa8c0', '#dfe6ec', 'rgba(255, 255, 255, 0.4)'],
      night: ['#1b2a3d', '#33465a', '#55677a', 'rgba(220, 235, 255, 0.14)'],
    },
  };

  const refs = {
    app: document.getElementById('app'),
    form: document.getElementById('searchForm'),
    input: document.getElementById('searchInput'),
    suggestions: document.getElementById('suggestions'),
    geo: document.getElementById('geoBtn'),
    favBtn: document.getElementById('favBtn'),
    favorites: document.getElementById('favorites'),
    install: document.getElementById('installBtn'),
    city: document.getElementById('city'),
    subtitle: document.getElementById('subtitle'),
    flag: document.getElementById('flag'),
    temp: document.getElementById('temp'),
    desc: document.getElementById('desc'),
    feels: document.getElementById('feels'),
    max: document.getElementById('max'),
    min: document.getElementById('min'),
    humidity: document.getElementById('humidity'),
    humidityNote: document.getElementById('humidityNote'),
    wind: document.getElementById('wind'),
    windDir: document.getElementById('windDir'),
    nowIcon: document.getElementById('nowIcon'),
    hourly: document.getElementById('hourlyScroll'),
    forecast: document.getElementById('forecast'),
    forecastToggle: document.getElementById('forecastToggle'),
    forecastHint: document.getElementById('forecastHint'),
    days: document.getElementById('days'),
    updated: document.getElementById('updated'),
    stale: document.getElementById('staleNote'),
    savedBtn: document.getElementById('savedBtn'),
    savedCount: document.getElementById('savedCount'),
    savedSheet: document.getElementById('savedSheet'),
    savedCard: document.getElementById('savedCard'),
    savedClose: document.getElementById('savedClose'),
    savedBackdrop: document.getElementById('savedBackdrop'),
    savedList: document.getElementById('savedList'),
    savedEmpty: document.getElementById('savedEmpty'),
    savedSub: document.getElementById('savedSub'),
    toast: document.getElementById('toast'),
    autoNote: document.getElementById('autoNote'),
    pull: document.getElementById('pull'),
    pullIcon: document.getElementById('pullIcon'),
    bgLayers: Array.from(document.querySelectorAll('.bg-layer')),
    bgBase: document.querySelector('.bg-base'),
    bgTint: document.querySelector('.bg-tint'),
  };

  let places = [];
  let activeIndex = -1;
  let searchAbort = null;
  let typingTimer = 0;
  let loadToken = 0;
  let backdropToken = 0;
  let activeLayer = 0;
  let abortWeather = null;
  let timeZone = null;
  let currentPlace = null;
  let installPrompt = null;
  let toastTimer = 0;
  let autoNoteTimer = 0;
  let favorites = readFavorites();
  let lastUpdateAt = 0;
  let lastRefreshAttemptAt = 0;
  let refreshing = false;
  let updatedLabel = '—';
  const pullState = {
    startX: 0,
    startY: 0,
    tracking: false,
    active: false,
    ready: false,
  };
  let sheetReturnFocus = null;

  /* ---------- utilidades ---------- */

  const round = (value) => {
    const number = Number(value);
    return Number.isFinite(number) ? Math.round(number) : null;
  };

  const tempLabel = (value) => {
    const number = round(value);
    return number === null ? '—' : `${number}°`;
  };

  function markStale(cached, options = {}) {
    if (!refs.stale || !cached || !cached.weather) return;
    hideAutoNote();
    const stamp = String((cached.weather.current && cached.weather.current.time) || '').slice(11, 16);
    if (!stamp) return;
    const prefix = options.offline === false ? 'dados antigos' : 'sem internet';
    refs.stale.textContent = `${prefix} · dados de ${stamp}`;
    refs.stale.hidden = false;
  }

  function clearStale() {
    if (!refs.stale) return;
    refs.stale.hidden = true;
    refs.stale.textContent = '';
  }

  function setRefreshing(active) {
    refs.updated.classList.toggle('is-refreshing', active);
    if (active) {
      refs.updated.textContent = 'Atualizando…';
    } else {
      refs.updated.textContent = updatedLabel;
    }
  }

  function haptic(milliseconds) {
    if (typeof navigator.vibrate !== 'function') return;
    try {
      navigator.vibrate(milliseconds);
    } catch (error) {
      /* aparelho sem vibração */
    }
  }

  function showAutoNote() {
    if (!refs.autoNote) return;
    window.clearTimeout(autoNoteTimer);
    refs.autoNote.classList.add('is-visible');
    autoNoteTimer = window.setTimeout(() => refs.autoNote.classList.remove('is-visible'), 4000);
  }

  function hideAutoNote() {
    if (!refs.autoNote) return;
    window.clearTimeout(autoNoteTimer);
    refs.autoNote.classList.remove('is-visible');
  }

  function toast(message) {
    refs.toast.textContent = message;
    refs.toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => refs.toast.classList.remove('is-visible'), 4200);
  }

  function icon(kind) {
    const body = ICONS[kind] || ICONS.cloud;
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  function resolveKind(kind, isDay) {
    if (kind === 'clear' || kind === 'mostly-clear') return isDay ? 'sun' : 'moon';
    if (kind === 'partly') return isDay ? 'cloud-sun' : 'cloud-moon';
    return kind;
  }

  function compass(degrees) {
    const value = Number(degrees);
    if (!Number.isFinite(value)) return '—';
    const index = Math.round((((value % 360) + 360) % 360) / 45) % 8;
    return `${COMPASS[index]} ${Math.round(value)}°`;
  }

  function localTime() {
    if (!timeZone) return '';
    try {
      return new Intl.DateTimeFormat('pt-BR', {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date());
    } catch (error) {
      return '';
    }
  }

  function placeSubtitle(place) {
    const state = (place.admin1 || '').trim();
    const parts = [];
    if (state) parts.push(state);
    if (place.country) parts.push(place.country);
    const label = parts.join(', ');
    const clock = localTime();
    return [label, clock].filter(Boolean).join(' · ') || 'Clima local';
  }

  function weekdayShort(isoDate) {
    try {
      const date = new Date(`${isoDate}T12:00:00Z`);
      const label = new Intl.DateTimeFormat('pt-BR', {
        weekday: 'short',
        timeZone: 'UTC',
      }).format(date).replace('.', '');
      return label.charAt(0).toUpperCase() + label.slice(1);
    } catch (error) {
      return '—';
    }
  }

  function hourLabel(time) {
    const hour = Number(time.slice(11, 13));
    return Number.isFinite(hour) ? `${hour}h` : '—';
  }

  function flagUrl(countryCode, width = 40) {
    const code = String(countryCode || '').trim().toLowerCase();
    if (!/^[a-z]{2}$/.test(code)) return null;
    return `https://flagcdn.com/w${width}/${code}.png`;
  }

  function createFlagImg(countryCode, { className = '', width = 20, height = 14 } = {}) {
    const src = flagUrl(countryCode, width > 40 ? 80 : 40);
    if (!src) return null;
    const flag = document.createElement('img');
    if (className) flag.className = className;
    flag.src = src;
    flag.alt = '';
    flag.width = width;
    flag.height = height;
    flag.loading = 'lazy';
    flag.addEventListener('error', () => flag.remove());
    return flag;
  }

  function rainBadge(chanceValue, className) {
    const chance = round(chanceValue);
    const show = chance !== null && chance >= 30;
    return {
      chance,
      show,
      html: show
        ? `<span class="${className}">${DROP}${chance}%</span>`
        : `<span class="${className}" aria-hidden="true"></span>`,
    };
  }

  function normalizePlace(place) {
    return {
      name: String(place.name || '').trim(),
      admin1: String(place.admin1 || '').trim(),
      country: String(place.country || '').trim(),
      countryCode: String(place.countryCode || '').trim(),
      latitude: Number(place.latitude),
      longitude: Number(place.longitude),
    };
  }

  function savePlace(place) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(normalizePlace(place)));
    } catch (error) {
      /* modo privado pode bloquear o armazenamento */
    }
  }

  function readSavedPlace() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.name !== 'string' || !parsed.name) return null;
      if (!Number.isFinite(Number(parsed.latitude)) || !Number.isFinite(Number(parsed.longitude))) return null;
      return normalizePlace(parsed);
    } catch (error) {
      return null;
    }
  }

  function placeKey(place) {
    return `${Number(place.latitude).toFixed(2)},${Number(place.longitude).toFixed(2)}`;
  }

  function legacyCacheName(place) {
    return String(place.name || '').trim().toLowerCase();
  }

  function readWeatherCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      const data = raw ? JSON.parse(raw) : null;
      if (!data || typeof data.places !== 'object' || !data.places) return { places: {} };
      return data;
    } catch (error) {
      return { places: {} };
    }
  }

  function persistWeatherCache(data) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(data));
    } catch (error) {
      /* armazenamento cheio ou bloqueado: segue sem cache */
    }
  }

  function cacheStamp(entry) {
    return Number(entry && (entry.lastUsed || entry.savedAt)) || 0;
  }

  function saveWeatherCache(place, weather) {
    if (!place || !weather) return { removed: [], full: false, protectedFull: false };
    const data = readWeatherCache();
    const key = placeKey(place);
    const legacyKey = legacyCacheName(place);
    if (legacyKey !== key && data.places[legacyKey] && data.places[legacyKey].place
      && placeKey(data.places[legacyKey].place) === key) {
      delete data.places[legacyKey];
    }
    const wasCached = Boolean(data.places[key]);
    const now = Date.now();

    data.places[key] = {
      place: normalizePlace(place),
      weather,
      savedAt: now,
      lastUsed: now,
    };

    const entries = Object.entries(data.places);
    const excess = entries.length - CACHE_LIMIT;
    const removed = [];
    const dropped = new Set();

    if (excess > 0) {
      // favoritas nunca entram na lista de remoção
      const favoriteKeys = new Set(favorites.map((item) => placeKey(item)));
      const candidates = entries
        .filter((item) => item[0] !== key
          && !(item[1].place && favoriteKeys.has(placeKey(item[1].place))))
        .sort((a, b) => cacheStamp(a[1]) - cacheStamp(b[1]));

      candidates.slice(0, excess).forEach((item) => {
        dropped.add(item[0]);
        const name = item[1] && item[1].place && item[1].place.name;
        if (name) removed.push(name);
      });
    }

    if (dropped.size) {
      data.places = Object.fromEntries(entries.filter((item) => !dropped.has(item[0])));
    }
    persistWeatherCache(data);
    syncSavedCount();

    const total = Object.keys(data.places).length;
    return {
      removed,
      full: !wasCached && !removed.length && total >= CACHE_LIMIT,
      protectedFull: !removed.length && total > CACHE_LIMIT,
    };
  }

  function findCacheKey(data, place) {
    const coords = placeKey(place);
    if (data.places[coords]) return coords;
    for (const [entryKey, entry] of Object.entries(data.places)) {
      if (entry && entry.place && entry.weather && placeKey(entry.place) === coords) {
        return entryKey;
      }
    }
    return null;
  }

  function touchWeatherCache(place) {
    if (!place) return;
    const data = readWeatherCache();
    const key = findCacheKey(data, place);
    if (!key) return;
    data.places[key].lastUsed = Date.now();
    persistWeatherCache(data);
    syncSavedCount();
  }

  /* ---------- cidades salvas ---------- */

  function savedEntries() {
    const data = readWeatherCache();
    return Object.entries(data.places)
      .filter((item) => item[1] && item[1].place && item[1].weather)
      .map((item) => ({ key: item[0], entry: item[1] }))
      .sort((a, b) => cacheStamp(b.entry) - cacheStamp(a.entry));
  }

  function agoLabel(stamp) {
    const diff = Date.now() - Number(stamp || 0);
    if (!Number.isFinite(diff) || diff < 0) return '';
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'aberta agora';
    if (minutes < 60) return `aberta há ${minutes} min`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `aberta há ${hours} h`;
    const days = Math.floor(hours / 24);
    return `aberta há ${days} d`;
  }

  function syncSavedCount(explicitCount) {
    if (!refs.savedBtn || !refs.savedCount) return;
    const count = Number.isFinite(explicitCount) ? explicitCount : savedEntries().length;
    refs.savedCount.textContent = String(count);
    refs.savedBtn.setAttribute('aria-label', `Ver cidades salvas (${count})`);
  }

  function renderSavedList() {
    const entries = savedEntries();
    const count = entries.length;

    syncSavedCount(count);
    refs.savedSub.textContent = count
      ? `${count} de ${CACHE_LIMIT} cidades guardadas para abrir sem internet.`
      : 'Guardadas para abrir sem internet.';
    refs.savedEmpty.hidden = count > 0;
    refs.savedList.innerHTML = '';

    entries.forEach((item) => {
      const place = item.entry.place;
      const row = document.createElement('li');
      row.className = 'saved-item';

      const open = document.createElement('button');
      open.type = 'button';
      open.className = 'saved-open';
      open.setAttribute('aria-label', `Abrir ${place.name}`);
      open.title = [place.admin1, place.country].filter(Boolean).join(' · ') || place.name;

      const flag = createFlagImg(place.countryCode, { className: 'saved-flag', width: 20, height: 14 });
      if (flag) open.append(flag);

      const text = document.createElement('span');
      text.className = 'saved-text';
      const name = document.createElement('b');
      name.className = 'saved-name';
      name.textContent = place.name;
      const meta = document.createElement('span');
      meta.className = 'saved-meta';
      const ago = agoLabel(cacheStamp(item.entry));
      meta.textContent = [place.admin1, place.country].filter(Boolean).join(', ')
        + (ago ? ` · ${ago}` : '');
      text.append(name, meta);
      open.append(text);

      open.addEventListener('click', () => {
        closeSavedSheet({ restoreFocus: false });
        loadPlace(place);
      });

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'saved-remove';
      remove.setAttribute('aria-label', `Remover ${place.name} das cidades salvas`);
      remove.title = 'Remover dos salvos';
      remove.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>';
      remove.addEventListener('click', () => removeSavedWeather(item.key, place.name));

      row.append(open, remove);
      refs.savedList.append(row);
    });
  }

  function removeSavedWeather(key, name) {
    const data = readWeatherCache();
    if (!data.places[key]) return;
    delete data.places[key];
    persistWeatherCache(data);
    renderSavedList();
    toast(`Clima salvo de ${name} removido.`);
  }

  function openSavedSheet() {
    renderSavedList();
    sheetReturnFocus = document.activeElement;
    refs.savedSheet.hidden = false;
    document.body.classList.add('sheet-open');
    if (refs.savedClose) refs.savedClose.focus({ preventScroll: true });
  }

  function closeSavedSheet(options = {}) {
    if (refs.savedSheet.hidden) return;
    refs.savedSheet.hidden = true;
    document.body.classList.remove('sheet-open');
    if (options.restoreFocus !== false && sheetReturnFocus && typeof sheetReturnFocus.focus === 'function') {
      sheetReturnFocus.focus({ preventScroll: true });
    }
    sheetReturnFocus = null;
  }

  function readCachedWeather(place) {
    if (!place) return null;
    const data = readWeatherCache();
    const key = findCacheKey(data, place);
    if (!key) return null;
    const entry = data.places[key];
    return entry && entry.weather && entry.place ? entry : null;
  }

  function renderSavedWeather(cached, options = {}) {
    if (!cached || !cached.place || !cached.weather) return false;
    const savedPlace = cached.place;

    hideAutoNote();

    currentPlace = savedPlace;
    savePlace(savedPlace);
    touchWeatherCache(savedPlace);
    renderPlace(savedPlace, cached.weather);
    renderCurrent(cached.weather);
    renderHourly(cached.weather);
    renderForecast(cached.weather);
    ++backdropToken;
    showBackdrop('', backdropToken);
    markStale(cached, { offline: !navigator.onLine });

    const stamp = String((cached.weather.current && cached.weather.current.time) || '').slice(11, 16);
    updatedLabel = navigator.onLine
      ? `Salvo às ${stamp || '--:--'} (dados antigos)`
      : `Salvo às ${stamp || '--:--'} (sem internet)`;
    refs.updated.textContent = updatedLabel;

    if (!options.silent && !options.initial) {
      toast(navigator.onLine
        ? `Serviço indisponível: mostrando o clima salvo de ${savedPlace.name}.`
        : `Sem internet: mostrando o clima salvo de ${savedPlace.name}.`);
    }
    return true;
  }

  function readFavorites() {
    try {
      const raw = localStorage.getItem(FAV_KEY);
      const list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) return [];
      return list
        .filter((item) => item && typeof item.name === 'string'
          && Number.isFinite(Number(item.latitude))
          && Number.isFinite(Number(item.longitude)))
        .map((item) => normalizePlace(item))
        .slice(0, FAV_LIMIT);
    } catch (error) {
      return [];
    }
  }

  function persistFavorites() {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
    } catch (error) {
      toast('Não consegui salvar os favoritos neste navegador.');
    }
  }

  function syncFavoriteButton() {
    const saved = currentPlace
      ? favorites.some((place) => placeKey(place) === placeKey(currentPlace))
      : false;
    refs.favBtn.setAttribute('aria-pressed', String(saved));
    refs.favBtn.setAttribute('aria-label', saved ? 'Remover dos favoritos' : 'Salvar cidade nos favoritos');
    refs.favBtn.title = saved ? 'Remover dos favoritos' : 'Salvar nos favoritos';
  }

  function renderFavorites() {
    refs.favorites.innerHTML = '';

    if (!favorites.length) {
      refs.favorites.hidden = true;
      return;
    }

    refs.favorites.hidden = false;

    favorites.forEach((place) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'favorite';
      chip.setAttribute('aria-label', `Abrir ${place.name}`);
      chip.title = [place.admin1, place.country].filter(Boolean).join(' · ') || place.name;

      if (currentPlace && placeKey(currentPlace) === placeKey(place)) {
        chip.classList.add('is-current');
        chip.setAttribute('aria-current', 'true');
      }

      const flag = createFlagImg(place.countryCode, { width: 18, height: 12 });
      if (flag) chip.append(flag);

      const label = document.createElement('span');
      label.textContent = place.name;
      chip.append(label);
      chip.addEventListener('click', () => loadPlace(place));

      refs.favorites.append(chip);
    });
  }

  function toggleFavorite() {
    if (!currentPlace) return;

    const key = placeKey(currentPlace);
    const existing = favorites.findIndex((place) => placeKey(place) === key);

    if (existing >= 0) {
      favorites.splice(existing, 1);
      toast(`${currentPlace.name} saiu dos favoritos.`);
    } else {
      if (favorites.length >= FAV_LIMIT) {
        toast(`Você já tem ${FAV_LIMIT} cidades favoritas. Remova uma para adicionar outra.`);
        return;
      }
      favorites.push(normalizePlace(currentPlace));
      toast(`${currentPlace.name} salva nos favoritos.`);
    }

    persistFavorites();
    renderFavorites();
    syncFavoriteButton();
  }

  /* ---------- APIs ---------- */

  async function searchCities(query, signal) {
    const url = new URL(GEO_API);
    url.search = new URLSearchParams({
      name: query,
      count: '6',
      language: 'pt',
      format: 'json',
    }).toString();

    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error('geocode');
    const data = await response.json();

    const seen = new Set();

    return (data.results || [])
      .map((item) => ({
        id: item.id,
        name: item.name,
        admin1: item.admin1 || '',
        country: item.country || '',
        countryCode: item.country_code || '',
        latitude: item.latitude,
        longitude: item.longitude,
        population: Number.isFinite(Number(item.population)) ? Number(item.population) : 0,
      }))
      .filter((item) => {
        const key = `${item.name.toLowerCase()}|${item.admin1.toLowerCase()}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort((a, b) => b.population - a.population);
  }

  async function reverseGeocode(latitude, longitude) {
    const url = new URL(REVERSE_API);
    url.search = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      localityLanguage: 'pt',
    }).toString();

    const response = await fetch(url);
    if (!response.ok) throw new Error('reverse');
    const data = await response.json();

    const administrative = (data.localityInfo && data.localityInfo.administrative) || [];
    const cityLevel = administrative.find((entry) => entry.adminLevel === 8 && entry.name);
    const city = /metropolit/i.test(data.city || '') ? '' : data.city;

    return {
      name: data.locality || (cityLevel && cityLevel.name) || city || data.principalSubdivision || 'Minha localização',
      admin1: data.principalSubdivision || '',
      country: data.countryName || '',
      countryCode: data.countryCode || '',
      latitude,
      longitude,
    };
  }

  async function fetchWeather(place, signal) {
    const url = new URL(WEATHER_API);
    url.search = new URLSearchParams({
      latitude: String(place.latitude),
      longitude: String(place.longitude),
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_direction_10m',
      hourly: 'temperature_2m,weather_code,is_day,precipitation_probability',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
      timezone: 'auto',
      forecast_days: '6',
      wind_speed_unit: 'kmh',
    }).toString();

    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error('weather');
    return response.json();
  }

  function timeoutSignal(milliseconds) {
    try {
      return AbortSignal.timeout(milliseconds);
    } catch (error) {
      return undefined;
    }
  }

  async function fetchCityImage(place) {
    const queries = [place.name, `${place.name} ${place.admin1 || ''}`.trim()];
    const languages = ['pt', 'en'];

    for (const language of languages) {
      for (const query of queries) {
        if (!query) continue;
        try {
          const url = new URL(`https://${language}.wikipedia.org/w/api.php`);
          url.search = new URLSearchParams({
            action: 'query',
            format: 'json',
            formatversion: '2',
            origin: '*',
            generator: 'search',
            gsrsearch: query,
            gsrlimit: '1',
            gsrnamespace: '0',
            prop: 'pageimages',
            piprop: 'thumbnail|original',
            pithumbsize: '1600',
          }).toString();

          const response = await fetch(url, { signal: timeoutSignal(6000) });
          if (!response.ok) continue;
          const data = await response.json();
          const pages = data && data.query && data.query.pages;
          const page = Array.isArray(pages) ? pages[0] : Object.values(pages || {})[0];
          if (!page) continue;
          const source = (page.thumbnail && page.thumbnail.source) || (page.original && page.original.source);
          if (!source) continue;
          if (BAD_IMAGE.test(`${page.title || ''} ${page.pageimage || ''} ${source}`)) continue;
          if (BAD_IMAGE_SOURCE.test(source)) continue;
          if (page.thumbnail && Number.isFinite(page.thumbnail.width) && page.thumbnail.width < 800) continue;
          return source;
        } catch (error) {
          /* tenta a próxima combinação */
        }
      }
    }
    return null;
  }

  /* ---------- fundo ---------- */

  const SKY_FAMILY_MAP = {
    clear: 'clear',
    'mostly-clear': 'clear',
    partly: 'partly',
    cloud: 'cloud',
    fog: 'fog',
    drizzle: 'drizzle',
    sleet: 'rain',
    rain: 'rain',
    snow: 'snow',
    thunder: 'storm',
  };

  function skyGradient(weather) {
    const current = weather.current || {};
    const code = Number(current.weather_code);
    const isDay = current.is_day === 1;

    const info = WMO[code];
    const family = (info && SKY_FAMILY_MAP[info[1]]) || 'cloud';

    const palette = SKY[family] || SKY.cloud;
    const [top, mid, bottom, glow] = isDay ? palette.day : palette.night;

    return {
      top,
      css: `radial-gradient(120% 70% at 78% 0%, ${glow}, transparent 62%), linear-gradient(165deg, ${top} 0%, ${mid} 48%, ${bottom} 100%)`,
    };
  }

  function applySky(weather) {
    const sky = skyGradient(weather);
    refs.bgBase.style.backgroundImage = sky.css;
    refs.bgTint.style.backgroundImage = sky.css;

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', sky.top);
  }

  function safeImageUrl(source) {
    if (!source || typeof source !== 'string') return null;
    try {
      const parsed = new URL(source);
      if (parsed.protocol !== 'https:') return null;
      return parsed.href.replace(/["()\\]/g, encodeURIComponent);
    } catch (error) {
      return null;
    }
  }

  function showBackdrop(source, token = backdropToken) {
    const nextIndex = activeLayer === 0 ? 1 : 0;
    const nextLayer = refs.bgLayers[nextIndex];
    const currentLayer = refs.bgLayers[activeLayer];
    if (!nextLayer || !currentLayer) return;

    const swap = () => {
      if (token !== backdropToken) return;
      nextLayer.classList.add('is-visible');
      currentLayer.classList.remove('is-visible');
      activeLayer = nextIndex;
    };

    const safeSource = safeImageUrl(source);
    if (!safeSource) {
      document.body.classList.remove('has-photo');
      nextLayer.style.backgroundImage = 'none';
      window.setTimeout(swap, 40);
      return;
    }

    const probe = new Image();
    probe.decoding = 'async';
    probe.onload = () => {
      if (token !== backdropToken) return;
      nextLayer.style.backgroundImage = `url("${safeSource}")`;
      document.body.classList.add('has-photo');
      swap();
    };
    probe.onerror = () => {
      if (token !== backdropToken) return;
      document.body.classList.remove('has-photo');
      nextLayer.style.backgroundImage = 'none';
      swap();
    };
    probe.src = safeSource;
  }

  async function updateBackdrop(place) {
    const token = ++backdropToken;
    if (!navigator.onLine) {
      showBackdrop('', token);
      return;
    }
    const source = await fetchCityImage(place);
    if (token !== backdropToken) return;
    showBackdrop(source, token);
  }

  /* ---------- render ---------- */

  function renderPlace(place, weather) {
    timeZone = weather.timezone || null;
    refs.city.textContent = place.name;
    refs.subtitle.textContent = placeSubtitle(place);

    const src = flagUrl(place.countryCode, 80);
    if (src) {
      refs.flag.src = src;
      refs.flag.alt = `Bandeira: ${place.country || place.countryCode}`;
      refs.flag.hidden = false;
      refs.flag.onerror = () => {
        refs.flag.hidden = true;
      };
    } else {
      refs.flag.hidden = true;
      refs.flag.removeAttribute('src');
    }

    document.title = `${place.name} · Clima`;
    syncFavoriteButton();
    renderFavorites();
  }

  function renderCurrent(weather) {
    applySky(weather);

    const current = weather.current || {};
    const daily = weather.daily || {};
    const isDay = current.is_day === 1;
    document.body.classList.toggle('is-night', !isDay);

    const info = WMO[current.weather_code] || ['Tempo variável', 'cloud'];
    refs.temp.textContent = round(current.temperature_2m) ?? '—';
    refs.desc.textContent = info[0];
    refs.nowIcon.innerHTML = icon(resolveKind(info[1], isDay));
    refs.feels.textContent = `Sensação ${tempLabel(current.apparent_temperature)}`;
    refs.max.textContent = tempLabel((daily.temperature_2m_max || [])[0]);
    refs.min.textContent = tempLabel((daily.temperature_2m_min || [])[0]);

    const humidity = round(current.relative_humidity_2m);
    refs.humidity.textContent = humidity ?? '—';
    refs.humidityNote.textContent = humidity === null
      ? 'Umidade relativa'
      : humidity >= 75 ? 'Ar úmido' : humidity <= 35 ? 'Ar seco' : 'Umidade relativa';

    refs.wind.textContent = round(current.wind_speed_10m) ?? '—';
    refs.windDir.textContent = `Direção ${compass(current.wind_direction_10m)}`;
    updatedLabel = `Atualizado às ${localTime() || '--:--'} (horário local)`;
    refs.updated.textContent = updatedLabel;
  }

  function renderForecast(weather) {
    const daily = weather.daily || {};
    const times = daily.time || [];
    const maximums = daily.temperature_2m_max || [];
    const minimums = daily.temperature_2m_min || [];
    const codes = daily.weather_code || [];
    const chances = daily.precipitation_probability_max || [];

    if (times.length < 2) {
      refs.days.innerHTML = '';
      return;
    }

    const start = 1;
    const end = Math.min(times.length, start + 5);

    let weekMin = Infinity;
    let weekMax = -Infinity;
    for (let index = start; index < end; index += 1) {
      const low = Number(minimums[index]);
      const high = Number(maximums[index]);
      if (Number.isFinite(low)) weekMin = Math.min(weekMin, low);
      if (Number.isFinite(high)) weekMax = Math.max(weekMax, high);
    }
    if (!Number.isFinite(weekMin) || !Number.isFinite(weekMax)) {
      weekMin = 0;
      weekMax = 1;
    }
    const span = Math.max(1, weekMax - weekMin);
    const position = (value, fallback) => {
      const numeric = Number(value);
      if (!Number.isFinite(numeric)) return fallback;
      return Math.min(100, Math.max(0, ((numeric - weekMin) / span) * 100));
    };

    const rows = [];
    for (let index = start; index < end; index += 1) {
      const info = WMO[codes[index]] || ['Tempo variável', 'cloud'];
      const startPos = position(minimums[index], 0);
      const endPos = Math.max(startPos, position(maximums[index], 100));
      const left = startPos;
      const right = 100 - endPos;
      const rain = rainBadge(chances[index], 'day-rain').html;
      rows.push(
        `<li class="day">` +
          `<span class="day-when"><span class="day-name">${weekdayShort(times[index])}</span>${rain}</span>` +
          `<span class="day-icon" aria-hidden="true">${icon(resolveKind(info[1], true))}</span>` +
          `<span class="day-min">${tempLabel(minimums[index])}</span>` +
          `<span class="day-track" role="presentation"><span class="day-range" style="left:${left.toFixed(1)}%;right:${right.toFixed(1)}%"></span></span>` +
          `<span class="day-max">${tempLabel(maximums[index])}</span>` +
        `</li>`
      );
    }

    refs.days.innerHTML = rows.join('');
  }

  function renderHourly(weather) {
    const current = weather.current || {};
    const hourly = weather.hourly || {};
    const times = hourly.time || [];
    const temperatures = hourly.temperature_2m || [];
    const codes = hourly.weather_code || [];
    const daylight = hourly.is_day || [];
    const chances = hourly.precipitation_probability || [];

    if (!times.length) {
      refs.hourly.innerHTML = '';
      return;
    }

    const currentHour = `${((weather.current && weather.current.time) || times[0]).slice(0, 13)}:00`;
    let start = times.indexOf(currentHour);
    if (start < 0) start = 0;
    const end = Math.min(times.length, start + 24);

    const cells = [];
    for (let index = start; index < end; index += 1) {
      const isNow = index === start;
      const code = isNow ? current.weather_code : codes[index];
      const isDay = isNow ? current.is_day === 1 : daylight[index] === 1;
      const info = WMO[code] || ['Tempo variável', 'cloud'];
      const label = isNow ? 'Agora' : hourLabel(times[index]);
      const description = info[0];
      const temperature = tempLabel(isNow ? current.temperature_2m : temperatures[index]);

      const rainInfo = rainBadge(chances[index], 'hour-rain');
      const rainLabel = rainInfo.show ? `, ${rainInfo.chance}% de chuva` : '';
      const rain = rainInfo.html;

      cells.push(
        `<div class="hour" role="listitem" aria-label="${label}, ${description}, ${temperature}${rainLabel}">` +
          `<span class="hour-time">${label}</span>` +
          `<span class="hour-icon" aria-hidden="true">${icon(resolveKind(info[1], isDay))}</span>` +
          `<span class="hour-temp">${temperature}</span>` +
          rain +
        `</div>`
      );
    }

    refs.hourly.innerHTML = cells.join('');
  }

  /* ---------- carregamento ---------- */

  async function loadPlace(place, options = {}) {
    const silent = options.silent === true;
    const token = ++loadToken;
    hideAutoNote();

    if (!navigator.onLine) {
      if (abortWeather) abortWeather.abort();
      const cached = readCachedWeather(place);
      if (cached) {
        if (silent && !options.manual) markStale(cached);
        else renderSavedWeather(cached, options);
        return;
      }
      if (!silent) {
        toast(options.initial
          ? 'Sem internet e sem dados salvos. Abra uma cidade quando tiver conexão.'
          : 'Sem internet e sem dados salvos desta cidade.');
      }
      return;
    }

    if (silent) setRefreshing(true);
    else refs.app.classList.add('is-loading');

    if (abortWeather) abortWeather.abort();
    const controller = new AbortController();
    abortWeather = controller;

    try {
      const weather = await fetchWeather(place, controller.signal);
      if (token !== loadToken) return;

      currentPlace = place;
      clearStale();
      savePlace(place);
      renderPlace(place, weather);
      renderCurrent(weather);
      renderHourly(weather);
      renderForecast(weather);
      const saved = saveWeatherCache(place, weather);
      updateBackdrop(place);
      lastUpdateAt = Date.now();
      if (options.notify) showAutoNote();

      if (saved.removed.length) {
        toast(`Espaço cheio: removi ${saved.removed.join(', ')} para guardar ${place.name}. As favoritas ficam sempre.`);
      } else if (saved.protectedFull) {
        toast(`Espaço cheio, mas não removi nenhuma favorita. Guardei ${place.name} além do limite.`);
      } else if (saved.full) {
        toast(`Limite de ${CACHE_LIMIT} cidades salvas atingido. A próxima cidade nova remove a que você não abre há mais tempo; as favoritas ficam.`);
      } else if (options.manual) {
        toast('Clima atualizado agora.');
      }
    } catch (error) {
      if (error && error.name !== 'AbortError' && token === loadToken) {
        const cached = readCachedWeather(place);
        if (cached && silent && !options.manual) {
          markStale(cached, { offline: !navigator.onLine });
        } else {
          const cachedOptions = options.manual ? { silent: false, initial: false } : options;
          const restored = renderSavedWeather(cached, cachedOptions);
          if (!restored && (!silent || options.manual)) {
            toast(options.initial
              ? 'Sem internet e sem dados salvos. Abra uma cidade quando tiver conexão.'
              : options.manual
                ? 'Não consegui atualizar agora. Tente de novo em instantes.'
                : 'Sem internet e sem dados salvos desta cidade.');
          }
        }
      }
    } finally {
      if (token === loadToken) {
        refs.app.classList.remove('is-loading');
        setRefreshing(false);
      }
    }
  }

  const AUTO_REFRESH_MS = 10 * 60 * 1000;
  const RETRY_COOLDOWN_MS = 2 * 60 * 1000;

  function refreshWeather(manual = false, options = {}) {
    if (!currentPlace || refreshing) return Promise.resolve();
    refreshing = true;
    lastRefreshAttemptAt = Date.now();
    return loadPlace(currentPlace, { silent: true, manual, notify: options.notify === true }).finally(() => {
      refreshing = false;
    });
  }

  function refreshIfStale() {
    if (document.hidden) return;
    if (!currentPlace || refreshing) return;
    if (refs.app.classList.contains('is-loading')) return;
    const now = Date.now();
    if (now - lastUpdateAt < AUTO_REFRESH_MS) return;
    if (now - lastRefreshAttemptAt < RETRY_COOLDOWN_MS) return;
    refreshWeather(false, { notify: true });
  }

  const RESUME_REFRESH_MS = 5 * 60 * 1000;
  let hiddenAt = 0;

  function resumeIfAway() {
    const away = hiddenAt ? Date.now() - hiddenAt : 0;
    hiddenAt = 0;
    if (away >= RESUME_REFRESH_MS) refreshWeather(false, { notify: true });
    else refreshIfStale();
  }

  window.setInterval(refreshIfStale, 30 * 1000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      hiddenAt = Date.now();
      return;
    }
    resumeIfAway();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) refreshWeather(false, { notify: true });
  });

  /* Ganchos usados pelo app Android ao ir para segundo plano e voltar */
  window.climaPause = () => {
    hiddenAt = Date.now();
  };

  window.climaResume = () => {
    if (document.hidden) return;
    resumeIfAway();
  };

  /* ---------- puxar para atualizar ---------- */

  const PULL_TRIGGER = 56;
  const PULL_MAX = 88;

  function pageTop() {
    return window.scrollY || document.documentElement.scrollTop || 0;
  }

  function paintPull(distance) {
    const progress = Math.min(distance / PULL_TRIGGER, 1);
    const wasReady = pullState.ready;
    pullState.ready = distance >= PULL_TRIGGER;
    if (pullState.ready && !wasReady) haptic(8);
    refs.pull.classList.add('is-visible', 'is-pulling');
    refs.pull.classList.toggle('is-ready', pullState.ready);
    refs.pull.style.opacity = String(0.32 + progress * 0.68);
    refs.pull.style.transform = `translate(-50%, ${-28 + 36 * progress}px)`;
    refs.pullIcon.style.transform = `rotate(${Math.round(progress * 180)}deg)`;
  }

  function endPull() {
    pullState.tracking = false;
    pullState.active = false;
    pullState.ready = false;
    refs.pull.classList.remove('is-visible', 'is-pulling', 'is-ready', 'is-refreshing');
    refs.pull.style.opacity = '';
    refs.pull.style.transform = '';
    refs.pullIcon.style.transform = '';
  }

  async function runPullRefresh() {
    refs.pull.classList.remove('is-pulling', 'is-ready');
    refs.pullIcon.style.transform = '';
    refs.pull.style.opacity = '1';
    refs.pull.style.transform = 'translate(-50%, 6px)';

    if (!currentPlace) {
      endPull();
      return;
    }

    if (!navigator.onLine) {
      toast(readCachedWeather(currentPlace)
        ? 'Sem internet: mostrando o clima salvo.'
        : 'Sem internet e sem dados salvos desta cidade.');
      endPull();
      return;
    }

    refs.pull.classList.add('is-refreshing');
    haptic(12);
    await refreshWeather(true);
    endPull();
  }

  document.addEventListener('touchstart', (event) => {
    if (event.touches.length !== 1) return;
    if (!currentPlace || refreshing) return;
    if (!refs.savedSheet.hidden) return;
    if (refs.app.classList.contains('is-loading')) return;
    if (pageTop() > 0) return;
    if (event.target.closest('.search-wrap, .suggestions')) return;

    const touch = event.touches[0];
    hideAutoNote();
    pullState.startX = touch.clientX;
    pullState.startY = touch.clientY;
    pullState.tracking = true;
    pullState.active = false;
    pullState.ready = false;
  }, { passive: true });

  document.addEventListener('touchmove', (event) => {
    if (!pullState.tracking) return;

    if (event.touches.length !== 1) {
      endPull();
      return;
    }

    const touch = event.touches[0];
    const deltaY = touch.clientY - pullState.startY;
    const deltaX = touch.clientX - pullState.startX;

    if (!pullState.active) {
      if (pageTop() > 0 || deltaY <= 0) {
        pullState.tracking = false;
        return;
      }
      if (Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
        pullState.tracking = false;
        return;
      }
      pullState.active = true;
    }

    if (pageTop() > 0) {
      endPull();
      return;
    }

    if (event.cancelable) event.preventDefault();

    paintPull(Math.min(deltaY * 0.6, PULL_MAX));
  }, { passive: false });

  document.addEventListener('touchend', () => {
    if (!pullState.tracking) return;
    const trigger = pullState.active && pullState.ready;
    pullState.tracking = false;
    pullState.active = false;
    if (trigger) runPullRefresh();
    else endPull();
  }, { passive: true });

  document.addEventListener('touchcancel', () => {
    if (pullState.tracking || pullState.active) endPull();
  }, { passive: true });

  /* ---------- busca ---------- */

  function closeSuggestions() {
    refs.suggestions.hidden = true;
    refs.suggestions.innerHTML = '';
    refs.input.setAttribute('aria-expanded', 'false');
    refs.input.removeAttribute('aria-activedescendant');
    places = [];
    activeIndex = -1;
  }

  function renderSuggestions(list) {
    refs.suggestions.innerHTML = '';

    if (!list.length) {
      closeSuggestions();
      return;
    }

    list.forEach((place, index) => {
      const item = document.createElement('li');
      item.className = 'suggestion';
      item.id = `sug-${index}`;
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', String(index === activeIndex));

      const flag = createFlagImg(place.countryCode, { className: 'suggestion-flag', width: 22, height: 15 });
      if (flag) item.append(flag);

      const text = document.createElement('span');
      text.className = 'suggestion-text';
      const name = document.createElement('b');
      name.textContent = place.name;
      const detail = document.createElement('small');
      detail.textContent = [place.admin1, place.country].filter(Boolean).join(', ');
      text.append(name, detail);
      item.append(text);

      item.addEventListener('mousedown', (event) => {
        event.preventDefault();
        choosePlace(place);
      });

      refs.suggestions.append(item);
    });

    refs.suggestions.hidden = false;
    refs.input.setAttribute('aria-expanded', 'true');
    if (activeIndex >= 0) {
      refs.input.setAttribute('aria-activedescendant', `sug-${activeIndex}`);
    } else {
      refs.input.removeAttribute('aria-activedescendant');
    }
  }

  async function runSearch(query) {
    if (searchAbort) searchAbort.abort();
    searchAbort = new AbortController();
    const { signal } = searchAbort;

    try {
      const results = await searchCities(query, signal);
      if (signal.aborted) return;
      places = results;
      activeIndex = -1;
      renderSuggestions(results);
    } catch (error) {
      if (error && error.name !== 'AbortError') closeSuggestions();
    }
  }

  async function quickPick(query) {
    try {
      const results = await searchCities(query);
      if (results.length) choosePlace(results[0]);
      else toast('Não encontrei essa cidade. Tente outro nome.');
    } catch (error) {
      toast('Busca indisponível agora. Tente novamente.');
    }
  }

  function choosePlace(place) {
    refs.input.value = '';
    refs.input.blur();
    closeSuggestions();
    loadPlace(place);
  }

  refs.input.addEventListener('input', () => {
    const query = refs.input.value.trim();
    window.clearTimeout(typingTimer);

    if (query.length < 2) {
      if (searchAbort) searchAbort.abort();
      closeSuggestions();
      return;
    }

    typingTimer = window.setTimeout(() => runSearch(query), 280);
  });

  refs.input.addEventListener('focus', () => {
    if (places.length) renderSuggestions(places);
  });

  function updateActiveSuggestion() {
    const items = refs.suggestions.children;
    for (let index = 0; index < items.length; index += 1) {
      const selected = index === activeIndex;
      items[index].setAttribute('aria-selected', String(selected));
      if (selected && typeof items[index].scrollIntoView === 'function') {
        items[index].scrollIntoView({ block: 'nearest' });
      }
    }
    if (activeIndex >= 0 && items[activeIndex]) {
      refs.input.setAttribute('aria-activedescendant', `sug-${activeIndex}`);
    } else {
      refs.input.removeAttribute('aria-activedescendant');
    }
  }

  refs.input.addEventListener('keydown', (event) => {
    if (!places.length) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      activeIndex = (activeIndex + 1) % places.length;
      updateActiveSuggestion();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      activeIndex = (activeIndex - 1 + places.length) % places.length;
      updateActiveSuggestion();
    } else if (event.key === 'Escape') {
      closeSuggestions();
    } else if (event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault();
      choosePlace(places[activeIndex]);
    }
  });

  refs.form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (activeIndex >= 0 && places[activeIndex]) {
      choosePlace(places[activeIndex]);
      return;
    }
    const query = refs.input.value.trim();
    if (query) quickPick(query);
  });

  document.addEventListener('click', (event) => {
    if (!refs.suggestions.hidden && !event.target.closest('.search-wrap')) {
      closeSuggestions();
    }
  });

  /* ---------- localização ---------- */

  function useMyLocation() {
    if (!('geolocation' in navigator)) {
      toast('Seu navegador não oferece localização.');
      return;
    }

    refs.geo.classList.add('is-busy');

    navigator.geolocation.getCurrentPosition(async (position) => {
      try {
        const place = await reverseGeocode(position.coords.latitude, position.coords.longitude);
        await loadPlace(place);
      } catch (error) {
        toast('Não consegui identificar sua cidade.');
      } finally {
        refs.geo.classList.remove('is-busy');
      }
    }, (error) => {
      refs.geo.classList.remove('is-busy');
      toast(error && error.code === 1
        ? 'Permissão de localização negada.'
        : 'Não consegui obter sua localização.');
    }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 });
  }

  refs.geo.addEventListener('click', useMyLocation);
  refs.favBtn.addEventListener('click', toggleFavorite);
  refs.savedBtn.addEventListener('click', openSavedSheet);
  refs.savedClose.addEventListener('click', () => closeSavedSheet());
  refs.savedBackdrop.addEventListener('click', () => closeSavedSheet());
  document.addEventListener('keydown', (event) => {
    if (refs.savedSheet.hidden) return;
    if (event.key === 'Escape') {
      closeSavedSheet();
      return;
    }
    if (event.key === 'Tab' && refs.savedCard) {
      const focusable = Array.from(refs.savedCard.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter((el) => !el.hidden && el.offsetParent !== null);
      if (!focusable.length) {
        event.preventDefault();
        refs.savedCard.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !refs.savedCard.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !refs.savedCard.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  /* ---------- previsão ---------- */

  refs.forecastToggle.addEventListener('click', () => {
    const open = refs.forecast.dataset.open !== 'true';
    refs.forecast.dataset.open = String(open);
    refs.forecastToggle.setAttribute('aria-expanded', String(open));
    refs.forecastHint.textContent = open ? 'Recolher' : 'Ver previsão';
  });

  /* ---------- relógio ---------- */

  window.setInterval(() => {
    if (currentPlace) refs.subtitle.textContent = placeSubtitle(currentPlace);
  }, 30000);

  /* ---------- PWA ---------- */

  const packagedApp = location.protocol === 'file:' || location.hostname === 'clima.local';
  const standaloneApp = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

  if (!packagedApp && 'serviceWorker' in navigator) {
    const registerSw = () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    };
    if (document.readyState === 'complete') registerSw();
    else window.addEventListener('load', registerSw, { once: true });
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    if (standaloneApp) return;
    installPrompt = event;
    refs.install.disabled = false;
    refs.install.hidden = false;
  });

  refs.install.addEventListener('click', async () => {
    const promptEvent = installPrompt;
    if (!promptEvent) return;
    installPrompt = null;
    refs.install.disabled = true;

    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice && choice.outcome === 'accepted') {
        refs.install.hidden = true;
        toast('Instalando Clima…');
      } else {
        refs.install.hidden = true;
      }
    } catch (error) {
      refs.install.hidden = true;
      toast('Não foi possível abrir a instalação agora.');
    } finally {
      refs.install.disabled = false;
    }
  });

  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    refs.install.hidden = true;
    toast('Clima instalado. Abra pelo ícone na tela inicial.');
  });

  /* ---------- início ---------- */

  renderFavorites();
  syncSavedCount();
  loadPlace(readSavedPlace() || DEFAULT_PLACE, { initial: true });
})();
