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

const escExpl = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* al entrar a la pantalla: si cambió el usuario, se vuelve a leer */
function entrarExpl() {
  if (EXPL.usuario !== USUARIO) {
    EXPL.usuario = USUARIO; EXPL.partidas = null; EXPL.cargando = null; EXPL.camino = []; EXPL.error = "";
  }
  if (USUARIO && MESES.length && !EXPL.partidas && !EXPL.cargando) EXPL.cargando = leerPartidasExpl();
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
        for (const g of j.games || []) { const p = partidaExpl(g, yo); if (p) lista.push(p); }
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
    $("explSub").textContent = ""; $("explRes").innerHTML = ""; $("explTabla").innerHTML = ""; $("explFin").textContent = ""; $("explPie").textContent = "";
    return;
  }
  if (!EXPL.partidas) {
    $("explSub").textContent = "";
    /* la barra de lo leído, como la del análisis (`progreso`): no es una tasa */
    $("explProg").style.width = Math.round((EXPL.meses ? EXPL.hechos / EXPL.meses : 0) * 100) + "%";
    $("explCargaTxt").textContent = `Leyendo tus partidas de chess.com: ${EXPL.hechos} de ${cuantas(EXPL.meses, "mes", "meses")}.`;
    /* el esqueleto de la tabla: las filas llegan donde van a estar */
    const vacias = "<tr><td><i></i></td><td><i></i></td><td><i></i></td></tr>".repeat(4);
    /* el resumen de arriba también en esqueleto: llega donde va a estar */
    $("explRes").innerHTML = '<div class="esqueleto" aria-hidden="true"><p><i></i>\u200b</p><div class="explBarra"></div><div class="explLey"><span><i></i>\u200b</span><span><i></i>\u200b</span><span><i></i>\u200b</span></div></div>';
    $("explTabla").innerHTML = `<table class="explT esqueleto" aria-hidden="true"><thead><tr><th>Jugada</th><th>Partidas</th><th>Sacaste</th></tr></thead><tbody>${vacias}</tbody></table>`;
    $("explFin").textContent = ""; $("explPie").textContent = "";
    return;
  }
  const mias = EXPL.partidas.filter(p => p.lado === EXPL.lado);
  const a = arbolMio(mias, EXPL.camino);
  $("explSub").textContent = !EXPL.camino.length
    ? cuantas(a.total, `partida tuya con ${lado}`, `partidas tuyas con ${lado}`)
    : cuantas(a.total, "partida tuya pasó por acá", "partidas tuyas pasaron por acá");
  /* cómo te fue desde acá (v1.59, la 3 de tres, Juan): el detalle de la
     jugada que tocaste sale al bajar a ella, sin otro lugar para tocar en la
     fila; en el inicio, el total del color. Va aunque la rama termine acá */
  $("explRes").innerHTML = a.total ? resumenExpl(a, EXPL.camino.length ? "Desde acá" : `Con ${lado}`) : "";
  ubicarLeyendaExpl();
  $("explTabla").innerHTML = a.filas.length
    ? `<table class="explT"><thead><tr><th>Jugada</th><th>Partidas</th><th>Sacaste</th></tr></thead><tbody>` +
      a.filas.map(f => `<tr data-san="${escExpl(f.san)}"><td><button type="button" title="${escExpl(textoFilaExpl(f))}">${escExpl(f.san)}</button></td>` +
        `<td>${f.n}</td><td>${pctPuntos(f.puntos, f.n)}</td></tr>`).join("") + "</tbody></table>"
    : "";
  /* el final de la rama (revisor de UX): ninguna siguió, o no hay ninguna */
  $("explFin").textContent = finExpl(a, mias.length > 0, lado);
  /* cómo se cuenta el porcentaje, en su renglón y solo si hay alguno a la
     vista (revisor de UX: al final de la partida dejaba "½." huérfano) */
  const extra = (EXPL.error ? " " + escExpl(EXPL.error) : "") + (a.total ? "<br>Ganar suma 1 y tablas ½: 100\u00a0% es ganarlas todas." : "");
  $("explPie").innerHTML = `Tus partidas de chess.com con ${lado}, todas las cadencias.${extra}`;
  /* los atajos hablan de la tabla solo si hay tabla */
  document.querySelector(".explAtajos").textContent = a.filas.length
    ? "← vuelve una jugada · ↑ ↓ y Enter recorren la tabla" : EXPL.camino.length ? "← vuelve una jugada" : "";
}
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
  irAPantalla("aprender");
});
/* para el arnés (`mirar`, las maquetas): cargar partidas de mentira con
   números creíbles y moverse sin tocar, como `__criticoSiempre` */
window.__expl = { datos(p) { EXPL.partidas = p; EXPL.cargando = null; if (!p) { EXPL.hechos = 4; EXPL.meses = 14; } pintarExpl(); }, ir(c) { irExpl(c); } };
