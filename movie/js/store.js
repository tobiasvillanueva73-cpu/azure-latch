/* ═══════════════════════════════════════════════════════════════════
   Capa de persistencia local.
   Se carga DESPUÉS de data.js y ANTES de movie-data.js para que los
   datos guardados alimenten los cálculos derivados (tabla, premios...).
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const KEY = 'azl-mundial-v1';
  const clone = obj => JSON.parse(JSON.stringify(obj));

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
      players: clone(saved.players || base.players || []),
      form: Object.assign({}, base.form || {}, saved.form || {}),
      matches: clone(saved.matches || (window.MundialData ? window.MundialData.matches : [])),
      news: clone(saved.news || (window.MundialData ? window.MundialData.news : []))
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
    if (Object.keys(extra).length) window.__savedExtra = extra;
  }

  window.MundialStore = { KEY, read, write, clear, snapshot };
})();
