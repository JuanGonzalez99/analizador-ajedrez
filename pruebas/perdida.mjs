/* LA PARTIDA PERDIDA, A LOS MISMOS ANCHOS QUE LAS OTRAS (prevención de la
   v1.51, hecha el 2-ene-2027; causa A: lo que solo aparece al perder —el
   banderín de "se te fue", el renglón "Se te fue en…" del Resumen, el "· acá
   se te fue" del título— no lo trae ninguna partida de `mirar`, que entra
   con el de las blancas y gana; el banderín quedó pegado a la tarjeta a 1280
   y 1366 y lo vio el revisor de casualidad). Levanta la app con la partida
   de prueba entrando con el de las negras (`abrirApp({ usuario })`: la
   pierde), y en el celu (412×760) y en los tamaños de compu donde la curva
   cambia de lugar (1280×800, 1366×768) saca la Partida arriba y parada en
   la jugada donde se fue, con todas las medidas de cada captura
   (`MEDIDAS_POR_CAPTURA`, "colgado" entre ellas). Saca `perdida`,
   `perdida-fue`, `ancho-1280-perdida`, `ancho-1366-perdida` y sus `-fue`.
   Se llama desde `mirar`, al final, con su propio servidor. Lo siguiente
   que solo aparezca en una partida perdida se mide acá. */
import path from "node:path";
import { abrirApp, medirCaptura } from "./tira.mjs";
import { partidaFalsa } from "./falso.mjs";

export async function revisarPerdida({ puerto = 8093 } = {}) {
  const ojos = [], resumen = {};
  /* con las evaluaciones de siempre las negras pierden de a poco y en el
     libro: no hay jugada a quien culpar. El golpe en la posición 31 les da
     la partida ganada un momento y 16...f6 la tira (Error grave): "se te
     fue" cae ahí */
  const partida = partidaFalsa({ puerto, golpes: { 31: -1500 } });
  const { pg, salida, cerrar } = await abrirApp({ puerto, partida, alto: 760, usuario: partida.cabPgn("Black", "Negras") });
  try {
    await pg.waitForFunction(() => document.getElementById("barra").classList.contains("oculto"), null, { timeout: 90000 });
    await pg.waitForTimeout(500);
    const acum = {};
    resumen.seFue = await pg.evaluate(() => {
      const b = document.querySelector(".seFue:not([hidden])");
      return { renglon: b ? b.innerText.trim().replace(/\s+/g, " ").slice(0, 40) : "", banderin: !!document.querySelector(".curva .fueBand") };
    });
    if (!resumen.seFue.banderin) ojos.push("partida perdida: no apareció el banderín de «se te fue» (¿no entró como perdida?)");
    const anchos = [["perdida", 412, 760], ["ancho-1280-perdida", 1280, 800], ["ancho-1366-perdida", 1366, 768]];
    const sacar = async n => {
      await pg.evaluate(() => window.scrollTo(0, 0));
      await pg.mouse.move(2, 2);
      await pg.waitForTimeout(250);
      await pg.screenshot({ path: path.join(salida, n + ".png") });
      await medirCaptura(pg, n, acum);
    };
    /* primero los tres anchos al llegar, después parada donde se fue */
    for (const [n, ancho, alto] of anchos) {
      await pg.setViewportSize({ width: ancho, height: alto });
      await pg.waitForTimeout(250);
      await sacar(n);
    }
    /* donde se fue: tocar la curva debajo del banderín (el renglón del
       Resumen, en el celu, queda en su pestaña) */
    const f = await pg.locator(".curva .fueBand").boundingBox();
    const c = await pg.locator("#curva").boundingBox();
    if (f && c) await pg.mouse.click(f.x + f.width / 2, c.y + c.height / 2);
    await pg.waitForTimeout(400);
    resumen.fue = await pg.evaluate(() => { const t = document.querySelector(".fueTit"); return t && t.getClientRects().length ? t.parentElement.innerText.trim().replace(/\s+/g, " ").slice(0, 45) : ""; });
    if (!resumen.fue) ojos.push("partida perdida: tocar la curva en el banderín no llevó a la jugada donde se fue (" + resumen.fue + ")");
    for (const [n, ancho, alto] of [...anchos].reverse()) {
      await pg.setViewportSize({ width: ancho, height: alto });
      await pg.waitForTimeout(250);
      await sacar(n + "-fue");
    }
    resumen.medidas = Object.fromEntries(Object.entries(acum).map(([k, v]) => [k, Object.keys(v).length]));
    for (const [k, v] of Object.entries(acum)) ojos.push(`partida perdida, ${k}: ` + Object.entries(v).map(([c, l]) => c + ": " + l.join(", ")).join("; "));
  } catch (e) {
    ojos.push("partida perdida: no se llegó a armar (" + e.message.split("\n")[0] + ")");
  }
  await cerrar();
  return { resumen, ojos };
}
