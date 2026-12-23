/* ============ APRENDER: EL EXPLORADOR CON TUS PARTIDAS (v1.55) ============
   La etapa del Explorador de aperturas (pedido de Juan, 8-dic). Lo de la
   gente (lichess) espera la red; esto es lo de Juan: cada jugada que se
   jugó desde la posición, en cuántas de sus partidas y cuántos puntos
   sacó (las tablas, ½; nunca el % de victorias). Las partidas son las de
   chess.com que la app ya baja (`MESES`), todas las cadencias, sin las
   variantes (960). Se leen una vez por sesión y por usuario: no se
   guardan, porque el mes en curso cambia y leerlas son segundos.
   Las cuentas, puras, viven en el bloque de análisis (`sansDelPgn`,
   `arbolMio`, `pctPuntos`). */
const EXPL = { usuario: "", partidas: null, cargando: null, hechos: 0, meses: 0, lado: "w", camino: [], error: "" };

/* LO QUE JUEGA LA GENTE (etapa del Explorador): `gente.json`, casi 1 MB
   comprimido, se baja la primera vez que se entra a Aprender y no al abrir
   la app; queda en memoria la sesión. Si falla, la tabla sigue con lo tuyo
   y lo dice el renglón de la gente; se vuelve a probar al volver a entrar. */
const GENTE = { mapa: null, pedido: null, error: false };
function cargarGente() {
  return GENTE.pedido = GENTE.pedido || (async () => {
    try {
      GENTE.mapa = leerGente(await (await fetch("./gente.json")).json());
      window.LOG.add("·", `aperturas: la gente, ${GENTE.mapa.size} posiciones`);
    } catch (e) {
      GENTE.error = true;
      window.LOG.add("!", "aperturas: no se pudo bajar lo de la gente: " + (e.message || e));
    }
    if (VISTA === "aprender") pintarExpl();
  })();
}

const escExpl = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* al entrar a la pantalla: si cambió el usuario, se vuelve a leer */
function entrarExpl() {
  if (EXPL.usuario !== USUARIO) {
    EXPL.usuario = USUARIO; EXPL.partidas = null; SEVA.de = ""; EXPL.cargando = null; EXPL.camino = []; EXPL.error = "";
  }
  if (USUARIO && MESES.length && !EXPL.partidas && !EXPL.cargando) EXPL.cargando = leerPartidasExpl();
  else if (EXPL.partidas) leerMalasExpl();
  pintarExpl();
}

/* las partidas de todos los meses, de a tres pedidos a la vez; cada mes
   que llega avanza la barra. Un mes que no baja no frena a los otros: se
   cuenta y se dice al pie. */
async function leerPartidasExpl() {
  const yo = EXPL.usuario, meses = MESES.slice(), lista = [];
  EXPL.hechos = 0; EXPL.meses = meses.length;
  let fallaron = 0, k = 0;
  const uno = async () => {
    while (k < meses.length) {
      const url = meses[k++];
      try {
        const j = await (await fetch(url)).json();
        /* el id y el PGN quedan para leer las malas de la caché (`leerMalasExpl`) */
        for (const g of j.games || []) { const p = partidaExpl(g, yo); if (p) lista.push(Object.assign(p, { id: idPartida(g), pgn: g.pgn, rules: g.rules })); }
      } catch (e) {
        fallaron++;
        window.LOG.add("!", `aperturas: no se pudo leer ${url.slice(-7)}: ${e.message || e}`);
      }
      EXPL.hechos++;
      if (EXPL.usuario === yo && VISTA === "aprender") pintarExpl();
    }
  };
  await Promise.all([uno(), uno(), uno()]);
  if (EXPL.usuario !== yo) return;
  EXPL.partidas = lista; EXPL.cargando = null;
  EXPL.error = fallaron ? `No pude leer ${cuantas(fallaron, "mes", "meses")}.` : "";
  window.LOG.add("·", `aperturas: ${lista.length} partidas de ${meses.length} meses`);
  if (VISTA === "aprender") pintarExpl();
  leerMalasExpl();
}

/* DÓNDE SE TE VA (segunda mitad de "Tus partidas al lado de la gente"):
   las malas de cada partida analizada (`malasDeFilas`), leídas de la caché
   del análisis con la profundidad, la variante, el modo y el mate a la
   vista de ahora, igual que "Todo lo analizado" (`barrerCache`). Solo las
   primeras `PLIES_EXPLORADOR` jugadas. Se vuelve a leer al entrar si cambió
   algo de eso o lo que hay en la caché (analizaste un mes en el medio).
   Una partida sin analizar queda sin `malas` y no entra a la cuenta. */
/* `lee` solo cuando hay algo para leer de verdad: si no cambió nada, la
   vuelta dura milisegundos y el esqueleto parpadearía al entrar */
const SEVA = { de: "", leyendo: null, lee: false, error: false };
async function leerMalasExpl() {
  if (!EXPL.partidas || SEVA.leyendo) return SEVA.leyendo;
  return SEVA.leyendo = (async () => {
    const partidas = EXPL.partidas;
    try {
      const prof = MES ? MES.prof : +$("prof").value, vte = variante(opcionesDePantalla());
      const modo = $("modo").value, mate = MATE_VISTA();
      const claves = await cache.claves();
      if (cache.roto) throw new Error("sin caché");
      const de = [EXPL.usuario, prof, vte, modo, mate, claves.length].join("|");
      if (de === SEVA.de && !SEVA.error) return;
      SEVA.error = false;
      /* primero quién está en la caché: sin ninguna, ni esqueleto ni libro */
      const ids = new Set(claves.map(k => String(k).split("|")[0]));
      for (const p of partidas) { p.enCache = ids.has(p.id); p.malas = undefined; p.otraProf = false; }
      if (!partidas.some(p => p.enCache)) { if (EXPL.partidas === partidas) SEVA.de = de; return; }
      SEVA.lee = true;
      if (VISTA === "aprender") pintarExpl();
      const libro = await cargarLibro();
      let hechas = 0;
      for (const p of partidas) {
        if (!p.enCache) continue;
        const guardado = await cache.leer(p.id, prof, vte);
        /* analizada, pero con otra profundidad o variante: se dice, no se
           mezcla (como el Mes, `otraProf`) */
        if (!guardado || !guardado.evs) { p.otraProf = true; continue; }
        try {
          const prep = prepararPartida(p.pgn, p.rules);
          if (guardado.evs.length !== prep.fens.length) continue;
          const n = Math.min(PLIES_EXPLORADOR, prep.jugadas.length);
          const d = derivarFilas(prep.jugadas.slice(0, n), prep.fens.slice(0, n + 1), guardado.evs.slice(0, n + 1),
                                 libro, 0, modo, prep.tiempos, mate);
          p.malas = malasDeFilas(d.filas, p.lado);
          hechas++;
        } catch (e) { /* una partida rota no frena a las otras */ }
      }
      if (EXPL.partidas === partidas) SEVA.de = de;
      window.LOG.add("·", `aperturas: ${hechas} partidas analizadas`);
    } catch (e) {
      SEVA.error = true;
      window.LOG.add("!", "aperturas: no se pudo leer lo analizado: " + (e.message || e));
    } finally {
      SEVA.leyendo = null; SEVA.lee = false;
      if (VISTA === "aprender" && EXPL.partidas === partidas) pintarExpl();
    }
  })();
}

/* la posición del camino y la última jugada en UCI, para el tablero */
/* el nombre, con el criterio de la tarjeta (`aperturaHastaAca`: "Variante
   normal" sola no es un nombre; revisor de ajedrez) y el ECO del elegido */
function posicionExpl(camino) {
  const c = new Chess(), claves = [];
  let ult = null;
  for (const s of camino) {
    const m = c.move(s);
    if (!m) break;
    ult = m.from + m.to + (m.promotion || "");
    claves.push(claveLibro(c.fen()));
  }
  const nombres = (LIBRO && LIBRO.nombres) || {};
  const ap = aperturaHastaAca(claves, nombres);
  const k = ap ? claves.slice().reverse().find(x => nombres[x] && aperturaEs(nombres[x]).largo === ap.nombre) : null;
  return { fen: c.fen(), ult, nombre: ap ? ap.nombre : "", eco: k ? (nombres[k].match(/^([A-E]\d\d)\s/) || [])[1] : "" };
}

function pintarExpl() {
  const sinUsuario = !USUARIO || !MESES.length;
  ver("explVacia", sinUsuario);
  ver("explCarga", !sinUsuario && !EXPL.partidas);
  /* el tablero está desde el principio (revisor de UX): al llegar las
     partidas no salta nada */
  const { fen, ult, nombre: ap, eco } = posicionExpl(EXPL.camino);
  const g = GIRADO;
  GIRADO = EXPL.lado === "b";
  $("explTablero").innerHTML = dibujar(fen, ult, null, { sinMarcas: true, sinAtras: true, sinAdelante: true });
  GIRADO = g;
  $("explBlancas").setAttribute("aria-pressed", EXPL.lado === "w" ? "true" : "false");
  $("explNegras").setAttribute("aria-pressed", EXPL.lado === "b" ? "true" : "false");
  $("explNom").innerHTML = ap ? `${escExpl(ap)}${eco ? `<span class="explEco">${eco}</span>` : ""}`
    : EXPL.camino.length ? "Fuera del libro" : "Posición inicial";
  pintarCaminoExpl();
  const lado = EXPL.lado === "w" ? "blancas" : "negras";
  if (sinUsuario) {
    $("explSub").textContent = ""; $("explRes").innerHTML = ""; $("explTabla").innerHTML = ""; $("explFin").textContent = ""; $("explPie").textContent = ""; $("explGente").textContent = "";
    return;
  }
  if (!EXPL.partidas) {
    $("explSub").textContent = "";
    /* la barra de lo leído, como la del análisis (`progreso`): no es una tasa */
    $("explProg").style.width = Math.round((EXPL.meses ? EXPL.hechos / EXPL.meses : 0) * 100) + "%";
    $("explCargaTxt").textContent = `Leyendo tus partidas de chess.com: ${EXPL.hechos} de ${cuantas(EXPL.meses, "mes", "meses")}.`;
    /* el esqueleto de la tabla: las filas llegan donde van a estar */
    /* cuántas: las de la gente desde acá, si ya bajó (es lo que la tabla
       va a tener como mínimo); si no, cuatro */
    const deGente = GENTE.mapa ? filasJuntas({ filas: [] }, gentePara(GENTE.mapa, fen, EXPL.lado)).length : 0;
    const vacias = "<tr><td><i></i></td><td><i></i></td><td><i></i></td><td><i></i></td><td><i></i></td></tr>".repeat(deGente || 4);
    /* el resumen de arriba también en esqueleto: llega donde va a estar */
    $("explRes").innerHTML = '<div class="esqueleto" aria-hidden="true"><p><i></i>\u200b</p><div class="explBarra"></div><div class="explLey"><span><i></i>\u200b</span><span><i></i>\u200b</span><span><i></i>\u200b</span></div></div>';
    $("explTabla").innerHTML = `<table class="explT explT5 esqueleto" aria-hidden="true"><thead><tr class="grupos"><th></th><th colspan="2"><span>Vos</span></th><th colspan="2" class="eg"><span>La gente</span></th></tr>` +
      `<tr><th>Jugada</th><th>Partidas</th><th>Sacaste</th><th class="eg">La juega</th><th class="eg sacan">${EXPL.lado === "w" ? "Blancas sacan" : "Negras sacan"}</th></tr></thead><tbody>${vacias}</tbody></table>`;
    $("explFin").textContent = ""; $("explPie").textContent = ""; $("explGente").textContent = "";
    return;
  }
  const mias = EXPL.partidas.filter(p => p.lado === EXPL.lado);
  const a = arbolMio(mias, EXPL.camino);
  $("explSub").textContent = !EXPL.camino.length
    ? cuantas(a.total, `partida tuya con ${lado}`, `partidas tuyas con ${lado}`)
    : a.total ? cuantas(a.total, "partida tuya pasó por acá", "partidas tuyas pasaron por acá") : "Ninguna partida tuya pasó por acá";
  /* cómo te fue desde acá (v1.59, la 3 de tres, Juan): el detalle de la
     jugada que tocaste sale al bajar a ella, sin otro lugar para tocar en la
     fila; en el inicio, el total del color. Va aunque la rama termine acá */
  const sv = seVaMio(mias, EXPL.camino), frSv = fraseSeVa(sv, EXPL.lado, EXPL.camino.length);
  $("explRes").innerHTML = a.total ? resumenExpl(a, EXPL.camino.length ? "Desde acá" : `Con ${lado}`) : "";
  const aca = claveGente(fen);
  const rSv = a.total ? renglonSeVa(sv, frSv, mias.some(p => p.enCache && clavesExpl(p).includes(aca))) : null;
  $("explSeva").innerHTML = rSv ? rSv.html : "";
  $("explSeva").classList.toggle("esqueleto", !!(rSv && rSv.esq));
  ubicarLeyendaExpl();
  const gen = GENTE.mapa ? gentePara(GENTE.mapa, fen, EXPL.lado) : null;
  const filas = filasJuntas(a, gen);
  $("explTabla").innerHTML = tablaExpl(filas, fen.split(" ")[1] === EXPL.lado, !!gen);
  $("explGente").textContent = finGente(gen, filas.length > 0);
  /* el final de la rama (revisor de UX): ninguna siguió, o no hay ninguna */
  $("explFin").textContent = finExpl(a, mias.length > 0, lado);
  /* cómo se cuenta el porcentaje, en su renglón y solo si hay alguno a la
     vista (revisor de UX: al final de la partida dejaba "½." huérfano) */
  /* corto: a 1366×768 la pantalla entra justa, y un renglón más la pasa */
  const sinAnalizar = a.total && frSv && !sv.analizadas && !sv.otras && !SEVA.lee && !SEVA.error ? ", ninguna analizada" : "";
  const extra = (EXPL.error ? " " + escExpl(EXPL.error) : "") + (a.total || gen ? "<br>Ganar suma 1 y tablas ½: 100\u00a0% es ganarlas todas." : "");
  const deGente = GENTE.error ? "" : " La gente: un millón de partidas de lichess, de 800 a 1400.";
  $("explPie").innerHTML = `Tus partidas de chess.com con ${lado}, todas las cadencias${sinAnalizar}.${deGente}${extra}`;
  /* los atajos hablan de la tabla solo si hay tabla */
  document.querySelector(".explAtajos").textContent = filas.length
    ? "← vuelve una jugada · ↑ ↓ y Enter recorren la tabla" : EXPL.camino.length ? "← vuelve una jugada" : "";
}
/* en qué jugada te equivocás desde acá (la A de cuatro, revisor de UX):
   un renglón debajo de la barra, como el porcentaje; leyendo, su esqueleto;
   si la caché no se pudo leer, lo dice. Pasada la jugada 12, nada. */
/* sin ninguna analizada no va: lo dice el pie (revisor de UX, la del caso
   más común empujaba 51 px la pantalla de 1366×768). Va DEBAJO de la tabla
   (revisor de UX, segunda vuelta): arriba aparecía y desaparecía según la
   posición y las filas saltaban 75 px bajo el dedo al encadenar. Leyendo,
   el esqueleto solo si alguna partida de acá está en la caché: si no, no
   viene nada (`enCache`) */
function renglonSeVa(sv, t, algoViene) {
  if (!t) return null;
  if (SEVA.lee) return algoViene ? { esq: true, html: "<i></i><br><i></i>" } : null;
  if (SEVA.error) return { html: "No se pudo leer lo analizado; se prueba de nuevo al volver a Aprender." };
  if (!sv.analizadas && !sv.otras) return null;
  return { html: t };
}
/* LA TABLA CON LAS DOS FUENTES (v1.60; de cuatro formas dibujadas, el
   revisor de UX eligió la B: dos grupos, Vos y La gente, con todos los
   números en columnas que se comparan entre filas). Lo tuyo y lo de la
   gente en la misma fila; una jugada que solo jugó la gente también se
   baja ("0" partidas, "—" sacaste: no hay de qué sacar el porcentaje).
   Las columnas de la gente están siempre, para que nada salte al bajar
   jugada tras jugada: en esqueleto mientras baja, con "—" si la posición
   no está en el archivo o si no se pudo bajar (lo dice `finGente`). */
/* el porcentaje de la gente por `enteroPct` con lo que pasó de verdad: 0
   de 3 es "0 %" y no "<1 %". "Sacan" con menos de `POCAS_GENTE` partidas
   de esa jugada va "—" (revisor de ajedrez: la mitad de las filas de lo
   hondo salen de menos de 10, y un 86 % de 7 se leía igual que un 51 % de
   11.476); el título de la fila dice cuántas son. */
const POCAS_GENTE = 10;
const celGente = (f, k) => !GENTE.mapa && !GENTE.error ? "<i></i>" : !f ? "—"
  : k === "saca" && f.n < POCAS_GENTE ? "—" : enteroPct(f[k], f[k], 100);
function tablaExpl(filas, tuTurno, hayGente) {
  if (!filas.length) return "";
  /* el color en el rótulo (revisor de ajedrez): en la jugada del rival,
     "Sacan" se leía como lo que saca el que la juega */
  const sacan = EXPL.lado === "w" ? "Blancas sacan" : "Negras sacan";
  return `<table class="explT explT5"><thead><tr class="grupos"><th></th><th colspan="2"><span>Vos</span></th><th colspan="2" class="eg"><span>La gente</span></th></tr>` +
    `<tr><th>Jugada</th><th>Partidas</th><th>Sacaste</th><th class="eg">La juega</th><th class="eg sacan">${sacan}</th></tr></thead><tbody>` +
    filas.map(f => `<tr data-san="${escExpl(f.san)}"><td><button type="button" title="${escExpl(textoFilaJunta(f, tuTurno, hayGente))}">${escExpl(f.san)}</button></td>` +
      `<td>${f.mia ? f.mia.n : 0}</td><td>${f.mia ? pctPuntos(f.mia.puntos, f.mia.n) : "—"}</td>` +
      `<td class="eg">${celGente(f.gente, "juega")}</td><td class="eg">${celGente(f.gente, "saca")}</td></tr>`).join("") + "</tbody></table>";
}
/* el renglón de la gente bajo la tabla: no se pudo bajar, o el archivo no
   llega hasta esta posición (menos de 20 partidas en el millón) */
function finGente(g, hayFilas) {
  if (GENTE.error) return "No se pudo bajar lo de la gente; se prueba de nuevo al volver a Aprender.";
  if (!GENTE.mapa || !hayFilas) return "";
  /* de cuántas sale todo (revisor de ajedrez, §5.1: el denominador a la vista) */
  if (g) return `La gente: ${g.n.toLocaleString("es-AR")} ${g.n === 1 ? "partida pasó" : "partidas pasaron"} por acá.`;
  return "La gente no llega hasta acá: menos de 20 partidas de 800 a 1400 pasaron por esta posición.";
}
/* el título de la fila; a la jugada del rival, "te la jugaron" */
/* sin la posición en el archivo no se dice nada de la gente: lo dice el
   renglón de abajo (revisor de ajedrez); con la posición y sin la jugada,
   lo que el archivo deja afuera (menos de 3 partidas o del 1 %) */
const textoFilaJunta = (f, tuTurno, hayGente) => (f.mia ? textoFilaExpl(f.mia) : tuTurno ? "Nunca la jugaste" : "Nunca te la jugaron") +
  (!f.gente ? (hayGente ? ". La gente la jugó en menos de 3 partidas o en menos del 1\u00a0%" : "")
    : `. La gente la juega en ${f.gente.n.toLocaleString("es-AR")} de ${f.gente.de.toLocaleString("es-AR")} partidas` +
      (f.gente.n < POCAS_GENTE ? ": muy pocas para un porcentaje" : `, y ${EXPL.lado === "w" ? "blancas sacan" : "negras sacan"} ${enteroPct(f.gente.saca, f.gente.saca, 100)} de los puntos`));
const textoFilaExpl = f => `${cuantas(f.n, "partida", "partidas")}: sacaste ${pctPuntos(f.puntos, f.n)} de los puntos (` +
  `${cuantas(f.gane, "ganada", "ganadas")}, ${f.empate} tablas, ${cuantas(f.perdi, "perdida", "perdidas")})`;
/* el renglón del porcentaje, la barra y su leyenda. La barra es de
   adorno (aria-hidden): lo que dice está en la leyenda. "de los puntos"
   (revisor de ajedrez): sin tablas casi, "59 %" a secas se lee como
   ganadas, y la barra lo confirmaba. `data-de` dice qué tramo nombra cada
   rótulo (lo mide `leyendaFuera` del arnés); el de tablas, en el centro
   de su tramo (`data-centro`, 0 a 1) */
function resumenExpl(a, quien) {
  const tramo = (k, c) => a[k] ? `<span class="${c}" style="flex:${a[k]}"></span>` : "";
  const centro = a.empate ? (a.gane + a.empate / 2) / a.total : 0.5;
  return `<p>${quien} sacaste <b>${pctPuntos(a.puntos, a.total)}</b> de los puntos</p>` +
    `<div class="explBarra" aria-hidden="true">${tramo("gane", "g")}${tramo("empate", "t")}${tramo("perdi", "p")}</div>` +
    `<div class="explLey" data-centro="${centro}"><span data-de="g">${cuantas(a.gane, "ganada", "ganadas")}</span>` +
    `<span class="lt" data-de="t">${a.empate} tablas</span><span data-de="p">${cuantas(a.perdi, "perdida", "perdidas")}</span></div>`;
}
/* el rótulo de tablas bajo su tramo, a 8 o más de los de las puntas; se
   vuelve a ubicar si cambia el ancho (la compu, o al mostrarse la zona) */
function ubicarLeyendaExpl() {
  const ley = document.querySelector("#explRes .explLey[data-centro]");
  if (!ley) return;
  const [g, t, p] = ley.children, W = ley.clientWidth, mt = t.offsetWidth / 2;
  const min = g.offsetWidth + 8 + mt, max = W - p.offsetWidth - 8 - mt;
  const x = +ley.dataset.centro * W;
  t.style.left = (min > max ? W / 2 : Math.max(min, Math.min(max, x))) + "px";
}
if (window.ResizeObserver) new ResizeObserver(ubicarLeyendaExpl).observe($("explRes"));

/* el camino: Inicio y cada jugada, tocables para volver (48 de toque) */
function pintarCaminoExpl() {
  const c = $("explCam");
  c.textContent = "";
  /* en el inicio no va: repetiría "Posición inicial" (revisor de UX) */
  ver("explCam", EXPL.camino.length > 0);
  const boton = (txt, k, actual) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = txt; b.dataset.k = k;
    if (actual) b.setAttribute("aria-current", "step");
    c.append(b);
  };
  boton("Inicio", 0, !EXPL.camino.length);
  EXPL.camino.forEach((s, i) => boton((i % 2 ? "" : (i / 2 + 1) + ".") + s, i + 1, i === EXPL.camino.length - 1));
}

function irExpl(camino) {
  /* con el teclado, el foco sigue en la tabla nueva */
  const enTabla = !!(document.activeElement && document.activeElement.closest && document.activeElement.closest("#explTabla"));
  EXPL.camino = camino; FLECHA_EXPL = null;
  pintarExpl();
  const b = enTabla && document.querySelector("#explTabla tbody button");
  if (b) b.focus();
}
$("explCam").addEventListener("click", seguro("aperturas: camino", ev => {
  const b = ev.target.closest("button");
  if (b) irExpl(EXPL.camino.slice(0, +b.dataset.k));
}));
$("explTabla").addEventListener("click", seguro("aperturas: jugada", ev => {
  const tr = ev.target.closest("tr[data-san]");
  if (tr) irExpl(EXPL.camino.concat(tr.dataset.san));
}));
/* [PC] la jugada de la fila bajo el mouse, como flecha en el tablero
   (revisor de UX: aprovecha el mouse, y es lo de la referencia) */
function flechaExpl(san) {
  const { fen, ult } = posicionExpl(EXPL.camino);
  let uci = null;
  if (san) { const m = new Chess(fen).move(san); if (m) uci = m.from + m.to + (m.promotion || ""); }
  const g = GIRADO;
  GIRADO = EXPL.lado === "b";
  /* una sola flecha a la vez (revisor de UX, "una marca, un significado"):
     la de la fila, azul porque es una jugada tuya; la última se esconde */
  $("explTablero").innerHTML = dibujar(fen, uci || ult, null, { sinMarcas: true, sinAtras: true, sinAdelante: true });
  GIRADO = g;
}
let FLECHA_EXPL = null;
$("explTabla").addEventListener("mouseover", ev => {
  const tr = ev.target.closest && ev.target.closest("tr[data-san]");
  const san = tr ? tr.dataset.san : null;
  if (san !== FLECHA_EXPL) { FLECHA_EXPL = san; flechaExpl(san); }
});
$("explTabla").addEventListener("mouseleave", () => { if (FLECHA_EXPL) { FLECHA_EXPL = null; flechaExpl(null); } });
/* el foco hace lo mismo que el mouse (revisor de UX): la fila con foco
   dibuja su jugada, y al salir de la tabla vuelve la última */
$("explTabla").addEventListener("focusin", ev => {
  const tr = ev.target.closest && ev.target.closest("tr[data-san]");
  if (tr && tr.dataset.san !== FLECHA_EXPL) { FLECHA_EXPL = tr.dataset.san; flechaExpl(FLECHA_EXPL); }
});
$("explTabla").addEventListener("focusout", ev => {
  if (!(ev.relatedTarget && $("explTabla").contains(ev.relatedTarget)) && FLECHA_EXPL) { FLECHA_EXPL = null; flechaExpl(null); }
});
/* el teclado: ← vuelve un paso del camino; ↑ ↓ recorren las filas y Enter
   baja (es un botón). Solo en esta pantalla y fuera de un campo. */
document.addEventListener("keydown", seguro("aperturas: teclas", ev => {
  if (VISTA !== "aprender" || ev.altKey || ev.ctrlKey || ev.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
  if (ev.key === "ArrowLeft" && EXPL.camino.length) { ev.preventDefault(); irExpl(EXPL.camino.slice(0, -1)); return; }
  if (ev.key !== "ArrowDown" && ev.key !== "ArrowUp") return;
  const bs = [...document.querySelectorAll("#explTabla tbody button")];
  if (!bs.length) return;
  ev.preventDefault();
  const i = bs.indexOf(document.activeElement);
  bs[i < 0 ? 0 : Math.max(0, Math.min(bs.length - 1, i + (ev.key === "ArrowDown" ? 1 : -1)))].focus();
}));
/* cambiar de color cambia el árbol entero: se vuelve al inicio */
const colorExpl = lado => seguro("aperturas: color", () => {
  if (EXPL.lado === lado) return;
  EXPL.lado = lado; EXPL.camino = [];
  pintarExpl();
});
$("explBlancas").onclick = colorExpl("w");
$("explNegras").onclick = colorExpl("b");
$("explIrAnalisis").onclick = seguro("aperturas: ir a análisis", () => $("navAnalisis").click());
$("navAprender").onclick = seguro("barra: aprender", () => {
  if (VISTA === "aprender") return void window.scrollTo(0, 0);
  /* el libro da los nombres: se pide sin esperarlo y se repinta al llegar */
  cargarLibro().then(() => { if (VISTA === "aprender") pintarExpl(); });
  if (GENTE.error) { GENTE.error = false; GENTE.pedido = null; }
  cargarGente();
  irAPantalla("aprender");
});
/* para el arnés (`mirar`, las maquetas): cargar partidas de mentira con
   números creíbles y moverse sin tocar, como `__criticoSiempre` */
window.__expl = { sinGente(error) { GENTE.mapa = null; GENTE.error = !!error; pintarExpl(); },
  conGente() { GENTE.pedido = null; GENTE.error = false; return cargarGente(); }, seva(e) { SEVA.lee = e === "lee"; SEVA.error = e === "falla"; pintarExpl(); }, lado(l) { EXPL.lado = l; },datos(p) { EXPL.partidas = p; EXPL.cargando = null; if (!p) { EXPL.hechos = 4; EXPL.meses = 14; } pintarExpl(); }, ir(c) { irExpl(c); } };
