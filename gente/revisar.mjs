/* Recorre gente.json desde la posición inicial con chess.js y controla que
   las dos puntas digan lo mismo: toda jugada es legal y está escrita igual,
   y lo que llega a una posición cierra con lo que sale de ella.
   Correr: node gente/revisar.mjs [plies]   (sin número, entero). Lo usa
   npm test con pocas jugadas. */
import fs from "node:fs";
import { Chess } from "../chess.js";
import { claveGente, leerGente } from "./clave.mjs";

export function revisarGente(d, plies = 99) {
  const mapa = leerGente(d), malas = [], c = new Chess();
  const vistas = new Map();
  let nivel = [c.fen()], filas = 0;
  vistas.set(claveGente(c.fen()), 0);
  for (let k = 0; k < plies && nivel.length; k++) {
    const sigue = [];
    for (const fen of nivel) {
      const p = mapa.get(claveGente(fen));
      let suma = 0;
      for (const f of p.filas) {
        filas++; suma += f.n;
        c.load(fen);
        const m = c.move(f.san);
        if (!m || m.san !== f.san) { malas.push(`${f.san} no va en ${fen}`); continue; }
        if (f.tablas < -1 || f.n < 3 || f.n * 100 < p.n) malas.push(`${f.san} con números que no cierran en ${fen}`);
        const clave = claveGente(c.fen()), hijo = mapa.get(clave);
        /* que falte es normal si quedan pocas o si es mate; con muchas es
           que la clave no se calcula igual de los dos lados */
        if (!hijo) {
          if (f.n >= 3 * d.minimo && !f.san.endsWith("#") && k + 1 < d.plies) malas.push(`después de ${f.san} (${f.n}) no hay posición en ${fen}`);
          continue;
        }
        if (!vistas.has(clave)) { vistas.set(clave, k + 1); sigue.push(c.fen()); }
      }
      if (suma > p.n) malas.push(`las filas suman más que la posición en ${fen}`);
      if (p.n < d.minimo) malas.push(`menos del mínimo en ${fen}`);
    }
    nivel = sigue;
  }
  const inicial = mapa.get(claveGente(new Chess().fen()));
  if (!inicial || inicial.n !== d.partidas) malas.push("en la inicial no están todas las partidas");
  if (mapa.size !== d.posiciones.split("\n").length) malas.push("hay dos posiciones con la misma clave");
  return { malas, posiciones: mapa.size, alcanzadas: vistas.size, filas, hondo: Math.max(...vistas.values()) };
}

if (process.argv[1] && process.argv[1].endsWith("revisar.mjs")) {
  const d = JSON.parse(fs.readFileSync(new URL("../gente.json", import.meta.url), "utf8"));
  const r = revisarGente(d, +process.argv[2] || 99);
  console.log(`${r.alcanzadas} de ${r.posiciones} posiciones alcanzadas, ${r.filas} jugadas, hasta la media jugada ${r.hondo}; ${r.malas.length} mal`);
  for (const m of r.malas.slice(0, 20)) console.log("  " + m);
  if (r.malas.length) process.exitCode = 1;
}
