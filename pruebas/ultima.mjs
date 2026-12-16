/* LA ÚLTIMA PARTIDA, SIN PEDIRLA, DE PUNTA A PUNTA (v1.44). La partida falsa
   termina hace diez minutos y la caché arranca vacía: al abrir la app con el
   usuario guardado se tiene que analizar sola sin salir del inicio, decirlo
   en el renglón del estado y dejar la fila con su precisión. Y lo que la
   para: tocarla la abre a medias; esconder la app la para y volver la
   retoma; tocar otra cosa (cambiar de mes) la deja parada aunque se vuelva; ya analizada, no arranca.
   Lo corre `mirar`. Atrapa cualquier cambio del arranque, de la caché o de
   `analizarElegida` que la deje sin analizar, la lleve a la Partida sin
   pedirla o la deje corriendo con la app escondida. */
import { abrirApp, vigilarQuieto, leerQuieto } from "./tira.mjs";
import { partidaFalsa } from "./falso.mjs";

export async function revisarUltima({ puerto = 8093 } = {}) {
  const partida = partidaFalsa({ puerto, terminada: Math.floor(Date.now() / 1000) - 600, cuantas: 4 });
  /* el motor falso contesta la partida en el acto (91 ms entera): con 150 ms
     por posición, como `mono`, se alcanza a tocarla y a esconder la app
     mientras corre */
  partida.FALSO = partida.FALSO.replace("var espera = deLaTabla || !LENTO ? 0 : LENTO;", "var espera = 150;");
  const { pg, cerrar } = await abrirApp({ puerto, partida, alto: 760 });
  const ojos = [], resumen = {};
  const como = () => pg.evaluate(() => ({
    vista: VISTA_ACTUAL(), estado: document.getElementById("estado").textContent,
    parar: !document.getElementById("detener").classList.contains("oculto"),
    prec: (document.querySelector("#partidas div[data-i] .prec") || {}).textContent || "",
    corre: !!document.querySelector("#partidas .filaSola"),
    fila: Math.round((document.querySelector("#partidas div[data-i]") || { getBoundingClientRect: () => ({ top: -1 }) }).getBoundingClientRect().top),
    botonMes: !document.getElementById("analizarMes").classList.contains("oculto")
      ? Math.round(document.getElementById("analizarMes").getBoundingClientRect().left) : null,
    /* la barra al pie de su fila: pie contra pie (revisor de UX, v1.44: en la
       compu caía a la altura del texto, como un guion) */
    pie: (() => { const b = document.querySelector("#partidas .filaSola"); if (!b) return null;
      return Math.round(b.closest("div[data-i]").getBoundingClientRect().bottom - b.getBoundingClientRect().bottom); })() }));
  /* la app no expone VISTA: se lee de qué pantalla está a la vista */
  await pg.addInitScript(() => { window.VISTA_ACTUAL = () =>
    !document.getElementById("zonaRevision").classList.contains("oculto") ? "partida"
    : !document.getElementById("zonaMes").classList.contains("oculto") ? "mes" : "inicio"; });
  const deCero = async () => {
    await pg.goto(`http://localhost:${puerto}/index.html?vacio`);
    await pg.evaluate(() => new Promise(r => { const q = indexedDB.deleteDatabase("analizador"); q.onsuccess = q.onerror = q.onblocked = () => r(); }));
    await pg.goto(`http://localhost:${puerto}/index.html`);
  };
  const esperar = async (cond, ms = 30000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { const c = await como(); if (cond(c)) return c; await pg.waitForTimeout(150); }
    return como();
  };
  const ver = vis => pg.evaluate(v => {
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => v });
    Object.defineProperty(document, "hidden", { configurable: true, get: () => v !== "visible" });
    document.dispatchEvent(new Event("visibilitychange"));
  }, vis);

  /* 1. sola, sin salir del inicio, hasta la precisión */
  await deCero();
  /* y todo lo demás quieto mientras corre sola (`vigilarQuieto`, 16-dic):
     no solo la fila y el botón del mes, que es lo que se midió en la v1.44 */
  await pg.waitForSelector("#partidas div[data-i]", { timeout: 15000 }).catch(() => {});
  await vigilarQuieto(pg);
  /* la forma (v1.44, la C del revisor de UX): todo en la fila —"analizando…"
     y la barra al pie—, sin renglón del estado ni Parar, y nada de lo que
     estaba se mueve: ni el botón del mes ni la fila */
  const antes = await esperar(c => c.prec === "sin analizar" || c.corre, 15000);
  let c = await esperar(c => c.corre, 15000);
  resumen.arranca = c.prec;
  if (!c.corre || c.prec !== "analizando\u2026") ojos.push(`última, no arrancó sola en su fila: ${JSON.stringify(c)}`);
  if (c.estado || c.parar) ojos.push(`última: sin pedirla, pintó el renglón del estado o Parar: ${JSON.stringify(c)}`);
  if (antes.fila !== c.fila || antes.botonMes !== c.botonMes) ojos.push(`última: al arrancar se movió lo que estaba: ${JSON.stringify({ antes, c })}`);
  const sonando = await pg.evaluate(() => [...document.querySelectorAll("audio")].some(a => !a.paused));
  if (sonando) ojos.push("última: prendió el sonido mudo");
  /* cambiar el ancho no es "solo": se pausa la vigilancia y se retoma */
  const quieto1 = await leerQuieto(pg);
  for (const [w, h] of [[1366, 768], [412, 760]]) {
    await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(200);
    const m = await como();
    if (m.corre && Math.abs(m.pie) > 1) ojos.push(`última, a ${w}: la barra no está al pie de su fila (${m.pie} px)`);
  }
  await vigilarQuieto(pg);
  c = await esperar(c => /prec/.test(c.prec) && !c.corre);
  /* medido con la pantalla quieta y no en el instante en que termina: lo
     que aparece un momento después (la tarjeta Estadísticas) también empuja */
  await pg.waitForTimeout(800);
  c = await como();
  const quieto2 = await leerQuieto(pg);
  const qOjos = [...new Set([...quieto1.ojos, ...quieto2.ojos])];
  resumen.quieto = `${quieto1.tandas + quieto2.tandas} tandas de cambios, ${qOjos.length} OJO`;
  for (const o of qOjos) ojos.push(`última, mientras corre sola: ${o}`);
  resumen.termina = `${c.vista} · ${c.prec}`;
  if (c.vista !== "inicio" || !/prec/.test(c.prec) || c.estado) ojos.push(`última, al terminar: ${JSON.stringify(c)}`);
  /* con otras sin analizar el botón del mes sigue, y la fila no salta */
  if (antes.fila !== c.fila || antes.botonMes !== c.botonMes) ojos.push(`última: al terminar se movió lo que estaba: ${JSON.stringify({ antes, c })}`);

  /* 2. ya analizada, al volver no arranca */
  await ver("hidden"); await ver("visible"); await pg.waitForTimeout(1500);
  c = await como();
  if (c.corre || c.estado) ojos.push(`última, ya analizada arrancó igual: ${JSON.stringify(c)}`);

  /* 3. tocarla mientras corre la abre a medias */
  await deCero();
  await esperar(c => c.corre, 15000);
  await pg.click("#partidas div[data-i]");
  c = await esperar(c => c.vista === "partida" && /Analizando/.test(c.estado), 8000);
  resumen.tocada = `${c.vista} · ${c.estado.replace(/\d+ de \d+/, "N de M")}`;
  if (c.vista !== "partida") ojos.push(`última, tocada mientras corre no abrió: ${JSON.stringify(c)}`);
  /* pedida es una partida más: el texto y Parar de siempre */
  if (/última/.test(c.estado) || !c.parar) ojos.push(`última, tocada: no dice lo de siempre o no tiene Parar: ${JSON.stringify(c)}`);
  await esperar(c => !c.parar);

  /* 4. esconder la para; volver la retoma */
  await deCero();
  await esperar(c => c.corre, 15000);
  await ver("hidden");
  c = await esperar(c => !c.corre, 8000);
  if (c.corre) ojos.push("última: con la app escondida siguió analizando");
  await ver("visible");
  c = await esperar(c => c.corre, 8000);
  resumen.retoma = c.corre;
  if (!resumen.retoma) ojos.push(`última: al volver no se retomó: ${JSON.stringify(c)} · ` +
    (await pg.evaluate(() => window.LOG.texto ? window.LOG.texto() : "")).split("\n").slice(-8).join(" | "));

  /* 5. tocar otra cosa (cambiar de mes) la deja parada aunque se vuelva */
  if (c.corre) await pg.evaluate(() => { const m = document.getElementById("meses"); m.dispatchEvent(new Event("change")); });
  await esperar(c => !c.corre, 8000);
  await ver("hidden"); await ver("visible"); await pg.waitForTimeout(1500);
  c = await como();
  resumen.parada = c.corre ? "volvió a arrancar" : "quieta";
  if (c.corre) ojos.push("última: parada por Juan, arrancó de nuevo al volver");
  await cerrar();
  return { resumen, ojos };
}

if (process.argv[1] && process.argv[1].endsWith("ultima.mjs")) {
  const r = await revisarUltima();
  console.log(JSON.stringify(r, null, 1));
}
