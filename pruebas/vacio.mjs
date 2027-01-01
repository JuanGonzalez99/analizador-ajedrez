/* TODA PANTALLA CON DATOS, TAMBIÉN CON CERO (prevención de la v1.62.1, hecha
   el 1-ene-2027; causa A: `mirar` nunca armaba un Mes vacío, y la regla
   "cero, pocas y muchas" no se aplicó a las tablas del Mes). Levanta la app
   con la partida de prueba pasada a correspondencia (`TimeControl
   "1/259200"`, sin reloj comparable: no entra en los números), analiza el
   mes, abre todas sus secciones y "Cómo se leen estos números", y corre todas
   las medidas de cada captura (`MEDIDAS_POR_CAPTURA`), con "abierto vacío"
   entre ellas. Saca `mes-vacio` (celu, 412×760) y `ancho-mes-vacio`
   (1366×768). Se llama desde `mirar`, al final, con su propio servidor.
   La siguiente pantalla con datos que no tenga su cero se suma acá. */
import path from "node:path";
import { abrirApp, medirCaptura } from "./tira.mjs";
import { partidaFalsa } from "./falso.mjs";
import fs from "node:fs";

export async function revisarVacio({ puerto = 8093 } = {}) {
  const ojos = [], resumen = {};
  const pgn = fs.readFileSync(new URL("./partida-de-prueba.pgn", import.meta.url), "utf8")
    .replace(/\[TimeControl "[^"]*"\]/, '[TimeControl "1/259200"]');
  const partida = partidaFalsa({ pgn, puerto });
  for (const m of Object.values(partida.API)) for (const j of (m && m.games) || []) { j.time_class = "daily"; j.time_control = "1/259200"; }
  const { pg, salida, cerrar } = await abrirApp({ puerto, partida, alto: 760 });
  try {
    await pg.evaluate(() => document.getElementById("analizarMes").click());
    await pg.waitForSelector("#zonaMes:not(.oculto)", { timeout: 30000 });
    await pg.waitForFunction(() => document.getElementById("barra").classList.contains("oculto"), null, { timeout: 60000 });
    await pg.waitForTimeout(400);
    const abrir = () => pg.evaluate(() => {
      document.querySelectorAll("#zonaMes details").forEach(d => { if (d.getClientRects().length) d.open = true; });
    });
    const acum = {};
    for (const [n, ancho, alto] of [["mes-vacio", 412, 760], ["ancho-mes-vacio", 1366, 768]]) {
      await pg.setViewportSize({ width: ancho, height: alto });
      await pg.waitForTimeout(250);
      await abrir();
      await pg.waitForTimeout(200);
      await pg.evaluate(() => { const z = document.getElementById("zonaMes"); window.scrollTo(0, z.getBoundingClientRect().top + window.scrollY - 8); });
      await pg.mouse.move(2, 2);
      await pg.waitForTimeout(250);
      await pg.screenshot({ path: path.join(salida, n + ".png") });
      await medirCaptura(pg, n, acum);
    }
    resumen.frase = await pg.evaluate(() => (document.getElementById("capMes") || {}).textContent || "");
    resumen.frase = resumen.frase.trim().slice(0, 90);
    resumen.medidas = Object.fromEntries(Object.entries(acum).map(([k, v]) => [k, Object.keys(v).length]));
    for (const [k, v] of Object.entries(acum)) ojos.push(`Mes vacío, ${k}: ` + Object.entries(v).map(([c, l]) => c + ": " + l.join(", ")).join("; "));
  } catch (e) {
    ojos.push("Mes vacío: no se llegó a armar (" + e.message.split("\n")[0] + ")");
  }
  await cerrar();
  return { resumen, ojos };
}
