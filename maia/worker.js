/* Maia en segundo plano. Baja lo que falte (queda guardado en el celu) y
   contesta posiciones. Un solo hilo: GitHub Pages no manda las cabeceras
   que hacen falta para usar varios. */
import * as ort from "./ort.wasm.min.mjs";
import { fichas } from "./maia.js";

const GUARDADO = "maia-1";
ort.env.wasm.numThreads = 1;
let sesion = null;

async function traer(nombre, pesa) {
  const url = new URL(nombre, import.meta.url).href;
  let caja = null;
  try {
    caja = await caches.open(GUARDADO);
    const ya = await caja.match(url);
    if (ya) return { bytes: await ya.arrayBuffer(), guardado: true };
  } catch (e) { /* sin lugar o sin permiso: se baja cada vez */ }
  const r = await fetch(url);
  if (!r.ok) throw new Error(`No se pudo bajar ${nombre} (${r.status})`);
  const lector = r.body.getReader(), partes = [];
  let van = 0, aviso = 0;
  for (;;) {
    const { done, value } = await lector.read();
    if (done) break;
    partes.push(value); van += value.length;
    if (performance.now() - aviso > 150) { aviso = performance.now(); postMessage({ tipo: "baja", nombre, van, pesa }); }
  }
  const bytes = await new Blob(partes).arrayBuffer();
  try { if (caja) await caja.put(url, new Response(bytes)); } catch (e) { postMessage({ tipo: "sinLugar" }); }
  return { bytes, guardado: false };
}

async function cargar({ modelo, pesa }) {
  const t0 = performance.now();
  if (!ort.env.wasm.wasmBinary) ort.env.wasm.wasmBinary = (await traer("ort-wasm-simd-threaded.wasm", 14848852)).bytes;
  const { bytes, guardado } = await traer(modelo, pesa);
  const t1 = performance.now();
  postMessage({ tipo: "arranca" });
  if (sesion) { const vieja = sesion; sesion = null; await vieja.release(); }
  /* "basic": con las optimizaciones de siempre, estos archivos dan otras cifras */
  sesion = await ort.InferenceSession.create(new Uint8Array(bytes), { graphOptimizationLevel: "basic", executionProviders: ["wasm"] });
  postMessage({ tipo: "listo", modelo, guardado, bajar: t1 - t0, arrancar: performance.now() - t1 });
}

async function pensar({ id, fen, yo, rival }) {
  const t0 = performance.now();
  const s = await sesion.run({
    tokens: new ort.Tensor("float32", fichas(fen), [1, 64, 12]),
    elo_self: new ort.Tensor("float32", Float32Array.of(yo), [1]),
    elo_oppo: new ort.Tensor("float32", Float32Array.of(rival), [1]),
  });
  postMessage({ tipo: "jugada", id, logits: new Float32Array(s.logits_move.data), ms: performance.now() - t0 });
}

let cola = Promise.resolve();
onmessage = e => {
  const m = e.data;
  cola = cola.then(() => (m.tipo === "cargar" ? cargar(m) : pensar(m)))
    .catch(err => postMessage({ tipo: "error", id: m.id, de: m.tipo, texto: String((err && err.message) || err) }));
};
