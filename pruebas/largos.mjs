/* LA PASADA APARTE, CON LOS NOMBRES MÁS LARGOS (prevenciones del 3-dic,
   revisor de UX sobre la v1.22). Se llama desde `mirar`, después de cerrar
   la app de las capturas, con su propio navegador: nada de lo que hace acá
   puede cambiar una foto del celu, que tienen que salir idénticas byte a
   byte.

   Dos medidas:
   - EL DATO MÁS LARGO (causa A: el Resumen se miró con "Santico26"). La
     partida de prueba con los dos jugadores de 25 letras, el tope de
     chess.com, y anchas (W, M), y con ella `texto cortado` recorre cada
     pantalla de la compu —la Partida en cada pestaña, el inicio y el Mes— a
     cada tamaño de `COMPU` y a 386. Con un dato de 25 letras cortar puede
     ser lo correcto (el Resumen corta recién con media columna, v1.22), así
     que la vara es la de la fila de partidas (v1.9.2): todo texto cortado
     con "…" tiene que dejar ver 110 px o más (unas 12 letras), y nada puede
     cortarse sin "…" (letras partidas al medio) fuera de lo que `mirar` ya
     corta a propósito (`salvo`). Y además lo que SE SALE de su caja sin
     cortarse (un nombre sin espacios no parte renglón y pisa al vecino),
     que `recortados` no ve porque no tiene `overflow`, y el scroll de
     costado de la página. No nombra ningún lugar: atrapa todo lugar nuevo
     donde aparezca un nombre, no solo el Resumen.
   - QUIETO AL ENCADENAR (causa A, `quietoAlEncadenar` de tira.mjs): en la
     Partida, en el celu y en la compu, de fábrica y con cada botón que se
     prende (las tres mejores), se toca en serie cada grupo de hermanos. Va
     acá porque tocar cambia la jugada y la variante, y en la pasada de las
     capturas eso movería las fotos que siguen.
   Y desde la v1.24 tres más (revisor de UX sobre la forma nacida en la
   compu, causas A y C):
   - LO DE FÁBRICA DE LA COMPU (causa A): la partida con reloj (la planilla
     más ancha, 368 y no 256) y, de 1000 para arriba, la evaluación en barra
     vertical, que es la de fábrica ahí (la columna del tablero suma la
     barra). `abrirApp` arranca a 412, y las capturas de monitor de
     `mirar` salen con la horizontal: con eso a 1920×1080 las tres
     columnas de la v1.24 no entraban por 0,3 px en el caso de todos los
     días y no se veía.
   - LO QUE QUEDA ESCONDIDO EN UNA CAJA QUE SCROLLEA DE COSTADO (causa C): a
     1920 el Resumen de la v1.22 se salía del panel adentro de `#resAncho`,
     que tiene `overflow: auto`, y ni `seSale` (salta las cajas con
     overflow) ni `cortes` (busca texto propio) lo veían. Toda caja a la
     vista, salvo la tira de jugadas (`salvoCostado`), que scrollea de
     costado más de 1 px.
   - EL ENCABEZADO ALINEADO CON SUS NÚMEROS (causa C): con un nombre
     cortado el "…" quedaba 9 px corrido de los números de su columna. En
     toda tabla a la vista, el borde que alinea (derecho, centro o
     izquierdo, según la celda) del texto visible del encabezado contra el
     de la primera fila, ± 2 px. */
import { abrirApp, COMPU, quietoAlEncadenar, layoutViejo } from "./tira.mjs";
import { partidaFalsa } from "./falso.mjs";

/* 25 cada uno, con letras anchas: el peor caso de verdad */
export const LARGOS = ["Maximiliano_Wolfenstein99", "GuillermoWashingtonRuiz_8"];

export async function revisarLargos({ puerto = 8095, salvo = "" } = {}) {
  const ojos = [], resumen = { cortado: {}, conPuntos: {}, seSale: {}, desalineado: {}, encadenar: {}, viejo: [], pasaDelPie: {} };
  const partida = partidaFalsa({ puerto, cual: "reloj", nombres: LARGOS });
  const { pg, cerrar } = await abrirApp({ puerto, partida, alto: 1080, ancho: 1920 });
  await pg.waitForFunction(() => !document.getElementById("revEstado").textContent, null, { timeout: 45000 });
  await pg.waitForTimeout(400);
  /* 0. EL ANÁLISIS QUE TERMINA CON LA VENTANA YA EN LA COMPU (revisor de
     UX, v1.24; causa A): todo `mirar` analiza a 412 y después agranda, y
     ese cambio de ventana recalcula lo que el JS ubica. Acá se abre a
     1920×1080 y, apenas termina, se mira si algo estaba viejo y se tocan
     jugadas en serie antes de cambiar nada. */
  /* y la forma: a 1920×1080 con lo de fábrica tiene que ser la de tres
     columnas (v1.24). La barra vertical a 36 la dejó en pestañas por 4 px
     y ninguna medida lo marcaba: el panel de pestañas no rompe nada, solo
     no es la forma decidida para el monitor común (§1.12) */
  if (!await pg.evaluate(() => document.getElementById("zonaRevision").classList.contains("tresCol")))
    ojos.push("a 1920×1080 con reloj y la barra vertical (lo de fábrica) la Partida no va en tres columnas");
  resumen.viejo = await layoutViejo(pg, "#zonaRevision");
  for (const v of resumen.viejo) ojos.push(`al terminar el análisis a 1920, algo ubicado por JS estaba viejo: ${v}`);
  for (const m of (await quietoAlEncadenar(pg, "#zonaRevision")).mueven) ojos.push(`al terminar el análisis a 1920, al tocar en serie se mueve ${m}`);
  const atras = async (zona, id) => {
    const e = `#camino${zona} .eslabon:last-of-type`;
    await pg.click(await pg.locator(e).isVisible() ? e : "#" + id);
  };
  const aLa29 = async () => {
    if (await pg.locator("#prueba").isVisible()) await pg.locator("#prueba button").first().click();
    await pg.keyboard.press("Escape");
    await pg.keyboard.press("Home");
    for (let i = 0; i < 29; i++) await pg.keyboard.press("ArrowRight");
    await pg.waitForTimeout(250);
  };
  /* lo que sobresale de su caja sin cortarse: la TINTA del texto propio (un
     `Range`) pasa el borde de una caja de bloque sin overflow que la
     recorte. No `scrollWidth`: un ::after o un área de toque lo agrandan sin
     que se salga nada (el "?" de las ayudas del Mes, "cambiar" del inicio).
     Y el scroll de costado de la página */
  const seSale = () => pg.evaluate(() => {
    const out = [...document.querySelectorAll("body *")].filter(e => {
      if (!e.getClientRects().length || e.closest("svg")) return false;
      const cs = getComputedStyle(e);
      if (/^inline/.test(cs.display) && cs.display !== "inline-block" || cs.overflowX !== "visible") return false;
      const c = e.getBoundingClientRect(), izq = c.left + parseFloat(cs.borderLeftWidth), der = c.right - parseFloat(cs.borderRightWidth);
      return [...e.childNodes].some(n => {
        if (n.nodeType !== 3 || !n.textContent.trim()) return false;
        const rg = document.createRange(); rg.selectNodeContents(n);
        const t = rg.getBoundingClientRect();
        return t.width && (t.right > der + 1 || t.left < izq - 1);
      });
    }).map(e => (e.id ? "#" + e.id : e.classList[0] ? "." + e.classList[0] : e.tagName.toLowerCase()) +
               " «" + e.textContent.trim().replace(/\s+/g, " ").slice(0, 24) + "»");
    if (document.documentElement.scrollWidth > innerWidth + 1) out.push(`la página (${document.documentElement.scrollWidth} de ${innerWidth})`);
    return out;
  });
  /* todo texto que no entra en su caja (el mismo barrido que `recortados`
     de tira.mjs), con lo que deja ver y si lleva "…" */
  const cortes = () => pg.evaluate(salvo => [...document.querySelectorAll("body *")].filter(e => {
    if (!e.getClientRects().length || e.scrollWidth <= e.clientWidth + 1) return false;
    const cs = getComputedStyle(e);
    if (cs.textOverflow !== "ellipsis" && !/hidden|clip/.test(cs.overflowX)) return false;
    return [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  }).map(e => ({ nombre: (e.id ? "#" + e.id : e.classList[0] ? "." + e.classList[0] : e.tagName.toLowerCase()) +
                   " «" + e.textContent.trim().replace(/\s+/g, " ").slice(0, 25) + "»",
                 puntos: getComputedStyle(e).textOverflow === "ellipsis", ve: e.clientWidth,
                 salvo: !!(salvo && e.closest(salvo)) })), salvo);
  /* la evaluación de fábrica de cada ancho: barra vertical en la compu */
  const deFabrica = w => pg.evaluate(m => { const s = document.getElementById("verEval");
    if (s && s.value !== m) { s.value = m; s.dispatchEvent(new Event("change", { bubbles: true })); } }, w >= 1000 ? "barra" : "horizontal");
  const tamanio = async (w, h) => { await pg.setViewportSize({ width: w, height: h }); await deFabrica(w); await pg.waitForTimeout(300); };
  /* las cajas que scrollean de costado y esconden algo */
  const costado = () => pg.evaluate(() => [...document.querySelectorAll("body *")].filter(e => {
    if (!e.getClientRects().length || e.closest("svg, .tira, #tiraSc")) return false;
    const cs = getComputedStyle(e);
    return /auto|scroll|hidden|clip/.test(cs.overflowX) && e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 &&
      ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  }).map(e => `${e.id ? "#" + e.id : e.classList[0] ? "." + e.classList[0] : e.tagName.toLowerCase()} (${e.scrollWidth} en ${e.clientWidth})`));
  /* el encabezado de cada columna contra su primera fila */
  const desalineados = () => pg.evaluate(() => {
    const tinta = el => {
      const rg = document.createRange(); rg.selectNodeContents(el);
      const t = rg.getBoundingClientRect(); if (!t.width) return null;
      /* cortado con "…": lo que se ve termina en la caja que recorta */
      const cl = [el, ...el.querySelectorAll("*")].find(x => x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).textOverflow === "ellipsis");
      if (cl) { const b = cl.getBoundingClientRect(), cs = getComputedStyle(cl);
        return { left: b.left + parseFloat(cs.paddingLeft), right: b.right - parseFloat(cs.paddingRight) }; }
      return { left: t.left, right: t.right };
    };
    const out = [];
    for (const tb of document.querySelectorAll("table")) {
      if (!tb.getClientRects().length || tb.rows.length < 2) continue;
      const cab = tb.rows[0], fila = tb.rows[1];
      if (![...cab.cells].some(c => c.tagName === "TH")) continue;
      [...cab.cells].forEach((h, i) => {
        const d = fila.cells[i]; if (!i || !d || !h.textContent.trim() || !d.textContent.trim()) return;
        const a = tinta(h), b = tinta(d); if (!a || !b) return;
        const al = getComputedStyle(d).textAlign;
        const dif = al === "center" ? (a.left + a.right) / 2 - (b.left + b.right) / 2 : /right|end/.test(al) ? a.right - b.right : a.left - b.left;
        if (Math.abs(dif) > 2) out.push(`${tb.id ? "#" + tb.id : "table"} columna ${i + 1} «${h.textContent.trim().slice(0, 14)}» (${Math.round(dif)} px, ${al})`);
      });
    }
    return out;
  });
  const TAMANIOS = [[386, 760], ...COMPU];
  const barrer = async nombre => {
    for (const [w, h] of TAMANIOS) {
      await tamanio(w, h);
      const c = await cortes(), s = [...await seSale(), ...(await costado()).map(x => "scrollea de costado: " + x)];
      const d = await desalineados();
      if (d.length) resumen.desalineado[`${nombre} ${w}`] = d;
      const mal = c.filter(x => x.puntos ? x.ve < 110 : !x.salvo).map(x => x.puntos ? `${x.nombre} (deja ${x.ve} px)` : `${x.nombre} (sin "…")`);
      const bien = c.filter(x => x.puntos && x.ve >= 110).map(x => `${x.nombre.split(" ")[0]} ${x.ve}`);
      if (mal.length) resumen.cortado[`${nombre} ${w}`] = mal;
      if (bien.length) resumen.conPuntos[`${nombre} ${w}`] = [...new Set(bien)];
      if (s.length) resumen.seSale[`${nombre} ${w}`] = s;
    }
  };

  /* 1. quieto al encadenar, en la Partida */
  for (const [w, h] of [[412, 760], [1000, 800], [1366, 768], [1920, 1080]]) {
    await tamanio(w, h);
    await aLa29();
    const base = await quietoAlEncadenar(pg, "#zonaRevision");
    resumen.encadenar[w] = base.grupos;
    for (const m of base.mueven) ojos.push(`a ${w}, al tocar en serie se mueve ${m}`);
    await aLa29();
    const prendibles = await pg.evaluate(() => [...document.querySelectorAll("#zonaRevision [aria-pressed=false][id]")]
      .filter(t => { const r = t.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(t).visibility !== "hidden"; })
      .map(t => t.id));
    for (const id of prendibles) {
      await pg.click("#" + id); await pg.waitForTimeout(1200);
      const r = await quietoAlEncadenar(pg, "#zonaRevision");
      resumen.encadenar[`${w} ${id}`] = r.grupos.filter(g => !base.grupos.includes(g));
      for (const m of r.mueven) ojos.push(`a ${w} con #${id} prendido, al tocar en serie se mueve ${m}`);
      await aLa29();
      if (await pg.locator(`#${id}[aria-pressed=true]`).count()) { await pg.click("#" + id); await pg.waitForTimeout(300); }
    }
  }

  /* 1b. LO DE AL LADO DEL TABLERO NO PASA DEL PIE DE LAS CASILLAS, a cada
     alto de ventana y con cada botón prendido y apagado (revisor de UX,
     v1.24; causa A: con las tres mejores y la ventana baja el Resumen de
     las tres columnas se pasaba 27 a 73 px, y se había mirado solo a 1080
     y 900). Es §1.12 —lo del costado mide lo que mide el tablero— en toda
     forma del panel: cada caja del panel a la derecha de las casillas. */
  const pasa = () => pg.evaluate(() => {
    const sv = document.querySelector("#tablero svg.tab"); if (!sv) return [];
    const t = sv.getBoundingClientRect();
    /* con la curva (y las tres mejores) debajo del tablero, la planilla
       llega a propósito hasta el pie de esa columna (v0.135) */
    const pie = Math.max(t.bottom - t.width * 15 / 366, ...[...document.querySelectorAll("#zonaRevision > :is(.curva, .alts)")]
      .filter(e => e.getClientRects().length && e.getBoundingClientRect().right <= t.right + 2).map(e => e.getBoundingClientRect().bottom));
    return [...document.querySelectorAll("#zonaRevision > :is(.tarjetas, .pabajo, .curva, .colLista), #jugadas, #resAncho")]
      .filter(e => e.getClientRects().length && e.getBoundingClientRect().left >= t.right - 2 && e.getBoundingClientRect().bottom > pie + 2)
      .map(e => `${e.id ? "#" + e.id : "." + e.classList[0]} ${Math.round(e.getBoundingClientRect().bottom - pie)}`);
  });
  await aLa29();
  const prendiblesPie = await pg.evaluate(() => [...document.querySelectorAll("#zonaRevision [aria-pressed=false][id]")]
    .filter(t => t.getClientRects().length).map(t => t.id));
  for (const w of [1366, 1600, 1920]) for (const id of [null, ...prendiblesPie]) {
    if (id) { await tamanio(w, 900); await pg.click("#" + id); await pg.waitForTimeout(1200); }
    for (let h = 720; h <= 1080; h += 40) {
      await tamanio(w, h);
      const l = await pasa();
      if (l.length) resumen.pasaDelPie[`${w}×${h}${id ? " " + id : ""}`] = l;
    }
    if (id && await pg.locator(`#${id}[aria-pressed=true]`).count()) { await pg.click("#" + id); await pg.waitForTimeout(300); }
  }
  for (const [k, l] of Object.entries(resumen.pasaDelPie)) ojos.push(`a ${k} lo de al lado del tablero pasa del pie de las casillas (§1.12): ${l.join(", ")}`);

  /* 2. el dato más largo: la Partida en cada pestaña, el inicio y el Mes */
  await aLa29();
  await barrer("partida");
  await pg.setViewportSize({ width: 1366, height: 768 }); await pg.waitForTimeout(300);
  const tabs = await pg.evaluate(() => [...document.querySelectorAll("#zonaRevision [role=tab][id]")]
    .filter(t => t.offsetParent !== null && t.getAttribute("aria-selected") !== "true").map(t => t.id));
  for (const id of tabs) {
    await pg.click("#" + id); await pg.waitForTimeout(300);
    await barrer(`partida-${id}`);
    await pg.setViewportSize({ width: 1366, height: 768 }); await pg.waitForTimeout(300);
  }
  await atras("Partida", "volverDeLaPartida");
  await pg.waitForSelector("#partidas div[data-i]", { timeout: 20000 });
  await pg.waitForTimeout(300);
  await barrer("inicio");
  await pg.evaluate(() => document.getElementById("tarjetaMes").click());
  await pg.waitForSelector("#zonaMes:not(.oculto)", { timeout: 30000 });
  await pg.waitForTimeout(400);
  await barrer("mes");
  await cerrar();

  for (const [k, l] of Object.entries(resumen.cortado)) ojos.push(`con nombres de 25 letras, a ${k} queda texto mal cortado (sin "…" o dejando menos de 110 px): ${l.join(", ")}`);
  for (const [k, l] of Object.entries(resumen.desalineado)) ojos.push(`a ${k} un encabezado no queda alineado con los números de su columna: ${l.join(", ")}`);
  for (const [k, l] of Object.entries(resumen.seSale)) ojos.push(`con nombres de 25 letras, a ${k} se sale de su caja: ${l.join(", ")}`);
  return { resumen, ojos };
}
