# Portal cinematográfico — datos y administración

Todo lo que se describe acá afecta **solo** a `liga/movie/` (http://127.0.0.1:8899/movie/).

## 1. Cómo entrar a Administración

El panel ya no tiene botón flotante. En el menú (☰) hay una opción **ADMINISTRACIÓN**.

Al hacer clic aparece una puerta de acceso:

1. **Usuario y contraseña con prefijo.** Por defecto el prefijo es `AL-`, así que se ingresa `AL-admin` y `AL-mundial2026`.
2. **Confirmación por Gmail o GitHub.** Elegí uno e ingressá el código de confirmación (`AL-2026` por defecto).

Los valores por defecto están en `js/config.js` (`MUNDIAL_ADMIN_AUTH`) y se pueden cambiar desde la pestaña **CONFIGURACIÓN → ACCESO**.

La sesión queda activa en `sessionStorage` mientras la pestaña esté abierta.

> Esto es una puerta local, **no OAuth real**. Un login de Gmail/GitHub de verdad requiere Client ID/Secret y un backend que complete el callback. Si me das esas credenciales o un endpoint, conecto el botón real.

## 2. Pestañas del panel

- **CLUBES**: nombre, color e **imagen del club (URL)**. La imagen se muestra en la tarjeta y en el detalle.
- **JUGADORES**: nombre, club, posición, goles, asistencias, defensivas, atajadas y frase.
- **RESULTADOS**: fase, clubes, goles, estado, fecha y sede.
- **NOTICIAS**: fecha, título y etiqueta.
- **CONFIGURACIÓN**:
  - Textos principales (etiqueta, título, descripción, fecha, bandas).
  - **Redes sociales** (nombre y link, con agregar/quitar).
  - **Colores** del sitio (amarillo, rosa, azul, verde).
  - **Acceso** (prefijo, usuario, contraseña y código).
- **ARCHIVO**: exportar/importar JSON y restablecer datos originales.

Guardás con **GUARDAR Y RECARGAR**.

### Importante sobre lapublicación

Los cambios del panel se guardan en `localStorage` de **ese navegador**. Sirven para preparar/probar, pero **no se publican para todos**.

La lectura pública sí funciona: el sitio toma los datos de Supabase (ver punto 3). Para escribir en la nube desde el panel hace falta una Edge Function con `service_role` en Supabase; el front la llamaría con `fetch`. No expongas la `service_role` en el navegador.

## 3. Datos públicos

Fuentes (configuración en `js/config.js`, clave publishable):

- `clubes_valor` → clubes, escudo (`logo_url`), valor y estadísticas.
- `jugadores_ranking` → jugadores y estadísticas.
- `matches` → resultados.
- `ligas_ranking` → ligas.

`js/cloud.js` sincroniza cada 60 segundos y muestra el estado al final del footer. Si no hay conexión, usa los datos de respaldo de `js/data.js` y `js/movie-data.js`.

Si hay cambios guardados localmente, el sitio respeta esos cambios en ese navegador y no sobrescribe con los públicos.

## 4. Mapa de archivos

| Archivo | Qué contiene |
|---|---|
| `index.html` | Estructura de secciones |
| `css/movie.css` | Colores, tipografías, animaciones, panel y acceso |
| `js/config.js` | Supabase + credenciales del panel |
| `js/store.js` | Persistencia local y aplicación de configuración |
| `js/movie-data.js` | Contenido por defecto y menú (incluye ADMINISTRACIÓN) |
| `js/cloud.js` | Lectura pública desde Supabase |
| `js/auth.js` | Puerta de acceso del panel |
| `js/admin.js` | Panel de edición |
| `js/movie.js` | Interacciones del sitio |
| `../js/data.js` | Datos de respaldo: clubes y jugadores |

Orden de carga: `data.js` → `config.js` → `store.js` → `movie-data.js` → `movie.js` → `cloud.js` → `auth.js` → `admin.js`.

### Editar a mano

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

{ id: "pj-17", name: "Nuevo Jugador", club: "club-17",
  pos: "Delantero", goles: 5, asist: 2, defensa: 1, atajadas: 0, msg: "Frase" }
```

Posiciones: `Delantero`, `Mediocampista`, `Defensa`, `Portero`.

## 5. Reglamento

Las reglas todavía no están definidas: se muestra **REGLAS EN DEFINICIÓN** con los datos confirmados (**5 vs. 5**, máximo 8 ligas, 16 clubes, eliminación directa).

Cuando esté listo, en `js/movie-data.js`:

```js
rules: [
  { n: "01", t: "8 LIGAS", d: "Texto definitivo." },
  ...
],
rulesNote: null
```

Si `rules` tiene elementos, el cartel desaparece y se muestran las reglas.
