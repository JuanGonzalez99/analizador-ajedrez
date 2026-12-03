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
     capturas eso movería las fotos que siguen. */
import { abrirApp, COMPU, quietoAlEncadenar } from "./tira.mjs";
import { partidaFalsa } from "./falso.mjs";

/* 25 cada uno, con letras anchas: el peor caso de verdad */
export const LARGOS = ["Maximiliano_Wolfenstein99", "GuillermoWashingtonRuiz_8"];

export async function revisarLargos({ puerto = 8095, salvo = "" } = {}) {
  const ojos = [], resumen = { cortado: {}, conPuntos: {}, seSale: {}, encadenar: {} };
  const partida = partidaFalsa({ puerto, nombres: LARGOS });
  const { pg, cerrar } = await abrirApp({ puerto, partida, alto: 760 });
  await pg.waitForFunction(() => !document.getElementById("revEstado").textContent, null, { timeout: 45000 });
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
  const TAMANIOS = [[386, 760], ...COMPU];
  const barrer = async nombre => {
    for (const [w, h] of TAMANIOS) {
      await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(300);
      const c = await cortes(), s = await seSale();
      const mal = c.filter(x => x.puntos ? x.ve < 110 : !x.salvo).map(x => x.puntos ? `${x.nombre} (deja ${x.ve} px)` : `${x.nombre} (sin "…")`);
      const bien = c.filter(x => x.puntos && x.ve >= 110).map(x => `${x.nombre.split(" ")[0]} ${x.ve}`);
      if (mal.length) resumen.cortado[`${nombre} ${w}`] = mal;
      if (bien.length) resumen.conPuntos[`${nombre} ${w}`] = [...new Set(bien)];
      if (s.length) resumen.seSale[`${nombre} ${w}`] = s;
    }
  };

  /* 1. quieto al encadenar, en la Partida */
  for (const [w, h] of [[412, 760], [1000, 800], [1366, 768], [1920, 1080]]) {
    await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(300);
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
  for (const [k, l] of Object.entries(resumen.seSale)) ojos.push(`con nombres de 25 letras, a ${k} se sale de su caja: ${l.join(", ")}`);
  return { resumen, ojos };
}
