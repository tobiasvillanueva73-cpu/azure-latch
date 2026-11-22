/* ═══════════════════════════════════════════════════════════════════
   Acceso a administración.
   - Si Supabase tiene Google/GitHub habilitados: OAuth real.
   - Si no: puerta local con prefijo + código de confirmación.
   ═══════════════════════════════════════════════════════════════════ */
(() => {
  'use strict';

  const SESSION = 'azl-admin-auth';
  const PENDING = 'azl-admin-pending';
  const URL = window.MUNDIAL_SUPABASE_URL;
  const KEY = window.MUNDIAL_SUPABASE_KEY;
  const cfg = () => Object.assign(
    { prefix: 'AL-', user: 'admin', pass: 'mundial2026', code: 'AL-2026' },
    window.MUNDIAL_ADMIN_AUTH || {}
  );
  const client = (window.supabase && URL && KEY) ? window.supabase.createClient(URL, KEY) : null;

  let pending = null;
  let provider = '';
  let useOAuth = false;
  let ready = false;

  const box = document.createElement('div');
  box.className = 'auth-overlay';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `
    <div class="auth-card">
      <button type="button" class="auth-close" aria-label="Cerrar">×</button>
      <p class="auth-kicker">ACCESO RESTRINGIDO</p>
      <h2>ADMINISTRACIÓN</h2>
      <p class="auth-sub" id="auth-sub">Ingresá con usuario y contraseña con prefijo y confirmá tu identidad.</p>

      <div class="auth-step" id="auth-step1">
        <label>USUARIO <span class="auth-prefix" id="auth-prefix-user"></span>
          <input type="text" id="auth-user" autocomplete="off" placeholder="AL-admin">
        </label>
        <label>CONTRASEÑA <span class="auth-prefix" id="auth-prefix-pass"></span>
          <input type="password" id="auth-pass" autocomplete="off" placeholder="AL-••••••">
        </label>
        <button type="button" class="auth-next" id="auth-next">CONTINUAR →</button>
      </div>

      <div class="auth-step is-hidden" id="auth-step2">
        <p class="auth-choose" id="auth-choose">CONFIRMÁ CON:</p>
        <div class="auth-providers">
          <button type="button" class="auth-provider" data-provider="gmail">GMAIL</button>
          <button type="button" class="auth-provider" data-provider="github">GITHUB</button>
        </div>
        <div class="auth-code is-hidden" id="auth-code-wrap">
          <label>CÓDIGO DE CONFIRMACIÓN DE <b id="auth-provider-name"></b>
            <input type="text" id="auth-code" autocomplete="off" placeholder="Código enviado">
          </label>
          <button type="button" class="auth-next" id="auth-confirm">VERIFICAR Y ENTRAR</button>
          <button type="button" class="auth-back" id="auth-back">← VOLVER</button>
        </div>
      </div>
      <p class="auth-error" id="auth-error"></p>
    </div>`;
  document.body.appendChild(box);

  const $ = s => box.querySelector(s);
  const $$ = s => Array.from(box.querySelectorAll(s));
  const error = msg => { $('#auth-error').textContent = msg || ''; };

  const reset = () => {
    $('#auth-step1').classList.remove('is-hidden');
    $('#auth-step2').classList.add('is-hidden');
    $('#auth-code-wrap').classList.add('is-hidden');
    $('#auth-user').value = '';
    $('#auth-pass').value = '';
    $('#auth-code').value = '';
    provider = '';
    error('');
  };

  const show = cb => {
    pending = cb;
    const c = cfg();
    $('#auth-prefix-user').textContent = 'prefijo: ' + c.prefix;
    $('#auth-prefix-pass').textContent = 'prefijo: ' + c.prefix;
    $('#auth-user').placeholder = c.prefix + c.user;
    $('#auth-sub').textContent = useOAuth
      ? 'Usuario y contraseña con prefijo, y confirmación real con Gmail o GitHub.'
      : 'Usuario y contraseña con prefijo, y código de confirmación local.';
    $('#auth-choose').textContent = useOAuth ? 'CONFIRMÁ CON (OAUTH):' : 'CONFIRMÁ CON:';
    reset();
    box.classList.add('is-open');
    box.setAttribute('aria-hidden', 'false');
  };

  const hide = () => {
    box.classList.remove('is-open');
    box.setAttribute('aria-hidden', 'true');
  };

  const grant = () => {
    sessionStorage.setItem(SESSION, '1');
    const cb = pending;
    pending = null;
    hide();
    if (typeof cb === 'function') cb();
  };

  /* ¿Hay proveedores OAuth habilitados en Supabase? */
  async function init() {
    if (client) {
      try {
        const { data } = await client.auth.getSession();
        if (data && data.session) {
          sessionStorage.setItem(SESSION, '1');
          if (sessionStorage.getItem(PENDING) === '1') {
            sessionStorage.removeItem(PENDING);
            window.dispatchEvent(new Event('mundial:auth-ok'));
          }
        }
      } catch (e) { /* sin sesión */ }
      try {
        const r = await fetch(URL + '/auth/v1/settings', { headers: { apikey: KEY } });
        const j = await r.json();
        const ex = j.external || {};
        useOAuth = !!(ex.google || ex.github);
      } catch (e) { useOAuth = false; }
    }
    ready = true;
  }
  init();

  function requireAuth(cb) {
    if (sessionStorage.getItem(SESSION) === '1') { cb(); return; }
    if (!ready) { setTimeout(() => requireAuth(cb), 120); return; }
    if (client) {
      client.auth.getSession().then(({ data }) => {
        if (data && data.session) { sessionStorage.setItem(SESSION, '1'); cb(); }
        else show(cb);
      }).catch(() => show(cb));
    } else show(cb);
  }

  $('.auth-close', box).addEventListener('click', () => { hide(); pending = null; });
  box.addEventListener('click', e => { if (e.target === box) { hide(); pending = null; } });
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && box.classList.contains('is-open')) { hide(); pending = null; }
  });

  $('#auth-next').addEventListener('click', () => {
    const c = cfg();
    const u = $('#auth-user').value.trim();
    const p = $('#auth-pass').value.trim();
    if (!u.startsWith(c.prefix) || !p.startsWith(c.prefix)) {
      return error('El usuario y la contraseña deben empezar con ' + c.prefix);
    }
    if (u.slice(c.prefix.length) !== c.user || p.slice(c.prefix.length) !== c.pass) {
      return error('Credenciales incorrectas.');
    }
    error('');
    $('#auth-step1').classList.add('is-hidden');
    $('#auth-step2').classList.remove('is-hidden');
  });

  $$('.auth-provider', box).forEach(b => b.addEventListener('click', async () => {
    provider = b.dataset.provider === 'gmail' ? 'google' : 'github';
    $('#auth-provider-name').textContent = provider === 'google' ? 'GMAIL' : 'GITHUB';
    if (useOAuth && client) {
      sessionStorage.setItem(PENDING, '1');
      error('Redirigiendo a ' + $('#auth-provider-name').textContent + '...');
      const { error: err } = await client.auth.signInWithOAuth({
        provider,
        options: { redirectTo: location.href.split('#')[0] }
      });
      if (err) { sessionStorage.removeItem(PENDING); error('Error: ' + err.message); }
      return;
    }
    $('#auth-code-wrap').classList.remove('is-hidden');
    error('Confirmación local: ingresá el código de ' + $('#auth-provider-name').textContent + '.');
  }));

  $('#auth-confirm').addEventListener('click', () => {
    if (!provider) return error('Elegí Gmail o GitHub para continuar.');
    if ($('#auth-code').value.trim() !== cfg().code) return error('Código de confirmación incorrecto.');
    grant();
  });

  $('#auth-back').addEventListener('click', () => {
    $('#auth-code-wrap').classList.add('is-hidden');
    error('');
  });

  window.MundialAuth = {
    require: requireAuth,
    logout() {
      sessionStorage.removeItem(SESSION);
      if (client) client.auth.signOut();
    },
    isAuthed: () => sessionStorage.getItem(SESSION) === '1',
    isCloud: () => !!(client && useOAuth),
    client,
    getSession: () => client ? client.auth.getSession() : Promise.resolve({ data: { session: null } })
  };
})();
