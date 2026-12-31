/* Pasar jugadas es lo que más se repite en esta pantalla, así que además de
   los botones se puede deslizar sobre el tablero, como en cualquier tablero
   digital. Es un atajo, no el camino: los botones siguen ahí para el que no
   descubre el gesto.
   No se llama preventDefault en touchmove a propósito: bloquearía el scroll
   vertical de la página, que es cómo se llega al resto de la vista. */
let tocado = null, recienDeslizado = 0, recienArrastrado = 0, tocadoConElDedo = { t: 0, sq: null };
$("tablero").addEventListener("touchstart", ev => {
  const t = ev.changedTouches[0];
  tocado = { x: t.clientX, y: t.clientY };
}, { passive: true });
/* ARRASTRAR CON EL DEDO (v0.169): si el dedo se apoya en una pieza que puede
   mover, el `touchstart` le saca el gesto al navegador —ni scroll ni
   deslizamiento— y lo sigue el arrastre de piezas, que es también el que
   atiende el toque quieto (el navegador ya no manda el click). Es lo que hacen
   los tableros de internet. `touch-action: none` no sirve acá: Chrome no lo
   lee en las casillas, que son `<rect>` de un SVG (medido: la página
   scrolleaba). Con el motor ocupado no se corta nada: no se puede jugar. */
$("tablero").addEventListener("touchstart", ev => {
  if (!TRABAJANDO && ev.cancelable && ev.target.closest && ev.target.closest("[data-mueve]"))
    ev.preventDefault();
}, { passive: false });
$("tablero").addEventListener("touchend", seguro("deslizar", ev => {
  if (!tocado || !R) return;
  const t = ev.changedTouches[0];
  const dx = t.clientX - tocado.x, dy = t.clientY - tocado.y;
  tocado = null;
  /* arrastrar una pieza con el dedo no es deslizar (v0.169) */
  if (Date.now() - recienArrastrado < 400) return;
  /* pide un gesto claramente horizontal: si no, un scroll con el dedo apoyado
     en el tablero pasaría jugadas sin querer */
  if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  /* el navegador dispara un click al terminar el toque; sin esta marca, un
     deslizamiento que termina sobre un galón pasaría dos jugadas */
  recienDeslizado = Date.now();
  /* Adentro de la variante el deslizamiento la recorre a ella, igual que los
     botones: es el mismo gesto para la misma promesa. */
  if (dx < 0) adelante(); else atras();
}), { passive: true });

/* Los galones. El SVG se redibuja entero en cada jugada, así que el que escucha
   es el contenedor y no cada galón: si no, habría que volver a atar el evento
   cada vez. */
$("tablero").addEventListener("click", seguro("tablero", ev => {
  const sq = ev.target.closest && ev.target.closest("[data-sq]");
  if (!sq) return;
  /* el navegador dispara un click al terminar el toque; sin esta marca, un
     deslizamiento que termina sobre el tablero elegiría una casilla sin querer */
  if (Date.now() - recienDeslizado < 400) return;
  /* y si ESE toque ya lo atendió el arrastre (v0.169), no se cuenta dos veces.
     Por casilla y no solo por tiempo: tocar la pieza y enseguida el destino
     son dos toques, y el segundo tiene que llegar. */
  const casilla = sq.getAttribute("data-sq");
  if (casilla === tocadoConElDedo.sq && Date.now() - tocadoConElDedo.t < 500) return;
  tocarCasilla(casilla);
}));

/* Tocar la curva lleva a esa jugada. Un manejador solo en el contenedor y la
   cuenta a partir del ancho, en vez de N zonas invisibles: con 100 jugadas
   serían 100 rectángulos redibujados en cada paso, y cada uno mediría 3 px, o
   sea menos que un dedo. Así el dedo cae siempre en algo y la jugada la decide
   el redondeo.
   Sirve de índice: se ve dónde se dio vuelta la partida y se va ahí de un toque,
   sin recorrer la tira de jugadas. */
$("curva").addEventListener("click", seguro("curva", ev => {
  if (!R || !R.filas.length) return;
  /* A MEDIAS, LA CAJA ENTERA Y LA PARTIDA ENTERA (v1.43, revisor de UX: la
     curva era el único camino que no llegaba a las pendientes). El dibujo
     ocupa lo analizado (v1.17) y la caja es la partida: la misma cuenta que
     ubica la raya de una pendiente (`.acaPend`). Terminada, el dibujo. */
  const c = $("curva"), cr = c.getBoundingClientRect();
  const r = R.parcial ? { left: cr.left + c.clientLeft, width: c.clientWidth }
                      : (c.firstElementChild || c).getBoundingClientRect();
  if (!r.width) return;
  irA(jugadaEnLaCurva(Math.min(1, (ev.clientX - r.left) / r.width), ultimaJugada() + 1));
}));

/* LA RUEDA SOBRE EL TABLERO PASA JUGADAS (v0.82). Es el gesto estándar de
   cualquier visor de ajedrez en compu. Con el dedo no existe —una pantalla
   táctil no manda `wheel`— así que el celular no se entera.

   SE ACUMULA EL DESPLAZAMIENTO Y RECIÉN AHÍ SE PASA DE JUGADA: un trackpad manda
   docenas de eventos chiquitos por gesto, y una jugada por evento hacía volar la
   partida entera de un manotazo. El umbral de 40 es un empujón corto de trackpad.

   Y UN EVENTO PASA UNA SOLA JUGADA, POR GRANDE QUE SEA (v0.139). Hasta la v0.138
   pasaba una cada 40 y guardaba el resto, pensando que un clic de rueda eran 40.
   No lo son: Chrome manda 100 por clic y otros 120, así que salían 2 y medio
   —"a veces mueve 2, a veces 3", reportado por Juan con un mouse de verdad—. El
   arnés no lo agarraba porque corre a escala 2 y ahí Chromium manda la mitad:
   su clic de 120 llegaba como 60 y pasaba una sola. O sea que el número
   tampoco es fijo entre pantallas, y por eso no se puede contar con él.
   Ahora lo que sobra del umbral se tira: un clic de rueda es un evento y es una
   jugada, mande lo que mande, y el trackpad sigue juntando de a poquito. Firefox
   manda la rueda en renglones y no en píxeles (`deltaMode` 1): se pasa a píxeles
   para que un clic de tres renglones también llegue al umbral.

   Con una variante abierta la rueda RECORRE LA VARIANTE (v0.144), igual que
   los botones, el deslizamiento y las flechas del teclado. Hasta la v0.143 no
   hacía nada, y "nada" con un mouse de verdad era que la página se iba para
   abajo: el mismo gesto pasaba jugadas o scrolleaba según hubiera una prueba
   abierta. */
(function ruedaEnElTablero() {
  let junta = 0;
  $("tablero").addEventListener("wheel", ev => {
    if (!R || $("zonaRevision").classList.contains("oculto")) return;
    if (!ev.deltaY || ev.ctrlKey) return;
    ev.preventDefault();
    const d = ev.deltaY * (ev.deltaMode === 1 ? 40 : ev.deltaMode === 2 ? 400 : 1);
    /* cambiar de sentido arranca de cero: lo juntado para un lado no se le
       descuenta al otro */
    if (Math.sign(d) !== Math.sign(junta)) junta = 0;
    junta += d;
    if (Math.abs(junta) >= 40) {
      pasarConVariante(junta > 0 ? 1 : -1);
      junta = 0;
    }
  }, { passive: false });
})();

/* ARRASTRAR LA PIEZA (v0.84). Con mouse, arrastrar es lo que la mano espera; el
   clic-clic de siempre sigue funcionando igual y es el único camino con el dedo.

   NO ES UN CAMINO NUEVO PARA MOVER: apretar hace exactamente lo que hacía tocar
   —`tocarCasilla` con la casilla de origen, que abre la variante y enciende los
   destinos— y soltar hace lo que hacía el segundo toque. Todo lo que ya estaba
   decidido sobre qué se puede probar y desde dónde vale igual, sin repetirlo.

   LA TRAMPA: `tocarCasilla` llama a `pintarRevision`, que redibuja el SVG entero.
   O sea que la pieza que se agarró DEJA DE EXISTIR en ese mismo instante. Hay que
   volver a buscarla después de encender los destinos, y por eso el arrastre
   arranca recién al cuarto píxel: si arrancara en el `pointerdown`, redibujaría
   el tablero en cada apretón, incluido el que era solo un clic. */
(function arrastrarPiezas() {
  const cont = $("tablero");
  let desde = null, pieza = null, orig = "", x0 = 0, y0 = 0, k = 1, arrastro = false, halo = null;
  const soltarTodo = () => { desde = null; pieza = null; arrastro = false; halo = null; };
  const casillaDe = ev => {
    const t = ev.target.closest && ev.target.closest("[data-sq]");
    return t && t.getAttribute("data-sq");
  };
  cont.addEventListener("pointerdown", seguro("agarrar", ev => {
    if (ev.button !== 0 || TRABAJANDO) return;
    const sq = casillaDe(ev);
    /* con el dedo, solo una pieza que puede mover (v0.169, ver `dibujar`):
       desde cualquier otra casilla el gesto es deslizar o scrollear */
    if (ev.pointerType !== "mouse" &&
        !(ev.target.closest && ev.target.closest("[data-mueve]"))) return;
    /* solo se agarra donde HAY una pieza: sobre una casilla vacía el gesto es
       arrastrar la página, no una jugada que no existe */
    if (!sq || !cont.querySelector(`[data-pz="${sq}"]`)) return;
    desde = sq; x0 = ev.clientX; y0 = ev.clientY; arrastro = false;
  }));
  /* SOLTAR AFUERA DEL TABLERO TAMBIÉN ES SOLTAR (v0.144). Hasta la v0.143 el
     `pointerup` se escuchaba en el tablero, así que soltando afuera no llegaba
     nunca: la pieza quedaba en el aire y, al volver, seguía al mouse sin
     ningún botón apretado. Con el puntero capturado mientras dura el arrastre,
     el tablero recibe el final pase donde pase —también afuera de la ventana—.
     La captura le cambia el `target` al evento, así que la casilla de llegada
     se busca por coordenadas. */
  const casillaEn = ev => {
    const t = document.elementFromPoint(ev.clientX, ev.clientY);
    const c = t && cont.contains(t) && t.closest("[data-sq]");
    return c ? c.getAttribute("data-sq") : null;
  };
  cont.addEventListener("pointermove", seguro("arrastrar", ev => {
    if (!desde) return;
    const dx = ev.clientX - x0, dy = ev.clientY - y0;
    if (!arrastro) {
      /* con el dedo, un poco más: un toque nunca cae quieto */
      if (Math.abs(dx) + Math.abs(dy) < (ev.pointerType === "mouse" ? 4 : 8)) return;
      arrastro = true;
      tocarCasilla(desde, true);
      const svg = cont.querySelector("svg.tab");
      if (!svg) return soltarTodo();
      /* de píxeles de pantalla a unidades del SVG: el tablero se dibuja en su
         propio sistema y se escala al ancho que haya */
      k = svg.viewBox.baseVal.width / svg.getBoundingClientRect().width;
      pieza = cont.querySelector(`[data-pz="${desde}"]`);
      if (!pieza) return soltarTodo();
      orig = pieza.getAttribute("transform");
      /* al final del SVG para que quede ARRIBA de las otras piezas, y sorda al
         mouse para no taparle el `pointerup` a las casillas, que están encima */
      pieza.style.pointerEvents = "none";
      pieza.parentNode.appendChild(pieza);
      /* EL HALO DEBAJO DEL DEDO (v0.169, revisor): el dedo tapa la pieza y la
         casilla de abajo, y se soltaba a ciegas. Un círculo violeta de dos
         casillas de diámetro, centrado en la casilla donde caería, asoma
         alrededor de la yema. En cualquier casilla, no solo en los destinos:
         contesta "¿dónde cae?". Debajo de las piezas, sordo al dedo, sin
         repintar. Con mouse no: el puntero se ve.
         SE DESLIZA de una casilla a la otra (v0.170, Juan: en seco "se siente
         raro, medio rígido, poco fluido"): `cx`/`cy` van por `style` para que
         los anime la transición corta de §1.8 (`.haloDedo`), y arranca en la
         casilla de origen, así el primer tramo también se desliza. */
      if (ev.pointerType !== "mouse") {
        halo = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        halo.setAttribute("r", TAB_S);
        halo.setAttribute("fill", "#6a1b9a");
        halo.setAttribute("opacity", ".2");
        halo.setAttribute("data-halo", "");
        halo.setAttribute("class", "haloDedo");
        halo.style.cx = sqCx(desde) + "px"; halo.style.cy = sqCy(desde) + "px";
        halo.style.pointerEvents = "none";
        halo.setAttribute("visibility", "visible");
        svg.insertBefore(halo, svg.querySelector("[data-pz]"));
      }
      try { cont.setPointerCapture(ev.pointerId); } catch (e) { /* sin captura, como antes */ }
    }
    if (!pieza) return;
    /* las transformaciones se aplican de izquierda a derecha, así que el
       corrimiento va ADELANTE del que ya tenía y no lo pisa */
    pieza.setAttribute("transform",
      `translate(${(dx * k).toFixed(2)} ${(dy * k).toFixed(2)}) ${orig}`);
    if (halo) {
      const sq = casillaEn(ev);
      /* si el dedo salió del tablero y vuelve, el halo aparece donde entra, sin
         deslizarse desde la última casilla (revisor, v0.170) */
      const volvia = halo.getAttribute("visibility") === "hidden";
      halo.setAttribute("visibility", sq ? "visible" : "hidden");
      if (sq) {
        if (volvia) halo.style.transition = "none";
        halo.style.cx = sqCx(sq) + "px"; halo.style.cy = sqCy(sq) + "px";
        if (volvia) { halo.getBoundingClientRect(); halo.style.transition = ""; }
      }
    }
  }));
  cont.addEventListener("pointerup", seguro("soltar", ev => {
    if (!desde) return;
    const hubo = arrastro, origen = desde;
    const hasta = hubo ? casillaEn(ev) : null;
    soltarTodo();
    /* fue un clic: lo atiende el click. Con el dedo no hay click —lo cortó el
       `touchstart`, ver el deslizamiento—, así que se atiende acá (v0.169) */
    if (!hubo) {
      if (ev.pointerType !== "mouse") { tocadoConElDedo = { t: Date.now(), sq: origen }; tocarCasilla(origen); }
      return;
    }
    /* el `touchend` llega después y no tiene que leer el arrastre como un
       deslizamiento (v0.169) */
    recienArrastrado = Date.now();
    /* Soltar en la misma casilla, o fuera del tablero, devuelve la pieza a su
       lugar —por eso el repintado— pero la deja ELEGIDA, con sus destinos
       encendidos. No es un descuido: agarrar ya fue un `tocarCasilla`, así que
       levantar la pieza y volver a apoyarla termina igual que hacerle un clic,
       que es lo que pasa en cualquier tablero de internet. Medido: la pieza
       queda marcada, sin abrir la variante (v0.152). */
    if (!hasta || hasta === origen) pintarRevision();
    else tocarCasilla(hasta);
  }));
  cont.addEventListener("pointercancel", seguro("cancelar", () => {
    if (arrastro) { soltarTodo(); pintarRevision(); } else soltarTodo();
  }));
  /* el click que el navegador dispara al final de un arrastre no tiene que
     contar como toque: si no, soltar sobre una casilla la elegiría dos veces */
  cont.addEventListener("click", ev => {
    if (arrastro) { ev.stopPropagation(); ev.preventDefault(); }
  }, true);
})();

/* EL BOTÓN DERECHO DIBUJA (v0.85). Acá está solo el gesto; el porqué y el dibujo
   están arriba, en el comentario de `svgMarcas`. Va aparte del arrastre porque no
   comparte nada con él —el arrastre solo escucha el botón izquierdo— y meterlos
   en la misma función la obligaría a acordarse de qué botón la llamó.

   BORRAR ES REPETIR EL MISMO GESTO, que es como funciona afuera. Y para borrar
   todo de una está el clic izquierdo, sin escribir una línea: cualquier clic en
   el tablero termina en `tocarCasilla`, o sea en `pintarRevision`, que las limpia. */
(function marcarConElDerecho() {
  const cont = $("tablero");
  let desde = null;
  const casillaDe = ev => {
    const t = ev.target.closest && ev.target.closest("[data-sq]");
    return t && t.getAttribute("data-sq");
  };
  /* sin esto el menú del navegador se come el gesto a mitad de camino */
  cont.addEventListener("contextmenu", ev => ev.preventDefault());
  cont.addEventListener("pointerdown", seguro("marcar", ev => {
    if (ev.button !== 2) return;
    desde = casillaDe(ev);
  }));
  cont.addEventListener("pointerup", seguro("marcar-soltar", ev => {
    if (ev.button !== 2) return;
    const a = desde, z = casillaDe(ev);
    desde = null;
    /* soltar afuera del tablero cancela: es la forma de arrepentirse a mitad de
       una flecha sin dejar nada dibujado */
    if (!a || !z) return;
    const i = MARCAS_TAB.findIndex(m => m.a === a && m.z === z);
    if (i >= 0) MARCAS_TAB.splice(i, 1); else MARCAS_TAB.push({ a, z });
    pintarMarcas();
  }));
})();

/* SALTAR AL PRÓXIMO ERROR (v0.82). Una partida se revisa por los errores, no
   jugada por jugada, y las categorías ya están calculadas: la tecla las usa.
   Salta solo entre las JUGADAS PROPIAS, que es lo mismo que decide qué se pinta
   en la tira, salvo que estén pintadas las dos. */
const MALAS = new Set(["imprecision", "error", "omision", "grave"]);
function saltarAMala(dir) {
  if (!R) return;
  const lado = ladoDelUsuario(R);
  /* desde una pendiente (v1.43), para atrás arranca en la última analizada */
  for (let i = Math.min(IDX + dir, dir < 0 ? R.filas.length - 1 : IDX + dir); i >= 0 && i < R.filas.length; i += dir) {
    const x = R.filas[i];
    if (lado && !VER_AMBOS && x.turno !== lado) continue;
    if (MALAS.has(presentar(x).clave)) { irA(i); return; }
  }
}

/* el Tab que da la vuelta adentro de una hoja `aria-modal` */
function tabAdentro(hoja, ev) {
  const fs = [...hoja.querySelectorAll("button, input, select, textarea, a[href], [tabindex]")]
    .filter(x => !x.disabled && x.tabIndex >= 0 && x.getClientRects().length);
  const i = fs.indexOf(document.activeElement);
  if (fs.length && (i < 0 || (ev.shiftKey ? i === 0 : i === fs.length - 1))) {
    ev.preventDefault();
    fs[ev.shiftKey ? fs.length - 1 : 0].focus();
  }
}

/* en la compu, las flechas. Se ignoran mientras se escribe en un campo. */
document.addEventListener("keydown", seguro("teclas", ev => {
  const tecla = ev.key;
  /* la columna de coronación de Posiciones (v1.68) se queda con sus teclas */
  if (teclaCorona(ev)) return;
  /* Escape cierra la hoja, y sale antes que todo lo demás: con los ajustes
     abiertos, las flechas no tienen que estar navegando la partida de atrás. */
  /* la hoja de Posiciones (v1.2), con las mismas dos reglas */
  if (hojaPosAbierta()) {
    if (tecla === "Escape" || (tecla === "?" && HOJA_POS === "hojaPos")) { ev.preventDefault(); verHojaPos(false); }
    if (tecla === "Tab") tabAdentro($(HOJA_POS), ev);
    return;
  }
  if (!$("hojaAjustes").classList.contains("oculto")) {
    if (tecla === "Escape" || tecla === "?") { ev.preventDefault(); verAjustes(false); }
    /* TAB NO SE ESCAPA DE LA HOJA (v0.153, [PC]): es `aria-modal`, así que
       el foco da la vuelta adentro en vez de irse a los botones de atrás,
       que con la hoja abierta no se ven. */
    if (tecla === "Tab") tabAdentro($("hojaAjustes"), ev);
    return;
  }
  /* LAS FILAS DE PARTIDAS SON BOTONES (v0.153, [PC]): Tab llega a cada una y
     Enter o Espacio la abren, igual que el clic. */
  if ((tecla === "Enter" || tecla === " ") && ev.target.matches && ev.target.matches(".lista > div[data-i]")) {
    ev.preventDefault(); ev.target.click(); return;
  }
  /* [PC] ↑ ↓ RECORREN LAS FILAS DE LA TABLA (v1.15, revisor) con el foco en
     una, y ← → pasan de mes en el inicio, como las flechas del título */
  if ((tecla === "ArrowUp" || tecla === "ArrowDown") && !ev.ctrlKey && !ev.altKey && !ev.metaKey &&
      ev.target.matches && ev.target.matches(".lista > div[data-i]")) {
    const otra = tecla === "ArrowDown" ? ev.target.nextElementSibling : ev.target.previousElementSibling;
    if (otra && otra.matches("div[data-i]")) { ev.preventDefault(); otra.focus(); }
    return;
  }
  if ((tecla === "ArrowLeft" || tecla === "ArrowRight") && !ev.ctrlKey && !ev.altKey && !ev.metaKey &&
      VISTA === "inicio" && AJ_COMPU() && !ev.target.matches("input, select, textarea") &&
      !$("zonaMeses").classList.contains("oculto")) {
    ev.preventDefault(); pasarMes(tecla === "ArrowRight" ? 1 : -1); return;
  }
  /* LA LISTA DE JUGADAS SE RECORRE CON ↑ ↓, INICIO Y FIN (v0.153, [PC]) cuando
     tiene el foco: es una lista vertical y ←/→ ya pasan desde cualquier lado.
     Solo con el foco ahí, porque sin él ↑ ↓ e Inicio/Fin mueven la página. */
  if (ev.target === $("jugadas") && R && !ev.ctrlKey && !ev.altKey && !ev.metaKey &&
      ["ArrowUp", "ArrowDown", "Home", "End"].includes(tecla)) {
    ev.preventDefault();
    if (tecla === "ArrowUp" || tecla === "ArrowDown") pasarConVariante(tecla === "ArrowDown" ? 1 : -1);
    else irA(tecla === "Home" ? -1 : ultimaJugada());
    return;
  }
  /* SIN Ctrl, Alt NI Meta TAMPOCO LAS FLECHAS (v0.144): Alt+← es "atrás" del
     navegador y Cmd+← en una Mac también, y hasta la v0.143 la app se los
     comía y encima pasaba una jugada. */
  const sola = !ev.ctrlKey && !ev.altKey && !ev.metaKey;
  const nave = sola && (tecla === "ArrowLeft" || tecla === "ArrowRight");
  /* [PC] EN POSICIONES, Ctrl/Cmd+Z deshace (v1.2.1, revisor; ← también
     hasta que llegó navegar). No mientras se escribe ni se elige en un
     select, y nunca con la Partida a la vista. */
  /* [PC] con el foco en el tablero, las flechas mueven el cursor y Enter
     toca (`teclaTableroPos`, etapa 4) */
  if (VISTA === "posicion" && teclaTableroPos(ev)) return;
  /* [PC] P pide la Pista (etapa 4, "Posiciones con teclado"): como N, la
     inicial de lo que hace; la "p" de la Partida (previo error) vive en otra
     pantalla y no se cruza */
  if (VISTA === "posicion" && sola && !ev.shiftKey && tecla.toLowerCase() === "p" && !ev.target.matches("input, select, textarea")) {
    ev.preventDefault();
    if (!$("posPista").disabled) $("posPista").click();
    return;
  }
  /* [PC] `?` ABRE "CÓMO SE JUEGA" BAJADO HASTA LOS ATAJOS (etapa 4), como
     la tuerca en la Partida: la misma tecla dice lo mismo en las dos */
  if (VISTA === "posicion" && tecla === "?" && sola && AJ_COMPU() && !ev.target.matches("input, select, textarea")) {
    ev.preventDefault();
    verHojaPos(true, "hojaPos");
    $("posAtajos").scrollIntoView({ block: "start" });
    $("posAtajos").focus({ preventScroll: true });
    return;
  }
  /* [PC] N dicta o escribe la nota de la próxima jugada (11-dic) */
  if (VISTA === "posicion" && sola && !ev.shiftKey && tecla.toLowerCase() === "n" && !ev.target.matches("input, select, textarea")) {
    ev.preventDefault();
    if (!$("posNota").disabled) $("posNota").click();
    return;
  }
  /* [PC] NAVEGAR LAS JUGADAS (etapa 4): ← → pasan de a una, Inicio y Fin
     van a la punta, como en la Partida. ← deshacía desde la v1.2.1; ahora
     deshace Ctrl/Cmd+Z, que es la tecla de deshacer de toda la compu */
  if (VISTA === "posicion" && POS && !ev.target.matches("input, select, textarea") && sola && !ev.shiftKey &&
      ["ArrowLeft", "ArrowRight", "Home", "End"].includes(tecla)) {
    ev.preventDefault();
    const ult = POS.fens.length - 1;
    irAVistaPos(tecla === "Home" ? 0 : tecla === "End" ? ult : vistaPos() + (tecla === "ArrowRight" ? 1 : -1));
    return;
  }
  if (VISTA === "posicion" && !ev.target.matches("input, select, textarea") &&
      ((ev.ctrlKey || ev.metaKey) && !ev.altKey && !ev.shiftKey && tecla.toLowerCase() === "z")) {
    ev.preventDefault();
    if (!$("posDeshacer").disabled) $("posDeshacer").click();
    return;
  }
  /* Escape sale de Armar posición sin cambiar nada, como "‹" (v1.4) */
  if (tecla === "Escape" && VISTA === "armar") { ev.preventDefault(); volver(); return; }
  /* Escape sale de la variante: es el botón "volver", en el teclado */
  if (tecla === "Escape" && PRUEBA && !$("zonaRevision").classList.contains("oculto")) {
    ev.preventDefault(); salirDePrueba(); return;
  }
  /* y sin variante, desmarca la pieza elegida (v0.152) */
  if (tecla === "Escape" && marcada() && !$("zonaRevision").classList.contains("oculto")) {
    ev.preventDefault(); MARCADA = null; pintarRevision(); return;
  }
  /* [PC] `?` MUESTRA LOS ATAJOS (v1.11, DISENO §1.12: un atajo que nadie
     conoce no existe): abre el menú de la tuerca con los atajos a la vista,
     al pie. Solo en la compu, que es donde está el menú colgado. */
  if (tecla === "?" && !ev.ctrlKey && !ev.metaKey && !ev.altKey && AJ_COMPU() &&
      !ev.target.matches("input, select, textarea")) {
    /* solo con la Partida a la vista: los atajos son de ahí, y en el inicio
       o en Posiciones no harían nada (revisor, v1.11) */
    if (!R || $("zonaRevision").classList.contains("oculto") || !$("btnAjustes").getClientRects().length) return;
    ev.preventDefault();
    verAjustes(true, "btnAjustes");
    $("ajAtajos").scrollIntoView({ block: "start" });
    $("ajAtajos").focus({ preventScroll: true });
    return;
  }
  /* `n` y `p` de próximo y previo error. Sin Ctrl ni Alt: si no, se comen los
     atajos del navegador. */
  const salto = (tecla === "n" || tecla === "p") && sola;
  /* [PC] Inicio, Fin y `f` (v1.11), los de la barra de abajo del tablero.
     Inicio y Fin desde cualquier lado y no solo con el foco en la planilla;
     con una línea probada no hacen nada, como el botón */
  const punta = sola && (tecla === "Home" || tecla === "End");
  const girar = sola && tecla === "f";
  /* `m`, la flecha de la mejor (v1.50), como su botón */
  const flecha = sola && tecla === "m";
  if (punta || girar || flecha) {
    if (!R || $("zonaRevision").classList.contains("oculto")) return;
    if (ev.target.matches("input, select, textarea")) return;
    ev.preventDefault();
    if (girar) $("btnGirar").click();
    else if (flecha) alternarMejor();
    else if (!(PRUEBA && PRUEBA.linea.length)) irA(tecla === "Home" ? -1 : ultimaJugada());
    return;
  }
  if (!nave && !salto) return;
  if (!R || $("zonaRevision").classList.contains("oculto")) return;
  const t = ev.target.tagName;
  if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT") return;
  ev.preventDefault();
  /* con una variante abierta, `n` y `p` no hacen nada (v0.168): saltaban de
     jugada en la partida y se llevaban puesta la línea probada sin aviso */
  if (salto) { if (!(PRUEBA && PRUEBA.linea.length)) saltarAMala(tecla === "n" ? 1 : -1); }
  /* por `atras` y `adelante`, los de los botones: con una variante abierta la
     recorren a ella. Hasta la v0.143 las flechas llamaban a `irA`, que la
     cerraba sin avisar y se llevaba la línea probada. */
  else pasarConVariante(tecla === "ArrowRight" ? 1 : -1);
}));
/* Flechas y rueda. UNA VARIANTE SIN JUGADAS NO CUENTA COMO VARIANTE. Hasta la
   v0.151 cualquier clic en el tablero abría una —"Elegiste a8"— aunque no se
   jugara nada; desde la v0.152 el clic solo marca la pieza (`MARCADA`), y la
   única vacía que queda es la de las alternativas ("Probá otra jugada"), que
   arranca una jugada atrás. Ahí tampoco hay línea que recorrer. Si se la tratara como
   abierta, un clic suelto (el que borra las marcas, o soltar una pieza afuera)
   dejaba muertas las flechas y la rueda. Se pasa de jugada por la partida, que
   la cierra, y no se pierde nada. Va acá y no en `atras`/`adelante`, que son
   los de los botones y el deslizamiento del celu: esos no cambian. */
function pasarConVariante(dir) {
  if (PRUEBA && !PRUEBA.linea.length) return irA(IDX + dir);
  if (dir > 0) adelante(); else atras();
}

$("volverDeLaPartida").onclick = seguro("volver", volver);
$("volverDelMes").onclick = seguro("volver", volver);
$("tarjetaMes").onclick = seguro("ver el mes", () =>
  HAY.mes ? irAPantalla("mes") : correrMes(true, true));

/* con usuario guardado se arranca plegado y buscando (v0.120) */
try {
  const u = localStorage.getItem("usuario");
  /* salvo que antes de arrancar se haya escrito otro nombre y tocado Buscar:
     ese gana, lo corre el toque guardado de abajo (revisor de UX, v1.0.10) */
  const escrito = window.TOQUE_PENDIENTE === "buscar" && $("usuario").value.trim();
  /* lo que llegó del Compartir de chess.com (v1.39) se abre cuando termina
     de cargar el mes del usuario guardado; sin usuario, enseguida */
  const compartida = partidaCompartida(location.search);
  if (u && !escrito) {
    $("usuario").value = u; $("yaUsuarioNombre").textContent = u; entrada(false);
    const busca = $("buscar").onclick();
    if (compartida) busca.then(seguro("abrir lo compartido", () => abrirCompartido(compartida)));
    /* sin nada compartido, la última partida se analiza sola si terminó
       hace poco (v1.44) */
    else busca.then(seguro("volver a la partida o al mes", volverConDatos)).then(seguro("la última partida", intentarSola));
  } else if (compartida) seguro("abrir lo compartido", () => abrirCompartido(compartida))();
} catch (e) { /* incógnito */ }
/* Buscar tocado antes de que arrancara el módulo (v1.0.10, script
   clásico): se corre ahora. Si el usuario guardado ya largó la búsqueda,
   Buscar está apagado y no se repite. El aviso de "arrancando" se borra
   siempre, también el de los otros botones, que no se repiten. */
{
  const pend = window.TOQUE_PENDIENTE;
  window.TOQUE_PENDIENTE = null;
  if (/arrancando/.test($("estado").textContent)) estado("");
  if (pend === "buscar" && !$("buscar").disabled && $("buscar").offsetParent !== null) $("buscar").click();
}

const atras = () => PRUEBA ? verDeLaVariante(PRUEBA.ver - 1) : irA(IDX - 1);
/* al final de la variante, "siguiente" sigue la línea del motor (v1.50) */
const adelante = () => !PRUEBA ? irA(IDX + 1)
  : PRUEBA.ver === PRUEBA.linea.length ? seguirLaLinea() : verDeLaVariante(PRUEBA.ver + 1);
$("ant").onclick = seguro("anterior", atras);
$("sig").onclick = seguro("siguiente", adelante);
$("ctlAnt").onclick = seguro("anterior", atras);
$("ctlSig").onclick = seguro("siguiente", adelante);
$("ctlPri").onclick = seguro("principio", () => irA(-1));
$("ctlFin").onclick = seguro("final", () => irA(ultimaJugada()));
try { VER_MEJOR = localStorage.getItem("siempreMejor") === "si"; } catch (e) { /* incógnito */ }

/* ARRASTRAR LA TIRA CON EL MOUSE (v0.80). Reportado desde una compu: en un
   celular el dedo scrollea la tira sola, pero con mouse arrastrar un
   `overflow-x` no la mueve, SELECCIONA EL TEXTO. Y la rueda vertical tampoco:
   sobre un contenedor horizontal el navegador no hace nada y se va la página
   para abajo. Se agregan las dos cosas, y ninguna toca lo que pasa con el dedo:
   `pointerType` filtra el mouse, y el dedo sigue por el camino de siempre. */
(function arrastrarLaTira() {
  const sc = $("tiraSc");
  let x0 = 0, s0 = 0, agarrada = false, arrastro = false;
  sc.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse") return;
    agarrada = true; arrastro = false; x0 = e.clientX; s0 = sc.scrollLeft;
  });
  sc.addEventListener("pointermove", e => {
    if (!agarrada) return;
    const d = e.clientX - x0;
    /* UMBRAL DE 4 px para que un CLIC siga siendo un clic: sin esto, el temblor
       de la mano al apretar contaba como arrastre y tocar una jugada dejaba de
       llevarte a esa jugada. */
    if (!arrastro && Math.abs(d) < 4) return;
    /* capturado mientras dura (v0.144): la tira mide 30 px de alto y la mano se
       sale para arriba o para abajo; sin esto el arrastre se cortaba ahí */
    if (!arrastro) { try { sc.setPointerCapture(e.pointerId); } catch (x) { /* sin captura, como antes */ } }
    arrastro = true;
    sc.classList.add("arrastrando");
    sc.scrollLeft = s0 - d;
  });
  /* el clic se cancela EN CAPTURA y solo si hubo arrastre: así soltar arriba de
     una jugada después de arrastrar no navega, y soltar sin arrastrar sí. */
  sc.addEventListener("click", e => {
    if (arrastro) { e.stopPropagation(); e.preventDefault(); }
  }, true);
  const soltar = () => { agarrada = false; sc.classList.remove("arrastrando"); };
  sc.addEventListener("pointerup", soltar);
  sc.addEventListener("pointercancel", soltar);
  sc.addEventListener("pointerleave", soltar);
  /* la rueda solo se roba el gesto CUANDO HAY PARA DÓNDE IR: en una tira corta
     —una partida de seis jugadas— la rueda tiene que seguir scrolleando la
     página, que es lo que el usuario espera. */
  sc.addEventListener("wheel", e => {
    if (e.deltaX || !e.deltaY) return;
    if (sc.scrollWidth <= sc.clientWidth) return;
    e.preventDefault();
    sc.scrollLeft += e.deltaY;
  }, { passive: false });
})();

/* EL INTERRUPTOR DE LA FLECHA (v0.117 en el cuadrito; desde la v1.50, un
   botón propio): prende y apaga la preferencia, la misma que se guarda.
   Responde siempre, también en una jugada que ya era la mejor. */
const alternarMejor = seguro("mejor", () => {
  VER_MEJOR = !VER_MEJOR;
  try { localStorage.setItem("siempreMejor", VER_MEJOR ? "si" : "no"); } catch (e) { /* incógnito */ }
  pintarRevision();
});
/* desde la v1.50 la flecha se prende al costado del tablero (en la compu,
   en la barra de abajo) y el cuadrito juega la mejor */
for (const id of ["btnFlecha", "ctlFlecha", "btnFlechaFila"]) $(id).onclick = alternarMejor;
const tocarMejor = seguro("jugar la mejor", () => {
  if (!$("tileMejor").classList.contains("inerte")) jugarLaMejor();
});
$("tileMejor").onclick = tocarMejor;
$("tileMejor").onkeydown = ev => {
  if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); tocarMejor(ev); }
};
/* La ÚNICA puerta de entrada a la variante es tocar una pieza (v0.74). El botón
   que abría una "en vez de esta jugada" se fue con la fila de botones grandes:
   vivía donde no se ve el tablero, así que no se usaba. Para reemplazar una
   jugada propia se vuelve una con el galón y se toca una pieza, que es lo mismo
   que hace el "Reintentar" de chess.com.
   Este botón solo sale de la variante, y por eso vive adentro de su tarjeta. */
$("btnProbar").onclick = seguro("volver de la variante", salirDePrueba);
$("btnGirar").onclick = seguro("girar", () => { GIRADO = !GIRADO; pintarRevision(); anotarPartida(); });
$("btnGirarTab").onclick = $("btnGirar").onclick;
$("ctlGirar").onclick = $("btnGirar").onclick;
/* Un observador y no `resize`: la Partida se pinta todavía escondida (antes
   de pasar de pantalla), y ahí el SVG mide 0 y el botón caía en cualquier
   lado. El observador avisa cuando el tablero aparece y cuando cambia de
   tamaño, que son las dos veces que hay que volver a ubicarlo. */
/* sobre `.revtab` y no sobre `#tablero`: el tablero mide 360 en casi cualquier
   ancho, así que al girar el celu se movía sin cambiar de tamaño y el
   observador no saltaba (lo midió el revisor: de 412 a 400 el botón quedaba
   afuera de la pantalla hasta pasar de jugada). La fila sí cambia de ancho. */
/* cruzar el corte de la compu muda la tira y Girar: se repinta entero */
window.matchMedia(CORTE_ANCHO).addEventListener("change", () => {
  if (R && !$("zonaRevision").classList.contains("oculto")) pintarRevision();
});
/* y la tira vuelve a centrar la elegida: con una variante abierta, achicar la
   ventana la dejaba tapada por el desvanecido (revisor, v0.125) */
/* en el cuadro siguiente y no adentro del callback (v1.24): lo que se ubica
   puede cambiar el tamaño del tablero —las tres columnas le sacan hasta
   8 px, `--ladoTres`— y cambiar lo observado adentro de su propio callback
   es "ResizeObserver loop" (salía al abrir una partida a 1920 con la barra
   vertical y reloj). En el cuadro siguiente el observador vuelve a avisar,
   ya con las mismas cuentas, y queda quieto. */
let girarPend = false;
new ResizeObserver(() => {
  if (girarPend) return;
  girarPend = true;
  requestAnimationFrame(() => {
    girarPend = false;
    if (R && (IDX < 0 || filaVista(IDX))) { ubicarGirar(IDX < 0 ? null : filaVista(IDX)); centrarTira(); }
  });
}).observe(document.querySelector(".revtab"));

/* RECARGAR DEJA EN LA MISMA PANTALLA (Arreglos, Juan 9-dic: "si le doy a
   actualizar en mis posiciones, vuelve al inicio, en vez de quedarse
   ahí"). La pantalla se anota en `history.state` sobre la misma dirección
   (`irAPantalla`; a propósito, para que recargar no dé 404 en GitHub
   Pages) y la entrada sobrevive a recargar, pero al arrancar nada la leía.
   La partida de Posiciones ya volvía (`abreLaGuardada`, v1.49); esto suma
   Mis posiciones, Armar con su tablero y Aprender con su camino y su lado
   (`anotarEnLaEntrada`). La Partida y el Mes necesitan sus datos: los
   abre `volverConDatos`, abajo, cuando llega la lista. Va al final: lo que se lee
   (`ARM`, `EXPL`) ya existe. */
function volverADondeEstaba() {
  const st = history.state;
  if (!st || VISTA !== "inicio") return;
  if (st.vista === "posiciones") { quieto(); mostrarVista("posiciones"); return; }
  if (st.vista === "armar") {
    const a = st.arm;
    const fen = POS && !POS.error ? fenPos() : FEN_INICIAL;
    ARM = a && a.cas && typeof a.cas === "object" && (a.turno === "w" || a.turno === "b")
      ? { cas: Object.assign({}, a.cas), turno: a.turno, pieza: null }
      : { cas: casillasDe(fen), turno: fen.split(" ")[1] === "b" ? "b" : "w", pieza: null };
    HAY.armar = true;
    quieto(); mostrarVista("armar"); pintarArmar();
    return;
  }
  if (st.vista === "aprender") {
    const e = st.expl;
    /* el usuario ya es el de ahora: `entrarExpl` no borra el camino */
    EXPL.usuario = USUARIO;
    if (e && Array.isArray(e.camino) && e.camino.every(j => typeof j === "string")) EXPL.camino = e.camino.slice();
    if (e && (e.lado === "w" || e.lado === "b")) EXPL.lado = e.lado;
    cargarLibro().then(() => { if (VISTA === "aprender") pintarExpl(); });
    cargarGente();
    quieto(); mostrarVista("aprender");
  }
}
volverADondeEstaba();

/* LA PARTIDA Y EL MES, AL RECARGAR (Arreglos, "Actualizar lleva siempre al
   inicio", la parte que faltaba): necesitan la lista del mes y la caché, así
   que se abren cuando termina de cargar la del usuario guardado (arriba).
   El mes anotado se carga si no es el que está; el Mes se rearma desde la
   caché (`correrMes(true, true)`); la Partida, solo si ya estaba analizada
   (lo que no estaba no se larga a analizar solo), en su jugada y su lado.
   Las guardas, leídas después de cada espera: si Juan ya se fue a otra
   pantalla o tocó otra cosa, no se lo lleva. La entrada ya es de esa
   pantalla, así que `irAPantalla` no empuja otra. */
async function volverConDatos() {
  const st = history.state, d = st && st.datos;
  const sigue = () => VISTA === "inicio" && history.state === st && !OCUPADO;
  if (!st || (st.vista !== "partida" && st.vista !== "mes") || !d || !MESES.includes(d.mes) || !sigue()) return;
  if ($("meses").value !== d.mes) { $("meses").value = d.mes; await cargarMes(d.mes); }
  if (!sigue() || $("meses").value !== d.mes || !ESCANEADO) return;
  if (st.vista === "mes") { if (PREC.size) await correrMes(true, true); return; }
  const g = PARTIDAS.find(x => idPartida(x) === d.id);
  if (!g || !PREC.has(d.id) || varianteRara(g.pgn, g.rules)) return;
  ELEGIDA = g.pgn; ELEGIDA_ID = d.id; ELEGIDA_META = g; ELEGIDA_YO = null;
  await analizarElegida({ volver: d });
}

} catch (e) {
  window.mostrarError("al armar la p\u00e1gina", (e && e.message) || e);
  if (e && e.stack) document.getElementById("errores").textContent +=
    "\n" + e.stack.split("\n").slice(0, 3).join("\n");
  document.getElementById("diag").textContent = window.VERSION + " \u00b7 fall\u00f3 al iniciar";
}

