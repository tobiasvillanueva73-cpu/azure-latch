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
    chips: ["8 LIGAS", "2 CLUBES POR LIGA", "16 CLUBES", "5 VS. 5", "15 JUGADORES MÁX."],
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

  /* Reglamento oficial traducido de Azure Latch League (documento AZLL).
     Las reglas 6v6 son las 5v5 con adiciones; el Mundial se juega 5 vs. 5. */
  rulesLink: "REGLAMENTO.md",
  rulesNote: null,
  rules: [
    { n: "01", t: "PRIORIDAD DEL ÁRBITRO", d: "El árbitro siempre tiene la última palabra. Si señala una infracción se asume cierta salvo clip en contrario. El fallo de los árbitros superiores es definitivo e inapelable." },
    { n: "02", t: "DEPORTIVIDAD", d: "No se permite toxicidad verbal ni por texto hacia otro equipo. Se admiten bromas ligeras. Los emotes dentro del juego no cuentan como toxicidad." },
    { n: "03", t: "CAMBIOS Y SUSTITUCIONES", d: "No se puede cambiar de estilo iniciada la ronda, ni incorporarse tarde. Los scrims pueden empezar 4v5 si ambos equipos lo acuerdan; no se permiten 3v5, 4v4 o menos salvo desconexión." },
    { n: "04", t: "REGULACIÓN DE ESTILOS", d: "No puede haber dos jugadores con el mismo estilo en un equipo, ni más de 3 estilos defensivos en cancha: Don (maestría), Aiku, Gagamaru, Kunigami y Reo." },
    { n: "05", t: "DESCANSOS", d: "Hasta 5 minutos de timeout por scrim tras un gol (unidad mínima de 1 minuto) y hasta 7 minutos durante el entretiempo. Son reglas flexibles si ambos equipos lo acuerdan." },
    { n: "06", t: "CAMBIO DE SERVIDOR", d: "Con problemas de ping se debe cambiar de servidor. Si no es posible y el equipo afectado prueba 3 veces ping de 100+, recibe compensación de Elo sin perder; sin pruebas, pierde Elo." },
    { n: "07", t: "CANALES DE VOZ", d: "Ambos equipos deben estar completamente presentes en los canales de voz oficiales, con un árbitro, para que el scrim sea oficial. No se permiten canales internos." },
    { n: "08", t: "FLUJO DEL PARTIDO", d: "Comenzado el scrim no hay pausas salvo timeouts. No respetar la regla puede derivar en pérdida por abandono, salvo acuerdo entre ambos equipos." },
    { n: "09", t: "CEGAR AL PORTERO", d: "Prohibido usar VFX del tiro para cegar o sacudir la pantalla del portero. Sí se permiten SFX. Tampoco se permite recolorizar VFX con mala fe ni confundir con el mastery Kaiser volley." },
    { n: "10", t: "PANTALLA NEGRA", d: "No se permite movimiento significativo durante la pantalla negra para reposicionarse: evitar un robo, superar la defensa o ganar terreno, por ejemplo." },
    { n: "11", t: "ABUSO DE AVATAR", d: "Prohibido ocultar el color del equipo, usar avatares indistinguibles de los compañeros o emotes que finjan habilidades como tiros o contraataques." },
    { n: "12", t: "CINEMÁTICAS ILEGALES", d: "Usar cinemáticas que no entregan la pelota para cancelar un movimiento de flujo o una cinemática en curso está prohibido." },
    { n: "13", t: "ABUSO DE BUGS", d: "Usar deliberadamente errores, fallos o mecánicas no previstas se considera abuso de bugs. Puede derivar en ban del juego si se repite." },
    { n: "14", t: "LIMITACIONES DE REO", d: "No se puede usar Copy para duplicar Defensive Stance o Reflex Tackle de un compañero en cancha. Si afecta el flujo, la pelota pasa al rival." },
    { n: "15", t: "DESPERTARES", d: "Una vez antes del tiempo extra y una vez después. En 6v6 pueden coincidir dos (tres con Gagamaru), sin dos flujos ofensivos ni dos defensivos simultáneos en el mismo equipo." },
    { n: "16", t: "AUTOGOL", d: "Prohibido si el equipo va ganando o empatando; permitido si va perdiendo. En tiempo extra se permiten autogoles especiales. Excepciones: 5 Stage Fake Volley y el autogol de Sae." },
    { n: "17", t: "GRANJA DE FLUJO", d: "Detener el avance para subir la barra de flujo con toques, cabezazos al muro o dribles aéreos abusivos. Se vacía toda la barra y el rival recibe la posesión." },
    { n: "18", t: "STALLING", d: "Extender la posesión para agotar el reloj sin buscar jugada. 5 segundos sin amenaza en cada 20 reinician el conteo. Solo una acción real de juego lo reinicia." },
    { n: "19", t: "FALSOS RECLAMOS", d: "Reclamar una detención o infracción sin evidencia. Se sanciona si se repite o si es claramente intencional la primera vez." },
    { n: "20", t: "SEGURIDAD DEL PORTERO", d: "Prohibido interceptar el pase del portero en las primeras ~3 casillas del área (cualquier movimiento de pase, no solo el lanzamiento). No aplica si salió del área." },
    { n: "21", t: "FUERA DE JUEGO", d: "Pase desde la mitad propia a un compañero en la mitad rival que no esté marcado. El marcado cubre 2 casillas en semicírculo hacia la portería contraria. Se evalúa al salir la pelota." },
    { n: "22", t: "GOALTENDING", d: "Prohibido usar movimientos defensivos para detener un tiro a puerta en las áreas señaladas. Se evalúa dónde y cuándo empieza la animación, no la entrada. El pseudogoaltending también es ilegal." },
    { n: "23", t: "QUÉ ES UN TIRO", d: "Movimiento o habilidad que envía la pelota en una dirección. Según la intención se clasifica como pase o tiro a puerta, aunque falle." },
    { n: "24", t: "PASE Y QUÍMICO", d: "Pase es todo tiro destinado a un compañero. Un químico es un pase a un compañero para que ejecute el tiro a puerta." },
    { n: "25", t: "TIRO A PUERTA", d: "Todo tiro destinado a la portería rival para anotar. Se clasifica por intención aunque no entre." },
    { n: "26", t: "MOVIMIENTO DEFENSIVO", d: "Cualquier habilidad diseñada para defender: detener, desviar, atrapar, redirigir o cancelar un tiro." },
    { n: "27", t: "PARADA DE TIRO", d: "Detener un tiro con otro tiro voleable es legal y no es goaltending, salvo el Neo Direct Shot de NEL." },
    { n: "28", t: "PORTERO Y GOALTEND", d: "El portero no puede abusar de su hitbox con defensivas dentro del arco. Si sale del área, se puede hacer goaltending en todo el mapa excepto el área física del arco." },
    { n: "29", t: "LISTA DE GOALTEND", d: "Nagi Trick, Slide Pass, Side Trap, Defensive Stance, Horrific Intercept, Zombie Walk, Reflex Tackle, Venom Trap, Diving Header, Scorpion Kick, Monster Leap, Justice Header, Neo Direct Shot, entre otros." },
    { n: "30", t: "ELO", d: "Se usa la fórmula original de Arpad Elo: E es el puntaje esperado, R y Ropp los Elo de ambos equipos, S vale 1 si gana y 0 si pierde, y K(R) es el factor de ajuste." },
    { n: "31", t: "CASTIGO: ÁRBITRO", d: "Desobediencia menor: sustitución forzada. Moderada: gol libre o victoria para el rival. Grave: ban temporal de scrims." },
    { n: "32", t: "CASTIGO: TOXICIDAD", d: "Infracción leve o moderada: acciones moderadoras y posible sustitución. Grave: medidas moderadoras y ban de scrims." },
    { n: "33", t: "CASTIGO: CEGAR Y CINEMÁTICAS", d: "Cegar con VFX, abusar de la pantalla negra o usar cinemáticas de forma ilegal: posesión para el rival y devolución del movimiento desperdiciado." },
    { n: "34", t: "CASTIGO: DESPERTAR Y GRANJA", d: "Despertar ilegal: se cancela y el rival recibe la posesión. Granja de flujo: se vacía toda la barra y el rival recibe la posesión." },
    { n: "35", t: "CASTIGO: STALLING", d: "Posesión para el rival y se añade al reloj el tiempo perdido. En los últimos 40 segundos se compensa el triple; si se repite, el partido se anula." },
    { n: "36", t: "CASTIGOS VARIOS", d: "Seguridad del portero y falsos reclamos: posesión para el rival. Offside: tiro libre indirecto desde donde se recibió el pase." },
    { n: "37", t: "CASTIGO: GOALTENDING", d: "Tiro libre directo desde donde se realizó el tiro. Si la infracción deriva en gol, se anula. En tiempo extra se juega una ronda extra con posesión para el rival." },
    { n: "38", t: "TIROS LIBRES", d: "Directo por goaltend, indirecto por offside. El portero debe estar sobre la línea y solo puede lanzarse hacia los lados; puede moverse cuando la pelota deja los pies del tirador." },
    { n: "39", t: "SEÑAL DEL TIRO LIBRE", d: "El portero silba que está listo y el tirador confirma dentro de los 2 segundos; luego tiene 2 segundos para iniciar el tiro. También pueden acordar otra señal con el árbitro." },
    { n: "40", t: "FLUJO EN TIROS LIBRES", d: "El portero puede usar habilidades de flujo para atajar (no solo Gagamaru) y el tirador puede usar un tiro de flujo." },
    { n: "41", t: "POSICIÓN DEL TIRO LIBRE", d: "Si la infracción es dentro del área penal, el tiro libre se ejecuta desde cualquier posición salvo el área. Si se ejecuta desde posición incorrecta, se anula." },
    { n: "42", t: "MOVIMIENTOS PERMITIDOS", d: "Multi-toque como Pivot Shot o Windmill está permitido salvo que sea exclusivo de Ultimate. Elevar el balón para activar movimientos está prohibido. Mach Cut-in de Chigiri no vale en tiros libres." },
    { n: "43", t: "DIRECTO E INDIRECTO", d: "El directo no obliga a tirar: se puede pasar. El indirecto no otorga posesión: no se puede driblar desde él. El indirecto se intercepta recién tras pasar 1 casilla." },
    { n: "44", t: "REPETIR TIRO LIBRE", d: "Si un defensor comete goaltend ilegal por accidente, se repite. Si se repite en el mismo partido, queda sustituido el resto del scrim. Si el portero demora, se otorga gol libre." },
    { n: "45", t: "NOTAS FINALES", d: "Todo jugador acepta estas reglas al participar. Lo no prohibido se evalúa con sentido común. Dudas a @capybread en Discord." }
  ],

  intro: {
    lead: "2026. Una sola corona. Dieciséis clubes.",
    cols: [
      "Ocho ligas. Dieciséis clubes. Cinco contra cinco. Un solo campeón. El Mundial de Ligas reúne a las mejores comunidades de Azure Latch en un torneo donde cada gol, cada asistencia y cada atajada construyen la historia.",
      "Los capitanes lideran plantillas de hasta quince jugadores. La preparación dura dos semanas y después no hay vuelta atrás: quien pierde, queda fuera.",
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
