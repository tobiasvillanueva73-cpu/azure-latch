/* ═══════════════════════════════════════════════════════════════════
   Puerta de acceso al panel de administración.
   Usuario + contraseña con prefijo, y confirmación por Gmail o GitHub.
   Para OAuth real hace falta un backend (ver EDITAR.md).
   ═══════════════════════════════════════════════════════════════════ */
(() => {
  'use strict';

  const SESSION = 'azl-admin-auth';
  const cfg = () => Object.assign(
    { prefix: 'AL-', user: 'admin', pass: 'mundial2026', code: 'AL-2026' },
    window.MUNDIAL_ADMIN_AUTH || {}
  );

  let pending = null;
  let provider = '';

  const box = document.createElement('div');
  box.className = 'auth-overlay';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `
    <div class="auth-card">
      <button type="button" class="auth-close" aria-label="Cerrar">×</button>
      <p class="auth-kicker">ACCESO RESTRINGIDO</p>
      <h2>ADMINISTRACIÓN</h2>
      <p class="auth-sub">Ingresá con tu usuario y contraseña con prefijo, luego confirmá tu identidad con Gmail o GitHub.</p>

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
        <p class="auth-choose">CONFIRMÁ CON:</p>
        <div class="auth-providers">
          <button type="button" class="auth-provider" data-provider="gmail">GMAIL</button>
          <button type="button" class="auth-provider" data-provider="github">GITHUB</button>
        </div>
        <div class="auth-code is-hidden" id="auth-code-wrap">
          <label>CÓDIGO DE CONFIRMACIÓN DE <b id="auth-provider-name"></b>
            <input type="text" id="auth-code" autocomplete="off" placeholder="Código enviado a tu correo">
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

  $('.auth-close', box).addEventListener('click', () => { hide(); pending = null; });
  box.addEventListener('click', e => { if (e.target === box) { hide(); pending = null; } });
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('is-open')) { hide(); pending = null; } });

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

  $$('.auth-provider', box).forEach(b => b.addEventListener('click', () => {
    provider = b.dataset.provider;
    $('#auth-provider-name').textContent = provider === 'gmail' ? 'GMAIL' : 'GITHUB';
    $('#auth-code-wrap').classList.remove('is-hidden');
    error('Confirmación solicitada. Ingresá el código enviado por ' + $('#auth-provider-name').textContent + '.');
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
    require(cb) {
      if (sessionStorage.getItem(SESSION) === '1') { cb(); return; }
      show(cb);
    },
    logout() {
      sessionStorage.removeItem(SESSION);
    },
    isAuthed() {
      return sessionStorage.getItem(SESSION) === '1';
    }
  };
})();
