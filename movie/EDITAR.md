# Cómo editar el portal cinematográfico

No hay build ni compilación: son archivos estáticos. Podés editar a mano o usar el panel de datos de la propia página.

## 1. Forma recomendada: panel «⚙ DATOS»

En la esquina inferior derecha hay un botón **⚙ DATOS**. Abrí:

- **CLUBES**: nombre y color de cada club.
- **JUGADORES**: nombre, club, posición, goles, asistencias, defensivas, atajadas y frase.
- **PARTIDOS**: fase, clubes (por índice, desde 0), goles, estado, fecha y sede.
- **NOTICIAS**: fecha, título y etiqueta.
- **ARCHIVO**: exportar/importar JSON y restablecer datos originales.

Los cambios se guardan con **GUARDAR Y RECARGAR** en `localStorage` (clave `azl-mundial-v1`). Se aplican al recargar: la tabla, los premios y los valores se recalculan solos.

> Importante: `localStorage` guarda en **ese navegador y ese equipo**. Si querés que lo vean todos los visitantes, hay que pasar a una base de datos (ver punto 5).

## 2. Mapa de archivos

| Archivo | Qué contiene |
|---|---|
| `index.html` | Estructura de las secciones |
| `css/movie.css` | Colores, tipografías, animaciones, responsive y panel de edición |
| `js/store.js` | Lectura/escritura de los datos guardados |
| `js/movie-data.js` | Contenido por defecto: hero, fases, premios, reglas, noticias |
| `../js/data.js` | Clubes, jugadores y fórmula de puntos (lo comparte el portal principal) |
| `js/movie.js` | Cursor, transiciones, slider, modales, formulario |
| `js/admin.js` | Panel de edición |

Orden de carga: `data.js` → `store.js` → `movie-data.js` → `movie.js` → `admin.js`. Ese orden permite que los datos guardados sobrescriban a los originales antes de calcular la tabla.

## 3. Editar a mano

### Colores
En `css/movie.css`:

```css
:root {
  --yellow: #ffff21;   /* principal */
  --pink:   #fe4972;
  --blue:   #5a49e9;
  --green:  #17e10a;
}
```

### Textos y contenido
En `js/movie-data.js`: `title`, `tagline`, `slides`, `episodes`, `format`, `bracket`, `matches`, `awards`, `news`, `marquee`.

### Clubes y jugadores
En `../js/data.js`:

```js
{ id: "club-17", name: "Azure Latch Nuevo", color: "#ff8800" }

{ id: "pj-17", name: "Nuevo Jugador", club: "club-17",
  pos: "Delantero", goles: 5, asist: 2, defensa: 1, atajadas: 0, msg: "Frase" }
```

Posiciones: `Delantero`, `Mediocampista`, `Defensa`, `Portero`.

## 4. Estado actual del reglamento

Las **reglas del Mundial todavía no están definidas**. La sección «Reglas» muestra un cartel de *REGLAS EN DEFINICIÓN* con los únicos datos confirmados: **5 vs. 5**, máximo 8 ligas, 16 clubes y eliminación directa.

Cuando haya reglamento oficial, cargalo en `js/movie-data.js`:

```js
rules: [
  { n: "01", t: "8 LIGAS", d: "Texto definitivo de la regla." },
  ...
],
rulesNote: null
```

Si `rules` tiene elementos, el sitio muestra las reglas en lugar del cartel de «en definición».

## 5. Pasar a datos compartidos (Supabase)

El formulario **Participar** ya usa una Edge Function de Supabase. Para que clubes, jugadores y partidos sean compartidos por todos:

1. Creá tablas `clubes`, `jugadores`, `partidos`, `noticias` en Supabase.
2. Activá RLS y usá solo la clave `anon` de lectura en el navegador.
3. En `store.js`, reemplazá `read()` por un `fetch` a Supabase y `write()` por una Edge Function con `service_role`.
4. Nunca expongas la `service_role` en el front.

También podés migrar a Cloudflare Workers + D1/KV, como el portal en vivo.

Mientras tanto, el esquema actual (localStorage + import/export JSON) sirve para armar y ajustar el torneo sin depender de ninguna cuenta.
