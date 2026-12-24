const NOMBRE_PIEZA = { p: "Peón", n: "Caballo", b: "Alfil", r: "Torre", q: "Dama", k: "Rey" };
const TRAMOS = [["1 a 10", n => n <= 10], ["11 a 25", n => n > 10 && n <= 25],
                ["26 a 40", n => n > 25 && n <= 40], ["41 en adelante", n => n > 40]];

const FRANJAS = [["menos de +2", x => x < 2], ["+2 a +5", x => x >= 2 && x < 5],
                 ["+5 a +8", x => x >= 5 && x < 8], ["+8 o m\u00e1s", x => x >= 8]];

/* jugada siguiente a una mala, dentro de la misma partida y solo entre jugadas
   propias: la de al lado en la lista del usuario, no la del rival */
function paresDeErrores(porPartida) {
  const trasMala = [], resto = [];
  porPartida.forEach(fs => {
    for (let i = 1; i < fs.length; i++) (esMala(fs[i - 1]) ? trasMala : resto).push(fs[i]);
  });
  return { trasMala, resto };
}

function pintarDetalle(todas, porPartida, tiempo) {
  const conCap = todas.filter(f => f.capBuena);
  tablaReparto("mesCapturas", "capCapturas",
    "De las veces que la mejor jugada del motor era una captura que ganaba " +
    "material, qué se hizo. Es la pregunta de cuántas veces había material a " +
    "la vista y no se vio. La columna Malas es un control: la primera fila " +
    "tiene que dar cero, porque jugar la mejor jugada no puede perder nada. " +
    "La segunda y la tercera fila NO son material perdido: cobraste lo mismo " +
    "con otra pieza, o comiste otra cosa que valía igual o más; lo que cueste " +
    "eso lo dice la columna Malas.",
    /* (este texto ahora vive detrás del ?, no encima de la tabla) */
    [Object.assign(tasa(conCap.filter(f => f.tomoBuena), "La vi y la tomé"),
                   { canario: true }),
     tasa(conCap.filter(f => f.tomoConOtra), "La tomé con otra pieza"),
     /* comer otra cosa que vale igual o más no es no verla (tanda de la
        tarjeta, 2-dic): va aparte de "Tomé otra", que es la que se perdió */
     tasa(conCap.filter(f => f.comioIgual), "Tomé otra de igual o más valor"),
     tasa(conCap.filter(f => !f.tomoBuena && !f.tomoConOtra && !f.comioIgual && f.esCaptura), "Tomé otra"),
     tasa(conCap.filter(f => !f.tomoBuena && !f.tomoConOtra && !f.esCaptura), "No capturé")],
    "Situación");
  const vi = conCap.filter(f => f.tomoBuena).length;
  titular("mesCapturas", !conCap.length ? ""
    : conCap.length === 1 ? `${vi ? "Tomaste" : "No tomaste"} la única que ganaba material`
    : `Tomaste ${vi} de las ${conCap.length} que ganaban material`);

  const { trasMala } = paresDeErrores(porPartida);
  tablaContrastes("mesMecanismos", "capMecanismos",
    "Compara situaciones, no jugadas: qué porcentaje de las jugadas con ese " +
    "mecanismo salió mal.",
    [contraste(todas, f => f.colgada, "Dejé comible la pieza que moví"),
     { nombre: "Jugada siguiente a una mala", dentro: trasMala, con: tasa(trasMala) }],
    "Mecanismo", tasa(todas));
  const general = tasa(todas);
  $("capJugadas").textContent = general.total && pocasJugadas(general)
    ? "Pocas jugadas para comparar todavía" : "";
  titular("mesMecanismos", titularTasas(
    [contraste(todas, f => f.colgada, "Dejé comible la pieza que moví"),
     { nombre: "Jugada siguiente a una mala", con: tasa(trasMala) }], general, n => n, true));

  const piezas = Object.keys(NOMBRE_PIEZA).map(k =>
    tasa(todas.filter(f => f.pieza === k), NOMBRE_PIEZA[k])).filter(x => x.total);
  tablaTasas("mesPieza", "capPieza",
    "Compara situaciones, no jugadas: con qué pieza se movió, y de esas " +
    "jugadas qué parte fue la mejor y qué parte salió mal.",
    piezas, "Pieza", tiempo);
  titular("mesPieza", titularTasas(piezas, general, rotuloPieza));

  const tramos = TRAMOS.map(([nom, test]) => tasa(todas.filter(f => test(f.n)), nom));
  tablaTasas("mesTramo", "capTramo",
    "Compara situaciones, no jugadas: en qué momento de la partida se jugó, " +
    "y qué parte fue la mejor y qué parte salió mal. Las de libro no " +
    "cuentan para la mejor: ahí no se elige.",
    tramos, "Tramo", tiempo);
  titular("mesTramo", titularTasas(tramos, general, rotuloTramo));
}

/* De dónde salen los números de las tablas. La lista de partidas NO pasa por
   acá: esa es del mes elegido siempre, porque es para abrir una partida.
   Las filas del mes traen `cat` ya resuelto; las flacas del barrido traen las
   dos etiquetas en `cats` y se elige acá, que es lo que hace instantáneo el
   cambio de modo sin haber guardado las evaluaciones. */
function datosDeTablas() {
  const modo = $("modo").value;
  /* Se arma el conjunto entero y RECIÉN AHÍ se filtra por cadencia, una sola
     vez, para que las filas, el historial y los denominadores salgan todos del
     mismo subconjunto. Filtrar cada cosa por su lado fue el error de la v0.43:
     quedaban dos universos en la misma tabla. */
  const bruto = FUENTE === "todo" && TODO ? deTodoBruto(modo) : delMesBruto();
  const { censo, cad, idx } = elegidasDeCadencia(bruto.cadencias, bruto.porPartida, CADENCIA);

  const porPartida = idx.map(i => bruto.porPartida[i]);
  const todas = [];
  porPartida.forEach(fs => todas.push(...fs));
  const tiempo = { cadencia: cad, censo, total: bruto.porPartida.length,
                   /* de ESTA cadencia, cuántas no traen reloj */
                   sinReloj: idx.filter(i => !bruto.relojes[i]).length };
  /* de cuántos meses son las que quedaron, no las de antes del filtro */
  const meses = bruto.mesesDe ? mesesDeLasElegidas(bruto.mesesDe, idx)
    : { meses: TODO ? TODO.meses : 0, desde: TODO && TODO.desde, hasta: TODO && TODO.hasta };
  return { todas, porPartida, tiempo, deTodo: bruto.deTodo, ...meses,
           asistidas: bruto.asistidas, sinMias: bruto.sinMias || 0,
           /* lo que queda afuera por cadencia: partidas del conjunto que no son
              de la elegida, incluidas las que no tienen cadencia (daily) */
           otraCadencia: bruto.porPartida.length - idx.length,
           desenlaces: idx.map(i => bruto.desenlaces[i]),
           marcador: contarResultados(idx.map(i => bruto.desenlaces[i].res)) };
}

/* Los dos conjuntos crudos, antes de filtrar por cadencia. Los tres arreglos
   —filas, cadencia y resultado— van en paralelo y por índice de partida: es la
   misma convención que usa barrerCache desde la v0.39. */
function deTodoBruto(modo) {
  const cat = f => (f.cats && f.cats[modo]) || f.cat;
  return {
    porPartida: TODO.porPartida.map(fs => fs.map(f => Object.assign({}, f, { cat: cat(f) }))),
    cadencias: TODO.cadencias || TODO.porPartida.map(() => null),
    relojes: TODO.relojes || TODO.porPartida.map(fs => fs.some(f => f.seg != null)),
    desenlaces: TODO.desenlaces || TODO.porPartida.map(() => ({ res: null, motivo: null })),
    asistidas: TODO.asistidas, sinMias: TODO.sinMias || 0, deTodo: true,
    mesesDe: TODO.mesesDe || null,
  };
}

function delMesBruto() {
  if (!MES) return { porPartida: [], cadencias: [], relojes: [], desenlaces: [], asistidas: 0, sinMias: 0, deTodo: false };
  const limpias = MES.resultados.filter(r => !esAsistida(r));
  /* el historial se cuenta sobre EXACTAMENTE las mismas partidas que los
     promedios, o los dos números hablarían de universos distintos */
  const conMias = limpias.filter(r => filasDelUsuario(r).length);
  return {
    porPartida: conMias.map(filasDelUsuario),
    cadencias: conMias.map(r => r.cadencia || null),
    relojes: conMias.map(tieneReloj),
    desenlaces: conMias.map(r => desenlace(ladoDelUsuario(r), r.meta, r.cab)),
    asistidas: MES.resultados.filter(esAsistida).length, deTodo: false,
    /* las analizadas sin jugadas tuyas —tu usuario no figura, o no llegaste a
       mover— no entran, y se cuentan como afuera (v1.31, revisor de ajedrez:
       la lista las mostraba y ni el marcador ni "afuera" las nombraban) */
    sinMias: limpias.length - conMias.length,
  };
}

/* De dónde salen los números, dicho arriba de todo. Sin esto dos tablas de
   distinto alcance se leen como si hablaran de lo mismo (§5.1 y §5.3). */
/* De dónde salen los números, en dos piezas.

   `origenCorto` es lo que queda a la vista: los denominadores y la
   configuración, secos. NO repite lo que la pantalla ya dice —el `<select>` de
   arriba dice "El mes seleccionado" o "Todo lo analizado", y el buscador dice
   de qué usuario— porque eso era eco: 90 caracteres de los que la mitad ya
   estaban en pantalla.

   Sí lleva cuántas partidas quedaron AFUERA, en un solo número. Que algo no se
   haya contado no se puede plegar (§5.12); el desglose de por qué, sí. */
/* El value del <select> es ASCII a propósito ("critico"), así que no se puede
   escribir crudo en pantalla: quedaba "prof 13 · critico", sin tilde. El texto
   completo de la opción —"crítico (centipeones)"— tampoco sirve: es demasiado
   largo para una leyenda de un renglón. */
const nombreModo = () => $("modo").value === "amigable" ? "amigable" : "crítico";

/* LO TÉCNICO SE PLEGÓ (tanda del Mes, v1.31; revisor, v1.0): decía "1
   partida · 18 jugadas · prof 16 · crítico" arriba de lo que más se mira.
   Las partidas las dice el marcador, debajo de los cuadros, como el recuento
   del inicio; las jugadas, su cuadro; la profundidad y el modo van al
   plegable, que es donde se buscan cuando una cifra no cierra (§5.3 sigue:
   están, a un toque). A la vista queda lo que no se puede plegar: cuántas
   partidas quedaron afuera (§5.12), y de cuántos meses es "Todo lo
   analizado". Sin nada de eso, el renglón no se ve. */
function origenCorto(d) {
  const partes = [];
  /* La cadencia NO va acá desde la v0.108: la dice el selector de al lado
     ("10 min (12)"), y repetirla era el mismo eco que se sacó en la v0.45. */
  if (d.deTodo) partes.push(`de ${cuantas(d.meses, "mes", "meses")}`);
  const afuera = (d.asistidas || 0) + (d.otraCadencia || 0) + (d.sinMias || 0) +
                 (d.deTodo && TODO.otraProf ? TODO.otraProf : 0);
  if (afuera) partes.push(`${cuantas(afuera, "partida", "partidas")} afuera`);
  return partes.join(" \u00b7 ");
}

/* Y esto va adentro del plegable "Cómo se leen estos números", que es donde el
   usuario los busca cuando no entiende una cifra. */
function origenLargo(d) {
  /* El desglose de lo que quedó afuera: la línea de arriba dice cuántas son y
     acá se dice por qué. Que algo no se contó no se puede callar (§5.12); el
     motivo, sí se puede plegar. */
  const c = d.tiempo && d.tiempo.cadencia;
  const otras = c ? d.tiempo.censo.filter(x => x.clave !== c.clave) : [];
  const trozos = otras.map(x => `${x.partidas} de ${x.nombre}`);
  /* las que no tienen cadencia comparable —las de correspondencia— también
     quedaron afuera y también hay que nombrarlas */
  const sinCad = (d.otraCadencia || 0) - otras.reduce((a, x) => a + x.partidas, 0);
  if (sinCad > 0) trozos.push(`${sinCad} por correspondencia, que no tienen reloj comparable`);
  const porCadencia = c
    ? `Los números son solo de tus partidas de ${c.nombre}: mezclar cadencias no ` +
      "sirve, porque no se juega igual con 3 minutos que con 15, ni la tasa de " +
      "errores ni el tiempo por jugada. " +
      (trozos.length ? `Quedaron afuera ${trozos.join(", ")}. ` : "")
    : "";
  if (d.deTodo) {
    const rango = d.desde === d.hasta ? d.desde : `${d.desde} a ${d.hasta}`;
    return porCadencia +
      `Son partidas de ${USUARIO} que analizaste, de ${d.meses} mes(es) (${rango}). ` +
      (TODO.otraProf
        ? `${TODO.otraProf} partida(s) están analizadas a otra profundidad o con otra ` +
          "configuración y no entran, porque esos números no se comparan. "
        : "");
  }
  return porCadencia +
    `Son partidas de ${USUARIO} del mes seleccionado que ya analizaste. `;
}

function pintarMes(prof) {
  const d = datosDeTablas();
  const { todas, porPartida } = d;
  pintarFuente();
  if (!todas.length) {
    ver("capMes", true);
    /* por qué quedó vacío, con todas sus causas (Arreglos, v1.62.1) */
    $("capMes").textContent = porQueVacio(d, d.deTodo && TODO ? TODO.otraProf || 0 : 0);
    /* el selector, con lo que hay (nada: se esconde); quedaba el del mes anterior */
    pintarSelectorCadencia(d.tiempo);
    $("mesResumen").innerHTML = ""; $("mesFranja").innerHTML = "";
    $("mesCabecera").innerHTML = ""; $("capMesDetalle").textContent = "";
    ver("mesMarcador", false);
    /* "mesDesenlaces" también (v0.146): la sección va abierta de fábrica, y sin
       esto mostraba la tabla del mes anterior */
    ["mesDesenlaces", "mesCapturas", "mesMecanismos", "mesPieza", "mesTramo"].forEach(t => $(t).innerHTML = "");
    ["mesDesenlaces", "mesFranja", "mesCapturas", "mesMecanismos", "mesPieza", "mesTramo"].forEach(t => titular(t, ""));
    $("capJugadas").textContent = "";
    pintarLista(d.tiempo && d.tiempo.cadencia);
    return;
  }
  const prec = precisionMedia(todas);
  /* La leyenda se parte en dos: arriba queda lo que hace falta para leer los
     números —de dónde salen y con qué configuración—, y el resto se pliega.
     Todo junto era un párrafo de seis renglones antes del primer número. */
  pintarSelectorCadencia(d.tiempo);
  $("capMes").textContent = origenCorto(d);
  ver("capMes", !!$("capMes").textContent);
  $("capMesDetalle").textContent = origenLargo(d) +
    (d.asistidas
      ? `Quedan afuera ${d.asistidas} partida(s) con asistencia en vivo, que no miden juego propio. `
      : "") +
    (d.sinMias
      ? `Quedan afuera ${d.sinMias} partida(s) sin jugadas tuyas: tu usuario no figura en ellas, o no llegaste a mover. `
      : "") +
    `Profundidad ${prof}, modo ${nombreModo()}: los números de distinta profundidad o de distinto modo no se comparan.` +
    " La pérdida típica es la mediana de lo que pierde cada jugada, en peones: la mitad de tus jugadas pierde eso o menos." +
    " La precisión y la pérdida típica no cuentan las jugadas de libro." +
    " Mala = pérdida de 3 peones o más, medida siempre igual, sin importar el " +
    "modo de clasificación." + textoDesglose(todas, d.deTodo);

  /* Las tres cifras que resumen el mes van arriba y grandes; en la tabla se
     quedan solo los recuentos por categoría, que es lo que la tabla hace bien.
     Las tres tenían un "—" en la columna "Por partida" que no decía nada. */
  /* El marcador lo escribe textoMarcador, la misma que usa el listado del mes:
     si las palabras se eligieran en dos lugares, se irían separando.
     Este cuenta las analizadas y sin asistencia —las mismas partidas que los
     promedios, y lo dice la leyenda de arriba—; el del listado cuenta todas
     las del mes. Son dos denominadores distintos a propósito. */
  /* con las partidas adelante, como el recuento del inicio (v1.31): es el
     denominador de todo lo de abajo, y salió del renglón técnico */
  const marcadorMes = textoRecuento(porPartida.length, d.marcador);
  $("mesMarcador").textContent = marcadorMes;
  ver("mesMarcador", !!marcadorMes);

  const cuadro = (et, va, cl = "") => `<div><div class="et">${et}</div><div class="va${cl}">${va}</div></div>`;
  $("mesCabecera").innerHTML =
    /* "solo libro" en tenue y sin negrita, como Pensó sin reloj: no es el dato (revisor, v0.174) */
    /* ENTERA, como en "Partida por partida" y el inicio (v1.31; revisor,
       v1.0): "84.6" arriba y "85" en la fila eran el mismo dato de dos
       maneras, y el decimal promete lo que no hay (§1.4). Y la mediana dice
       de qué: "Mediana 0.00" solo se entendía abriendo el plegable. "Pérdida
       típica" y no "Pérdida" sola: en la tarjeta de la jugada ya hay una
       "Pérdida" (la de esa jugada) y en la misma pantalla se leían como una
       contradicción (revisor de UX). Mide 92 px: entra en el cuadro de 96 a
       386, y en la compu el resumen no baja de 356. */
    cuadro("Precisión", prec == null ? SOLO_LIBRO : Math.round(prec), prec == null ? " sinDato" : "") +
    cuadro("Pérdida típica", prec == null ? "\u2014" : medianaFuera(todas).toFixed(2), prec == null ? " sinDato" : "") +
    cuadro("Jugadas", todas.length);

  const cuentaCat = k => todas.filter(f => f.cat === k).length;
  $("mesResumen").innerHTML = `
    <thead><tr><th></th><th>Total</th><th>Por partida</th></tr></thead>
    <tbody>
      ${ORDEN.map(k => `<tr><td><span style="color:var(--c-${k})">${CATEGORIAS[k].icono}</span> ${CATEGORIAS[k].nombre}</td>` +
        `<td>${cuentaCat(k)}</td><td>${(cuentaCat(k) / porPartida.length).toFixed(1)}</td></tr>`).join("")}
    </tbody>`;

  tablaReparto("mesDesenlaces", "capDesenlaces",
    "Cómo terminó cada partida, no cómo se jugó: es el desenlace y no la " +
    "calidad. Sirve para ver por dónde se te van las partidas —si perdés más " +
    "por reloj que por mate, el problema es el manejo del tiempo y no la " +
    "táctica—. El motivo lo escribe siempre el que no ganó: chess.com le pone " +
    "\"win\" al ganador y el detalle al otro.",
    filasDesenlace(d.desenlaces), "Desenlace", ["partida", "partidas"]);
  /* con las mismas palabras que la fila de la tabla: dos voces para lo
     mismo se leen como dos cosas */
  {
    const fd = filasDesenlace(d.desenlaces), n = fd.reduce((a, f) => a + f.total, 0);
    const top = fd.slice().sort((a, b) => b.total - a.total)[0];
    titular("mesDesenlaces", top ? `${top.nombre}: ${top.total} de ${n}` : "");
  }

  const franjas = FRANJAS.map(([nom, t]) => tasa(todas.filter(f => t(f.franja)), nom));
  titular("mesFranja", titularTasas(franjas, tasa(todas), rotuloFranja));
  tablaTasas("mesFranja", "capMesFranja",
    "Compara situaciones, no jugadas: de cada nivel de ventaja, qué parte " +
    "de las jugadas fue la mejor y qué parte salió mal, sobre cuántas se " +
    "jugaron desde ahí. Sirve para ver si con mucha ventaja te relajás.",
    franjas,
    /* la columna de segundos sale sola —tablaTasas la dibuja si las filas la
       tienen— y acá significa algo: cuánto se piensa según la ventaja. Se le
       pasa `d.tiempo` para que la leyenda pueda avisar si falta algún reloj. */
    "Ventaja", d.tiempo);

  pintarDetalle(todas, porPartida, d.tiempo);
  pintarLista(d.tiempo && d.tiempo.cadencia);
}

/* Siempre del mes elegido, pase lo que pase con el interruptor: es para abrir
   una partida y revisarla, y eso solo tiene sentido sobre el mes cargado.
   Del RITMO elegido sí (v0.146, revisor): un selector gobierna toda la
   pantalla, y el recuento de arriba decía "12 partidas" con 40 en la lista. */
function pintarLista(cad) {
  if (!MES) { $("mesLista").innerHTML = ""; return; }
  /* "asistida" en el lugar de la precisión, como "sin analizar" en el inicio:
     esa precisión no mide juego propio, y lo de que no entra en los números
     lo dice el "?" (v0.128) */
  const delRitmo = r => !cad || ((r.cadencia || leerCadencia(r.cab)) || {}).clave === cad.clave;
  $("mesLista").innerHTML = MES.resultados.map((r, i) => {
    if (!delRitmo(r)) return "";
    const g = r.meta && r.meta.white ? r.meta
      : { white: { username: r.cab.White || "" }, black: { username: r.cab.Black || "" } };
    const p = precisionDe(r);
    /* la que no jugaste dice "analizada", como en el inicio (v1.31): la
       celda vacía se leía como un dato que faltaba */
    return filaDePartida(g, i, esAsistida(r) ? "asistida" : p == null ? "analizada" : p,
                         false, r.cab);
  }).join("");
  if ($("mesLista").innerHTML) $("mesLista").insertAdjacentHTML("afterbegin", cabTabla(false));
  {
    const rs = MES.resultados.filter(delRitmo);
    const ps = rs.filter(r => !esAsistida(r)).map(precisionDe).filter(p => typeof p === "number").map(Math.round);
    const lo = Math.min(...ps), hi = Math.max(...ps);
    titular("mesLista", !rs.length ? "" : cuantas(rs.length, "partida", "partidas") +
      (!ps.length ? "" : lo === hi ? `, ${lo} de precisión` : `, de ${lo} a ${hi} de precisión`));
  }
  pintarLeyenda("capLista", [], [cad ? `Las partidas analizadas de ${nombreMes($("meses").value)} a ${cad.nombre}.`
                                        : `Todas las partidas analizadas de ${nombreMes($("meses").value)}.`,
    "Tocá una para abrirla.", "Las asistidas van marcadas y no entran en los números."]);
  $("mesLista").querySelectorAll("div[data-i]").forEach(d => {
    d.onclick = () => {
      R = MES.resultados[+d.dataset.i];
      /* la perdida abre donde se le fue (v1.51, a prueba) */
      IDX = jugadaSeFue(R);
      GIRADO = ladoDelUsuario(R) === "b";
      pintarResumen(MES.prof);
      pintarRevision();
      HAY.partida = true;
      /* el salto va sin animación de scroll: el desplazamiento suave lo
         cancelaba el reajuste del navegador (medido en la v0.38: el tablero
         terminaba 643 px arriba del borde); por eso el body lleva
         overflow-anchor: none */
      irAPantalla("partida");
    };
  });
}

