/* ¿LA NUBE DA LO MISMO QUE EL CELU? (v1.18). Arma el mismo mes de mentira
   que se midió en el Chrome de la compu de Juan para la v1.16 y la v1.17.1
   (las cinco partidas de prueba, dos veces, con el blanco renombrado "yo"),
   lo analiza con `analizarPartidas` y calcula la misma huella que ese
   script: SHA-256 de cada clave con sus evaluaciones y revisiones, en orden.
   En Chrome dio b797321977715641 con 4 y con 8 motores. Si da distinto, la
   nube no da lo mismo que la app y no se usa.

   Uso: node nube/comparar.mjs [huella esperada] */
import fs from "node:fs";
import crypto from "node:crypto";
import { analizarPartidas } from "./analizar.mjs";

const ESPERADA = process.argv[2] || "b797321977715641";
const nombres = ["de-prueba", "reloj", "mate", "ahogado", "doble"];
const pgns = nombres.map(n => fs.readFileSync(new URL(`../pruebas/partida-${n}.pgn`, import.meta.url), "utf8")
  .replace(/\[White "[^"]*"\]/, '[White "yo"]'));
const juegos = [];
for (let k = 0; k < 2; k++) pgns.forEach((pgn, i) =>
  juegos.push({ url: "https://www.chess.com/game/live/" + (k * 10 + i + 1), pgn, rules: "chess" }));

const r = await analizarPartidas(juegos);
const txt = Object.entries(r.entradas).sort(([a], [b]) => a < b ? -1 : 1)
  .map(([clave, v]) => clave + JSON.stringify(v.evs) + JSON.stringify(v.revs || [])).join("\n");
const huella = crypto.createHash("sha256").update(txt).digest("hex").slice(0, 16);
console.log(`huella ${huella} (esperada ${ESPERADA}): ${huella === ESPERADA ? "IGUAL" : "DISTINTA"} · ` +
            `${r.posiciones} posiciones, ${r.unicas} distintas, ${Math.round(r.ms / 1000)} s con ${r.motores} motores`);
process.exit(huella === ESPERADA ? 0 : 1);
