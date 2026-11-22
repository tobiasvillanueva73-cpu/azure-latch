/* ═══════════════════════════════════════════════════════════════════
   MUNDIAL DE LIGAS — Datos del portal cinematográfico
   Todo el contenido editable está acá. Recargá y listo.
   ═══════════════════════════════════════════════════════════════════ */

const LIGA = window.LigaData || { clubs: [], players: [] };

const clubById = id => LIGA.clubs.find(c => c.id === id) || { name: "—", color: "#5a49e9" };
const f = (LIGA.form || { goles: 1, asistencias: 1, accionesDefensivas: .5, atajadas: 1 });

const playerPts = p => {
  const ata = p.atajadas || 0;
  const gk = p.pos === "Portero" ? ata * 1.4 : ata;
  const bonus = { Portero: 2, Delantero: 2, Defensa: 1, Mediocampista: 1 }[p.pos] || 0;
  return Math.round(p.goles * f.goles + p.asist * f.asistencias + p.defensa * f.accionesDefensivas + gk + bonus);
};

const players = LIGA.players.map(p => ({ ...p, clubName: clubById(p.club).name, clubColor: clubById(p.club).color, pts: playerPts(p) }));

const standings = LIGA.clubs.map((club, i) => {
  const roster = players.filter(p => p.club === club.id);
  return {
    rank: i + 1,
    club: club.name,
    short: club.name.replace("Azure Latch ", ""),
    color: club.color,
    goles: roster.reduce((a, p) => a + p.goles, 0),
    asist: roster.reduce((a, p) => a + p.asist, 0),
    def: roster.reduce((a, p) => a + p.defensa, 0),
    ata: roster.reduce((a, p) => a + p.atajadas, 0),
    pts: 0
  };
}).map(s => ({ ...s, pts: Math.round(s.goles * f.goles + s.asist * f.asistencias + s.def * f.accionesDefensivas + s.ata * f.atajadas + ((f.posBonus || {})[s.rank] || 0)) }))
  .sort((a, b) => b.pts - a.pts)
  .map((s, i) => ({ ...s, rank: i + 1 }));

window.MundialData = {
  brand: "AZURE LATCH",
  eyebrow: "MUNDIAL DE LIGAS · 2026",
  title: "EL MUNDO<br>NECESITA UN <em>GANADOR.</em>",
  tagline: "Las mejores ligas compiten por una sola corona. Cada club, cada jugador y cada resultado construyen la historia del Mundial.",
  date: "2026 · ESTRENO MUNDIAL",
  counters: [
    { value: 8, label: "LIGAS" },
    { value: 16, label: "CLUBES" },
    { value: 15, label: "PARTIDOS" },
    { value: players.length, label: "JUGADORES" }
  ],

  nav: [
    { label: "TOP", href: "#top", group: "PORTAL" },
    { label: "FORMATO", href: "#formato", group: "PORTAL" },
    { label: "LIGAS", href: "#ligas", group: "PORTAL" },
    { label: "CLUBES", href: "#clubes", group: "PORTAL" },
    { label: "ELIMINATORIAS", href: "#fases", group: "PORTAL" },
    { label: "CLASIFICACIÓN", href: "#clasificacion", group: "PORTAL" },
    { label: "PARTIDOS", href: "#partidos", group: "PORTAL" },
    { label: "ESTADÍSTICAS", href: "#jugadores", group: "COMPETENCIA" },
    { label: "PREMIOS", href: "#premios", group: "COMPETENCIA" },
    { label: "PARTICIPAR", href: "#participar", group: "COMPETENCIA" },
    { label: "REGLAS", href: "#reglas", group: "COMPETENCIA" },
    { label: "CAMPEÓN", href: "#campeon", group: "COMPETENCIA" },
    { label: "ADMINISTRACIÓN", href: "#", group: "COMPETENCIA", admin: true }
  ],

  socials: [
    { label: "DISCORD", href: "https://discord.gg/azure-latch" },
    { label: "INSTAGRAM", href: "https://instagram.com/azure_latch" },
    { label: "X / TWITTER", href: "https://twitter.com/azure_latch" }
  ],

  /* Slider principal: las tres fases del torneo */
  slides: [
    {
      num: "Q1", name: "OCTAVOS", sub: "EL PRIMER GOLPE",
      line: "16 clubes. 8 partidos. No hay segunda oportunidad.",
      color: "#5a49e9", badge: "FASE 01 / 16 CLUBES",
      stats: [{ k: "CLUBES", v: "16" }, { k: "PARTIDOS", v: "8" }, { k: "CLASIFICADOS", v: "8" }]
    },
    {
      num: "Q2", name: "SEMIFINALES", sub: "DONDE CAEN LOS GIGANTES",
      line: "Cuatro equipos, dos llaves y una sola oportunidad.",
      color: "#fe4972", badge: "FASE 02 / 4 CLUBES",
      stats: [{ k: "CLUBES", v: "8" }, { k: "PARTIDOS", v: "4" }, { k: "FINALISTAS", v: "2" }]
    },
    {
      num: "Q3", name: "LA FINAL", sub: "UN SOLO CAMPEÓN",
      line: "Todo se decide en noventa minutos. El mejor club se corona.",
      color: "#17e10a", badge: "FASE 03 / 2 CLUBES",
      stats: [{ k: "CLUBES", v: "2" }, { k: "PARTIDOS", v: "1" }, { k: "CAMPEÓN", v: "1" }]
    }
  ],

  /* Fases narradas estilo episodios */
  episodes: [
    {
      id: "q1", num: "Q1", name: "OCTAVOS DE FINAL", tag: "01 / EL PRIMER GOLPE",
      desc: "Los 16 clubes entran a la arena. Solo 8 sobreviven.",
      story: "En un mundo donde cada liga tiene su propia forma de jugar, comienza el Mundial. Los favoritos chocan contra los debutantes, las estadísticas se rompen y nadie sabe quién será el último en quedar parado. El primer resultado define el tono de todo el torneo.",
      scenes: ["El sorteo", "Primer gol", "La sorpresa", "Invicto"],
      stats: [{ k: "CLUBES", v: "16" }, { k: "PARTIDOS", v: "8" }, { k: "CLASIFICADOS", v: "8" }]
    },
    {
      id: "q2", num: "Q2", name: "SEMIFINALES", tag: "02 / DONDE CAEN LOS GIGANTES",
      desc: "Los elegidos se enfrentan. La tabla ya no perdona.",
      story: "Cuatro clubes, dos llaves y una sola oportunidad. Las semifinales revelan quién tuvo una temporada de suerte y quién construyó un equipo para ganar. Las asistencias valen oro, las atajadas cambian partidos y la posición en la cancha define cada decisión.",
      scenes: ["La noche", "Duelo táctico", "Atajada imposible", "Último pase"],
      stats: [{ k: "CLUBES", v: "8" }, { k: "PARTIDOS", v: "4" }, { k: "FINALISTAS", v: "2" }]
    },
    {
      id: "q3", num: "Q3", name: "LA FINAL", tag: "03 / UN SOLO CAMPEÓN",
      desc: "Todo se decide en un partido. El mejor club se corona.",
      story: "La final es el momento que todos esperaban. Dos clubes, un trofeo y una temporada entera de goles, asistencias, acciones defensivas y atajadas resumida en noventa minutos. Cuando el reloj llega a cero, solo queda un nombre en la cima: el mejor club de Azure Latch.",
      scenes: ["Llegada", "Himno", "Gol decisivo", "El título"],
      stats: [{ k: "CLUBES", v: "2" }, { k: "PARTIDOS", v: "1" }, { k: "CAMPEÓN", v: "1" }]
    }
  ],

  format: {
    chips: ["8 LIGAS", "2 CLUBES POR LIGA", "16 CLUBES", "5 VS. 5", "11 JUGADORES MÁX."],
    steps: [
      { n: "1", t: "INSCRIPCIÓN", d: "Las ligas con al menos 200 miembros en su servidor de Discord envían su invitación en la sección Participar." },
      { n: "2", t: "PREPARACIÓN · 2 SEMANAS", d: "Cada liga elige a sus mejores jugadores, organiza sus 2 equipos, elige capitanes y confirma las plantillas." },
      { n: "3", t: "OCTAVOS DE FINAL", d: "Los 16 clubes se enfrentan en partidos de 5 vs. 5. Quien pierde queda eliminado." },
      { n: "4", t: "CUARTOS DE FINAL", d: "Quedan 8 clubes." },
      { n: "5", t: "SEMIFINALES", d: "Quedan 4 clubes." },
      { n: "6", t: "FINAL", d: "Dos clubes, un solo campeón." }
    ]
  },

  leagues: [
    { name: "LIGA 01", invite: "https://discord.gg/2etfvNDMr" },
    { name: "LIGA 02", invite: "https://discord.gg/prodigyleague" },
    { name: "LIGA 03", invite: "https://discord.gg/ZEdVYxuZn" },
    { name: "LIGA 04", invite: "https://discord.gg/PM6z2vmWK" },
    { name: "LIGA 05", invite: "https://discord.gg/MDtY6wtrv" },
    { name: "LIGA 06", invite: "https://discord.gg/XSjbwYaZT" },
    { name: "LIGA 07", invite: "https://discord.gg/tbdavEYkq" },
    { name: "LIGA 08", invite: "" }
  ],

  clubs: LIGA.clubs.map((c, i) => ({ ...c, seed: i + 1, short: c.name.replace("Azure Latch ", "") })),
  players,
  standings,

  bracket: [
    { round: "OCTAVOS", pairs: [[0, 15], [1, 14], [2, 13], [3, 12], [4, 11], [5, 10], [6, 9], [7, 8]] },
    { round: "CUARTOS", pairs: [[0, 1], [2, 3], [4, 5], [6, 7]] },
    { round: "SEMIFINALES", pairs: [[0, 1], [2, 3]] },
    { round: "FINAL", pairs: [[0, 1]] }
  ],

  matches: [
    { id: "m1", stage: "OCTAVOS", a: 0, b: 15, sa: 4, sb: 1, status: "FINALIZADO", date: "2026.11.08", venue: "ARENA AL · 01" },
    { id: "m2", stage: "OCTAVOS", a: 1, b: 14, sa: 2, sb: 2, status: "FINALIZADO", date: "2026.11.08", venue: "ARENA AL · 02" },
    { id: "m3", stage: "OCTAVOS", a: 2, b: 13, sa: 3, sb: 0, status: "FINALIZADO", date: "2026.11.09", venue: "ARENA AL · 03" },
    { id: "m4", stage: "CUARTOS", a: 4, b: 11, sa: 5, sb: 2, status: "EN JUEGO", date: "2026.11.14", venue: "ARENA AL · 04" },
    { id: "m5", stage: "SEMIFINAL", a: 0, b: 2, sa: 0, sb: 0, status: "PROGRAMADO", date: "2026.11.20", venue: "ESTADIO CENTRAL" },
    { id: "m6", stage: "FINAL", a: null, b: null, sa: 0, sb: 0, status: "POR DEFINIR", date: "2026.12.06", venue: "ESTADIO CENTRAL" }
  ],

  awards: [
    { n: "01", tag: "ATAQUE", t: "GOLEADOR", d: "El jugador con más goles.", key: "goles" },
    { n: "02", tag: "VISIÓN", t: "ASISTIDOR", d: "El jugador con más asistencias.", key: "asist" },
    { n: "03", tag: "DEFENSA", t: "GUARDIÁN", d: "El jugador con más atajadas.", key: "atajadas" },
    { n: "04", tag: "IMPACTO", t: "MVP", d: "Reconocimiento al rendimiento global.", key: "pts" },
    { n: "05", tag: "MURALLA", t: "MEJOR DEFENSOR", d: "El jugador con más acciones defensivas.", key: "defensa" }
  ],

  news: [
    { date: "2026.11.17", title: "La fase final comienza: ya hay semifinalistas definidos.", tag: "MUNDIAL" },
    { date: "2026.11.14", title: "Las plantillas de las 8 ligas quedaron confirmadas.", tag: "LIGAS" },
    { date: "2026.11.10", title: "El sistema de puntos del Mundial, explicado paso a paso.", tag: "REGLAS" }
  ],

  /* El reglamento completo todavía no fue confirmado por la organización. */
  rules: [],
  rulesNote: {
    title: "REGLAS EN DEFINICIÓN",
    text: "Las reglas definitivas del Mundial de Ligas todavía no están publicadas. Esta sección se actualizará cuando la organización confirme el reglamento completo.",
    draft: [
      { k: "FORMATO", v: "Eliminación directa" },
      { k: "PARTIDOS", v: "5 vs. 5" },
      { k: "LIGAS", v: "Máximo 8" },
      { k: "CLUBES", v: "16" }
    ]
  },

  intro: {
    lead: "2026. Una sola corona. Dieciséis clubes.",
    cols: [
      "Ocho ligas. Dieciséis clubes. Cinco contra cinco. Un solo campeón. El Mundial de Ligas reúne a las mejores comunidades de Azure Latch en un torneo donde cada gol, cada asistencia y cada atajada construyen la historia.",
      "Los capitanes lideran plantillas de hasta once jugadores. La preparación dura dos semanas y después no hay vuelta atrás: quien pierde, queda fuera.",
      "El recorrido termina en una final única. Dos clubes, noventa minutos y un nombre grabado para siempre en la cima del Mundial."
    ]
  },

  marquee: "UNA SOLA CORONA · 8 LIGAS · 16 CLUBES · 5 VS. 5 · UN SOLO CAMPEÓN · "
};

/* Los datos guardados desde el panel de edición (si existen) sobrescriben los valores por defecto */
if (window.__savedExtra && typeof window.__savedExtra === 'object') {
  Object.assign(window.MundialData, window.__savedExtra);
}
if (window.__savedConfig && typeof window.__savedConfig === 'object') {
  const c = window.__savedConfig;
  ['eyebrow', 'title', 'tagline', 'date', 'marquee'].forEach(k => {
    if (c[k] != null) window.MundialData[k] = c[k];
  });
  if (Array.isArray(c.socials) && c.socials.length) window.MundialData.socials = c.socials;
}

/* Helpers exportados para los módulos de UI */
window.MundialUtils = { clubById, playerPts };
