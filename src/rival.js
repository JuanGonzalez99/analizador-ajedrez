
/* ============ EL RIVAL DE POSICIONES: EL MOTOR O MAIA (v1.58) ============
   Juan, 21-dic: quiere jugar diciendo lo que piensa y *"me choca mucho que no
   juegue como humano… los errores que comete no son realistas"*. Maia-3
   (Universidad de Toronto) predice qué jugaría una persona de un rating; en
   su A54 la chica tarda 83 ms por jugada (traspaso, "El rival que juega como
   una persona"). Vive en `maia/`: el Worker, el modelo y ONNX Runtime.

   UN SOLO NÚMERO DICE CONTRA QUIÉN: 1 a 8 es el nivel del motor; 600 a 2600,
   Maia con ese rating. No se pisan, y así todo lo que ya guardaba "el nivel"
   (la partida a medias, el arranque, lo logrado) guarda el rival. Lo que
   actúa solo con el motor pregunta `esMaia`. */
const RATINGS_MAIA = [600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1600, 1800, 2000, 2200, 2400, 2600];
const MAIA_DE_FABRICA = 1000;
const esMaia = n => n >= 600;
const rivalValido = n => Number.isInteger(n) && ((n >= 1 && n <= 8) || (n >= 600 && n <= 2600));
/* "Maia 1000" o "nivel 4" (con `may`, "Nivel 4") */
const nombreRival = (n, may) => esMaia(n) ? "Maia " + n : (may ? "Nivel " : "nivel ") + n;
/* con artículo, para la mitad de una frase: "el motor" o "Maia" */
const quienRival = n => esMaia(n) ? "Maia" : "el motor";
/* CONTRA QUIÉN SE LOGRÓ (revisor de ajedrez, v1.58): lo logrado no dice más
   de lo que fue. Cuenta el más flojo de los que MOVIERON (`motor` y `maia`,
   o null), no el elegido: Maia puede no haber abierto. Si movieron los dos,
   el que no es como lo pide el link (sin pedir nada, Maia). Sin que nadie
   moviera (mate a la primera), el de ahora. */
const rivalQueCuenta = (motor, maia, pide, ahora) =>
  motor && maia ? (esMaia(pide || 0) ? motor : maia) : motor || maia || ahora;
/* EL RATING DEL LINK: `maia=1000`, de 600 a 2600; se redondea al de la lista
   más cercano. Lo que no se entiende, null. Le gana a `nivel`. */
function maiaDelLink(h) {
  const t = paramDelLink(h, "maia");
  if (!t || !/^\d+$/.test(t) || +t < 600 || +t > 2600) return null;
  return RATINGS_MAIA.reduce((m, r) => Math.abs(r - +t) < Math.abs(m - +t) ? r : m);
}
/* lo que va en el link: `nivel=4` o `maia=1000` */
const rivalEnLink = n => esMaia(n) ? "&maia=" + n : "&nivel=" + n;

/* MAIA EN EL CELU. `estado`: "no" (nadie la pidió), "abriendo" (el Worker
   arranca y mira si ya está guardada), "bajando" (la primera vez), "lista" o
   "fallo". Se baja una sola vez (`caches`), y solo si alguien la eligió. */
const MODELO_MAIA = "maia3-5m.fp16.onnx";
const PESA_MAIA = 10755531, PESA_ORT = 14848852;
const MAIA = { estado: "no", van: 0, w: null, util: null, pedidos: new Map(), nro: 0, listo: null, alCambiar: null };
function cambioMaia(estado, van) {
  MAIA.estado = estado;
  if (van != null) MAIA.van = van;
  if (MAIA.alCambiar) MAIA.alCambiar();
}
/* la deja lista para jugar; quien la pida dos veces espera la misma */
function traerMaia() {
  if (MAIA.listo) return MAIA.listo;
  cambioMaia("abriendo", 0);
  const p = MAIA.listo = (async () => {
    const util = await import("./maia/maia.js");
    const w = MAIA.w = new Worker("./maia/worker.js", { type: "module" });
    await new Promise((ok, no) => {
      w.onerror = e => { e.preventDefault && e.preventDefault(); no(new Error(e.message || "no arrancó")); };
      w.onmessage = ev => {
        const d = ev.data;
        if (d.tipo === "baja") cambioMaia("bajando", (d.nombre === MODELO_MAIA ? PESA_ORT : 0) + d.van);
        else if (d.tipo === "arranca") cambioMaia("abriendo");
        else if (d.tipo === "listo") { window.LOG.add("·", `Maia lista: ${d.guardado ? "guardada" : "bajada"}, ${Math.round(d.bajar)} + ${Math.round(d.arrancar)} ms`); ok(); }
        else if (d.tipo === "sinLugar") window.LOG.add("·", "Maia: no quedó guardada, se baja la próxima");
        else if (d.tipo === "error" && d.de === "cargar") no(new Error(d.texto));
        else {
          const quien = MAIA.pedidos.get(d.id);
          MAIA.pedidos.delete(d.id);
          if (quien) d.tipo === "error" ? quien.no(new Error(d.texto)) : quien.ok(d.logits);
        }
      };
      w.postMessage({ tipo: "cargar", modelo: MODELO_MAIA, pesa: PESA_MAIA });
    });
    /* ya lista, un Worker que se cae suelta a los que esperan */
    w.onerror = e => { e.preventDefault && e.preventDefault(); soltarMaia(new Error(e.message || "se cayó")); };
    MAIA.util = util;
    cambioMaia("lista");
  })();
  p.catch(e => { if (MAIA.listo === p) soltarMaia(e); });
  return p;
}
/* falló: se cierra, y la próxima vez que se la pida arranca de cero */
function soltarMaia(e) {
  if (MAIA.w) MAIA.w.terminate();
  MAIA.w = null; MAIA.listo = null;
  for (const q of MAIA.pedidos.values()) q.no(e);
  MAIA.pedidos.clear();
  window.LOG.add("!", "Maia: " + ((e && e.message) || e));
  cambioMaia("fallo");
}
/* LA JUGADA: el reparto de Maia entre `legales` (ucis) y el sorteo, que deja
   afuera la cola que casi nadie jugaría (`sortear`, maia/maia.js). Devuelve
   también cuánto daba para dudar (la entropía), que es lo que tarda. */
async function jugadaDeMaia(fen, rating, legales) {
  await traerMaia();
  try {
    const id = ++MAIA.nro;
    const logits = await new Promise((ok, no) => {
      MAIA.pedidos.set(id, { ok, no });
      MAIA.w.postMessage({ tipo: "pensar", id, fen, yo: rating, rival: rating });
    });
    const rep = MAIA.util.reparto(logits, legales, fen.split(" ")[1] === "b");
    return { uci: MAIA.util.sortear(rep).uci, duda: -rep.reduce((s, j) => s + (j.p > 0 ? j.p * Math.log(j.p) : 0), 0) };
  } catch (e) {
    /* falló al pensar, no al bajar: también es "fallo", o la partida queda
       muda sin Reintentar (revisor de ajedrez) */
    if (MAIA.listo) soltarMaia(e);
    throw e;
  }
}
/* LO QUE TARDA: Maia contesta en decenas de ms, así que la demora es toda
   inventada: medio segundo si la jugada es obvia, hasta unos cuatro si da
   para dudar (la de la prueba, que Juan jugó sin quejarse). */
const esperaDeMaia = (duda, azar) => (500 + 900 * Math.min(duda, 2.5)) * (0.6 + azar * 0.8);
