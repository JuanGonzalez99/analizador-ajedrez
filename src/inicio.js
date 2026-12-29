/* Rival y Siempre la mejor SE GUARDAN desde la v0.114, como el resto de las
   preferencias: hasta ahí volvían a apagarse en cada carga. */
let VER_AMBOS = false;
try { VER_AMBOS = localStorage.getItem("verRival") === "si"; } catch (e) { /* incógnito */ }
$("verRival").value = VER_AMBOS ? "si" : "no";
$("verRival").onchange = seguro("rival", () => {
  VER_AMBOS = $("verRival").value === "si";
  try { localStorage.setItem("verRival", VER_AMBOS ? "si" : "no"); } catch (e) { /* incógnito */ }
  if (R) pintarRevision();
});
/* la última partida que se analiza sola (v1.44; abajo de todo, `intentarSola`) */
let SOLA = null, SOLA_PEDIDA = false, PROG_SOLA = 0;
const ANALIZANDO_SOLA = "analizando\u2026";
/* corre sola y nadie la pidió: no se ve más que en su fila */
const callada = () => SOLA && !SOLA_PEDIDA;
const SOLAS_PARADAS = new Set();
let MES = null;
let MESES = [];        /* urls de todos los archivos mensuales del usuario */
let TODO = null;       /* filas flacas de todo lo analizado, o null */
let FUENTE = "mes";    /* de dónde salen las tablas: "mes" o "todo" */

/* cuántos motores ofrecer: el techo real es la memoria del teléfono, así que
   se puede subir o bajar a mano y medir con el registro.
   EN LA COMPU, HASTA 8 (v1.17.1, medido con "Cuántos motores rinden" en la
   de Juan, 10 núcleos, partida-reloj a profundidad 16): 4 motores 5,9 s, 6
   4,3 s y 8 3,7 s, con las cifras idénticas en todas las filas. Se dejan
   dos núcleos libres y nunca se sugiere menos que antes.
   EN EL CELU, 4 (v1.17.2, medido igual en el de Juan, 8 núcleos, una
   partida suya de 49 posiciones): 1 motor 63,4 s, 2 32,7, 3 26,6, 4 22,0,
   6 22,4 y 8 22,1. Pasados 4 no gana nada: cada posición tarda más (mediana
   1,6 s con 4, 2,6 con 6, 3,2 con 8), señal de que los núcleos rápidos ya
   están ocupados y los que quedan son lentos, y solo suma memoria, batería
   y calor. Se reconoce por la pantalla con dedo, como el sonido. */
(function () {
  const nucleos = navigator.hardwareConcurrency || 2;
  const antes = Math.max(1, Math.min(4, nucleos - 1));
  const conDedo = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  const sug = conDedo ? antes : Math.max(antes, Math.min(8, nucleos - 2));
  $("motores").innerHTML = [1, 2, 3, 4, 6, 8]
    .map(n => `<option value="${n}" ${n === sug ? "selected" : ""}>${n}</option>`).join("");
  window.LOG.add("·", `núcleos ${nucleos}, motores sugeridos ${sug}`);
})();

async function refrescarCache() {
  if (cache.roto) return;
  const n = await cache.contar();
  $("cacheBorrar").disabled = false;
  $("cacheBorrar").textContent = `Borrar caché (${n})`;
  return n;
}
refrescarCache().then(n => { if (n !== undefined) window.LOG.add("·", `caché con ${n} partidas`); });
$("cacheBorrar").onclick = seguro("borrar caché", async () => {
  await cache.borrarTodo();
  await refrescarCache();
  window.LOG.add("·", "caché borrada");
});

/* LA NUBE (v1.18). GitHub Actions analiza las partidas con el mismo motor
   (`nube/analizar.mjs`) y deja el resultado cifrado en la rama `datos`. Con
   la frase cargada, la app lo baja al abrirse y al volver a ella (a lo sumo
   cada 10 minutos), lo descifra y guarda en la caché lo que no tenía, como
   si lo hubiera analizado ella: la clave y las evaluaciones son las mismas
   (comprobado con `nube/comparar.mjs`). Lo que ya estaba no se toca. Sin
   frase no pide nada. */
const URL_NUBE = "https://raw.githubusercontent.com/JuanGonzalez99/analizador-ajedrez/datos/";
let NUBE_PEDIDA = 0;
async function traerDeLaNube(aMano) {
  let frase = null;
  try { frase = localStorage.getItem("fraseNube"); } catch (e) { /* incógnito */ }
  if (!frase || cache.roto) return;
  NUBE_PEDIDA = Date.now();
  const decir = (t, tipo) => { window.LOG.add(tipo || "·", "nube: " + t); if (aMano) estado(t.charAt(0).toUpperCase() + t.slice(1) + "."); };
  let r;
  try { r = await fetch(URL_NUBE + await nombreNube(frase) + "?t=" + Math.floor(Date.now() / 60000)); }
  catch (e) { decir("no se pudo bajar"); return; }
  if (r.status === 404) { decir("todavía no hay nada analizado"); return; }
  if (!r.ok) { decir("contestó " + r.status); return; }
  let datos;
  try { datos = await descifrarNube(new Uint8Array(await r.arrayBuffer()), await claveNube(frase)); }
  catch (e) { decir("la frase no coincide con la del repo", "!"); return; }
  const ya = new Set(await cache.claves());
  const nuevas = Object.entries(datos.partidas || {}).filter(([k]) => !ya.has(k));
  for (const [k, e] of nuevas) await cache.poner(k, e);
  decir(`${nuevas.length} partidas nuevas de ${Object.keys(datos.partidas || {}).length}`);
  if (nuevas.length) {
    refrescarCache();
    if (PARTIDAS.length && !OCUPADO) marcarAnalizadas(CARGA);
  }
}
$("fraseNube").value = (() => { try { return localStorage.getItem("fraseNube") || ""; } catch (e) { return ""; } })();
$("traerNube").onclick = seguro("nube", () => {
  try { localStorage.setItem("fraseNube", $("fraseNube").value.trim()); } catch (e) { /* incógnito */ }
  return traerDeLaNube(true);
});
setTimeout(() => traerDeLaNube(false), 1500);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && Date.now() - NUBE_PEDIDA > 600000) traerDeLaNube(false);
});

/* el enlace abre y cierra lo mismo, y lo dice (v0.126, revisor) */
function verPgn(abierto) {
  ver("zonaPegar", abierto);
  $("verPegar").textContent = abierto ? "cerrar el PGN" : "o pegar un PGN";
  $("verPegar").setAttribute("aria-expanded", abierto ? "true" : "false");
}
$("verPegar").onclick = () => verPgn($("zonaPegar").classList.contains("oculto"));

$("buscar").onclick = seguro("buscar", async () => {
  const u = $("usuario").value.trim();
  if (!u) return;
  USUARIO = u.toLowerCase();
  $("buscar").disabled = true;
  cargarLibro();   /* sin esperarlo: baja mientras llegan las partidas */
  ["zonaAnalizar", "zonaRevision", "zonaResumen", "zonaPartidas", "zonaMes"].forEach(z => ver(z, false));
  try {
    const r = await fetch(`https://api.chess.com/pub/player/${u}/games/archives`);
    if (!r.ok) throw new Error("no encontré ese usuario");
    const meses = (await r.json()).archives || [];
    if (!meses.length) throw new Error("ese usuario no tiene partidas públicas");
    MESES = meses;
    TODO = null;
    $("meses").innerHTML = meses.slice().reverse()
      .map(m => `<option value="${m}">${nombreMes(m)}</option>`).join("");
    ver("zonaMeses", true);
    try { localStorage.setItem("usuario", u); } catch (e) { /* incógnito */ }
    $("yaUsuarioNombre").textContent = u;
    entrada(false);
    await cargarMes(meses[meses.length - 1]);
  } catch (e) {
    /* con la lista de antes a la vista, el error no tira la entrada entera:
       queda el campo abierto para corregir */
    if (document.body.classList.contains("cambiando") && PARTIDAS.length)
      ["zonaMeses", "zonaPartidas", "zonaAnalizar"].forEach(z => ver(z, true));
    else { ver("zonaMeses", false); entrada(true); }
    window.mostrarError("buscar", e); estado(e.message);
  }
  $("buscar").disabled = false;
});

/* LA ENTRADA SE PLIEGA (v0.120): después de la primera búsqueda el título, el
   texto de Stockfish y el campo se van, y arriba queda "santico26 · cambiar".
   "cambiar" la despliega en el lugar. El usuario se guarda: al volver a abrir
   la app arranca plegada y con el mes cargado; sin usuario guardado, abierta
   como siempre. */
function entrada(abierta) {
  document.body.classList.toggle("entradaCerrada", !abierta);
  cambiando(false);
  ver("yaUsuario", !abierta);
}
/* "cambiar" despliega solo el campo, no el título de la primera vez (revisor,
   v0.120: el h1 reaparecía en el medio del uso y empujaba todo 98 px), y
   debajo del renglón, que se queda (v0.138). El mismo enlace pasa a decir
   "cancelar" y vuelve a plegar: el campo recupera el usuario guardado, para
   que un nombre a medio escribir no aparezca la próxima vez. */
function cambiando(si) {
  const antes = document.body.classList.contains("cambiando");
  document.body.classList.toggle("cambiando", si);
  $("cambiarUsuario").textContent = si ? "cancelar" : "cambiar";
  $("cambiarUsuario").setAttribute("aria-expanded", si ? "true" : "false");
  if (antes && !si) {
    let u = null; try { u = localStorage.getItem("usuario"); } catch (e) { /* incógnito */ }
    if (u) $("usuario").value = u;
  }
}
$("cambiarUsuario").onclick = () => {
  const abrir = !document.body.classList.contains("cambiando");
  cambiando(abrir);
  verPgn(false);
  if (abrir) { $("usuario").focus(); $("usuario").select(); }
};
/* en la compu, Escape en el campo es "cancelar" */
$("usuario").addEventListener("keydown", e => {
  if (e.key === "Escape" && document.body.classList.contains("cambiando")) { e.preventDefault(); $("cambiarUsuario").click(); }
});

$("meses").onchange = seguro("mes", async () => { await soltarLaSola(true); return cargarMes($("meses").value); });

/* El interruptor cambia de dónde salen las tablas. La primera vez que se pide
   "todo lo analizado" hay que barrer la caché; después queda en memoria y
   volver a moverlo es instantáneo. Cambiar de modo tampoco lo rehace, porque
   cada fila se guardó con sus dos etiquetas. */
/* El barrido se hizo con una profundidad y una configuración concretas, que son
   parte de la clave de la caché. Si cambian, lo juntado ya no corresponde. */
["prof", "optMpv", "optLimpiar", "optBarrido", "optBloques"].forEach(id => {
  const el = $(id);
  const antes = el.onchange;
  el.onchange = e => {
    if (TODO) { TODO = null; window.LOG.add("·", "barrido descartado: cambió la configuración"); }
    if (FUENTE === "todo") { FUENTE = "mes"; pintarFuente(); }
    if (antes) antes.call(el, e);
  };
});

/* Arma "todo lo analizado" barriendo la caché. Vive acá afuera porque lo
   necesitan DOS caminos: elegir la fuente, y mover el dial de mate —que
   invalida lo juntado sin que el usuario haya pedido cambiar de lugar—.
   No toca el motor (§"el barrido no toca el motor"): son milisegundos.
   Devuelve false si no se pudo, y el que llama decide qué hacer con eso. */
async function juntarTodo() {
  if (!MESES.length) { estado("Primero buscá un usuario."); return false; }
  /* SI YA HABÍA ALGO CORRIENDO NO SE TOCA `ocupado` (v0.177.1, revisor): elegir
     "Todo" o mover el dial de mate a mitad del análisis del mes escondía
     "Detener", prendía los botones y hacía parpadear la barra. El barrido son
     milisegundos y no toca el motor, así que convive con el análisis. */
  const ajeno = OCUPADO;
  if (!ajeno) ocupado(true);
  const t0 = performance.now();
  let bien = true;
  try {
    const prof = MES ? MES.prof : +$("prof").value;
    TODO = await barrerCache(prof, opcionesDePantalla(),
      (m, n) => { estado(`Juntando lo analizado… mes ${m + 1} de ${n}`); progreso(m / n); });
    window.LOG.add("·", `barrido: ${TODO.partidas} partidas de ${TODO.meses} mes(es) ` +
      `en ${Math.round(performance.now() - t0)} ms` +
      (TODO.otraProf ? ` · ${TODO.otraProf} a otra profundidad` : ""));
  } catch (e) {
    window.LOG.add("!", "barrido: " + (e.message || e));
    estado("No se pudo juntar lo analizado.");
    bien = false;
  }
  /* SIN `progreso(0)` ACÁ (v0.108.1): `ocupado(false)` ya la esconde y la
     vacía, y el `progreso(0)` de después la volvía a mostrar, vacía, como una
     franja gris suelta bajo "Listo" —el mismo error que se arregló en la v26,
     vuelto por este camino—. Lo vio Juan al terminar de juntar "todo". */
  if (!ajeno) { ocupado(false); estado(""); }
  return bien;
}

/* EL NOMBRE DEL MES SALE DE LA URL del archivo de chess.com, que termina en
   ".../games/2026/10". Con mayúscula y sin "de", como en el selector. */
const NOMBRES_MES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio",
  "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
function nombreMes(url) {
  const m = /(\d{4})\/(\d{2})\/?$/.exec(url || "");
  return m ? `${NOMBRES_MES[+m[2] - 1]} ${m[1]}` : (url || "").slice(-7);
}

/* EL SELECTOR DEL MES DE LAS ESTADÍSTICAS (v0.108) y el de la entrada, #meses,
   son EL MISMO ESTADO: el valor sale siempre del de la entrada y elegir acá lo
   escribe allá. Se rearma entero cada vez porque es barato y así no hay dos
   listas que se desincronicen. "Todo lo analizado" va PRIMERO: con un usuario
   de varios años, al fondo de la lista nativa de Android se pierde. */
function pintarFuente() {
  const sel = $("fuente");
  sel.innerHTML = '<option value="todo">Todo lo analizado</option>' +
    (MESES.length ? '<optgroup label="Un mes"></optgroup>' : "");
  const grupo = sel.querySelector("optgroup");
  MESES.slice().reverse().forEach(u => {
    const o = document.createElement("option");
    o.value = u; o.textContent = nombreMes(u);
    grupo.appendChild(o);
  });
  /* Otro mes mientras se analiza lanzaría un segundo análisis encima del
     primero (v0.177.1): los meses quedan apagados; "Todo" sigue. */
  if (grupo) grupo.disabled = OCUPADO;
  sel.value = FUENTE === "todo" ? "todo" : $("meses").value;
}

$("fuente").onchange = seguro("fuente", async () => {
  const v = $("fuente").value;
  window.LOG.add("·", "fuente " + (v === "todo" ? "todo" : nombreMes(v)));
  /* OTRO MES desde acá es "mostrame las estadísticas de ese mes", o sea lo
     mismo que elegirlo arriba y tocar "Analizar el mes": lo que ya está en la
     caché sale al instante y lo que no, se analiza con la barra de siempre. */
  /* Y el mes que ya está cargado pero sin analizar (se miraba "todo" sin haber
     analizado nada) va por el mismo camino, sin volver a bajarlo. */
  if (v !== "todo" && OCUPADO) { pintarFuente(); return; }
  if (v !== "todo" && (v !== $("meses").value || !MES)) {
    FUENTE = "mes";
    $("capMes").textContent = `Cargando ${nombreMes(v).toLowerCase()}…`;
    if (v !== $("meses").value) { $("meses").value = v; await cargarMes(v); }
    if (PARTIDAS.length) await correrMes(true);
    pintarFuente();
    return;
  }
  FUENTE = v === "todo" ? "todo" : "mes";
  if (FUENTE === "todo" && !TODO && !await juntarTodo()) {
    FUENTE = "mes"; pintarFuente();
  }
  /* Se puede mirar lo acumulado sin haber analizado el mes que está cargado:
     es justamente para lo que sirve. */
  if (MES || (FUENTE === "todo" && TODO)) {
    pintarMes(MES ? MES.prof : TODO.prof);
    HAY.mes = true; irAPantalla("mes");
  }
});

let CARGA = 0;
async function cargarMes(url, bajado = null) {
  const yo = ++CARGA;
  TARJETA_ESPERA = false;
  PREC.clear(); ESCANEADO = false;
  pintarPasoMes();
  /* el botón del mes se va mientras carga (v0.178.3, lo encontró el mono):
     quedaba el del mes anterior, "faltan 12" sobre una lista que decía
     "Cargando…", y tocarlo analizaba las partidas del mes que ya no se ve */
  pintarBotonMes();
  /* lo que ya se bajó al volver a la app (`alVolver`) no repinta
     "Cargando…": la lista de antes queda hasta que llega la nueva */
  if (!bajado) $("partidas").innerHTML = "<div>Cargando…</div>";
  $("partidasMarcador").textContent = ""; ver("partidasMarcador", false);
  ver("zonaPartidas", true);
  HAY.mes = false; mostrarVista();
  MES = null;
  const j = bajado || await (await fetch(url)).json();
  if (yo !== CARGA) return;
  PARTIDAS = (j.games || []).reverse();
  window.LOG.add("·", `mes ${url.slice(-7)}: ${PARTIDAS.length} partidas`);
  ELEGIDA = null; ELEGIDA_ID = null; ELEGIDA_META = null;
  ver("zonaAnalizar", true);
  ocupado(false);
  estado("");
  if (!PARTIDAS.length) { $("partidas").innerHTML = "<div>Ese mes no tiene partidas.</div>"; return; }
  /* Ganadas, empatadas y perdidas del mes SIN analizar nada: el resultado ya
     viene en el JSON de chess.com. Dice cuántas son en total porque cuenta
     TODAS —analizadas o no— y el marcador de la vista Mes cuenta menos (§5.1).
     Un solo renglón chico desde la v0.120 (antes eran dos). */
  $("partidasMarcador").textContent = textoRecuento(PARTIDAS.length, contarResultados(
    PARTIDAS.map(g => { const l = ladoEnJuego(g, USUARIO);
      return l || !USUARIO ? resultadoDeLado(l, g, null) : "ajena"; })));
  ver("partidasMarcador", true);
  /* LA LISTA SALE UNA SOLA VEZ, ya con lo analizado (v0.175). Antes se pintaba
     pelada y, al terminar de mirar la caché, aparecían arriba el botón y la
     tarjeta y la empujaban, sin aviso. Mirar la caché ahora es corto
     (`precisionesRapidas`), así que el "Cargando…" dura un instante más. */
  await marcarAnalizadas(yo);
}

/* "40 partidas · 18 ganadas · 0 tablas · 22 perdidas": las palabras son las
   del marcador del Mes, que es la misma función. */
function textoRecuento(n, m) {
  const resto = textoMarcador(m);
  return cuantas(n, "partida", "partidas") + (resto ? " \u00b7 " + resto : "");
}

/* lo que se lee en lugar del número cuando nunca saliste del libro */
const SOLO_LIBRO = "solo libro";

/* tu precisión en una partida analizada: null si no jugaste vos, SOLO_LIBRO si
   no saliste del libro, si no el número */
function precisionDe(r) {
  const mias = filasDelUsuario(r);
  if (!mias.length) return null;
  const p = precisionMedia(mias);
  return p == null ? SOLO_LIBRO : p;
}

/* QUÉ ESTÁ ANALIZADO, mirando la caché y sin motor: cada partida que está con
   la configuración de ahora se rehace de sus evaluaciones guardadas, que es
   lo mismo que hace abrirla (solo la precisión, `precisionesRapidas`). La clave se lee directo y no con `cache.leer`
   para no ensuciar la cuenta de aciertos del registro. */
async function marcarAnalizadas(yo) {
  const prof = +$("prof").value, vte = variante(opcionesDePantalla());
  let libro = null;
  for (const g of PARTIDAS) {
    if (yo !== CARGA) return;
    const id = idPartida(g);
    let v = null;
    try { v = await cache._tx("readonly", st => st.get(cache.clave(id, prof, vte))); } catch (e) { /* sin caché */ }
    if (!v || !v.evs) continue;
    try {
      const prep = prepararPartida(g.pgn, g.rules);
      if (v.evs.length !== prep.fens.length) continue;
      libro = libro || await cargarLibro();
      PREC.set(id, precisionDe({ cab: prep.cab, filas: precisionesRapidas(prep.fens, v.evs, libro) }));
    } catch (e) { /* una partida que no se lee queda "sin analizar" */ }
  }
  if (yo !== CARGA) return;
  ESCANEADO = true;
  pintarFilas(); pintarBotonMes(); mostrarVista();
}

/* lo que se acaba de analizar entra a la lista y al botón sin volver a mirar
   la caché */
function anotarAnalizada(g, r) {
  if (!g || !PARTIDAS.includes(g)) return;
  PREC.set(idPartida(g), precisionDe(r));
  pintarFilas(); pintarBotonMes();
}

function pintarBotonMes() {
  const faltan = PARTIDAS.filter(g => !PREC.has(idPartida(g)) && !varianteRara(g.pgn, g.rules)).length;
  $("analizarMes").textContent = `Analizar el mes \u00b7 faltan ${faltan}`;
  /* con la última partida analizándose sola el botón se queda: tocarlo le
     saca el motor (v1.44, revisor de UX: que nada salte bajo el dedo) */
  ver("analizarMes", ESCANEADO && faltan > 0 && (!OCUPADO || !!callada()));
}

const MESES_CORTOS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
/* "4 oct", y no lo que diga el teléfono: `toLocaleDateString` daba 9/4/2025 */
const fechaCorta = t => { const d = new Date((t || 0) * 1000); return `${d.getDate()} ${MESES_CORTOS[d.getMonth()]}`; };
const PALABRA_FIN = { gane: "Ganada", perdi: "Perdida", empate: "Tablas" };

/* La fila, escrita una vez: la usan la lista del inicio y la del Mes
   (v0.128), que antes tenía su formato propio con la fecha de EE.UU. `cab`
   es el respaldo cuando no hay JSON del mes (un PGN pegado).
   LA PRECISIÓN DICE QUÉ ES (v0.129, lavado pedido por Juan): "Ganada 89" no
   se entendía. Se dibujaron seis (89, 89%, pastilla, "prec. 89", diana,
   columna con encabezado) y el revisor eligió la palabra: el % se lee como
   probabilidad de ganar, la diana es un glifo que hay que descifrar y el
   encabezado se va con el scroll. Solo el número lleva "prec."; "sin
   analizar", "analizada" y "asistida" ya dicen qué son, y el "—" del Mes se
   fue (otro glifo mudo). La precisión llega sin redondear: se redondea acá,
   una vez para las dos listas. */
function filaDePartida(g, i, prec, sel, cab, rara = false) {
  const lado = ladoEnJuego(g, USUARIO);
  const b = g.white.username, n = g.black.username;
  const rival = lado === "w" ? n : lado === "b" ? b : `${b} vs ${n}`;
  const fin = lado ? (PALABRA_FIN[resultadoDeLado(lado, g.white.result ? g : null, cab)] || "")
    : g.white.result === "win" ? "1-0" : g.black.result === "win" ? "0-1" : "Tablas";
  /* [PC] LO QUE SOLO VE LA TABLA DE LA COMPU (v1.15): tu color (un punto,
     en su columna "Tu color", v1.15.1), el elo del rival, la cadencia y la
     apertura. En el celu van escondidos y la fila se ve igual que desde la
     v0.120. "sin analizar" se lee en la tabla como la raya de las tablas
     del Mes (`data-n`). */
  const elo = lado === "w" ? g.black.rating : lado === "b" ? g.white.rating : "";
  const cad = leerCadencia({ TimeControl: g.time_control || (cab && cab.TimeControl) ||
    ((g.pgn || "").match(/\[TimeControl "([^"]*)"\]/) || [])[1] || "" });
  const ap = APERT.get(idPartida(g)) || "";
  const num = typeof prec === "number";
  if (num) prec = Math.round(prec);
  return `<div data-i="${i}" tabindex="0" role="button"${sel ? ' class="sel"' : ""}>` +
    `<i class="lado ${lado || "ajena"}" title="${lado ? `jugaste con ${lado === "w" ? "blancas" : "negras"}` : "tu usuario no figura en esta partida"}"></i>` +
    `<span class="rival">${sinHtml(rival || "?")}${elo ? `<span class="elo">${elo}</span>` : ""}</span><span class="res">${fin}</span>` +
    /* data-n: lo que dice la celda en la tabla de la compu (el número solo,
       o la raya de "sin analizar"); el texto del celu no se parte, porque
       partirlo en dos piezas le corre el interletrado un píxel */
    `<span class="prec${prec === ANALIZANDO_SOLA ? " corre" : ""}"${num ? ` data-n="${prec}"` : prec === "sin analizar" ? ' data-n="\u2014"' : ""}` +
    `${num ? ' title="tu precisión"' : rara ? ' title="no se analiza todavía"'
      : prec === "sin analizar" ? ' title="sin analizar · se analiza al abrirla"' : ""}>` +
    `${num ? "prec.\u00a0" + prec : prec}` +
    /* la que se analiza sola (v1.44): la barra de siempre, al pie de la
       fila en el celu y al pie de su celda en la compu */
    `${prec === ANALIZANDO_SOLA ? `<span class="barra filaSola"><i style="width:${Math.round(PROG_SOLA * 100)}%"></i></span>` : ""}</span>` +
    `<span class="fecha">${g.end_time ? fechaCorta(g.end_time) : ""}</span>` +
    `<span class="cad">${cad ? cad.nombre : ""}</span><span class="ap" title="${sinHtml(ap)}">${sinHtml(ap)}</span></div>`;
}
/* [PC] el encabezado de la tabla: en el celu no se ve */
const cabTabla = (conMas = true) => `<div class="cabTabla" aria-hidden="true"><span class="lado">Tu color</span>` +
  `<span class="rival">Rival</span><span class="res">Resultado</span><span class="prec">Precisión</span>` +
  `<span class="fecha">Fecha</span>` + (conMas ? `<span class="cad">Cadencia</span><span class="ap">Apertura</span>` : "") + "</div>";

/* LA FILA (v0.120): rival · cómo terminó · tu precisión o "sin analizar" ·
   fecha. Sin color en el resultado: el color de la app es de las jugadas. La
   marca de la izquierda es la última partida que viste. */
function pintarFilas() {
  if (!PARTIDAS.length) return;
  const vista = HAY.partida && R && R.meta ? idPartida(R.meta) : null;
  $("partidas").innerHTML = PARTIDAS.map((g, i) => {
    const id = idPartida(g);
    const p = PREC.get(id);
    const rara = varianteRara(g.pgn, g.rules);
    const prec = rara || (!ESCANEADO && !PREC.has(id) ? ""
      : SOLA === id && !PREC.has(id) ? ANALIZANDO_SOLA
      : !PREC.has(id) ? "sin analizar" : p == null ? "analizada" : p);
    return filaDePartida(g, i, prec, id === vista, null, !!rara);
  }).join("");
  $("partidas").insertAdjacentHTML("afterbegin", cabTabla());
  buscarAperturas();
  $("partidas").querySelectorAll("div[data-i]").forEach(d => {
    d.onclick = seguro("abrir la partida", () => abrirPartida(PARTIDAS[+d.dataset.i]));
  });
}

/* [PC] LA APERTURA DE LA TABLA (v1.15). Sale del libro recorriendo las
   jugadas, sin motor, así que vale también para las sin analizar. Solo en la
   compu, que es donde se ve la columna, y de a una partida por vuelta para no
   trabar nada mientras se dibuja: el nombre llega a su celda, que es la
   última y la elástica, y no corre nada. */
let APERT_CORRE = false;
async function buscarAperturas() {
  if (APERT_CORRE || !AJ_COMPU()) return;
  APERT_CORRE = true;
  try {
    const libro = await cargarLibro();
    for (;;) {
      const i = PARTIDAS.findIndex(g => !APERT.has(idPartida(g)));
      if (i < 0) break;
      const g = PARTIDAS[i], id = idPartida(g);
      let nombre = "";
      try {
        const { fens } = prepararPartida(g.pgn, g.rules);
        for (let k = 1; k < fens.length; k++) {
          const c = claveLibro(fens[k]);
          /* como `derivarFilas`, sin cortar al salir: una transposición vuelve */
          if (libro.pos.has(c) && libro.nombres[c]) nombre = libro.nombres[c];
        }
      } catch (e) { /* una variante o un PGN que no se lee: sin apertura */ }
      APERT.set(id, aperturaEs(nombre).largo);
      document.querySelectorAll(`#partidas div[data-i="${i}"] .ap`).forEach(c => { c.textContent = c.title = APERT.get(id); });
      await new Promise(ok => setTimeout(ok, 0));
    }
  } finally { APERT_CORRE = false; }
}
if (typeof window !== "undefined") window.matchMedia("(min-width: 1000px)").addEventListener("change", () => buscarAperturas());

/* [PC] EL MES SE PASA CON FLECHAS (v1.15, revisor): "‹ Octubre 2026 ›", y el
   título abre la lista. Las opciones van de la más nueva a la más vieja. */
function pasarMes(dir) {
  const s = $("meses"), j = s.selectedIndex - dir;
  if (s.disabled || j < 0 || j >= s.options.length) return;
  s.selectedIndex = j;
  s.dispatchEvent(new Event("change"));
}
function pintarPasoMes() {
  const s = $("meses");
  $("mesAnt").disabled = s.disabled || s.selectedIndex >= s.options.length - 1;
  $("mesSig").disabled = s.disabled || s.selectedIndex <= 0;
}
$("mesAnt").onclick = () => pasarMes(-1);
$("mesSig").onclick = () => pasarMes(1);

/* TOCAR LA FILA ENTRA (v0.120), como en chess.com: si es la que acabás de
   ver, la abre; si no, la analiza (la caché la devuelve al toque si ya
   estaba). Mientras se analiza el mes no hace nada: el motor está ocupado, y
   el estado lo dice un momento ("esperá que termine…", corrección del
   revisor: muda era peor). */
async function abrirPartida(g) {
  if (!g) return;
  /* la que se analiza sola (v1.44): tocarla la abre a medias, como si se la
     hubiera pedido; tocar otra la para y abre la otra */
  if (SOLA && SOLA === idPartida(g)) { SOLA_PEDIDA = true; ver("detener", true); }
  else await soltarLaSola(true);
  if (HAY.partida && R && R.meta && idPartida(R.meta) === idPartida(g)) { irAPantalla("partida"); return; }
  if (TRABAJANDO) {
    avisarOcupado();
    return;
  }
  /* una variante (960, 3-Check…) se dice y no se analiza: `rules` del JSON
     la nombra aunque el PGN no traiga `Variant` */
  const rara = varianteRara(g.pgn, g.rules);
  if (rara) { avisar(avisoVariante(rara).message); return; }
  ELEGIDA = g.pgn; ELEGIDA_ID = idPartida(g); ELEGIDA_META = g; ELEGIDA_YO = null;
  await analizarElegida();
}

/* ABRIR LO QUE LLEGÓ DEL COMPARTIR (v1.39; `partidaCompartida` lee el
   texto). La partida se busca primero en el mes cargado del usuario
   guardado, después en su mes anterior (una partida del 31 compartida el 1)
   y, si no es suya, en los dos últimos meses de los dos nombres del texto. Se
   abre por `abrirPartida`, como si se la hubiera tocado en la lista: la
   caché, el aviso si el motor está ocupado y la variante rara pasan por el
   mismo lugar. Lo que no se reconoce queda en el inicio, con el renglón del
   estado diciendo qué llegó. La dirección se limpia antes de buscar: volver
   a cargar la página no la busca de nuevo. */
async function buscarCompartida(c) {
  const es = g => numeroDePartida(g && g.url) === c.id;
  const cargado = $("meses").value;
  const enLista = PARTIDAS.find(es);
  if (enLista) return enLista;
  const nombres = [...new Set([USUARIO, ...c.nombres].filter(Boolean).map(n => n.toLowerCase()))];
  for (const n of nombres) {
    try {
      const r = await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(n)}/games/archives`);
      if (!r.ok) continue;
      for (const m of ((await r.json()).archives || []).slice(-2).reverse()) {
        if (n === USUARIO && m === cargado) continue;
        const rm = await fetch(m);
        if (!rm.ok) continue;
        const g = ((await rm.json()).games || []).find(es);
        if (g) return g;
      }
    } catch (e) { window.LOG.add("!", `compartida, meses de ${n}: ${e.message || e}`); }
  }
  return null;
}
async function abrirCompartido(c) {
  try { history.replaceState(history.state, "", location.pathname + location.hash); } catch (e) { /* nada */ }
  window.LOG.add("·", `compartido: ${c.id || "sin número"}${c.nombres.length ? " · " + c.nombres.join(" vs ") : ""}`);
  if (!c.id) { estado(`Llegó «${c.texto}», que no es una partida de chess.com.`); return; }
  estado("Busco la partida que compartiste…");
  const g = await buscarCompartida(c);
  if (!g) {
    const otros = c.nombres.filter(n => n.toLowerCase() !== USUARIO);
    const de = USUARIO ? " entre las tuyas" + (otros.length ? ` ni las de ${otros.join(" y ")}` : "")
      : otros.length ? ` entre las de ${otros.join(" y ")}` : "";
    estado(`No encontré la partida que compartiste${de}: si terminó recién, probá de nuevo en un minuto.`);
    return;
  }
  estado("");
  await abrirPartida(g);
}

$("usarPgn").onclick = seguro("pgn", () => {
  const t = $("pgn").value.trim();
  if (!t) return;
  /* con el motor ocupado, lo mismo que una fila (v1.26): sin esto
     arrancaba un segundo análisis encima del que corría, los dos con los
     mismos motores */
  if (TRABAJANDO) {
    avisarOcupado();
    return;
  }
  /* un PGN pegado no trae el JSON del mes, así que no hay motivo que mostrar */
  if (SOLA) return soltarLaSola(true).then(() => $("usarPgn").onclick());
  ELEGIDA = t; ELEGIDA_ID = idPartida({ pgn: t }); ELEGIDA_META = null; ELEGIDA_YO = null;
  return analizarElegida();
});

/* "Seguir con N más" del Mes (v1.26): lo muestra `ocupado`, y no mientras
   corre otra cosa. Quedaba a la vista al lado de Parar cuando, con el Mes
   parado, se analizaba una partida (lo encontró el mono con el motor
   lento: "ofrece empezar y Parar a la vez"; ya estaba). */
let HAY_SEGUIR = false;

function ocupado(si) {
  /* al soltar el trabajo se esconde la barra: es el único lugar por donde pasan
     todos los finales, el bueno y los de error */
  if (!si) esconderBarra();
  $("banco").disabled = si || !ELEGIDA;
  $("barrido").disabled = si || !ELEGIDA;
  $("buscar").disabled = si;
  /* Probar una jugada usa el MISMO grupo de motores que el análisis, y
     `pool.asegurar` puede cambiarle el MultiPV o el Hash a motores que están
     trabajando. Desde la v0.74 la variante se abre TOCANDO EL TABLERO y no con
     un botón, así que lo que se apaga es el toque, no un `disabled`. */
  TRABAJANDO = si;
  OCUPADO = si;
  ver("detener", si && !callada());
  const meses = $("fuente").querySelector("optgroup");
  if (meses) meses.disabled = si;
  /* Y EL DE LA ENTRADA, que es el mismo estado (v1.14.1, lo encontró el
     mono): la v0.177.1 apagó los meses del selector de las estadísticas y
     se olvidó de este. Cambiar de mes acá con el Mes corriendo pasaba por
     `cargarMes`, que deja `MES` en null, y el Mes se rompía ("No se pudo:
     Cannot read properties of null"). */
  $("meses").disabled = si && !SOLA;
  pintarPasoMes();
  pintarBotonMes();
  ver("seguirMes", HAY_SEGUIR && !si);
  /* un aviso que contestaba un toque ("esperá que termine…, o tocá
     Parar") deja de valer cuando cambia lo que nombra (revisor de UX,
     v1.26: quedaba 2,4 s nombrando un Parar que ya no estaba) */
  borrarAviso();
  mostrarVista();
  /* "Tres mejores" prendido espera a que el motor se suelte (v1.26,
     revisor de ajedrez): `pintarRevision` corre antes de esto, con el
     motor todavía ocupado, y las tres filas fantasma quedaban hasta pasar
     de jugada. Al soltarlo se pintan de nuevo, y eso las pide. */
  if (!si && ALT_MODO && R) pintarAlternativas();
  /* y la jugada probada que Parar dejó sin evaluar */
  if (!si && PRUEBA) atenderCola();
  if (si) CANCELAR = false;
  /* la que se analiza sola no prende el sonido mudo: corre solo con la app
     a la vista, y el sonido puede pausar la música de otra app (v1.44) */
  if (si) { pedirPantalla(); if (!SOLA) prenderSonido(); } else { soltarPantalla(); apagarSonido(); }
}

/* UN SONIDO QUE NO SE OYE, PARA QUE ANDROID NO CONGELE EL ANÁLISIS (v1.13).
   La Wake Lock (abajo) no sirve para lo que hace Juan: él se va a otra app
   mientras analiza, y ahí Chrome congela la pestaña (Workers incluidos) y a
   los pocos minutos la cierra (medido en su celu, 30-nov). Lo único que una
   página puede hacer contra eso es reproducir audio: Chrome no congela una
   pestaña que suena, que es como andan las radios web en segundo plano. Es
   un tono de 15 Hz, por debajo de lo que se oye y de lo que un parlante de
   celu puede mover, en un archivo de 6 s en bucle (Chrome no muestra el
   control de reproducción por sonidos de menos de 5 s, y sin ese control
   Android cierra la pestaña igual). Se prende y apaga con el trabajo, igual
   que la Wake Lock. Solo en pantallas táctiles: en la compu una pestaña
   escondida sigue analizando y el ícono de parlante en la pestaña confundiría.
   Costo conocido: mientras suena, Android muestra "reproduciendo" y puede
   pausar la música de otra app. `mono` vigila que no quede sonando sin
   trabajo ("suena sin trabajo"). */
let SONIDO = null;
function tonoGrave() {
  const hz = 8000, seg = 6, n = hz * seg;
  const b = new DataView(new ArrayBuffer(44 + n * 2));
  const txt = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  txt(0, "RIFF"); b.setUint32(4, 36 + n * 2, true); txt(8, "WAVE");
  txt(12, "fmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, hz, true); b.setUint32(28, hz * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true);
  txt(36, "data"); b.setUint32(40, n * 2, true);
  /* 15 Hz × 6 s = 90 vueltas enteras: el bucle empalma sin chasquido */
  for (let i = 0; i < n; i++) b.setInt16(44 + i * 2, Math.round(1600 * Math.sin(2 * Math.PI * 15 * i / hz)), true);
  return URL.createObjectURL(new Blob([b], { type: "audio/wav" }));
}
function prenderSonido() {
  try {
    if (!matchMedia("(pointer: coarse)").matches) return;
    if (!SONIDO) { SONIDO = new Audio(tonoGrave()); SONIDO.loop = true; }
    if (!SONIDO.paused) return;
    if ("mediaSession" in navigator && window.MediaMetadata)
      navigator.mediaSession.metadata = new MediaMetadata({ title: "Analizando partidas", artist: "Analizador" });
    const s = SONIDO;
    s.play().then(() => {
      /* si el trabajo terminó mientras arrancaba, se apaga apenas suena */
      if (!TRABAJANDO) s.pause();
      else window.LOG.add("·", "sonido prendido (para que no se congele)");
    }).catch(e => {
      /* AbortError: se apagó antes de que arrancara, que está bien */
      if (!e || e.name !== "AbortError") window.LOG.add("·", "no se pudo prender el sonido: " + (e && e.message || e));
    });
  } catch (e) { window.LOG.add("·", "sin sonido: " + (e && e.message || e)); }
}
function apagarSonido() {
  if (SONIDO && !SONIDO.paused) { SONIDO.pause(); window.LOG.add("·", "sonido apagado"); }
}

/* QUE EL CELU NO CORTE EL ANÁLISIS (v1.12, Juan: "lo necesito ya"). Con la
   pantalla apagada o la app en segundo plano, Android congela los Workers: el
   Mes parecía lento y en realidad estaba parado. Mientras hay trabajo del
   motor se pide que la pantalla no se apague (Wake Lock), y se suelta al
   terminar o con Parar, que pasan los dos por `ocupado(false)`.
   - El navegador la suelta SOLO cuando la pestaña se esconde: al volver se
     pide de nuevo si el análisis sigue (`visibilitychange`).
   - Donde no hay API (Firefox viejo, http sin TLS) no pasa nada, ni un aviso.
   - Pedirla es asíncrono: si mientras tanto terminó el trabajo, se suelta
     apenas llega; y no se piden dos a la vez (PIDIENDO).
   `mono` vigila que no quede pedida sin trabajo ("pantalla prendida sin
   trabajo"). */
let PANTALLA = null, PIDIENDO = false;
async function pedirPantalla() {
  if (PANTALLA || PIDIENDO || !TRABAJANDO || !navigator.wakeLock || document.visibilityState !== "visible") return;
  PIDIENDO = true;
  let c = null;
  try { c = await navigator.wakeLock.request("screen"); }
  catch (e) { window.LOG.add("·", "no se pudo dejar la pantalla prendida: " + (e && e.message || e)); }
  PIDIENDO = false;
  if (!c) return;
  if (!TRABAJANDO) { c.release().catch(() => {}); return; }
  PANTALLA = c;
  c.addEventListener("release", () => { if (PANTALLA === c) PANTALLA = null; });
  window.LOG.add("·", "pantalla prendida mientras analiza");
}
function soltarPantalla() {
  const c = PANTALLA;
  PANTALLA = null;
  if (c) { c.release().catch(() => {}); window.LOG.add("·", "pantalla suelta"); }
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") pedirPantalla();
});
/* y cada motor suelta lo que pensaba (v1.26): si no, la terminaba igual y
   atrasaba lo que se pidiera enseguida */
$("detener").onclick = () => { if (SOLA) SOLAS_PARADAS.add(SOLA); CANCELAR = true; pool.cortar(); borrarAviso(); estado("Deteniendo\u2026"); };

async function analizarElegida({ sola = false, volver = null } = {}) {
  if (!ELEGIDA) return;
  ocupado(true);
  anotarConfig();
  /* el mes NO se borra: sus datos siguen siendo válidos y con dos vistas
     perderlo por analizar una partida sería perder una pestaña entera */
  HAY.partida = false; mostrarVista();
  /* la que corre sola y nadie pidió no pinta el renglón del estado ni su
     barra: su progreso va en la fila (`filaSola`) */
  const prog = f => { if (!callada()) return progreso(f);
    PROG_SOLA = f; const b = document.querySelector("#partidas .filaSola > i"); if (b) b.style.width = Math.round(f * 100) + "%"; };
  const decir = (t, html) => { if (!callada()) estado(t, html); };
  if (sola) pintarFilas();
  prog(0);
  /* SE ENTRA EN SECO A LA PARTIDA (v0.120) si no sale de la caché enseguida:
     el progreso va en su cabecera. Los 300 ms son los de la barra (v0.111):
     una partida ya analizada sale antes y se pasa directo, sin una pantalla
     vacía en el medio. Si volviste al inicio mientras tanto, al terminar no
     te lleva: la fila queda marcada y se abre de un toque. */
  let fui = false;
  QUE_CORRE = "partida";
  /* mientras carga, la cabecera ya dice qué partida es (lo sabe el JSON del
     mes; con un PGN pegado no hay y el renglón va vacío) */
  const m = ELEGIDA_META, ladoM = m ? ladoEnJuego(m, USUARIO) : null;
  const rivalM = !m ? "" : ladoM === "w" ? m.black.username : ladoM === "b" ? m.white.username : "";
  if (m) {
    const eloM = ladoM === "w" ? m.black.rating : ladoM === "b" ? m.white.rating : "";
    const finM = ladoM ? PALABRA_FIN[resultadoDeLado(ladoM, m, null)]
      : m.white.result === "win" ? "1-0" : m.black.result === "win" ? "0-1" : "Tablas";
    pintarCabPartida(rivalM || `${m.white.username} vs ${m.black.username}`, eloM, finM, "");
  } else pintarCabPartida("", "", "", "");
  const quien = rivalM ? `<span class="deQuien"> vs ${sinHtml(rivalM)} \u00b7</span>` : "";
  /* desde Posiciones (v1.5) también se entra: el "‹" de la Partida vuelve
     a la posición, que sigue como estaba */
  const tEntrar = sola ? null : setTimeout(() => {
    if ((VISTA === "inicio" || VISTA === "posicion") && OCUPADO) { fui = true; irAPantalla("partida"); }
  }, 300);
  /* LA PARTIDA A MEDIAS (v1.17, "Velocidad del análisis"): apenas se sabe
     que no sale de la caché, la Partida se arma con el tablero y todas las
     jugadas pendientes ("…" en gris, como lo que espera al motor en una
     variante), y cada jugada se prende cuando tiene sus dos evaluaciones. Se
     navega, se lee la tarjeta y la curva crece de izquierda a derecha.
     Lo que necesita la partida entera —el resumen, el cierre de la tira— no
     está hasta el final. `RP` es esa partida a medias; si al terminar `R`
     sigue siendo ella, se queda la jugada que estabas mirando. Si falla o se
     para, vuelve la `R` de antes, como hasta la v1.16. */
  const R_ANTES = R;
  let RP = null, vivo = true, tPint = 0, tRep = null;
  /* EL PROGRESO CUENTA JUGADAS (v1.26, revisor de ajedrez): lo que se
     prende en la planilla es cada jugada con sus dos evaluaciones, y
     "Analizando 16 de 37" contaba posiciones al lado de 36 jugadas con 15
     prendidas. Un texto de progreso cuenta en la unidad que se ve, y lo
     que se ve: las prendidas que ya se PINTARON, en el mismo repintado
     (la tira se repinta cada 400 ms y contando las calculadas el texto se
     adelantaba: decía 14 con 8 prendidas). Sin la partida a medias (el
     barrido, el híbrido) siguen las posiciones. */
  let prendidas = 0;
  const decirProgreso = () => {
    decir(`Analizando${quien} ${prendidas} de ${RP.total}`, true);
    prog(prendidas / RP.total);
  };
  const repintar = () => {
    tRep = null;
    if (vivo && R === RP) { tPint = performance.now(); pintarParcial(); prendidas = RP.filas.length; decirProgreso(); }
  };
  const alParcial = p => {
    if (!vivo) return;
    if (!RP) {
      RP = { filas: p.filas, cab: p.cab, apertura: p.apertura, id: ELEGIDA_ID,
             jugadas: p.jugadas, fens: p.fens, cadencia: p.cadencia, tiempos: p.tiempos, quedan: p.quedan, reloj: p.reloj, clk: p.clk,
             evs: p.evs, revs: [], parcial: true, total: p.jugadas.length, meta: ELEGIDA_META };
      if (ELEGIDA_YO) RP.yo = ELEGIDA_YO;
      R = RP;
      IDX = -1;
      GIRADO = ladoDelUsuario(R) === "b";
      HAY.partida = true;
      pintarRevision();
      mostrarVista();
      if (sola && SOLA_PEDIDA && VISTA === "inicio") { fui = true; irAPantalla("partida"); }
      return;
    }
    RP.apertura = p.apertura;
    /* a lo sumo un repintado cada 400 ms: en el celu pintar la tira entera
       en cada posición se comería lo que gana */
    if (!tRep) tRep = setTimeout(repintar, Math.max(0, 400 - (performance.now() - tPint)));
  };
  /* LO QUE PIENSA CADA MOTOR (v1.43, la partida entera a la vista): la
     última cifra provisional de cada posición, para la barra en vivo de una
     pendiente (`parcialDe`). Se borra cuando la posición tiene la suya. Solo
     se repinta la barra, y solo si se está mirando una pendiente. */
  const alInfo = (i, q) => {
    if (!vivo || !RP) return;
    (RP.vivos = RP.vivos || {})[i] = q;
    if (R === RP && IDX >= RP.filas.length) pedirBarra();
  };
  const alPosicion = i => {
    if (!vivo || !RP || !RP.vivos) return;
    delete RP.vivos[i];
    if (R === RP && IDX >= RP.filas.length && (i === IDX || i === IDX + 1)) pedirBarra();
  };
  try {
    const prof = +$("prof").value;
    decir("Levantando el motor\u2026");
    const r = await analizarPartida(ELEGIDA, prof, ELEGIDA_ID, (hechas, total, fase) => {
      /* la que corre sola se para si Juan se va a otra pantalla que no sea
         ella (el Mes, Posiciones): la app a la vista es la condición */
      if (sola && SOLA && VISTA !== "inicio" && VISTA !== "partida") soltarLaSola(false);
      if (fase === "análisis" && RP) return decirProgreso();
      decir(fase === "análisis" ? `Analizando${quien} ${hechas} de ${total}`
                                : sinHtml(`${fase}: ${hechas} de ${total}`), true);
      prog(hechas / total);
    }, { ...opcionesDePantalla(), rules: ELEGIDA_META && ELEGIDA_META.rules, alParcial, alInfo, alPosicion });
    vivo = false;
    clearTimeout(tRep);
    const aMedias = !!RP && R === RP;
    R = r;
    /* `analizarPartida` no lo sabe ni tiene por qué: recibe un PGN suelto. El
       camino del mes lo pega igual pero por su cuenta (`r.meta = g`), y por eso
       el motivo salía ahí y no acá. */
    R.meta = ELEGIDA_META;
    if (ELEGIDA_YO) R.yo = ELEGIDA_YO;
    prog(1);
    /* venía a medias: la jugada que mirabas y el giro que elegiste se quedan */
    if (aMedias) IDX = Math.min(IDX, R.filas.length - 1);
    else {
      /* la perdida abre donde se le fue (v1.51, a prueba): con el análisis
         ya hecho (la caché, la nube); a medias no se salta solo, porque Juan
         ya está mirando otra cosa */
      IDX = jugadaSeFue(R);
      GIRADO = ladoDelUsuario(R) === "b";
      /* al recargar, la jugada y el lado que tenía (`volverConDatos`) */
      if (volver && Number.isInteger(volver.idx) && volver.idx >= -1 && volver.idx < R.filas.length) {
        IDX = volver.idx; GIRADO = !!volver.girado;
      }
    }
    pintarResumen(prof);
    pintarRevision();
    clearTimeout(tEntrar);
    HAY.partida = true;
    if (VISTA === "partida") { quieto(); mostrarVista(); }
    else if (!fui && (!sola || SOLA_PEDIDA)) irAPantalla("partida");
    else mostrarVista();
    anotarPartida();
    estado("");
    anotarAnalizada(ELEGIDA_META, R);
    pintarFilas();
    refrescarCache();
  } catch (e) {
    vivo = false;
    clearTimeout(tRep);
    if (RP && R === RP) { R = R_ANTES; HAY.partida = false; }
    /* PARAR NO ES UN ERROR (v1.26): decía "No se pudo: cancelado", lo
       anotaba como ERR y prendía el diagnóstico como si algo hubiera
       fallado. Ahora dice lo mismo que el Mes cuando se lo para: nada. */
    if (CANCELAR && e.message === "cancelado") {
      estado("");
      window.LOG.add("·", "analizar: detenido");
    } else {
      decir(e.aviso ? e.message : "No se pudo: " + e.message);
      window.LOG.add(e.aviso ? "!" : "ERR", "analizar: " + (e.message || e));
    }
  }
  clearTimeout(tEntrar);
  ocupado(false);
}


/* OFRECER INSTALAR LA APP (v1.39, "Abrir desde el Compartir de chess.com").
   Instalada, la app figura entre las del botón Compartir (`share_target` del
   manifest) y chess.com le pasa la partida. El grupo "La app" de Ajustes se
   dibuja solo con dedo (Compartir de chess.com es del celu) y fuera de la
   app instalada; al instalarla se va. "Instalar" abre el aviso de Chrome si
   el navegador lo ofreció (`beforeinstallprompt`); si no, el aviso de un
   toque dice cómo (DISENO §1.7: un toque que no pudo hacer lo que
   prometía). */
let PEDIDO_INSTALAR = null;
const marcarInstalada = () => { try { localStorage.setItem("appInstalada", "1"); } catch (e) { /* incógnito */ } };
function ofrecerInstalar() {
  const mm = q => window.matchMedia && window.matchMedia(q).matches;
  const comoApp = mm("(display-mode: standalone)") || navigator.standalone === true;
  if (comoApp) marcarInstalada();
  let marca = false; try { marca = localStorage.getItem("appInstalada") === "1"; } catch (e) { /* incógnito */ }
  ver("ajApp", ofreceInstalar({ dedo: mm("(pointer: coarse)"), comoApp, marca }));
}
/* Chrome lo ofrece solo si la app no está instalada: si llega, la
   desinstaló, y la marca se va (el grupo vuelve) */
window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault(); PEDIDO_INSTALAR = e;
  try { localStorage.removeItem("appInstalada"); } catch (x) { /* incógnito */ }
  ofrecerInstalar();
});
window.addEventListener("appinstalled", () => { PEDIDO_INSTALAR = null; marcarInstalada(); ver("ajApp", false); window.LOG.add("·", "app instalada"); });
$("instalarApp").onclick = seguro("instalar", async () => {
  if (!PEDIDO_INSTALAR) { avisar("Instalala desde el menú ⋮ › Instalar aplicación"); return; }
  const p = PEDIDO_INSTALAR;
  p.prompt();
  const { outcome } = await p.userChoice;
  window.LOG.add("·", "instalar: " + outcome);
  if (outcome === "accepted") { PEDIDO_INSTALAR = null; marcarInstalada(); ver("ajApp", false); }
});
ofrecerInstalar();

/* LA ÚLTIMA PARTIDA, SIN PEDIRLA (v1.44, etapa "El análisis después de
   jugar"). Al abrir la app o volver a ella, si la partida más nueva del mes
   es tuya, terminó hace poco y no está analizada (`ultimaParaAnalizar`), se
   analiza sola, sin salir del inicio: el renglón del estado dice "Analizando
   tu última partida" con su Parar y su barra, y al terminar la fila muestra
   la precisión. Solo esa, solo con la app a la vista (al esconderse se
   para, y al volver se retoma) y solo desde el inicio: en la Partida o el
   Mes Juan está mirando otra cosa. Tocarla la abre a medias; tocar otra,
   cambiar de mes, pegar un PGN, ir al Mes o a Posiciones la para. Parada
   por Juan (Parar u otra), no vuelve a arrancar sola en esta sesión. */
/* (SOLA, SOLA_PEDIDA, PROG_SOLA y SOLAS_PARADAS viven arriba de todo: `ocupado` los lee) */
async function soltarLaSola(porJuan) {
  if (!SOLA) return;
  if (porJuan) SOLAS_PARADAS.add(SOLA);
  CANCELAR = true; pool.cortar();
  while (SOLA) await new Promise(r => setTimeout(r, 40));
}
async function intentarSola() {
  if (!USUARIO || OCUPADO || VISTA !== "inicio" || document.visibilityState !== "visible" || !ESCANEADO) return;
  if (!MESES.length || $("meses").value !== MESES[MESES.length - 1]) return;
  const g = ultimaParaAnalizar(PARTIDAS, {
    esMia: x => !!ladoEnJuego(x, USUARIO),
    yaEsta: x => PREC.has(idPartida(x)) || SOLAS_PARADAS.has(idPartida(x)),
    ahora: Date.now() / 1000 });
  if (!g) return;
  ELEGIDA = g.pgn; ELEGIDA_ID = idPartida(g); ELEGIDA_META = g; ELEGIDA_YO = null;
  window.LOG.add("·", `la última partida, sola: ${ELEGIDA_ID.slice(0, 40)}`);
  SOLA = ELEGIDA_ID; SOLA_PEDIDA = false; PROG_SOLA = 0;
  /* si la tarjeta Estadísticas no estaba (la primera analizada del mes), no
     aparece al terminar: empujaría la fila que Juan está por tocar (revisor
     de UX, v1.44). Aparece en el próximo pintado del inicio: otro mes, otra
     pantalla o volver a la app. */
  if (!HAY.mes && !PREC.size) TARJETA_ESPERA = true;
  try { await analizarElegida({ sola: true }); } finally { SOLA = null; SOLA_PEDIDA = false; pintarFilas(); }
}
/* AL VOLVER A LA APP: chess.com publica la partida en el archivo del mes
   enseguida (`max-age=5`, medido el 8-dic), así que se baja de nuevo el mes
   que se está mirando si es el último, y si trae partidas nuevas se repinta
   la lista sin "Cargando…". Si empezó un mes (la partida del 1 con la app
   abierta desde el 31), se busca de nuevo. A lo sumo cada 30 s. */
let VUELTA = 0;
async function alVolver() {
  if (!USUARIO || OCUPADO || VISTA !== "inicio" || !MESES.length) return;
  /* recién bajado: la que se paró al esconder la app se retoma igual */
  if (Date.now() - VUELTA < 30000) return intentarSola();
  const ultimo = MESES[MESES.length - 1];
  if ($("meses").value !== ultimo) return;
  VUELTA = Date.now();
  try {
    const ra = await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(USUARIO)}/games/archives`);
    const arch = ra.ok ? (await ra.json()).archives || [] : [];
    if (arch.length && arch[arch.length - 1] !== ultimo) await $("buscar").onclick();
    else {
      const rm = await fetch(ultimo);
      if (!rm.ok) return;
      const j = await rm.json();
      if (OCUPADO || VISTA !== "inicio" || $("meses").value !== ultimo) return;
      if ((j.games || []).length !== PARTIDAS.length) await cargarMes(ultimo, j);
    }
  } catch (e) { window.LOG.add("!", "al volver, el mes: " + (e.message || e)); return; }
  await intentarSola();
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") { if (!SOLA) TARJETA_ESPERA = false; mostrarVista(); seguro("volver a la app", alVolver)(); }
  else if (SOLA) soltarLaSola(false);
});
