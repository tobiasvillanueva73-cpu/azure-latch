/* ═══════════════════════════════════════════════════════════════════
   Datos públicos desde Supabase.
   Los visitantes ven siempre la misma información, compartida.
   Si no hay conexión (o el editor guardó datos locales), se usan
   los valores del archivo data.js / movie-data.js.
   ═══════════════════════════════════════════════════════════════════ */
(() => {
  'use strict';

  const URL = window.MUNDIAL_SUPABASE_URL;
  const KEY = window.MUNDIAL_SUPABASE_KEY;
  const status = () => document.getElementById('cloud-status');
  const setStatus = (txt, cls) => {
    const el = status();
    if (!el) return;
    el.textContent = txt;
    el.className = 'cloud-status ' + (cls || '');
  };

  if (!URL || !KEY || URL.includes('PEGAR')) {
    setStatus('● Sin configurar: datos locales', 'offline');
    return;
  }
  /* Si el editor tiene cambios guardados en este navegador, respetarlos */
  if (window.MundialStore && window.MundialStore.read()) {
    setStatus('● Editando en este navegador (datos locales)', 'local');
    return;
  }

  const normPos = p => {
    const s = String(p || '').toLowerCase();
    if (/gk|portero|goalkeeper/.test(s)) return 'Portero';
    if (/def|df|back/.test(s)) return 'Defensa';
    if (/med|mf|mid/.test(s)) return 'Mediocampista';
    return 'Delantero';
  };
  const palette = ['#5a49e9', '#fe4972', '#17e10a', '#2f7bff', '#ffb400', '#ff5f1f', '#00c2b8', '#b455ff'];
  const dateStr = raw => {
    if (!raw) return 'POR DEFINIR';
    const d = new Date(raw);
    return isNaN(d) ? String(raw) : d.toISOString().slice(0, 10).replace(/-/g, '.');
  };

  async function get(table, select = '*') {
    const r = await fetch(`${URL}/rest/v1/${table}?select=${encodeURIComponent(select)}`, {
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}` }
    });
    if (!r.ok) throw new Error(table + ': ' + r.status);
    return r.json();
  }

  function build(clubsView, playersView, matchesView, ligasView) {
    const clubs = (clubsView || []).map((c, i) => ({
      id: c.id,
      name: c.name,
      short: String(c.name).replace('Azure Latch ', ''),
      color: palette[i % palette.length],
      seed: i + 1,
      pts: Number(c.valor) || 0,
      logo_url: c.logo_url || '',
      liga: c.liga || ''
    }));

    const clubById = {};
    clubs.forEach(c => { clubById[c.id] = c; });

    const players = (playersView || []).map(p => {
      const club = clubById[p.club_id] || null;
      return {
        id: p.id,
        name: p.name,
        club: p.club_id || '',
        clubName: p.club || (club ? club.name : 'Sin club'),
        clubColor: club ? club.color : '#5a49e9',
        pos: normPos(p.position),
        goles: Number(p.goals) || 0,
        asist: Number(p.assists) || 0,
        defensa: Number(p.defensive_actions) || 0,
        atajadas: Number(p.saves) || 0,
        mvp: Number(p.mvp) || 0,
        pts: Number(p.puntos) || 0,
        msg: p.personaje || 'Jugador del Mundial'
      };
    });

    const standings = clubs.map((c, i) => {
      const roster = players.filter(p => p.club === c.id);
      const v = (clubsView || []).find(x => x.id === c.id) || {};
      return {
        rank: i + 1,
        club: c.name,
        short: c.short,
        color: c.color,
        goles: roster.reduce((a, p) => a + p.goles, 0) || Number(v.gf) || 0,
        asist: roster.reduce((a, p) => a + p.asist, 0),
        def: roster.reduce((a, p) => a + p.defensa, 0),
        ata: roster.reduce((a, p) => a + p.atajadas, 0),
        pts: Number(v.valor) || 0
      };
    }).sort((a, b) => b.pts - a.pts).map((s, i) => ({ ...s, rank: i + 1 }));

    const idx = id => { const i = clubs.findIndex(c => c.id === id); return i < 0 ? null : i; };
    const matches = (matchesView || []).map(m => ({
      id: m.id,
      stage: String(m.round || '').toUpperCase(),
      a: idx(m.home_club_id),
      b: idx(m.away_club_id),
      sa: m.home_goals == null ? 0 : Number(m.home_goals),
      sb: m.away_goals == null ? 0 : Number(m.away_goals),
      status: String(m.status || 'POR DEFINIR').toUpperCase(),
      date: dateStr(m.match_date),
      venue: 'ARENA AL'
    }));

    /* Cuadro armado con los partidos publicados */
    const rounds = [
      ['OCTAVOS', 8], ['CUARTOS', 4], ['SEMIFINALES', 2], ['FINAL', 1]
    ];
    const bracket = rounds.map(([name, n]) => {
      const ms = matches.filter(m => m.stage.includes(name) ||
        (name === 'OCTAVOS' && /OCTAV/.test(m.stage)) ||
        (name === 'CUARTOS' && /CUART/.test(m.stage)) ||
        (name === 'SEMIFINALES' && /SEMI/.test(m.stage)) ||
        (name === 'FINAL' && /FINAL/.test(m.stage)));
      const pairs = [];
      for (let i = 0; i < Math.max(n, ms.length); i++) {
        pairs.push(ms[i] ? [ms[i].a, ms[i].b] : [null, null]);
      }
      return { round: name, pairs };
    });

    return {
      clubs, players, standings, matches, bracket,
      counters: [
        { value: (ligasView || []).length || new Set(clubs.map(c => c.liga).filter(Boolean)).size, label: 'LIGAS' },
        { value: clubs.length, label: 'CLUBES' },
        { value: matches.length, label: 'PARTIDOS' },
        { value: players.length, label: 'JUGADORES' }
      ]
    };
  }

  let last = '';

  async function sync() {
    try {
      const [cl, pl, ma, lg] = await Promise.all([
        get('clubes_valor'), get('jugadores_ranking'), get('matches'), get('ligas_ranking')
      ]);
      if (!cl.length && !pl.length && !ma.length) throw new Error('sin datos');
      const data = build(cl, pl, ma, lg);
      const fingerprint = JSON.stringify([cl, pl, ma, lg]);
      if (fingerprint === last) { setStatus('● Datos públicos sincronizados', 'online'); return; }
      last = fingerprint;

      window.MundialCloudData = {
        clubs: data.clubs.map(c => ({ id: c.id, name: c.name, color: c.color, logo_url: c.logo_url || '' })),
        players: data.players.map(p => ({
          id: p.id, name: p.name, club: p.club, pos: p.pos,
          goles: p.goles, asist: p.asist, defensa: p.defensa,
          atajadas: p.atajadas, msg: p.msg
        })),
        form: (window.LigaData && window.LigaData.form) || {},
        matches: data.matches,
        news: window.MundialData.news
      };
      window.dispatchEvent(new CustomEvent('mundial:cloud', { detail: window.MundialCloudData }));
      Object.assign(window.MundialData, data);
      if (typeof window.MundialReload === 'function') window.MundialReload();
      setStatus('● Datos públicos sincronizados · ' + new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }), 'online');
    } catch (e) {
      console.warn('[MundialCloud] usando datos locales:', e.message);
      setStatus('● Sin conexión: datos locales', 'offline');
    }
  }

  sync();
  setInterval(sync, 60000);
})();
