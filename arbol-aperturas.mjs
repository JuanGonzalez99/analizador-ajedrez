/* ARMA aperturas-arbol.json, las jugadas entre las posiciones del libro
   (etapa 4, "La apertura que juega el motor, desde el link"). Correr:
   node arbol-aperturas.mjs — solo cuando cambia aperturas.json.
   El navegador no puede armarlo solo: generar las jugadas de las 7.927
   posiciones con chess.js tarda ~28 s en node (medido el 7-dic). Lo usa
   Posiciones para saber qué tan lejos queda una apertura (`distApertura`).
   Formato: `huella` (la de aperturas.json, `huellaLibro`) y `hijos`, una
   lista por posición del libro, en el mismo orden, más una al final para
   la inicial: [uci, índice del hijo] de cada jugada que cae en el libro.
   `npm test` avisa si la huella ya no es la del libro. */
import fs from "node:fs";
import { Chess } from "./chess.js";

export const huellaLibro = posiciones => {
  let h = 2166136261;
  for (const ch of posiciones.join("\n")) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(16);
};

if (process.argv[1] && process.argv[1].endsWith("arbol-aperturas.mjs")) {
  const d = JSON.parse(fs.readFileSync(new URL("./aperturas.json", import.meta.url), "utf8"));
  const idx = new Map(d.posiciones.map((p, i) => [p, i]));
  const f4 = f => f.split(" ").slice(0, 4).join(" ");
  const c = new Chess();
  const hijos = [...d.posiciones, "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -"].map(p => {
    c.load(p + " 0 1");
    const out = [];
    for (const m of c.moves({ verbose: true })) {
      c.move(m);
      const j = idx.get(f4(c.fen()));
      if (j !== undefined) out.push([m.from + m.to + (m.promotion || ""), j]);
      c.undo();
    }
    return out;
  });
  fs.writeFileSync(new URL("./aperturas-arbol.json", import.meta.url),
    JSON.stringify({ huella: huellaLibro(d.posiciones), hijos }));
  console.log("aperturas-arbol.json:", hijos.reduce((s, h) => s + h.length, 0), "jugadas");
}
