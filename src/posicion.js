/* ============ POSICIONES (v1.1, etapa 4: el primer módulo nuevo) ============
   Jugar contra el motor desde una posición que llega en un link, que es como
   el profe manda los ejercicios: `…/#fen=<FEN>` (con espacios, `%20`, `+` o
   `_`, que es como los escribe lichess), y opcionales `&nivel=1..8` y
   `&color=w|b`. Sin `color`, Juan juega con el que mueve. Y `&objetivo=ganar|tablas`
   (v1.32): lo que el profe pide de esa posición. Es una pantalla
   propia (`VISTA = "posicion"`), con el mismo tablero de la Partida
   (`dibujar`) pero sin nada del análisis: tocar la pieza, tocar adónde, y el
   motor contesta. TRASPASO.md, §7, v1.1. */

/* EL NIVEL. Stockfish con "Skill Level" (0–20) y una profundidad tope que
   crecen juntos: con la habilidad sola, a profundidad 16 el nivel 1 igual ve
   las tácticas cortas, y con la profundidad sola juega siempre la mejor que
   ve. Ocho escalones, como lichess. */
const NIVELES = [
  { skill: 0, prof: 1 }, { skill: 3, prof: 2 }, { skill: 6, prof: 3 }, { skill: 9, prof: 5 },
  { skill: 12, prof: 7 }, { skill: 15, prof: 9 }, { skill: 18, prof: 12 }, { skill: 20, prof: 16 },
];
let POS = null;          /* { inicial, fens, sans, ucis, yo, desde, error } */
let MOTOR_POS = null;    /* un motor propio: el "Skill Level" no se cruza con el análisis */
let PENSANDO = 0;        /* turno del motor en curso; cambiar la posición lo invalida */
let PEDIDO_POS = null;   /* la promesa del `go` que está corriendo */

/* el FEN del link, completo y normalizado, o null si no hay `fen=` */
function fenDelLink(h) {
  const m = /(?:^#|&)fen=([^&]*)/.exec(h || "");
  if (!m) return null;
  let f;
  try { f = decodeURIComponent(m[1].replace(/\+/g, " ")); } catch (e) { f = m[1]; }
  const p = f.replace(/_/g, " ").trim().split(/\s+/);
  const def = ["", "w", "-", "-", "0", "1"];
  while (p.length < 6) p.push(def[p.length]);
  return p.slice(0, 6).join(" ");
}
const paramDelLink = (h, k) => { const m = new RegExp(`[#&]${k}=([^&]*)`).exec(h || ""); return m ? m[1] : null; };
/* EL OBJETIVO DEL LINK (v1.32, etapa 4): `ganar` o `tablas`, nada más
   (contra la máquina y sin reloj, ganar es dar mate: no son dos objetivos,
   revisor de ajedrez y Juan, 26-nov). Lo que no se entiende se ignora: la
   posición se juega igual, sin objetivo. */
/* EL RELOJ (etapa 4, "Jugar con reloj"; Juan, 7-dic: "me parece algo
   lógico, hasta obvio"). Una cadencia es { base, inc } en milisegundos,
   como "5+3" de lichess: minutos y segundos de incremento. `reloj=5+3` en
   el link (también `5%2B3`, `5_3` o `5 3`, porque el `+` de un link se
   suele leer como espacio), `reloj=no` para sin reloj. Lo que no se
   entiende es null: se usa el elegido en Nueva partida. */
const CADENCIAS = ["no", "3+2", "5+3", "10+0", "10+5", "15+10", "30+0"];
function cadenciaDe(t) {
  if (t == null) return null;
  let x = String(t);
  try { x = decodeURIComponent(x); } catch (e) { /* tal cual */ }
  x = x.trim().toLowerCase();
  if (x === "no" || x === "sin") return "no";
  const m = /^(\d{1,3})(?:[+ _](\d{1,2}))?$/.exec(x);
  if (!m || +m[1] < 1 || +m[1] > 180) return null;
  return { base: +m[1] * 60000, inc: (+m[2] || 0) * 1000 };
}
const relojDelLink = h => cadenciaDe(paramDelLink(h, "reloj"));
/* "5+3" de una cadencia, para el link, el select y el texto del profe */
const textoCadencia = r => r ? r.base / 60000 + "+" + r.inc / 1000 : "no";
/* LO QUE MUESTRA EL RELOJ: "4:51", "1:02:30" con una hora o más, y con la
   décima debajo de 10 segundos ("0:08.4"), como lichess: ahí cada décima
   cuenta. Para abajo, nunca menos de 0. */
function textoReloj(ms) {
  ms = Math.max(0, ms);
  if (ms < 10000) return "0:0" + Math.floor(ms / 1000) + "." + Math.floor(ms / 100) % 10;
  const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = String(s % 60).padStart(2, "0");
  return h ? h + ":" + String(m).padStart(2, "0") + ":" + ss : m + ":" + ss;
}
/* CUÁNTO PIENSA EL MOTOR CON RELOJ: un treintavo de lo que le queda más
   casi todo el incremento, nunca más de un cuarto de lo que le queda ni
   menos de una décima. Es un tope (`go depth N movetime T`): el nivel
   sigue siendo su profundidad, y el reloj solo lo corta cuando apura. */
const tiempoDelMotor = (queda, inc) => Math.max(100, Math.min(queda / 4, queda / 30 + inc * 0.8));
/* SI AL QUE LE QUEDA TIEMPO LE ALCANZA PARA DAR MATE (FIDE 6.9: tablas
   solo si no hay ninguna serie de jugadas legales que termine en mate,
   aunque el rival tenga que ayudar; revisor de ajedrez, v1.66). Sin buscar
   el mate de ayuda, por material: con el rey solo, no; con rey y un
   caballo, solo si al otro le queda algo más que rey y damas (un peón o
   una pieza que le tape la salida a su rey); con rey y alfiles de un solo
   color, solo si al otro le queda un peón, un caballo o un alfil del otro
   color; con cualquier otra cosa (un peón, una torre, una dama, dos
   caballos, caballo y alfil, alfiles de los dos colores), sí. Testigos de
   cada rama en `npm test`. `fen`, la posición; `lado`, el que ganaría. */
function puedeDarMate(fen, lado) {
  const filas = fen.split(" ")[0].split("/"), mias = [], suyas = [];
  filas.forEach((f, r) => { let c = 0; for (const ch of f) { if (/\d/.test(ch)) { c += +ch; continue; }
    const p = { t: ch.toLowerCase(), color: (r + c) % 2 }; ((ch === ch.toUpperCase()) === (lado === "w") ? mias : suyas).push(p); c++; } });
  const m = mias.filter(p => p.t !== "k"), o = suyas.filter(p => p.t !== "k");
  if (!m.length) return false;
  if (m.length === 1 && m[0].t === "n") return o.some(p => p.t !== "q");
  if (m.every(p => p.t === "b") && m.every(p => p.color === m[0].color))
    return o.some(p => p.t === "p" || p.t === "n" || (p.t === "b" && p.color !== m[0].color));
  return true;
}
/* LA CADENCIA ELEGIDA en Nueva partida, para las que arrancan sin
   `reloj=` en el link; de fábrica, sin reloj (como se jugaba hasta acá) */
let RELOJ_POS = "no";
try { const v = localStorage.getItem("relojPos"); if (v && cadenciaDe(v)) RELOJ_POS = v; } catch (e) { /* incógnito */ }
/* EL RELOJ DE UNA PARTIDA: `tiempos[i]` es lo que tenía cada uno al
   llegar a la posición `fens[i]` (Deshacer corta las dos listas juntas);
   el que mueve lleva además `gastado` (lo pensado antes de una pausa) y
   corre desde `relojDesde`. La primera jugada de cada lado no gasta
   (como lichess: el reloj arranca con la segunda). */
function arrancarReloj(P, r) {
  P.reloj = r && typeof r === "object" ? { base: r.base, inc: r.inc } : null;
  P.tiempos = P.reloj ? [{ w: P.reloj.base, b: P.reloj.base }] : [];
  P.gastado = 0; P.relojDesde = null; P.porTiempo = null;
}
function quedaReloj(lado) {
  const t = POS.tiempos[POS.tiempos.length - 1][lado];
  if (lado !== fenPos().split(" ")[1]) return t;
  return t - (POS.gastado || 0) - (POS.relojDesde != null ? performance.now() - POS.relojDesde : 0);
}
/* lo que tiene cada uno después de que `lado` mueve: lo que le quedaba
   más el incremento */
function anotarReloj(lado) {
  if (!POS.reloj) return;
  const t = Object.assign({}, POS.tiempos[POS.tiempos.length - 1]);
  if (POS.ucis.length >= 2) t[lado] = Math.max(0, quedaReloj(lado)) + POS.reloj.inc;
  POS.tiempos.push(t); POS.gastado = 0; POS.relojDesde = null;
}
/* lo guardado de una partida a medias (`cadencia`, para no confundirla
   con el `reloj` de las partidas de chess.com), validado (`posDeDatos`): un reloj
   que no cierra con las jugadas vuelve entero a cada lado */
function relojDeDatos(d, n) {
  const ok = x => Number.isFinite(x) && x >= 0;
  const c = d.cadencia, r = c && ok(c.base) && c.base > 0 && ok(c.inc) ? { base: c.base, inc: c.inc } : null;
  if (!r) return { reloj: null, tiempos: [], gastado: 0, relojDesde: null, porTiempo: null };
  const bien = Array.isArray(d.tiempos) && d.tiempos.length === n + 1 && d.tiempos.every(t => t && ok(t.w) && ok(t.b));
  return { reloj: r, tiempos: bien ? d.tiempos.map(t => ({ w: t.w, b: t.b })) : Array.from({ length: n + 1 }, () => ({ w: r.base, b: r.base })),
           gastado: bien && ok(d.gastado) ? d.gastado : 0, relojDesde: null, porTiempo: d.porTiempo === "w" || d.porTiempo === "b" ? d.porTiempo : null };
}
/* SI EL RELOJ CORRE: con la partida en juego, desde la segunda jugada, y
   solo con la pantalla a la vista: salir de Posiciones, cambiar de
   pestaña o bloquear el celu lo frena (es contra una máquina, que no
   espera a nadie; recargar o volver lo sigue donde estaba). Mirando atrás
   corre igual: la partida sigue. `RELOJ_FIN` lo deja `pintarPosicion`,
   para no rearmar la partida diez veces por segundo. */
let RELOJ_FIN = false;
/* con el momento crítico abierto, el de Juan se frena: pensar en voz alta
   no le cuesta la partida (revisor de ajedrez). Solo si es el de ESTA
   posición, la misma guarda de `criticoAca` (sin su `finPos`, que acá
   correría diez veces por segundo): Deshacer con la caja abierta deja
   `POS.critico` viejo y el reloj quedaba frenado para siempre */
const relojCorre = () => !!(POS && POS.reloj && !POS.error && !RELOJ_FIN && POS.ucis.length >= 2 && !(POS.critico && POS.critico === clavePista()) && VISTA === "posicion" && !document.hidden);
function tictac() {
  if (!POS || !POS.reloj) return;
  const debe = relojCorre(), ahora = performance.now();
  if (debe && POS.relojDesde == null) POS.relojDesde = ahora;
  if (!debe && POS.relojDesde != null) { POS.gastado = (POS.gastado || 0) + ahora - POS.relojDesde; POS.relojDesde = null; }
  const toca = fenPos().split(" ")[1];
  if (debe && quedaReloj(toca) <= 0) return seAcaboElTiempo(toca);
  pintarReloj();
}
function seAcaboElTiempo(lado) {
  POS.gastado = POS.tiempos[POS.tiempos.length - 1][lado]; POS.relojDesde = null;
  POS.porTiempo = lado; POS.mira = null;
  cancelarMotorPos();
  pintarPosicion();
  sonarPos("fin");
}
/* EL QUE CORRE, o null: nadie antes de la segunda jugada ni con la
   partida terminada (por tiempo, abandonada, mate o tablas: al terminar
   ninguno queda encendido, revisor de UX) */
const relojQueCorre = (P, terminada) => P && P.reloj && !P.error && !terminada && !P.porTiempo && !P.abandono && P.ucis.length >= 2
  ? P.fens[P.fens.length - 1].split(" ")[1] : null;
/* poco tiempo: desde max(10 s, min(60 s, un octavo de la cadencia)); en
   5+3, 37 s (revisor de UX) */
const pocoReloj = (ms, base) => ms < Math.max(10000, Math.min(60000, base / 8));
/* LOS DOS RELOJES: el que corre en `--texto`, el que espera en tenue, del
   mismo peso (el ancho no baila); con poco tiempo, en rojo */
function pintarReloj() {
  const con = !!(POS && POS.reloj && !POS.error);
  ver("posRelojes", con);
  $("zonaPosicion").classList.toggle("conReloj", con);
  if (!con) return;
  const yo = POS.yo, el = yo === "w" ? "b" : "w", corre = relojQueCorre(POS, RELOJ_FIN);
  /* el nivel ya lo dice la cabecera (y en la compu el botón de arriba) */
  const rival = esMaia(NIVEL_POS) ? nombreRival(NIVEL_POS) : "Motor";
  if ($("posRelRivalNom").textContent !== rival) $("posRelRivalNom").textContent = rival;
  for (const [id, lado] of [["posRelYo", yo], ["posRelRival", el]]) {
    const ms = quedaReloj(lado), t = $(id + "T"), txt = textoReloj(ms);
    if (t.textContent !== txt) t.textContent = txt;
    $(id).classList.toggle("corre", corre === lado);
    $(id).classList.toggle("poco", pocoReloj(ms, POS.reloj.base));
  }
}
setInterval(tictac, 100);
document.addEventListener("visibilitychange", tictac);
/* EL NIVEL DEL LINK: un entero de 1 a 8, o null (se usa el último).
   Un "2.5" pasaba el rango y `NIVELES[1.5]` no existe: el motor no jugaba
   (revisor de ajedrez, 6-dic, leyendo el texto del profe). */
function nivelDelLink(h) {
  const t = paramDelLink(h, "nivel");
  return t && /^\d+$/.test(t) && +t >= 1 && +t <= 8 ? +t : null;
}
/* LA VARIEDAD DEL LINK (etapa 4, 7-dic): `no`, `poca` o `mucha`; "ninguna"
   y "sin" valen por "no". Lo que no se entiende, null (se usa la última). */
function variedadDelLink(h) {
  const v = (paramDelLink(h, "variedad") || "").toLowerCase();
  return /^(no|ninguna|sin)$/.test(v) ? "no" : v === "poca" || v === "mucha" ? v : null;
}
/* LOS MOMENTOS CRÍTICOS DEL LINK (v1.54): `critico=si` los prende; sin
   eso, apagados (son por partida y arrancan apagados, Juan, 18-dic). */
function criticoDelLink(h) {
  return /^(si|sí|s%c3%ad|1)$/i.test(paramDelLink(h, "critico") || "");
}
function objetivoDelLink(h) {
  const v = (paramDelLink(h, "objetivo") || "").toLowerCase();
  return /^(ganar|gana)$/.test(v) ? "ganar" : /^(tablas|empate)$/.test(v) ? "tablas" : null;
}

/* ============ LA APERTURA QUE JUEGA EL MOTOR (etapa 4, 7-dic) ============
   El profe pone en el link qué apertura intenta el motor (`apertura=`, el
   nombre en inglés como en el libro, con `_` por espacio y varios con `|`)
   o las jugadas exactas (`linea=e4_c5_Nf3`). Criterio del revisor de
   ajedrez (7-dic, medido sobre aperturas.json; TRASPASO.md §7, v1.34):
   - la apertura son las posiciones del libro cuyo nombre (sin el ECO)
     empieza con lo pedido, por palabra entera ("Sicilian Defense" agarra
     todas las sicilianas, no "Sicilian Defense Something"); el ECO no
     sirve: 108 nombres caen en más de uno;
   - antes de llegar, el motor juega lo que más acerca (la distancia en
     jugadas de libro, `aperturas-arbol.json`) y Juan sigue mientras no la
     aleje; ya adentro, sigue mientras cada posición esté en el libro y no
     tenga el nombre de otra apertura (2...c6 en el Gambito de Dama es la
     Eslava: salida);
   - entre las candidatas, la del motor sale con fuerza plena (el nivel no
     rige: con nivel 1 jugaba Ke2 en la Siciliana), sorteada entre las que
     quedan a 30 centipeones de la mejor;
   - salir no tiene vuelta en esa línea; Deshacer sí la recupera, porque
     todo se recalcula desde el arranque y lo jugado (`planApertura`). */
function aperturaDelLink(h) {
  const t = paramDelLink(h, "apertura");
  if (!t) return null;
  let s;
  try { s = decodeURIComponent(t.replace(/\+/g, " ")); } catch (e) { s = t; }
  const l = s.replace(/_/g, " ").split("|").map(x => x.replace(/\s+/g, " ").trim()).filter(Boolean);
  return l.length ? l : null;
}
function lineaDelLink(h) {
  const t = paramDelLink(h, "linea");
  if (!t) return null;
  let s;
  try { s = decodeURIComponent(t.replace(/\+/g, " ")); } catch (e) { s = t; }
  /* sin los números de jugada ("1.e4", "1...c5") */
  /* "1.e4", "1...c5" y "1…c5" sin el número; "0-0" con ceros, como O-O */
  const l = s.split(/[_\s,]+/).map(x => x.replace(/^\d+(\.+|…)/, "").replace(/^0-0(-0)?/, m => m.replace(/0/g, "O"))).filter(Boolean);
  return l.length ? l : null;
}
/* sin mayúsculas, tildes ni apóstrofos: "queens_gambit" vale */
function normApertura(s) {
  return s.normalize("NFD").replace(/\p{M}/gu, "").replace(/['’`]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
}
function coincideApertura(nombre, pedidos) {
  const n = normApertura(nombre.replace(/^[A-E]\d\d /, ""));
  return pedidos.some(p => {
    const q = normApertura(p);
    return !!q && (n === q || (n.startsWith(q) && /[:, ]/.test(n[q.length])));
  });
}
/* EL MAPA DE UNA APERTURA sobre el libro: cada posición (las del libro y,
   al final, la inicial), su nombre, si es de la apertura (`dentro`) y a
   cuántas jugadas de libro queda la más cercana de la apertura (`dist`, -1
   si no se llega). null si ningún nombre coincide. `lista` y `nombres`
   son los de aperturas.json; `hijos`, los de aperturas-arbol.json. */
function mapaApertura(lista, nombres, hijos, pedidos) {
  const N = lista.length;
  if (!pedidos || hijos.length !== N + 1) return null;
  const idx = new Map(lista.map((p, i) => [p, i]));
  idx.set(FEN_INICIAL.split(" ").slice(0, 4).join(" "), N);
  const nombre = new Array(N + 1).fill(null), dentro = new Uint8Array(N + 1);
  let hay = 0;
  for (const [f, n] of Object.entries(nombres)) {
    const i = idx.get(f);
    if (i === undefined) continue;
    nombre[i] = n;
    if (coincideApertura(n, pedidos)) { dentro[i] = 1; hay++; }
  }
  if (!hay) return null;
  /* la distancia, hacia atrás desde la apertura */
  const padres = Array.from({ length: N + 1 }, () => []);
  hijos.forEach((hs, i) => { for (const [, j] of hs) padres[j].push(i); });
  const dist = new Int32Array(N + 1).fill(-1), cola = [];
  for (let i = 0; i <= N; i++) if (dentro[i]) { dist[i] = 0; cola.push(i); }
  for (let k = 0; k < cola.length; k++)
    for (const p of padres[cola[k]]) if (dist[p] < 0) { dist[p] = dist[cola[k]] + 1; cola.push(p); }
  /* el nombre para mostrar: el más corto de la apertura, sin el ECO */
  let corto = null;
  for (let i = 0; i <= N; i++) if (dentro[i]) {
    const n = nombre[i].replace(/^[A-E]\d\d /, "");
    if (!corto || n.length < corto.length) corto = n;
  }
  return { idx, nombre, dentro, dist, hijos, corto };
}
/* el lugar del arranque en el libro: el libro guarda la casilla al paso
   después de todo avance doble, y el FEN limpio solo si se puede comer. Con
   "-" se prueba la del libro solo si ahí el al paso NO se puede comer: si
   se puede, son posiciones distintas (revisor de ajedrez, 7-dic: el motor
   quedaba colgado queriendo comer al paso donde no había derecho) */
function nodoDelArranque(mapa, fen) {
  const p = fen.split(" ");
  const f4 = p.slice(0, 4).join(" ");
  if (mapa.idx.has(f4)) return mapa.idx.get(f4);
  /* y al revés: chess.js deja la casilla tras todo avance doble y el libro
     tiene esa posición sin ella si se llegó por otro orden (1.Nf3 c5 2.e4) */
  if (p[3] !== "-") {
    if (new Chess(fen).moves({ verbose: true }).some(m => m.flags.includes("e"))) return undefined;
    return mapa.idx.get(p.slice(0, 3).join(" ") + " -");
  }
  for (const c of "abcdefgh") {
    const cand = p.slice(0, 3).join(" ") + " " + c + (p[1] === "w" ? "6" : "3");
    const k = mapa.idx.get(cand);
    if (k !== undefined && !new Chess(cand + " 0 1").moves({ verbose: true }).some(m => m.flags.includes("e"))) return k;
  }
  return undefined;
}
/* QUÉ PASA CON LA APERTURA, desde el arranque y lo jugado (pura: Deshacer
   y el cambio de color la recalculan solos). `ap` = { nombres, linea },
   `mapa` el de `mapaApertura` (null si ningún nombre coincidió; { falta }
   si no bajó el libro). Devuelve { estado, k, candidatas, fuente }:
   "sigue" (con las jugadas que puede hacer el motor), "salio" (en la
   jugada k), "fin" (no queda libro después de la jugada k), "noLlega",
   "sinNombre", "sinLibro", "lineaMal". La línea va primero; cuando termina
   o Juan se aparta, la apertura se mira desde donde quedó la línea, con lo
   que se jugó después (una línea que transpone a la apertura la sigue). */
function planApertura(ap, mapa, inicial, ucis) {
  let desde = inicial, off = 0;
  if (ap.linea) {
    const c = new Chess(inicial), lu = [];
    for (const san of ap.linea) {
      const m = c.move(san, { sloppy: true });
      if (!m) return { estado: "lineaMal", jugada: san };
      lu.push(m.from + m.to + (m.promotion || ""));
    }
    let k = 0;
    while (k < ucis.length && k < lu.length && ucis[k] === lu[k]) k++;
    if (k === ucis.length && k < lu.length) return { estado: "sigue", fuente: "linea", candidatas: [lu[k]] };
    if (!ap.nombres) return k < lu.length ? { estado: "salio", k, fuente: "linea" } : { estado: "fin", k: lu.length - 1, fuente: "linea" };
    const d = new Chess(inicial);
    for (const u of ucis.slice(0, k)) d.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    desde = d.fen(); off = k;
  }
  if (mapa && mapa.falta) return { estado: "sinLibro" };
  if (!mapa) return { estado: "sinNombre" };
  let nodo = nodoDelArranque(mapa, desde);
  /* la línea terminó fuera del libro, o desde donde no se llega */
  if (nodo === undefined || mapa.dist[nodo] < 0)
    return off ? { estado: "fin", k: off - 1, fuente: "linea" } : { estado: "noLlega" };
  let adentro = mapa.dentro[nodo] === 1;
  /* lo que puede seguir desde una posición: ya adentro, lo que no tiene el
     nombre de otra apertura; antes, lo que acerca */
  const siguen = () => mapa.hijos[nodo].filter(([, q]) => adentro
    ? !(mapa.nombre[q] && !mapa.dentro[q])
    : mapa.dist[q] >= 0 && mapa.dist[q] < mapa.dist[nodo]).map(([u]) => u);
  const resto = ucis.slice(off);
  for (let i = 0; i < resto.length; i++) {
    /* sin libro por delante, lo que venga ya no es salir: se había terminado */
    if (!siguen().length) return { estado: "fin", k: off + i - 1 };
    const h = mapa.hijos[nodo].find(x => x[0] === resto[i]);
    const q = h ? h[1] : undefined;
    if (q === undefined) return { estado: "salio", k: off + i };
    if (!adentro) {
      if (mapa.dist[q] < 0 || mapa.dist[q] > mapa.dist[nodo]) return { estado: "salio", k: off + i };
      if (mapa.dentro[q]) adentro = true;
    } else if (mapa.nombre[q] && !mapa.dentro[q]) return { estado: "salio", k: off + i };
    nodo = q;
  }
  /* solo las legales en la posición de verdad: el libro y el FEN pueden
     diferir en un detalle (un enroque, un al paso) */
  const real = new Chess(inicial);
  for (const u of ucis) real.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
  const legales = new Set(real.moves({ verbose: true }).map(m => m.from + m.to + (m.promotion || "")));
  const candidatas = siguen().filter(u => legales.has(u));
  return candidatas.length ? { estado: "sigue", fuente: "apertura", candidatas } : { estado: "fin", k: ucis.length - 1 };
}
/* ENTRE LAS CANDIDATAS, las que quedan a 30 centipeones de la mejor, al
   azar (`azar` de 0 a 1). Con la variedad (7-dic, revisor de ajedrez):
   `no`, la mejor siempre; `poca`, los 30 de antes; `mucha`, 60 (para el
   análisis son todas "Libro": ampliar no contradice las categorías). `lineas`: las del motor con `searchmoves`, cada
   una { cp, mate, mov }; las que no son candidatas no cuentan, y si no
   quedó ninguna (el motor no contestó) vale cualquiera. */
const MARGEN_APERTURA = 30;
const MARGEN_LIBRO = { no: 0, poca: MARGEN_APERTURA, mucha: 60 };
function elegirDeLibro(lineas, candidatas, azar, variedad = "poca") {
  const puntos = l => l.mate != null ? (l.mate > 0 ? 100000 - l.mate : -100000 - l.mate) : l.cp;
  const val = (lineas || []).filter(l => l && candidatas.includes(l.mov) && (l.cp != null || l.mate != null));
  let pool = candidatas;
  if (val.length) {
    const mejor = Math.max(...val.map(puntos));
    pool = [...new Set(val.filter(l => puntos(l) >= mejor - MARGEN_LIBRO[variedad]).map(l => l.mov))];
  }
  /* sin variedad, la mejor (la primera que contestó, si empatan) */
  if (variedad === "no") return val.length ? val.reduce((a, b) => puntos(b) > puntos(a) ? b : a).mov : pool[0];
  return pool[Math.min(pool.length - 1, Math.floor(azar * pool.length))];
}
/* LA VARIEDAD DEL MOTOR (etapa 4, 7-dic; criterio del revisor de ajedrez,
   medido en 44 posiciones, TRASPASO.md §7): que repetir una posición no sea
   repetir una línea. Solo actúa en el nivel 8 y en la apertura del link:
   del 1 al 7 el "Skill Level" ya se equivoca al azar (2 a 3 jugadas
   distintas por posición) y un sorteo encima solo lo haría más flojo; y
   `no` ahí no puede ser fijo (sembrar el sorteo de Stockfish es reescribir
   los niveles). En el 8, `no` es MultiPV 1 y `bestmove` (la línea 1 de un
   MultiPV 2 es otra jugada en 6 de 44); `poca`, MultiPV 2 y las líneas a 15
   cp o menos de la primera; `mucha`, MultiPV 3 y 30 (con 40 entraba una
   que a profundidad 22 perdía 1,35). Margen fijo, no creciente: el modo
   crítico corta por cp y el motor jugaría lo que el análisis marca
   Imprecisión. Sorteo uniforme: dentro de 15 cp el orden es ruido. */
const MARGEN_VARIEDAD = { poca: 15, mucha: 30 };
const mpvDelTurno = (nivel, variedad) => nivel === 8 ? { no: 1, poca: 2, mucha: 3 }[variedad] || 1 : 1;
/* entre las líneas del motor ({ cp, mate, mov }, la primera es la mejor),
   las que entran: con mate, el mismo número de mate; sin mate, ningún mate,
   a lo sumo el margen y en la misma `banda` (±2 peones, del lado del
   motor; cruzar el 0 dentro de "parejo" vale). Sin líneas, `mejor`. */
function elegirConVariedad(lineas, mejor, variedad, azar) {
  const val = (lineas || []).filter(l => l && l.mov && (l.cp != null || l.mate != null));
  if (variedad === "no" || !MARGEN_VARIEDAD[variedad] || !val.length) return mejor || (val[0] && val[0].mov) || null;
  const uno = val[0], m = MARGEN_VARIEDAD[variedad];
  const pool = val.filter(l => uno.mate != null ? l.mate === uno.mate
    : l.mate == null && uno.cp - l.cp <= m && banda(l.cp / 100) === banda(uno.cp / 100));
  return pool[Math.min(pool.length - 1, Math.floor(azar * pool.length))].mov;
}
/* LO QUE DICE LA HOJA BAJO LA VARIEDAD: dónde actúa, así no promete lo que
   no hace (revisor de ajedrez: del 1 al 7 sin apertura no cambia nada).
   Un renglón corto, que entra bajo el rótulo sin agrandar la fila. */
function notaVariedad(nivel, variedad, hayAp) {
  if (nivel === 8) return variedad === "no" ? "Siempre la misma jugada" : "Entre jugadas parejas";
  return hayAp ? "Solo en la apertura" : "Solo en el nivel 8";
}
/* una jugada de la partida con su número ("1.e4", "1…e5") */
function sanConNumero(fen, san) {
  const p = fen.split(" ");
  return p[5] + (p[1] === "w" ? "." : "…") + san;
}
/* EL RENGLÓN DE LA APERTURA: qué intenta el motor y, si se terminó, dónde
   y por qué (revisor de ajedrez, 7-dic). "La partida dejó la apertura":
   impersonal, cierto aunque Juan haya cambiado de color. `nombrar` pasa el
   nombre del libro a como lo dice la app (`aperturaEs`). */
function textoApertura(ap, mapa, plan, fens, sans, nombrar, quien = "el motor") {
  if (!ap) return "";
  const suCuenta = quien + " juega por su cuenta";
  if (plan.estado === "lineaMal") return `La línea del link no se puede jugar desde acá (${plan.jugada}): ${suCuenta}.`;
  if (plan.estado === "sinLibro") return `No pude bajar el libro de aperturas: ${suCuenta}.`;
  if (plan.estado === "sinNombre") return `No encontré la apertura «${ap.nombres.join(" | ")}»: ${suCuenta}.`;
  const nom = !ap.nombres ? "La línea del link" : mapa && mapa.corto ? (nombrar ? nombrar(mapa.corto) : mapa.corto) : ap.nombres[0];
  if (plan.estado === "noLlega") return `${nom}. No se llega desde esta posición; ${suCuenta}.`;
  if (plan.estado === "sigue") return `${nom}. ${quien[0].toUpperCase() + quien.slice(1)} la sigue.`;
  const j = plan.k >= 0 && sans[plan.k] ? sanConNumero(fens[plan.k], sans[plan.k]) : null;
  if (plan.estado === "salio") return `${nom}. La partida dejó ${ap.nombres ? "la apertura" : "la línea"} con ${j}; ${suCuenta}.`;
  return `${nom}. Se terminó ${plan.fuente === "linea" ? "la línea" : "el libro"}${j ? " en " + j : ""}; ${suCuenta}.`;
}

/* ============ EL RIVAL JUEGA LO QUE JUEGA LA GENTE (24-dic) ============
   Etapa del Explorador, "El motor juega lo que juega la gente": con
   `gente=si` en el link, el rival (el motor o Maia) elige sus jugadas de
   apertura como las elige la gente de 800 a 1400 de lichess (`gente.json`,
   el mismo archivo de Aprender), para practicar contra lo que Juan se va a
   cruzar y no contra el libro. Criterio (TRASPASO.md, v1.62):
   - cuánto azar: al azar, con el peso de cuántas partidas la jugaron; solo
     las que juega al menos el 3 % (`GENTE_MINIMO`, el mismo corte de la
     tabla de Aprender: lo que el rival juega se encuentra ahí). Con
     `variedad=no`, siempre la más jugada; con `mucha`, todas las del
     archivo (el 1 % o más), también con su peso: las raras que Juan se
     cruza alguna vez, como 2.f4 (revisor de ajedrez). El nivel no rige,
     como en el libro: lo que se practica es lo que juega la gente.
   - hasta dónde: mientras cada posición de la partida esté en el archivo
     (20 partidas o más en el millón, hasta la jugada 12). La primera que no
     está lo termina, sin vuelta en esa partida (Deshacer sí lo recupera:
     se recalcula de lo jugado, `planGente`).
   - con `apertura` o `linea`: la línea va primero, y en la apertura la
     gente elige solo entre las jugadas de libro que la siguen; si ninguna
     de las de la gente está entre esas, o la gente se terminó, la elige el
     libro como siempre. Con `linea` sola, la gente no juega (la línea y
     después por su cuenta). Fuera de la apertura, la gente no juega. */
const GENTE_MINIMO = 3;
function genteDelLink(h) {
  return /^(si|sí|s%c3%ad|1)$/i.test(paramDelLink(h, "gente") || "");
}
/* hasta dónde llega la gente en lo jugado (pura): "sigue", "fin" (la
   posición después de la jugada k ya no está), "noEsta" (el arranque no
   está) o "sinGente" (no bajó el archivo) */
function planGente(mapa, fens) {
  if (!mapa) return { estado: "sinGente" };
  for (let i = 0; i < fens.length; i++)
    if (!mapa.has(claveGente(fens[i]))) return i === 0 ? { estado: "noEsta" } : { estado: "fin", k: i - 1 };
  return { estado: "sigue" };
}
/* la jugada de la gente en `fen` (uci), o null si no hay ninguna que sirva.
   `candidatas`: las de libro que siguen la apertura (null, cualquiera) */
function elegirDeGente(mapa, fen, candidatas, azar, variedad = "poca") {
  const g = gentePara(mapa, fen, "w");
  if (!g) return null;
  const c = new Chess(fen), filas = [];
  for (const f of g.filas) {
    if (variedad !== "mucha" && f.juega < GENTE_MINIMO) continue;
    const m = c.move(f.san, { sloppy: true });
    if (!m) continue;
    c.undo();
    const u = m.from + m.to + (m.promotion || "");
    if (candidatas && !candidatas.includes(u)) continue;
    filas.push({ u, n: f.n });
  }
  if (!filas.length) return null;
  if (variedad === "no") return filas.reduce((a, b) => b.n > a.n ? b : a).u;
  let x = azar * filas.reduce((a, f) => a + f.n, 0);
  for (const f of filas) { x -= f.n; if (x < 0) return f.u; }
  return filas[filas.length - 1].u;
}
/* LA ÚLTIMA JUGADA Y CUÁNTA GENTE LA JUEGA (pura). Impersonal a propósito
   (revisor de ajedrez, v1.62): "El motor jugó X" mentía después de cambiar
   de color o de rival a mitad, como ya había visto `textoApertura` ("La
   partida dejó"). "toda" si la hizo cada partida de ahí, "casi toda" si
   redondea a 100, y null si no figura en el archivo (menos del 1 % o de 3
   partidas). Sin el corte del 3 %: ese es para elegir, no para contar (con
   `mucha` el rival juega 2.f4, el 2,9 %, y el renglón no puede negarla). */
function cuantaGente(mapa, fen, san) {
  const g = mapa && gentePara(mapa, fen, "w");
  const f = g && g.filas.find(x => x.san === san);
  if (!f) return null;
  if (f.n >= g.n) return { t: "toda la gente", bajo: false };
  const t = enteroPct(f.juega, f.n, g.n);
  return { t: t.startsWith(">") ? "casi toda la gente" : "el " + t, bajo: f.juega < GENTE_MINIMO };
}
/* EL RENGLÓN CON LA GENTE. Sin apertura, lo dice todo; con apertura,
   cambia solo el "la sigue" del renglón del libro (`base`, el de
   `textoApertura`), y nada mientras la línea manda. */
function textoGente(ap, base, plan, pg, fens, sans, quien = "el motor") {
  if (!ap || !ap.gente) return base;
  const Quien = quien[0].toUpperCase() + quien.slice(1), suCuenta = quien + " juega por su cuenta";
  const conLibro = !!(ap.nombres || ap.linea);
  if (conLibro && !(plan.estado === "sigue" && plan.fuente === "apertura")) return base;
  const k = sans.length - 1;
  const ult = k >= 0 && pg.mapa ? sanConNumero(fens[k], sans[k]) : "";
  const cuanta = ult ? cuantaGente(pg.mapa, fens[k], sans[k]) : null;
  const fin = pg.estado === "fin" && sans[pg.k] ? sanConNumero(fens[pg.k], sans[pg.k]) : "";
  if (conLibro) {
    const nom = base.slice(0, base.lastIndexOf(`. ${Quien} la sigue`) + 1);
    /* bajo el 3 % la gente no la elige: no se dice "como la gente" */
    if (pg.estado === "sigue") return !ult ? `${nom} ${Quien} la sigue como la gente de 800 a 1400.`
      : !cuanta ? `${nom} ${Quien} la sigue; la gente casi no juega ${ult}.`
      : cuanta.bajo ? `${nom} ${Quien} la sigue; ${ult} la juega ${cuanta.t} de la gente.`
      : `${nom} ${Quien} la sigue como la gente: ${ult} la juega ${cuanta.t}.`;
    if (pg.estado === "fin") return `${nom} ${Quien} la sigue con el libro: después de ${fin} la gente casi no llega.`;
    return base;
  }
  if (pg.estado === "sinGente") return `No pude bajar lo que juega la gente: ${suCuenta}.`;
  if (pg.estado === "noEsta") return `La gente de 800 a 1400 casi no llega a esta posición: ${suCuenta}.`;
  if (pg.estado === "fin") return `Después de ${fin} la gente casi no llega: ${suCuenta}.`;
  const lema = `${Quien} juega como la gente de 800 a 1400`;
  return !ult ? lema + "." : cuanta ? `${lema}: ${ult} la juega ${cuanta.t}.` : `${lema}; la gente casi no juega ${ult}.`;
}

/* POR QUÉ UNA POSICIÓN NO SE PUEDE JUGAR, o null si se puede. chess.js
   valida la forma del FEN pero no que haya un rey de cada lado ni que el que
   no mueve esté en jaque, y con eso Stockfish se cuelga. */
function problemaDelFen(fen) {
  const v = new Chess().validate_fen(fen);
  if (!v.valid) return "no es una posición válida";
  const tab = fen.split(" ")[0];
  /* chess.js inventa una jugada "a" y Stockfish contesta que no hay (revisor de ajedrez) */
  const filas = tab.split("/");
  if (/p/i.test(filas[0]) || /p/i.test(filas[7])) return "hay un peón en la primera o la octava fila";
  if ((tab.match(/K/g) || []).length !== 1 || (tab.match(/k/g) || []).length !== 1)
    return "tiene que haber un rey de cada color";
  const p = fen.split(" ");
  const otro = new Chess([p[0], p[1] === "w" ? "b" : "w", "-", "-", "0", "1"].join(" "));
  if (otro.in_check()) return "el que no mueve está en jaque";
  return null;
}

/* `limpiarFen` vive en el bloque de análisis desde la v1.5 (`analisis-evaluacion.js`):
   también limpia el FEN que trae la cabecera de un PGN. */

/* ARMAR UNA POSICIÓN A MANO (v1.4). El tablero del editor es un mapa
   casilla → pieza ("e1" → "wk"); de ahí sale la colocación del FEN. Los
   enroques no se eligen: se ponen los cuatro y `limpiarFen` deja los que el
   tablero sostiene (rey y torre en su casilla), que es lo que haría
   cualquiera. Sin al paso: una posición armada no viene de una jugada. */
function casillasDe(fen) {
  const cas = {};
  fen.split(" ")[0].split("/").forEach((fila, r) => {
    let f = 0;
    for (const ch of fila) {
      if (/\d/.test(ch)) { f += +ch; continue; }
      cas["abcdefgh"[f] + (8 - r)] = (ch === ch.toUpperCase() ? "w" : "b") + ch.toLowerCase();
      f++;
    }
  });
  return cas;
}
function colocacionDe(cas) {
  const filas = [];
  for (let r = 8; r >= 1; r--) {
    let s = "", vacias = 0;
    for (const col of "abcdefgh") {
      const p = cas[col + r];
      if (!p) { vacias++; continue; }
      if (vacias) { s += vacias; vacias = 0; }
      s += p[0] === "w" ? p[1].toUpperCase() : p[1];
    }
    filas.push(s + (vacias || ""));
  }
  return filas.join("/");
}
const fenArmado = (cas, turno) => limpiarFen(colocacionDe(cas) + " " + turno + " KQkq - 0 1");
/* QUÉ LE FALTA PARA PODER JUGARSE, dicho como se arregla: es el subtítulo
   del editor, y mientras haya algo "Jugar" está apagado */
function problemaArmado(cas, turno) {
  const cuantos = t => Object.values(cas).filter(p => p === t).length;
  for (const [t, quien] of [["wk", "blanco"], ["bk", "negro"]]) {
    if (!cuantos(t)) return "Falta el rey " + quien;
    if (cuantos(t) > 1) return "Hay más de un rey " + quien;
  }
  for (const [sq, p] of Object.entries(cas))
    if (p[1] === "p" && (sq[1] === "1" || sq[1] === "8"))
      return "Hay un peón en la " + (sq[1] === "1" ? "primera" : "octava") + " fila";
  const fen = colocacionDe(cas) + " " + turno + " - - 0 1";
  const otro = new Chess(colocacionDe(cas) + " " + (turno === "w" ? "b" : "w") + " - - 0 1");
  if (otro.in_check())
    return "El rey " + (turno === "w" ? "negro" : "blanco") + " está en jaque y mueven " + (turno === "w" ? "blancas" : "negras");
  const p = problemaDelFen(fen);
  if (p) return p[0].toUpperCase() + p.slice(1);
  /* el que mueve no tiene jugadas: no hay partida que jugar (revisor de
     UX, v1.19; Jugar quedaba prendido con el mate de la Partida). Un link
     que llega terminado sí se abre (se ve el final); Armar es para jugar */
  const c = new Chess(fen), color = turno === "w" ? "blancas" : "negras";
  if (c.in_checkmate()) return "Las " + color + " están en jaque mate";
  if (c.in_stalemate()) return "Las " + color + " están ahogadas";
  return null;
}

/* NIVEL_POS es CONTRA QUIÉN se juega ahora: 1 a 8, el motor; 600 a 2600,
   Maia (rival.js). RIVAL_ELEGIDO es lo último que eligió Juan a mano, y
   ULTIMO_NIVEL y ULTIMO_RATING lo último de cada uno, para volver. El rival
   que trae un link vale para esa partida y no pisa lo elegido (v1.58: con
   Maia elegida, un ejercicio del profe con `nivel=6` dejaba al motor de
   rival en la próxima desde la inicial). */
const guardadoPos = (k, sirve, si) => { try { const n = +localStorage.getItem(k); return sirve(n) ? n : si; } catch (e) { return si; /* incógnito */ } };
let RIVAL_ELEGIDO = guardadoPos("nivelPos", rivalValido, 4);
let ULTIMO_NIVEL = guardadoPos("nivelMotorPos", n => rivalValido(n) && !esMaia(n), esMaia(RIVAL_ELEGIDO) ? 4 : RIVAL_ELEGIDO);
let ULTIMO_RATING = guardadoPos("ratingMaiaPos", n => RATINGS_MAIA.includes(n), esMaia(RIVAL_ELEGIDO) ? RIVAL_ELEGIDO : MAIA_DE_FABRICA);
let NIVEL_POS = RIVAL_ELEGIDO;
/* EL SONIDO AL MOVER (v1.25): grabaciones de verdad, cinco familias para
   elegir (A a E, las letras de la página donde Juan las escuchó, 3-dic: "no
   me decido, podés dejar todos como configurables?") o ninguna. Prendido
   de fábrica con la A (Juan, 3-dic). La clave es nueva (`sonidoFam`): la
   vieja `sonidoPos` era del sonido sintetizado, apagado de fábrica. */
const FAMILIAS_SON = ["A", "B", "C", "D", "E"];
/* LA VARIEDAD DEL MOTOR (etapa 4, 7-dic): de fábrica, poca; la última
   elegida en la pantalla queda guardada, la del link no (como el nivel). */
let VARIEDAD_POS = "poca";
try { const v = localStorage.getItem("variedadPos"); if (["no", "poca", "mucha"].includes(v)) VARIEDAD_POS = v; } catch (e) { /* incógnito */ }
let SONIDO_POS = "A";
try { const v = localStorage.getItem("sonidoFam"); if (v === "no" || FAMILIAS_SON.includes(v)) SONIDO_POS = v; } catch (e) { /* incógnito */ }
/* EL DE LA PARTIDA (v1.42; Juan: poder apagarlo en un tablero sin tocar el
   otro). null hasta que se elige en los Ajustes de la Partida: mientras
   tanto suena el de Posiciones, que es lo que la fila muestra (`famPartida`).
   Elegido, se guarda aparte (`sonidoPartida`) y deja de seguirlo. */
let SONIDO_PARTIDA = null;
try { const v = localStorage.getItem("sonidoPartida"); if (v === "no" || FAMILIAS_SON.includes(v)) SONIDO_PARTIDA = v; } catch (e) { /* incógnito */ }
const famPartida = () => SONIDO_PARTIDA || SONIDO_POS;

function abrirPosicion(fen, opc) {
  opc = opc || {};
  cancelarMotorPos();
  pararDictado();
  const error = problemaDelFen(fen);
  if (!error) fen = limpiarFen(fen);
  /* un ejercicio con objetivo es contra el motor salvo que el link diga
     `maia=`: ganarle a uno que se equivoca no prueba que era ganada */
  NIVEL_POS = opc.nivel || (opc.objetivo && esMaia(RIVAL_ELEGIDO) ? ULTIMO_NIVEL : RIVAL_ELEGIDO);
  if (opc.variedad) VARIEDAD_POS = opc.variedad;
  const turno = fen.split(" ")[1];
  POS = { inicial: fen, fens: [fen], sans: [], ucis: [], desde: null, error, cambios: [], pista: null, conPista: false, pistas: [],
          notas: [], notaPend: "", notaEditando: false, notaAbierta: null,
          yo: opc.color === "w" || opc.color === "b" ? opc.color : turno };
  /* con qué color y nivel arrancó: el link de Copiar para el profe reabre
     el arranque, y los dos se pueden cambiar a mitad (v1.28) */
  POS.yo0 = POS.yo; POS.nivel0 = NIVEL_POS; POS.variedad0 = VARIEDAD_POS;
  /* EL RELOJ: el del link si lo trae (`reloj=no` también), si no el
     elegido en Nueva partida (`RELOJ_POS`) */
  /* un link con `reloj=` pasa a ser lo elegido: así el select de Nueva
     partida y los dos "Otra vez" dicen y hacen lo mismo (revisor de UX) */
  if (opc.reloj) elegirRelojPos(textoCadencia(opc.reloj === "no" ? null : opc.reloj));
  arrancarReloj(POS, cadenciaDe(RELOJ_POS));
  /* EL MOMENTO CRÍTICO ES DE CADA PARTIDA (v1.54, Juan, 18-dic): arranca
     apagado salvo que el link lo prenda; "Otra vez" lo conserva */
  POS.conCritico = !!opc.critico;
  /* solo lo trae el link: Posición inicial y Armar arrancan sin objetivo,
     Otra vez lo conserva (es la misma posición) */
  POS.objetivo = opc.objetivo === "ganar" || opc.objetivo === "tablas" ? opc.objetivo : null;
  /* EL OBJETIVO ES DE UN COLOR (revisor de ajedrez, v1.32): el del link.
     Si Juan juega con el otro, o cambió de color a mitad, no se juzga: la
     victoria del otro lado no es "lo lograste" */
  POS.objYo = POS.yo;
  /* la apertura que intenta el motor (7-dic): solo la trae el link, como
     el objetivo; `link` es lo que se le devuelve al profe */
  POS.ap = opc.ap || null;
  /* la gente que no bajó se vuelve a probar con cada link que la pide */
  if (POS.ap && POS.ap.gente && GENTE.error) { GENTE.error = false; GENTE.pedido = null; }
  /* MIS POSICIONES (etapa 4, 7-dic): todo lo que se puede jugar, y desde
     la v1.63 también la inicial y las armadas (una fila más, con su link
     de `#fen=`). Otra vez conserva la clave: un final después cuenta */
  POS.clave = null; POS.anotado = false; POS.nivelMin = null; POS.maiaMin = null; POS.alFin = null; POS.deshizo = false;
  let avisoOtra = null;
  /* una que llega terminada no es un ejercicio: no se guarda (revisor de ajedrez) */
  if (!error && !finPos()) {
    POS.clave = claveMis(fen, POS.objetivo, POS.yo, POS.ap);
    const link = opc.guardar || "#fen=" + encodeURIComponent(fen) + "&color=" + POS.yo;
    const origen = opc.guardar ? null : fen === FEN_INICIAL ? "Desde la inicial" : "Armada";
    const vieja = MIS_POS.find(x => x.clave === POS.clave);
    MIS_POS = anotarAbierta(MIS_POS, { clave: POS.clave, link, fen, yo: POS.yo, obj: POS.objetivo,
                                       ap: nombreApMis(POS.ap) || (vieja && vieja.ap) || origen, nivel: opc.nivel || null }, Date.now());
    guardarMis();
    /* LA PARTIDA A MEDIAS DE ESA POSICIÓN (v1.63): tocar su fila, o el mismo
       link, la siguen; Posición inicial y Jugar de Armar (`seguir: false`)
       empiezan de nuevo, y la de antes vuelve con "Recuperarla" */
    const guardada = vieja && vieja.partida && posDeDatos(vieja.partida);
    /* un link la sigue solo si es el mismo con que se empezó (v1.49): otro
       nivel o `critico=si` es lo que pide el profe ahora. La fila, siempre */
    const mismoLink = guardada && !!opc.guardar && (guardada.pos.url || "").endsWith(opc.guardar);
    if (guardada && (opc.seguir === true || (opc.seguir !== false && mismoLink))) {
      POS = guardada.pos;
      if (guardada.nivel) NIVEL_POS = guardada.nivel;
      if (guardada.variedad) VARIEDAD_POS = guardada.variedad;
    } else if (guardada && guardada.pos.ucis.length) {
      const antes = vieja.partida, clave = POS.clave;
      /* al final: cambiar de pantalla (`quieto`) borra el aviso */
      /* "Recuperarla" y no "Deshacer": en la partida, Deshacer es volver
         una jugada; y corto, para que a 386 entre en un renglón (revisor
         de UX, v1.63) */
      avisoOtra = () => avisar("Empezaste de cero",
        { texto: "Recuperarla", hacer: seguro("posiciones: volver a la de antes", () => seguirLaDeAntes(clave, antes)) });
    }
  }
  HAY.posicion = true;
  cargarSonidos();
  /* EL HISTORIAL: la entrada de la posición lleva el link (recargar la
     vuelve a abrir) y la de abajo queda limpia, así "‹" y el atrás del
     celu vuelven sin el `#fen` y no la reabren. Desde la v1.37 la de abajo
     es Mis posiciones, la entrada del módulo:
     - al abrir la app con un link, abajo queda la lista;
     - si el link llegó con la app abierta (`hashchange`), el navegador ya
       creó la entrada: solo se le pone el estado;
     - desde la partida (Otra vez no pasa por acá: Posición inicial, Jugar
       de Armar) se reemplaza la entrada; desde la lista u otra pantalla, se
       empuja una. `opc.link` es el `#…` de la entrada nueva ("" sin link);
       sin él, el de la barra de direcciones. */
  try {
    const sin = location.pathname + location.search, con = sin + (opc.link != null ? opc.link : location.hash);
    /* Jugar de Armar llega con su entrada ya sacada (`IGNORAR_POP`): está
       parado en la de abajo, la partida o la lista, aunque VISTA diga armar */
    const aqui = VISTA === "armar" && history.state && history.state.vista ? history.state.vista : VISTA;
    if (opc.alAbrir) {
      history.replaceState({ vista: "posiciones", de: "inicio" }, "", sin);
      history.pushState({ vista: "posicion", de: "posiciones" }, "", con);
    } else if (opc.hash) history.replaceState({ vista: "posicion", de: aqui === "posicion" ? "posiciones" : aqui }, "", con);
    else if (aqui === "posicion") history.replaceState({ vista: "posicion", de: (history.state && history.state.de) || "posiciones" }, "", con);
    else history.pushState({ vista: "posicion", de: aqui }, "", con);
    POS.url = con;
  } catch (e) { /* nada */ }
  quieto();
  mostrarVista("posicion");
  window.scrollTo(0, 0);
  prepararMaia();
  pintarPosicion();
  if (!error) turnoDelMotor();
  if (avisoOtra) avisoOtra();
}

const fenPos = () => POS.fens[POS.fens.length - 1];
/* NAVEGAR LAS JUGADAS (etapa 4, Juan 9-dic: "si quiero ver qué pasó antes
   tengo que deshacer"): `POS.mira` es el índice de `POS.fens` que se ve, o
   null en la última. Mirando atrás el tablero no deja mover y la partida
   sigue en la última: jugar, la Pista, la Nota y Deshacer vuelven ahí. No
   se guarda con la partida (es un momento). */
function vistaPos() {
  return POS.mira == null || POS.mira >= POS.fens.length - 1 ? POS.fens.length - 1 : Math.max(0, POS.mira);
}
const mirandoAtras = () => !!POS && vistaPos() < POS.fens.length - 1;
/* qué dice el subtítulo mirando atrás: la jugada que lleva a la posición
   vista, o el arranque; "" en la última. Pura, con su prueba */
function textoMirando(fens, sans, k) {
  if (k >= fens.length - 1) return "";
  return k > 0 ? "Después de " + sanConNumero(fens[k - 1], sans[k - 1]) : "La posición de arranque";
}
/* para el arnés (como `window.__expl`): qué se ve y adónde ir */
window.__navPos = { ir: k => irAVistaPos(k), vista: () => vistaPos(), atras: () => mirandoAtras(),
                    ultima: () => POS ? POS.fens.length - 1 : 0, numero: k => POS && POS.fens[k] ? POS.fens[k].split(" ")[5] : "",
                    /* sin micrófono la Nota es un campo y tocarla otra vez no la cierra (`mirar`, prendibles) */
                    cerrarNota: () => { if (POS) { POS.notaEditando = false; POS.notaPend = ""; pintarNota(finPos()); } } };
function irAVistaPos(k) {
  if (!POS || POS.error) return;
  const ult = POS.fens.length - 1;
  k = Math.max(0, Math.min(ult, k));
  POS.mira = k >= ult ? null : k;
  POS.desde = null;
  ANIMAR_TIRA_POS = true;
  pintarPosicion();
  ANIMAR_TIRA_POS = false;
}
let ANIMAR_TIRA_POS = false;
/* LA PARTIDA CON SU HISTORIA: la triple repetición no se ve desde un FEN
   suelto (revisor de ajedrez, v1.1). Son pocas jugadas: se rejuegan. */
/* LA REPETICIÓN QUE CHESS.JS NO CUENTA (revisor de ajedrez, v1.1.2;
   Arreglos, v1.9.1): chess.js compara también la casilla de al paso que
   deja todo doble paso, aunque nadie pueda comer, y entonces la posición
   de después de e5 no le es igual a la misma más tarde. El reglamento
   (art. 9.2.3) cuenta las jugadas posibles, o sea las LEGALES, y Stockfish
   igual en `do_move`: la casilla cuenta solo si hay una captura al paso
   legal (no basta un peón al lado: clavado, o con un jaque que la captura
   no saca, no come). Ojo, no es la condición de `limpiarFen`, que copia la
   de `Position::set` para cargar un FEN y ahí Stockfish es más laxo; de
   `limpiarFen` se toman los enroques. El juego que devuelve dice esa
   repetición en `in_threefold_repetition`, `in_draw` y `game_over`, que es
   donde la miran los que lo usan. */
function juegoPos() {
  const c = new Chess(POS.inicial);
  const clave = () => {
    const p = limpiarFen(c.fen()).split(" ");
    const ap = c.moves({ verbose: true }).find(m => m.flags.includes("e"));
    return [p[0], p[1], p[2], ap ? ap.to : "-"].join(" ");
  };
  const vistas = [clave()];
  for (const u of POS.ucis) {
    c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    vistas.push(clave());
  }
  const tres = c.in_threefold_repetition() || vistas.filter(v => v === vistas[vistas.length - 1]).length >= 3;
  if (tres) {
    c.in_threefold_repetition = () => true;
    c.in_draw = () => true;
    c.game_over = () => true;
  }
  /* abandonada (etapa 4, "Abandonar"): se terminó aunque el tablero siga;
     así el tablero no deja mover y el motor no contesta, en un solo lugar */
  if (POS.abandono || POS.porTiempo) c.game_over = () => true;
  return c;
}
/* hubo alguna jugada de Juan: si no, Deshacer y Empezar de nuevo no tienen
   qué deshacer (con Juan del color que no mueve, deshacían la del motor y
   el motor la volvía a jugar) */
function hayJugadaMia() {
  return POS.fens.slice(0, -1).some(f => f.split(" ")[1] === POS.yo);
}

/* cómo está la partida, en una línea: es el subtítulo de la barra */
function estadoPos() {
  if (POS.error) return "";
  const c = juegoPos();
  const yo = POS.yo, toca = c.turn();
  if (c.in_checkmate()) return toca === yo ? "Jaque mate: ganó " + quienRival(rivalJugado()) : "Jaque mate: ganaste";
  if (c.in_stalemate()) return "Tablas: ahogado";
  if (c.insufficient_material()) return "Tablas: no queda con qué dar mate";
  if (c.in_threefold_repetition()) return "Tablas: tres veces la misma posición";
  if (c.in_draw()) return "Tablas: 50 jugadas sin captura ni peón";
  if (toca !== yo) return esMaia(NIVEL_POS) && esperaMaiaTxt() || "Piensa " + (esMaia(NIVEL_POS) ? nombreRival(NIVEL_POS) : "el motor") + "…";
  return (c.in_check() ? "Jaque. " : "") + "Te toca con " + (yo === "w" ? "blancas" : "negras");
}

/* las jugadas, numeradas desde donde arranca la posición: el número en
   tenue y la jugada en texto, como la tira de la Partida (v1.2) */
function jugadasPos() {
  const p = POS.inicial.split(" ");
  let n = +p[5] || 1, blancas = p[1] === "w";
  const out = [];
  /* las notas (11-dic): el globito en la jugada y, para la planilla de la
     compu, el texto en un renglón a lo ancho al cerrar la fila (en el celu
     no se ve: la tira es un renglón) */
  const notas = POS.notas || [];
  /* la que se ve en el tablero lleva `aca` (navegar las jugadas) */
  const aca = vistaPos() - 1;
  let enFila = [];
  const cerrarFila = () => { for (const t of enFila) out.push(`<span class="notaPlan">${sinHtml(t)}</span>`); enFila = []; };
  const jug = (s, i) => {
    const t = notas[i];
    /* la vista es "estás acá": tocarla no hace nada (salvo abrir su nota) */
    const ac = i === aca ? " aca" : "", cur = i === aca ? ' aria-current="true"' : "";
    if (!t) return `<span class="j${ac}"${cur} data-i="${i}">${sinHtml(s)}</span>`;
    enFila.push(t);
    return `<span class="j${ac}${POS.notaAbierta === i ? " abierta" : ""}"${cur} data-i="${i}" data-nota="1">${sinHtml(s)}` +
      `<svg class="glob" viewBox="0 0 24 24" role="img" aria-label="con nota"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg></span>`;
  };
  POS.sans.forEach((s, i) => {
    if (blancas) out.push(`<span class="n">${n}.</span>` + jug(s, i));
    /* arrancando con negras, una celda vacía en el lugar de las blancas:
       en la compu la tira es una planilla de tres columnas (v1.19); en el
       celu no se ve */
    else { out.push((i === 0 ? `<span class="n">${n}…</span><span class="j vacio"></span>` : "") + jug(s, i)); n++; cerrarFila(); }
    blancas = !blancas;
  });
  cerrarFila();
  return out.join("");
}

/* CÓMO TERMINÓ, para la tarjeta del final (v1.2): el resultado grande y
   una línea de cómo, o null si sigue. El subtítulo de la barra ya no lo
   repite (revisor de UX). */
function finPos() {
  if (POS.error) return null;
  /* ABANDONAR (Juan, 9-dic: "no hay botón de abandonar"): perdida, con la
     jugada en que se dejó. Deshacer la devuelve (`posDeshacer`) */
  if (POS.abandono) return { gano: false, titulo: "Perdiste", sub: "Abandonaste en la jugada " + POS.abandono, abandono: true };
  /* SIN TIEMPO (etapa 4, "Jugar con reloj"): pierde el que se quedó sin
     reloj, salvo que al otro no le alcance para dar mate (FIDE 6.9) */
  if (POS.porTiempo) {
    const gana = POS.porTiempo === "w" ? "b" : "w", yoSinTiempo = POS.porTiempo === POS.yo;
    const nv = rivalJugado(), q = quienRival(nv), alQ = q === "el motor" ? "al motor" : "a " + q;
    /* de quién fue el tiempo: "no queda con qué dar mate" es la frase de
       las tablas por material de los dos lados (revisor de ajedrez) */
    if (!puedeDarMate(fenPos(), gana)) return { gano: false, titulo: "Tablas", porTiempo: true,
      sub: yoSinTiempo ? "Se te acabó el tiempo, pero " + (esMaia(nv) ? nombreRival(nv) : "el motor") + " no puede dar mate" : alQ[0].toUpperCase() + alQ.slice(1) + " se le acabó el tiempo, pero vos no podés dar mate" };
    return { gano: !yoSinTiempo, titulo: yoSinTiempo ? "Perdiste" : "Ganaste", porTiempo: true,
             sub: yoSinTiempo ? "Se te acabó el tiempo" : alQ[0].toUpperCase() + alQ.slice(1) + " se le acabó el tiempo" };
  }
  const c = juegoPos();
  if (!c.game_over()) return null;
  if (c.in_checkmate()) {
    const nro = +fenPos().split(" ")[5] - (c.turn() === "w" ? 1 : 0);
    return { gano: c.turn() !== POS.yo, titulo: c.turn() !== POS.yo ? "Ganaste" : "Perdiste",
             sub: "Jaque mate en la jugada " + nro };
  }
  const sub = c.in_stalemate() ? "Por ahogado" : c.insufficient_material() ? "No queda con qué dar mate"
    : c.in_threefold_repetition() ? "Tres veces la misma posición" : "50 jugadas sin captura ni peón";
  return { gano: false, titulo: "Tablas", sub };
}

/* SI SE CUMPLIÓ EL OBJETIVO (v1.32), en una línea para la tarjeta del final,
   o null si no hay objetivo o no terminó. Lo cumplido lo dice el resultado
   (mate o tablas, por reglamento); lo no cumplido se dice CON EL MOTOR: "Era
   ganada" solo si el motor ve ganado el arranque (`banda`, ≥ 2 peones o
   mate), y si el motor no ve lo que pide el objetivo, se dice eso y no se le
   carga a Juan. `arr` es la banda del arranque del lado de Juan, `undefined`
   mientras se mide y `null` si no se pudo. `yo`: en primera persona, para
   el texto del profe. */
function veredictoObjetivo(obj, fin, arr, yo, ajeno) {
  if (!obj || !fin) return null;
  /* EN UN SOLO RENGLÓN A 386 (revisor de UX, v1.32): al lado de Otra vez
     quedan ~213 px, y un segundo renglón tiraba la tarjeta debajo de la
     barra de abajo. El título ya dice Ganaste, Tablas o Perdiste: el renglón
     dice solo lo que falta. */
  if (ajeno === "cambio") return "Cambiaste de color: no cuenta.";
  /* con el otro color el título vuelve a "Posición": el renglón nombra el
     objetivo, no se apoya en el título (revisor de ajedrez, v1.32) */
  if (ajeno) return "Objetivo: " + (obj === "ganar" ? "ganar" : "tablas") + " con " + ajeno + ".";
  const res = fin.gano ? "ganar" : fin.titulo === "Tablas" ? "tablas" : "perder";
  /* ganar y ganó: "Ganaste" ya lo dice (en la tarjeta no va nada; para el
     profe, que no ve el título, sí) */
  if (res === obj) return obj === "ganar" && !yo ? null : yo ? "Lo logré." : "Lo lograste.";
  if (obj === "tablas" && res === "ganar") return yo ? "Lo logré, y de más." : "Lo lograste, y de más.";
  if (arr === undefined) return "Midiendo con el motor…";
  if (arr === null) return obj === "ganar" ? "El objetivo era ganar." : "El objetivo eran tablas.";
  /* lo que el motor veía en el ARRANQUE, dicho del motor: la banda es una
     evaluación, no un resultado teórico (revisor de ajedrez) */
  return "El motor la veía " + (arr === "ganando" ? "ganada" : arr === "parejo" ? "pareja" : "perdida") + ".";
}
/* LA MEDIDA DEL ARRANQUE: el mismo motor de la pantalla con toda su fuerza
   (Skill Level 20; `turnoDelMotor` lo vuelve a poner en cada jugada), solo
   cuando hace falta (terminó sin cumplirse) y una vez por posición. Si algo
   lo para a mitad (Otra vez, Deshacer), lo que contestó con poca profundidad
   no se guarda. La banda queda del lado del que mueve en el arranque. */
const PROF_ARRANQUE = 14;
const BANDA_ARRANQUE = new Map();
let MIDIENDO = null;
async function medirArranque() {
  const fen = POS.inicial;
  if (BANDA_ARRANQUE.has(fen) || MIDIENDO === fen) return;
  MIDIENDO = fen;
  const turno = PENSANDO;
  try {
    if (!MOTOR_POS) { MOTOR_POS = new Motor("posición"); }
    await MOTOR_POS.arrancar(16);
    if (PEDIDO_POS) await PEDIDO_POS.catch(() => {});
    if (turno !== PENSANDO) return;
    MOTOR_POS.enviar("setoption name Skill Level value 20");
    PEDIDO_POS = MOTOR_POS.analizar(fen, PROF_ARRANQUE, true);
    const r = await PEDIDO_POS;
    PEDIDO_POS = null;
    if (turno !== PENSANDO) return;
    BANDA_ARRANQUE.set(fen, r.mate != null ? (r.mate > 0 ? "ganando" : "perdiendo") : banda((r.cp || 0) / 100));
  } catch (e) {
    PEDIDO_POS = null;
    if (turno === PENSANDO) BANDA_ARRANQUE.set(fen, null);
    window.LOG.add("·", "posición: no se pudo medir el arranque (" + (e && e.message) + ")");
  } finally {
    if (MIDIENDO === fen) MIDIENDO = null;
  }
  if (POS && POS.inicial === fen) pintarPosicion();
}
/* el color del objetivo, si Juan no juega con él (o cambió a mitad): no hay
   veredicto, y se dice de quién era */
/* EL COLOR AJENO, sin el objetivo (revisor de ajedrez, v1.36.1): Juan jugó
   con el otro color o lo cambió a mitad. La guarda vivía adentro de
   `objetivoAjeno`, y Mis posiciones anotaba que ganó con blancas un
   mate dado con negras. Todo lo que se guarde de un final pasa por acá. */
function colorAjeno() {
  if ((POS.cambios || []).some(c => / a (blancas|negras)$/.test(c))) return "cambio";
  return POS.yo !== POS.objYo ? (POS.objYo === "w" ? "blancas" : "negras") : null;
}
function objetivoAjeno() { return POS.objetivo ? colorAjeno() : null; }
/* la banda del arranque del lado de Juan (ver `veredictoObjetivo`) */
function bandaArranqueMia() {
  if (!BANDA_ARRANQUE.has(POS.inicial)) return undefined;
  const b = BANDA_ARRANQUE.get(POS.inicial);
  if (b === null || POS.inicial.split(" ")[1] === POS.yo) return b;
  return b === "ganando" ? "perdiendo" : b === "perdiendo" ? "ganando" : b;
}

/* el camino de la compu se ve donde el "‹" no (estilos-compu, `conRiel`) */
const CAMINO_POS = matchMedia("(pointer: fine) and (min-width: 1000px)");
CAMINO_POS.addEventListener("change", () => { if (VISTA === "posicion") pintarPosicion(); });
function pintarPosicion() {
  if (!POS) return;
  const fin = finPos();
  /* el subtítulo: cómo va y el nivel; al terminar, solo cómo se juega
     (el resultado lo dice la tarjeta) */
  const como = nombreRival(rivalJugado()) + " · con " + (POS.yo === "w" ? "blancas" : "negras");
  /* [PC] en la compu el botón ya dice "Nivel 4 · blancas" (v1.19): el
     subtítulo dice solo cómo va, y lo del nivel queda para el celu, donde
     el botón es un ícono (#posEstado en el celu, #posEstadoCompu en la
     compu: partir el renglón en dos movía un subpíxel en el celu) */
  /* el objetivo, en el título (lo había dejado previsto el revisor en la
     v1.2: "el objetivo del link en el subtítulo"; va en el título porque el
     subtítulo ya cambia con cada jugada) */
  /* [PC] con el camino a la vista ("Posiciones › …", v1.37) el título va
     corto: "Posiciones › Posición para sacar tablas" se cortaba en el panel */
  const conCamino = CAMINO_POS.matches;
  $("posTit").textContent = POS.error || !POS.objetivo || objetivoAjeno() ? "Posición"
    : POS.objetivo === "ganar" ? (conCamino ? "Para ganar" : "Posición para ganar")
    : (conCamino ? "Para sacar tablas" : "Posición para sacar tablas");
  const nivelTxt = nombreRival(NIVEL_POS, true) + " · " + (POS.yo === "w" ? "blancas" : "negras");
  $("posNivelTxt").textContent = nivelTxt;
  /* la pista de esta posición, si se pidió (se borra al jugar o deshacer) */
  const pista = POS.pista && !fin && POS.pista.clave === clavePista() ? POS.pista : null;
  const pistaTxt = pista ? (pista.calculando ? "Buscando una pista…" : textoPista(pista.p, pista.paso)) : "";
  /* mirando atrás, el subtítulo dice qué se ve (navegar las jugadas) */
  const mirTxt = textoMirando(POS.fens, POS.sans, vistaPos());
  $("posEstado").textContent = POS.error ? "" : mirTxt || (fin ? como[0].toUpperCase() + como.slice(1)
    : pistaTxt || estadoPos() + (esMaia(NIVEL_POS) && fenPos().split(" ")[1] !== POS.yo ? "" : " · " + nombreRival(NIVEL_POS)));
  $("posEstadoCompu").textContent = POS.error ? "" : mirTxt || (fin ? "Terminó" : pistaTxt || estadoPos());
  ver("posError", !!POS.error);
  ver("posJuego", !POS.error);
  ver("btnPosAjustes", !POS.error);
  if (POS.error) {
    $("posError").textContent = "El link trae una posición que no se puede jugar: " + POS.error + ".";
    return;
  }
  const kV = vistaPos(), atras = kV < POS.fens.length - 1;
  const fen = POS.fens[kV];
  const c = new Chess(fen);
  if (POS.corona && !coronaVale()) POS.corona = null;
  const cor = POS.corona;
  /* con la columna de coronación abierta se apagan los puntos y el marco de
     la elegida: queda solo la última jugada (revisor de UX, v1.68) */
  const destinos = POS.desde && !atras && !cor ? c.moves({ square: POS.desde, verbose: true }).map(m => m.to) : [];
  /* el tablero de la Partida, del lado de Juan: GIRADO es de la Partida, se
     presta y se devuelve */
  const g = GIRADO;
  GIRADO = POS.yo === "b";
  const pp = !atras && pista && pista.p;
  /* con la jugada de la pista a la vista, sola la flecha verde: retomar
     lo que el motor comió ponía las dos puntas en la misma casilla
     (revisor de UX, v1.38); la del motor sigue en la tira */
  const p2 = pp && pista.paso === 2;
  $("posTablero").innerHTML = dibujar(fen, p2 ? null : POS.ucis[kV - 1] || null, p2 ? pp.uci : null,
    { sinMarcas: true, sinAtras: true, sinAdelante: true, desde: atras || cor ? null : POS.desde, destinos,
      resalta: pp && pista.paso === 1 ? { sq: pp.desde } : null });
  GIRADO = g;
  if (cor) dibujarCorona(cor);
  dibujarCursorPos();
  ayudaTableroPos();
  /* la jugada que llega se desliza, la de Juan y la del motor (v1.33,
     `moverPiezas` en el tablero) */
  POS.llega = moverPiezas($("posTablero"), fen, POS.yo === "b");
  const tira = $("posJugadas");
  const lista = jugadasPos();
  tira.innerHTML = lista || "Todavía no se jugó nada.";
  tira.classList.toggle("vacia", !lista);
  tira.classList.toggle("atras", atras);
  $("posAnt").disabled = kV === 0;
  $("posSig").disabled = !atras;
  $("zonaPosicion").classList.toggle("mirandoAtras", atras);
  /* un solo renglón que no crece: se ven las últimas (o la que se mira), y
     el fundido avisa que hay más a la izquierda */
  centrarTiraPos(ANIMAR_TIRA_POS);
  ver("posFin", !!fin);
  RELOJ_FIN = !!fin;
  if (POS.reloj || $("zonaPosicion").classList.contains("conReloj")) { tictac(); pintarReloj(); }
  /* para el arnés: dejarle a uno `ms` en el reloj */
  window.__relojPos = { dejar: (lado, ms) => { if (POS && POS.reloj && fenPos().split(" ")[1] === lado) { POS.gastado = POS.tiempos[POS.tiempos.length - 1][lado] - ms; POS.relojDesde = null; } } };
  /* desde la primera jugada de Juan: antes no hay partida que abandonar, y
     el final quedaba sin "Otra vez" ni nada que analizar (revisor de UX) */
  ver("posAbandonarFila", !fin);
  $("posAbandonarFila").classList.toggle("sinJugada", !hayJugadaMia());
  if (fin) {
    /* el borde de acento es "se cumplió": con objetivo, el objetivo; sin
       objetivo, ganar, como siempre (revisor de UX, v1.32) */
    const cumplido = POS.objetivo && !objetivoAjeno() ? cumplioObjetivo(fin, POS.objetivo) : fin.gano;
    /* a Mis posiciones, una vez por final (Deshacer y Otra vez lo rearman),
       con una jugada de Juan y con el color de la posición (`anotacionMis`) */
    const an = anotacionMis({ clave: POS.clave, anotado: POS.anotado, fin, mia: hayJugadaMia(), ajeno: colorAjeno(),
                              obj: POS.objetivo, nivel: rivalQueCuenta(POS.nivelMin, POS.maiaMin, (MIS_POS.find(x => x.clave === POS.clave) || {}).nivel, NIVEL_POS), deshizo: POS.deshizo, pista: POS.conPista });
    if (an) {
      POS.anotado = true;
      MIS_POS = anotarTerminada(MIS_POS, POS.clave, an.res, an.logro, Date.now(), an.nivel, an.conDeshacer, an.conPista);
      guardarMis();
    }
    $("posFin").classList.toggle("gano", cumplido);
    $("posFinTit").textContent = fin.titulo;
    $("posFinSub").textContent = fin.sub;
  }
  /* la apertura, mientras se juega: al terminar ya no dice nada útil y la
     tarjeta del final necesita el lugar (vive de 40 px a 760) */
  const apTxt = renglonApertura();
  ver("posApertura", !!apTxt && !fin);
  $("posApertura").textContent = apTxt;
  const arr = fin && POS.objetivo ? bandaArranqueMia() : undefined;
  const ver_ = veredictoObjetivo(POS.objetivo, fin, arr, false, objetivoAjeno());
  ver("posFinObj", !!ver_);
  $("posFinObj").textContent = ver_ || "";
  if (ver_ && arr === undefined && /^Midiendo/.test(ver_)) medirArranque();
  /* la fila de abajo de Rival es la de ese rival (v1.58) */
  const conMaia = esMaia(NIVEL_POS);
  $("posRival").value = conMaia ? "maia" : "motor";
  $("posNivel").value = String(conMaia ? ULTIMO_NIVEL : NIVEL_POS);
  $("posRating").value = String(conMaia ? NIVEL_POS : ULTIMO_RATING);
  ver("filaRating", conMaia); ver("filaNivel", !conMaia); ver("filaVariedad", !conMaia);
  pintarMaia();
  $("posColor").value = POS.yo;
  $("posVariedad").value = VARIEDAD_POS;
  $("posCritico").value = POS.conCritico ? "si" : "no";
  $("posVariedadNota").textContent = notaVariedad(NIVEL_POS, VARIEDAD_POS, !!POS.ap);
  $("posSonido").value = SONIDO_POS;
  $("posDeshacer").disabled = !hayJugadaMia() && !POS.abandono;
  /* terminada, en el celu la fila de jugar se va y la tarjeta toma su
     lugar; Deshacer sigue como ↶ al lado de Analizar, solo si deshace algo
     (lavado del 2-ene) */
  $("zonaPosicion").classList.toggle("terminada", !!fin);
  ver("posDeshacerFin", !!fin && !$("posDeshacer").disabled);
  pintarNota(fin);
  /* la Pista: "Pista", después "La jugada"; apagada cuando no le toca a
     Juan, al terminar y con la jugada entera ya a la vista */
  const pasoP = pista ? pista.paso : 0;
  $("posPistaTxt").textContent = pasoP === 1 && !pista.p.unica ? "Ver la jugada" : "Pista";
  /* en el turno del motor no se apaga (parpadearía en cada jugada, como
     no se apaga Deshacer): el toque espera a que le toque a Juan */
  $("posPista").disabled = POS.error || !!fin || pasoP === 2 || !!(pista && pista.calculando) || !!POS.pidePista;
  $("posPista").setAttribute("aria-label", pasoP === 1 ? "Pista: ver la jugada entera" : "Pista: marcar la pieza que conviene mover");
  $("posReiniciar").disabled = !hayJugadaMia();
  $("posAnalizar").disabled = !hayJugadaMia();
  /* sin jugadas de Juan no hay nada jugado que mandar: se apaga con Analizar */
  $("posProfe").disabled = !hayJugadaMia();
  /* "Posición inicial" apagado si ya se arrancó de ahí: haría lo mismo que
     "Otra vez" (revisor, v1.6) */
  $("posInicial").disabled = POS.inicial === FEN_INICIAL;
  /* si la posición llegó ya terminada, "Otra vez" volvería a lo mismo: un
     principal apagado se ve roto, así que no se muestra (revisor de UX) */
  ver("posOtraVez", hayJugadaMia());
  pintarCadencia();
  /* el motivo excusa a la medida "sin salida" de `tira.mjs`: sin jugada de
     Juan, el final no tiene a qué volver */
  $("posFin").setAttribute("data-desenlace", hayJugadaMia() ? "" : "llegó terminada");
  /* todo cambio de la partida termina pintándose: guardarla acá la guarda
     en cada uno (`guardarSigue`), sin una llamada en cada botón */
  guardarSigue();
}

/* LA HOJA (v1.2): la misma mecánica que la de Ajustes —Listo, tocar afuera
   y Escape (en `revision.js`, con el Tab que no se escapa)—, y el foco va y
   vuelve al botón redondo. */
/* Desde la v1.6 son dos: "hojaPos" (nivel y color) y "hojaNueva" (Nueva
   partida). `HOJA_POS` es la abierta; cerrar devuelve el foco a su botón. */
const HOJAS_POS = { hojaPos: ["btnPosAjustes", "cerrarPos"], hojaNueva: ["btnPosNueva", "cerrarNueva"] };
let HOJA_POS = null;
function verHojaPos(abrir, cual = "hojaPos") {
  if (!abrir) cual = HOJA_POS || cual;
  const [btn, listo] = HOJAS_POS[cual];
  $("fondoAjustes").classList.toggle("oculto", !abrir);
  $(cual).classList.toggle("oculto", !abrir);
  $(btn).setAttribute("aria-expanded", abrir ? "true" : "false");
  HOJA_POS = abrir ? cual : null;
  /* SIN VELO SI ARRANCA DEBAJO DEL TABLERO (v1.27, revisor de UX; DISENO,
     "una hoja que cambia el tablero no lo tapa"): "Jugás con" lo cambia, y
     el velo lo apagaba. Nueva partida lo conserva (`data-velo`): reemplaza
     la partida. Desde la v1.54, con el tope de alto: abajo, después del
     menú de la compu. */
  /* [PC] EN LA COMPU, UN MENÚ COLGADO DEL BOTÓN (v1.6.1, revisor de UX): la
     hoja que sube tapaba el tablero; acá cae debajo del redondo, alineada
     al borde derecho de la columna */
  const h = $(cual);
  if (abrir && window.matchMedia("(min-width: 1000px)").matches) {
    const r = $(btn).getBoundingClientRect(), col = $("posJugadas").getBoundingClientRect();
    h.style.top = Math.round(r.bottom + 8) + "px";
    /* al borde izquierdo de la tarjeta del panel (la planilla va 1 px adentro, v1.19) */
    h.style.left = Math.round(col.left - 1) + "px";
    /* si el menú pasa la ventana (una notebook baja), scrollea adentro */
    h.style.maxHeight = Math.max(160, Math.round(innerHeight - r.bottom - 8 - 16)) + "px";
  } else { h.style.top = ""; h.style.left = ""; h.style.maxHeight = ""; }
  /* EN EL CELU, LA HOJA SE ACORTA A LO QUE QUEDA DEBAJO DEL TABLERO (v1.54,
     revisor de UX; la regla de la hoja de la Partida, `verAjustes`): con la
     fila de los momentos críticos, a 760 tapaba 21 px del tablero. 8 de
     aire, lo demás se baja adentro con la cabecera fija; con menos de 180
     libres no se achica más y vuelve el velo. Nueva partida no: reemplaza
     la partida y lleva velo (`data-velo`). */
  let claro = false;
  if (abrir && !h.style.top && !h.hasAttribute("data-velo")) {
    const t = $("posTablero").getBoundingClientRect();
    if (t.height && t.bottom > 0 && t.bottom < innerHeight) {
      const libre = Math.round(innerHeight - t.bottom - 8);
      h.style.maxHeight = Math.max(180, libre) + "px";
      claro = libre >= 180;
    }
  }
  $("fondoAjustes").classList.toggle("claro", claro);
  /* [PC] colgado no hay "Listo" (v1.19): el foco va a lo primero que se
     elige (la pastilla marcada, o la primera fila prendida) */
  if (abrir && h.style.top) {
    pastillasDe(h, () => {});
    /* abierto con el mouse, el foco va al menú (sin anillo), como Ajustes */
    if (ENTRADA === "mouse") return h.focus();
    const f = h.querySelector(".ajSeg [aria-checked=true]") || [...h.querySelectorAll(".posHojaBtn")].find(b => !b.disabled);
    if (f) return f.focus();
  }
  (abrir ? $(listo) : $(btn)).focus();
}
const hojaPosAbierta = () => !!HOJA_POS;
/* [PC] el menú colgado no sigue a la columna si cambia la ventana: se
   cierra (revisor, v1.6.1). La hoja del celu no tiene `top` y no se toca. */
window.addEventListener("resize", () => { if (HOJA_POS && $(HOJA_POS).style.top) verHojaPos(false); });
/* [PC] el mismo botón cierra su menú, y el otro lo cambia (v1.19: en la
   compu los dos quedan por encima del fondo) */
const alternarHojaPos = cual => { const era = HOJA_POS; if (era) verHojaPos(false); if (era !== cual) verHojaPos(true, cual); };
$("btnPosAjustes").onclick = seguro("posición: la hoja", () => alternarHojaPos("hojaPos"));
$("cerrarPos").onclick = seguro("posición: cerrar la hoja", () => verHojaPos(false));
$("btnPosNueva").onclick = seguro("posición: nueva partida", () => alternarHojaPos("hojaNueva"));
$("cerrarNueva").onclick = seguro("posición: cerrar nueva partida", () => verHojaPos(false));
/* DESDE LA INICIAL (v1.6): con el mismo color, y sin el link de la que
   estaba (recargar abre la inicial, como desde la barra) */
$("posInicial").onclick = seguro("posición: desde la inicial", () => {
  verHojaPos(false);
  abrirPosicion(FEN_INICIAL, { color: POS ? POS.yo : "w", link: "", seguir: false });
});

/* TOCAR LA PIEZA Y DESPUÉS ADÓNDE. Solo las de Juan y solo en su turno.
   El dedo, el mouse y Enter sobre el cursor (`tocarCasillaPos`) son el
   mismo toque. */
$("posTablero").addEventListener("click", seguro("posición: tocar", ev => {
  const r = ev.target.closest && ev.target.closest("[data-sq]");
  if (r) tocarCasillaPos(r.dataset.sq);
}));
function tocarCasillaPos(sq) {
  if (!POS || POS.error) return;
  const c = juegoPos();
  /* mirando atrás no se mueve: el toque vuelve a la última, quieto y sin
     elegir pieza (el tablero cambia bajo el dedo; revisor de UX) */
  if (mirandoAtras()) return irAVistaPos(POS.fens.length - 1);
  if (c.game_over() || c.turn() !== POS.yo) return;
  if (POS.desde) {
    const m = c.moves({ square: POS.desde, verbose: true }).find(x => x.to === sq);
    /* LA CORONACIÓN PREGUNTA A QUÉ (v1.68; antes iba siempre a dama) */
    if (m && m.promotion) return abrirCorona(m.from, m.to);
    if (m) return moverPos(m.from + m.to);
  }
  const p = c.get(sq);
  POS.desde = p && p.color === POS.yo && c.moves({ square: sq }).length && POS.desde !== sq ? sq : null;
  pintarPosicion();
}

/* ARRASTRAR LA PIEZA (v1.70, etapa 4; v1.1: "hoy es tocar y tocar"). El
   arrastre de la Partida (`arrastrarEn`, en `tablero.js`) con las reglas de
   acá: solo las piezas de Juan que pueden mover, en su turno, mirando la
   última y sin la columna de coronación abierta. Agarrar es elegirla y
   soltar es tocar la casilla (`tocarCasillaPos`), así que coronar abre la
   columna igual que con dos toques. Soltar afuera o en la misma casilla la
   deja elegida, como en la Partida. */
const sePuedeArrastrarPos = () => {
  if (!POS || POS.error || POS.corona || mirandoAtras()) return false;
  const c = juegoPos();
  return !c.game_over() && c.turn() === POS.yo;
};
arrastrarEn($("posTablero"), {
  puede: sePuedeArrastrarPos,
  agarra: sq => {
    const c = juegoPos(), p = c.get(sq);
    return !!(p && p.color === POS.yo && c.moves({ square: sq }).length);
  },
  alLevantar: sq => { POS.desde = sq; pintarPosicion(); },
  alSoltar: (de, a) => { if (!a || a === de) pintarPosicion(); else tocarCasillaPos(a); },
  alTocar: sq => tocarCasillaPos(sq),
  alCancelar: () => pintarPosicion(),
});

/* [PC] EL TABLERO CON TECLADO (etapa 4, "Posiciones con teclado"; revisor
   de UX, v1.1: Tab se salteaba el tablero). `#posTablero` se alcanza con
   Tab; con el foco ahí, las flechas mueven un cursor de casilla en casilla
   (en la dirección de la pantalla, también con negras) y Enter o Espacio
   la tocan, igual que el dedo: elegir la pieza, elegir adónde, abrir la
   columna de coronación. Escape suelta la pieza elegida. El cursor es el
   aro de foco de §1.7 en la casilla, y se ve solo con el foco de teclado
   (`.conCursor`, que prende Tab o una flecha y apaga el mouse): el clic no
   enfoca el tablero, para que ← → sigan pasando jugadas al jugar con el
   mouse. Arranca en la pieza elegida o en el rey de Juan. */
let CURSOR_POS = null;
function dibujarCursorPos() {
  const svg = $("posTablero").querySelector("svg");
  const r = CURSOR_POS && svg && svg.querySelector(`rect[data-sq="${CURSOR_POS}"]`);
  if (!r) return;
  const NS = "http://www.w3.org/2000/svg", x = +r.getAttribute("x"), y = +r.getAttribute("y"), L = +r.getAttribute("width");
  /* 2 px de pantalla pegados al borde de la casilla, en todo ancho: el
     trazo no escala (`vector-effect`) y el margen es 1 px de pantalla */
  const vb = svg.viewBox.baseVal, w = svg.getBoundingClientRect().width;
  const m = vb && vb.width && w ? vb.width / w : .5;
  /* y adentro, 1 px de `--fondo`: el acento solo da 1,5:1 contra las
     casillas (revisor de UX, v1.69); con la raya oscura, 5:1 y 12,6:1 */
  const g = document.createElementNS(NS, "g");
  g.setAttribute("class", "cursorPos");
  g.innerHTML = `<rect class="cursorAro" x="${x + m}" y="${y + m}" width="${L - 2 * m}" height="${L - 2 * m}"/>` +
    `<rect class="cursorRaya" x="${x + 2.5 * m}" y="${y + 2.5 * m}" width="${L - 5 * m}" height="${L - 5 * m}"/>`;
  /* debajo de la columna de coronación, si está abierta */
  const cor = svg.querySelector(".corona");
  cor ? svg.insertBefore(g, cor) : svg.appendChild(g);
  /* sobre la pieza elegida, el marco violeta se corre 4 px adentro para no
     pegarse al cursor (solo con el cursor a la vista) */
  if (CURSOR_POS === POS.desde && $("posTablero").classList.contains("conCursor")) {
    const v = svg.querySelector('rect[stroke="#6a1b9a"]');
    if (v) for (const [a, d] of [["x", 4 * m], ["y", 4 * m], ["width", -8 * m], ["height", -8 * m]]) v.setAttribute(a, +v.getAttribute(a) + d);
  }
}
function cursorDeArranque() {
  if (POS.desde) return POS.desde;
  const c = juegoPos();
  for (const f of c.board()) for (const x of f) if (x && x.type === "k" && x.color === POS.yo) return x.square;
  return "e1";
}
/* sale `true` si la tecla era del tablero */
function teclaTableroPos(ev) {
  if (ev.target !== $("posTablero") || !POS || POS.error || ev.ctrlKey || ev.altKey || ev.metaKey) return false;
  const k = ev.key;
  const mov = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k];
  if (mov) {
    ev.preventDefault();
    $("posTablero").classList.add("conCursor");
    if (!CURSOR_POS) CURSOR_POS = cursorDeArranque();
    else {
      const s = POS.yo === "b" ? -1 : 1;
      const f = Math.min(7, Math.max(0, CURSOR_POS.charCodeAt(0) - 97 + s * mov[0]));
      const r = Math.min(7, Math.max(0, +CURSOR_POS[1] - 1 + s * mov[1]));
      CURSOR_POS = String.fromCharCode(97 + f) + (r + 1);
    }
    pintarPosicion();
    return true;
  }
  if (k === "Enter" || k === " ") {
    ev.preventDefault();
    $("posTablero").classList.add("conCursor");
    if (!CURSOR_POS) { CURSOR_POS = cursorDeArranque(); pintarPosicion(); return true; }
    tocarCasillaPos(CURSOR_POS);
    return true;
  }
  if (k === "Escape" && POS.desde) { ev.preventDefault(); POS.desde = null; pintarPosicion(); return true; }
  return false;
}
/* el clic no enfoca el tablero, pero suelta lo que tenía el foco (la caja
   de la Nota), como cualquier clic afuera (revisor de UX, v1.69) */
$("posTablero").addEventListener("mousedown", ev => {
  ev.preventDefault();
  const a = document.activeElement;
  if (a && a !== $("posTablero") && !$("posTablero").contains(a) && a !== document.body) a.blur();
  if ($("posTablero").classList.contains("conCursor")) { $("posTablero").classList.remove("conCursor"); pintarPosicion(); }
});
$("posTablero").addEventListener("focus", () => {
  if (ENTRADA !== "tecla" || !POS) return;
  if (!CURSOR_POS) CURSOR_POS = cursorDeArranque();
  $("posTablero").classList.add("conCursor");
  pintarPosicion();
});
$("posTablero").addEventListener("blur", () => {
  if (!$("posTablero").classList.contains("conCursor")) return;
  /* el foco que pasa a la columna de coronación no apaga el cursor */
  setTimeout(() => { if (!$("posTablero").contains(document.activeElement)) { $("posTablero").classList.remove("conCursor"); if (POS) pintarPosicion(); } });
});
window.addEventListener("resize", () => ayudaTableroPos());
/* [PC] EL RENGLÓN DE AYUDA, MIENTRAS EL TABLERO TIENE EL FOCO DE TECLADO
   (la D del revisor de UX, sumada a la A): con el foco ahí las flechas
   dejan de pasar jugadas, y ese cambio de modo es lo único que no se
   adivina. Bajo las letras, sin tomar lugar: si en ese alto no entra
   dentro de la ventana, no sale. Solo en la compu. */
function ayudaTableroPos() {
  const p = $("posTecladoAyuda"), t = $("posTablero"), svg = t.querySelector("svg");
  /* terminada o mirando atrás, Enter no toca nada: el renglón no sale
     (revisor de UX, v1.69) */
  const ver = !!svg && AJ_COMPU() && VISTA === "posicion" && t.classList.contains("conCursor") && document.activeElement === t &&
              !!POS && !finPos() && !mirandoAtras();
  if (ver) {
    const r = svg.getBoundingClientRect();
    ver && (p.style.left = Math.round(r.left + scrollX) + "px", p.style.width = Math.round(r.width) + "px",
            p.style.top = Math.round(r.bottom + scrollY + 4) + "px");
    p.classList.toggle("oculto", r.bottom + 4 + 20 > innerHeight);
  } else p.classList.add("oculto");
}

/* ELEGIR LA PIEZA AL CORONAR (v1.68; la A de cuatro, como lichess): una
   columna de cuatro círculos sobre la casilla de llegada, hacia el centro
   (dama, caballo, torre, alfil), con `--velo` sobre el resto del tablero.
   Vive dentro del SVG para escalar con él en todo ancho. Tocar una pieza
   juega; tocar cualquier otra cosa (el tablero, la tira, un botón) solo
   cancela y el toque se consume, para que nada corra con una jugada a
   medias. Escape cancela; ↑ ↓ y Tab recorren las cuatro; Enter o Espacio
   elige (`teclaCorona`, desde `gestos.js`). La columna llega y se va
   quieta: es un cambio de estado. `POS.corona` no se guarda: recargar con
   ella abierta vuelve con el peón sin mover. */
const CORONA = [["q", "Dama"], ["n", "Caballo"], ["r", "Torre"], ["b", "Alfil"]];
/* sigue valiendo si es la última, le toca a Juan y esa coronación es legal
   (Deshacer, Otra vez, navegar o el reloj en cero la cierran solos) */
function coronaVale() {
  const k = POS && POS.corona;
  if (!k || POS.error || finPos() || mirandoAtras()) return false;
  const c = juegoPos();
  return c.turn() === POS.yo && c.moves({ square: k.desde, verbose: true }).some(m => m.to === k.hasta && m.promotion);
}
function abrirCorona(desde, hasta) {
  POS.corona = { desde, hasta };
  pintarPosicion();
  /* con teclado el foco va a la dama; con el dedo o el mouse, no (el aro
     de foco sobre la que está bajo el dedo es ruido; las teclas igual
     andan, `teclaCorona`) */
  const d = ENTRADA === "tecla" && $("posTablero").querySelector('[data-corona="q"]');
  if (d) d.focus({ preventScroll: true });
}
function cerrarCorona(foco) {
  if (!POS || !POS.corona) return;
  POS.corona = null; POS.desde = null;
  pintarPosicion();
  if (foco) focoAlTableroPos();
}
/* el foco vuelve a `#posTablero`, que es el que atiende las flechas, con el
   cursor donde quedó (revisor de UX, v1.69: iba al svg de adentro o a
   <body>, y había que volver con cuatro Tab) */
function focoAlTableroPos(sq) {
  if (sq) CURSOR_POS = sq;
  $("posTablero").classList.add("conCursor");
  $("posTablero").focus({ preventScroll: true });
  pintarPosicion();
}
function elegirCorona(p) {
  const k = POS && POS.corona;
  if (!k || !coronaVale()) return cerrarCorona();
  POS.corona = null;
  /* con teclado, el foco estaba en la pieza de la columna, que se va */
  const conTecla = $("posTablero").contains(document.activeElement);
  moverPos(k.desde + k.hasta + p);
  if (conTecla) focoAlTableroPos(k.hasta);
}
const coronaAbierta = () => !!(POS && POS.corona);
function dibujarCorona(k) {
  const svg = $("posTablero").querySelector("svg");
  const r = svg && svg.querySelector(`rect[data-sq="${k.hasta}"]`);
  if (!r) return;
  const NS = "http://www.w3.org/2000/svg", x = +r.getAttribute("x"), y = +r.getAttribute("y"), L = +r.getAttribute("width");
  const casillas = [...svg.querySelectorAll("rect[data-sq]")];
  const x0 = Math.min(...casillas.map(e => +e.getAttribute("x"))), y0 = Math.min(...casillas.map(e => +e.getAttribute("y")));
  /* la casilla de llegada es siempre la de arriba (en Posiciones el color
     de Juan va abajo), así que la columna baja */
  const abajo = y < y0 + 4 * L ? 1 : -1;
  const g = document.createElementNS(NS, "g");
  g.setAttribute("class", "corona"); g.setAttribute("role", "dialog");
  g.setAttribute("aria-label", "Coronar en " + k.hasta);
  /* cada pieza recibe el toque en toda su casilla, no solo en el círculo:
     la esquina caía en el velo y cancelaba (revisor de UX, v1.68) */
  let h = `<rect class="coronaVelo" x="${x0}" y="${y0}" width="${8 * L}" height="${8 * L}"/>`;
  const color = POS.yo, esc = (L * .84 / LADO_PIEZA).toFixed(4);
  CORONA.forEach(([p, nombre], i) => {
    const yy = y + abajo * i * L;
    h += `<g class="coronaPz" data-corona="${p}" tabindex="0" role="button" aria-label="${nombre}">` +
         `<rect class="coronaToque" x="${x}" y="${yy}" width="${L}" height="${L}"/>` +
         `<rect class="coronaAro" x="${x + 2}" y="${yy + 2}" width="${L - 4}" height="${L - 4}" rx="${(L - 4) / 2}"/>` +
         `<use href="#cb-${color}${p}" transform="translate(${x + L * .08} ${yy + L * .08}) scale(${esc})"/></g>`;
  });
  g.innerHTML = h;
  svg.appendChild(g);
}
/* las teclas con la columna abierta: sale `true` si la tecla era suya */
function teclaCorona(ev) {
  if (!coronaAbierta()) return false;
  const l = [...$("posTablero").querySelectorAll("[data-corona]")];
  const i = l.indexOf(document.activeElement);
  if (ev.key === "Escape") { ev.preventDefault(); cerrarCorona(true); return true; }
  if (ev.key === "ArrowDown" || ev.key === "ArrowUp" || ev.key === "Tab") {
    ev.preventDefault();
    const paso = ev.key === "ArrowUp" || (ev.key === "Tab" && ev.shiftKey) ? -1 : 1;
    l[(i < 0 ? 0 : i + paso + l.length) % l.length].focus({ preventScroll: true });
    return true;
  }
  if ((ev.key === "Enter" || ev.key === " ") && i >= 0) { ev.preventDefault(); elegirCorona(l[i].dataset.corona); return true; }
  /* las demás (← →, Ctrl+Z) no corren con una jugada a medias */
  if (/^Arrow|^Home$|^End$/.test(ev.key) || ((ev.ctrlKey || ev.metaKey) && /^z$/i.test(ev.key))) { ev.preventDefault(); return true; }
  return false;
}
/* tocar con la columna abierta: una pieza elige, cualquier otra cosa
   cancela y se consume (en captura, antes que el botón tocado) */
document.addEventListener("click", ev => {
  if (!coronaAbierta()) return;
  const b = ev.target.closest && ev.target.closest("#posTablero [data-corona]");
  ev.preventDefault(); ev.stopPropagation();
  if (b) elegirCorona(b.dataset.corona); else cerrarCorona();
}, true);

function moverPos(uci) {
  const c = new Chess(fenPos());
  /* sin letra, dama (la del motor y las guardadas traen la suya) */
  const m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || "q" });
  if (!m) return;
  /* el que mueve con el reloj en cero ya perdió: la jugada llegó tarde
     (el motor que contesta entre dos vueltas del reloj, o Juan) */
  if (POS.reloj && relojQueCorre(POS, RELOJ_FIN) === m.color && quedaReloj(m.color) <= 0) return seAcaboElTiempo(m.color);
  anotarReloj(m.color);
  POS.fens.push(c.fen()); POS.sans.push(m.san); POS.ucis.push(m.from + m.to + (m.promotion || ""));
  POS.desde = null; POS.pista = null; POS.corona = null;
  pegarNota(POS.sans.length - 1);
  pintarPosicion();
  /* la Pista tocada en el turno del motor, ahora que le toca a Juan */
  if (POS.pidePista && sePuedePista()) pedirPista();
  /* las dos llegan deslizándose y suenan al apoyarse (la de Juan llegaba
     quieta y sonaba enseguida, de la v1.23 a la v1.33) */
  const tipo = tipoDeSon(c.fen(), !!m.captured);
  if (POS.llega) setTimeout(() => sonarPos(tipo, !!m.captured), POS.llega);
  else sonarPos(tipo, !!m.captured);
  turnoDelMotor();
}

/* EL SONIDO (v1.25): golpes de piezas de verdad sobre un tablero de
   madera, grabados por otros y libres (CC0, freesound; autores y links en
   el traspaso). Cada familia sale de una sola grabación: mover, comer (dos
   golpes pegados), jaque (el golpe más fuerte) y fin, uno solo para mate y
   tablas (el resultado lo dice la tarjeta): el rey volteado en A, C y E y
   el botón del reloj en B y D. Al terminar suena la jugada y, un rato
   después, el fin. Va por Web Audio y no por <audio>: arranca sin demora y
   no se confunde con el sonido mudo que cuida el análisis (`prenderSonido`).
   Se baja solo la familia elegida, al abrir Posiciones o una partida
   (desde la v1.40 suena también en la Partida, `sonarAlPasar`); el contexto de
   audio nace recién con un toque de Juan (su jugada, o el selector), que es
   lo que piden los navegadores para sonar, y ahí se decodifica. */
let AUDIO_POS = null;
const CRUDOS = {}, SONES = {};
function archivosSon(fam) {
  return { mover: fam + "-mover", comer: fam + "-comer", jaque: fam + "-jaque",
           fin: "fin-" + ("ACE".includes(fam) ? "rey" : "reloj") };
}
function cargarSonidos(fam = SONIDO_POS) {
  if (fam === "no" || !window.fetch) return;
  for (const n of Object.values(archivosSon(fam))) {
    if (CRUDOS[n]) continue;
    CRUDOS[n] = fetch("sonidos/" + n + ".wav").then(r => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.arrayBuffer();
    });
    CRUDOS[n].catch(e => { delete CRUDOS[n]; window.LOG.add("·", "posición: no bajó el sonido " + n + ": " + (e && e.message || e)); });
  }
}
function tocarSon(n, demora) {
  if (!CRUDOS[n]) return;
  if (!SONES[n]) SONES[n] = CRUDOS[n].then(b => new Promise((ok, mal) => AUDIO_POS.decodeAudioData(b.slice(0), ok, mal)));
  SONES[n].then(buf => {
    const f = AUDIO_POS.createBufferSource();
    f.buffer = buf;
    f.connect(AUDIO_POS.destination);
    f.start(AUDIO_POS.currentTime + (demora || 0));
  }).catch(e => { delete SONES[n]; window.LOG.add("·", "posición: no suena " + n + ": " + (e && e.message || e)); });
}
/* `fam`: la familia que suena; de fábrica la de Posiciones (la Partida
   pasa la suya, v1.42) */
function sonarPos(tipo, comio, fam = SONIDO_POS) {
  if (fam === "no") return;
  try {
    cargarSonidos(fam);
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    /* sin ningún toque todavía (juega primero el motor) no nace: el
       navegador lo dejaría mudo y lo anota como error */
    const ua = navigator.userActivation;
    if (!AUDIO_POS && ua && !ua.hasBeenActive) return;
    if (!AUDIO_POS) AUDIO_POS = new A();
    if (AUDIO_POS.state === "suspended") AUDIO_POS.resume();
    const a = archivosSon(fam);
    if (tipo === "fin") { tocarSon(comio ? a.comer : a.mover); tocarSon(a.fin, 0.45); }
    else tocarSon(a[tipo]);
  } catch (e) { window.LOG.add("·", "posición: sin sonido: " + (e && e.message || e)); }
}

/* EL TURNO DEL MOTOR. Si cambió la posición mientras pensaba (deshacer,
   empezar de nuevo, cambiar de color), lo que contesta se tira: `PENSANDO`
   es el número del turno, y cada cambio lo sube. */
/* QUE NO CONTESTE AL INSTANTE (v1.23): en los niveles bajos el motor
   contesta en decenas de ms y parecía leer una tabla (Juan, 26-nov). Cada
   jugada espera un rato distinto, contado desde que le tocó: si pensó más,
   no se suma nada. */
/* `__esperaPos` la fija el arnés (`tira.mjs`), para que las capturas no
   dependan del sorteo */
const ESPERA_POS = window.__esperaPos || [500, 1500];
async function turnoDelMotor() {
  if (POS.error) return;
  const fen = fenPos();
  const c = juegoPos();
  if (c.game_over() || c.turn() === POS.yo) return;
  const yo = ++PENSANDO;
  const t0 = performance.now();
  let espera = ESPERA_POS[0] + Math.random() * (ESPERA_POS[1] - ESPERA_POS[0]);
  /* CON RELOJ, piensa según lo que le queda: la profundidad del nivel es
     lo que manda y el tiempo es un tope; la espera de "parece que piensa"
     tampoco pasa ese tope, que también corre en su reloj */
  const tope = POS.reloj && POS.ucis.length >= 2 ? tiempoDelMotor(quedaReloj(c.turn()), POS.reloj.inc) : 0;
  if (tope) espera = Math.min(espera, tope);
  const maia = esMaia(NIVEL_POS) ? NIVEL_POS : 0;
  try {
    /* CONTRA MAIA (v1.58): el motor queda solo para los momentos críticos.
       Con apertura en el link, la jugada sale del libro y la elige ella */
    if (maia) {
      const libro = POS.ap ? await candidatasDeApertura(yo, fen) : null;
      if (yo !== PENSANDO || fenPos() !== fen) return;
      /* con la gente, la elige la gente (Maia, si la gente no llega) */
      const deGente = libro && libro.length === 1 ? null : await jugadaDeGente(yo, fen, libro);
      if (yo !== PENSANDO || fenPos() !== fen) return;
      if (deGente) return await mostrarJugadaRival(yo, fen, deGente, espera, t0, maia);
      const legales = c.moves({ verbose: true }).map(m => m.from + m.to + (m.promotion || ""));
      let r;
      try { r = await jugadaDeMaia(fen, maia, libro || legales); }
      catch (e) { if (yo === PENSANDO) pintarPosicion(); return; /* la caja de Maia dice qué pasó */ }
      if (yo !== PENSANDO || fenPos() !== fen) return;
      if (!window.__esperaPos) espera = esperaDeMaia(r.duda, Math.random());
      if (tope) espera = Math.min(espera, tope);
      return await mostrarJugadaRival(yo, fen, r.uci, espera, t0, maia);
    }
    if (!MOTOR_POS) { MOTOR_POS = new Motor("posición"); }
    await MOTOR_POS.arrancar(16);
    if (PEDIDO_POS) { MOTOR_POS.w.postMessage("stop"); await PEDIDO_POS.catch(() => {}); }
    if (yo !== PENSANDO) return;
    const nivel = NIVEL_POS, n = NIVELES[nivel - 1];
    let jugada = await jugadaDeApertura(yo, fen);
    if (yo !== PENSANDO || fenPos() !== fen) return;
    if (!jugada) {
      MOTOR_POS.enviar("setoption name Skill Level value " + n.skill);
      /* LA MEMORIA LIMPIA EN CADA BÚSQUEDA (7-dic): sin `ucinewgame` el
         nivel 8 cambiaba de jugada por lo que quedaba de la anterior (tras
         1.e4: e5, e6 o c5); limpia, la única variedad es la que se elige */
      const mpv = mpvDelTurno(nivel, VARIEDAD_POS);
      if (mpv > 1) { MOTOR_POS.multiPV(mpv); MPV_POS = true; }
      /* con las jugadas, para que vea las repeticiones */
      PEDIDO_POS = MOTOR_POS.analizar(POS.inicial, n.prof, true, POS.ucis.slice(), undefined, undefined, tope ? Math.max(50, tope - (performance.now() - t0)) : undefined);
      const r = await PEDIDO_POS;
      PEDIDO_POS = null;
      if (MPV_POS) { MOTOR_POS.multiPV(1); MPV_POS = false; }
      jugada = mpv > 1 ? elegirConVariedad([{ cp: r.cp, mate: r.mate, mov: r.mejor }, r.segunda, r.tercera], r.mejor, VARIEDAD_POS, Math.random()) : r.mejor;
    }
    if (yo !== PENSANDO || fenPos() !== fen || !jugada) return;
    await mostrarJugadaRival(yo, fen, jugada, espera, t0, nivel);
  } catch (e) {
    PEDIDO_POS = null;
    if (MPV_POS) { MPV_POS = false; if (MOTOR_POS) MOTOR_POS.multiPV(1); }
    window.mostrarError("posición: el motor", e);
  }
}
/* la jugada ya elegida, del motor o de Maia, hasta que se ve en el tablero */
async function mostrarJugadaRival(yo, fen, jugada, espera, t0, rival) {
  /* el momento crítico se mira mientras el rival "piensa": aparece con
     su jugada, no después */
  const critico = await mirarCritico(yo, fen, jugada);
  if (yo !== PENSANDO || fenPos() !== fen) return;
  const falta = espera - (performance.now() - t0);
  if (falta > 0) await new Promise(ok => setTimeout(ok, falta));
  if (yo !== PENSANDO || fenPos() !== fen) return;
  /* la Pista tocada durante la espera también cuenta: se mira justo antes
     de mostrar, porque `moverPos` la pide y la apaga (revisor de ajedrez) */
  const pidio = !!POS.pidePista;
  /* quién movió, para lo logrado: antes de `moverPos`, que puede terminarla */
  const k = esMaia(rival) ? "maiaMin" : "nivelMin";
  POS[k] = Math.min(POS[k] || rival, rival);
  moverPos(jugada);
  if (critico && !pidio && POS.conCritico && POS.ucis.join(" ") === critico.split(" moves ")[1]) frenarCritico(critico);
}
/* EL MOMENTO CRÍTICO (v1.52, etapa "Pensar en voz alta"). Con la jugada
   del motor ya elegida, se mira la posición que le queda a Juan: el motor a
   fuerza plena, MultiPV 2, profundidad 12 (alcanza: contra 18 marca lo
   mismo, y en el celu tarda lo que la espera), con la historia y solo entre
   lo que Juan puede jugar, como la Pista. Si `momentoCritico` dice que sí,
   devuelve la clave de esa posición (arranque y jugadas, como la Pista);
   si algo falla, null: el momento crítico nunca traba la jugada. La primera
   jugada de un link no frena: esa posición la eligió Juan. */
const PROF_CRITICO = 12;
async function mirarCritico(yo, fen, jugada) {
  if (!POS.conCritico) return null;
  try {
    const c = new Chess(fen);
    const hizo = c.move({ from: jugada.slice(0, 2), to: jugada.slice(2, 4), promotion: jugada[4] || "q" });
    if (!hizo || c.game_over()) return null;
    const ucis = POS.ucis.concat(jugada), clave = POS.inicial + " moves " + ucis.join(" ");
    const fen2 = c.fen(), legales = c.moves({ verbose: true });
    const libro = await cargarLibro();
    if (yo !== PENSANDO) return null;
    const vistos = POS.criticos || [];
    const ctx = { legales: legales.length, deLibro: libro.pos.has(claveLibro(fen2)), esRecaptura: false,
                  k: Math.floor(ucis.length / 2), yaVisto: vistos.some(x => x.clave === clave),
                  momentos: vistos.filter(x => (clave + " ").startsWith(x.clave + " ")).map(x => x.k),
                  pistaPedida: !!POS.pidePista };
    /* lo que se sabe sin el motor, antes de pedirle nada */
    if (!momentoCritico({ mate: 1, segunda: { cp: 0 } }, ctx)) return null;
    /* contra Maia el motor puede no haber arrancado todavía (v1.58) */
    if (!MOTOR_POS) { MOTOR_POS = new Motor("posición"); }
    await MOTOR_POS.arrancar(16);
    if (PEDIDO_POS) { MOTOR_POS.w.postMessage("stop"); await PEDIDO_POS.catch(() => {}); }
    if (yo !== PENSANDO) return null;
    MOTOR_POS.enviar("setoption name Skill Level value 20");
    MOTOR_POS.multiPV(2); MPV_POS = true;
    PEDIDO_POS = MOTOR_POS.analizar(POS.inicial, PROF_CRITICO, true, ucis);
    const r = await PEDIDO_POS;
    PEDIDO_POS = null;
    MOTOR_POS.multiPV(1); MPV_POS = false;
    if (yo !== PENSANDO || !r || !r.mejor) return null;
    const mejor = legales.find(m => m.from + m.to + (m.promotion || "") === r.mejor);
    ctx.esRecaptura = esRecapturaDe(hizo, mejor);
    ctx.pistaPedida = !!POS.pidePista;
    /* `__criticoSiempre`: el arnés lo prende para ver la caja sin buscar una
       posición (como `__esperaPos`); el tope y la separación siguen valiendo */
    if (!window.__criticoSiempre && !momentoCritico(r, ctx)) return null;
    return clave;
  } catch (e) {
    PEDIDO_POS = null;
    if (MPV_POS) { MPV_POS = false; if (MOTOR_POS) MOTOR_POS.multiPV(1); }
    if (!/cancelado/.test(e && e.message)) window.LOG && window.LOG.add("!", "momento crítico: " + (e.message || e));
    return null;
  }
}
/* frena: la caja de la Nota se abre con la pregunta (la C del revisor de
   UX), sin foco (el teclado movería el tablero) y sin arrancar el dictado
   (eso es tocar Nota, como siempre). No traba nada: si Juan mueve igual,
   la caja vacía no deja nota. Una nota vieja abierta deja su lugar. */
function frenarCritico(clave) {
  (POS.criticos = POS.criticos || []).push({ clave, k: Math.floor(POS.ucis.length / 2) });
  POS.critico = clave;
  /* el momento crítico pregunta por la posición de ahora: mirando atrás,
     vuelve a la última (la guarda se lee acá, cuando se muestra) */
  const atras = mirandoAtras();
  POS.mira = null;
  POS.notaAbierta = null; POS.notaEditando = true;
  /* con el tablero en otra posición, se repinta entero (revisor de
     ajedrez: solo la tira dejaba el tablero atrás y los toques en la última) */
  if (atras) pintarPosicion(); else repintarTiraPos();
}
/* la caja es la del momento crítico mientras Juan no movió de ahí */
const criticoAca = () => !!(POS && POS.conCritico && POS.critico && POS.critico === clavePista() && !finPos() &&
                           juegoPos().turn() === POS.yo);

/* LA JUGADA DE LA APERTURA, o null si no hay apertura o ya no se sigue.
   Con más de una candidata, el motor las mira todas con fuerza plena
   (`searchmoves`, MultiPV = cuántas) y se sortea entre las que quedan a
   30 de la mejor (`elegirDeLibro`); el MultiPV vuelve a 1 para el resto. */
const PROF_APERTURA = 12;
let MPV_POS = false;
async function candidatasDeApertura(yo, fen) {
  if (!POS.ap) return null;
  const mapa = await mapaDelLink(POS.ap);
  if (yo !== PENSANDO || fenPos() !== fen) return null;
  const plan = planApertura(POS.ap, mapa, POS.inicial, POS.ucis);
  return plan.estado === "sigue" && plan.candidatas.length ? plan.candidatas : null;
}
async function jugadaDeApertura(yo, fen) {
  const candidatas = await candidatasDeApertura(yo, fen);
  if (yo !== PENSANDO || fenPos() !== fen) return null;
  if (candidatas && candidatas.length === 1) return candidatas[0];
  const deGente = await jugadaDeGente(yo, fen, candidatas);
  if (deGente || !candidatas) return deGente;
  MOTOR_POS.enviar("setoption name Skill Level value 20");
  MOTOR_POS.multiPV(candidatas.length); MPV_POS = true;
  PEDIDO_POS = MOTOR_POS.analizar(POS.inicial, PROF_APERTURA, true, POS.ucis.slice(), candidatas);
  const r = await PEDIDO_POS;
  PEDIDO_POS = null;
  MOTOR_POS.multiPV(1); MPV_POS = false;
  return elegirDeLibro(r.lineas, candidatas, Math.random(), VARIEDAD_POS);
}
/* la jugada de la gente (`gente=si`), o null: sin apertura, mientras la
   gente llegue; con apertura, solo entre las de libro (`candidatas`) y
   mientras el libro la siga. Contra Maia también: la elige la gente */
async function jugadaDeGente(yo, fen, candidatas) {
  if (!POS.ap || !POS.ap.gente) return null;
  if ((POS.ap.nombres || POS.ap.linea) && !candidatas) return null;
  await cargarGente();
  if (yo !== PENSANDO || fenPos() !== fen || !GENTE.mapa) return null;
  if (planGente(GENTE.mapa, POS.fens).estado !== "sigue") return null;
  return elegirDeGente(GENTE.mapa, fen, candidatas, Math.random(), esMaia(NIVEL_POS) ? "poca" : VARIEDAD_POS);
}
/* el árbol del libro (aperturas-arbol.json, lo arma arbol-aperturas.mjs):
   se baja solo si un link trae apertura, y una vez */
let ARBOL_PEDIDO = null;
function cargarArbol() {
  return ARBOL_PEDIDO = ARBOL_PEDIDO || fetch("./aperturas-arbol.json").then(r => r.json())
    .catch(e => { window.LOG.add("!", "sin árbol de aperturas: " + (e.message || e)); return { hijos: [] }; });
}
const MAPAS_AP = new Map();
async function mapaDelLink(ap) {
  if (!ap || !ap.nombres) return null;
  const clave = ap.nombres.join("|");
  if (!MAPAS_AP.has(clave)) {
    const [lib, arb] = await Promise.all([cargarLibro(), cargarArbol()]);
    /* sin libro o sin árbol no es "no encontré": es que no bajó */
    MAPAS_AP.set(clave, lib.lista && lib.lista.length && arb.hijos.length ? mapaApertura(lib.lista, lib.nombres, arb.hijos, ap.nombres) : { falta: true });
  }
  return MAPAS_AP.get(clave);
}
/* el nombre como lo dice la app; si pasa de 28 letras, el de la familia:
   con más, "…dejó la apertura con 12…Nbc6; el motor juega por su cuenta."
   pasa de los dos renglones que se reservan a 386 (revisor de UX, 7-dic) */
const nombreCortoAp = n => { const e = aperturaEs(n); return e.largo.length <= 28 ? e.largo : e.corto; };
/* el renglón; mientras baja el libro, nada (y se pinta al llegar) */
function renglonApertura() {
  if (!POS || !POS.ap || POS.error) return "";
  if (POS.ap.nombres && !MAPAS_AP.has(POS.ap.nombres.join("|"))) {
    mapaDelLink(POS.ap).then(() => pintarPosicion()).catch(() => {});
    return "";
  }
  /* la gente, lo mismo: nada hasta que baja (`cargarGente` repinta) */
  if (POS.ap.gente && !GENTE.mapa && !GENTE.error) { cargarGente(); return ""; }
  const mapa = POS.ap.nombres ? MAPAS_AP.get(POS.ap.nombres.join("|")) : null;
  const plan = planApertura(POS.ap, mapa, POS.inicial, POS.ucis), quien = quienRival(rivalJugado());
  const base = POS.ap.nombres || POS.ap.linea ? textoApertura(POS.ap, mapa, plan, POS.fens, POS.sans, nombreCortoAp, quien) : "";
  const pg = Object.assign(planGente(GENTE.mapa, POS.fens), { mapa: GENTE.mapa });
  POS.apTxt = textoGente(POS.ap, base, plan, pg, POS.fens, POS.sans, quien);
  return POS.apTxt;
}
function cancelarMotorPos() {
  PENSANDO++;
  if (PEDIDO_POS && MOTOR_POS && MOTOR_POS.w) MOTOR_POS.w.postMessage("stop");
}

/* LA PISTA (etapa 4, 8-dic; criterio del revisor de ajedrez). Dos
   escalones: el primer toque marca la pieza que mueve la mejor (con el
   ámbar de "lo que se señala"), el segundo, la jugada entera (la flecha
   verde de "lo que decía el motor"). La idea en palabras no: no se puede
   calcular fiable, salvo el mate corto, que sale del número del motor.
   El motor, a fuerza plena (no al nivel del rival) y con la historia (la
   repetición puede ser la que salva); cacheada por posición e historia,
   para que pedirla otra vez o volver con Deshacer marque lo mismo. */
const PROF_PISTA = 14;
const PISTAS = new Map();
const clavePista = () => POS.inicial + " moves " + POS.ucis.join(" ");
/* qué marca, de lo que contestó el motor (pura): la pieza, la jugada y el
   mate si es de Juan y en tres o menos. Con una sola legal no se le
   pregunta al motor (`unica`). */
function pistaDe(fen, r) {
  const c = new Chess(fen), legales = c.moves({ verbose: true });
  if (!legales.length) return null;
  if (legales.length === 1) { const m = legales[0]; return { desde: m.from, uci: m.from + m.to + (m.promotion || ""), mate: null, unica: true }; }
  if (!r || !r.mejor) return null;
  return { desde: r.mejor.slice(0, 2), uci: r.mejor, mate: r.mate > 0 && r.mate <= 3 ? r.mate : null, unica: false };
}
/* lo que dice el renglón de estado con la pista a la vista (corto: a 386
   comparte el renglón con los botones de la cabecera) */
function textoPista(p, paso) {
  if (!p) return "";
  if (p.unica) return "Es la única jugada legal";
  const corona = paso === 2 && p.uci && { r: "torre", b: "alfil", n: "caballo" }[p.uci[4]];
  return "Pista: " + (paso === 2 ? "esa jugada" : "esa pieza") + (corona ? ", coronando " + corona : "") + (p.mate ? " · mate en " + ["uno", "dos", "tres"][p.mate - 1] : "");
}
/* LO QUE JUAN PUEDE JUGAR (revisor de ajedrez, v1.38): hasta la v1.67
   Posiciones coronaba siempre a dama y la pista buscaba solo entre esas
   (`jugadasDeJuan`, con `searchmoves`). Desde la v1.68 Juan elige la pieza,
   así que la pista busca entre todas, y si la mejor corona a otra cosa el
   renglón lo dice (`textoPista`): en el estudio de Saavedra, torre. */
/* se puede pedir con la partida en juego, a Juan le toca y no hay error */
function sePuedePista() {
  if (!POS || POS.error || finPos()) return false;
  return juegoPos().turn() === POS.yo;
}
async function pedirPista() {
  if (!sePuedePista()) {
    if (POS && !POS.error && !finPos()) { POS.pidePista = true; pintarPosicion(); }
    return;
  }
  POS.pidePista = false;
  const clave = clavePista();
  const ya = POS.pista && POS.pista.clave === clave ? POS.pista : null;
  /* el segundo toque: la jugada entera */
  if (ya && ya.p) {
    if (ya.paso === 1 && !ya.p.unica) { ya.paso = 2; anotarPista(2); }
    return pintarPosicion();
  }
  if (ya && ya.calculando) return;
  const fen = fenPos();
  const sola = pistaDe(fen, null);
  if (sola && sola.unica) { POS.pista = { clave, paso: 2, p: sola }; return pintarPosicion(); }
  if (PISTAS.has(clave)) { POS.pista = { clave, paso: 1, p: PISTAS.get(clave) }; anotarPista(1); return pintarPosicion(); }
  POS.pista = { clave, paso: 0, calculando: true, p: null };
  pintarPosicion();
  const yo = ++PENSANDO;
  try {
    if (!MOTOR_POS) { MOTOR_POS = new Motor("posición"); }
    await MOTOR_POS.arrancar(16);
    if (yo !== PENSANDO) return;
    MOTOR_POS.enviar("setoption name Skill Level value 20");
    PEDIDO_POS = MOTOR_POS.analizar(POS.inicial, PROF_PISTA, true, POS.ucis.slice());
    const r = await PEDIDO_POS;
    PEDIDO_POS = null;
    if (yo !== PENSANDO || clavePista() !== clave) return;
    const p = pistaDe(fen, r);
    if (p) PISTAS.set(clave, p);
    POS.pista = p ? { clave, paso: 1, p } : null;
    if (p) anotarPista(1);
    pintarPosicion();
  } catch (e) {
    PEDIDO_POS = null;
    if (POS.pista && POS.pista.clave === clave) POS.pista = null;
    pintarPosicion();
    if (!/cancelado/.test(e && e.message)) window.mostrarError("posición: la pista", e);
  }
}
/* lo que se anota de una pista pedida (no la única legal): lo logrado
   después va "con Pista" (como Deshacer, Juan 7-dic), y el profe sabe en
   qué jugada y hasta qué escalón */
/* Cada pista se guarda con su posición (arranque y jugadas), no con el
   número de jugada: deshacer más atrás y rejugar otra cosa llega al mismo
   número en otra posición (revisor de ajedrez, v1.38). */
function anotarPista(paso) {
  POS.anotado = false; POS.conPista = true;
  const [, t, , , , fm] = POS.inicial.split(" ");
  const k = POS.sans.length, num = (+fm || 1) + Math.floor((k + (t === "b" ? 1 : 0)) / 2), clave = clavePista();
  const ya = (POS.pistas = POS.pistas || []).find(x => x.clave === clave);
  if (ya) ya.paso = Math.max(ya.paso, paso);
  else POS.pistas.push({ clave, num, paso });
}

/* LA NOTA DE CADA JUGADA (11-dic, etapa "El análisis después de jugar",
   de "Pensar en voz alta"; el revisor de UX eligió la A entre cuatro: un
   tercer botón en la fila de jugar, porque actúa sobre la jugada que viene,
   como Deshacer y Pista). Juan dicta o escribe lo que piensa ANTES de su
   jugada; al jugar, se pega a esa jugada (`POS.notas[i]`, i el índice en
   `POS.sans`) tal como salió, sin signos (Juan, 9-dic: Claude las ordena al
   leerlas). El dictado es el de Chrome (Web Speech API, medido en su A54:
   el que mejor entiende las casillas), en es-AR, continuo y con lo parcial
   a la vista en tenue; termina al mover, y lo parcial se pega igual. Sin
   micrófono (otro navegador, permiso negado) la caja se escribe. Deshacer
   devuelve la nota de la jugada deshecha a la caja. Las notas viven en
   `POS`: cuando la partida se guarde ("La partida contra el motor
   sobrevive a salir") van con ella. */
const RECONOCER = window.SpeechRecognition || window.webkitSpeechRecognition || null;
const DICT = { rec: null, base: "", parcial: "", sinMic: false };
const NOTA_EN_PLANILLA = matchMedia("(min-width: 1000px)");
const juntarNota = (...l) => l.map(x => (x || "").trim()).filter(Boolean).join(" ");
function pararDictado() {
  const r = DICT.rec;
  DICT.rec = null;
  if (POS && DICT.parcial) POS.notaPend = juntarNota(POS.notaPend, DICT.parcial);
  DICT.parcial = "";
  if (r) try { r.onend = r.onresult = r.onerror = null; r.abort(); } catch (e) { /* ya parado */ }
}
function empezarDictado() {
  const r = new RECONOCER();
  r.lang = "es-AR"; r.continuous = true; r.interimResults = true;
  /* los signos que no se dicen, donde Chrome los ponga (en la compu sí; en
     Android, Chrome 158 no lo trae y se ignora) */
  if ("unspokenPunctuation" in r) try { r.unspokenPunctuation = true; } catch (e) { /* nada */ }
  DICT.rec = r; DICT.base = POS.notaPend; DICT.parcial = "";
  r.onresult = ev => {
    let fin = "", par = "";
    for (const x of ev.results) if (x.isFinal) fin += " " + x[0].transcript; else par += " " + x[0].transcript;
    POS.notaPend = juntarNota(DICT.base, fin); DICT.parcial = par.trim();
    pintarNota(finPos());
  };
  /* Android lo corta solo después de un silencio: queda lo dicho, y el
     botón vuelve a "Nota" para seguir */
  r.onend = () => { if (DICT.rec !== r) return; pararDictado(); if (!POS.notaPend.trim()) POS.notaEditando = false; pintarNota(finPos()); };
  r.onerror = ev => {
    if (DICT.rec !== r) return;
    if (/not-allowed|service-not-allowed|audio-capture/.test(ev.error)) {
      DICT.sinMic = true;
      window.avisar && window.avisar("Sin micrófono: la nota se escribe.");
    }
    pararDictado(); pintarNota(finPos());
    if (DICT.sinMic) $("posNotaEsc").focus();
  };
  try { r.start(); } catch (e) { DICT.rec = null; DICT.sinMic = true; }
}
/* al jugar Juan: lo escrito y lo parcial se pegan a su jugada */
function pegarNota(i) {
  /* el momento crítico se va con la jugada: volver con Deshacer no lo repite */
  POS.critico = null;
  const texto = juntarNota(POS.notaPend, DICT.parcial);
  pararDictado();
  if (texto) POS.notas[i] = texto;
  POS.notaPend = ""; POS.notaEditando = false; POS.notaAbierta = null;
}
/* Deshacer dejó `largo` jugadas: la nota de la primera deshecha de Juan
   vuelve a la caja y las demás de más adelante se van con sus jugadas */
function devolverNota(largo) {
  pararDictado();
  const vuelve = (POS.notas || []).slice(largo).find(Boolean);
  POS.notas = (POS.notas || []).slice(0, largo);
  POS.notaAbierta = null;
  if (vuelve) { POS.notaPend = juntarNota(vuelve, POS.notaPend); POS.notaEditando = true; }
}
/* el número de la próxima jugada de Juan, para el título de la caja */
function proximaDeJuan() {
  const [, t, , , , fm] = fenPos().split(" ");
  return (+fm || 1) + (t !== POS.yo && POS.yo === "w" ? 1 : 0);
}
function pintarNota(fin) {
  if (!POS) return;
  const b = $("posNota"), escucha = !!DICT.rec;
  b.disabled = !!fin || !!POS.error;
  b.setAttribute("aria-pressed", escucha ? "true" : "false");
  $("posNotaTxt").textContent = escucha ? "Parar" : "Nota";
  const ab = POS.notaAbierta, caja = $("posNotaCaja");
  const abierta = ab != null && POS.notas[ab];
  const escribe = !fin && POS.notaEditando;
  ver("posNotaCaja", !!(abierta || escribe));
  const critico = !abierta && escribe && criticoAca();
  caja.classList.toggle("vivo", !abierta && escribe && !critico);
  caja.classList.toggle("critico", critico);
  ver("posNotaVer", !!abierta);
  ver("posNotaVivo", !abierta && escribe && escucha);
  ver("posNotaEsc", !abierta && escribe && !escucha);
  if (abierta) {
    $("posNotaTit").textContent = "Antes de jugar " + sanConNumero(POS.fens[ab], POS.sans[ab]);
    $("posNotaVer").textContent = POS.notas[ab];
  } else if (escribe) {
    $("posNotaTit").textContent = critico ? "Momento crítico: ¿qué ves?" : "Antes de jugar la " + proximaDeJuan();
    $("posNotaEsc").placeholder = critico ? "Contalo antes de jugar la " + proximaDeJuan() : "Lo que pensás antes de jugar";
    if (escucha) {
      $("posNotaVivo").innerHTML = sinHtml(POS.notaPend) + (DICT.parcial ? ` <span class="parcial">${sinHtml(DICT.parcial)}</span>` : "");
      /* lo último dicho, a la vista: la caja tiene tope y se corre sola */
      caja.scrollTop = caja.scrollHeight;
    }
    else if ($("posNotaEsc").value !== POS.notaPend) $("posNotaEsc").value = POS.notaPend;
  }
}
/* LA TIRA A LA VISTA: en la última, el final (como siempre); mirando
   atrás, la jugada que se ve en el medio. El fundido de la izquierda va
   solo cuando hay jugadas escondidas de ese lado (`scrollLeft > 0`; revisor
   de UX, v1.1.2: con la tira al principio el fundido tapaba la primera) */
function centrarTiraPos(animar = false) {
  const tira = $("posJugadas");
  const aca = mirandoAtras() && tira.querySelector(".j.aca");
  const maxX = Math.max(0, tira.scrollWidth - tira.clientWidth), maxY = Math.max(0, tira.scrollHeight - tira.clientHeight);
  let x, y;
  if (aca) {
    const t = tira.getBoundingClientRect(), r = aca.getBoundingClientRect();
    x = tira.scrollLeft + (r.left + r.width / 2) - (t.left + t.width / 2);
    y = tira.scrollTop + (r.top + r.height / 2) - (t.top + t.height / 2);
    /* [PC] la planilla, de a renglones enteros (28): centrada al píxel
       cortaba el de arriba y el de abajo (revisor de UX) */
    y = Math.round(y / 28) * 28;
  } else if (mirandoAtras()) {
    /* en el arranque, el principio de la tira */
    x = 0; y = 0;
  } else {
    /* la última a la vista; [PC] en la compu es una planilla que baja */
    x = maxX; y = maxY;
  }
  deslizarTiraPos(Math.max(0, Math.min(maxX, x)), Math.max(0, Math.min(maxY, y)), animar);
}
/* LA TIRA SE DESLIZA al pasar de jugada (§1.8, 180 ms con la curva de
   entrada, como `moverTira` de la Partida): solo al cambiar la vista en la
   misma partida (`irAVistaPos`); abrir, una jugada nueva y el cambio de
   ancho, en seco. Otro paso a mitad sigue desde donde iba; tocarla o la
   rueda la sueltan ahí. */
let TIRA_POS_ANIM = null;
function pararTiraPos() { if (TIRA_POS_ANIM) cancelAnimationFrame(TIRA_POS_ANIM.cuadro); TIRA_POS_ANIM = null; }
function deslizarTiraPos(x, y, animar) {
  const t = $("posJugadas");
  pararTiraPos();
  const dx = t.scrollLeft, dy = t.scrollTop;
  if (!animar || sinMovimiento() || document.body.classList.contains("quieto") || (Math.abs(x - dx) < 1 && Math.abs(y - dy) < 1)) {
    t.scrollLeft = x; t.scrollTop = y; fundidoTiraPos(); return;
  }
  const a = TIRA_POS_ANIM = { cuadro: 0, t0: performance.now() };
  const paso = ahora => {
    if (TIRA_POS_ANIM !== a) return;
    const p = Math.min(1, (ahora - a.t0) / DURA_PIEZA), k = curvaEntra(p);
    t.scrollLeft = dx + (x - dx) * k; t.scrollTop = dy + (y - dy) * k;
    fundidoTiraPos();
    if (p < 1) a.cuadro = requestAnimationFrame(paso); else TIRA_POS_ANIM = null;
  };
  a.cuadro = requestAnimationFrame(paso);
}
for (const ev of ["pointerdown", "wheel", "touchstart"]) $("posJugadas").addEventListener(ev, pararTiraPos, { passive: true });
/* el fundido de cada lado, solo con jugadas escondidas de ese lado (el
   de la derecha: revisor de UX, v1.65; la tira de la Partida funde las dos) */
function fundidoTiraPos() {
  const tira = $("posJugadas"), sobra = tira.scrollWidth > tira.clientWidth + 1;
  tira.classList.toggle("corta", sobra && tira.scrollLeft > 0);
  tira.classList.toggle("cortaDer", sobra && tira.scrollLeft < tira.scrollWidth - tira.clientWidth - 1);
}
$("posJugadas").addEventListener("scroll", fundidoTiraPos, { passive: true });
/* si la tira cambia de ancho (la ventana, las flechas que aparecen), la
   jugada que se ve vuelve a quedar a la vista (revisor de UX: la última
   quedaba cortada) */
if (window.ResizeObserver) new ResizeObserver(() => { if (POS && !POS.error) centrarTiraPos(); }).observe($("posJugadas"));
$("posAnt").onclick = seguro("posición: anterior", () => { if (POS) irAVistaPos(vistaPos() - 1); });
$("posSig").onclick = seguro("posición: siguiente", () => { if (POS) irAVistaPos(vistaPos() + 1); });
/* la tira, sin tocar el tablero: abrir o cerrar la nota de una jugada */
function repintarTiraPos() {
  const tira = $("posJugadas"), x = tira.scrollLeft, y = tira.scrollTop;
  tira.innerHTML = jugadasPos() || "Todavía no se jugó nada.";
  tira.scrollLeft = x; tira.scrollTop = y;
  pintarNota(finPos());
}
$("posNota").onclick = seguro("posición: nota", () => {
  if (!POS) return;
  /* parar sin haber dicho nada cierra la caja: no hay nota que mostrar */
  if (DICT.rec) { pararDictado(); if (!POS.notaPend.trim()) POS.notaEditando = false; pintarNota(finPos()); return; }
  POS.notaAbierta = null; POS.notaEditando = true;
  /* la nota es de la próxima jugada: vuelve a la última */
  if (mirandoAtras()) { POS.mira = null; pintarPosicion(); }
  if (RECONOCER && !DICT.sinMic) empezarDictado();
  repintarTiraPos();
  if (!DICT.rec) $("posNotaEsc").focus();
});
/* ni con la app tapada: el micrófono no queda abierto de fondo */
document.addEventListener("visibilitychange", () => { if (document.hidden && DICT.rec) { pararDictado(); pintarNota(finPos()); } });
$("posNotaEsc").oninput = () => { if (POS) POS.notaPend = $("posNotaEsc").value; };
/* tocar lo que se está dictando para corregirlo: para el dictado y escribe */
$("posNotaVivo").onclick = () => { pararDictado(); pintarNota(finPos()); $("posNotaEsc").focus(); };
$("posJugadas").addEventListener("click", ev => {
  const jj = ev.target.closest && ev.target.closest(".j[data-i]");
  if (!jj || !POS) return;
  /* NAVEGAR: tocar una jugada muestra la posición de después de ella;
     tocar la que ya se ve, si es la última, no hace nada */
  const k = +jj.dataset.i + 1;
  if (k !== vistaPos()) irAVistaPos(k);
  const j = jj.matches("[data-nota]") ? jj : null;
  /* [PC] en la compu la nota ya está a la vista en la planilla: el clic no
     la repite abajo (revisor de UX, v1.45) */
  if (!j || NOTA_EN_PLANILLA.matches) return;
  /* abrir una vieja mientras se dicta para el micrófono: no queda grabando
     a ciegas; lo dicho vuelve al cerrarla (revisor de UX, v1.45) */
  if (DICT.rec) pararDictado();
  const i = +j.dataset.i;
  POS.notaAbierta = POS.notaAbierta === i ? null : i;
  repintarTiraPos();
});

/* DESHACER vuelve a la última vez que le tocaba a Juan: su jugada y la
   respuesta del motor juntas. Si el motor estaba pensando, solo la de Juan. */
/* mirando atrás, la Pista es de la partida: vuelve a la última */
$("posPista").onclick = seguro("posición: pista", () => { if (mirandoAtras()) { POS.mira = null; pintarPosicion(); } pedirPista(); });
/* ABANDONAR (Juan, 9-dic): termina como perdida en la jugada en que está
   (la del FEN de ahora), con la respuesta del motor cortada. Deshacer la
   devuelve. La anotación en Mis posiciones y el objetivo salen de `finPos`
   como cualquier final */
$("posAbandonar").onclick = seguro("posición: abandonar", () => {
  if (!POS || POS.error || finPos() || !hayJugadaMia()) return;
  cancelarMotorPos();
  POS.mira = null;
  POS.abandono = +fenPos().split(" ")[5] || 1;
  POS.desde = null; POS.pista = null; POS.pidePista = false;
  pintarPosicion();
});
$("posDeshacerFin").onclick = () => $("posDeshacer").click();
$("posDeshacer").onclick = seguro("posición: deshacer", () => {
  /* abandonada, Deshacer saca el abandono y no una jugada: la partida
     sigue donde estaba (como en "Borraste", deshacer en vez de confirmar,
     Juan 10-dic) */
  /* mirando atrás, el primer toque solo vuelve a la última: deshacer una
     jugada que no se está viendo hacía saltar el tablero (revisor de UX) */
  if (mirandoAtras()) return irAVistaPos(POS.fens.length - 1);
  if (POS && POS.abandono) { POS.abandono = null; POS.anotado = false; pintarPosicion(); turnoDelMotor(); return; }
  /* sin tiempo Juan, como Abandonar: no saca ninguna jugada y le devuelve
     el reloj con que llegó a esta posición (revisor de ajedrez) */
  if (POS && POS.porTiempo && POS.porTiempo === POS.yo) { POS.porTiempo = null; POS.gastado = 0; POS.relojDesde = null; POS.anotado = false; POS.deshizo = true; pintarPosicion(); return; }
  if (!POS || !hayJugadaMia()) return;
  cancelarMotorPos();
  /* lo logrado después de esto va "con Deshacer" (Juan, 7-dic) */
  POS.anotado = false; POS.deshizo = true;
  const al = POS.alFin;
  POS.alFin = null;
  do { POS.fens.pop(); POS.sans.pop(); POS.ucis.pop(); }
  while (POS.sans.length && new Chess(fenPos()).turn() !== POS.yo);
  /* el reloj vuelve a como estaba en esa posición (sin tiempo también: el
     que se quedó sin reloj vuelve a tenerlo) */
  if (POS.reloj) { POS.tiempos.length = POS.fens.length; POS.gastado = 0; POS.relojDesde = null; POS.porTiempo = null; }
  POS.desde = null; POS.pista = null; POS.pidePista = false;
  /* la nota de la jugada deshecha vuelve a escribirse (sobrevive a
     Deshacer, como la jugada que se vuelve a pensar) */
  devolverNota(POS.sans.length);
  /* lo cambiado con la partida terminada vale desde acá */
  if (al && al.rival !== NIVEL_POS) anotarCambio(cambioDeRival(NIVEL_POS));
  if (al && al.variedad !== VARIEDAD_POS) anotarCambio(cambioDeVariedad(VARIEDAD_POS));
  if (!POS.ucis.length) {
    POS.nivelMin = POS.maiaMin = null;
    if (al) { POS.nivel0 = NIVEL_POS; POS.variedad0 = VARIEDAD_POS; }
  }
  pintarPosicion();
  turnoDelMotor();
});
/* los dos "Otra vez" (la tarjeta y Nueva partida) arrancan con la
   cadencia elegida, la que muestra el select (revisor de UX) */
function deNuevoPos() {
  if (!POS) return;
  arrancarReloj(POS, cadenciaDe(RELOJ_POS));
  cancelarMotorPos();
  pararDictado();
  POS.notas = []; POS.notaPend = ""; POS.notaEditando = false; POS.notaAbierta = null;
  POS.abandono = null; POS.mira = null;
  POS.fens = [POS.inicial]; POS.sans = []; POS.ucis = []; POS.desde = null; POS.cambios = []; POS.anotado = false; POS.nivelMin = null; POS.maiaMin = null; POS.alFin = null; POS.deshizo = false; POS.pista = null; POS.pidePista = false; POS.conPista = false; POS.pistas = []; POS.criticos = []; POS.critico = null; POS.yo0 = POS.yo; POS.nivel0 = NIVEL_POS; POS.variedad0 = VARIEDAD_POS;
  pintarPosicion();
  turnoDelMotor();
}
/* ANALIZAR LO JUGADO (v1.5): la partida, con su arranque en la cabecera FEN,
   va al análisis de siempre —tarjeta, curva, cuadritos—, como un PGN pegado
   pero sabiendo de qué lado jugó Juan. El "‹" de la Partida vuelve acá. Con
   la partida sin terminar el resultado va en "*". */
/* LAS NOTAS Y LO QUE DIJO EL MOTOR (12-dic, "Las notas para el profe"):
   cada jugada puede llevar un comentario del PGN con, en este orden, "con
   pista", la nota de Juan ("Pensé: …", tal como la dictó) y, si llega el
   análisis (`an`, lo que devuelve `analizarPartida` de esta misma partida),
   lo que dijo el motor: en las jugadas con nota siempre, y en las de Juan
   que fueron error, omisión o error grave, como "Momento crítico" aunque no
   tengan nota. Analizar lleva las notas sin el motor (lo dice la tarjeta);
   el texto para el profe, con. */
function comentarioDePos(i, an, deJuan) {
  const partes = [];
  const nota = (POS.notas || [])[i];
  if (nota) partes.push("Pensé: " + limpiarNota(nota));
  const f = an && an.filas && an.filas[i];
  if (f && an.evs && an.evs[i]) {
    const critico = deJuan(i) && /^(error|omision|grave)$/.test(f.cat);
    if (nota || critico) partes.push(motorDeLaFila(f, an.evs[i], an.fens[i], critico));
  }
  return partes.join(". ");
}
/* las llaves cierran el comentario del PGN y los corchetes abren un
   comando (`[%clk`): la nota es texto libre dictado, así que se cambian */
const limpiarNota = t => String(t).replace(/[{\[]/g, "(").replace(/[}\]]/g, ")").replace(/\s+/g, " ").trim();
/* "Motor: error; la mejor era Nf3 (+0.35), quedó en -1.20." La cifra, desde
   las blancas, como cualquier PGN; la de la mejor es la de la posición de
   antes (lo que daba jugar la mejor), la otra la de después. Si la jugada
   era la mejor lo dice LA CATEGORÍA, no comparar con `f.mejor`: un mate
   distinto del que eligió el motor también es "Mejor" (`esMejor`, revisor
   de ajedrez, v1.46). La de libro no dice "la mejor era": suena a que se
   apartó de algo. Y el final dice cómo terminó, con `f.remate`. */
function motorDeLaFila(f, evAntes, fenAntes, critico) {
  const cat = CATEGORIAS[f.cat] ? CATEGORIAS[f.cat].nombre.toLowerCase() : "";
  const antes = textoEval(evAntes, fenAntes.split(" ")[1]);
  const mejor = f.mejor ? sanDeUci(fenAntes, f.mejor) : null;
  const fue = /^(brillante|genial|mejor)$/.test(f.cat) || (f.mejor && f.mejor === f.uci);
  const fin = f.remate ? (f.remate === "tablas" ? "termina en tablas" : "es mate") : "quedó en " + f.evalTexto;
  const que = fue ? "era la mejor (" + antes + ")" + (f.remate ? ", y " + fin : "")
    : f.cat === "libro" || !mejor ? fin : "la mejor era " + mejor + " (" + antes + "), " + fin;
  return (critico ? "Momento crítico: " : "Motor: ") + (cat && f.cat !== "mejor" ? cat + "; " : "") + que + ".";
}
function pgnDePos(yo = "Vos", an = null) {
  const c = juegoPos();
  const finT = POS.porTiempo ? finPos() : null;
  const res = POS.abandono ? (POS.yo === "w" ? "0-1" : "1-0")
    : finT ? (finT.titulo === "Tablas" ? "1/2-1/2" : POS.porTiempo === "w" ? "0-1" : "1-0")
    : c.in_checkmate() ? (c.turn() === "w" ? "0-1" : "1-0") : c.game_over() ? "1/2-1/2" : "*";
  const nv = rivalJugado(), n0 = POS.nivel0 || nv, varios = (POS.cambios || []).some(c => /nivel|Maia/.test(c));
  const motor = (esMaia(varios ? n0 : nv) ? "Maia " : "Motor, nivel ") + (varios ? n0 + " y otros" : nv);
  /* con el color cambiado a mitad, las jugadas de cada lado no son de uno
     solo (revisor de ajedrez, v1.28): se dice así y no a nombre del de ahora */
  const mezcla = (POS.cambios || []).some(c => / a (blancas|negras)$/.test(c));
  const cab = [["Event", "Posición"], ["White", mezcla ? yo + " y " + quienRival(nv) : POS.yo === "w" ? yo : motor],
    ["Black", mezcla ? yo + " y " + quienRival(nv) : POS.yo === "b" ? yo : motor], ["Result", res]];
  if (POS.inicial !== FEN_INICIAL) cab.push(["SetUp", "1"], ["FEN", POS.inicial]);
  if (POS.reloj) cab.push(["TimeControl", POS.reloj.base / 1000 + "+" + POS.reloj.inc / 1000]);
  /* el marcador de cierre al final de las jugadas, como pide el PGN (revisor de ajedrez, v1.28) */
  /* la jugada que Juan hizo después de pedir la pista, si quedó en la
     línea (las de jugadas deshechas van solo en el texto para el profe) */
  const claves = new Set((POS.pistas || []).map(x => x.clave));
  const conP = new Set(POS.ucis.map((u, i) => i).filter(i => claves.has(POS.inicial + " moves " + POS.ucis.slice(0, i).join(" "))));
  let cuerpo = c.pgn({ max_width: 0 }).split("\n\n").pop();
  const deJuan = i => !mezcla && (i % 2 === 0) === (POS.inicial.split(" ")[1] === POS.yo);
  const coment = POS.sans.map((s, i) => [conP.has(i) ? "con pista" : "", comentarioDePos(i, an, deJuan)].filter(Boolean).join(". "));
  /* CON RELOJ, lo que le quedó al que movió (`%clk`, como chess.com): sin
     eso el análisis decía "sin reloj" de una partida con reloj (revisor de
     ajedrez, v1.66) */
  const clk = i => { if (!POS.reloj || !POS.tiempos || !POS.tiempos[i + 1]) return "";
    const lado = POS.fens[i].split(" ")[1], ms = Math.max(0, POS.tiempos[i + 1][lado]);
    const t = Math.floor(ms / 100) / 10, h = Math.floor(t / 3600), mm = Math.floor(t / 60) % 60, ss = (t % 60).toFixed(1).padStart(4, "0");
    return "[%clk " + h + ":" + String(mm).padStart(2, "0") + ":" + ss + "]"; };
  if (POS.reloj) POS.sans.forEach((s, i) => { coment[i] = [clk(i), coment[i]].filter(Boolean).join(" "); });
  if (coment.some(Boolean)) {
    const j = new Chess(POS.inicial);
    POS.sans.forEach((san, i) => { j.move(san); if (coment[i]) j.set_comment(coment[i]); });
    cuerpo = j.pgn({ max_width: 0 }).split("\n\n").pop();
  }
  return cab.map(([k, v]) => `[${k} "${v}"]`).join("\n") + "\n\n" + cuerpo + " " + res;
}
$("posAnalizar").onclick = seguro("posición: analizar", async () => {
  if (!POS || POS.error || !hayJugadaMia()) return;
  await soltarLaSola(true);
  /* con Parar adentro (revisor de UX, v1.46): en Posiciones no se ve
     `#detener`, y lo del profe corre acá mismo */
  if (TRABAJANDO) return avisar(QUE_CORRE === "mes" ? "Esperá que termine el mes" : QUE_CORRE === "profe" ? "Analizando para el profe" : "Esperá que termine el análisis",
    { texto: "Parar", hacer: () => $("detener").click() });
  cancelarMotorPos();
  ELEGIDA = pgnDePos(); ELEGIDA_ID = idPartida({ pgn: ELEGIDA });
  ELEGIDA_META = null; ELEGIDA_YO = POS.yo;
  return analizarElegida();
});
/* COPIAR PARA EL PROFE (v1.28, etapa 4). Lo que Juan pega en el proyecto del
   profe en claude.ai: el link de la posición de arranque (con el nivel y su
   color, así el profe la puede reabrir igual), con qué color jugó, cómo
   terminó o en qué punto quedó, y la partida en PGN (con su FEN en la
   cabecera). A mitad de partida también: trabarse es cuando más sirve. El
   objetivo y si se cumplió entran con "El objetivo en el link". */
let PROFE_T = null;
function textoProfe(base, an = null, sinMotor = "") {
  const nom = c => c === "w" ? "blancas" : "negras";
  const nv = rivalJugado(), va1 = variedadJugada();
  /* el del arranque, con el color y el nivel del arranque; el de cómo quedó, con los de ahora */
  /* el objetivo va solo con su color: el del otro lado no es el ejercicio */
  const link = (f, nv, yo, va) => base + "#fen=" + f.replace(/ /g, "_") + rivalEnLink(nv) + "&color=" + yo + "&variedad=" + va +
    (POS.objetivo && yo === POS.objYo ? "&objetivo=" + POS.objetivo : "") + (POS.conCritico ? "&critico=si" : "") + (POS.reloj ? "&reloj=" + textoCadencia(POS.reloj) : "");
  /* EN PRIMERA PERSONA (revisor de ajedrez, v1.28): habla Juan y lo lee el
     profe; "Ganaste" de `finPos` es la tarjeta hablándole a Juan, y en el
     proyecto del profe se leería como dicho a él */
  const fin = finPos();
  let res;
  if (fin) res = { Ganaste: "Gané", Perdiste: "Perdí" }[fin.titulo] || fin.titulo;
  /* "Abandonaste" le habla a Juan: para el profe, en primera persona */
  if (fin) res += " (" + (fin.abandono ? "abandoné en la jugada " + POS.abandono : fin.porTiempo && POS.porTiempo === POS.yo ? "se me acabó el tiempo" + (fin.titulo === "Tablas" ? fin.sub.replace(/^Se te acabó el tiempo/, "").replace("no puede", "no podía") : "")
    : fin.porTiempo && fin.titulo === "Tablas" ? fin.sub[0].toLowerCase() + fin.sub.slice(1).replace("vos no podés", "yo no podía") : fin.sub[0].toLowerCase() + fin.sub.slice(1)) + ")";
  else {
    const toca = fenPos().split(" ")[1];
    res = toca === POS.yo ? "Sin terminar, me toca a mí (" + nom(toca) + ")" : "Sin terminar, le toca " + (esMaia(nv) ? "a Maia" : "al motor") + " (" + nom(toca) + ")";
  }
  /* el color y el nivel se pueden cambiar a mitad y la partida sigue: se
     dice, para no afirmar uno solo de toda la partida */
  const cambios = (POS.cambios || []).length ? " En el medio: " + POS.cambios.join("; ") + "." : "";
  return "Posición: " + link(POS.inicial, POS.nivel0 || nv, POS.yo0 || POS.yo, POS.variedad0 || va1) + (POS.ap ? POS.ap.link : "") + "\n" +
    "Juego con " + nom(POS.yo) + " contra " + (esMaia(nv) ? "Maia " + nv + " (juega como una persona de ese rating de lichess)" : "el motor, nivel " + nv + textoVariedad(nv, va1, !!POS.ap)) + (POS.reloj ? ", con reloj de " + textoCadencia(POS.reloj) : "") + "." + cambios + "\n" +
    (POS.ap && POS.apTxt ? "Apertura: " + POS.apTxt + "\n" : "") + textoPistasProfe(POS.pistas) +
    "Resultado: " + res + "." + (POS.objetivo ? " Objetivo: " + (POS.objetivo === "ganar" ? "ganar" : "tablas") + " con " + (POS.objYo === "w" ? "blancas" : "negras") + "." +
      (fin ? " " + veredictoObjetivo(POS.objetivo, fin, bandaArranqueMia() === undefined ? null : bandaArranqueMia(), true, objetivoAjeno() === "cambio" ? "cambio" : objetivoAjeno() ? "ajeno" : null)
             .replace(/^Cambiaste de color: no cuenta\.$/, "Cambié de color a mitad: no cuenta.").replace(/^Objetivo: \w+ con \w+\.$/, "Jugué con el otro color: no cuenta.").replace(/^El motor la veía/, "Al arrancar, el motor la veía")
             .replace(/^El objetivo era ganar\.$|^El objetivo eran tablas\.$/, "")
       : "").trimEnd() : "") + "\n" + textoProfundidad(an) +
    /* dónde quedó, en un link: rearmarla jugando el PGN de memoria es lo
       que un modelo de lenguaje hace mal (revisor de ajedrez) */
    "Cómo quedó: " + link(fenPos(), nv, POS.yo, va1) + "\n" + (sinMotor ? "(Sin lo del motor: " + sinMotor + ".)\n" : "") +
    "\n" + pgnDePos("Yo", an) + "\n";
}
/* COPIAR PARA EL PROFE DESDE LA PARTIDA (13-dic, pregunta del profe: "¿se
   puede importar una partida de chess.com y exportarla con los momentos
   críticos, como en Posiciones?"). Lo mismo que el de Posiciones, para una
   partida analizada (`r`, la `R` de la Partida): de dónde salió, con qué
   color y contra quién, el resultado, la lista de los momentos críticos y
   el PGN con cada uno comentado por `motorDeLaFila`. Sin notas: se jugó
   afuera de la app. Sí el tiempo que pensó esa jugada, si el reloj lo dice:
   "se apura" es de lo que busca el profe (PROFE.md). Sin saber de qué lado
   jugó Juan (un PGN pegado sin su usuario), los momentos críticos son de
   los dos lados y se avisa. Pura: el resultado y la apertura los pone quien
   llama (`desenlace`, `aperturaEs`), y `base` es la dirección de la app. */
/* LOS SEGUNDOS DEL RELOJ, para el profe: vienen redondeados, así que 0 es
   "menos de 1"; con decimales debajo de 10 (con coma) */
function segProfe(t) {
  return (t < 1 ? "menos de 1" : t < 10 ? String(t).replace(".", ",") : Math.round(t)) + " s";
}
/* un reloj o un tiempo largo: "4:10" desde el minuto, "45 s" antes; con
   horas, "1:02:05" (una partida de 90 minutos) */
function relojProfe(t) {
  /* de 59,5 para arriba el redondeo ya da 60: "1:00", no "60 s" */
  if (t < 59.5) return segProfe(t);
  const s = Math.round(t), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = String(s % 60).padStart(2, "0");
  return h ? h + ":" + String(m).padStart(2, "0") + ":" + x : m + ":" + x;
}
/* A QUÉ PROFUNDIDAD SE ANALIZÓ (v1.48, pregunta del profe: "si comparo
   cifras de profundidades distintas, me equivoco"). De lo que devolvió el
   análisis (`profBase`), no del menú: una partida de la caché puede venir de
   otra. Con el barrido de la PC es 13, aunque las dudosas se revisen más
   hondo: las cifras y las categorías del texto son las de 13 (`motorDeLaFila`
   no lee `f.rev`), y nombrar la otra haría creer que son de ahí (revisor de
   ajedrez, v1.48) */
function textoProfundidad(an) {
  return an && an.profBase ? "Análisis: Stockfish a profundidad " + an.profBase + ".\n" : "";
}
function textoProfePartida(r, lado, base, { resultado = "", apertura = "" } = {}) {
  const nom = c => c === "w" ? "blancas" : "negras";
  const cab = r.cab || {}, meta = r.meta || null;
  /* UNA PARTIDA DE POSICIONES CON EL COLOR CAMBIADO A MITAD (revisor de
     ajedrez, v1.47): `pgnDePos` pone "… y el motor" en los dos lados; ahí
     no se sabe de quién es cada jugada y se trata como sin color */
  const mezcla = / y (el motor|Maia)$/.test(cab.White || "") && / y (el motor|Maia)$/.test(cab.Black || "");
  if (mezcla) lado = null;
  /* un PGN que salió de la app y se pegó suelto: el color de "Yo" o "Vos"
     es el de Juan (revisor de ajedrez, v1.47) */
  else if (!lado) lado = /^(Yo|Vos)$/.test(cab.White || "") ? "w" : /^(Yo|Vos)$/.test(cab.Black || "") ? "b" : null;
  const deJuan = i => !lado || r.fens[i].split(" ")[1] === lado;
  /* el tiempo en primera persona solo si la jugada es seguro de Juan; sin
     color es de cualquiera de los dos (revisor de ajedrez, v1.47). Los
     relojes vienen redondeados: 0 es "menos de 1" */
  const tiempo = (t, q) => t == null ? "" : (lado ? " Tardé " : " Pensó ") + segProfe(t) +
    (q == null ? "" : (lado ? ", me " : ", le ") + (q < 1 || segProfe(q) === "1 s" ? "quedaba " : "quedaban ") + relojProfe(q)) + ".";
  /* DONDE MÁS PENSÓ (v1.48, propuesta del profe): con los momentos críticos
     solos se ve el final de la historia y no dónde se fue el reloj. Las dos
     jugadas de Juan que más pensó, de la que más a la que menos; sin color
     no se sabe de quién es cada una y no va */
  const pensadas = !lado || !r.tiempos ? [] : r.jugadas.map((m, i) => ({ i, t: r.tiempos[i] }))
    .filter(x => x.t != null && x.t > 0 && deJuan(x.i)).sort((a, b) => b.t - a.t || a.i - b.i).slice(0, 2)
    .map(x => sanConNumero(r.fens[x.i], r.jugadas[x.i].san) + " (" + relojProfe(x.t) + ")");
  const criticos = [], bien = [];
  const coment = r.jugadas.map((j, i) => {
    const f = r.filas[i];
    if (!f || !r.evs || !r.evs[i] || !deJuan(i)) return "";
    /* lo que salió bien, en un renglón (revisor de ajedrez, v1.47: que el
       profe no lea solo los errores; NORTE) */
    if (lado && /^(brillante|genial)$/.test(f.cat)) bien.push(sanConNumero(r.fens[i], j.san) + " (" + CATEGORIAS[f.cat].nombre.toLowerCase() + ")");
    if (!/^(error|omision|grave)$/.test(f.cat)) return "";
    criticos.push({ san: sanConNumero(r.fens[i], j.san), fen: r.fens[i] });
    return motorDeLaFila(f, r.evs[i], r.fens[i], true) + tiempo(r.tiempos && r.tiempos[i], r.quedan && r.quedan[i]);
  });
  /* la cabecera que sirve para leerla; las de chess.com de más (zona
     horaria, hora UTC, la posición final) no dicen nada. El arranque sale
     de lo que se rejuega (`fens[0]`, ya limpio), no del FEN crudo de la
     cabecera (revisor de ajedrez, v1.47: un "KQkq" sin torres pasaba) */
  const claves = ["Event", "Site", "Date", "White", "Black", "Result", "WhiteElo", "BlackElo", "TimeControl", "Termination"];
  const val = k => k === "White" || k === "Black" ? String(cab[k]).replace(/^Vos\b/, "Yo") : String(cab[k]);
  const cabPgn = claves.filter(k => cab[k]).map(k => `[${k} "${val(k).replace(/"/g, "'")}"]`)
    .concat(r.fens[0] !== new Chess().fen() ? ['[SetUp "1"]', `[FEN "${r.fens[0]}"]`] : []).join("\n");
  const j = new Chess(r.fens[0]);
  r.jugadas.forEach((m, i) => { j.move({ from: m.from, to: m.to, promotion: m.promotion }); if (coment[i]) j.set_comment(coment[i]); });
  const res = /^(1-0|0-1|1\/2-1\/2)$/.test(cab.Result || "") ? cab.Result : "*";
  const cuerpo = j.pgn({ max_width: 0 }).split("\n\n").pop() + " " + res;
  const nombre = c => { const n = c === "w" ? cab.White : cab.Black, e = c === "w" ? cab.WhiteElo : cab.BlackElo;
    return (n || nom(c)) + (e && e !== "?" ? " (" + e + ")" : ""); };
  const cad = r.cadencia ? ", " + r.cadencia.nombre : "";
  const link = (meta && meta.url) || (/^https?:\/\//.test(cab.Link || "") ? cab.Link : "");
  /* sin regex: "7,5 s" lleva coma y partía mal la lista (v1.48) */
  const y = l => l.length > 1 ? l.slice(0, -1).join(", ") + " y " + l[l.length - 1] : l.join("");
  const fin = r.fens[r.fens.length - 1];
  return (link ? "Partida: " + link + "\n" : "") +
    (lado ? "Jugué con " + nom(lado) + " contra " + nombre(lado === "w" ? "b" : "w") + cad + ".\n"
      : mezcla ? "Jugué contra " + (/Maia$/.test(cab.White) ? "Maia" : "el motor") + " y cambié de color a mitad: los momentos críticos son de los dos colores.\n"
      : "Blancas: " + nombre("w") + ". Negras: " + nombre("b") + cad + ". No sé con qué color jugué: los momentos críticos son de los dos.\n") +
    (apertura ? "Apertura: " + apertura + ".\n" : "") +
    (resultado ? "Resultado: " + resultado + ".\n" : "") + textoProfundidad(r) +
    (pensadas.length ? "Donde más pensé: " + y(pensadas) + ".\n" : "") +
    "Momentos críticos: " + (criticos.length ? criticos.length + " (" + y(criticos.map(c => c.san)) + ")." : "ninguno (ni un error, omisión o error grave" + (lado ? " mío" : "") + ").") + "\n" +
    /* la posición de antes de cada uno, en un link: para mandarlo a
       jugarla de nuevo sin rearmarla rejugando el PGN (lo que un modelo de
       lenguaje hace mal, revisor de ajedrez, v1.28) */
    criticos.map(c => "Antes de " + c.san + ": " + base + "#fen=" + c.fen.replace(/ /g, "_") + "&color=" + c.fen.split(" ")[1] + "\n").join("") +
    (bien.length ? "Lo que salió bien: " + y(bien) + ".\n" : "") +
    "Cómo quedó: " + base + "#fen=" + fin.replace(/ /g, "_") + (lado ? "&color=" + lado : "") + "\n" +
    "\n" + cabPgn + "\n\n" + cuerpo + "\n";
}
/* LAS PISTAS EN EL TEXTO PARA EL PROFE (revisor de ajedrez, 8-dic): dónde
   se trabó, que es lo más útil para él. "" sin pistas. */
function textoPistasProfe(l) {
  if (!l || !l.length) return "";
  const y = ns => ns.join(", ").replace(/, (\d+)$/, " y $1");
  const enteras = l.filter(x => x.paso === 2).map(x => x.num);
  const donde = l.length === 1 ? "jugada " + l[0].num + (enteras.length ? ", la jugada entera" : "")
    : "jugadas " + y(l.map(x => x.num)) + (!enteras.length ? "" : enteras.length === l.length ? "; en todas, la jugada entera"
      : "; en la " + enteras.join(" y la ") + ", la jugada entera");
  return "Pedí la pista " + (l.length === 1 ? "una vez" : l.length + " veces") + " (" + donde + ").\n";
}
/* LA VARIEDAD EN EL TEXTO PARA EL PROFE, solo donde actúa (revisor de
   ajedrez): "sin variedad" en el nivel 4 sería falso, ahí varía igual */
function textoVariedad(nivel, v, hayAp) {
  const t = v === "no" ? "sin variedad" : "con " + v + " variedad";
  return nivel === 8 ? ", " + t : hayAp ? "; en la apertura, " + t : "";
}
/* CON QUIÉN SE JUGÓ LA QUE ESTÁ EN EL TABLERO (revisor de ajedrez, v1.58):
   terminada, el rival y la variedad se cambian para la próxima, y lo que se
   dice de esta (el subtítulo, el PGN, el texto del profe) sigue con los de
   entonces. `alFin` los guarda en el primer cambio; Otra vez y Deshacer lo
   borran. Devuelve si la partida ya terminó. */
function guardarAlFin() {
  if (POS && !POS.error && !POS.alFin && finPos()) POS.alFin = { rival: NIVEL_POS, variedad: VARIEDAD_POS };
  return !!(POS && POS.alFin);
}
function rivalJugado() {
  return POS && POS.alFin ? POS.alFin.rival : NIVEL_POS;
}
function variedadJugada() {
  return POS && POS.alFin ? POS.alFin.variedad : VARIEDAD_POS;
}
const cambioDeRival = n => esMaia(n) ? "puse a Maia " + n + " de rival" : "puse al motor en el nivel " + n;
const cambioDeVariedad = v => v === "no" ? "le saqué la variedad al motor" : "le puse " + v + " variedad al motor";
/* un cambio de color o de nivel con la partida empezada, con la jugada en que pasó */
function anotarCambio(que) {
  if (!POS || POS.fens.length < 2) return;
  POS.cambios = (POS.cambios || []).concat("en la jugada " + fenPos().split(" ")[5] + " " + que);
}
/* COPIAR, CON LO QUE DIJO EL MOTOR (12-dic): antes de copiar se analiza la
   partida como lo haría Analizar (la misma partida, la misma profundidad y
   la misma caché: si ya se analizó sale al toque, y Analizar después
   también). Mientras, el botón dice "Analizando N de M". Si otra cosa usa
   el motor, se copia sin él y el texto lo dice. Si la partida cambió
   mientras pensaba (una jugada, Deshacer), no se copia: el análisis es de
   otra. Y si el portapapeles no deja escribir después de esperar (el
   navegador pide un toque reciente), queda listo y el botón dice "Tocá para
   copiar": el toque siguiente copia lo ya armado. */
let PROFE_LISTO = null, PROFE_CORRE = false;
const rotuloProfe = t => { $("posProfeTxt").textContent = t; };
/* el ancho de reposo como piso mientras el rótulo cambia; se suelta al volver */
const anchoProfe = si => { const b = $("posProfe");
  if (!si) b.style.minWidth = ""; else if (!b.style.minWidth && $("posProfeTxt").textContent === "Copiar para el profe") b.style.minWidth = b.getBoundingClientRect().width + "px"; };
function copiarTexto(t, ok, falla) {
  const aMano = () => {
    const a = document.createElement("textarea");
    a.value = t; a.setAttribute("readonly", ""); a.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.appendChild(a); a.select();
    let hecho = false;
    try { hecho = document.execCommand("copy"); } catch (e) { hecho = false; }
    a.remove();
    if (hecho) ok(); else falla();
  };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, aMano);
  else aMano();
}
$("posProfe").onclick = seguro("posición: copiar para el profe", async () => {
  if (!POS || POS.error || !hayJugadaMia()) return;
  /* el segundo toque mientras analiza contesta, con Parar (revisor de UX,
     v1.46: en Posiciones no hay renglón de estado ni `#detener` a la vista);
     al parar se copia sin el motor */
  if (PROFE_CORRE) return avisar("Analizando para el profe", { texto: "Parar", hacer: () => $("detener").click() });
  const base = location.origin + location.pathname;
  /* LA CONFIRMACIÓN EN EL MISMO BOTÓN (revisor de UX, v1.28): el aviso de
     abajo tapaba la tarjeta del final en el celu y caía sobre el tablero en
     la compu, lejos del clic. 2 s con la tilde y "Copiado", en seco, y
     vuelve solo; el aviso queda para el error. */
  /* "Copiado sin el motor" si faltó lo que se pidió (revisor de UX, v1.46:
     la misma tilde decía lo mismo con el motor y sin él) */
  const ok = (sin = false) => {
    PROFE_LISTO = null;
    const b = $("posProfe"), svg = b.querySelector("svg");
    if (!b.dataset.icono) b.dataset.icono = svg.innerHTML;
    svg.innerHTML = '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
    rotuloProfe(sin ? "Copiado sin el motor" : "Copiado");
    clearTimeout(PROFE_T);
    PROFE_T = setTimeout(() => { svg.innerHTML = b.dataset.icono; rotuloProfe("Copiar para el profe"); anchoProfe(false); }, 2000);
  };
  const pgn = pgnDePos();
  /* lo ya armado de un toque anterior, si la partida es la misma */
  if (PROFE_LISTO && PROFE_LISTO.pgn === pgn) { const sin = PROFE_LISTO.sin;
    return copiarTexto(PROFE_LISTO.t, () => ok(sin), () => avisar("No se pudo copiar: el navegador no lo deja")); }
  PROFE_LISTO = null;
  await soltarLaSola(true);
  /* sin falla de copiado al esperar: el texto queda listo para el toque siguiente */
  const listo = (t, sin) => { PROFE_LISTO = { pgn, t, sin }; rotuloProfe("Tocá para copiar"); };
  if (TRABAJANDO) {
    const t = textoProfe(base, null, QUE_CORRE === "mes" ? "la app estaba analizando el mes" : "la app estaba analizando otra partida");
    return copiarTexto(t, () => ok(true), () => avisar("No se pudo copiar: el navegador no lo deja"));
  }
  let an = null, parado = false;
  PROFE_CORRE = true;
  anchoProfe(true);
  $("posProfe").classList.add("corre");
  ocupado(true);
  QUE_CORRE = "profe";
  try {
    rotuloProfe("Analizando\u2026");
    an = await analizarPartida(pgn, +$("prof").value, idPartida({ pgn }), (h, tot, fase) => {
      if (fase === "análisis") rotuloProfe("Analizando " + h + " de " + tot);
    }, { ...opcionesDePantalla() });
  } catch (e) {
    an = null;
    parado = CANCELAR;
    window.LOG.add("!", "copiar para el profe: " + (e && e.message));
  } finally {
    PROFE_CORRE = false;
    $("posProfe").classList.remove("corre");
    QUE_CORRE = null;
    ocupado(false);
  }
  /* si se fue de Posiciones mientras pensaba, se paró y no se copia */
  if (VISTA !== "posicion") { rotuloProfe("Copiar para el profe"); anchoProfe(false); return; }
  if (!POS || pgnDePos() !== pgn) { rotuloProfe("Copiar para el profe"); anchoProfe(false); return avisar("La partida cambió mientras analizaba: tocá de nuevo"); }
  const t = textoProfe(base, an, an ? "" : parado ? "paré el análisis" : "el análisis no terminó");
  copiarTexto(t, () => ok(!an), () => listo(t, !an));
});
/* desde la hoja se cierra, así se ve la posición de vuelta */
/* LA CADENCIA (Nueva partida): vale para la próxima que se arranque, y
   para esta si todavía no se jugó nada */
function pintarCadencia() {
  const v = RELOJ_POS;
  if (![...$("posReloj").options].some(o => o.value === v)) $("posReloj").add(new Option(v.replace("+", " + "), v));
  $("posReloj").value = v;
  $("posRelojNota").textContent = POS && !POS.error && !POS.ucis.length ? "Desde esta partida" : "Desde la próxima partida";
}
function elegirRelojPos(v) {
  if (!cadenciaDe(v)) return;
  RELOJ_POS = v;
  try { localStorage.setItem("relojPos", RELOJ_POS); } catch (e) { /* incógnito */ }
}
$("posReloj").onchange = seguro("posición: reloj", () => {
  elegirRelojPos($("posReloj").value);
  if (POS && !POS.error && !POS.ucis.length) { arrancarReloj(POS, cadenciaDe(RELOJ_POS)); pintarPosicion(); }
  pintarCadencia();
});
$("posReiniciar").onclick = seguro("posición: de nuevo", () => { verHojaPos(false); deNuevoPos(); });
$("posOtraVez").onclick = seguro("posición: otra vez", () => deNuevoPos());
/* CAMBIAR DE RIVAL A MANO, el motor o Maia (v1.58): vale para esta partida y
   queda elegido para las que siguen. Si justo le tocaba, contesta el nuevo. */
function elegirRival(n, soloEsta) {
  if (!rivalValido(n) || n === NIVEL_POS) return;
  const era = NIVEL_POS, termino = guardarAlFin();
  NIVEL_POS = n;
  /* antes de la primera jugada, el arranque es con el nuevo: el link del
     arranque para el profe decía el nivel de antes */
  if (POS && POS.fens.length < 2) POS.nivel0 = n;
  if (!termino) anotarCambio(cambioDeRival(n));
  if (!soloEsta) {
    RIVAL_ELEGIDO = n;
    if (esMaia(n)) ULTIMO_RATING = n; else ULTIMO_NIVEL = n;
    try {
      localStorage.setItem("nivelPos", String(n));
      localStorage.setItem(esMaia(n) ? "ratingMaiaPos" : "nivelMotorPos", String(n));
    } catch (e) { /* incógnito */ }
  }
  prepararMaia();
  pintarPosicion();
  /* entre niveles sigue pensando el que estaba, como siempre; si cambia
     quién es, lo que venía pensando se tira */
  if (POS && !POS.error && (esMaia(era) || esMaia(n)) && juegoPos().turn() !== POS.yo) { cancelarMotorPos(); turnoDelMotor(); }
}
/* se baja apenas se la elige o se abre una partida contra ella, no recién
   cuando le toca mover */
function prepararMaia() {
  if (POS && !POS.error && esMaia(NIVEL_POS) && !MAIA.listo) traerMaia().catch(() => {});
}
/* LO QUE SE VE DE MAIA MIENTRAS NO ESTÁ (v1.58): la nota de Rival, que es
   donde se la elige y la hoja tapa lo demás; la caja debajo de los botones,
   y el subtítulo, solo si le toca a ella: mientras baja, Juan juega igual.
   Aparte de `pintarPosicion`: el progreso llega seis veces por segundo y
   no redibuja el tablero. */
const MB = b => Math.round(b * 15 / (PESA_ORT + PESA_MAIA));
function esperaMaiaTxt() {
  return MAIA.estado === "bajando" ? "Juega cuando termine de bajar" : MAIA.estado === "fallo" ? (MAIA_GUARDADA ? "Maia no abrió" : "Falta bajar a Maia") : null;
}
let MAIA_ANTES = null;
function pintarMaia() {
  const e = MAIA.estado, con = !!POS && !POS.error && esMaia(NIVEL_POS), va = `${MB(MAIA.van)} de 15 MB`;
  $("posRivalNota").textContent = con && e === "bajando" ? "Bajando: " + va
    : con && e === "fallo" ? (MAIA_GUARDADA ? "No se pudo abrir" : "No se pudo bajar")
    : "Maia imita a una persona" + (e === "lista" || MAIA_GUARDADA ? "" : ". Se baja una vez, 15 MB");
  const caja = con && (e === "bajando" || e === "fallo") ? e : null;
  ver("posMaia", !!caja);
  if (caja === "bajando") {
    const p = Math.round(100 * MAIA.van / (PESA_ORT + PESA_MAIA));
    $("posMaiaVan").textContent = va;
    $("posMaiaRiel").firstElementChild.style.width = p + "%";
    $("posMaiaRiel").setAttribute("aria-valuenow", p);
  }
  if (caja) {
    const t = caja === "bajando" ? "Bajando a Maia, una sola vez" 
      : MAIA_GUARDADA ? "No se pudo abrir a Maia." : "No se pudo bajar a Maia. Revisá la conexión.";
    if ($("posMaiaTxt").textContent !== t) $("posMaiaTxt").textContent = t;
    ver("posMaiaRiel", caja === "bajando"); ver("posMaiaVan", caja === "bajando"); ver("posMaiaBot", caja === "fallo");
    if (caja === "fallo") $("posMaia").setAttribute("data-desenlace", ""); else $("posMaia").removeAttribute("data-desenlace");
  }
}
MAIA.alCambiar = () => {
  if (MAIA.estado === "lista" && !MAIA_GUARDADA) { MAIA_GUARDADA = true; try { localStorage.setItem("maiaBajada", "1"); } catch (e) { /* incógnito */ } }
  if (VISTA !== "posicion" || !POS) return;
  /* el subtítulo cambia con el estado, no con cada pedazo que baja */
  if (MAIA.estado !== MAIA_ANTES) { MAIA_ANTES = MAIA.estado; pintarPosicion(); } else pintarMaia();
};
let MAIA_GUARDADA = false;
try { MAIA_GUARDADA = localStorage.getItem("maiaBajada") === "1"; } catch (e) { /* incógnito */ }
$("posRival").onchange = seguro("posición: rival", () => elegirRival($("posRival").value === "maia" ? ULTIMO_RATING : ULTIMO_NIVEL));
$("posRating").onchange = seguro("posición: rating", () => elegirRival(+$("posRating").value));
$("posNivel").onchange = seguro("posición: nivel", () => elegirRival(+$("posNivel").value));
$("posMaiaOtra").onclick = seguro("posición: bajar a Maia", () => {
  traerMaia().catch(() => {});
  /* si le toca a Juan no hay turno que retomar, y cancelar cortaría la
     Pista que se está calculando (revisor de ajedrez) */
  if (POS && !POS.error && juegoPos().turn() !== POS.yo) { cancelarMotorPos(); turnoDelMotor(); }
});
/* solo esta partida: no borra que eligió Maia (revisor de UX) */
$("posMaiaMotor").onclick = seguro("posición: contra el motor", () => elegirRival(ULTIMO_NIVEL, true));
$("posVariedad").onchange = seguro("posición: variedad", () => {
  const termino = guardarAlFin();
  VARIEDAD_POS = $("posVariedad").value;
  if (POS && POS.fens.length < 2) POS.variedad0 = VARIEDAD_POS;
  if (!termino) anotarCambio(cambioDeVariedad(VARIEDAD_POS));
  try { localStorage.setItem("variedadPos", VARIEDAD_POS); } catch (e) { /* incógnito */ }
  pintarPosicion();
});
/* PRENDER O APAGAR EL MOMENTO CRÍTICO (v1.54): de esta partida y nada
   más (no se guarda). Apagado a mitad, la caja abierta se va: lo escrito
   queda como nota pendiente, como cualquier nota. */
$("posCritico").onchange = seguro("posición: momento crítico", () => {
  if (!POS) return;
  POS.conCritico = $("posCritico").value === "si";
  /* la caja que abrió el momento crítico, vacía, se cierra con él */
  if (!POS.conCritico && POS.critico) {
    if (POS.critico === clavePista() && !DICT.rec && !POS.notaPend.trim()) POS.notaEditando = false;
    POS.critico = null;
  }
  anotarCambio(POS.conCritico ? "prendí los momentos críticos" : "apagué los momentos críticos");
  pintarPosicion();
});
$("sonidoPartida").onchange = seguro("partida: sonido", () => {
  SONIDO_PARTIDA = $("sonidoPartida").value;
  try { localStorage.setItem("sonidoPartida", SONIDO_PARTIDA); } catch (e) { /* incógnito */ }
  /* suena al elegir, como la fila hermana de Posiciones (y el toque es lo
     que deja sonar al navegador) */
  sonarPos("mover", false, SONIDO_PARTIDA);
});
$("posSonido").onchange = seguro("posición: sonido", () => {
  SONIDO_POS = $("posSonido").value;
  try { localStorage.setItem("sonidoFam", SONIDO_POS); } catch (e) { /* incógnito */ }
  /* al elegir una familia suena su jugada: así se compara (y el toque deja
     sonar al navegador) */
  sonarPos("mover");
});
/* cambiar de color con la partida empezada sigue desde donde está: si ahora
   le toca al motor, juega */
$("posColor").onchange = seguro("posición: color", () => {
  if (!POS) return;
  cancelarMotorPos();
  POS.yo = $("posColor").value; POS.desde = null;
  anotarCambio("pasé a " + (POS.yo === "w" ? "blancas" : "negras"));
  pintarPosicion();
  turnoDelMotor();
});
/* ============ MIS POSICIONES (etapa 4, 7-dic) ============
   Revisor de ajedrez, 26-nov; Juan: "me sirve". Cada link que se abre queda
   guardado solo (`localStorage.misPosiciones`), para volver sin buscar el
   mensaje del profe: con la fecha y, si tiene objetivo, si se logró. Vive
   en la hoja de Nueva partida, debajo de las tres de siempre, con un
   tablerito del lado de Juan.
   - Una posición es el arranque, el objetivo, el color de Juan y la
     apertura del link (`claveMis`); el nivel y la variedad no la hacen otra:
     el mismo ejercicio a otro nivel es el mismo ejercicio, y se guarda el
     último link.
   - Lo logrado queda logrado (Juan: "que muestre lo logrado y no solo lo
     pendiente"): perder después no lo borra. Logrado es lo mismo que pinta
     el borde de acento de la tarjeta del final: el objetivo, con el color
     del link (con el color cambiado no cuenta).
   - Las más recientes arriba, y hasta `TOPE_MIS`: con más se va la más vieja. */
const TOPE_MIS = 60;
let MIS_POS = [];
try {
  const l = JSON.parse(localStorage.getItem("misPosiciones") || "[]");
  if (Array.isArray(l)) MIS_POS = l.filter(e => e && typeof e.clave === "string" && typeof e.link === "string" && typeof e.fen === "string");
} catch (e) { /* incógnito, o algo roto: se arranca de cero */ }
function guardarMis() {
  try { localStorage.setItem("misPosiciones", JSON.stringify(MIS_POS)); } catch (e) { /* incógnito o lleno */ }
}

/* ============ LA PARTIDA EN CURSO SOBREVIVE A SALIR (15-dic) ============
   Lo mínimo de "La partida contra el motor sobrevive a salir" (etapa 4):
   con las notas dictadas, Android que mata Chrome a mitad se llevaba la
   partida entera. Se guarda una sola, la de "Seguís jugando"
   (`localStorage.posEnCurso`), en cada cambio y al tapar la app; empezar
   otra la reemplaza, como en memoria. Al abrir se levanta ahí mismo, y si
   la app se abrió en su entrada (recargar, Chrome que vuelve) o con su
   mismo link, se abre la partida. Las jugadas se guardan como `ucis` y se
   rejuegan desde el arranque igual que `moverPos`: una que no entra (algo
   roto) descarta la guardada entera, nunca una partida a medias de otra. */
const CLAVE_SIGUE = "posEnCurso";
function datosSigue(P, nivel, variedad) {
  return { v: 1, inicial: P.inicial, ucis: P.ucis.slice(), yo: P.yo, yo0: P.yo0, objYo: P.objYo,
    nivel, nivel0: P.nivel0, nivelMin: P.nivelMin, maiaMin: P.maiaMin, alFin: P.alFin || null, variedad, variedad0: P.variedad0,
    objetivo: P.objetivo, ap: P.ap, clave: P.clave, anotado: !!P.anotado, deshizo: !!P.deshizo,
    conPista: !!P.conPista, pistas: P.pistas || [], criticos: P.criticos || [], conCritico: !!P.conCritico, cambios: P.cambios || [],
    notas: (P.notas || []).slice(0, P.ucis.length), notaPend: P.notaPend || "", url: P.url || "", abandono: P.abandono || null,
    cadencia: P.reloj || null, tiempos: P.reloj ? P.tiempos.slice(0, P.ucis.length + 1) : [],
    gastado: P.reloj ? (P.gastado || 0) + (P.relojDesde != null ? performance.now() - P.relojDesde : 0) : 0, porTiempo: P.porTiempo || null };
}
/* lo guardado vuelto partida, o null si no se puede jugar tal cual */
function posDeDatos(d) {
  if (!d || d.v !== 1 || typeof d.inicial !== "string" || !Array.isArray(d.ucis)) return null;
  const color = x => x === "w" || x === "b";
  if (!color(d.yo)) return null;
  const nivel = n => rivalValido(n) ? n : null;
  const variedad = v => ["no", "poca", "mucha"].includes(v) ? v : null;
  if (problemaDelFen(d.inicial)) return null;
  const fens = [d.inicial], sans = [], ucis = [];
  for (const u of d.ucis) {
    const j = typeof u === "string" && new Chess(fens[fens.length - 1]);
    const m = j && j.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" });
    if (!m) return null;
    fens.push(j.fen()); sans.push(m.san); ucis.push(m.from + m.to + (m.promotion || ""));
  }
  const lista = x => Array.isArray(x) ? x : [];
  const notas = lista(d.notas).slice(0, ucis.length).map(t => typeof t === "string" && t ? t : undefined);
  const notaPend = typeof d.notaPend === "string" ? d.notaPend : "";
  return {
    pos: { inicial: d.inicial, fens, sans, ucis, desde: null, error: null, pista: null, pidePista: false,
      cambios: lista(d.cambios).filter(x => typeof x === "string"), conPista: !!d.conPista, pistas: lista(d.pistas),
      criticos: lista(d.criticos).filter(x => x && typeof x.clave === "string" && Number.isInteger(x.k)),
      conCritico: !!d.conCritico,
      notas, notaPend, notaEditando: !!notaPend.trim(), notaAbierta: null,
      yo: d.yo, yo0: color(d.yo0) ? d.yo0 : d.yo, objYo: color(d.objYo) ? d.objYo : d.yo,
      nivel0: nivel(d.nivel0) || nivel(d.nivel) || 4, nivelMin: nivel(d.nivelMin), maiaMin: nivel(d.maiaMin),
      alFin: d.alFin && nivel(d.alFin.rival) && variedad(d.alFin.variedad) ? { rival: d.alFin.rival, variedad: d.alFin.variedad } : null,
      variedad0: variedad(d.variedad0) || variedad(d.variedad) || "poca",
      objetivo: d.objetivo === "ganar" || d.objetivo === "tablas" ? d.objetivo : null,
      ap: d.ap && typeof d.ap === "object" && typeof d.ap.link === "string" ? d.ap : null,
      clave: typeof d.clave === "string" ? d.clave : null, anotado: !!d.anotado, deshizo: !!d.deshizo,
      url: typeof d.url === "string" ? d.url : "", abandono: Number.isInteger(d.abandono) && d.abandono > 0 ? d.abandono : null,
      ...(relojDeDatos(d, ucis.length)) },
    nivel: nivel(d.nivel), variedad: variedad(d.variedad),
  };
}
function guardarSigue() {
  if (!POS || POS.error || POS.borrada) return;
  const d = datosSigue(POS, NIVEL_POS, VARIEDAD_POS);
  try { localStorage.setItem(CLAVE_SIGUE, JSON.stringify(d)); } catch (e) { /* incógnito o lleno */ }
  /* Y EN SU FILA (v1.63): cada posición guarda su partida a medias, así
     abrir otra no pisa nada; terminada o sin jugadas, no queda partida. La
     fila sube arriba: la lista va por la última vez que se tocó */
  if (POS.clave) {
    MIS_POS = guardarEnFila(MIS_POS, POS.clave, finPos() || !POS.ucis.length ? null : d, fenPos(), Date.now());
    guardarMis();
  }
}
/* (pura) la fila con su partida y la última posición jugada, arriba */
function guardarEnFila(lista, clave, partida, fenAct, ahora) {
  const e = lista.find(x => x.clave === clave);
  if (!e) return lista;
  const igual = JSON.stringify(e.partida || null) === JSON.stringify(partida);
  const nueva = Object.assign({}, e, { partida, fenAct: partida ? fenAct : null }, igual ? {} : { ultima: ahora });
  return [nueva].concat(lista.filter(x => x !== e));
}
/* "Recuperarla" de "Empezaste de nuevo": la de antes vuelve a su fila y al tablero */
function seguirLaDeAntes(clave, antes) {
  const r = posDeDatos(antes);
  if (!r) return;
  cancelarMotorPos();
  pararDictado();
  const url = POS && POS.url;
  POS = r.pos; POS.url = url || r.pos.url;
  if (r.nivel) NIVEL_POS = r.nivel;
  if (r.variedad) VARIEDAD_POS = r.variedad;
  if (VISTA === "posicion") { pintarPosicion(); turnoDelMotor(); } else { guardarSigue(); pintarMis(); }
}
/* al tapar la app (lo último antes de que Android la mate): lo que se
   estaba dictando o escribiendo entra en la nota pendiente y se guarda.
   Va después del que para el micrófono, que suma lo parcial */
document.addEventListener("visibilitychange", () => { if (document.hidden) guardarSigue(); });
window.addEventListener("pagehide", () => guardarSigue());
/* levantarla al abrir; true si había una */
function levantarSigue() {
  let r = null;
  try { r = posDeDatos(JSON.parse(localStorage.getItem(CLAVE_SIGUE) || "null")); } catch (e) { r = null; }
  if (!r) return false;
  POS = r.pos;
  if (r.nivel) NIVEL_POS = r.nivel;
  if (r.variedad) VARIEDAD_POS = r.variedad;
  HAY.posicion = true;
  /* LA DE ANTES DE LA v1.63: la de la inicial o una armada no tenía fila,
     y la de un link no tenía su partida en la fila. Se le arma */
  if (!finPos() && POS.ucis.length) {
    if (!POS.clave) POS.clave = claveMis(POS.inicial, POS.objetivo, POS.yo0, POS.ap);
    if (!MIS_POS.some(x => x.clave === POS.clave))
      MIS_POS = anotarAbierta(MIS_POS, { clave: POS.clave, link: "#fen=" + encodeURIComponent(POS.inicial) + "&color=" + POS.yo0, fen: POS.inicial,
        yo: POS.yo0, obj: POS.objetivo, ap: nombreApMis(POS.ap) || (POS.inicial === FEN_INICIAL ? "Desde la inicial" : "Armada"), nivel: null }, Date.now());
    guardarSigue();
  }
  return true;
}
/* sin los dos contadores del FEN: el mismo ejercicio copiado de chess.com
   trae el número de jugada y tipeado, "0 1" (revisor de ajedrez, v1.36.1) */
const claveMis = (fen, obj, yo, ap) => [fen.split(" ").slice(0, 4).join(" "), obj || "", yo, ap ? ap.link : ""].join("|");
/* la apertura, como la dice la app: el primer nombre del link (la Londres
   son cinco, el primero alcanza para reconocerla), o las primeras jugadas */
function nombreApMis(ap) {
  if (!ap) return null;
  if (ap.nombres) return nombreCortoAp(ap.nombres[0]) || ap.nombres[0];
  if (!ap.linea) return "Como la gente";
  return ap.linea.slice(0, 4).join(" ") + (ap.linea.length > 4 ? "…" : "");
}
/* abrirla: arriba de todo, con la fecha de hoy; lo que ya sabía se queda */
function anotarAbierta(lista, e, ahora) {
  const vieja = lista.find(x => x.clave === e.clave);
  const nueva = Object.assign({ primera: ahora, intentos: 0, res: null, lograda: null }, vieja || {}, e, { ultima: ahora });
  return [nueva].concat(lista.filter(x => x.clave !== e.clave)).slice(0, TOPE_MIS);
}
/* terminarla: un intento más, cómo salió, y si se logró. Una vez logrado,
   queda; con el mejor logro (y la fecha de ese): el nivel más alto y, al
   mismo nivel, sin Deshacer antes que con Deshacer (Juan, 7-dic: "Lograda
   con Deshacer", y una limpia después la reemplaza) */
/* Con la Pista (8-dic, revisor de ajedrez): al mismo nivel, la de menos
   ayudas (0, 1 o 2), sin poner una por encima de la otra; con las mismas,
   queda la primera. */
function anotarTerminada(lista, clave, res, logro, ahora, nivel, conDeshacer, conPista) {
  return lista.map(x => {
    if (x.clave !== clave) return x;
    const y = Object.assign({}, x, { intentos: (x.intentos || 0) + 1, res, ultima: ahora });
    /* un nivel y un rating de Maia no se comparan (v1.58): cada uno guarda
       su mejor logro, el de Maia aparte en `maia`, y ninguno pisa al otro */
    const con = esMaia(nivel || 0), v = (con ? x.maia : x) || {};
    const n = nivel || 0, n0 = v.nivelLogro || 0;
    const ayudas = !!conDeshacer + !!conPista, ayudas0 = !!v.conDeshacer + !!v.conPista;
    const mejor = !v.lograda || n > n0 || (n === n0 && ayudas < ayudas0);
    y.lograda = x.lograda || null;
    if (logro && mejor) {
      const l = { lograda: ahora, nivelLogro: nivel || null, conDeshacer: !!conDeshacer, conPista: !!conPista };
      if (con) y.maia = l; else Object.assign(y, l);
    }
    return y;
  });
}
/* si se cumplió el objetivo, con este final (el color lo mira el que llama) */
const cumplioObjetivo = (fin, obj) => obj === "ganar" ? fin.gano : fin.gano || fin.titulo === "Tablas";
/* QUÉ SE ANOTA DE UN FINAL, o null: con la posición guardada, una vez,
   con una jugada de Juan y con el color de la posición (el otro color no
   es este ejercicio, con objetivo o sin él) */
function anotacionMis(p) {
  if (!p.clave || p.anotado || !p.fin || !p.mia || p.ajeno) return null;
  return { res: p.fin.titulo, logro: !!p.obj && cumplioObjetivo(p.fin, p.obj), nivel: p.nivel || null, conDeshacer: !!p.deshizo, conPista: !!p.pista };
}
/* "hoy", "ayer", "5 dic"; de otro año, "5 dic 2025" */
function fechaMis(ms, ahora) {
  const d = new Date(ms), h = new Date(ahora);
  const dia = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const dif = Math.round((dia(h) - dia(d)) / 864e5);
  if (dif === 0) return "hoy";
  if (dif === 1) return "ayer";
  return d.getDate() + " " + MESES_CORTOS[d.getMonth()] + (d.getFullYear() !== h.getFullYear() ? " " + d.getFullYear() : "");
}
/* los dos renglones de una: qué es (el objetivo con su color, y la apertura)
   y cómo va. Con objetivo, Lograda o Sin lograr; sin objetivo, cómo salió
   la última. Abierta y nunca terminada, Sin terminar. */
function renglonesMis(e, ahora) {
  const color = e.yo === "w" ? "blancas" : "negras";
  const tit = (e.obj === "ganar" ? "Ganar con " + color : e.obj === "tablas" ? "Sacar tablas con " + color : "Con " + color) +
    (e.ap ? " · " + e.ap : "");
  /* LO LOGRADO DICE A QUÉ NIVEL (revisor de ajedrez): si el link de ahora
     pide más, todavía no */
  const como = n => esMaia(n) ? " contra Maia " + n : " en nivel " + n;
  /* el logro que vale es el del rival que pide el link; sin pedirlo, el del
     motor antes que el de Maia */
  const motor = e.lograda ? e : null, maia = e.maia && e.maia.lograda ? e.maia : null;
  const l = !e.nivel ? motor || maia : esMaia(e.nivel) ? maia : motor;
  if (e.obj && e.nivel && (motor || maia) && (!l || (l.nivelLogro && e.nivel > l.nivelLogro)))
    return { tit, est: "Sin lograr" + como(e.nivel) + " · " + fechaMis(e.ultima, ahora), ok: false };
  if (e.obj && l)
    return { tit, est: "Lograda" + (l.nivelLogro ? como(l.nivelLogro) : "") + (l.conDeshacer && l.conPista ? " con Deshacer y Pista" : l.conDeshacer ? " con Deshacer" : l.conPista ? " con Pista" : "") +
      " · " + fechaMis(l.lograda, ahora), ok: true };
  const est = !e.intentos ? "Sin empezar" : e.obj ? "Sin lograr" : e.res || "Terminada";
  return { tit, est: est + " · " + fechaMis(e.ultima, ahora), ok: false };
}
/* LA FILA CON SU PARTIDA A MEDIAS (v1.63, la C del revisor de UX): el
   estado de la fila es la partida, "Jugada 14 · le toca al motor" */
function renglonesDeFila(e, ahora) {
  const r = renglonesMis(e, ahora), p = e.partida;
  if (!p || typeof e.fenAct !== "string") return r;
  const f = e.fenAct.split(" ");
  return { tit: r.tit, est: "Jugada " + f[5] + " · " + (f[1] === p.yo ? "te toca" : esMaia(p.nivel) ? "le toca a Maia" : "le toca al motor"), ok: false };
}
/* EL TABLERITO: las piezas de siempre, sin coordenadas ni nada que tocar.
   Usa una copia de los dibujos con otro id (`mini-`), puesta una vez en la
   lista: los del tablero grande pueden no estar (un link roto no lo dibuja),
   y un id repetido rompe lo que lo busque. */
function miniTablero(fen, girado) {
  const b = new Chess(fen).board(), L = LADO_PIEZA;
  let s = `<svg class="mini" viewBox="0 0 ${L * 8} ${L * 8}" aria-hidden="true" focusable="false">`;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const rr = girado ? 7 - r : r, cc = girado ? 7 - c : c;
    s += `<rect x="${c * L}" y="${r * L}" width="${L}" height="${L}" fill="${(r + c) % 2 === 0 ? "var(--claro)" : "var(--oscuro)"}"/>`;
    const p = b[rr][cc];
    if (p) s += `<use href="#mini-${p.color}${p.type}" transform="translate(${c * L} ${r * L})"/>`;
  }
  return s + "</svg>";
}
const ICONO_LOGRADA = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const filaMis = (fen, girado, r, attr) => `<button type="button" class="posGuardada" ${attr}>${miniTablero(fen, girado)}` +
  `<span class="pgTxt"><span class="pgTit">${sinHtml(r.tit)}</span> ` +
  `<span class="pgEst${r.ok ? " ok" : ""}">${r.ok ? ICONO_LOGRADA : ""}${sinHtml(r.est)}</span></span></button>`;
/* LA ENTRADA DE POSICIONES (v1.37): el subtítulo cuenta lo logrado (Juan:
   "que muestre lo logrado"), y abajo cada posición, la última que se tocó
   arriba. Desde la v1.63 sin "Seguís jugando": la partida a medias es el
   estado de la fila de su posición (la C de cuatro, revisor de UX), y
   "Editar" pone una ✕ en cada fila para sacarla (Juan, 10-dic: "no dejaría
   afuera la posibilidad de «borrar» una partida"), con Deshacer en el aviso. */
let EDITANDO_MIS = false;
function pintarMis() {
  const hay = MIS_POS.length > 0, ahora = Date.now();
  if (!hay) EDITANDO_MIS = false;
  const logradas = MIS_POS.filter(e => renglonesMis(e, ahora).ok).length;
  $("misPosSub").textContent = !hay ? "Jugá contra el motor o Maia desde cualquier posición"
    : cuantas(MIS_POS.length, "posición", "posiciones") + (logradas ? ", " + cuantas(logradas, "lograda", "logradas") : "");
  const filas = MIS_POS.map((e, i) => {
    const r = renglonesDeFila(e, ahora);
    /* editando, tocar la fila no abre nada: sin mano, sin hover y fuera del Tab */
    const attr = `data-i="${i}"` + (EDITANDO_MIS ? ' aria-disabled="true" tabindex="-1"' : "");
    return `<div class="misFila">${filaMis(e.fen, e.yo === "b", r, attr)}` +
      (EDITANDO_MIS ? `<button type="button" class="misX" data-x="${i}" aria-label="Borrar «${sinHtml(r.tit)}»">${ICONO_BORRAR}</button>` : "") + "</div>";
  }).join("");
  ver("misPosCab", hay);
  ver("misPos", hay);
  ver("misVacia", !hay);
  $("zonaMisPos").classList.toggle("editando", EDITANDO_MIS);
  $("misEditar").textContent = EDITANDO_MIS ? "Listo" : "Editar";
  const defs = `<svg width="0" height="0" class="miniDefs" aria-hidden="true" focusable="false"><defs>${PIEZAS.replace(/id="cb-/g, 'id="mini-')}</defs></svg>`;
  $("misPos").innerHTML = defs + filas;
}
const ICONO_BORRAR = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
/* (pura) sacar la de la posición `i`; devuelve la lista y lo sacado */
function sacarDeMis(lista, i) {
  return { lista: lista.filter((_, k) => k !== i), sacada: lista[i], donde: i };
}
/* (pura) Deshacer: vuelve a su lugar, con su partida y sus notas */
function devolverAMis(lista, sacada, donde) {
  if (!sacada || lista.some(x => x.clave === sacada.clave)) return lista;
  const l = lista.slice(); l.splice(Math.min(donde, l.length), 0, sacada);
  return l.slice(0, TOPE_MIS);
}
function borrarDeMis(i) {
  const r = sacarDeMis(MIS_POS, i);
  if (!r.sacada) return;
  MIS_POS = r.lista;
  /* la que está en el tablero deja de guardarse (si no, la próxima jugada
     o tapar la app la volvían a poner) */
  const enJuego = POS && POS.clave === r.sacada.clave;
  if (enJuego) { POS.borrada = true; try { localStorage.removeItem(CLAVE_SIGUE); } catch (e) { /* nada */ } }
  guardarMis();
  pintarMis();
  const dice = "Borraste «" + renglonesMis(r.sacada, Date.now()).tit + "»";
  avisar(dice, { texto: "Deshacer", hacer: seguro("posiciones: deshacer borrar", () => {
    MIS_POS = devolverAMis(MIS_POS, r.sacada, r.donde);
    guardarMis();
    if (enJuego && POS && POS.clave === r.sacada.clave) { POS.borrada = false; guardarSigue(); }
    pintarMis();
  }) });
}
/* volver a la partida: una entrada nueva con su link, como si se abriera */
function irAPos() {
  /* la levantada al abrir no pasó por `abrirPosicion`, que los baja */
  cargarSonidos();
  try { history.pushState({ vista: "posicion", de: VISTA }, "", POS.url || location.href); } catch (e) { /* nada */ }
  quieto();
  mostrarVista("posicion");
  window.scrollTo(0, 0);
  pintarPosicion();
}
/* a la lista sin el link de la partida en la barra (recargar no la reabre) */
function irAMisPos() {
  if (VISTA === "posiciones") return void window.scrollTo(0, 0);
  try { history.pushState({ vista: "posiciones", de: VISTA }, "", location.pathname + location.search); } catch (e) { /* nada */ }
  quieto();
  mostrarVista("posiciones");
  window.scrollTo(0, 0);
}
$("misEditar").onclick = seguro("posiciones: editar", () => { EDITANDO_MIS = !EDITANDO_MIS; pintarMis(); });
$("misInicial").onclick = seguro("posiciones: desde la inicial", () => abrirPosicion(FEN_INICIAL, { color: POS ? POS.yo : "w", link: "", seguir: false }));
$("misArmar").onclick = seguro("posiciones: armar", () => abrirArmar());
/* "‹" de la partida: a la lista. Si se vino de ahí, es el atrás */
$("volverDePos").onclick = seguro("posición: volver", () => {
  if (history.state && history.state.vista === "posicion" && history.state.de === "posiciones") history.back();
  else irAMisPos();
});
/* tocar una la vuelve a abrir con su link, como si llegara de nuevo (y sube
   arriba de la lista): una entrada nueva encima de la lista */
$("misPos").addEventListener("click", seguro("posiciones: abrir una", ev => {
  const x = ev.target.closest && ev.target.closest(".misX");
  if (x) return void borrarDeMis(+x.dataset.x);
  if (EDITANDO_MIS) return;
  const b = ev.target.closest && ev.target.closest(".posGuardada");
  const e = b && MIS_POS[+b.dataset.i];
  if (!e) return;
  /* la que está en el tablero, tal cual (el motor quieto, su entrada) */
  if (POS && !POS.error && !POS.borrada && POS.clave === e.clave && e.partida) return void irAPos();
  if (!abrirDelLink(e.link, { link: e.link, seguir: true })) avisar("No se pudo abrir esa posición");
}));

/* ARMAR UNA POSICIÓN A MANO (v1.4): una pantalla hija de Posiciones
   (`VISTA = "armar"`), que arranca con la posición que estaba en el
   tablero. Se toca una pieza de la paleta y después las casillas; la misma
   pieza otra vez la saca, y la goma borra. Un rey nuevo muda al otro del
   mismo color (dos reyes no se pueden jugar y chess.js dibuja uno solo).
   Tocar una pieza del tablero sin nada elegido elige esa pieza. "‹",
   Escape y el atrás del celu vuelven sin cambiar nada; "Jugar" abre la
   posición armada, con Juan del lado que mueve, y la pone en el link. */
let ARM = null;          /* { cas, turno, pieza } */
const PALETA = ["wk", "wq", "wr", "wb", "wn", "wp", "bk", "bq", "br", "bb", "bn", "bp"];
const NOMBRE_PZ = { k: "rey", q: "dama", r: "torre", b: "alfil", n: "caballo", p: "peón" };
$("armPaleta").innerHTML = PALETA.map(t =>
  `<button type="button" data-pz="${t}" aria-pressed="false" aria-label="${NOMBRE_PZ[t[1]]} ${t[0] === "w" ? "blanco" : "negro"}">` +
  `<svg viewBox="0 0 45 45" aria-hidden="true"><use href="#cb-${t}"/></svg></button>`).join("") +
  `<button type="button" data-pz="goma" class="armGoma" aria-pressed="false" aria-label="Borrar">` +
  `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M8 20h12M5 16l9-9 5 5-6 6H8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span class="txtCompu">Borrar</span></button>`;

function abrirArmar() {
  const fen = POS && !POS.error ? fenPos() : FEN_INICIAL;
  ARM = { cas: casillasDe(fen), turno: fen.split(" ")[1] === "b" ? "b" : "w", pieza: null };
  HAY.armar = true;
  irAPantalla("armar");
  pintarArmar();
}
function pintarArmar() {
  if (!ARM) return;
  anotarEnLaEntrada("armar", { arm: { cas: ARM.cas, turno: ARM.turno } });
  const prob = problemaArmado(ARM.cas, ARM.turno);
  const est = $("armEstado");
  est.textContent = prob || "Lista para jugar";
  /* lo que frena se lee sin gritar: en texto, no en rojo (revisor) */
  est.classList.toggle("frena", !!prob);
  $("armJugar").disabled = !!prob;
  /* las piezas del tablero no se dibujan con chess.js si falta un rey: el
     FEN sin validar alcanza para `dibujar`, que solo lee la colocación */
  const g = GIRADO;
  GIRADO = false;
  $("armTablero").innerHTML = dibujar(colocacionDe(ARM.cas) + " w - - 0 1", null, null,
    { sinMarcas: true, sinAtras: true, sinAdelante: true });
  GIRADO = g;
  for (const b of $("armPaleta").children) b.setAttribute("aria-pressed", b.dataset.pz === ARM.pieza ? "true" : "false");
  $("armBlancas").setAttribute("aria-pressed", ARM.turno === "w" ? "true" : "false");
  $("armNegras").setAttribute("aria-pressed", ARM.turno === "b" ? "true" : "false");
}
$("armPaleta").addEventListener("click", seguro("armar: paleta", ev => {
  const b = ev.target.closest && ev.target.closest("[data-pz]");
  if (!b || !ARM) return;
  ARM.pieza = ARM.pieza === b.dataset.pz ? null : b.dataset.pz;
  pintarArmar();
}));
$("armTablero").addEventListener("click", seguro("armar: tocar", ev => {
  const r = ev.target.closest && ev.target.closest("[data-sq]");
  if (r) tocarCasillaArm(r.dataset.sq);
}));
/* poner una pieza: un rey nuevo muda al otro del mismo color */
function ponerArm(sq, pz) {
  if (pz[1] === "k")
    for (const [q, t] of Object.entries(ARM.cas)) if (t === pz) delete ARM.cas[q];
  ARM.cas[sq] = pz;
}
function tocarCasillaArm(sq) {
  if (!ARM) return;
  const aca = ARM.cas[sq];
  if (!ARM.pieza) { if (aca) ARM.pieza = aca; }
  else if (ARM.pieza === "goma" || aca === ARM.pieza) delete ARM.cas[sq];
  else ponerArm(sq, ARM.pieza);
  pintarArmar();
}
/* ARRASTRAR AL ARMAR (v1.70; revisor de UX, v1.4: "mover una pieza son
   tres toques"), como en lichess: una pieza del tablero se arrastra a otra
   casilla (la que había ahí sale), soltarla afuera del tablero la saca, y
   de la paleta se arrastra al tablero. El tablero usa el arrastre de la
   Partida (`arrastrarEn`); agarrar no elige nada en la paleta, y soltar en
   la misma casilla la deja como estaba. */
arrastrarEn($("armTablero"), {
  puede: () => !!ARM,
  agarra: () => true,
  alSoltar: (de, a) => {
    if (a !== de) {
      const pz = ARM.cas[de];
      delete ARM.cas[de];
      if (a && pz) ponerArm(a, pz);
    }
    pintarArmar();
  },
  alTocar: sq => tocarCasillaArm(sq),
  alCancelar: () => pintarArmar(),
});
/* DE LA PALETA AL TABLERO: la pieza en el aire es la de todo arrastre
   (`piezaEnElAire`, del tamaño de una casilla), centrada en el puntero; con el
   dedo, el halo marca en el tablero dónde caería (el de `arrastrarEn`).
   Soltarla afuera del tablero no pone nada. El clic de siempre (elegir en
   la paleta y tocar casillas) sigue igual: el arrastre arranca al cuarto
   píxel (al octavo con el dedo), y el click del final no cuenta. La goma
   no se arrastra: borrar es tocar. En el celu los botones de la paleta
   llevan `touch-action: none` (en HTML Chrome sí lo lee): el dedo que
   arranca en una pieza de la paleta no scrollea la página. */
(function arrastrarDeLaPaleta() {
  const pal = $("armPaleta");
  let t = null, recien = 0;
  const limpiar = () => {
    if (t && t.aire) t.aire.sacar();
    if (t && t.halo) t.halo.remove();
    t = null;
  };
  pal.addEventListener("pointerdown", seguro("armar: agarrar de la paleta", ev => {
    const b = ev.target.closest && ev.target.closest("[data-pz]");
    if (ev.button !== 0 || !ARM || !b || b.dataset.pz === "goma") return;
    t = { pz: b.dataset.pz, b, x0: ev.clientX, y0: ev.clientY, arrastro: false, aire: null, halo: null, dedo: ev.pointerType !== "mouse" };
  }));
  pal.addEventListener("pointermove", seguro("armar: arrastrar de la paleta", ev => {
    if (!t) return;
    if (!t.arrastro) {
      if (Math.abs(ev.clientX - t.x0) + Math.abs(ev.clientY - t.y0) < (t.dedo ? 8 : 4)) return;
      const svg = $("armTablero").querySelector("svg.tab");
      if (!svg) return limpiar();
      t.arrastro = true;
      /* del tamaño de una casilla del tablero, en píxeles de pantalla */
      const L = TAB_S * svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
      t.aire = piezaEnElAire(t.pz, L); t.L = L;
      if (t.dedo) t.halo = nuevoHalo(svg);
      try { t.b.setPointerCapture(ev.pointerId); } catch (e) { /* sin captura, como antes */ }
    }
    t.aire.mover(ev.clientX - t.L / 2, ev.clientY - t.L / 2);
    if (t.halo) haloEn(t.halo.ownerSVGElement, t.halo, casillaBajo($("armTablero"), ev.clientX, ev.clientY));
  }));
  pal.addEventListener("pointerup", seguro("armar: soltar de la paleta", ev => {
    if (!t) return;
    const hubo = t.arrastro, pz = t.pz;
    /* la pieza en el aire es sorda al puntero: la casilla se lee debajo */
    const sq = hubo ? casillaBajo($("armTablero"), ev.clientX, ev.clientY) : null;
    limpiar();
    if (!hubo) return;
    recien = Date.now();
    if (sq && ARM) { ponerArm(sq, pz); pintarArmar(); }
  }));
  pal.addEventListener("pointercancel", () => limpiar());
  /* el click del final de un arrastre no elige en la paleta */
  pal.addEventListener("click", ev => {
    if (Date.now() - recien < 400) { ev.stopPropagation(); ev.preventDefault(); }
  }, true);
})();
$("armBlancas").onclick = seguro("armar: mueven blancas", () => { ARM.turno = "w"; pintarArmar(); });
$("armNegras").onclick = seguro("armar: mueven negras", () => { ARM.turno = "b"; pintarArmar(); });
$("armVaciar").onclick = seguro("armar: vaciar", () => { ARM.cas = {}; pintarArmar(); });
$("armInicial").onclick = seguro("armar: inicial", () => { ARM.cas = casillasDe(FEN_INICIAL); ARM.turno = "w"; pintarArmar(); });
$("volverDeArmar").onclick = seguro("armar: volver", () => volver());
$("posArmar").onclick = seguro("posición: armar", () => { verHojaPos(false); abrirArmar(); });
/* JUGAR: la entrada de "armar" se saca del historial (atrás vuelve a donde
   estabas antes de Posiciones, no a la posición vieja) y la de Posiciones
   queda con el link de la armada: recargar la vuelve a abrir */
$("armJugar").onclick = seguro("armar: jugar", () => {
  if (!ARM || problemaArmado(ARM.cas, ARM.turno)) return;
  const fen = fenArmado(ARM.cas, ARM.turno);
  const abrir = () => abrirPosicion(fen, { color: ARM.turno, link: "#fen=" + fen.replace(/ /g, "_"), seguir: false });
  if (history.state && history.state.vista === "armar") {
    IGNORAR_POP = true;
    window.addEventListener("popstate", seguro("armar: jugar", abrir), { once: true });
    history.back();
  } else abrir();
});

/* LA BARRA DE LOS MÓDULOS (v1.3). Posiciones sin link abre la que estabas
   jugando o, si no hay, la inicial con blancas (revisor de UX). Primero
   `irAPantalla`, que empuja la entrada (es el único que empuja), y después
   `abrirPosicion`, que le pone el estado. */
const FEN_INICIAL = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
/* desde la v1.37 la barra abre Mis posiciones, la entrada del módulo, y
   desde una hija vuelve ahí, como toda pestaña */
$("navPosiciones").onclick = seguro("barra: posiciones", () => irAMisPos());
$("navAnalisis").onclick = seguro("barra: análisis", () => {
  if (VISTA === "inicio") return void window.scrollTo(0, 0);
  irAPantalla("inicio");
});

/* EL LINK. Al abrir la app y si cambia el `#` con la app abierta (el profe
   manda otro). */
function mirarElLink(alAbrir) {
  if (alAbrir && levantarSigue() && abreLaGuardada()) return true;
  return abrirDelLink(location.hash, alAbrir ? { alAbrir: true } : { hash: true });
}
/* LA GUARDADA AL ABRIR (15-dic): se abre si la app arrancó en su entrada
   (recargar, o Chrome que vuelve después de matarla: el historial guarda
   la entrada aunque la partida de "Posición inicial" no tenga link) o con
   su mismo link (el del profe tocado de nuevo, que si no la empezaba de
   cero). Sin link, solo su entrada: abrir la app a secas va al inicio y
   la partida queda en "Seguís jugando" */
function abreLaGuardada() {
  const aca = location.pathname + location.search + location.hash;
  const enSuEntrada = !!history.state && history.state.vista === "posicion";
  if (POS.url !== aca || !(location.hash || enSuEntrada)) return false;
  try {
    if (!enSuEntrada) {
      history.replaceState({ vista: "posiciones", de: "inicio" }, "", location.pathname + location.search);
      history.pushState({ vista: "posicion", de: "posiciones" }, "", location.href);
    }
  } catch (e) { /* nada */ }
  cargarSonidos();
  quieto();
  mostrarVista("posicion");
  window.scrollTo(0, 0);
  pintarPosicion();
  return true;
}
/* un link (`#fen=…&objetivo=…`) a la partida; false si no trae posición */
function abrirDelLink(h, extra) {
  const nombres = aperturaDelLink(h), linea = lineaDelLink(h), gente = genteDelLink(h);
  const ap = nombres || linea || gente ? { nombres, linea, gente,
    link: (nombres ? "&apertura=" + paramDelLink(h, "apertura") : "") + (linea ? "&linea=" + paramDelLink(h, "linea") : "") + (gente ? "&gente=si" : "") } : null;
  /* con apertura, línea o la gente y sin posición, desde la inicial */
  const fen = fenDelLink(h) || (ap ? FEN_INICIAL : null);
  if (!fen) return false;
  abrirPosicion(fen, Object.assign({ nivel: maiaDelLink(h) || nivelDelLink(h), variedad: variedadDelLink(h), critico: criticoDelLink(h), color: paramDelLink(h, "color"), reloj: relojDelLink(h),
                      objetivo: objetivoDelLink(h), ap, guardar: h }, extra));
  return true;
}
window.addEventListener("hashchange", seguro("el link", () => mirarElLink(false)));

/* ABRIR LA APP INSTALADA DESDE EL ÍCONO (Arreglos, "Actualizar lleva
   siempre al inicio"): sin entrada del historial, sin link y como app, se
   arman las entradas de la última pantalla (`anotarUltima`, motor.js), de
   hace menos de 12 horas, con las de abajo para que "‹" vuelva por el
   camino de siempre; abrirla la hacen los que ya saben volver a su entrada
   (`abreLaGuardada` para la partida, `volverADondeEstaba` para el resto).
   La Partida y el Mes, `volverConDatos` (gestos.js), cuando llega la lista. En el navegador, la
   dirección a secas sigue abriendo el inicio. */
const VUELVE_DEL_ICONO = { posiciones: [], armar: ["posiciones"], aprender: [], posicion: ["posiciones"], partida: [], mes: [] };
function volverDesdeElIcono() {
  if (history.state || location.hash) return;
  const mm = q => window.matchMedia && window.matchMedia(q).matches;
  if (!(window.__comoApp || mm("(display-mode: standalone)") || navigator.standalone === true)) return;
  let u = null;
  try { u = JSON.parse(localStorage.getItem("ultimaPantalla") || "null"); } catch (e) { u = null; }
  const st = u && u.st;
  if (!st || !VUELVE_DEL_ICONO[st.vista] || !(Date.now() - u.t < 12 * 3600e3)) return;
  /* la partida va con su link (el que `abreLaGuardada` compara) */
  let con = location.pathname + location.search;
  if (st.vista === "posicion") {
    let d = null;
    try { d = posDeDatos(JSON.parse(localStorage.getItem(CLAVE_SIGUE) || "null")); } catch (e) { d = null; }
    if (!d) return;
    con = d.pos.url || con;
  }
  try {
    let de = "inicio";
    for (const v of VUELVE_DEL_ICONO[st.vista]) { history.pushState({ vista: v, de }, "", location.pathname + location.search); de = v; }
    history.pushState({ ...st, de }, "", con);
  } catch (e) { /* nada */ }
}
volverDesdeElIcono();
/* al abrir la app con un link */
mirarElLink(true);
