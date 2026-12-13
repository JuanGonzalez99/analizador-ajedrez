/* LA PARTIDA A MEDIAS, CONTRA LA MISMA PARTIDA TERMINADA (v1.17; revisores
   de ajedrez y de UX). Prevención contra la causa: la prueba de unidad
   garantiza que las FILAS a medias son las finales, pero no cómo se dibuja
   la `R` a medias, y ahí se colaron tres cosas (los puntos de la curva
   corridos, "Juegan las blancas" en una partida que arranca con negras y el
   "·" del tiempo de las pendientes). Esto corre el análisis con el motor de
   mentira demorado, corta a medias y compara cada pieza de la pantalla de
   cada jugada ya analizada con la misma jugada al terminar: la tarjeta, los
   cuadritos, la barra, la celda de la tira y la de la planilla (con el
   tiempo, también de las pendientes), la x de cada marca de la curva y la
   posición inicial. Atrapa cualquier pieza que lea la partida entera o la
   primera fila en vez del FEN o de lo que ya está, en lo que venga.

   Y dos de UX, sobre la misma pantalla: nada que no se toca puede verse más
   claro que algo que sí (las pendientes salieron más claras que el rival), y
   ningún botón apagado puede quedar al alcance del teclado
   (`apagadosATeclado`, en tira.mjs). Se llama desde `mirar`. */
import { abrirApp, apagadosATeclado } from "./tira.mjs";
import { partidaFalsa } from "./falso.mjs";

const LINEA = "var espera = deLaTabla || !LENTO ? 0 : LENTO;";

/* lo que se compara de una jugada; `i` -1 es la posición inicial */
const leer = (pg, i) => pg.evaluate(async i => {
  const $ = id => document.getElementById(id);
  const ir = i < 0 ? null : document.querySelector(`#tiraSc span[data-i="${i}"]`);
  if (i < 0) $("ctlPri").click();
  else if (ir) ir.click();
  else return null;
  await new Promise(r => setTimeout(r, 60));
  const tx = id => ($(id) && !$(id).classList.contains("oculto") ? $(id).textContent : "");
  const limpia = el => el ? el.outerHTML.replace(/ ?\bsel\b/g, "").replace(/class="([^"]*?)\s+"/g, 'class="$1"') : "";
  const celdaLista = i < 0 ? null : document.querySelector(`#jugadas span[data-i="${i}"]`);
  return {
    tarjeta: [tx("vTit"), tx("vSub"), tx("vExp"), tx("vEv")].join(" | "),
    cuadritos: ["mMejor", "mPerdida", "mCaida", "mPenso", "mLeyenda"].map(tx).join(" | "),
    barra: [$("evalfill").style.height, $("evalnum").textContent, $("evalfillh").style.width, $("evalnumh").textContent].join(" | "),
    tira: i < 0 ? "" : limpia(document.querySelector(`#tiraSc span[data-i="${i}"]`)),
    lista: celdaLista ? limpia(celdaLista) + " " + ((celdaLista.nextElementSibling || {}).textContent || "") : "",
  };
}, i);

/* la x de cada marca de la curva en px dentro de la caja, y el tiempo de
   cada jugada de la planilla, analizada o pendiente, por orden */
const curvaYTiempos = pg => pg.evaluate(() => {
  const c = document.getElementById("curva"), r = c.getBoundingClientRect();
  const pts = [...c.querySelectorAll(".pt")].map(p => { const b = p.getBoundingClientRect(); return Math.round(b.left + b.width / 2 - r.left); });
  const tiempos = [...document.querySelectorAll("#jugadas .jg")].map(j => j.nextElementSibling && j.nextElementSibling.classList.contains("se") ? j.nextElementSibling.textContent : null);
  return { pts, tiempos };
});

/* contraste efectivo (color por opacidad sobre el fondo) de cada clase de
   jugada: lo que no se toca no puede quedar más claro que lo que sí */
const contrastes = pg => pg.evaluate(() => {
  const rgb = s => window.__aRgb(s);   // el lector compartido de `abrirApp`
  const lum = c => { const v = c.map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const fondo = rgb(getComputedStyle(document.body).backgroundColor);
  const efectivo = el => {
    let op = 1; for (let e = el; e && e !== document.body; e = e.parentElement) op *= +getComputedStyle(e).opacity;
    const c = rgb(getComputedStyle(el).color).map((x, k) => x * op + fondo[k] * (1 - op));
    const a = lum(c), b = lum(fondo);
    return +((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(2);
  };
  const grupos = { tocable: [], noTocable: [] };
  for (const j of document.querySelectorAll("#tiraSc .jg, #jugadas .jg")) {
    if (!j.getClientRects().length) continue;
    const sa = j.querySelector(".sa") || j;
    (j.matches("[data-i], [data-v]") ? grupos.tocable : grupos.noTocable).push(efectivo(sa));
  }
  return { minTocable: Math.min(...grupos.tocable), maxNoTocable: Math.max(...grupos.noTocable) };
});

export async function revisarAMedias({ puerto = 8096, cuales = ["reloj", "negras"], demora = 400 } = {}) {
  const ojos = [], resumen = {};
  for (const cual of cuales) {
    const partida = partidaFalsa({ cual, puerto });
    if (!partida.FALSO.includes(LINEA)) { ojos.push("a medias: cambió el motor de mentira, no se pudo demorar"); continue; }
    /* la posición de después de la primera jugada tarda más: así la inicial
       se lee sin ninguna fila todavía, que es donde estaba el "Juegan las
       blancas" de una partida que arranca con negras */
    partida.FALSO = partida.FALSO.replace(LINEA, `var espera = !deLaTabla ? LENTO : fen === ${JSON.stringify(partida.fens[1])} ? ${demora * 4} : ${demora};`);
    const { pg, cerrar } = await abrirApp({ puerto, partida, alto: 768 });
    await pg.setViewportSize({ width: 1366, height: 768 });
    const inicial = await leer(pg, -1);
    const sinFilas = await pg.evaluate(() => !document.querySelector("#tiraSc .jg[data-i]:not(.pend)"));
    if (!sinFilas) ojos.push(`a medias (${cual}): la inicial no se pudo leer sin filas (el motor de mentira contestó antes)`);
    /* a medias: con unas cuantas analizadas y unas cuantas pendientes */
    const t0 = Date.now();
    let n = 0, pend = 0;
    while (Date.now() - t0 < 30000) {
      [n, pend] = await pg.evaluate(() => [document.querySelectorAll("#tiraSc .jg[data-i]:not(.pend)").length,
                                          document.querySelectorAll("#tiraSc .jg.pend").length]);
      if (n >= 6 && pend >= 4) break;
      await pg.waitForTimeout(100);
    }
    if (!(n >= 6 && pend >= 4)) { ojos.push(`a medias (${cual}): no se llegó a ver la partida a medias (${n} hechas, ${pend} pendientes)`); await cerrar(); continue; }
    const cuales_i = [...new Set([0, 1, 2, Math.floor(n / 2), n - 2, n - 1])].filter(i => i >= 0 && i < n);
    const antes = {};
    for (const i of cuales_i) antes[i] = await leer(pg, i);
    const cyt = await curvaYTiempos(pg);
    const con = await contrastes(pg);
    const apagados = await apagadosATeclado(pg);
    /* LO QUE SE LLEVA LA PARTIDA ENTERA, APAGADO A MEDIAS (13-dic, Copiar
       para el profe en la Partida): con jugadas pendientes no hay partida
       entera para copiar. Todo botón a la vista que dice "Copiar" o
       "Compartir" tiene que estar apagado; atrapa el de la cabecera y el que
       se sume mañana (PGN, FEN), en el celu y en la compu. */
    for (const [w, h] of [[1366, 768], [412, 760]]) {
      await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(150);
      const [vistos, vivos] = await pg.evaluate(() => { const l = [...document.querySelectorAll("#zonaRevision button, #zonaResumen button")]
        .filter(b => b.getClientRects().length && /copiar|compartir/i.test(b.textContent));
        return [l.length, l.filter(b => !b.disabled).map(b => b.id || b.textContent.trim())]; });
      if (vivos.length) ojos.push(`a medias (${cual}), a ${w}: se puede tocar lo que se lleva la partida entera: ${vivos.join(", ")}`);
      (resumen.copiarVivo = resumen.copiarVivo || {})[`${cual} ${w}`] = `${vivos.length} de ${vistos} a la vista`;
    }
    await pg.setViewportSize({ width: 1366, height: 768 }); await pg.waitForTimeout(150);
    /* LAS PENDIENTES (v1.43, revisor de UX; causas A y B/F): (1) todo camino
       que recorre la partida llega a la misma jugada, la última, analizada o
       no —la tira, Fin, el teclado y la curva; la curva quedaba en la última
       analizada—, y (2) encadenando con la flecha a través de la última
       analizada, entre dos posiciones que no tienen cifra propia ("…" y sin
       barra en vivo) el relleno no se mueve: tomaba el de varias jugadas
       atrás y saltaba. Atrapa cualquier camino nuevo o zona fija que se
       repinte con datos de otra posición. Y la tarjeta de una pendiente,
       al terminar, es la de esa jugada (título y Pensó). */
    const ultima = await pg.evaluate(() => document.querySelectorAll("#tiraSc .jg[data-i]").length - 1);
    const elegida = () => pg.evaluate(() => { const s = document.querySelector("#tiraSc .jg.sel"); return s ? +s.dataset.i : -1; });
    const caminos = {};
    await pg.evaluate(i => document.querySelector(`#tiraSc span[data-i="${i}"]`).click(), ultima); caminos.tira = await elegida();
    await pg.evaluate(() => document.querySelector('#tiraSc span[data-i="0"]').click());
    await pg.evaluate(() => document.getElementById("ctlFin").click()); caminos.fin = await elegida();
    await pg.evaluate(() => document.querySelector('#tiraSc span[data-i="0"]').click());
    await pg.evaluate(() => document.activeElement && document.activeElement.blur());
    await pg.keyboard.press("End"); caminos.teclado = await elegida();
    await pg.evaluate(() => document.querySelector('#tiraSc span[data-i="0"]').click());
    const cb = await pg.evaluate(() => { const c = document.getElementById("curva"), r = c.getBoundingClientRect(); return { x: r.right - 3, y: r.top + r.height / 2 }; });
    await pg.mouse.click(cb.x, cb.y); caminos.curva = await elegida();
    const noLlegan = Object.entries(caminos).filter(([, v]) => v !== ultima).map(([k, v]) => `${k} → ${v}`);
    if (noLlegan.length) ojos.push(`a medias (${cual}): no todos los caminos llegan a la última jugada (${ultima}): ${noLlegan.join(", ")}`);
    const hechasAhora = await pg.evaluate(() => document.querySelectorAll("#tiraSc .jg[data-i]:not(.pend)").length);
    await pg.evaluate(i => document.querySelector(`#tiraSc span[data-i="${i}"]`).click(), Math.max(0, hechasAhora - 2));
    const pasos = [];
    for (let k = 0; k < 6; k++) {
      await pg.keyboard.press("ArrowRight");
      await pg.waitForTimeout(30);
      pasos.push(await pg.evaluate(() => ({ i: +(document.querySelector("#tiraSc .jg.sel") || { dataset: { i: -1 } }).dataset.i,
        alto: document.getElementById("evalfill").style.height, ancho: document.getElementById("evalfillh").style.width,
        sinCifra: [document.getElementById("evalnum").textContent, document.getElementById("evalnumh").textContent].includes("\u2026") &&
                  !document.getElementById("evalh").classList.contains("vivo") && !document.getElementById("evalbar").classList.contains("vivo") })));
    }
    for (let k = 1; k < pasos.length; k++)
      if (pasos[k - 1].sinCifra && pasos[k].sinCifra && (pasos[k - 1].alto !== pasos[k].alto || pasos[k - 1].ancho !== pasos[k].ancho))
        ojos.push(`a medias (${cual}): la barra saltó entre dos pendientes sin cifra (${pasos[k - 1].i} → ${pasos[k].i}: ${pasos[k - 1].alto} → ${pasos[k].alto})`);
    const iPend = ultima;
    await pg.evaluate(i => document.querySelector(`#tiraSc span[data-i="${i}"]`).click(), iPend);
    await pg.waitForTimeout(60);
    const pendAntes = await pg.evaluate(() => ({ tit: document.getElementById("vTit").textContent, penso: document.getElementById("mPenso").textContent,
      sub: document.getElementById("vSub").textContent }));
    resumen[cual] = { caminos, pasos: pasos.length, pendiente: pendAntes.sub };
    resumen[cual] = { ...resumen[cual], hechas: n, pendientes: pend, contraste: con, apagados };
    if (con.maxNoTocable > con.minTocable)
      ojos.push(`a medias (${cual}): algo que no se toca se ve más claro que algo que sí (${con.maxNoTocable} contra ${con.minTocable})`);
    if (apagados.length) ojos.push(`a medias (${cual}): botones apagados al alcance del teclado: ${apagados.join(", ")}`);
    /* al terminar */
    await pg.waitForSelector("#detener.oculto", { state: "attached", timeout: 60000 });
    await pg.waitForTimeout(500);
    const fin = await curvaYTiempos(pg);
    const despues = { [-1]: await leer(pg, -1) };
    const difiere = [];
    const pendDespues = await leer(pg, iPend);
    if (!pendDespues || !pendDespues.tarjeta.startsWith(pendAntes.tit) || !pendDespues.cuadritos.includes(pendAntes.penso))
      difiere.push(`la pendiente ${iPend} decía «${pendAntes.tit} · ${pendAntes.penso}» y al terminar «${pendDespues && pendDespues.tarjeta}»`);
    for (const i of cuales_i) despues[i] = await leer(pg, i);
    for (const k of ["tarjeta", "cuadritos", "barra"]) if (inicial[k] !== despues[-1][k]) difiere.push(`inicial ${k}: «${inicial[k]}» → «${despues[-1][k]}»`);
    for (const i of cuales_i) for (const k of Object.keys(antes[i] || {}))
      if (antes[i][k] !== despues[i][k]) difiere.push(`jugada ${i} ${k}: «${antes[i][k]}» → «${despues[i][k]}»`);
    for (const x of cyt.pts) if (!fin.pts.some(y => Math.abs(x - y) <= 2)) difiere.push(`marca de la curva en x=${x} que al terminar no está`);
    cyt.tiempos.forEach((t, k) => { if (t !== fin.tiempos[k]) difiere.push(`tiempo de la jugada ${k} en la planilla: «${t}» → «${fin.tiempos[k]}»`); });
    resumen[cual].difiere = difiere.length;
    if (difiere.length) ojos.push(`a medias (${cual}): la pantalla a medias dice otra cosa que al terminar: ${difiere.slice(0, 6).join("; ")}`);
    await cerrar();
  }
  return { resumen, ojos };
}
