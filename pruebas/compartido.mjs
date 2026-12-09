/* LO QUE LLEGA DEL COMPARTIR DE CHESS.COM, DE PUNTA A PUNTA (v1.39). La app
   se abre con `?text=…` como la abre Android y se mira a dónde llega: la
   partida del usuario guardado se abre y se analiza; una que no está y algo
   que no es de chess.com dejan el inicio con un renglón que dice qué pasó;
   sin usuario guardado se busca por los nombres del texto; y la dirección
   queda limpia (recargar no la vuelve a buscar). Lo corre `mirar`. Atrapa
   cualquier cambio del arranque (el usuario guardado, el toque pendiente,
   la caché) que deje lo compartido sin abrir. */
import { abrirApp } from "./tira.mjs";
import { partidaFalsa } from "./falso.mjs";

export async function revisarCompartido({ puerto = 8094 } = {}) {
  const partida = partidaFalsa({ puerto });
  const { pg, cerrar } = await abrirApp({ puerto, partida });
  const ojos = [], resumen = {};
  const ir = async (texto, espera = 4000) => {
    await pg.goto(`http://localhost:${puerto}/index.html?text=` + encodeURIComponent(texto));
    await pg.waitForTimeout(espera);
    return pg.evaluate(() => ({
      partida: !document.getElementById("zonaRevision").classList.contains("oculto"),
      estado: document.getElementById("estado").textContent, busca: location.search }));
  };
  const blancas = partida.cabPgn("White", "Blancas"), negras = partida.cabPgn("Black", "Negras");
  const casos = [
    ["propia", `Observa esta partida de #chess: ${blancas} vs ${negras} - https://www.chess.com/live/game/1`, r => r.partida && !r.estado],
    ["no está", "Observa esta partida de #chess: pepe vs tito - https://www.chess.com/game/live/999", r => !r.partida && /No encontré.*pepe y tito/.test(r.estado)],
    ["no es de chess.com", "mirá https://lichess.org/abc", r => !r.partida && /Llegó «mirá https:\/\/lichess\.org\/abc»/.test(r.estado)],
  ];
  for (const [n, t, ok] of casos) {
    await pg.goto(`http://localhost:${puerto}/index.html`); await pg.waitForTimeout(1200);
    const r = await ir(t);
    resumen[n] = r.partida ? "partida" : r.estado;
    if (!ok(r)) ojos.push(`compartido, ${n}: ${JSON.stringify(r)}`);
    if (r.busca) ojos.push(`compartido, ${n}: la dirección quedó con ${r.busca}`);
  }
  await pg.evaluate(() => localStorage.removeItem("usuario"));
  const r = await ir(casos[0][1], 6000);
  resumen["sin usuario"] = r.partida ? "partida" : r.estado;
  if (!r.partida) ojos.push(`compartido, sin usuario guardado: ${JSON.stringify(r)}`);
  await cerrar();
  return { resumen, ojos };
}
