/* RECARGAR DEJA EN LA MISMA PANTALLA (v1.64.1, Arreglos: "Actualizar lleva
   siempre al inicio", Juan 9-dic). Se entra a cada pantalla que vuelve
   sola, se le cambia algo propio y se recarga: tiene que quedar en la
   misma, con lo que tenía. Mis posiciones; Armar con una pieza sacada;
   Aprender con una jugada y negras; la partida de Posiciones, a mitad.
   Lo legal, al lado: abrir la app a secas (sin entrada) va al inicio, salvo
   la app instalada desde el ícono, que vuelve a la última pantalla; la
   Partida y el Mes todavía vuelven al inicio y se dicen sin OJO (en el
   ítem). Lo corre `mirar`. Atrapa todo cambio del arranque o de las
   entradas del historial que pierda la pantalla al recargar. */
import { abrirApp } from "./tira.mjs";

export async function revisarRecargar({ puerto = 8093 } = {}) {
  const { pg, cerrar } = await abrirApp({ puerto });
  const ojos = [], resumen = {};
  /* la pantalla a la vista (VISTA vive adentro del módulo) */
  const donde = () => pg.evaluate(() => ({ zonaMisPos: "posiciones", zonaArmar: "armar", zonaExpl: "aprender", zonaPosicion: "posicion" })[
    ["zonaMisPos", "zonaArmar", "zonaExpl", "zonaPosicion"].find(z => !document.getElementById(z).classList.contains("oculto"))] || "inicio");
  const recargar = async () => { await pg.reload(); await pg.waitForTimeout(1500); };
  /* Mis posiciones */
  await pg.evaluate(() => document.getElementById("navPosiciones").click()); await pg.waitForTimeout(400);
  await recargar();
  resumen.posiciones = await donde();
  if (resumen.posiciones !== "posiciones") ojos.push(`recargar en Mis posiciones lleva a «${resumen.posiciones}»`);
  /* Armar, con la torre de h1 sacada */
  await pg.evaluate(() => document.getElementById("misArmar").click()); await pg.waitForTimeout(400);
  await pg.click('#armPaleta [data-pz="goma"]'); await pg.click('#armTablero [data-sq="h1"]'); await pg.waitForTimeout(200);
  await recargar();
  resumen.armar = [await donde(), await pg.evaluate(() => !document.querySelector('#armTablero use[data-pz="h1"]') &&
    !!document.querySelector('#armTablero use[data-pz="a1"]'))].join(" ");
  if (resumen.armar !== "armar true") ojos.push(`recargar en Armar: «${resumen.armar}» (tiene que seguir en Armar y sin la torre de h1)`);
  /* Aprender, en negras y después de 1.e4 */
  await pg.evaluate(() => document.getElementById("navAprender").click()); await pg.waitForTimeout(400);
  await pg.click("#explNegras"); await pg.waitForTimeout(200);
  await pg.evaluate(() => window.__expl.ir(["e4"]));
  await pg.waitForTimeout(200);
  await recargar();
  resumen.aprender = [await donde(), await pg.evaluate(() => { const e = window.__expl.estado(); return e.lado + " " + e.camino.join(" "); })].join(" ");
  if (resumen.aprender !== "aprender b e4") ojos.push(`recargar en Aprender: «${resumen.aprender}» (tiene que ser aprender b e4)`);
  /* la partida de Posiciones, desde la inicial y con 1.e4 */
  await pg.evaluate(() => document.getElementById("navPosiciones").click()); await pg.waitForTimeout(400);
  await pg.evaluate(() => document.getElementById("misInicial").click()); await pg.waitForTimeout(600);
  await pg.click('#posTablero [data-sq="e2"]'); await pg.click('#posTablero [data-sq="e4"]'); await pg.waitForTimeout(400);
  await recargar();
  resumen.posicion = [await donde(), await pg.evaluate(() => /e4/.test(document.getElementById("posJugadas").textContent) ? "e4" : "-")].join(" ");
  if (resumen.posicion !== "posicion e4") ojos.push(`recargar en la partida de Posiciones: «${resumen.posicion}»`);
  /* lo legal: la app a secas, sin entrada, abre el inicio */
  /* pasando por otra página: una entrada nueva, sin estado (ir a la misma
     dirección desde la misma Chrome lo toma como recargar y conserva la
     entrada) */
  await pg.goto("about:blank");
  await pg.goto(`http://localhost:${puerto}/index.html`); await pg.waitForTimeout(1500);
  resumen.aSecas = await donde();
  if (resumen.aSecas !== "inicio") ojos.push(`la app abierta a secas lleva a «${resumen.aSecas}»`);
  /* LA APP INSTALADA, DESDE EL ÍCONO (sin entrada del historial ni link):
     vuelve a la última pantalla. `__comoApp` hace de `display-mode:
     standalone`, que Playwright no emula. Lo legal, al lado: lo anotado
     hace más de 12 horas abre el inicio, y en el navegador (arriba, "a
     secas") también. */
  await pg.addInitScript(() => { window.__comoApp = true; });
  const desdeElIcono = async () => { await pg.goto("about:blank"); await pg.goto(`http://localhost:${puerto}/index.html`); await pg.waitForTimeout(1500); };
  await desdeElIcono();
  resumen.icono = {};
  await pg.evaluate(() => document.getElementById("navAprender").click()); await pg.waitForTimeout(400);
  await desdeElIcono();
  resumen.icono.aprender = await donde();
  await pg.evaluate(() => document.getElementById("navPosiciones").click()); await pg.waitForTimeout(400);
  await pg.evaluate(() => document.getElementById("misInicial").click()); await pg.waitForTimeout(600);
  await pg.click('#posTablero [data-sq="d2"]'); await pg.click('#posTablero [data-sq="d4"]'); await pg.waitForTimeout(400);
  await desdeElIcono();
  resumen.icono.posicion = [await donde(), await pg.evaluate(() => /d4/.test(document.getElementById("posJugadas").textContent) ? "d4" : "-")].join(" ");
  /* "‹" vuelve a Mis posiciones, no afuera */
  if (await donde() === "posicion") { await pg.click("#volverDePos"); await pg.waitForTimeout(400); resumen.icono.volver = await donde(); }
  else resumen.icono.volver = "-";
  await pg.evaluate(() => { const u = JSON.parse(localStorage.getItem("ultimaPantalla")); u.t -= 13 * 3600e3; localStorage.setItem("ultimaPantalla", JSON.stringify(u)); });
  await desdeElIcono();
  resumen.icono.vieja = await donde();
  for (const [k, esp] of [["aprender", "aprender"], ["posicion", "posicion d4"], ["volver", "posiciones"], ["vieja", "inicio"]])
    if (resumen.icono[k] !== esp) ojos.push(`desde el ícono, ${k}: «${resumen.icono[k]}» (tiene que ser ${esp})`);
  await cerrar();
  return { resumen, ojos };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { resumen, ojos } = await revisarRecargar();
  console.log("recargar:", JSON.stringify(resumen)); for (const o of ojos) console.log("OJO: " + o);
}
