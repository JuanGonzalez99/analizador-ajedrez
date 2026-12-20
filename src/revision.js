/* ============ revisión de una partida ============ */
/* Girar al costado del tablero (v0.114): a la vista mientras dura la apertura
   —las jugadas de libro, y como mínimo las dos primeras de cada lado, por si la
   partida sale del libro enseguida— y después solo en la hoja de la compu o
   en la fila. Se ubica pegado a la fila 1, del lado de afuera de las
   casillas; el SVG mide 8 casillas más dos márgenes, y la escala sale de su
   ancho en pantalla. */
const JUGADAS_GIRAR = 4;
/* ¿Sobra alto para bajar la curva debajo del tablero? (v0.135, ver el CSS de
   `.curvaAbajo`). Las mismas cuentas que `--ladoTab`: el lado que pide el alto
   menos los 62 de la curva (16 de aire y 46 de curva) contra el que deja el
   ancho. `innerWidth` y no `clientWidth`, porque el CSS usa 100vw. */
function ubicarCurva() {
  const z = $("zonaRevision");
  const vw = window.innerWidth, vh = window.innerHeight;
  const panel = Math.min(480, Math.max(340, 340 + (vw - 1000) * .364));
  const porAlto = vh - 48 - (z.classList.contains("sinEvalH") ? 64 : 76) - 62;
  /* el riel de la compu (v1.10) se come 104 del ancho, como en `--ladoTab` */
  const riel = barraFija() ? 104 : 0;
  /* A 1920, LA PARTIDA EN TRES COLUMNAS (v1.24, ver el CSS de `.tresCol`).
     Lo que queda al costado del tablero —que ahí lo manda solo el alto—
     entre el riel (o los 14 sin riel) y 24 al borde derecho, con 32 de la
     casilla a la planilla: si entran planilla, 24 y 400 de análisis, va. */
  const ancha = window.matchMedia(CORTE_ANCHO).matches;
  const evalH = z.classList.contains("sinEvalH") ? 64 : 76;
  const ladoAlto = Math.max(360, Math.min(vh - 48 - evalH, 1000));
  /* con la barra vertical (la forma "barra") la columna del tablero suma la
     barra y su hueco de 8 (el `gap` de `.revtab`). La barra misma y no "la
     fila menos el SVG": mientras el tablero se redibuja el SVG mide otra
     cosa, y con eso las tres columnas se prendían y apagaban adentro del
     ResizeObserver del tablero ("ResizeObserver loop", v1.24) */
  const eb = $("evalbar"), bw = eb && eb.getClientRects().length ? eb.getBoundingClientRect().width : 0;
  const barra = bw ? bw + 8 : 0;
  const plan = $("lateral").classList.contains("sinReloj") ? 256 : 368;
  /* redondeada: a 1920×1080 con la barra vertical y reloj faltaban 0,3 px
     del margen del SVG, y por eso volvía el panel de pestañas */
  const areaCon = l => Math.round(vw - (riel || 14) - 24 - barra - l - (32 - l * 15 / 366));
  /* SI FALTAN HASTA 8 PX, LOS DA EL TABLERO (revisor, v1.24): con la barra
     vertical de 36, la de fábrica, a 1920×1080 con reloj faltaban 4. Menos
     del 1 % del tablero no se ve; más no: el tablero lo manda el alto */
  let lado3 = ladoAlto;
  const falta = plan + 24 + 400 - areaCon(ladoAlto);
  if (falta > 0 && falta <= 8) lado3 = ladoAlto - Math.ceil(falta / (1 - 15 / 366));
  const area = areaCon(lado3);
  const tres = ancha && !z.classList.contains("solaTira") && area >= plan + 24 + 400;
  z.classList.toggle("tresCol", tres);
  z.style.setProperty("--ladoTres", tres && lado3 < ladoAlto ? lado3 + "px" : "");
  z.style.setProperty("--colPl", tres ? plan + "px" : "");
  z.style.setProperty("--colAn", tres ? Math.min(480, area - plan - 24) + "px" : "");
  z.classList.toggle("curvaAbajo", ancha && !tres &&
    porAlto >= Math.min(vw - panel - 120 - riel, 1000));
  ubicarAlts();
  altoCurva();
}
/* LA CURVA DE LAS TRES COLUMNAS TOMA EL ALTO QUE SOBRA (v1.24): de su
   techo al pie de las casillas, menos el Resumen y sus 16, entre 48 y 200.
   Se mide contra el pie de la jugada y no contra lo que mida la tarjeta de
   cada una: la cabecera de la jugada tiene alto fijo (renglones reservados
   de la explicación y de las tres mejores), así la curva no salta. Se
   llama al ubicar (cada jugada y cada cambio de ventana), al pintar las
   tres mejores y al terminar el Resumen. NO con un ResizeObserver sobre la
   cabecera: el del tablero cambia esas cajas en el mismo cuadro y, como
   son menos profundas, el navegador tira "ResizeObserver loop" (que prende
   el diagnóstico). */
function altoCurva() {
  const z = $("zonaRevision"), c = $("curva"), sv = $("tablero").querySelector("svg.tab");
  if (!z.classList.contains("tresCol")) { z.style.removeProperty("--altRes"); return z.style.removeProperty("--altCurva"); }
  const rc = c.getBoundingClientRect(), s = sv && sv.getBoundingClientRect();
  if (!rc.height || !s || !s.width) return;
  const pie = s.bottom - s.width * 15 / 366, ra = $("resAncho");
  /* `scrollHeight`: lo que mide entero, aunque ya esté topado */
  const res = ra.offsetHeight ? ra.scrollHeight + 16 : 0;
  const alto = Math.round(Math.max(48, Math.min(200, pie - rc.top - res)));
  if (z.style.getPropertyValue("--altCurva") !== alto + "px") z.style.setProperty("--altCurva", alto + "px");
  /* y si con la curva en 48 el Resumen igual se pasa del pie de las
     casillas, toma lo que queda y scrollea (revisor, v1.24) */
  const lugar = Math.floor(pie - rc.top - alto - 16);
  if (res && res - 16 > lugar) z.style.setProperty("--altRes", lugar + "px");
  else z.style.removeProperty("--altRes");
  marcarMas(ra);
}
/* LAS TRES MEJORES BAJAN DEBAJO DE LA CURVA SI ENTRAN ENTERAS (v0.150, lavado
   de cara del revisor, v0.135: con la curva abajo sobraban ~175 px al pie del
   tablero a 1000×900). Solo si lo que queda entre el pie de la curva y el de la
   ventana alcanza para la caja entera —135 de alto, fijo, más 16 arriba y 16
   abajo—; si no, se quedan en el panel como siempre. Por DOM y no por CSS: en
   el panel viven adentro de la lista. La curva no se mueve por esto (está
   arriba de la caja), así que la condición no oscila. Con la vista escondida
   no se mide nada y se deja como estaba. */
const ALTS_ALTO = 135;
function ubicarAlts() {
  const z = $("zonaRevision"), a = $("alts"), c = $("curva");
  let abajo = false;
  if (z.classList.contains("curvaAbajo")) {
    const rc = c.getBoundingClientRect(), rz = z.getBoundingClientRect();
    if (!rc.height) return;
    abajo = window.innerHeight - 8 - (rc.bottom - rz.top) >= ALTS_ALTO + 32;
  }
  z.classList.toggle("altsAbajo", abajo);
  /* abajo va detrás de Mejor y no de la curva: en la grilla tiene su lugar
     fijo, y así el Tab la toma antes que la lista (v0.182). En la compu, si
     no bajan, van ADENTRO de la cabecera de la jugada, debajo de los datos,
     y su botón al renglón del título (v1.8, la A del revisor: tratan de la
     misma jugada). En el celu no existen y vuelven a la lista. */
  const enPieza = !abajo && window.matchMedia(CORTE_ANCHO).matches;
  const pab = document.querySelector("#zonaRevision > .pabajo"), met = pab.querySelector(".metricas");
  if (abajo) { if (a.previousElementSibling !== pab) pab.after(a); }
  else if (enPieza) { if (a.previousElementSibling !== met) met.after(a); }
  else if (a.parentElement !== $("lateral")) $("lateral").prepend(a);
  const b = $("btnAlts");
  if (enPieza) { if (b.parentElement !== $("veredicto")) $("vEv").before(b); }
  else if (b.parentElement === $("veredicto")) a.querySelector(".altCab").append(b);
}
window.addEventListener("resize", ubicarCurva);
/* EL RESUMEN, DE LA COLUMNA a AL BORDE DEL PANEL (v0.137). En píxeles de la
   página y no relativos al grupo, así que se recalcula también al cambiar el
   ancho de la ventana: con el tablero en su tope (680) el ResizeObserver del
   tablero no se entera y el grupo se corre igual, porque va centrado. */
function ubicarResumen() {
  const svg = $("tablero").querySelector("svg.tab");
  if (!svg || !window.matchMedia(CORTE_ANCHO).matches) return;
  const s = svg.getBoundingClientRect();
  if (!s.width) return;
  const m = TAB_M * s.width / (TAB_S * 8 + TAB_M * 2);
  const zr = $("zonaResumen"), cb = zr.parentElement, cs = getComputedStyle(cb);
  const base = cb.getBoundingClientRect().left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth);
  const der = document.querySelector("#zonaRevision > .parriba").getBoundingClientRect().right;
  /* en el body y no en el Resumen: el pie también los usa */
  document.body.style.setProperty("--resIzq", (s.left + m - base) + "px");
  document.body.style.setProperty("--resAncho", (der - s.left - m) + "px");
}
window.addEventListener("resize", ubicarResumen);
/* EL ORDEN DE TAB DE LA COMPU SIGUE AL DE LECTURA (v0.182, revisor): con el
   HTML del celu saltaba volver → tuerca → Girar (abajo de todo) → las tres
   mejores → lista → "‹ ›" → Mejor (arriba). En la compu cada bloque tiene su
   lugar fijo en la grilla, así que cambiarlos de orden en el HTML no mueve
   nada en la pantalla: Mejor (`.pabajo`) sube detrás de las tarjetas y el
   tablero con Girar (`.pmedio`) va al final. En el celu se vuelve al orden de
   siempre, que es también el de lectura. Sin `tabindex` positivos. */
function ordenDeTab(compu) {
  const z = $("zonaRevision"), hijo = c => z.querySelector(":scope > ." + c);
  const ta = hijo("tarjetas"), pm = hijo("pmedio"), pb = hijo("pabajo");
  const [segundo, ultimo] = compu ? [pb, pm] : [pm, pb];
  if (ta.nextElementSibling !== segundo) ta.after(segundo);
  if (z.lastElementChild !== ultimo) z.append(ultimo);
}

function ubicarGirar(f) {
  ubicarCurva();
  ordenDeTab(window.matchMedia(CORTE_ANCHO).matches);
  const b = $("btnGirarTab"), svg = $("tablero").querySelector("svg.tab");
  if (!svg) { $("btnFlecha").classList.add("oculto"); return b.classList.add("oculto"); }
  const s = svg.getBoundingClientRect(), r = b.parentElement.getBoundingClientRect();
  if (!s.width) return;
  /* EN LA COMPU (v0.125) va en la columna de las comidas, a media altura —las
     del rival crecen desde arriba y las propias desde abajo, así que el medio
     queda libre— y siempre a la vista: ahí no hay otro Girar. */
  /* Desde la v0.132 va abajo a la derecha, en el renglón de las comidas del
     que juega abajo —que es lo que cambia Girar—, y las comidas se ubican acá
     también, sobre las casillas: las dos cosas dependen de la escala. */
  if (window.matchMedia(CORTE_ANCHO).matches) {
    const c = document.querySelector(".revtab .comidas");
    const km = s.width / (TAB_S * 8 + TAB_M * 2), m = TAB_M * km, lado = TAB_S * 8 * km;
    /* la curva de abajo arranca con la columna a (v0.135) */
    const pm = document.querySelector("#zonaRevision > .pmedio").getBoundingClientRect();
    $("zonaRevision").style.setProperty("--izqCurva", (s.left - pm.left + m) + "px");
    ubicarResumen();
    c.style.left = (s.left - r.left + m) + "px";
    c.style.top = (s.top - r.top + m) + "px";
    c.style.width = c.style.height = lado + "px";
    document.body.classList.remove("girarEnFila");
    b.classList.remove("oculto", "pestana");
    b.style.width = "";
    b.style.left = (s.left - r.left + m + lado - 32) + "px";
    b.style.top = (s.bottom - r.top + 4) + "px";
    /* la barra de controles (v1.11) en el mismo renglón; el dibujo de Girar
       (18 en un botón de 36) termina en el borde de las casillas, como la
       pastilla de comidas arranca en el otro */
    const bc = $("barraCtl");
    bc.style.left = (s.left - r.left + m + lado + 9) + "px";
    bc.style.top = (s.bottom - r.top + 4) + "px";
    return;
  }
  const k = s.width / (TAB_S * 8 + TAB_M * 2), borde = (TAB_M + TAB_S * 8) * k;
  /* 2 de las casillas. Si sobra, 30 de ancho y 3 hasta el borde de la
     pantalla; si no, una PESTAÑA pegada al borde, redondeada solo del lado del
     tablero, de lo que haya (mínimo 24); si ni eso, a la fila. El celu de Juan
     mide ~386 CSS (v0.116, medido sobre su captura con los 14 de margen de la
     tarjeta): de las casillas al borde quedan ~28, y con la v0.114 (pedía 412)
     y la v0.115 (pedía 400) Girar le seguía cayendo en la fila. Se decide siempre, esté o no a la vista, para que
     la fila ya esté bien cuando el botón se esconde. */
  const lugar = document.documentElement.clientWidth - Math.round(s.left + borde) - 2;
  const pestana = lugar < 30 + 3, ancho = pestana ? lugar : 30;
  const entra = ancho >= 24;
  document.body.classList.toggle("girarEnFila", !entra);
  /* LA FLECHA DE LA MEJOR (v1.50), en el mismo canal y con la misma regla,
     a la altura de la fila 8 (Girar, en la 1; el chevrón, en el medio). A
     diferencia de Girar está siempre: es una preferencia que se va
     cambiando. Sin canal, a la fila con Girar. */
  const fl = $("btnFlecha");
  fl.classList.toggle("oculto", !entra);
  if (entra) {
    fl.style.left = (s.left - r.left + borde + 2) + "px";
    fl.style.width = ancho + "px";
    fl.classList.toggle("pestana", pestana);
    fl.style.setProperty("--alBorde", Math.max(0, lugar - ancho) + "px");
    fl.style.top = (s.top - r.top + TAB_M * k) + "px";
  }
  const ver = entra && !PRUEBA && (IDX < JUGADAS_GIRAR || (f && f.cat === "libro"));
  b.classList.toggle("oculto", !ver);
  if (!ver) return;
  b.style.left = (s.left - r.left + borde + 2) + "px";
  b.style.width = ancho + "px";
  b.classList.toggle("pestana", pestana);
  /* el toque, hasta el borde de la pantalla (v1.27: el `::after` corría 3
     fijos y a 412 quedaban 6 sin cubrir, 33 de ancho en vez de 39) */
  b.style.setProperty("--alBorde", Math.max(0, lugar - ancho) + "px");
  b.style.top = (s.top - r.top + borde - 44) + "px";
}
/* LA POSICIÓN INICIAL (v0.124, pedido de Juan): la Partida abre ANTES de la
   primera jugada, con IDX = -1. No es una fila —no hay jugada que juzgar—, así
   que se arma un objeto con lo poco que la pantalla le pide a una fila: la
   posición, la evaluación para la barra y la mejor jugada para el cuadrito y la
   flecha verde. Todo sale de `R.evs[0]`, que el análisis ya tenía: la posición
   de arranque se evalúa igual, porque de ahí sale la pérdida de la primera
   jugada. La evaluación viene del lado del que mueve, como todas (`textoEval`).
   `uci` en null: no hay jugada que trajo hasta acá, así que no hay flecha azul
   ni casillas marcadas. */
/* Lo que la barra necesita de una posición CUALQUIERA de la partida (v0.165):
   la evaluación vista desde las blancas, con el turno sacado del FEN. Sirve
   para el arranque de una variante, que puede ser antes o después de la
   jugada que se mira. Sin evaluación, null. */
function filaDePosicion(k) {
  const ev = (R.evs && R.evs[k]) || null, fen = fenDeLaJugada(k);
  if (!ev || !fen) return null;
  const turno = fen.split(" ")[1], otro = turno === "w" ? "b" : "w";
  return { remate: null, mateDe: ev.mate ? (ev.mate > 0 ? turno : otro) : null,
           evalBlancas: aBlancas(ev, turno), evalTexto: textoEval(ev, turno) };
}
function filaDeArranque() {
  const ev = (R.evs && R.evs[0]) || null;
  /* sin filas todavía (la partida a medias, v1.17), del FEN: una partida
     desde una posición puede arrancar con negras (revisor de ajedrez) */
  const turno = R.filas.length ? R.filas[0].turno : turnoDeFila(fenDeLaJugada(0), 0);
  const otro = turno === "w" ? "b" : "w";
  return {
    inicio: true, turno, uci: null, rev: null, remate: null,
    fen: fenDeLaJugada(0) || new Chess().fen(),
    mejor: ev ? ev.mejor || null : null,
    mateDe: ev && ev.mate ? (ev.mate > 0 ? turno : otro) : null,
    evalBlancas: ev ? aBlancas(ev, turno) : 0,
    evalTexto: ev ? textoEval(ev, turno) : ""
  };
}
/* ¿queda lista abajo del borde? Prende el fundido de la compu (v0.179). Sin
   lista abajo —al final, o con la partida entera a la vista— no va. */
function marcarMas(lista) {
  lista.classList.toggle("hayMas", lista.scrollTop + lista.clientHeight < lista.scrollHeight - 1);
  lista.style.setProperty("--fundido", fundidoDe(lista) + "px");
}
/* EL ALTO DEL FUNDIDO DEPENDE DE CUÁNTO ASOMA (revisor, v0.179): el
   auto-scroll alinea arriba a renglón entero, así que abajo asoma siempre el
   resto de dividir la caja por la fila. A 1600×900 eran 14 px, que caían en lo
   más tapado de un fundido de 32 y la lista se leía terminada. Si asoman menos
   de 20, el fundido toma además la última fila entera, que queda fantasma
   (legible pero apagada, como a 1366): eso es lo que dice "sigue". Con +20 no
   alcanzaba: el texto de esa fila cae donde el degradé casi no tapa. */
function fundidoDe(lista) {
  /* la tabla del Resumen (v1.7) no arranca a renglón entero: se mira la fila
     que corta el borde de abajo, con la misma regla */
  if (lista.id === "resAncho") {
    const abajo = lista.getBoundingClientRect().bottom, filas = [...lista.querySelectorAll("tr")];
    const i = filas.findIndex(tr => tr.getBoundingClientRect().bottom > abajo + 1);
    if (i < 1) return 32;
    const asoma = abajo - filas[i].getBoundingClientRect().top;
    return asoma < 20 ? Math.round(asoma + filas[i - 1].offsetHeight) : 32;
  }
  const fila = lista.firstElementChild ? lista.firstElementChild.offsetHeight : 0;
  if (!fila) return 32;
  const asoma = lista.clientHeight % fila;
  return asoma < 20 ? asoma + fila : 32;
}

/* LA ELEGIDA, A LA VISTA EN LA PLANILLA (sacado de `pintarRevision` en la
   v1.7 para llamarlo también cuando la lista cambia de alto). Escondida (la
   pestaña Resumen) no se toca: todos los `offsetTop` dan 0. */
function acomodarLista(lista) {
  if (!lista.clientHeight) return;
  /* que la elegida quede a la vista sin arrastrar la lista a mano. Y en la
     ÚLTIMA la lista baja del todo, o el cierre no se ve nunca: el scroll de
     arriba deja la jugada pegada al fondo del recuadro y el cierre queda
     justo abajo, fuera de vista. Se descubrió mirándolo, en la v0.73. */
  const sel = lista.querySelector(".sel");
  if (sel) {
    const fila = sel.parentElement;
    if (fila.offsetTop < lista.scrollTop) lista.scrollTop = fila.offsetTop;
    else if (fila.offsetTop + fila.offsetHeight + fundidoDe(lista) >
             lista.scrollTop + lista.clientHeight) {
      /* y que arriba no quede medio renglón (revisor, v0.135): se baja hasta
         el borde del renglón siguiente. Medio renglón abajo se acepta, avisa
         que hay más. */
      /* la elegida queda arriba del fundido (v0.179). La última jugada no
         pasa por acá: la línea de abajo lleva la lista hasta el fondo. */
      const tope = fila.offsetTop + fila.offsetHeight + fundidoDe(lista) - lista.clientHeight;
      const borde = [...lista.children].find(d => d.offsetTop >= tope);
      lista.scrollTop = borde ? Math.min(borde.offsetTop, fila.offsetTop) : tope;
    }
  }
  if (lista._ultima) lista.scrollTop = lista.scrollHeight;
  if (lista._inicio) lista.scrollTop = 0;
}
/* LA PARTIDA A MEDIAS (v1.17): las jugadas que todavía no tienen sus dos
   evaluaciones, con lo justo para la tira y la planilla (número, turno y
   jugada). El número y el turno salen del FEN, como en `derivarFilas`. */
function pendientes() {
  return R.jugadas.slice(R.filas.length).map((j, k) => filaVista(R.filas.length + k));
}
/* LA FILA DE UNA JUGADA CUALQUIERA (v1.43, la partida entera a la vista
   mientras se analiza): la de la partida si ya está, y si no —a medias,
   una jugada a la que el análisis todavía no llegó— una PENDIENTE con lo
   que ya se sabe: la jugada, la posición de después, el número, el turno y
   el tiempo (del PGN, como en `derivarFilas`: sin él la planilla decía "·",
   que es "no se midió", revisor de ajedrez), y la evaluación de la
   posición de después si ya llegó (para la barra: es la del tablero). Sin
   categoría, ni pérdida, ni mejor: eso necesita las DOS evaluaciones y es
   lo que la tarjeta espera. */
function filaVista(i) {
  if (!R || i < 0) return null;
  if (R.filas[i]) return R.filas[i];
  const j = R.parcial && R.jugadas && R.jugadas[i];
  if (!j) return null;
  const f = { pend: true, san: j.san, uci: j.from + j.to + (j.promotion || ""), fen: R.fens[i + 1],
              turno: turnoDeFila(R.fens[i], i), n: numeroDeFila(R.fens[i], i), mejor: null, rev: null,
              seg: (R.tiempos && R.tiempos[i] != null) ? R.tiempos[i] : null,
              remate: null, mateDe: null, evalBlancas: 0, evalTexto: "", sinEval: true };
  /* la última, si terminó en el tablero: eso no espera al motor */
  const remate = i === R.total - 1 ? remateEnTablero(f.fen) : null;
  if (remate) return Object.assign(f, { remate, evalTexto: TEXTO_REMATE[remate], sinEval: false });
  const ev = filaDePosicion(i + 1);
  return ev ? Object.assign(f, ev, { sinEval: false }) : f;
}
/* "sin reloj" es de la partida: lo dice el PGN (`tieneReloj`, v1.23.1),
   que está desde el principio, también a medias. */
const hayReloj = () => tieneReloj(R);
/* "ACÁ SE TE FUE" (v1.51, a prueba): la jugada donde la partida perdida
   dejó de estar bien (`seTeFue`, el criterio del revisor de ajedrez), o -1.
   A medias no hay: depende de la partida entera y saltaría de lugar. */
/* el renglón del Resumen, en el celu y en la pestaña de la compu: "Se te
   fue en 21… Rh6 ›", sin cifras (la barra las dice desde las blancas y con
   el signo de Juan se contradecían) y sin "acá" (vive lejos de la jugada) */
function pintarSeFue(fue) {
  const f = fue >= 0 ? R.filas[fue] : null;
  for (const id of ["seFue", "seFueAncho"]) {
    const b = $(id); if (!b) continue;
    b.hidden = !f;
    if (!f) continue;
    /* la jugada escrita igual que en el título de la tarjeta ("21... Rh6") */
    b.innerHTML = `Se te fue en <b>${f.n}${f.turno === "w" ? "." : "..."}\u00a0${f.san}</b><span class="ir" aria-hidden="true">\u203a</span>`;
    /* en el celu el Resumen está debajo: el toque lleva también a la vista
       de la tarjeta, que dice "acá se te fue" y por qué (revisor de UX) */
    b.onclick = () => { irA(fue); if (!window.matchMedia(CORTE_ANCHO).matches) scrollTo(0, 0); };
  }
}
function jugadaSeFue(r = R) {
  if (!r || r.parcial || !r.filas) return -1;
  const lado = ladoDelUsuario(r);
  return seTeFue(r.filas, lado, !!lado && resultadoDeLado(lado, r.meta, r.cab) === "perdi");
}
/* El repintado de cuando llegan jugadas: lo pide el análisis, no vos, así
   que la tira y la planilla se quedan donde las dejaste. */
function pintarParcial() {
  const sc = $("tiraSc"), lista = $("jugadas");
  const x = sc.scrollLeft, y = lista.scrollTop;
  pintarRevision();
  sc.scrollLeft = x;
  lista.scrollTop = y;
}

/* LA BARRA DE EVALUACIÓN (salió de `pintarRevision` en la v1.41, para
   repintarla sola con cada cifra provisional de la variante). `f` es la
   fila que mira la tarjeta. */
const PROF_VIVO = 8;
let LADO_VIVO = null;
function pintarBarra(f) {
  let fb = f;
  if (PRUEBA) {
    fb = filaDePosicion(PRUEBA.desde0) || f;
    for (let k = PRUEBA.ver - 1; k >= 0; k--)
      if (PRUEBA.linea[k].fila) { fb = PRUEBA.linea[k].fila; break; }
  }
  /* PENSANDO, EL NÚMERO DICE "…" (v0.167, revisor): el relleno queda quieto
     donde estaba, pero el número no puede afirmar la evaluación de la jugada
     anterior sobre el tablero de la nueva. La misma marca que el cuadrito Mejor. */
  const eB = PRUEBA && PRUEBA.ver > 0 ? PRUEBA.linea[PRUEBA.ver - 1] : null;
  /* UNA PENDIENTE SIN LA CIFRA DE SU POSICIÓN (v1.43) piensa igual que una
     jugada probada: en vivo si algún motor la está pensando (`R.vivos`, lo
     que llega de `alInfo`), y si no "…" con el relleno QUIETO donde estaba
     (revisor de UX: tomar el de la última evaluada antes lo hacía saltar
     al encadenar, a una cifra de varias jugadas atrás). Solo si no había
     ninguno, el de la última evaluada antes. */
  const pendSin = !PRUEBA && !!f.pend && f.sinEval;
  if (pendSin) fb = evaluadaAntesDe(IDX + 1);
  const quieto = parseFloat($("evalfill").style.height);
  const pensando = (!!eB && !eB.fila && !eB.error) || pendSin;
  const qVivo = eB ? eB.parcial : pendSin ? parcialDe(IDX + 1) : null;
  const claveVivo = eB || (pendSin ? "p" + (IDX + 1) : null);
  /* LA BARRA EN VIVO (v1.41): pensando, si el motor ya dijo algo a partir
     de `PROF_VIVO`, la barra lo muestra y lo marca como provisional
     (`.vivo`), hasta que llega la cifra de la profundidad de la partida y
     se queda firme. Lo provisional no es una fila: la tarjeta, los
     cuadritos y la categoría siguen esperando. */
  const vivo = pensando && qVivo && qVivo.prof >= PROF_VIVO
    ? barraProvisional(qVivo, eB ? eB.fen : f.fen) : null;
  if (vivo) fb = vivo;
  const numB = pensando && !vivo ? "\u2026" : fb.evalTexto;
  const pct = pendSin && !vivo && !isNaN(quieto) ? quieto : llenadoBarra(fb);
  /* EL NÚMERO NO CRUZA LA BARRA MIENTRAS PIENSA (v1.41, revisor de UX): va
     en la punta del que gana, pero en vivo, en una posición pareja, las
     cifras de cada profundidad cruzan el cero y el número saltaba de punta a
     punta varias veces por segundo. En vivo se queda del lado donde apareció
     y solo cambia si el relleno sale de la franja 40–60 (`ladoVivo`); firme,
     la regla de siempre. El color va con el lado, no con quién gana. */
  let gananBlancas = pct >= 50;
  if (vivo) {
    const antes = LADO_VIVO && LADO_VIVO.e === claveVivo ? LADO_VIVO.blancas : null;
    gananBlancas = ladoVivo(pct, antes);
    LADO_VIVO = { e: claveVivo, blancas: gananBlancas };
  } else LADO_VIVO = null;
  const modo = MODO_EVAL;

  $("evalbar").classList.toggle("oculto", modo === "horizontal");
  $("evalbar").classList.toggle("ancha", modo === "barra");
  $("evalbar").classList.toggle("girada", GIRADO);
  $("evalbar").classList.toggle("vivo", !!vivo);
  $("evalh").classList.toggle("vivo", !!vivo);
  $("evalfill").style.height = pct + "%";

  $("evalh").classList.toggle("oculto", modo !== "horizontal");
  /* y el tablero se cobra el alto que la barra horizontal deja de gastar */
  $("zonaRevision").classList.toggle("sinEvalH", modo !== "horizontal");
  $("evalfillh").style.width = pct + "%";

  /* claro sobre el relleno, oscuro sobre el fondo: el número siempre contrasta */
  const tinta = gananBlancas ? "var(--fondo)" : "var(--texto)";
  const nv = $("evalnum"), nh = $("evalnumh");
  nv.textContent = modo === "barra" ? (numB === "\u2026" ? numB : textoBarra(numB)) : "";
  /* EL NÚMERO LARGO SE ACORTA, NO SE ACHICA (v0.105). La barra recorta lo que
     sobra SIN AVISAR, porque tiene `overflow: hidden` por las esquinas del
     relleno: "+10.00" a 11 no entra. Hasta la v0.104 se achicaba la letra a 8;
     ahora `textoBarra()` le saca un decimal y la letra queda en el mínimo. */
  nv.style.color = tinta;
  /* con el tablero girado las blancas quedan arriba, así que su punta también */
  const blancasArriba = GIRADO;
  const arriba = gananBlancas === blancasArriba;
  nv.style.top = arriba ? "3px" : "auto";
  nv.style.bottom = arriba ? "auto" : "3px";

  nh.textContent = modo === "horizontal" ? numB : "";
  nh.style.color = tinta;
  nh.style.top = "50%";
  nh.style.transform = "translateY(-50%)";
  nh.style.left = gananBlancas ? "6px" : "auto";
  nh.style.right = gananBlancas ? "auto" : "6px";

}
/* LO QUE PIENSAN LOS MOTORES DE LA PARTIDA A MEDIAS (v1.43): la última
   cifra provisional de cada posición que todavía no tiene la suya. */
const parcialDe = k => (R.vivos && !(R.evs && R.evs[k]) && R.vivos[k]) || null;
/* ¿algún motor está con esta jugada? (su posición de antes o la de después) */
const pensandoJugada = i => !!(parcialDe(i) || parcialDe(i + 1));
/* el relleno de una posición sin cifra: el de la última evaluada antes */
function evaluadaAntesDe(k) {
  for (let j = k - 1; j >= 1; j--) { const x = filaDePosicion(j); if (x) return x; }
  return filaDeArranque();
}
/* LO QUE DICE LA TARJETA DE UNA PENDIENTE (v1.43, la C de cuatro, revisor
   de UX): lo que Juan quiere saber ahí es si espera o sigue. "Analizando" y
   no "pensando": al lado está "Pensó", que es el tiempo del jugador. Con el
   análisis parado, cuánto falta sería mentira. */
function textoPendiente(i) {
  if (pensandoJugada(i)) return "El motor la está analizando.";
  if (!TRABAJANDO) return "Todavía sin analizar.";
  const faltan = i - R.filas.length + 1;
  return `El análisis llega acá en ${faltan === 1 ? "una jugada" : faltan + " jugadas"}.`;
}
/* cada cifra provisional pide la barra; a lo sumo una vez por cuadro */
let BARRA_PEDIDA = 0;
function pedirBarra() {
  if (BARRA_PEDIDA) return;
  BARRA_PEDIDA = requestAnimationFrame(() => {
    BARRA_PEDIDA = 0;
    if (!R || !(PRUEBA || (IDX >= 0 && !R.filas[IDX]))) return;
    const f = IDX < 0 ? filaDeArranque() : filaVista(IDX);
    pintarBarra(f);
    /* y la tarjeta de una pendiente, que dice si algún motor está con ella */
    if (!PRUEBA && f.pend) $("vSub").textContent = textoPendiente(IDX);
  });
}

/* la partida que tiene dibujada el tablero: si cambia, la pieza no se mueve */
let R_DIBUJADA = null;

/* EL SONIDO EN LA PARTIDA (v1.40; Juan, 9-dic: "en el tablero de análisis
   no hay sonido, cuando en Posiciones sí"). Los golpes de Posiciones
   (`sonarPos`); desde la v1.42 con su propia fila en los Ajustes de la
   Partida (`famPartida`: la de Posiciones hasta que se elija). Suena cuando de lo que mostraba el
   tablero a lo que muestra hay UNA jugada, como el deslizamiento: pasar con
   ›, ‹, el deslizar o el teclado, y jugar en la variante. Para atrás suena
   el golpe simple (es la pieza que vuelve, no una jugada nueva). Una
   jugada lejos en la tira, otra partida, girar o un repintado de la misma
   posición (llega la evaluación) no suenan. Suena cuando la pieza llega,
   igual que en Posiciones; sin movimiento (o soltada a mano), en el acto. */
let FEN_SONADO = null;
function sonarAlPasar(fen, otra, llega) {
  const antes = FEN_SONADO;
  FEN_SONADO = fen;
  /* la familia se baja al abrir la partida: si no, el primer golpe llega
     tarde (lo baja y lo decodifica recién al pasar) */
  const fam = famPartida();
  if (otra) cargarSonidos(fam);
  if (otra || !antes || antes === fen || fam === "no") return;
  const j = jugadaEntre(antes, fen);
  if (!j) return;
  const tipo = j.atras ? "mover" : tipoDeSon(fen, !!j.m.captured);
  const comio = !j.atras && !!j.m.captured;
  if (llega) setTimeout(() => { if (FEN_SONADO === fen) sonarPos(tipo, comio, fam); }, llega);
  else sonarPos(tipo, comio, fam);
}
function pintarRevision() {
  const enInicio = IDX < 0;
  const f = enInicio ? filaDeArranque() : filaVista(IDX);
  /* pendiente: una jugada a la que el análisis todavía no llegó (v1.43) */
  const pend = !!f.pend;
  /* a medias no hay resumen, y la pestaña no se elige ni con el teclado
     (revisor de UX, v1.17: `pointer-events` solo le sacaba el mouse) */
  $("tabResumen").disabled = !!R.parcial;
  pintarProfePartida();
  if (R.parcial && $("lateral").classList.contains("verRes")) verPestana(false);
  const c = enInicio || pend ? null : presentar(f);
  /* EL SEÑALADO SE VA ACÁ, y por el mismo motivo que las marcas del usuario:
     una frase señala una casilla DE ESTA POSICIÓN, así que en cuanto el tablero
     muestra otra —otra jugada, o una variante— la flecha naranja estaría
     señalando un tablero que ya no existe. `irA` lo apagaba desde la v0.69,
     pero era UNO de los caminos: tocar una pieza abre la variante sin pasar por
     ahí, y la flecha se quedaba pegada. Lo reportó el usuario. Como con las
     marcas, en vez de acordarse de apagarlo en cada camino se guarda de qué
     jugada es y se tira acá, que es por donde pasan todos. */
  if (RESALTA && (PRUEBA || RESALTA.de !== IDX)) RESALTA = null;
  /* La explicación se ARMA acá y se deriva de la fila, no viene guardada: una
     partida que ya estaba en la caché la estrena sin volver a correr el motor.
     El SAN de la mejor va en null cuando la jugada ya era la mejor, porque ahí
     no hay alternativa que ofrecer. */
  const ladoUsr = ladoDelUsuario(R);
  /* SALIR DEL LIBRO se sabe mirando la fila ANTERIOR: la teoría se terminó en
     la primera jugada que ya no está en el libro, viniendo de una que sí. La
     categoría alcanza para preguntarlo —`categorizar` devuelve "libro" antes
     que ninguna otra cosa, así que vale en los dos modos— y así el dato no
     necesita un campo nuevo en la fila. */
  const salioDelLibro = !pend && IDX > 0 && R.filas[IDX - 1].cat === "libro" && f.cat !== "libro";
  /* EL RIVAL ACABABA DE ERRAR: la fila anterior, que es del otro color por
     definición —las filas alternan—, cayó en una de las tres categorías malas.
     La imprecisión NO cuenta: "el rival acababa de errar" por una imprecisión
     de 0,3 es prometer más de lo que pasó. */
  const antesF = IDX > 0 ? R.filas[IDX - 1] : null;
  const rivalErro = !!antesF && antesF.turno !== f.turno &&
                    ["error", "grave", "omision"].includes(antesF.cat);
  const partes = enInicio || pend ? [] : partesDeLaExplicacion(f, f.mejor === f.uci ? null : sanDeLaMejor(IDX),
                                       ladoUsr ? f.turno === ladoUsr : null,
                                       sanDeUci(f.fen, f.mejorRival),
                                       observarJugada(f, fenDeLaJugada(IDX)),
                                       { ranuras: ranurasDeLaExplicacion(),
                                         salioDelLibro, rivalErro });
  /* el nombre de la apertura hasta acá, en las de libro (v0.159, arriba de
     `aperturaHastaAca`): "cambia" lo pone EN LUGAR de la frase; "siempre",
     antes. La tarjeta reserva dos renglones (v0.149), y medido a 386 con el
     nombre más largo y una frase entran. */
  if (!enInicio && !pend && f.cat === "libro" && LIBRO) {
    const claves = R.filas.slice(0, IDX + 1).map(x => claveLibro(x.fen));
    const fr = fraseDeApertura(aperturaHastaAca(claves, LIBRO.nombres), NOMBRE_AP);
    if (fr) partes.splice(0, NOMBRE_AP === "siempre" ? 0 : partes.length, { txt: fr });
  }
  const explicado = partes.map(p => p.txt).join(" ");
  /* En la posición inicial la tarjeta no juzga nada: sin símbolo, con el borde
     de la línea y no de una categoría, y dice qué es y a quién le toca. */
  /* PENDIENTE, TAMPOCO JUZGA (v1.43): la jugada, sin símbolo ni categoría,
     con el borde de la línea como la inicial, y abajo qué le pasa. */
  const color = enInicio || pend ? "var(--linea)" : `var(--c-${c.clave})`;
  $("veredicto").style.borderLeftColor = color;
  /* la cabecera de la compu es una sola pieza (v1.8): el borde de la
     categoría corre por la tarjeta, los datos y las tres mejores */
  $("zonaRevision").style.setProperty("--colCat", color);
  $("vIco").textContent = enInicio || pend ? "" : c.icono;
  $("vIco").style.color = color;
  $("vIco").classList.toggle("oculto", enInicio || pend);
  $("vTit").textContent = enInicio ? "Posición inicial"
    : pend ? `${f.n}${f.turno === "w" ? "." : "..."} ${f.san}`
    : `${f.n}${f.turno === "w" ? "." : "..."} ${f.san} \u2014 ${c.nombre}`;
  /* "ACÁ SE TE FUE" (v1.51, la D del revisor de UX): parado en esa jugada,
     el título lo dice, en tenue; la partida perdida abre acá, y sin esto
     Juan caía en la jugada 21 sin saber por qué. "Acá" porque está en ella. */
  if (!enInicio && !pend && IDX === jugadaSeFue())
    $("vTit").insertAdjacentHTML("beforeend", `<span class="fueTit">\u00b7 acá se te fue</span>`);
  $("veredicto").classList.toggle("pend", pend);
  /* UN SOLO RENGLÓN ABAJO DEL TÍTULO, y qué dice depende de si hay algo que
     decir: la explicación de esta jugada, o la frase fija de la categoría
     cuando no la hay. Nunca las dos, que era el eco de la v0.44.
     La explicación va con la tinta del texto normal y con su concepto tocable;
     la frase fija va en gris, porque es la misma para 400 jugadas.

     LOS NÚMEROS SE FUERON EN LA v0.72. "pierde 0.00" es exactamente el cuadrito
     PÉRDIDA y "0.0 puntos de victoria" es exactamente CAÍDA, los tres a un dedo
     de distancia en la misma pantalla. Lo vio el usuario.
     Con ellos se fue también el caso especial de la forzada (v0.54): existía
     para que una jugada sin elección no mostrara números, y ahora no los
     muestra ninguna. */
  const hayExp = !!explicado;
  $("vSub").textContent = hayExp ? ""
    : enInicio ? (f.turno === "w" ? "Juegan las blancas." : "Juegan las negras.")
    : pend ? textoPendiente(IDX) : c.desc;
  $("vSub").classList.toggle("oculto", hayExp);
  pintarExplicacion("vExp", hayExp ? partes : [], !PRUEBA);
  $("vExp").classList.toggle("oculto", !hayExp);
  /* si el número ya viaja en la barra, la tarjeta no lo repite */
  $("vEv").textContent = MODO_EVAL === "tarjeta" ? (f.sinEval ? "\u2026" : f.evalTexto) : "";

  /* el rival y su elo salen de las cabeceras del PGN; si la partida no las
     trae (un PGN pegado a mano puede no traerlas) se muestra lo que haya */
  const yo = ladoDelUsuario(R);
  const fin = comoTermino(R.cab, R.meta);
  if (yo) {
    const rival = (yo === "w" ? R.cab.Black : R.cab.White) || "";
    const elo = (yo === "w" ? R.cab.BlackElo : R.cab.WhiteElo) || "";
    pintarCabPartida(rival, elo, PALABRA_FIN[resultadoDeLado(yo, R.meta, R.cab)], R.apertura);
  } else {
    /* con un PGN pegado no se sabe de qué lado jugaba el usuario, así que no hay
       "rival": se nombran los dos, que es más útil que dejar el renglón vacío */
    pintarCabPartida([R.cab.White, R.cab.Black].filter(Boolean).join(" vs "), "",
                     fin ? fin.res : "", R.apertura);
  }
  /* El contador "jugada N de M" se fue en la v0.62bis. Contaba MEDIAS jugadas,
     así que la misma posición tenía dos números en la misma pantalla: la
     tarjeta decía "18… Kg8" y el contador "36 de 36". Y lo que hacía —ubicarte
     en la partida— lo hacen mejor la tarjeta, que da la jugada en el idioma del
     ajedrez, y la raya del "estás acá" de la curva, que la da en proporción.
     Al sacarlo queda UN SOLO sistema de numeración en toda la vista. */

  /* La barra se llena con lo que le toca a las blancas, y acompaña al tablero
     cuando se gira. El número va en la punta del que va ganando, que es donde
     lo busca el ojo. */
  /* Los tres casos y sus porqués están en `llenadoBarra`, que es puro y por eso
     se puede probar en node sin un DOM. */
  /* CON UNA VARIANTE, LA BARRA ES DE LA VARIANTE (v0.165; Juan, 18-nov: "cuando
     se prueban jugadas no se mueve la barra de evaluación"). Leía siempre la
     jugada de la partida. Ahora lee la última jugada probada que ya tiene
     evaluación, hasta la que se está mirando: mientras el motor piensa, queda
     donde estaba, y en el arranque de la variante es la de la partida, que es
     la misma posición. */
  /* SIN NINGUNA EVALUADA, la posición donde arranca la variante (`desde0`), y
     NO `f`: entrando por "probar otra en su lugar" la variante arranca ANTES de
     la jugada, y `f` es la evaluación de después (revisor de ajedrez: -4.13
     sobre un tablero que vale -2.47). */
  pintarBarra(f);

  $("veredicto").classList.toggle("invertida", MODO_EVAL === "tarjeta");

  /* en la inicial no hay jugada: pérdida, caída y tiempo no existen */
  /* CON UNA VARIANTE, PÉRDIDA Y CAÍDA SON DE LA JUGADA PROBADA (v0.166,
     revisor de ajedrez): la tarjeta decía "4. Qg6 — Omisión · pierde 7.67" y
     el cuadrito de abajo "3.43", la de la partida. Pensando, "…"; en el
     arranque de la variante o si falló, "—". Pensó, siempre "—": una jugada
     inventada no gastó reloj. */
  const eP = PRUEBA && PRUEBA.ver > 0 ? PRUEBA.linea[PRUEBA.ver - 1] : null;
  const fP = eP && eP.fila;
  /* con variante manda la probada, aunque arranque en la inicial (revisor) */
  const sinJugada = PRUEBA ? !fP : enInicio || pend;
  /* pendiente (v1.43): todavía no, como lo que piensa en la variante */
  const raya = (PRUEBA && eP && !eP.fila && !eP.error) || (!PRUEBA && pend) ? "\u2026" : "\u2014";
  $("mPerdida").textContent = sinJugada ? raya : (fP || f).perdida.toFixed(2);
  /* UN DECIMAL, no cero. El cuadrito redondeaba —"21 pt"— mientras la tarjeta
     decía "20.9 puntos de victoria"; cuando los números se fueron de la tarjeta
     en la v0.72, ese decimal se perdía. Y no es adorno: la caída es la medida en
     la que se apoyan el modo amigable y la precisión, así que redondearla a
     entero borra la diferencia entre una imprecisión y una jugada buena en el
     rango donde más se parecen. La pérdida, al lado, siempre tuvo dos. */
  $("mCaida").textContent = sinJugada ? raya : (fP || f).caida.toFixed(1) + " pt";
  /* `f.seg` ya viajaba en la fila desde la v0.43 y no lo usaba nadie más que
     las tablas. `tiempoCorto` pone el "·" cuando la partida no trae relojes
     —correspondencia, o un PGN pegado a mano—, así que el cuadrito no cambia de
     forma entre partidas. */
  /* SIN RELOJ SE DICE (v0.131): el "·" de `tiempoCorto` era un glifo para
     descifrar, y "—" dice "todavía no", que es otra cosa. Las tablas siguen
     con el "·", que ahí tiene su leyenda. */
  /* "sin reloj" es de la partida, no de la jugada (v1.11.1): la primera de
     cada lado con el reloj intacto no se midió, y ahí va el "·" de
     `tiempoCorto`, el mismo de la planilla */
  const sinReloj = !enInicio && !PRUEBA && !hayReloj();
  /* y en el cuadrito, donde el "·" sería un glifo para descifrar (v0.131),
     se dice: "sin medir", tenue como "sin reloj" */
  const sinMedir = !enInicio && !PRUEBA && !sinReloj && f.seg == null;
  $("mPenso").textContent = enInicio || PRUEBA ? "\u2014" : sinReloj ? sinRelojDice(R) : sinMedir ? "sin medir" : tiempoCorto(f.seg);
  $("mPenso").classList.toggle("sinDato", sinReloj || sinMedir);
  /* la raya de lo que todavía no hay, tenue en la compu (v1.8: un dato que
     falta no pesa como uno que está) */
  for (const id of ["mPerdida", "mCaida", "mPenso"])
    $(id).classList.toggle("vacio", $(id).textContent === "\u2014");
  /* En la inicial la fila es Mejor y una leyenda: no promete el tiempo si la
     partida no trae relojes, porque ese dato no va a llegar nunca. */
  const leyenda = enInicio && !fP;   /* con una probada en la inicial, los cuadritos */
  $("mLeyenda").closest(".metricas").classList.toggle("enInicio", leyenda);
  /* EN UNA JUGADA DE LIBRO LA FILA ES LA DE SIEMPRE (v0.173). La v0.172 cambiaba
     Pérdida y Caída por una leyenda y Juan la hizo volver: *"me parece una
     banda cambiar toda esa parte de la UI cuando es apertura"*. DISENO.md §3. */
  if (leyenda)
    $("mLeyenda").textContent = hayReloj()
      ? "Pérdida, caída y lo que pensó, desde la primera jugada."
      : "Pérdida y caída, desde la primera jugada.";
  /* Cuando la jugada jugada YA era la mejor no hay nada distinto que mostrar.
     El cuadrito se grisa y deja de responder: sin eso parecia que tocarlo no
     hacia nada, o sea un bug. */
  /* EN LA VARIANTE el tablero sigue a la variante, y fuera de ella es el de
     siempre. La flecha AZUL es la jugada de la partida que sale de la posición
     que se está viendo: existe parado en el arranque de la variante —ahí se
     compara contra lo que pasó de verdad— y no existe más adentro, donde la
     partida ya no pasa por ahí. */
  const vista = PRUEBA && posicionVista();
  const real = jugadaReal();
  /* LA FLECHA VERDE ES LA MEJOR DE LA POSICIÓN QUE SE ESTÁ VIENDO, no la de la
     jugada de la partida (v0.94). Antes era `f.mejor` y se apagaba adentro de la
     variante, y eso tapaba dos cosas que el usuario reportó:

     - probando una jugada no aparecía nunca la mejor, que es justo lo que uno
       quiere ver ahí. Se apagaba a propósito y con un motivo bueno —dibujar la
       mejor de la posición ORIGINAL sobre una posición inventada es mentira—,
       pero el dato bueno ya lo teníamos: cada jugada de la variante guarda su
       evaluación, y ahí viene la mejor de esa posición nueva;
     - abriendo la prueba TOCANDO UNA PIEZA la flecha verde se quedaba pegada a
       la posición de antes: la variante arranca de la de después (`desde0` es
       IDX + 1) y la verde seguía siendo la de IDX. Medido en la v0.84: mismas
       coordenadas con el tablero ya mostrando otra posición.

     `vista.ev` queda en null mientras el motor piensa la jugada recién probada,
     y entonces no hay verde hasta que conteste, que es lo correcto: no la
     sabemos todavía. */
  const mejorVista = PRUEBA ? (vista.ev && vista.ev.mejor) || null : f.mejor;
  /* DESDE QUÉ POSICIÓN SALE ESA MEJOR, que fuera de la variante NO es la que se
     está dibujando: el tablero muestra la posición de DESPUÉS de la jugada y la
     mejor es de la de ANTES. Traducirla a notación con el FEN del tablero da
     `a2a3` crudo en vez de `a3`, porque la jugada no es legal ahí. Adentro de la
     variante las dos son la misma, y por eso la distinción se ve una sola vez. */
  const fenDeLaMejor = PRUEBA ? vista.fen : enInicio ? f.fen : fenDeLaJugada(IDX);
  /* La jugada de la partida que se dibuja en azul, si hay alguna. */
  const uciAzul = PRUEBA ? (PRUEBA.ver === 0 && real ? real.uci : null) : f.uci;
  /* Cuando la mejor ES la que se dibuja en azul no hay nada distinto que
     mostrar, y ahí el cuadrito se grisa y deja de responder: sin eso parecía
     que tocarlo no hacía nada, o sea un bug. */
  const verMejor = VER_MEJOR && !!mejorVista && mejorVista !== uciAzul;
  /* Los colores no se mezclan nunca: AZUL es una jugada de la partida y VIOLETA
     una inventada. Parado en el arranque de la variante hay azul —lo que se
     jugó de verdad desde ahí— y no hay violeta; una jugada adentro, al revés,
     porque la partida ya no pasa por esa posición. */
  /* La capa va SIEMPRE, porque el resaltado de la explicación existe se esté
     probando o no. Los campos de la variante quedan en null fuera de ella. */
  const capa = {
    desde: PRUEBA ? PRUEBA.desde : marcada() ? marcada().desde : null,
    destinos: PRUEBA ? PRUEBA.destinos : marcada() ? marcada().destinos : [],
    uci: PRUEBA && PRUEBA.ver ? PRUEBA.linea[PRUEBA.ver - 1].uci : null,
    resalta: RESALTA,
    /* los galones, con la misma regla que "‹" y "›" (abajo de todo) */
    sinAtras: PRUEBA ? PRUEBA.ver === 0 : IDX < 0,
    sinAdelante: PRUEBA ? PRUEBA.ver === PRUEBA.linea.length && !hayLineaDelMotor() : IDX === ultimaJugada()
  };
  /* LAS MARCAS DEL USUARIO SE VAN ACÁ, y por eso no hay que acordarse de
     borrarlas en ningún otro lado: cada camino que cambia lo que muestra el
     tablero —navegar, probar, girar, entrar y salir de la variante— termina en
     esta función. Una flecha pertenece a UNA posición; arrastrarla a la
     siguiente sería señalar en un tablero que ya no es el que se dibujó. */
  MARCAS_TAB = [];
  /* UNA SOLA VARIABLE para la posición que se dibuja, así la tira de comidas no
     puede desincronizarse del tablero: las dos leen exactamente el mismo FEN. */
  const fenVisto = FEN_VISTO = PRUEBA ? vista.fen : f.fen;
  $("tablero").innerHTML =
    dibujar(fenVisto, uciAzul, verMejor ? mejorVista : null, capa);
  /* LA PIEZA SE MUEVE al pasar de jugada (v1.33, `moverPiezas` en el
     tablero). Quieta si es otra partida, o si la previa del mouse ya estaba
     mostrando la posición nueva: deslizarla desde la de antes sería mostrar
     dos veces la misma jugada. */
  const llega = moverPiezas($("tablero"), fenVisto, GIRADO, R !== R_DIBUJADA || TABLERO_PREVIO !== null);
  sonarAlPasar(fenVisto, R !== R_DIBUJADA, llega);
  R_DIBUJADA = R;
  pintarComidas(fenVisto);
  pintarAlternativas();
  /* lo que había guardado la previa ya no existe: este es el tablero nuevo. Y
     la que estuviera esperando para aparecer se corta: llegaría tarde y lo
     pisaría */
  TABLERO_PREVIO = null;
  PREVIA_I = null;
  clearTimeout(PREVIA_T);
  /* EL CUADRITO NOMBRA LO QUE DIBUJA LA FLECHA, así que sigue a la misma
     posición que ella: si dijera la mejor de la partida mientras la verde
     muestra la de la variante, serían dos jugadas distintas a un dedo de
     distancia en la misma pantalla. `sanDeUci` traduce en CUALQUIER posición,
     que es lo que `sanDeLaMejor` —atada a una fila de la partida— no puede.
     Sin alternativa que ofrecer el cuadrito se grisa y deja de responder: sin
     eso parecía que tocarlo no hacía nada, o sea un bug. */
  const sinAlternativa = !mejorVista || mejorVista === uciAzul;
  /* "Todavía no" y "no hay" no son lo mismo: el motor está pensando la jugada
     que se acaba de probar, o la variante llegó a un mate y no hay jugada. */
  const pensando = (!!PRUEBA && !vista.ev && !(eP && eP.error)) || (!PRUEBA && pend);   /* falló: "—" */
  $("mMejor").title = mejorVista || "";
  /* prendido según la PREFERENCIA y no según si hay flecha: en una jugada que
     ya era la mejor no hay flecha que dibujar, pero el interruptor sigue
     puesto y tiene que verse. */
  for (const id of ["btnFlecha", "ctlFlecha", "btnFlechaFila"])
    $(id).setAttribute("aria-pressed", VER_MEJOR ? "true" : "false");
  /* v1.50: el cuadrito juega la mejor; sin nada que jugar (la jugada ya era
     la mejor, el motor pensando, un mate) queda inerte y sin el ▸ */
  const inerteMejor = sinAlternativa || pensando || TRABAJANDO;
  $("tileMejor").classList.toggle("inerte", inerteMejor);
  $("tileMejor").setAttribute("aria-disabled", inerteMejor ? "true" : "false");
  $("mMejor").textContent = pensando ? "\u2026"
    : !mejorVista ? "\u2014"
    : mejorVista === uciAzul ? "la jugada"
    : (sanDeUci(fenDeLaMejor, mejorVista) || mejorVista);
  /* "la juga…" no se lee (revisor, v0.150): a 1000 de ancho el cuadrito queda
     1 px corto. Si no entra, "esta", que entra siempre; donde entra (el celu,
     y la compu desde ~1010) sigue diciendo "la jugada", como las tres
     mejores (v0.182.2) */
  if ($("mMejor").textContent === "la jugada" && $("mMejor").scrollWidth > $("mMejor").clientWidth)
    $("mMejor").textContent = "esta";
  $("tileMejor").setAttribute("aria-label", inerteMejor ? "Mejor: " + $("mMejor").textContent
    : "Jugar la mejor, " + $("mMejor").textContent + ", en una variante");

  /* por defecto solo se pintan las jugadas propias: las del rival distraen de
     lo que el usuario vino a mirar. Con "Rival" prendido se ven todas. */
  const lado = ladoDelUsuario(R);
  const fue = jugadaSeFue();
  pintarSeFue(fue);
  const celda = (x, i, sel) => {
    if (!x) return "";
    /* todavía sin sus dos evaluaciones (v1.17): se ve, en gris. Sin el "…"
       de la variante: al lado del número se lee como notación ("5. … d4"
       parece de negras). El símbolo vacío guarda la columna de la planilla.
       Desde la v1.43 se toca: lleva al tablero de esa jugada, sin veredicto. */
    if (x.pend) return `<span class="jg pend${i === sel ? " sel" : ""}" data-i="${i}"><span class="sm"></span><span class="sa">${x.san}</span></span>`;
    const mia = !lado || VER_AMBOS || x.turno === lado;
    const p = presentar(x);
    /* la versión para texto de la categoría si la tiene (v1.56, `--ct-`) */
    const col = `var(--ct-${p.clave}, var(--c-${p.clave}))`;
    /* El símbolo de la categoría en vez de un punto de color. El punto obligaba
       a distinguir tonos a 7 px, y tres de las diez categorías comparten un
       verde que solo cambia de luminosidad: eran indistinguibles. El símbolo se
       lee a cualquier tamaño y no depende del color, así que también sirve para
       quien no distingue verde de rojo. El color se queda como refuerzo. */
    return `<span class="jg${i === sel ? " sel" : ""}${mia ? "" : " rival"}" data-i="${i}"` +
      `${mia ? ` style="color:${col}"` : ""}><span class="sm">${p.icono}</span>` +
      `<span class="sa">${x.san}</span></span>`;
  };
  /* El número de jugada acompaña a la de las BLANCAS, como se escribe una
     partida. La primera de la tira lo lleva igual aunque sea de las negras, o
     no se sabría en qué jugada arranca lo que se está viendo. */
  $("curva").dataset.fue = fue;
  $("curva").innerHTML = dibujarCurva(R.filas, pend ? -1 : IDX, lado, VER_AMBOS) +
    /* parado en una pendiente (v1.43) la raya del "estás acá" cae en la
       parte de la caja que la curva todavía no alcanzó, donde va esa jugada
       cuando llegue: las dos rayas del SVG, en HTML porque el dibujo no
       llega hasta ahí */
    (pend ? `<i class="acaPend" style="left:${((IDX + 1) * 100 / R.total).toFixed(2)}%"></i>` : "") +
    /* "se te fue" (v1.51): un banderín en el aire de arriba de la curva, en
       la tinta del texto y sin raya, así la única raya sigue siendo el
       "estás acá" y parado ahí se lee "estás donde se te fue". No va en
       rojo: la jugada puede ser Error (naranja) y rojo es Error grave */
    (fue >= 0 ? `<i class="fueBand" style="left:${((fue + 1) * 100 / R.filas.length).toFixed(2)}%"></i>` : "");
  /* a medias, la curva ocupa lo analizado y crece hacia la derecha: estirada
     a todo el ancho, cada jugada nueva la achicaría entera (v1.17) */
  const svgC = $("curva").firstElementChild;
  if (svgC && R.parcial) {
    const k = R.filas.length / R.total;
    svgC.style.width = (k * 100).toFixed(2) + "%";
    /* y las marcas, que se ubican contra la caja entera y no contra el
       dibujo (revisor de ajedrez: 15. Qh5+ caía 47 px a la derecha) */
    $("curva").querySelectorAll(".pt").forEach(pt => { pt.style.left = (parseFloat(pt.style.left) * k).toFixed(2) + "%"; });
  }
  /* CON LA FORMA "abajo" LA TIRA CORTA donde se abrió la prueba y sigue con lo
     inventado, en violeta: una sola tira y un solo sistema de navegación. Lo
     jugado de verdad queda a la izquierda del corte y se llega scrolleando,
     igual que a todo el resto de la tira. Y la elegida pasa a ser una de la
     variante, así que ninguna de la partida queda marcada: si no, habría dos
     "estás acá" en el mismo renglón. El cierre —cómo terminó la partida— no va
     mientras se prueba: esa partida no termina así. */
  const fp = formaPrueba();
  const varAbajo = !!(PRUEBA && PRUEBA.linea.length && fp.lista === "abajo");
  /* EN LA COMPU LA VARIANTE VA EN LA PLANILLA (v0.171), debajo de la jugada
     de donde sale, y entonces SALE DE LA TIRA: con las dos, la misma jugada
     quedaba marcada "estás acá" en dos lugares a un palmo (revisor). La tira
     muestra la partida sin marca y sin cierre, y sus ‹ › siguen recorriendo
     la variante. En el celu no cambia nada: ahí la tira es lo único que hay. */
  const alPanel = window.matchMedia(CORTE_ANCHO).matches && !!formaJugadas().clase;
  const varEnLista = varAbajo && alPanel && formaJugadas().clase === "planilla";
  const varEnTira = varAbajo && !varEnLista;
  /* a medias (v1.17), las que faltan van en gris y el cierre todavía no */
  const conPend = R.parcial ? R.filas.concat(pendientes()) : R.filas;
  const cierre = R.parcial ? "" : cierreDeLaTira(fin, R.filas);
  const hasta = varEnTira ? PRUEBA.desde0 : conPend.length;
  const selTira = varAbajo && PRUEBA.ver > 0 ? -1 : IDX;
  $("tiraSc").innerHTML = conPend.slice(0, hasta).map((x, i) =>
    /* una partida desde una posición puede arrancar con negras: "23…" (v1.5) */
    (x.turno === "w" || i === 0 ? `<span class="np">${x.n}${x.turno === "w" ? "." : "\u2026"}</span>` : "") +
    celda(x, i, selTira)).join("") +
    (varEnTira ? laVarianteEnLaTira() : varAbajo ? "" : cierre);
  $("tiraSc").querySelectorAll("span[data-i]").forEach(sp => {
    sp.onclick = () => irA(+sp.dataset.i);
    previaEn(sp, +sp.dataset.i);
  });
  $("tiraSc").querySelectorAll("span[data-v]").forEach(sp => {
    sp.onclick = () => verDeLaVariante(+sp.dataset.v);
  });
  /* EN LA COMPU LA TIRA VIVE AL PIE DE LA LISTA (v0.125), y se muda por DOM
     porque está adentro de `.pmedio`, que la grilla no puede partir. Sin lista
     (el dial en "no") vuelve abajo del tablero, que es su lugar en el celu. Con
     una variante en la forma "abajo" se muestra entera: es donde se ve. */
  const tiraEl = $("tira");
  if (alPanel && tiraEl.parentElement !== $("lateral")) $("lateral").append(tiraEl);
  else if (!alPanel && tiraEl.parentElement === $("lateral")) document.querySelector(".pmedio").append(tiraEl);
  /* (desde la v0.171, solo si la variante va en la tira: en la compu va en la
     planilla y la tira del pie se queda con "‹ ›", igual que sin variante) */
  $("zonaRevision").classList.toggle("conVariante", varEnTira);
  medirTira();
  centrarTira();

  /* LA LISTA LATERAL (v0.80), en la columna que solo existe en pantalla ancha.
     `celda` es LA MISMA que pinta la tira: una jugada se ve igual en los dos
     lados, y el símbolo y el color no viven en dos lugares que después se
     despegan. `selTira` también es el mismo, así que probando una variante con
     la forma "abajo" no queda una jugada marcada en la lista y otra en la tira.
     La lista muestra SIEMPRE la partida de verdad, nunca la variante: al lado
     del tablero es la referencia de lo que pasó, y la inventada ya se ve en la
     tira y en el tablero. */
  /* Los segundos de una jugada, con la misma atenuación que su jugada: si el
     rival se ve apagado, su reloj también. La celda va SIEMPRE, aunque no haya
     jugada, o la grilla se corre de columna en la última fila de una partida
     que termina con blancas. */
  const segundos = x => !x ? `<span class="se"></span>`
    : `<span class="se${(!lado || VER_AMBOS || x.turno === lado) ? "" : " rival"}"` +
      ` title="segundos pensados">${tiempoCorto(x.seg)}</span>`;
  const fj = formaJugadas();
  $("zonaRevision").classList.toggle("solaTira", !fj.clase);
  if (fj.clase) {
    const lista = $("jugadas");
    lista.className = "jugadas " + fj.clase;
    if (fj.clase === "planilla") {
      /* sin reloj en toda la partida, la planilla no tiene columnas de
         tiempo (v1.8: una columna de "·" rellena un hueco con nada) */
      $("lateral").classList.toggle("sinReloj", !hayReloj());
      /* se agrupa por número de jugada y NO de a dos por posición: si la
         partida arranca con negras —un PGN desde una posición— el par queda
         igual. Es la misma regla que tenía la lista de la v0.73. */
      const pares = new Map();
      conPend.forEach((x, i) => {
        if (!pares.has(x.n)) pares.set(x.n, {});
        pares.get(x.n)[x.turno] = { x, i };
      });
      lista.innerHTML = [...pares.entries()].map(([num, par]) => {
        const aca = (par.w && par.w.i === selTira) || (par.b && par.b.i === selTira);
        return `<div class="${aca ? "aca" : ""}"><span class="np">${num}</span>` +
          celda(par.w && par.w.x, par.w && par.w.i, selTira) + segundos(par.w && par.w.x) +
          celda(par.b && par.b.x, par.b && par.b.i, selTira) + segundos(par.b && par.b.x) +
          `</div>`;
      }).join("") + (varEnLista ? "" : cierre);
      if (varEnLista) {
        const desde = lista.querySelector(`span[data-i="${PRUEBA.desde0}"]`);
        const html = laVarianteEnLaPlanilla();
        if (desde) desde.parentElement.insertAdjacentHTML("afterend", html);
        else lista.insertAdjacentHTML("beforeend", html);
        lista.querySelectorAll("span[data-v]").forEach(sp => {
          sp.onclick = () => verDeLaVariante(+sp.dataset.v);
        });
      }
    } else {
      /* el número acompaña a la de las BLANCAS, igual que en la tira y que como
         se escribe una partida: repetirlo en las dos filas del par sería decir
         dos veces lo mismo. */
      lista.innerHTML = conPend.map((x, i) =>
        `<div class="${i === selTira ? "aca" : ""}">` +
        `<span class="np">${x.turno === "w" ? x.n + "." : i === 0 ? x.n + "\u2026" : ""}</span>` +
        celda(x, i, selTira) +
        `<span class="pe${(!lado || VER_AMBOS || x.turno === lado) ? "" : " rival"}">` +
        `${typeof x.perdida === "number" ? x.perdida.toFixed(2) : ""}</span>` +
        segundos(x) +
        `</div>`).join("") + cierre;
    }
    lista.querySelectorAll("span[data-i]").forEach(sp => {
      sp.onclick = () => irA(+sp.dataset.i);
      previaEn(sp, +sp.dataset.i);
    });
    lista._ultima = selTira === conPend.length - 1;
    lista._inicio = enInicio && !PRUEBA;
    acomodarLista(lista);
    if (!lista.dataset.mas) {
      lista.dataset.mas = "1";
      lista.addEventListener("scroll", () => marcarMas(lista), { passive: true });
      /* y se vuelve a acomodar cuando la caja cambia de alto: otra ventana, o
         la pestaña Jugadas que vuelve después de pasar jugadas en Resumen
         (revisor de UX, v1.7: a 1366 la 15 quedaba fuera de vista) */
      if (window.ResizeObserver) new ResizeObserver(() => {
        if (lista.clientHeight !== lista._alto) { lista._alto = lista.clientHeight; acomodarLista(lista); }
        marcarMas(lista);
      }).observe(lista);
    }
    marcarMas(lista);
    /* LA LISTA NO PUEDE SER MÁS ALTA QUE LA COLUMNA DE AL LADO (v0.88), y esto
       es lo que paga que la curva cruce las dos columnas. La curva pasó a ser
       una fila propia de la grilla, así que ARRANCA DEBAJO DE LA MÁS ALTA de las
       dos: con la lista libre —una partida de 40 jugadas son 2000 px de
       renglones contra un tope de `100vh - 28`— la más alta era la lista, y la
       curva se iba abajo del pliegue. Eso es exactamente lo que la v0.80 no
       quería: la tira y la curva son la navegación.
       El tope sale de MEDIR la columna y no de una cuenta, porque su alto
       depende del tablero, que depende del alto de la ventana y de qué barra de
       evaluación esté puesta. La lista ya scrolleaba sola, así que lo único que
       cambia es que empieza a scrollear un poco antes. */
    /* DEL TECHO DE `.parriba` AL PISO DE `.pmedio`, y no el alto de un bloque:
       desde la v0.90 la columna del tablero son dos o tres bloques y cuáles
       depende del ancho de la pantalla —en tres columnas la tarjeta se va al
       costado y deja de contar—. Medir de punta a punta sirve para las dos
       formas sin preguntar cuál está puesta. */
    const cA = document.querySelector(".parriba"), cB = document.querySelector(".pmedio");
    if (cA && cB) {
      /* SE MIDE CON LA LISTA AFUERA, y esto no es prolijidad: la lista cruza las
         filas de la grilla, así que si es más alta las estira, y medir de punta
         a punta estaría midiendo la lista misma. El tope de la lista sale de
         esta medida, o sea que se estaría midiendo contra sí misma: la primera
         pintada, cuando todavía no hay medida y vale el `100vh` de reserva, la
         deja inflada y ya no baja nunca. Sacarla un instante corta el nudo. El
         navegador pinta al terminar esta función, así que no se ve nada.
         DEL TECHO DE `.parriba` AL PISO DE `.pmedio` y no el alto de un bloque:
         desde la v0.90 la columna del tablero son dos o tres bloques, y cuáles
         depende del ancho —en tres columnas la tarjeta se va al costado y deja
         de contar—. Punta a punta sirve para las dos formas sin preguntar. */
      const lat = $("lateral"), antes = lat.style.display;
      lat.style.display = "none";
      const alto = Math.round(cB.getBoundingClientRect().bottom - cA.getBoundingClientRect().top);
      lat.style.display = antes;
      $("zonaRevision").style.setProperty("--altoCol", alto + "px");
    }
    /* El panel de las mejores también le come alto a la lista, y cuánto depende
       de si está abierto: se mide igual que la columna. EL MARGEN VA INCLUIDO y
       se lee del CSS en vez de repetirlo acá: `offsetHeight` no lo cuenta, y sin
       eso la lista quedaba 10 px más alta que la columna, empujaba la curva y le
       comía el aire de abajo. Medido: 25 px de aire pasaban a ser 15. */
    const pa = $("alts");
    const mb = parseFloat(getComputedStyle(pa).marginBottom) || 0;
    $("zonaRevision").style.setProperty("--altoAlts", (pa.offsetHeight + mb) + "px");
  }

  /* LA LISTA DE SEÑALES SE FUE EN LA v0.73, y el motivo es de disposición: era
     un renglón que aparecía y desaparecía entre los cuadritos y la curva, así
     que la curva y la lista de jugadas SALTABAN unos píxeles al pasar de una
     jugada a la otra. Una pantalla que se mueve sola se lee peor que una que
     dice menos.

     Y no dice menos: se midieron 405 jugadas de las cuatro partidas de prueba,
     con evaluaciones variadas para caer en muchas categorías, y de las 29 que
     traían señales NO HUBO NINGUNA que la explicación de la tarjeta no dijera
     —y mejor, porque la explicación nombra la pieza y la casilla—. La prueba
     que lo fija corre ese mismo barrido.

     Lo único que la explicación no dice es la SEGUNDA OPINIÓN a más
     profundidad, que no es una señal sino un dato del análisis. Por eso el
     renglón sigue existiendo solo para eso, y como el barrido está apagado en
     modo simple, en la app del usuario no aparece nunca: la disposición no se
     mueve. */
  const abajo = f.rev
    ? `\u00b7 a profundidad ${f.rev.prof}: pierde ${f.rev.perdida.toFixed(2)} ` +
      `y es ${CATEGORIAS[f.rev.cat].nombre.toLowerCase()}`
    : "";
  $("senales").textContent = abajo;
  $("senales").classList.toggle("oculto", !abajo);
  /* La tarjeta de la variante. Sin variante abierta no existe, y la pantalla
     queda exactamente como antes de la v0.65. */
  $("prueba").classList.toggle("oculto", !PRUEBA);
  /* LA PUNTEADA REEMPLAZA A LA REAL (v0.76): con una prueba abierta había dos
     tarjetas apiladas, y el usuario las quiso una. Cuesta poco: la comparación
     contra lo que se jugó de verdad ya viaja en la punteada —"pierde 0.00 · en
     la partida exd4 pierde 0.12"— y de la segunda jugada de la variante en
     adelante no hay contra qué comparar, así que ahí la real no decía nada.
     Desde la v0.160 es así en las dos formas del dial. */
  $("veredicto").classList.toggle("oculto", !!PRUEBA);
  if (PRUEBA) {
    const t = textoPrueba(R.profBase || +$("prof").value || 16);
    $("prueba").style.borderLeftColor = t.color;
    $("pIco").textContent = t.ico;
    $("pIco").style.color = t.color;
    $("pTit").textContent = t.tit;
    $("pSub").textContent = t.sub;
    /* vacía y a la vista: guarda su lugar (v0.164); y no pasa de lo
       reservado, como la del veredicto (v1.30) */
    pintarExplicacion("pExp", t.partes || [], false);
    /* EN LA COMPU NO ACHICA MIENTRAS DURE LA VARIANTE (v1.22, revisor de
       UX): con una explicación de dos renglones crecía 19 y, al probar la
       alternativa siguiente, volvía; la lista de las tres mejores saltaba
       entre un clic y el otro. Guarda el alto más grande desde que se
       entró, y lo suelta al salir. */
    const pr = $("prueba");
    if (window.matchMedia(CORTE_ANCHO).matches)
      pr.style.minHeight = Math.max(parseFloat(pr.style.minHeight) || 0, pr.offsetHeight) + "px";
  } else $("prueba").style.minHeight = "";
  /* EL BOTÓN NOMBRA LA JUGADA que reemplaza —"En vez de Re1"—: sin eso no dice
     desde qué posición arranca, y el tablero saltando una jugada atrás al
     tocarlo se lee como un error. Con la variante abierta, es la única salida.

     Y CUÁL DE LOS DOS ES EL GRANDE LO DECIDE EL VEREDICTO, que es lo primero
     que se ve en la revisión de chess.com: con la jugada buena, seguir; con la
     jugada mala, probar otra. El botón deja de ser una opción escondida y pasa
     a ser lo que la app te propone hacer, que es justo lo que le faltaba: la
     jugada mala es la que da ganas de probar otra cosa. */
  ubicarGirar(f);
  /* Adentro de la variante, "anterior" y "siguiente" se mueven POR LA
     VARIANTE. Es la misma promesa de siempre —la posición anterior y la
     siguiente— y no dos botones que significan una cosa u otra según dónde
     estés: lo que cambia es qué línea se está recorriendo. De la partida se
     sale por el botón, que es lo único que dice "volver". */
  $("ant").disabled = PRUEBA ? PRUEBA.ver === 0 : IDX < 0;
  $("sig").disabled = PRUEBA ? PRUEBA.ver === PRUEBA.linea.length && !hayLineaDelMotor()
                             : IDX === ultimaJugada();
  /* [PC] la barra de abajo del tablero (v1.11): ‹ › son los de siempre; el
     principio y el final saltan por la partida, así que con una línea
     probada se apagan (se la llevarían puesta sin aviso, como las flechas
     hasta la v0.143) */
  const conLinea = !!(PRUEBA && PRUEBA.linea.length);
  $("ctlAnt").disabled = $("ant").disabled;
  $("ctlSig").disabled = $("sig").disabled;
  $("ctlPri").disabled = conLinea || IDX < 0;
  $("ctlFin").disabled = conLinea || IDX === ultimaJugada();
}

/* LAS PESTAÑAS DEL PANEL DE LA COMPU (v1.7): Jugadas o Resumen. La elegida
   se recuerda mientras dure la sesión (es una clase de la lateral, que no se
   rehace); arranca en Jugadas, que es lo que se usa jugada a jugada. */
function verPestana(res) {
  $("lateral").classList.toggle("verRes", res);
  $("tabJugadas").setAttribute("aria-selected", String(!res));
  $("tabResumen").setAttribute("aria-selected", String(res));
  if (res) marcarMas($("resAncho"));
}
$("tabJugadas").onclick = () => verPestana(false);
$("tabResumen").onclick = () => verPestana(true);
$("resAncho").addEventListener("scroll", () => marcarMas($("resAncho")), { passive: true });
if (window.ResizeObserver) new ResizeObserver(() => marcarMas($("resAncho"))).observe($("resAncho"));

function pintarResumen(prof) {
  const { filas, cab } = R;
  const B = filas.filter(f => f.turno === "w"), N = filas.filter(f => f.turno === "b");
  /* sin jugadas fuera del libro, una raya grande y el porqué en el renglón de
     abajo, donde va la mediana (v0.174) */
  const prec = fs => { const p = precisionMedia(fs); return p == null ? "\u2014" : Math.round(p); };
  const pie = fs => !fs.length ? "sin jugadas" : precisionMedia(fs) == null ? "no salió del libro"
    : `pérdida típica ${medianaFuera(fs).toFixed(2)}`;

  $("capResumen").textContent =
    `Compara a los dos jugadores. Profundidad ${prof}, modo ${nombreModo()}; ` +
    "los n\u00fameros de distinta profundidad o de distinto modo no se comparan. " +
    "La precisi\u00f3n y la pérdida típica (la mediana de lo que pierde cada jugada, en peones) no cuentan las jugadas de libro.";

  const filaCat = k => `<tr><td><span style="color:var(--c-${k})">${CATEGORIAS[k].icono}</span> ${CATEGORIAS[k].nombre}</td>` +
    `<td>${B.filter(f => f.cat === k).length}</td><td>${N.filter(f => f.cat === k).length}</td></tr>`;

  /* Precisión y mediana salen de la tabla y van arriba, grandes: son las dos
     cifras que de verdad comparan a los jugadores, y entre diez filas de
     recuentos —casi todas en cero en una partida sola— no se veían. */
  const lado = (nom, fs) => `<div><div class="et">${nom}</div>` +
    `<div class="gr">${prec(fs)}</div>` +
    `<div class="pe">${pie(fs)}</div></div>`;
  $("marcador").innerHTML = lado(cab.White || "Blancas", B) + lado(cab.Black || "Negras", N);
  /* el nombre en un renglón que corta con "…" si no entra (v1.22), y entero
     en el globito; desde la v1.55 también en la tabla del celu */
  const nomCab = n => `<th title="${n}"><span class="nom">${n}</span></th>`;

  $("resumen").innerHTML = `
    <thead><tr><th></th>${nomCab(cab.White || "Blancas")}${nomCab(cab.Black || "Negras")}</tr></thead>
    <tbody>${ORDEN.map(filaCat).join("")}</tbody>`;

  /* la de la compu, en la pestaña Resumen del panel (v1.7): la misma tabla
     con la precisión como primera fila, bajo los mismos nombres, en vez de
     las dos tarjetas; los ceros, tenues */
  const cuenta = (fs, k) => { const n = fs.filter(f => f.cat === k).length; return `<td${n ? "" : ' class="cero"'}>${n}</td>`; };
  const celdaPrec = fs => `<td><span class="gr">${prec(fs)}</span><span class="pe">${pie(fs)}</span></td>`;
  /* con las diez categorías, también las que dan 0 para los dos (Juan, sobre
     la v1.7: "no me gusta que se oculten los 0"); lo que no entra lo dice el
     fundido */
  $("resumenAncho").innerHTML = `
    <thead><tr><th></th>${nomCab(cab.White || "Blancas")}${nomCab(cab.Black || "Negras")}</tr></thead>
    <tbody><tr class="prec"><td>Precisi\u00f3n</td>${celdaPrec(B)}${celdaPrec(N)}</tr>` +
    ORDEN.map(k => `<tr><td><span style="color:var(--c-${k})">${CATEGORIAS[k].icono}</span> ${CATEGORIAS[k].nombre}</td>` +
      cuenta(B, k) + cuenta(N, k) + "</tr>").join("") + `</tbody>`;
  $("resumenAncho").title = $("capResumen").textContent;
  marcarMas($("resAncho"));
  /* el Resumen terminado cambia lo que le queda a la curva (v1.24) */
  altoCurva();
}

/* COPIAR PARA EL PROFE DESDE LA PARTIDA (13-dic, pregunta del profe). El
   texto lo arma `textoProfePartida` (posicion.js), con lo que la Partida ya
   analizó: no corre el motor, así que se copia de un toque. Dos botones, el
   del pie del Resumen (celu) y el de la cabecera (compu), un solo manejo.
   La confirmación en el mismo botón, como el de Posiciones: tilde y
   "Copiado" 2 s, con el ancho de reposo como piso para que la cabecera no
   salte. Mientras se analiza, el de la cabecera está apagado; el del celu
   ni se ve (el Resumen sale al terminar). */
const RES_PROFE = { gane: "Gané", perdi: "Perdí", empate: "Tablas" };
const RES_CAB = { "1-0": "ganaron las blancas", "0-1": "ganaron las negras", "1/2-1/2": "tablas" };
function resultadoParaProfe(r, lado) {
  if (!lado) return RES_CAB[r.cab && r.cab.Result] || "";
  const d = desenlace(lado, r.meta, r.cab);
  return d.res ? RES_PROFE[d.res] + (d.motivo && d.motivo !== "otro motivo" ? " por " + d.motivo : "") : "";
}
let REV_PROFE_T = null;
function rotuloRevProfe(copiado) {
  for (const b of document.querySelectorAll(".revProfe")) {
    const svg = b.querySelector("svg");
    if (!b.dataset.icono) b.dataset.icono = svg.innerHTML;
    if (copiado && !b.style.minWidth && b.getClientRects().length) b.style.minWidth = b.getBoundingClientRect().width + "px";
    if (!copiado) b.style.minWidth = "";
    svg.innerHTML = copiado ? '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' : b.dataset.icono;
    b.querySelector(".revProfeTxt").textContent = copiado ? "Copiado" : "Copiar para el profe";
  }
}
function pintarProfePartida() {
  const b = $("revProfeCab"), listo = !!R && !R.parcial;
  b.disabled = !listo;
  b.title = listo ? "La partida con sus momentos críticos, para pegarle al profe" : "Se copia cuando termine el análisis";
}
const copiarProfePartida = seguro("partida: copiar para el profe", () => {
  if (!R || R.parcial) return;
  const lado = ladoDelUsuario(R);
  const t = textoProfePartida(R, lado, location.origin + location.pathname,
    { resultado: resultadoParaProfe(R, lado), apertura: aperturaEs(R.apertura).largo });
  copiarTexto(t, () => {
    rotuloRevProfe(true);
    clearTimeout(REV_PROFE_T);
    REV_PROFE_T = setTimeout(() => rotuloRevProfe(false), 2000);
  }, () => avisar("No se pudo copiar: el navegador no lo deja"));
});
$("revProfe").onclick = copiarProfePartida;
$("revProfeCab").onclick = copiarProfePartida;
