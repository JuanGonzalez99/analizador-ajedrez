
try {

window.MODULO_OK = true;
const $ = id => document.getElementById(id);
$("diag").textContent = window.VERSION + " · listo · tocá para ver el registro";

/* La profundidad y el MultiPV se sacaron del encabezado de la partida: solo
   importan cuando se comparan dos corridas, y ahí se mira el diagnóstico. */
function anotarConfig() {
  const o = opcionesDePantalla();
  $("diag").textContent = window.VERSION + ` · prof ${$("prof").value} · mpv ${o.multipv}` +
    ` · ${$("motores").value} motores · tocá para ver el registro`;
}

const ver = (id, si) => $(id).classList.toggle("oculto", !si);

/* La explicación, escrita como frases que se tocan. La que tiene algo para
   señalar en el tablero se marca; la que no, va como texto y no se toca, o
   sería un botón que no hace nada.

   `tocable` en false las deja como texto, y es lo mismo de siempre: una frase
   señala una casilla DE ESTA POSICIÓN, así que con una variante abierta el
   tablero está mostrando otra cosa y no hay dónde señalar. Solo pasa con la
   forma "las dos tarjetas" del dial, que es la única que deja la tarjeta real a
   la vista mientras se prueba. */
function pintarExplicacion(id, partes, tocable = true) {
  const el = $(id);
  el._partes = partes; el._tocable = tocable;
  encajarExplicacion(el);
  return partes.length > 0;
}

/* LA EXPLICACIÓN NO PASA DE LO QUE RESERVA LA TARJETA (v1.30; Juan, 4-dic,
   con 11… Qc7: "por qué acá la tarjeta cambia de tamaño y empuja al
   tablero?"). La tarjeta guarda `--rExp` renglones (v0.149) y la
   explicación junta hasta dos frases, pero nada miraba que las dos
   entraran: una primera frase de casi dos renglones más "Toma la columna
   semiabierta c." hacía tres, la tarjeta crecía 19 y el tablero bajaba.
   Si no entra, se saca la última frase y se vuelve a medir. El orden de
   `partesDeLaExplicacion` ya es de importancia, así que lo que se cae es
   lo menos importante; lo marcado `fija` (lo que define una mala) no se
   saca nunca, y ahí la tarjeta crece.
   Se mide en la tarjeta de verdad y no contando letras: así vale a
   cualquier ancho (la columna de la compu entre 1000 y 1045 le deja menos
   que el celu). Escondida no se puede medir; vuelve a encajar al
   mostrarse la Partida (`mostrarVista`) y al cambiar la ventana.
   `data-saco` dice cuántas se sacaron: lo lee `mirar`. */
function renglonesDe(el) {
  if (!el.getClientRects().length) return 0;
  const lh = parseFloat(getComputedStyle(el).lineHeight);
  if (!lh) return 0;
  const antes = el.style.minHeight;
  el.style.minHeight = "0";
  const h = el.getBoundingClientRect().height;
  el.style.minHeight = antes;
  return Math.round(h / lh);
}
function encajarExplicacion(el) {
  const todas = el._partes || [];
  const tope = parseFloat(getComputedStyle(el).getPropertyValue("--rExp")) || 0;
  /* cada frase con su número en la lista entera; primero se acorta lo que
     tiene `corta` ("Era la única." sin el número), después se saca */
  let quedan = todas.map((p, i) => ({ p, i }));
  escribirExplicacion(el, quedan, el._tocable);
  while (tope && renglonesDe(el) > tope) {
    const c = quedan.findLastIndex(q => q.p.corta && q.p.txt !== q.p.corta);
    const k = quedan.length > 1 ? quedan.findLastIndex(q => !q.p.fija) : -1;
    if (c >= 0) quedan = quedan.map((q, j) => j !== c ? q
      : { i: q.i, p: { ...q.p, txt: q.p.corta, marca: q.p.corta.includes(q.p.marca) ? q.p.marca : null } });
    else if (k >= 0) quedan = quedan.filter((_, j) => j !== k);
    else break;
    escribirExplicacion(el, quedan, el._tocable);
  }
  el.dataset.saco = todas.length - quedan.length;
  el.dataset.corto = quedan.filter(q => q.p.txt !== todas[q.i].txt).length;
}
function reencajar() { ["vExp", "pExp"].forEach(id => { if ($(id)._partes) encajarExplicacion($(id)); }); }
window.addEventListener("resize", reencajar);
/* para `mirar`, que carga en la tarjeta de verdad las explicaciones de
   todas las partidas de prueba (el módulo no deja llegar de otra forma) */
window.__pintarExplicacion = pintarExplicacion;

function escribirExplicacion(el, lista, tocable) {
  /* el número de la frase es el de la lista entera: lo resaltado sigue
     siendo la misma frase aunque se saque otra para que entre */
  el.innerHTML = lista.map(({ p, i }) => {
    const ref = !tocable ? ""
              : p.sq ? ` data-sq="${[].concat(p.sq).join(",")}"`
              : p.uci ? ` data-uci="${p.uci}"` : "";
    /* Se marca EL CONCEPTO adentro de la frase, no la frase. Si la marca no
       aparece tal cual en el texto —un cambio de redacción que se olvidó de
       actualizarla— la frase sale entera y sin resaltar, que es feo pero no
       rompe nada; hay una prueba que las mantiene alineadas. */
    const k = p.marca ? p.txt.indexOf(p.marca) : -1;
    if (!ref || k < 0) return `<span class="fr">${p.txt}</span>`;
    const enc = RESALTA && RESALTA.i === i ? " on" : "";
    /* se llega con Tab y se prende con Enter o Espacio, como todo lo que se
       toca (v1.20, DISENO.md §1.10) */
    return `<span class="fr">${p.txt.slice(0, k)}<span class="senala${enc}"${ref} ` +
           `data-i="${i}" role="button" tabindex="0" aria-pressed="${enc ? "true" : "false"}">${p.marca}</span>` +
           `${p.txt.slice(k + p.marca.length)}</span>`;
  }).join(" ");
  el.querySelectorAll("span.senala").forEach(sp => {
    sp.onclick = seguro("señalar", () => {
      const i = +sp.dataset.i;
      RESALTA = (RESALTA && RESALTA.i === i) ? null
              : { i, de: IDX,
                  sq: sp.dataset.sq ? sp.dataset.sq.split(",") : null,
                  uci: sp.dataset.uci || null };
      pintarRevision();
    });
    /* repintar rehace la frase: el foco vuelve a la misma marca, o el
       teclado quedaría suelto en la página */
    sp.onkeydown = ev => {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      ev.preventDefault(); sp.click();
      const otra = el.querySelector(`.senala[data-i="${sp.dataset.i}"]`);
      if (otra) otra.focus();
    };
  });
}

/* TRES PANTALLAS (v0.110): el inicio, la Partida y el Mes. Se ve una por vez.
   TODO lo que muestra u oculta esas zonas pasa por acá: antes cada final de
   análisis las prendía y apagaba por su cuenta, y eso se desincroniza al
   primer descuido. `VISTA` es la pantalla pedida; si no tiene contenido (y no
   hay nada corriendo que la vaya a llenar) se ve el inicio. */
const HAY = { partida: false, mes: false, posicion: false, armar: false, posiciones: true, aprender: true };
let VISTA = "inicio", OCUPADO = false;
const SCROLL = { inicio: 0, mes: 0 };
/* LO ANALIZADO DEL MES QUE SE VE (v0.120): id de partida → tu precisión (o
   null si no se sabe de qué lado jugaste). Sale de la caché al cargar el mes,
   sin motor, y se completa con lo que se va analizando. `ESCANEADO` dice si ya
   se terminó de mirar la caché: antes, ni la fila dice "sin analizar" ni el
   botón dice cuántas faltan. */
const PREC = new Map();
/* la tarjeta Estadísticas espera al próximo pintado del inicio (v1.44, `intentarSola`) */
let TARJETA_ESPERA = false;
let ESCANEADO = false;
/* [PC] la apertura de cada partida, por id, para la columna de la tabla de la
   compu (v1.15): el nombre del libro hasta donde la partida lo siguió */
const APERT = new Map();

function mostrarVista(v, opc) {
  opc = opc || {};
  if (v && v !== VISTA) {
    /* el dictado de la nota no sigue escuchando en otra pantalla (11-dic) */
    if (VISTA === "posicion") pararDictado();
    /* ni lo del profe sigue analizando detrás (revisor de UX, v1.46): se
       para, y al no estar a la vista no copia nada */
    if (VISTA === "posicion" && PROFE_CORRE) { CANCELAR = true; pool.cortar(); }
    /* al salir se guarda dónde estabas. Volver y encontrar la lista arriba de
       todo, después de haber bajado veinte partidas, es no volver. */
    if (VISTA in SCROLL) SCROLL[VISTA] = window.scrollY;
    /* Posiciones guarda la partida al irse (la barra, el atrás): el motor
       que pensaba se calla, y al volver retoma si le toca */
    if (VISTA === "posicion") cancelarMotorPos();
    const deDonde = VISTA;
    VISTA = v;
    /* un aviso contesta un toque en la pantalla donde se dio (v1.26): el
       "…, o tocá Parar" del inicio se iba al Mes, donde no hay Parar (lo
       vio la regla 3bis del mono) */
    borrarAviso();
    /* si quien llegó ya le pidió jugada al motor (`abrirPosicion`), PENSANDO
       cambió y no se pide dos veces */
    if (v === "posicion" && deDonde !== "posicion" && POS) {
      const marca = PENSANDO;
      setTimeout(() => { prepararMaia(); if (PENSANDO === marca) turnoDelMotor(); }, 0);
    }
  }
  let actual = VISTA;
  if (actual !== "inicio" && !HAY[actual] && !OCUPADO) actual = "inicio";
  /* el Mes, con su mes (lo juntado de todos los meses no se rearma solo) */
  if (actual === "mes" && FUENTE === "mes") anotarEnLaEntrada("mes", { datos: { mes: $("meses").value } });
  anotarUltima();
  document.body.classList.toggle("enVista", actual !== "inicio");
  document.body.classList.toggle("enPartida", actual === "partida");
  document.body.classList.toggle("enPosicion", actual === "posicion");
  ver("zonaPosicion", actual === "posicion");
  /* Mis posiciones, la entrada de Posiciones (v1.37): siempre tiene algo */
  ver("zonaMisPos", actual === "posiciones");
  document.body.classList.toggle("enMisPos", actual === "posiciones");
  if (actual === "posiciones") pintarMis();
  /* Aprender (v1.55): su entrada es el explorador con tus partidas */
  ver("zonaExpl", actual === "aprender");
  document.body.classList.toggle("enAprender", actual === "aprender");
  if (actual === "aprender") entrarExpl();
  /* armar una posición (v1.4): hija de Posiciones, con "‹" y sin la barra */
  document.body.classList.toggle("enArmar", actual === "armar");
  ver("zonaArmar", actual === "armar");
  /* la barra de los módulos, solo en las de primer nivel; llega entera.
     Desde la v1.37 la de Posiciones es Mis posiciones, y la partida es hija */
  const conBarra = actual === "inicio" || actual === "posiciones" || actual === "aprender";
  document.body.classList.toggle("conBarra", conBarra);
  barraA(0);
  /* [PC] el riel también en las de segundo nivel (v1.10), marcando el módulo
     de donde se vino; en el celu `conRiel` no muestra nada */
  const deDonde = history.state && history.state.de;
  const conRiel = actual === "partida" || actual === "mes" || actual === "armar" || actual === "posicion";
  document.body.classList.toggle("conRiel", conRiel);
  const enPos = actual === "posiciones" || actual === "posicion" || actual === "armar" || (actual === "partida" && deDonde === "posicion");
  const enApr = actual === "aprender";
  $("navAnalisis").toggleAttribute("aria-current", (conBarra || conRiel) && !enPos && !enApr);
  $("navPosiciones").toggleAttribute("aria-current", (conBarra || conRiel) && enPos);
  $("navAprender").toggleAttribute("aria-current", enApr);
  if (conBarra || conRiel) $(enApr ? "navAprender" : enPos ? "navPosiciones" : "navAnalisis").setAttribute("aria-current", "page");
  pintarCamino(actual, deDonde);
  /* la partida que tocaste y todavía se analiza: su pantalla, solo con la
     cabecera (el volver y el progreso) */
  const cargando = actual === "partida" && !HAY.partida;
  ver("zonaRevision", (HAY.partida || cargando) && actual === "partida");
  /* pintada escondida, la explicación no se pudo medir (v1.30) */
  reencajar();
  $("zonaRevision").classList.toggle("cargando", cargando);
  /* a medias no hay resumen (v1.17): la precisión y las medianas necesitan
     la partida entera; en la compu la pestaña queda apagada */
  ver("zonaResumen", HAY.partida && actual === "partida" && !(R && R.parcial));
  /* el Resumen que aparece al terminar el análisis cambia lo que le queda a
     la curva de las tres columnas (revisor, v1.24: medido con la tabla
     todavía escondida, quedaba colgando debajo del tablero) */
  altoCurva();
  ver("zonaMes", actual === "mes");
  ver("zonaEstado", actual === "inicio" || OCUPADO);
  /* la tarjeta está apenas hay algo analizado del mes, aunque las
     estadísticas todavía no se hayan armado: tocarla las arma de la caché */
  /* salvo recién terminada la última partida que se analizó sola (v1.44,
     `TARJETA_ESPERA`): sale en el próximo pintado del inicio */
  if (actual !== "inicio") TARJETA_ESPERA = false;
  ver("tarjetaMes", (HAY.mes || PREC.size > 0) && !TARJETA_ESPERA);
  $("tarjetaMesTit").textContent = HAY.mes && FUENTE === "todo"
    ? "Estadísticas de todo lo analizado" : "Estadísticas";
  const nAnal = HAY.mes && MES && MES.resultados ? MES.resultados.length : PREC.size;
  $("tarjetaMesSub").textContent = nAnal ? cuantas(nAnal, "partida analizada", "partidas analizadas") : "";
  /* "‹ Partidas" o "‹ Estadísticas": dice a dónde te lleva, que es de donde viniste */
  const de = history.state && history.state.de;
  $("volverAQue").textContent = de === "mes" ? "Estadísticas" : de === "posicion" ? "la posición" : "Partidas";
  /* desde la v0.123 el volver es la flecha sola: el destino lo dicen la
     etiqueta y el globito */
  $("volverDeLaPartida").ariaLabel = $("volverDeLaPartida").title = "Volver a " + $("volverAQue").textContent;
  if (opc.scroll) window.scrollTo(0, SCROLL[actual] || 0);
}

/* EL CAMINO DE LA COMPU (v1.10; la C del revisor de UX): reemplaza al "‹"
   desde 1000 con mouse. El eslabón del padre inmediato hace lo mismo que el
   "‹" de esa pantalla (se lo toca: así Armar sigue "volviendo sin cambiar la
   posición"), con su globito y el atajo del navegador, que es el mismo
   `history.back`; los de más arriba navegan como el riel. El mes no es
   eslabón: es un filtro del inicio. */
function pintarCamino(actual, de) {
  const nombre = { inicio: "Análisis", mes: "Estadísticas", posiciones: "Posiciones", posicion: "Posición" };
  const volverDe = { partida: "volverDeLaPartida", mes: "volverDelMes", armar: "volverDeArmar", posicion: "volverDePos" };
  const caja = { partida: "caminoPartida", mes: "caminoMes", armar: "caminoArmar", posicion: "caminoPos" };
  if (!caja[actual]) return;
  /* desde la v1.37 la partida de Posiciones cuelga de Mis posiciones, y
     Armar de donde se abrió (la partida o la lista) */
  const padre = actual === "mes" ? "inicio" : actual === "posicion" ? "posiciones"
    : actual === "armar" ? (de === "posiciones" ? "posiciones" : "posicion")
    : de === "mes" || de === "posicion" ? de : "inicio";
  const pasos = padre === "mes" ? ["inicio", "mes"] : padre === "posicion" ? ["posiciones", "posicion"] : [padre];
  const c = $(caja[actual]);
  c.textContent = "";
  pasos.forEach((p, k) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "eslabon"; b.textContent = nombre[p];
    const esPadre = k === pasos.length - 1;
    b.title = esPadre ? `Volver a ${nombre[p]} (Alt+\u2190)` : `Ir a ${nombre[p]}`;
    b.onclick = seguro("camino", () => esPadre ? $(volverDe[actual]).click()
      : $(p === "posiciones" ? "navPosiciones" : "navAnalisis").click());
    const s = document.createElement("span");
    s.className = "sepCam"; s.setAttribute("aria-hidden", "true"); s.textContent = "\u203a";
    c.append(b, s);
  });
}

/* LA BARRA SE CORRE PEGADA AL SCROLL (revisor de UX, v1.3): 1:1 con lo
   que se desliza, entre 0 y su alto, sin transición ni acomodo al final,
   como la barra de direcciones de Chrome. Arriba de todo, siempre entera,
   y llega entera al cambiar de pantalla, salvo cuando vuelve a un scroll
   guardado (se corre con él, como la de Chrome).
   Donde no hay scroll no se mueve nunca. En la compu es un riel y no se
   corre (`barraFija`). */
let BARRA_OFF = 0, BARRA_Y = 0;
const barraFija = () => matchMedia("(pointer: fine) and (min-width: 1000px)").matches;
function barraA(off) {
  BARRA_OFF = off; BARRA_Y = window.scrollY;
  $("navMod").style.transform = off ? `translateY(${off}px)` : "";
  /* el aviso de un toque baja 1:1 con ella (v1.27, revisor de UX): con la
     lista bajada la barra se esconde y el cartel quedaba sobre 64 vacíos */
  document.body.style.setProperty("--barraOff", off + "px");
}
window.addEventListener("scroll", () => {
  if (!document.body.classList.contains("conBarra") || barraFija()) return;
  const y = window.scrollY, alto = $("navMod").offsetHeight;
  const off = y <= 0 ? 0 : Math.min(alto, Math.max(0, BARRA_OFF + y - BARRA_Y));
  if (off !== BARRA_OFF) barraA(off); else BARRA_Y = y;
}, { passive: true });

/* lo nuevo llega quieto: sin esto, la barra de la evaluación se animaba
   desde cero al aparecer la Partida */
function quieto() {
  document.body.classList.add("quieto");
  setTimeout(() => document.body.classList.remove("quieto"), 80);
}

/* Ir a otra pantalla empuja una entrada de historial, sobre la MISMA url para
   que una recarga no dé 404 en GitHub Pages. Así el gesto de volver de
   Android, la flecha del navegador y el "‹" de arriba hacen lo mismo, y un
   gesto de más desde el inicio sale de la app, que es lo correcto. */
function irAPantalla(v) {
  if (v === VISTA) return mostrarVista();
  const de = VISTA;
  /* la entrada ya es de esa pantalla (al recargar en la Partida o el Mes,
     que se abren cuando llegan sus datos, `volverConDatos`): se muestra sin
     empujar otra, o "‹" volvería a la misma pantalla */
  const yaEsta = history.state && history.state.vista === v;
  if (!yaEsta) try { history.pushState({ vista: v, de }, "", location.href); } catch (e) { /* nada */ }
  quieto();
  mostrarVista(v);
  /* en el acto y no en un setTimeout: con la demora se pintaba un cuadro de la
     pantalla nueva en el scroll de la vieja y después saltaba */
  window.scrollTo(0, 0);
}

/* LO QUE TIENE LA PANTALLA, EN SU ENTRADA DEL HISTORIAL (Arreglos,
   "Actualizar lleva siempre al inicio", Juan 9-dic). `history.state`
   sobrevive a recargar: cada pantalla anota acá lo que hace falta para
   volver a pintarla (Aprender su camino y su lado, Armar su tablero), y
   `volverADondeEstaba` (gestos.js) lo lee al arrancar. Solo en su propia
   entrada: una anotación tardía no pisa la de otra pantalla. */
function anotarEnLaEntrada(vista, datos) {
  const st = history.state;
  if (!st || st.vista !== vista) return;
  try { history.replaceState(Object.assign({}, st, datos), "", location.href); } catch (e) { /* nada */ }
  anotarUltima();
}
/* LA ÚLTIMA PANTALLA, AFUERA DEL HISTORIAL (Arreglos, "Actualizar lleva
   siempre al inicio", la parte de la app instalada): abrirla desde el
   ícono después de que Android la mató no trae entrada del historial, así
   que cada pantalla deja la suya (con lo anotado) en `localStorage`, y
   `volverDesdeElIcono` (posicion.js) la lee al arrancar */
function anotarUltima() {
  try { localStorage.setItem("ultimaPantalla", JSON.stringify({ st: history.state || null, t: Date.now() })); } catch (e) { /* incógnito */ }
}

function volver() {
  if (history.state && history.state.vista) history.back();
  else { quieto(); mostrarVista("inicio", { scroll: true }); enfocarLaFila(); }
}

/* AL VOLVER, EL FOCO A LA FILA QUE SE ABRIÓ (v0.153, [PC]; revisor). El "‹"
   que lo tenía ya no se ve, así que el foco caía en <body> y para abrir la
   partida siguiente había que tabear de nuevo desde arriba. Es lo mismo que
   hace la hoja de ajustes con la tuerca. Sin scroll: la pantalla queda donde
   la deja `mostrarVista`. Y no aparece ningún aro si se volvió tocando: el
   navegador lo muestra solo cuando se viene del teclado. */
function enfocarLaFila() {
  const f = document.querySelector(VISTA === "mes" ? "#mesLista > div.sel" : "#partidas > div.sel");
  if (f && f.offsetParent) f.focus({ preventScroll: true });
}

/* El navegador guarda su propia posición de scroll por entrada de historial y
   la restaura al volver, pisando la nuestra. Con "manual" el control es de la
   app. Medido: sin esto, volver devolvía a una posición vieja de otra
   navegación en vez de a donde estabas. */
try { history.scrollRestoration = "manual"; } catch (e) { /* navegador viejo */ }

window.addEventListener("popstate", ev => {
  if (IGNORAR_POP) { IGNORAR_POP = false; return; }
  /* volver de la entrada de la variante a la de su Partida: se cierra la
     variante y la pantalla no se mueve (v0.168, ver `abrirPrueba`) */
  const st = ev.state || {};
  if (PRUEBA && VISTA === "partida" && st.vista === "partida" && !st.prueba) {
    PRUEBA = null; return void pintarRevision();
  }
  quieto();
  mostrarVista((ev.state && ev.state.vista) || "inicio", { scroll: true });
  enfocarLaFila();
});
const log = (...a) => window.LOG.add("·", a.join(" "));

/* envuelve un manejador para que ningún error quede invisible */
const seguro = (donde, fn) => async (...a) => {
  try { return await fn(...a); }
  catch (e) { window.mostrarError(donde, e); estado("Falló: " + (e.message || e)); }
};
/* EL ESTADO Y EL AVISO (v0.120). `estado` es lo que está pasando; `avisar`
   contesta un toque ("esperá que termine…", "las partidas de Chess960…").
   Con `html` se puede marcar un pedazo que solo se ve en el inicio
   (`.deQuien`: qué partida corre, que en la Partida ya se sabe). */
const sinHtml = t => String(t || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
let ULTIMO_ESTADO = "";
const estado = (t, html) => {
  ULTIMO_ESTADO = html ? t : sinHtml(t);
  pintarEstado(ULTIMO_ESTADO);
};
/* en la Partida el estado va en el subtítulo de la barra de título (v0.123),
   en el lugar de la apertura; en el inicio y el Mes, donde estaba */
/* y la apertura se vuelve a medir: si la cabecera se pintó con el estado a la
   vista, se midió el estado, y al vaciarse el renglón no cambia de ancho, así
   que el observador no salta y volvía el "…" (revisor, v0.130) */
const pintarEstado = h => { $("estado").innerHTML = h; $("revEstado").innerHTML = h; ajustarApertura(); };
/* EL AVISO DE UN TOQUE FLOTA ABAJO (v1.27, revisor de UX sobre la v1.9.2).
   Hasta la v1.26 pisaba el renglón del estado, arriba de la lista: con el
   estado vacío nacía ahí en dos renglones en negrita y bajaba Estadísticas y
   la fila recién tocada, y con la lista bajada ni se veía. Ahora es un cartel
   fijo al pie de la ventana (arriba de la barra de los módulos): se lee
   donde esté uno parado, no mueve nada y se va solo a los 4 s, o antes si
   cambia lo que nombra (`borrarAviso`). También se ve en Posiciones, donde
   el renglón del estado no existe y el aviso no lo leía nadie. */
/* Viven en el script clásico (`registro.js`): los toques de antes de que
   arranque el módulo contestan con el mismo cartel. `accion`, un botón
   adentro del aviso: { texto, hacer } ("Parar", que con la lista bajada
   quedaba fuera de la pantalla). */
const avisar = (t, accion) => window.avisar(t, accion);
const borrarAviso = () => window.borrarAviso();
/* "esperá que termine…" con Parar adentro: lo mismo que `#detener` */
const avisarOcupado = () => avisar(QUE_CORRE === "mes" ? "Esperá que termine el mes" : "Esperá que termine la otra",
  { texto: "Parar", hacer: () => $("detener").click() });
let QUE_CORRE = null;
/* La barra se esconde cuando no hay nada corriendo. Antes se quedaba en cero y
   se veía como una franja gris ancha bajo los botones —pendiente abierto desde
   la v26—, que en modo simple es lo primero que se nota. Se muestra con el
   primer progreso() y se va al terminar, no al llegar a cero: un barrido pasa
   por progreso(0) al arrancar cada partida. */
/* LA BARRA ESPERA 300 ms ANTES DE APARECER (v0.111): una partida que ya estaba
   en la caché sale al toque, y mostrar la barra para eso era un parpadeo en el
   inicio justo antes de pasar a la Partida —Juan: "esa pantalla empieza a
   hacer algo y después te lleva a la otra"—. Si sigue corriendo a los 300 ms,
   se muestra. */
let BARRA_T = null;
const progreso = f => {
  $("progreso").style.width = Math.round(f * 100) + "%";
  if ($("barra").classList.contains("oculto") && !BARRA_T)
    BARRA_T = setTimeout(() => { BARRA_T = null; $("barra").classList.remove("oculto"); }, 300);
};
const esconderBarra = () => {
  clearTimeout(BARRA_T); BARRA_T = null;
  $("barra").classList.add("oculto");
  $("progreso").style.width = "0%";
};

/* ============ caché de evaluaciones (IndexedDB) ============
   Guarda las evaluaciones del motor, no los veredictos. La clave
   (`claveCache`, con `MOTOR_VER`) vive en el bloque puro: la nube usa la
   misma. */
const POS_CACHE = "pos|";
const cache = {
  db: null, roto: false, aciertos: 0, fallos: 0,
  async abrir() {
    if (this.db || this.roto) return this.db;
    try {
      this.db = await new Promise((ok, no) => {
        const r = indexedDB.open("analizador", 1);
        r.onupgradeneeded = () => {
          if (!r.result.objectStoreNames.contains("evs"))
            r.result.createObjectStore("evs", { keyPath: "clave" });
        };
        r.onsuccess = () => ok(r.result);
        r.onerror = () => no(r.error || new Error("no se pudo abrir"));
        r.onblocked = () => no(new Error("base bloqueada por otra pestaña"));
      });
    } catch (e) {
      this.roto = true;
      window.LOG.add("!", "sin caché: " + (e.message || e));
    }
    return this.db;
  },
  clave: claveCache,
  async _tx(modo, fn) {
    const db = await this.abrir();
    if (!db) return null;
    return new Promise((ok, no) => {
      const t = db.transaction("evs", modo);
      const p = fn(t.objectStore("evs"));
      p.onsuccess = () => ok(p.result);
      p.onerror = () => no(p.error);
    });
  },
  async leer(id, prof, variante) {
    try {
      const v = await this._tx("readonly", s => s.get(this.clave(id, prof, variante)));
      if (v && v.evs) { this.aciertos++; return v; }
    } catch (e) { window.LOG.add("!", "caché leer: " + (e.message || e)); }
    this.fallos++;
    return null;
  },
  /* una entrada que ya trae su clave: la que llega de la nube (v1.18) */
  async poner(clave, datos) {
    try { await this._tx("readwrite", s => s.put(Object.assign({}, datos, { clave, fecha: Date.now() }))); }
    catch (e) { window.LOG.add("!", "caché poner: " + (e.message || e)); }
  },
  async guardar(id, prof, variante, datos) {
    try {
      await this._tx("readwrite", s => s.put(
        Object.assign({ clave: this.clave(id, prof, variante), fecha: Date.now() }, datos)));
    } catch (e) { window.LOG.add("!", "caché guardar: " + (e.message || e)); }
  },
  /* Todas las claves de una, para no leerlas una vez por partida. Con ellas se
     puede saber si una partida está analizada a OTRA profundidad: no sirve para
     mezclar —números de distinta profundidad no se comparan (§5.3)— pero sí
     para avisar que existen y que por eso no aparecen. */
  async claves() {
    try { return (await this._tx("readonly", s => s.getAllKeys()) || []).filter(k => !String(k).startsWith(POS_CACHE)); }
    catch (e) { return []; }
  },
  async contar() {
    try {
      const todo = await this._tx("readonly", s => s.count()) || 0;
      return todo - (await this._tx("readonly", s => s.count(IDBKeyRange.bound(POS_CACHE, POS_CACHE + "\uffff"))) || 0);
    } catch (e) { return 0; }
  },
  /* LAS POSICIONES SUELTAS (v1.13): cada posición se guarda apenas el motor
     la termina, para que irse a otra app no tire el trabajo. Android congela
     la pestaña y a los pocos minutos la cierra: al volver se recarga y la
     partida a medio analizar se perdía entera. Ahora, al volver a pedirla,
     las posiciones que ya estaban salen de acá y el motor sigue desde ahí.
     Viven en el mismo almacén que las partidas, con la clave empezando en
     "pos|" (y `claves`/`contar` no las cuentan): así no hace falta subir la
     versión de la base, que con una pestaña vieja abierta queda bloqueada.
     Se borran al terminar la tanda; las de un análisis que no se retomó se
     tiran a la semana. Solo con memoria limpia (§4.1): ahí cada posición da
     lo mismo analizada sola que en la tanda, así que retomar no cambia
     ninguna cifra. */
  async posLeer(claves) {
    const res = new Map();
    try {
      const db = await this.abrir();
      if (!db || !claves.length) return res;
      await new Promise((ok, no) => {
        const t = db.transaction("evs", "readonly"), st = t.objectStore("evs");
        const viejo = Date.now() - 7 * 864e5;
        for (const k of claves) st.get(k).onsuccess = ev => {
          const v = ev.target.result;
          if (v && v.ev && v.fecha > viejo) res.set(k, v.ev);
        };
        t.oncomplete = ok; t.onerror = () => no(t.error);
      });
    } catch (e) { window.LOG.add("!", "caché posiciones: " + (e.message || e)); }
    return res;
  },
  posGuardar(clave, ev) {
    this._tx("readwrite", s => s.put({ clave, fecha: Date.now(), ev }))
      .catch(e => window.LOG.add("!", "caché posición: " + (e.message || e)));
  },
  async posLimpiar(claves) {
    try {
      const db = await this.abrir();
      if (!db) return;
      await new Promise(ok => {
        const t = db.transaction("evs", "readwrite"), st = t.objectStore("evs");
        for (const k of claves) st.delete(k);
        /* y las de análisis abandonados hace más de una semana */
        const viejo = Date.now() - 7 * 864e5;
        st.openCursor(IDBKeyRange.bound(POS_CACHE, POS_CACHE + "\uffff")).onsuccess = ev => {
          const c = ev.target.result;
          if (!c) return;
          if (!(c.value.fecha > viejo)) c.delete();
          c.continue();
        };
        t.oncomplete = ok; t.onerror = ok;
      });
    } catch (e) { /* se borran la próxima */ }
  },
  async borrarTodo() {
    try { await this._tx("readwrite", s => s.clear()); } catch (e) {}
  }
};

/* UN PLAZO QUE NO CUENTA EL TIEMPO CONGELADO (v1.13). Con la app en segundo
   plano Android congela la pestaña: los Workers y los temporizadores se
   paran juntos. Un `setTimeout` de 120 s cuenta el reloj de pared, así que
   al volver después de dos minutos vencía en el acto y daba por muerto a un
   motor que estaba bien ("el motor 3 no respondió", Juan, 30-nov, a los
   652 s). Acá se suma de a un segundo, y un salto grande entre dos vueltas
   —la pestaña estuvo congelada— cuenta como mucho dos. Si la pestaña sigue
   viva en segundo plano (el sonido de `pedirPantalla`), cuenta normal: un
   motor colgado de verdad se detecta igual. Devuelve con qué cancelarlo. */
function plazoActivo(ms, alVencer) {
  let usado = 0, antes = performance.now();
  const t = setInterval(() => {
    const ahora = performance.now();
    usado += Math.min(ahora - antes, 2000);
    antes = ahora;
    if (usado >= ms) { clearInterval(t); alVencer(); }
  }, 1000);
  return () => clearInterval(t);
}

/* ============ motor ============
   Antes era un objeto único. Ahora es una clase y hay varios: las posiciones
   de una partida son independientes entre sí, así que se reparten. */
class Motor {
  constructor(i) { this.i = i; this.w = null; this.oyentes = []; this.gos = 0; this.vuelo = null; this.cola = []; this.pendientes = new Map(); }

  async arrancar(hash) {
    if (this.w) return;
    const t0 = performance.now();
    this.w = new Worker("./stockfish-18-lite-single.js");
    this.w.onerror = e => window.mostrarError("motor " + this.i, e.message || "falló el worker");
    this.w.onmessage = ev => {
      const d = ev.data;
      this.recibir(typeof d === "string" ? d : String((d && d.data) || d));
    };
    await new Promise((ok, no) => {
      const fn = s => { if (s.startsWith("uciok")) { quitar(); clearInterval(p); soltar(); ok(); } };
      const quitar = () => { const i = this.oyentes.indexOf(fn); if (i >= 0) this.oyentes.splice(i, 1); };
      this.oyentes.push(fn);
      this.w.postMessage("uci");
      const p = setInterval(() => { if (this.w) this.w.postMessage("uci"); }, 700);
      const soltar = plazoActivo(120000, () => { quitar(); clearInterval(p); no(new Error("el motor " + this.i + " no arrancó")); });
      /* apagado mientras arrancaba (`pool.reiniciar`): se corta acá y no
         sigue mandando "uci" a un Worker que ya no está */
      this._parar = () => { quitar(); clearInterval(p); soltar(); no(new Error("motor apagado")); };
    });
    this._parar = null;
    /* la tabla del motor. Con la memoria limpiándose en cada posición puede no
       servir de nada: es justo lo que mide el barrido. */
    this.w.postMessage("setoption name Hash value " + (hash || 16));
    window.LOG.add("·", `motor ${this.i} arrancó en ${Math.round(performance.now() - t0)} ms`);
  }

  /* UN PEDIDO ADENTRO DEL MOTOR POR VEZ (v1.26; revisor de código, 2-dic, y
     de ajedrez, 3-dic). Antes cada pedido tomaba el primer "bestmove" que
     llegaba: tras Parar los motores seguían con la posición que tenían, y
     el pedido siguiente —otra partida, la misma de nuevo, una jugada
     probada— se quedaba con esa respuesta y las cifras quedaban corridas un
     lugar, guardadas en la caché para siempre. Y no alcanza con contar: el
     Stockfish del repo ejecuta "position" y "ucinewgame" en el acto y solo
     encola "go" y "setoption" (`function i` del envoltorio), así que con
     dos pedidos encimados el primero en salir de la cola piensa la posición
     del último (medido: B contestó la jugada de C), un "ucinewgame" a mitad
     de búsqueda cambia la cifra de la que corre, y un "go" que llega
     mientras piensa puede colgar el motor para siempre. Ahora nada sale
     hacia el motor mientras uno piensa: lo demás espera en `cola` y sale
     al llegar su "bestmove". `vuelo` es el número del que está adentro, y
     cada línea es de ese pedido. */
  enviar(m) { this.encolar({ msgs: [m] }); }
  multiPV(n) { this.enviar("setoption name MultiPV value " + n); }
  encolar(p) { this.cola.push(p); this.despachar(); }
  despachar() {
    while (this.vuelo === null && this.cola.length && this.w) {
      const p = this.cola.shift();
      p.msgs.forEach(m => this.w.postMessage(m));
      if (p.n) this.vuelo = p.n;
    }
  }
  recibir(s) {
    const de = this.vuelo, fin = s.startsWith("bestmove");
    if (fin) this.vuelo = null;
    this.oyentes.slice().forEach(f => f(s, de));
    if (fin) this.despachar();
  }

  /* corta todos los pedidos pendientes (Parar): cada uno se rechaza con
     "cancelado". Los que esperan en la cola se sacan sin más; al que está
     adentro se le manda "stop", para que el motor lo suelte en el acto en
     vez de pensarlo hasta el final. Lo que conteste al "stop" es una cifra
     a medio pensar del pedido cortado: nadie la escucha ni se guarda. */
  cortar() { [...this.pendientes.values()].forEach(c => c()); }

  terminar() {
    this.apagado = true;
    if (this._parar) this._parar();
    if (this.w) { this.w.terminate(); this.w = null; this.oyentes = []; }
    this.cola = []; this.vuelo = null;
  }

  /* `movs` (v1.1, Posiciones): las jugadas desde `fen`, para que el motor
     vea la historia; el análisis no las pasa */
  /* `buscar` (la apertura de Posiciones, 7-dic): solo entre esas jugadas
     (`searchmoves`), y devuelve además todas las líneas en `lineas`, sin
     tocar lo que lee el análisis (la nube lee igual) */
  /* `alInfo` (v1.41, la barra en vivo): cada cifra provisional, con su
     profundidad, mientras piensa. Es solo para mirar: lo que se devuelve es
     lo de siempre, a la profundidad pedida. */
  /* `tope` (Jugar con reloj, etapa 4): milisegundos como mucho, además de
     la profundidad (`go depth N movetime T`): para en lo que llegue antes */
  analizar(fen, prof, limpiar, movs, buscar, alInfo, tope) {
    const n = ++this.gos;
    return new Promise((ok, no) => {
      /* la lectura, en el bloque puro: la nube lee igual (`lectorDelMotor`) */
      const lee = lectorDelMotor();
      const fn = (s, de) => {
        if (de !== n) return;
        if (s.startsWith("bestmove")) { fin(); ok(buscar ? { ...lee.fin(s), lineas: lee.lineas() } : lee.fin(s)); }
        else {
          const q = lee.info(s);
          if (q && alInfo) alInfo(q);
        }
      };
      const quitar = () => { const i = this.oyentes.indexOf(fn); if (i >= 0) this.oyentes.splice(i, 1); };
      const fin = () => { quitar(); soltar(); this.pendientes.delete(n); };
      const p = { n, msgs: (limpiar ? ["ucinewgame"] : []).concat(
        "position fen " + fen + (movs && movs.length ? " moves " + movs.join(" ") : ""), "go depth " + prof + (tope ? " movetime " + Math.round(tope) : "") + (buscar ? " searchmoves " + buscar.join(" ") : "")) };
      /* el que no salió se saca de la cola; al que piensa, "stop" (el plazo
         vencido también: si no, lo seguiría pensando y atrasaría al resto) */
      const abandonar = error => {
        fin();
        const k = this.cola.indexOf(p);
        if (k >= 0) this.cola.splice(k, 1);
        else if (this.vuelo === n && this.w) this.w.postMessage("stop");
        no(error);
      };
      const soltar = plazoActivo(120000, () => abandonar(new Error("el motor " + this.i + " no respondió")));
      this.pendientes.set(n, () => abandonar(new Error("cancelado")));
      this.oyentes.push(fn);
      this.encolar(p);
    });
  }
}

const pool = {
  motores: [], mpv: null, hash: null,
  async asegurar(n, multipv, hash) {
    if (hash && this.hash !== null && hash !== this.hash) this.reiniciar();
    this.hash = hash || 16;
    /* CADA MOTOR GUARDA SU ARRANQUE (`listo`) y se lo espera siempre, no solo
       quien lo creó (v1.14): desde que los motores se prenden al abrir la app
       (`prenderMotores`), un análisis puede pedirlos mientras todavía
       arrancan, y sin esperar le mandaba la posición antes que el Hash. Uno
       que no arranca sale de la lista, para que el próximo pedido lo vuelva a
       crear en vez de heredar la falla. */
    for (let i = this.motores.length; i < n; i++) {
      const m = new Motor(i + 1);
      m.listo = m.arrancar(this.hash).catch(e => {
        if (m.apagado) return;
        m.terminar();
        const k = this.motores.indexOf(m);
        if (k >= 0) this.motores.splice(k, 1);
        throw e;
      });
      this.motores.push(m);
    }
    await Promise.all(this.motores.slice(0, n).map(m => m.listo));
    if (multipv !== this.mpv) {
      this.motores.forEach(m => m.multiPV(multipv));
      this.mpv = multipv;
    }
    return this.motores.slice(0, n);
  },
  /* Parar (v1.26): cada motor suelta lo que pensaba */
  cortar() { this.motores.forEach(m => m.cortar()); },
  /* apaga todo y arranca de cero: sin esto, una corrida hereda la memoria de
     la anterior y las comparaciones de velocidad no valen nada */
  reiniciar() {
    this.motores.forEach(m => m.terminar());
    this.motores = []; this.mpv = null; this.hash = null;
  }
};

/* PRENDER LOS MOTORES AL ABRIR LA APP (v1.14, "Velocidad del análisis").
   Cada motor carga el WASM de 7 MB al arrancar, y en el celu de Juan eso
   tarda de 0,4 a 2,9 s (casi siempre ~2: registros del 20-nov al 1-dic),
   que antes se pagaban al tocar la primera partida. Se arrancan cuando la
   página terminó de cargar y el navegador está libre, con la cantidad y el
   Hash de la pantalla y MultiPV 2, que es el del análisis (si pide otro, lo
   cambia `asegurar`). No frena nada de lo que se dibuja: el WASM se compila
   dentro de cada Worker. Si alguien pide motores antes, `asegurar` ya los
   crea y acá no se hace nada. */
function prenderMotores() {
  const arrancar = () => {
    if (pool.motores.length) return;
    const n = +$("motores").value || 1, hash = +$("hashMotor").value || 16;
    pool.asegurar(n, 2, hash).catch(e => window.LOG.add("!", "motores al abrir: " + (e.message || e)));
  };
  const libre = () => window.requestIdleCallback ? requestIdleCallback(arrancar, { timeout: 2000 }) : setTimeout(arrancar, 500);
  if (document.readyState === "complete") libre();
  else window.addEventListener("load", libre, { once: true });
}
prenderMotores();

let CANCELAR = false;
/* Hay trabajo del motor en curso. Lo pone `ocupado()` y lo mira el tablero para
   no abrir una variante en el medio de un análisis. */
let TRABAJANDO = false;

/* Evalúa una lista de posiciones con el grupo de motores. */
async function evaluarPosiciones(fens, prof, onProg, opc = {}) {
  const pedidos = opc.motores || +$("motores").value || 1;
  const n = Math.max(1, Math.min(pedidos, fens.length));
  const hash = opc.hash || +$("hashMotor").value || 16;
  const mpv = typeof opc.multipv === "number" ? opc.multipv : 2;
  const motores = await pool.asegurar(n, mpv, hash);
  const tiempos = [];
  const t0 = performance.now();
  /* retomar lo que quedó de un análisis cortado (ver `cache.posLeer`). La
     clave lleva todo lo que puede cambiar la evaluación de una posición. */
  const retomar = !!(opc.retomar && opc.limpiar);
  const claveDe = fen => `${POS_CACHE}${fen}|d${prof}|m${mpv}|h${hash}|${MOTOR_VER}`;
  const claves = retomar ? fens.map(claveDe) : [];
  const previas = retomar ? await cache.posLeer(claves) : new Map();
  const evs = await repartir(fens, motores, async (m, fen, i) => {
    /* lo que se pide a demanda (la variante, las tres mejores) no es parte
       del trabajo que se paró: `CANCELAR` sigue prendido hasta el próximo
       `ocupado(true)`, y las dejaba en "No se pudo: cancelado" para toda la
       sesión (revisor de ajedrez, v1.26) */
    if (CANCELAR && !opc.aDemanda) throw new Error("cancelado");
    let ev = previas.get(claves[i]);
    if (!ev) {
      const t = performance.now();
      ev = await m.analizar(fen, prof, opc.limpiar, undefined, undefined,
                            opc.alInfo ? q => opc.alInfo(i, q) : undefined);
      tiempos.push(performance.now() - t);
      if (retomar) cache.posGuardar(claves[i], ev);
    }
    /* cada posición apenas sale, para ver la partida a medias (v1.17) */
    if (opc.alEvaluar) opc.alEvaluar(i, ev);
    return ev;
  }, onProg, opc);
  if (retomar) cache.posLimpiar(claves);
  if (previas.size) window.LOG.add("·", `retomado: ${previas.size} de ${fens.length} posiciones ya estaban`);
  window.LOG.add("·", `${fens.length} posiciones a profundidad ${prof} en ` +
    `${Math.round(performance.now() - t0)} ms · ${n} motores · ` +
    `${opc.bloques ? "bloques" : "salteado"} · MultiPV ${opc.multipv || 2}` +
    `${opc.limpiar ? " · memoria limpia" : ""} · Hash ${hash} · ` +
    `mediana ${Math.round(mediana(tiempos))} ms por posición`);
  return evs;
}

/* El dial del usuario, leído del DOM igual que MODO(). El bloque de análisis no
   puede leerlo solo: es puro a propósito, así que lo recibe por parámetro. */
const MATE_VISTA = () => +$("mateVista").value || MATE_A_LA_VISTA;

/* ============ aperturas ============ */
let LIBRO = null;
/* SE PIDE UNA SOLA VEZ (v0.176): `buscar` lo arranca sin esperarlo, en
   paralelo con las partidas, porque desde la v0.175 la lista del inicio lo
   necesita para la precisión y bajarlo recién ahí (~1 MB) la demoraba con
   datos móviles. Quien llegue mientras baja espera la misma promesa, en vez
   de pedirlo de nuevo. */
let LIBRO_PEDIDO = null;
/* LO QUE JUEGA LA GENTE (etapa del Explorador): `gente.json`, casi 1 MB
   comprimido, se baja la primera vez que se entra a Aprender, o que se abre
   un link de Posiciones con `gente=si` (v1.62), y no al abrir la app; queda
   en memoria la sesión. Si falla, la tabla sigue con lo tuyo y lo dice el
   renglón de la gente, y el rival juega por su cuenta; se vuelve a probar
   al volver a entrar a Aprender. Vive acá y no en `explorador.js` porque
   el link de Posiciones se abre al arrancar, antes de ese pedazo. */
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
    else if (VISTA === "posicion") pintarPosicion();
  })();
}
function cargarLibro() {
  if (LIBRO) return Promise.resolve(LIBRO);
  return LIBRO_PEDIDO = LIBRO_PEDIDO || (async () => {
    try {
      const d = await (await fetch("./aperturas.json")).json();
      LIBRO = { pos: new Set(d.posiciones), nombres: d.nombres, lista: d.posiciones };
    } catch (e) {
      window.LOG.add("!", "sin libro de aperturas: " + (e.message || e));
      LIBRO = { pos: new Set(), nombres: {} };
    }
    return LIBRO;
  })();
}

/* ============ análisis de una partida ============ */

/* Qué jugadas merecen una segunda mirada más profunda. Se calcula sobre el
   barrido, así que el umbral es generoso a propósito: es más barato mirar de
   más que perderse una. */
function esSospechosa(f) {
  return f.perdida >= 1 || f.cat === "omision" || f.cat === "grave";
}

/* Barrido a 13 y revisión a la profundidad elegida.
   Las cifras del resumen quedan TODAS a 13: mezclar profundidades en una misma
   mediana sería exactamente lo que prohíbe §D regla 11. Lo profundo se guarda
   aparte, por jugada, como segunda opinión sobre las sospechosas. */
async function analizarConBarrido(jugadas, fens, prof, libro, onProg, opc, tiempos) {
  const evs = await evaluarPosiciones(fens, 13, (h, t) => onProg(h, t, "barrido"), opc);
  const d = derivarFilas(jugadas, fens, evs, libro, 0, $("modo").value, tiempos, MATE_VISTA());

  const sospechosas = d.filas.map((f, i) => i).filter(i => esSospechosa(d.filas[i]));
  const necesarias = new Set();
  sospechosas.forEach(i => { necesarias.add(i); necesarias.add(i + 1); });
  const idx = [...necesarias].sort((a, b) => a - b);
  window.LOG.add("·", `barrido: ${sospechosas.length} jugadas sospechosas de ${d.filas.length}, ` +
    `${idx.length} posiciones a revisar de ${fens.length}`);

  let revisadas = 0;
  if (idx.length && prof > 13) {
    const hondas = await evaluarPosiciones(idx.map(i => fens[i]), prof,
      (h, t) => onProg(h, t, "revisión"), opc);
    const mapa = new Map(idx.map((i, k) => [i, hondas[k]]));
    for (const i of sospechosas) {
      if (!mapa.has(i) || !mapa.has(i + 1)) continue;
      const sub = derivarFilas([jugadas[i]], [fens[i], fens[i + 1]],
        [mapa.get(i), mapa.get(i + 1)], libro, i, "critico", null, MATE_VISTA(),
        jugadas[i - 1] || null).filas[0];
      d.filas[i].rev = { prof, perdida: sub.perdida, cat: sub.cat };
      revisadas++;
    }
  }
  return { filas: d.filas, apertura: d.apertura, evs, revisadas, profBase: 13 };
}

/* MultiPV híbrido: una pasada entera con MultiPV 1, y una segunda pasada con
   MultiPV 2 SOLO donde puede haber Genial, que es donde el usuario jugó la
   primera opción del motor. De la segunda pasada se toma únicamente la segunda
   mejor jugada: la evaluación y la mejor jugada quedan siempre las de la
   pasada de MultiPV 1, así que todas las posiciones se miden igual. */
async function analizarHibrido(jugadas, fens, prof, onProg, opc) {
  const evs = await evaluarPosiciones(fens, prof,
    (h, t) => onProg(h, t, "MultiPV 1"), Object.assign({}, opc, { multipv: 1 }));
  const idx = [];
  for (let i = 0; i < jugadas.length; i++) {
    const j = jugadas[i];
    if (evs[i] && evs[i].mejor === j.from + j.to + (j.promotion || "")) idx.push(i);
  }
  window.LOG.add("·", `híbrido: ${idx.length} posiciones de ${fens.length} necesitan la segunda`);
  if (idx.length) {
    const seg = await evaluarPosiciones(idx.map(i => fens[i]), prof,
      (h, t) => onProg(h, t, "segunda opinión"), Object.assign({}, opc, { multipv: 2 }));
    idx.forEach((i, k) => { evs[i].segunda = seg[k] ? seg[k].segunda : null; });
  }
  return { evs, extra: idx.length };
}

async function analizarPartida(pgn, prof, id, onProg, opc = {}) {
  const { cab, jugadas, fens, cadencia, tiempos, quedan, reloj, clk } = prepararPartida(pgn, opc.rules);
  const libro = await cargarLibro();
  const vte = variante(opc);
  const prog = (h, t, fase) => { if (onProg) onProg(h, t, fase); };

  const MODO = () => $("modo").value;
  const guardado = opc.sinCache ? null : await cache.leer(id, prof, vte);
  if (guardado && guardado.evs && guardado.evs.length === fens.length) {
    window.LOG.add("·", `caché: ${id} a profundidad ${prof}${vte ? " (" + vte + ")" : ""}`);
    prog(fens.length, fens.length, "caché");
    const d = derivarFilas(jugadas, fens, guardado.evs, libro, 0, MODO(), tiempos, MATE_VISTA());
    (guardado.revs || []).forEach(r => { if (d.filas[r.i]) d.filas[r.i].rev = r.rev; });
    return { filas: d.filas, cab, apertura: d.apertura, id, deCache: true,
             jugadas, fens, cadencia, tiempos, quedan, reloj, clk, evs: guardado.evs, revs: guardado.revs || [],
             profBase: guardado.profBase || prof, revisadas: (guardado.revs || []).length };
  }
  if (guardado) window.LOG.add("!", "caché descartada por largo distinto en " + id);

  /* cada posición se guarda al salir, para retomar si se corta (v1.13) */
  opc = Object.assign({}, opc, { retomar: true });
  let r;
  if (opc.barrido && prof > 13) {
    r = await analizarConBarrido(jugadas, fens, prof, libro, prog, opc, tiempos);
  } else if (opc.multipv === "hibrido") {
    const h = await analizarHibrido(jugadas, fens, prof, prog, opc);
    const d = derivarFilas(jugadas, fens, h.evs, libro, 0, $("modo").value, tiempos, MATE_VISTA());
    r = { filas: d.filas, apertura: d.apertura, evs: h.evs, revisadas: h.extra, profBase: prof };
  } else {
    /* LA PARTIDA A MEDIAS (v1.17): con `opc.alParcial`, cada vez que una
       jugada tiene sus dos evaluaciones (la de antes y la de después) se arman
       las filas que se completaron, en orden, y se avisa. Es solo para
       mirar: lo que se guarda y se devuelve sale de `derivarFilas` de una vez,
       como siempre. El barrido y el híbrido no lo tienen: ahí las filas
       cambian después de la primera pasada. */
    let alEvaluar = null;
    if (opc.alParcial) {
      const evsP = new Array(fens.length), filasP = [];
      let apP = "";
      const avisar = () => opc.alParcial({ filas: filasP, apertura: apP, evs: evsP,
                                           cab, jugadas, fens, cadencia, tiempos, quedan, reloj, clk });
      alEvaluar = (i, ev) => {
        evsP[i] = ev;
        /* la posición ya tiene su cifra: la barra en vivo de una pendiente
           pasa a firme aunque la jugada siga esperando la otra (v1.43) */
        if (opc.alPosicion) opc.alPosicion(i);
        const a = filasP.length;
        let b = a;
        while (b < jugadas.length && evsP[b] && evsP[b + 1]) b++;
        if (b === a) return;
        const d = derivarTramo(jugadas, fens, evsP, libro, a, b, MODO(), tiempos, MATE_VISTA());
        filasP.push(...d.filas);
        if (d.apertura) apP = d.apertura;
        avisar();
      };
      avisar();
    }
    const evs = await evaluarPosiciones(fens, prof, (h, t) => prog(h, t, "análisis"),
                                        alEvaluar ? Object.assign({}, opc, { alEvaluar }) : opc);
    const d = derivarFilas(jugadas, fens, evs, libro, 0, $("modo").value, tiempos, MATE_VISTA());
    r = { filas: d.filas, apertura: d.apertura, evs, revisadas: 0, profBase: prof };
  }
  if (!opc.sinCache) {
    const revs = r.filas.map((f, i) => f.rev ? { i, rev: f.rev } : null).filter(Boolean);
    await cache.guardar(id, prof, vte,
      { evs: r.evs, n: r.evs.length, profBase: r.profBase, revs });
  }
  return { filas: r.filas, cab, apertura: r.apertura, id, deCache: false,
           jugadas, fens, cadencia, tiempos, quedan, reloj, clk, evs: r.evs,
           revs: r.filas.map((f, i) => f.rev ? { i, rev: f.rev } : null).filter(Boolean),
           profBase: r.profBase, revisadas: r.revisadas };
}

/* La mejor jugada viene del motor en UCI ("b8a5"), que no se lee. Para pasarla
   a la notación de la partida hace falta la posición ANTERIOR: la fila i guarda
   el FEN de después, así que la de antes es la de la fila i-1, y para la primera
   es el arranque de la partida. Si algo no cuadra se muestra el UCI crudo antes
   que nada. */
/* Un UCI del motor pasado a notación, en la posición que se le diga. Desde la
   v0.67 hacen falta DOS posiciones —la de antes para la mejor, la de después
   para la respuesta del rival— así que la cuenta vive en un solo lado. */
function sanDeUci(fen, uci) {
  if (!fen || !uci || uci.length < 4) return null;
  try {
    const m = new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4),
                                    promotion: uci[4] || undefined });
    return m ? m.san : null;
  } catch (e) { return null; }
}

function sanDeLaMejor(i) {
  const f = R.filas[i];
  if (!f || !f.mejor || f.mejor.length < 4) return "—";
  try {
    const j = new Chess(i > 0 ? R.filas[i - 1].fen : (R.cab.FEN || undefined));
    const m = j.move({ from: f.mejor.slice(0, 2), to: f.mejor.slice(2, 4),
                       promotion: f.mejor[4] || undefined });
    return m ? m.san : f.mejor;
  } catch (e) { return f.mejor; }
}

