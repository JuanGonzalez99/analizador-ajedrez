/* ARRASTRAR LAS PIEZAS EN POSICIONES Y EN ARMAR (v1.70, etapa 4). La
   Partida se mide en `mirar` ("arrastre pieza"), con el mouse; acá las dos
   pantallas nuevas, con el mouse de verdad y con el dedo de verdad (un
   contexto con `hasTouch` y toques por CDP: `Input.dispatchTouchEvent`,
   que dispara `touchstart` y los `pointer*` como un celular). Se mide:
   - Posiciones: arrastrar e2→e4 la juega (mouse y dedo); mientras está en
     el aire la pieza suelta se corre y es sorda al puntero, la del tablero
     queda escondida, y con el dedo hay halo;
     tocar quieto con el dedo una pieza la elige (el toque que el arrastre
     le saca al navegador no se pierde); una pieza del rival no se agarra.
   - Armar: arrastrar una pieza del tablero a otra casilla la muda, soltarla
     afuera la saca, y de la paleta al tablero la pone (mouse y dedo), sin
     dejar elegida la pieza de la paleta; y la pieza en el aire se ve
     entera con el puntero afuera de cada borde (`cuantoSeVe`, abajo).
   Lo legal, al lado: un clic quieto con el mouse sigue eligiendo (no es un
   arrastre), y con el dedo desde una casilla vacía la página scrollea (el
   arrastre no le saca el gesto). Lo corre `mirar`. Atrapa todo cambio del
   arrastre compartido (`arrastrarEn`, `tablero.js`) que rompa una pantalla
   que no es la Partida. */
import { abrirApp } from "./tira.mjs";

const centro = async (pg, sel) => {
  const c = await pg.locator(sel).boundingBox();
  return { x: c.x + c.width / 2, y: c.y + c.height / 2 };
};
async function arrastrarMouse(pg, de, a, enElAire) {
  await pg.mouse.move(de.x, de.y);
  await pg.mouse.down();
  await pg.mouse.move(de.x + 14, de.y + 14, { steps: 3 });
  await pg.waitForTimeout(120);
  const aire = enElAire ? await enElAire() : null;
  await pg.mouse.move(a.x, a.y, { steps: 6 });
  await pg.mouse.up();
  await pg.waitForTimeout(350);
  return aire;
}
async function arrastrarDedo(cdp, pg, de, a, enElAire) {
  const t = (type, p) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [{ x: p.x, y: p.y }] : [] });
  await t("touchStart", de);
  for (let k = 1; k <= 8; k++) await t("touchMove", { x: de.x + (a.x - de.x) * k / 16, y: de.y + (a.y - de.y) * k / 16 });
  await pg.waitForTimeout(120);
  const aire = enElAire ? await enElAire() : null;
  for (let k = 9; k <= 16; k++) await t("touchMove", { x: de.x + (a.x - de.x) * k / 16, y: de.y + (a.y - de.y) * k / 16 });
  await t("touchEnd");
  await pg.waitForTimeout(350);
  return aire;
}
const tocarDedo = async (cdp, pg, p) => {
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: p.x, y: p.y }] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await pg.waitForTimeout(300);
};
/* a mitad de camino: la suelta (`.piezaEnElAire`) a la vista y corrida de
   su casilla, la del tablero escondida, y el halo */
const piezaEnElAire = (pg, cont, sq) => () => pg.evaluate(([cont, sq]) => {
  const p = document.querySelector(`#${cont} [data-pz="${sq}"]`);
  const a = document.querySelector(".piezaEnElAire");
  const r = document.querySelector(`#${cont} rect[data-sq="${sq}"]`).getBoundingClientRect();
  const b = a && a.getBoundingClientRect();
  const halo = document.querySelector(`#${cont} [data-halo]`);
  return { corrida: !!b && (Math.abs(b.left - r.left) > 1 || Math.abs(b.top - r.top) > 1),
           sorda: !!a && getComputedStyle(a).pointerEvents === "none",
           escondida: !!p && getComputedStyle(p).visibility === "hidden",
           halo: !!halo && halo.getAttribute("visibility") === "visible" };
}, [cont, sq]);
/* LO QUE SIGUE AL PUNTERO SE VE ENTERO (revisor de UX, v1.70; causas A y
   C: la pieza arrastrada era un `<use>` del tablero y el `<svg>` la
   recortaba en su borde, desde la v0.84, y nadie lo midió porque en la
   Partida soltar afuera cancela; la prueba miraba su `transform`, no si se
   veía). Con el puntero quieto a 20 px afuera de cada borde del tablero,
   cuánto de la caja de la pieza en el aire se ve: su caja cortada por la de
   cada ancestro que recorta (todo `<svg>` metido en el HTML y todo lo que
   tenga `overflow` distinto de `visible`), sin contar el borde de la
   ventana. Tiene que ser 90 % o más. LO LEGAL, al lado: adentro del
   tablero da 100 %, y lo que se va por el borde de la ventana (el dedo en
   la orilla de la pantalla) no cuenta. Atrapa todo dibujo que siga al
   puntero metido adentro de algo que recorta, en cualquier pantalla. */
const cuantoSeVe = pg => pg.evaluate(() => {
  const a = document.querySelector(".piezaEnElAire") || document.querySelector("[data-pz][style*='pointer-events: none']");
  if (!a) return 0;
  const b = a.getBoundingClientRect();
  let x1 = b.left, y1 = b.top, x2 = b.right, y2 = b.bottom;
  for (let e = a.parentElement; e && e !== document.documentElement; e = e.parentElement) {
    const cs = getComputedStyle(e);
    const corta = e.tagName.toLowerCase() === "svg" ? cs.overflow !== "visible" : (cs.overflowX !== "visible" || cs.overflowY !== "visible");
    if (!corta || e === document.body) continue;
    const r = e.getBoundingClientRect();
    x1 = Math.max(x1, r.left); y1 = Math.max(y1, r.top); x2 = Math.min(x2, r.right); y2 = Math.min(y2, r.bottom);
  }
  const area = b.width * b.height;
  return area ? Math.round(100 * Math.max(0, x2 - x1) * Math.max(0, y2 - y1) / area) : 0;
});
async function seVeAfuera(pg, cont, sq) {
  const de = await centro(pg, `#${cont} [data-sq="${sq}"]`);
  const t = await pg.evaluate(c => { const r = document.querySelector(`#${c} svg.tab`).getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }, cont);
  const out = {};
  await pg.mouse.move(de.x, de.y); await pg.mouse.down();
  await pg.mouse.move(de.x + 10, de.y + 10, { steps: 2 });
  out.adentro = await cuantoSeVe(pg);
  for (const [n, x, y] of [["abajo", de.x, t.b + 20], ["derecha", t.r + 20, de.y], ["arriba", de.x, t.t - 20], ["izquierda", t.l - 20, de.y]]) {
    await pg.mouse.move(x, y, { steps: 4 }); await pg.waitForTimeout(60);
    out[n] = await cuantoSeVe(pg);
  }
  /* de vuelta a su casilla: se suelta sin cambiar nada */
  await pg.mouse.move(de.x, de.y, { steps: 4 }); await pg.mouse.up(); await pg.waitForTimeout(300);
  return out;
}
const jugadas = pg => pg.evaluate(() => document.getElementById("posJugadas").textContent);
const piezas = pg => pg.evaluate(() => Object.fromEntries([...document.querySelectorAll("#armTablero use[data-pz]")]
  .map(u => [u.dataset.pz, u.getAttribute("href").slice(4)])));

async function abrirPosiciones(pg) {
  await pg.evaluate(() => document.getElementById("navPosiciones").click()); await pg.waitForTimeout(400);
  await pg.evaluate(() => document.getElementById("misInicial").click()); await pg.waitForTimeout(700);
  await pg.evaluate(() => document.getElementById("posTablero").scrollIntoView({ block: "center" }));
  await pg.waitForTimeout(200);
}
async function abrirArmar(pg) {
  await pg.evaluate(() => document.getElementById("navPosiciones").click()); await pg.waitForTimeout(400);
  await pg.evaluate(() => document.getElementById("misArmar").click()); await pg.waitForTimeout(500);
  await pg.evaluate(() => document.getElementById("armInicial").click()); await pg.waitForTimeout(200);
  await pg.evaluate(() => document.getElementById("armTablero").scrollIntoView({ block: "start" }));
  await pg.waitForTimeout(200);
}

async function medir(pg, cdp, ojos, quien) {
  const r = {};
  const arr = cdp ? (de, a, f) => arrastrarDedo(cdp, pg, de, a, f) : (de, a, f) => arrastrarMouse(pg, de, a, f);
  /* Posiciones */
  await abrirPosiciones(pg);
  const aire = await arr(await centro(pg, '#posTablero [data-sq="e2"]'), await centro(pg, '#posTablero [data-sq="e4"]'),
    piezaEnElAire(pg, "posTablero", "e2"));
  r.posAire = aire;
  r.posJugo = /e4/.test(await jugadas(pg));
  if (!r.posJugo) ojos.push(`arrastre (${quien}): en Posiciones, arrastrar e2→e4 no la jugó`);
  if (!aire.corrida || !aire.sorda || !aire.escondida) ojos.push(`arrastre (${quien}): en Posiciones la pieza en el aire no se corre, no es sorda o la del tablero sigue a la vista (${JSON.stringify(aire)})`);
  if (!!cdp !== aire.halo) ojos.push(`arrastre (${quien}): en Posiciones el halo ${cdp ? "no aparece con el dedo" : "aparece con el mouse"}`);
  /* una del rival no se agarra (esperar a que conteste, y probar con la de d7) */
  await pg.waitForFunction(() => document.querySelectorAll("#posJugadas .j").length >= 2, null, { timeout: 30000 }).catch(() => {});
  await pg.waitForTimeout(600);
  const antes = await jugadas(pg);
  await arr(await centro(pg, '#posTablero [data-sq="a7"]'), await centro(pg, '#posTablero [data-sq="a5"]'));
  r.rivalQuieto = (await jugadas(pg)) === antes;
  if (!r.rivalQuieto) ojos.push(`arrastre (${quien}): en Posiciones se movió una pieza del rival`);
  /* lo legal: tocar quieto una pieza la elige (con el dedo, el toque que el
     arrastre le saca al navegador; con el mouse, el click de siempre) */
  const g1 = await centro(pg, '#posTablero [data-sq="g1"]');
  if (cdp) await tocarDedo(cdp, pg, g1); else { await pg.mouse.click(g1.x, g1.y); await pg.waitForTimeout(300); }
  r.tocarElige = await pg.evaluate(() => !!document.querySelector('#posTablero rect[stroke="#6a1b9a"]'));
  if (!r.tocarElige) ojos.push(`arrastre (${quien}): en Posiciones, tocar quieto el caballo de g1 no lo eligió`);
  /* Armar */
  await abrirArmar(pg);
  if (!cdp) {
    const v = await seVeAfuera(pg, "armTablero", "e2");
    r.seVeAfuera = v;
    const malos = Object.entries(v).filter(([, p]) => p < 90);
    if (malos.length) ojos.push(`arrastre (mouse): en Armar, la pieza en el aire se corta con el puntero afuera del tablero: ${malos.map(([k, p]) => k + " " + p + " %").join(", ")}`);
  }
  await arr(await centro(pg, '#armTablero [data-sq="e2"]'), await centro(pg, '#armTablero [data-sq="e5"]'), piezaEnElAire(pg, "armTablero", "e2"));
  let p = await piezas(pg);
  r.armMuda = !p.e2 && p.e5 === "wp";
  if (!r.armMuda) ojos.push(`arrastre (${quien}): en Armar, arrastrar el peón de e2 a e5 no lo mudó`);
  const afuera = await pg.evaluate(() => { const r = document.getElementById("armEstado").getBoundingClientRect(); return { x: r.left + 20, y: r.top + r.height / 2 }; });
  await arr(await centro(pg, '#armTablero [data-sq="a1"]'), afuera);
  p = await piezas(pg);
  r.armSaca = !p.a1;
  if (!r.armSaca) ojos.push(`arrastre (${quien}): en Armar, soltar la torre de a1 afuera no la sacó`);
  const aireP = await arr(await centro(pg, '#armPaleta [data-pz="bq"]'), await centro(pg, '#armTablero [data-sq="d4"]'),
    () => pg.evaluate(() => { const a = document.querySelector(".piezaEnElAire"); return { hay: !!a, halo: !!document.querySelector("#armTablero [data-halo]") }; }));
  p = await piezas(pg);
  r.armPaleta = p.d4 === "bq" && aireP.hay;
  r.armPaletaSinElegir = await pg.evaluate(() => ![...document.querySelectorAll("#armPaleta [aria-pressed=true]")].length);
  r.armAireSeVa = await pg.evaluate(() => !document.querySelector(".piezaEnElAire") && !document.querySelector("#armTablero [data-halo]"));
  if (!r.armPaleta) ojos.push(`arrastre (${quien}): en Armar, la dama negra de la paleta no llegó a d4 (${JSON.stringify(aireP)})`);
  if (!r.armPaletaSinElegir) ojos.push(`arrastre (${quien}): en Armar, arrastrar de la paleta dejó elegida una pieza`);
  if (!r.armAireSeVa) ojos.push(`arrastre (${quien}): en Armar, la pieza en el aire o el halo quedaron después de soltar`);
  if (!!cdp !== aireP.halo) ojos.push(`arrastre (${quien}): de la paleta, el halo ${cdp ? "no aparece con el dedo" : "aparece con el mouse"}`);
  /* lo legal: con el dedo, desde una casilla vacía la página scrollea; y
     desde una pieza, no (el arrastre le saca el gesto). A 480 de alto, para
     que haya qué scrollear: a 760 Armar entra entero */
  if (cdp) {
    await pg.setViewportSize({ width: 412, height: 480 });
    await pg.waitForTimeout(250);
    const gesto = async sq => {
      await pg.evaluate(() => scrollTo(0, 0)); await pg.waitForTimeout(150);
      const v = await centro(pg, `#armTablero [data-sq="${sq}"]`);
      /* toques de verdad: `Input.synthesizeScrollGesture` no scrollea ni
         desde un texto, en headless (medido el 1-ene) */
      const x = Math.round(v.x), y = Math.round(v.y);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
      for (let k = 1; k <= 10; k++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y - 12 * k }] }); await pg.waitForTimeout(16); }
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await pg.waitForTimeout(300);
      return pg.evaluate(() => scrollY);
    };
    r.vaciaScrollea = (await gesto("e4")) > 0;
    r.piezaNoScrollea = (await gesto("b1")) === 0;
    if (!r.vaciaScrollea) ojos.push("arrastre (dedo): en Armar, el dedo en una casilla vacía no scrollea la página");
    if (!r.piezaNoScrollea) ojos.push("arrastre (dedo): en Armar, el dedo en una pieza scrollea la página en vez de arrastrarla");
    await pg.setViewportSize({ width: 412, height: 760 });
  }
  return r;
}

export async function revisarArrastre({ puerto = 8092 } = {}) {
  const ojos = [], resumen = {};
  const { pg, navegador, cerrar } = await abrirApp({ puerto, alto: 760 });
  try {
    resumen.mouse = await medir(pg, null, ojos, "mouse");
    const ctx = await navegador.newContext({ viewport: { width: 412, height: 760 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    const pd = await ctx.newPage();
    pd.on("pageerror", e => ojos.push("arrastre (dedo): error en la página: " + e.message));
    await pd.goto(`http://localhost:${puerto}/index.html`);
    await pd.waitForTimeout(1200);
    const cdp = await ctx.newCDPSession(pd);
    resumen.dedo = await medir(pd, cdp, ojos, "dedo");
    await ctx.close();
  } catch (e) {
    ojos.push("arrastre: no se pudo medir (" + e.message.split("\n")[0] + ")");
  }
  await cerrar();
  return { resumen, ojos };
}
