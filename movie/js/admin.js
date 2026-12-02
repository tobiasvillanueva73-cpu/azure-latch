/* ═══════════════════════════════════════════════════════════════════
   Panel de edición: modifica clubes, jugadores, partidos y noticias
   y los guarda en localStorage. Recarga la página para aplicarlos.
   ═══════════════════════════════════════════════════════════════════ */
(() => {
  'use strict';

  const Store = window.MundialStore;
  if (!Store) return;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = v => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const uid = prefix => prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const KEYMAP = { clubes: 'clubs', ligas: 'leagues', jugadores: 'players', partidos: 'matches', noticias: 'news' };

  /* Si hay datos públicos cargados, se editan esos; si no, los locales */
  let state = (!Store.read() && window.MundialCloudData)
    ? JSON.parse(JSON.stringify(window.MundialCloudData))
    : Store.snapshot();
  state.config = Object.assign(Store.snapshot().config || {}, state.config || {});
  state.leagues = state.leagues || [];
  let tab = 'clubes';
  let dirty = false;

  /* ── Panel (se abre desde el menú, con autenticación) ──────── */
  const panel = document.createElement('aside');
  panel.className = 'admin-panel';
  panel.setAttribute('aria-hidden', 'true');
  panel.innerHTML = `
    <header class="admin-head">
      <div><span>EDITAR / MUNDIAL DE LIGAS</span><h2>PANEL DE DATOS</h2></div>
      <button class="admin-close" type="button" aria-label="Cerrar">×</button>
    </header>
    <nav class="admin-tabs" id="admin-tabs">
      ${[['clubes', 'CLUBES'], ['ligas', 'LIGAS'], ['jugadores', 'JUGADORES'], ['partidos', 'RESULTADOS'], ['noticias', 'NOTICIAS'], ['config', 'CONFIGURACIÓN'], ['archivo', 'ARCHIVO']]
        .map(([k, l]) => `<button type="button" data-tab="${k}" class="${k === tab ? 'active' : ''}">${l}</button>`).join('')}
    </nav>
    <div class="admin-body" id="admin-body"></div>
    <footer class="admin-foot">
      <span id="admin-status">Los cambios se guardan en este navegador.</span>
      <div class="admin-foot-actions">
        <button type="button" class="admin-logout" id="admin-logout">SALIR</button>
        <button type="button" class="admin-save" id="admin-save">GUARDAR Y PUBLICAR →</button>
      </div>
    </footer>`;
  document.body.appendChild(panel);

  const open = () => {
    panel.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
    refreshSaveLabel();
  };
  const close = () => { panel.classList.remove('is-open'); panel.setAttribute('aria-hidden', 'true'); };
  const requestOpen = () => {
    if (window.MundialAuth) window.MundialAuth.require(open);
    else open();
  };
  document.addEventListener('click', e => {
    if (e.target.closest('[data-admin-open]')) { e.preventDefault(); requestOpen(); }
  });
  /* El retorno de OAuth vuelve a abrir el panel */
  window.addEventListener('mundial:auth-ok', open);
  $('.admin-close', panel).addEventListener('click', close);
  window.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  /* ── Render por pestaña ─────────────────────────────────────── */
  const input = (field, value, extra = '') =>
    `<input type="text" ${field ? `data-field="${field}"` : ''} value="${esc(value)}" ${extra}>`;
  const numInput = (field, value) =>
    `<input type="number" min="0" data-field="${field}" value="${esc(value)}">`;
  const select = (field, value, options) =>
    `<select data-field="${field}">${options.map(([v, l]) =>
      `<option value="${esc(v)}" ${String(v) === String(value) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;

  const clubOptions = () => state.clubs.map((c, i) => [i, c.name]);
  const leagueOptions = current => {
    const names = state.leagues.map(l => l.name).filter(Boolean);
    const extra = current && !names.includes(current) ? [[current, current + ' (sin liga actual)']] : [];
    return [['', 'SIN LIGA'], ...state.leagues.map(l => [l.name, l.name || 'LIGA SIN NOMBRE']), ...extra];
  };
  const posOptions = [['Delantero', 'Delantero'], ['Mediocampista', 'Mediocampista'], ['Defensa', 'Defensa'], ['Portero', 'Portero']];
  const statusOptions = ['FINALIZADO', 'EN JUEGO', 'PROGRAMADO', 'POR DEFINIR'].map(x => [x, x]);

  function render() {
    const body = $('#admin-body', panel);
    if (tab === 'clubes') {
      body.innerHTML = `
        <p class="admin-note">Editá nombre, liga y color. El «VALOR» se calcula con los jugadores.</p>
        ${state.clubs.map((c, i) => `
          <div class="admin-card" data-kind="clubes" data-idx="${i}">
            <div class="admin-card-head"><b>CLUB ${String(i + 1).padStart(2, '0')}</b><button type="button" class="admin-del">×</button></div>
            <label>NOMBRE ${input('name', c.name)}</label>
            <label>LIGA ${select('liga', c.liga || '', leagueOptions(c.liga))}</label>
            <label>COLOR <input type="color" data-field="color" value="${esc(c.color || '#ffff21')}"></label>
            <label>IMAGEN DEL CLUB (URL) ${input('logo_url', c.logo_url || '', 'placeholder="https://.../escudo.png"')}</label>
          </div>`).join('')}
        <button type="button" class="admin-add" data-add="clubes">+ AGREGAR CLUB</button>`;
    } else if (tab === 'ligas') {
      body.innerHTML = `
        <p class="admin-note">Máximo 8 ligas. Dejá el link vacío para marcar una como "por confirmar".</p>
        ${state.leagues.map((l, i) => `
          <div class="admin-card" data-kind="ligas" data-idx="${i}">
            <div class="admin-card-head"><b>LIGA ${String(i + 1).padStart(2, '0')}</b><button type="button" class="admin-del">×</button></div>
            <label>NOMBRE ${input('name', l.name)}</label>
            <label>INVITACIÓN DE DISCORD ${input('invite', l.invite, 'placeholder="https://discord.gg/..."')}</label>
          </div>`).join('')}
        <button type="button" class="admin-add" data-add="ligas">+ AGREGAR LIGA</button>`;
    } else if (tab === 'jugadores') {
      body.innerHTML = `
        <p class="admin-note">El valor del jugador se recalcula automáticamente.</p>
        ${state.players.map((p, i) => `
          <div class="admin-card" data-kind="jugadores" data-idx="${i}">
            <div class="admin-card-head"><b>JUGADOR ${String(i + 1).padStart(2, '0')}</b><button type="button" class="admin-del">×</button></div>
            <label>NOMBRE ${input('name', p.name)}</label>
            <label>CLUB ${select('club', p.club, state.clubs.map(c => [c.id, c.name]))}</label>
            <label>POSICIÓN ${select('pos', p.pos, posOptions)}</label>
            <div class="admin-grid4">
              <label>GOLES ${numInput('goles', p.goles)}</label>
              <label>ASIST ${numInput('asist', p.asist)}</label>
              <label>DEF ${numInput('defensa', p.defensa)}</label>
              <label>ATA ${numInput('atajadas', p.atajadas)}</label>
            </div>
            <label>FRASE ${input('msg', p.msg)}</label>
          </div>`).join('')}
        <button type="button" class="admin-add" data-add="jugadores">+ AGREGAR JUGADOR</button>`;
    } else if (tab === 'partidos') {
      body.innerHTML = `
        <p class="admin-note">Los clubes se eligen por índice del 0 al ${state.clubs.length - 1}.</p>
        ${state.matches.map((m, i) => `
          <div class="admin-card" data-kind="partidos" data-idx="${i}">
            <div class="admin-card-head"><b>PARTIDO ${String(i + 1).padStart(2, '0')}</b><button type="button" class="admin-del">×</button></div>
            <label>FASE ${input('stage', m.stage)}</label>
            <div class="admin-grid2">
              <label>CLUB A ${select('a', m.a == null ? '' : m.a, [['', 'POR DEFINIR'], ...clubOptions()])}</label>
              <label>CLUB B ${select('b', m.b == null ? '' : m.b, [['', 'POR DEFINIR'], ...clubOptions()])}</label>
            </div>
            <div class="admin-grid2">
              <label>GOL A ${numInput('sa', m.sa)}</label>
              <label>GOL B ${numInput('sb', m.sb)}</label>
            </div>
            <label>ESTADO ${select('status', m.status, statusOptions)}</label>
            <div class="admin-grid2">
              <label>FECHA ${input('date', m.date)}</label>
              <label>SEDE ${input('venue', m.venue)}</label>
            </div>
          </div>`).join('')}
        <button type="button" class="admin-add" data-add="partidos">+ AGREGAR PARTIDO</button>`;
    } else if (tab === 'noticias') {
      body.innerHTML = `
        ${state.news.map((n, i) => `
          <div class="admin-card" data-kind="noticias" data-idx="${i}">
            <div class="admin-card-head"><b>NOTICIA ${String(i + 1).padStart(2, '0')}</b><button type="button" class="admin-del">×</button></div>
            <label>FECHA ${input('date', n.date)}</label>
            <label>TÍTULO ${input('title', n.title)}</label>
            <label>ETIQUETA ${input('tag', n.tag)}</label>
          </div>`).join('')}
        <button type="button" class="admin-add" data-add="noticias">+ AGREGAR NOTICIA</button>`;
    } else if (tab === 'config') {
      const c = state.config;
      body.innerHTML = `
        <p class="admin-note">Textos, redes sociales, colores y credenciales de acceso.</p>
        <div class="admin-card">
          <div class="admin-card-head"><b>TEXTO PRINCIPAL</b></div>
          <label>ETIQUETA ${input('', c.eyebrow, 'data-config="eyebrow"')}</label>
          <label>TÍTULO (admite HTML) ${input('', c.title, 'data-config="title"')}</label>
          <label>DESCRIPCIÓN ${input('', c.tagline, 'data-config="tagline"')}</label>
          <label>FECHA ${input('', c.date, 'data-config="date"')}</label>
          <label>BANDAS ${input('', c.marquee, 'data-config="marquee"')}</label>
        </div>
        <div class="admin-card">
          <div class="admin-card-head"><b>REDES SOCIALES</b></div>
          ${(c.socials || []).map((s, i) => `
            <div class="admin-social" data-social="${i}">
              <label>NOMBRE ${input('', s.label, 'data-social-field="label"')}</label>
              <label>LINK ${input('', s.href, 'data-social-field="href"')}</label>
              <button type="button" class="admin-del" data-del-social="${i}">×</button>
            </div>`).join('')}
          <button type="button" class="admin-add" data-add-social>+ AGREGAR RED SOCIAL</button>
        </div>
        <div class="admin-card">
          <div class="admin-card-head"><b>COLORES</b></div>
          <div class="admin-grid4">
            ${Object.keys(c.colors || {}).map(k => `<label>${k.toUpperCase()}<input type="color" data-color="${k}" value="${esc(c.colors[k])}"></label>`).join('')}
          </div>
        </div>
        <div class="admin-card">
          <div class="admin-card-head"><b>ACCESO</b></div>
          <p class="admin-note">El prefijo debe ir al inicio del usuario y la contraseña. El código se usa en la confirmación de Gmail/GitHub.</p>
          <div class="admin-grid2">
            <label>PREFIJO ${input('', (c.auth || {}).prefix, 'data-auth="prefix"')}</label>
            <label>CÓDIGO ${input('', (c.auth || {}).code, 'data-auth="code"')}</label>
            <label>USUARIO ${input('', (c.auth || {}).user, 'data-auth="user"')}</label>
            <label>CONTRASEÑA ${input('', (c.auth || {}).pass, 'data-auth="pass"')}</label>
          </div>
        </div>`;
    } else {
      body.innerHTML = `
        <p class="admin-note">Exportá una copia o pegá un JSON para restaurarlo. «Restablecer» vuelve a los datos originales.</p>
        <div class="admin-card">
          <button type="button" class="admin-action" id="admin-export">↓ EXPORTAR JSON</button>
          <label>PEGAR JSON<input type="file" id="admin-file" accept=".json,application/json"></label>
          <textarea id="admin-json" rows="8" placeholder='{"clubes":[...],"jugadores":[...]}'></textarea>
          <button type="button" class="admin-action" id="admin-import">↑ IMPORTAR JSON</button>
          <button type="button" class="admin-action danger" id="admin-reset">RESTABLECER DATOS ORIGINALES</button>
        </div>`;
      $('#admin-export', body).addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'mundial-de-ligas-datos.json';
        a.click();
        URL.revokeObjectURL(a.href);
      });
      $('#admin-file', body).addEventListener('change', async e => {
        const file = e.target.files[0];
        if (!file) return;
        $('#admin-json', body).value = await file.text();
      });
      $('#admin-import', body).addEventListener('click', () => {
        try {
          const obj = JSON.parse($('#admin-json', body).value);
          if (!obj || !Array.isArray(obj.clubes)) throw new Error('JSON inválido');
          state = Object.assign(Store.snapshot(), obj);
          dirty = true;
          $('#admin-status', panel).textContent = 'Datos importados. Guardá y recargá para aplicarlos.';
        } catch (err) {
          $('#admin-status', panel).textContent = 'Error: ' + err.message;
        }
      });
      $('#admin-reset', body).addEventListener('click', () => {
        if (!confirm('¿Volver a los datos originales? Se perderán los cambios guardados.')) return;
        Store.clear();
        location.reload();
      });
    }
  }

  /* Edición de campos con delegación */
  function bindFields() {
    const body = $('#admin-body', panel);
    body.addEventListener('input', e => {
      const el = e.target;
      if (el.dataset.config) {
        state.config[el.dataset.config] = el.value; dirty = true; return;
      }
      if (el.dataset.color) {
        state.config.colors[el.dataset.color] = el.value;
        document.documentElement.style.setProperty('--' + el.dataset.color, el.value);
        dirty = true; return;
      }
      if (el.dataset.auth) {
        state.config.auth[el.dataset.auth] = el.value;
        if (window.MUNDIAL_ADMIN_AUTH) window.MUNDIAL_ADMIN_AUTH[el.dataset.auth] = el.value;
        dirty = true; return;
      }
      if (el.dataset.socialField) {
        const s = el.closest('[data-social]');
        if (!s) return;
        state.config.socials[+s.dataset.social][el.dataset.socialField] = el.value;
        dirty = true; return;
      }
      const card = el.closest('.admin-card');
      if (!card || !card.dataset.kind || !el.dataset.field) return;
      const kind = KEYMAP[card.dataset.kind], idx = +card.dataset.idx;
      let value = el.value;
      if (el.type === 'number') value = Number(value) || 0;
      if (['a', 'b'].includes(el.dataset.field)) value = value === '' ? null : Number(value);
      /* Si cambia el nombre de una liga, actualizar los clubes que la tenían asignada */
      if (kind === 'leagues' && el.dataset.field === 'name') {
        const oldName = state.leagues[idx].name;
        if (oldName !== value) state.clubs.forEach(c => { if (c.liga === oldName) c.liga = value; });
      }
      state[kind][idx][el.dataset.field] = value;
      dirty = true;
    });
  }

  /* Tabs, agregar y borrar */
  $('#admin-tabs', panel).addEventListener('click', e => {
    const b = e.target.closest('[data-tab]');
    if (!b) return;
    tab = b.dataset.tab;
    $$('#admin-tabs button', panel).forEach(x => x.classList.toggle('active', x === b));
    render();
  });

  panel.addEventListener('click', e => {
    const addSocial = e.target.closest('[data-add-social]');
    if (addSocial) {
      state.config.socials.push({ label: 'NUEVA RED', href: 'https://' });
      dirty = true; render(); return;
    }
    const delSocial = e.target.closest('[data-del-social]');
    if (delSocial) {
      state.config.socials.splice(+delSocial.dataset.delSocial, 1);
      dirty = true; render(); return;
    }
    const add = e.target.closest('[data-add]');
    if (add) {
      const kind = add.dataset.add;
      if (kind === 'clubes') state.clubs.push({ id: uid('club'), name: 'Nuevo club', liga: '', color: '#ffff21', logo_url: '' });
      else if (kind === 'ligas') state.leagues.push({ name: 'NUEVA LIGA', invite: '' });
      else if (kind === 'jugadores') state.players.push({ id: uid('pj'), name: 'Nuevo jugador', club: (state.clubs[0] ? state.clubs[0].id : ''), pos: 'Delantero', goles: 0, asist: 0, defensa: 0, atajadas: 0, msg: '' });
      else if (kind === 'partidos') state.matches.push({ id: uid('m'), stage: 'OCTAVOS', a: null, b: null, sa: 0, sb: 0, status: 'PROGRAMADO', date: '2026.12.01', venue: 'ARENA AL' });
      else if (kind === 'noticias') state.news.push({ date: '2026.12.01', title: 'Nueva noticia', tag: 'MUNDIAL' });
      dirty = true;
      render();
      return;
    }
    const del = e.target.closest('.admin-del');
    if (del) {
      const card = del.closest('.admin-card');
      state[KEYMAP[card.dataset.kind]].splice(+card.dataset.idx, 1);
      dirty = true;
      render();
    }
  });

  /* Guardado en la nube (Supabase) o en el navegador si no hay sesión */
  async function saveCloud() {
    const sb = window.MundialAuth && window.MundialAuth.client;
    if (!sb) throw new Error('Sin conexión con Supabase');
    const c = state.config;
    const payload = {
      clubs: state.clubs,
      leagues: state.leagues,
      players: state.players,
      matches: state.matches,
      news: state.news,
      config: {
        eyebrow: c.eyebrow, title: c.title, tagline: c.tagline,
        date: c.date, marquee: c.marquee,
        socials: c.socials, colors: c.colors
      }
    };
    const { error } = await sb.rpc('cine_save', {
      p_secret: window.MundialAuth.code,
      p_data: payload
    });
    if (error) throw error;
  }

  const cloudReady = () => !!(window.MundialAuth && window.MundialAuth.client && window.MundialAuth.isAuthed());

  function refreshSaveLabel() {
    const label = $('#admin-save', panel);
    const status = $('#admin-status', panel);
    if (!label || !status) return;
    label.textContent = cloudReady() ? 'GUARDAR Y PUBLICAR →' : 'GUARDAR EN ESTE NAVEGADOR →';
    status.textContent = cloudReady()
      ? 'Acceso activo: los cambios serán públicos.'
      : 'Sin acceso: los cambios quedan solo en este navegador.';
  }
  refreshSaveLabel();
  window.addEventListener('mundial:auth-ok', refreshSaveLabel);

  $('#admin-save', panel).addEventListener('click', async () => {
    const btn = $('#admin-save', panel);
    const status = $('#admin-status', panel);
    btn.disabled = true;
    status.textContent = 'Guardando...';
    try {
      if (cloudReady()) {
        await saveCloud();
        Store.clear();
        status.textContent = '¡Publicado! Actualizando...';
      } else {
        Store.write(state);
        status.textContent = 'Guardado local. Actualizando...';
      }
      setTimeout(() => location.reload(), 450);
    } catch (e) {
      const msg = String(e.message || e);
      status.textContent = (msg.indexOf('PGRST202') >= 0 || msg.indexOf('Could not find the function') >= 0)
        ? 'Falta ejecutar supabase-code-setup.sql en Supabase → SQL Editor.'
        : 'Error al guardar: ' + msg;
      btn.disabled = false;
    }
  });

  const logout = $('#admin-logout', panel);
  if (logout) logout.addEventListener('click', () => {
    if (window.MundialAuth) window.MundialAuth.logout();
    location.reload();
  });

  /* Cuando llegan los datos públicos, cargarlos en el panel */
  window.addEventListener('mundial:cloud', e => {
    if (Store.read()) return;
    const savedConfig = state.config;
    state = JSON.parse(JSON.stringify(e.detail));
    state.config = savedConfig || Object.assign(Store.snapshot().config || {}, {});
    render();
  });

  bindFields();
  render();
})();
