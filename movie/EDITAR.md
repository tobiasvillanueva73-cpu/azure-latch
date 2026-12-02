# Portal cinematográfico — datos públicos y administración

> **Modo actual: código fijo (sin OAuth).** Ingreso: `AL-admin` / `AL-mundial2026` → código `AL-2026`.
> Para que **GUARDAR Y PUBLICAR** escriba en Supabase sin Gmail/GitHub, pegar una vez
> `supabase-code-setup.sql` en Supabase → SQL Editor → Run. Si no, el panel guarda solo en el navegador.
> Las ligas participantes se nombran en **ADMINISTRACIÓN → LIGAS → NOMBRE**.

Todo afecta **solo** a `liga/movie/`. Todo lo usado tiene plan **gratuito**.

## 1. Setup único en Supabase (10 minutos)

1. Abrí `supabase-setup.sql` y pegalo en **Supabase → SQL Editor → New query → Run**. Crea la tabla `cine_state` con lectura pública y escritura solo para administradores autenticados. No toca las tablas del portal en vivo.
2. **Authentication → Providers**: activá **Google** y **GitHub** con los Client ID/Secret de:
   - Google Cloud Console → Credentials → OAuth client (tipo *Web application*).
   - GitHub → Settings → Developer settings → OAuth Apps → New OAuth App.
3. En ambas apps, la callback es:
   ```
   https://szgzwzmkopjabvymhzvo.supabase.co/auth/v1/callback
   ```
4. **Authentication → URL Configuration**:
   - Site URL: `http://127.0.0.1:8899`
   - Redirect URLs: `http://127.0.0.1:8899/movie/**`

Con eso el botón «Gmail/GitHub» hace **OAuth real** y el panel guarda en la nube. Los secretos quedan en Supabase; nunca se exponen en la página.

## 2. Cómo entrar

Menú ☰ → **ADMINISTRACIÓN**:

1. Usuario `AL-admin` / contraseña `AL-mundial2026` (prefijo `AL-`).
2. **Gmail** o **GitHub** → se abre el login real del proveedor → volvés al panel automáticamente.

Si los proveedores no están habilitados todavía, el panel usa la confirmación local con código `AL-2026` para que puedas seguir trabajando. Las credenciales se cambian en **CONFIGURACIÓN → ACCESO** (y siguen siendo locales, nunca públicas).

Para salir: **SALIR** en el panel.

## 3. Pestañas del panel

- **CLUBES**: nombre, liga a la que pertenece, color e imagen (URL). La liga se elige desde la lista de ligas y se muestra en el detalle del club. La imagen aparece en la tarjeta y en el detalle; si falla, vuelve a las iniciales.
- **JUGADORES**: nombre, club, posición, goles, asistencias, defensivas, atajadas y frase.
- **RESULTADOS**: fase, clubes, goles, estado, fecha y sede.
- **NOTICIAS**: fecha, título y etiqueta.
- **CONFIGURACIÓN**: textos, redes sociales, colores y credenciales de acceso.
- **ARCHIVO**: exportar/importar JSON y restablecer.

**GUARDAR Y PUBLICAR** escribe en Supabase (`cine_state`), así que todos los visitantes ven el cambio al recargar (o en menos de 60 s). Si no hay sesión, guarda en `localStorage` de ese navegador.

## 4. Flujo de datos

- `js/cloud.js` lee primero `cine_state` (datos publicados por el admin). Si no hay nada, lee las vistas públicas del portal en vivo (`clubes_valor`, `jugadores_ranking`, `matches`, `ligas_ranking`). Si no hay conexión, usa los archivos de respaldo.
- `js/auth.js` detecta si Google/GitHub están habilitados y elige OAuth real o código local.
- `js/store.js` aplica los cambios guardados localmente y la configuración visual.
- `js/admin.js` tiene el panel y el guardado.

El estado compartido se guarda como **un solo JSON** en `cine_state` (`id = 'principal'`), con `clubes`, `jugadores`, `resultados`, `noticias` y `config` (textos, redes y colores). Las credenciales de acceso **no** se guardan ahí.

## 5. Mapa de archivos

| Archivo | Qué contiene |
|---|---|
| `index.html` | Estructura y carga de scripts |
| `supabase-setup.sql` | SQL del setup único |
| `css/movie.css` | Colores, animaciones, panel y acceso |
| `js/config.js` | URL/clave pública y credenciales por defecto |
| `js/store.js` | Persistencia local |
| `js/movie-data.js` | Contenido de respaldo y menú |
| `js/cloud.js` | Sincronización pública |
| `js/auth.js` | OAuth real / acceso local |
| `js/admin.js` | Panel y guardado en Supabase |
| `js/movie.js` | Interacciones del sitio |
| `../js/data.js` | Clubes y jugadores de respaldo |

Orden de carga: supabase-js → `data.js` → `config.js` → `store.js` → `movie-data.js` → `movie.js` → `cloud.js` → `auth.js` → `admin.js`.

### Edición manual de respaldo

```css
:root {
  --yellow: #ffff21;
  --pink:   #fe4972;
  --blue:   #5a49e9;
  --green:  #17e10a;
}
```

```js
{ id: "club-17", name: "Azure Latch Nuevo", color: "#ff8800", logo_url: "https://.../escudo.png" }
{ id: "pj-17", name: "Nuevo Jugador", club: "club-17", pos: "Delantero",
  goles: 5, asist: 2, defensa: 1, atajadas: 0, msg: "Frase" }
```

## 6. Reglamento

Sigue en **REGLAS EN DEFINICIÓN** (5 vs. 5, máx. 8 ligas, 16 clubes, eliminación directa). Cuando esté listo, en `js/movie-data.js`:

```js
rules: [
  { n: "01", t: "8 LIGAS", d: "Texto definitivo." },
  ...
],
rulesNote: null
```
