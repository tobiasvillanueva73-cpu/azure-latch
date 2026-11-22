/* ═══════════════════════════════════════════════════════════════════
   Capa de persistencia local.
   Se carga DESPUÉS de data.js y ANTES de movie-data.js para que los
   datos guardados alimenten los cálculos derivados (tabla, premios...).
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const KEY = 'azl-mundial-v1';
  const clone = obj => JSON.parse(JSON.stringify(obj));

  function defaultConfig() {
    const D = window.MundialData || {};
    return {
      eyebrow: D.eyebrow || '',
      title: D.title || '',
      tagline: D.tagline || '',
      date: D.date || '',
      marquee: D.marquee || '',
      socials: clone(D.socials || []),
      colors: { yellow: '#ffff21', pink: '#fe4972', blue: '#5a49e9', green: '#17e10a' },
      auth: clone(window.MUNDIAL_ADMIN_AUTH || {})
    };
  }

  function read() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.warn('[MundialStore] No se pudo leer el guardado:', e);
      return null;
    }
  }

  function write(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  }

  function clear() {
    localStorage.removeItem(KEY);
  }

  /* Snapshot inicial: datos por defecto + lo que haya guardado el usuario */
  function snapshot() {
    const base = window.LigaData || { clubs: [], players: [], form: {} };
    const saved = read() || {};
    return {
      clubs: clone(saved.clubs || base.clubs || []),
      leagues: clone(saved.leagues || (window.MundialData ? window.MundialData.leagues : []) || []),
      players: clone(saved.players || base.players || []),
      form: Object.assign({}, base.form || {}, saved.form || {}),
      matches: clone(saved.matches || (window.MundialData ? window.MundialData.matches : [])),
      news: clone(saved.news || (window.MundialData ? window.MundialData.news : [])),
      config: clone(Object.assign(defaultConfig(), (saved.config || {})))
    };
  }

  /* Aplicar lo guardado ANTES de que movie-data.js calcule todo */
  const saved = read();
  if (saved && window.LigaData) {
    if (Array.isArray(saved.clubs) && saved.clubs.length) window.LigaData.clubs = clone(saved.clubs);
    if (Array.isArray(saved.players)) window.LigaData.players = clone(saved.players);
    if (saved.form) window.LigaData.form = Object.assign({}, window.LigaData.form || {}, saved.form);

    const extra = {};
    if (Array.isArray(saved.matches)) extra.matches = clone(saved.matches);
    if (Array.isArray(saved.news)) extra.news = clone(saved.news);
    if (Array.isArray(saved.leagues)) extra.leagues = clone(saved.leagues);
    if (Object.keys(extra).length) window.__savedExtra = extra;
  }

  /* Configuración visual y de acceso guardada */
  if (saved && saved.config) {
    window.__savedConfig = saved.config;
    if (saved.config.colors) {
      Object.keys(saved.config.colors).forEach(k => {
        document.documentElement.style.setProperty('--' + k, saved.config.colors[k]);
      });
    }
    if (saved.config.auth) {
      window.MUNDIAL_ADMIN_AUTH = Object.assign({}, window.MUNDIAL_ADMIN_AUTH || {}, saved.config.auth);
    }
  }

  window.MundialStore = { KEY, read, write, clear, snapshot };
})();
