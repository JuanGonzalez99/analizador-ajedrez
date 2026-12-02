/* ARMA LAS PARTIDAS DE `frases` CON EL MOTOR (tanda de la tarjeta, 2-dic).
   Las seis de prueba son cortas y casi sin errores: 161 tarjetas, y la pasada
   del domingo 29-nov necesitó 848 para ver lo que se contradecía. Estas las
   juega el mismo Stockfish, casi siempre su mejor, a veces la segunda y a
   veces una legal al azar, con una semilla fija: salen partidas con errores,
   graves y omisiones de los dos lados, que es lo que la tarjeta tiene que
   aguantar. Se corre una vez (`node pruebas/frases-armar.mjs`), queda
   `pruebas/frases/armadas.pgn` y sus evaluaciones en frases-motor.json. */
import fs from "node:fs";
import { Chess } from "../chess.js";
import { MotorNode, prepararMotor } from "../nube/analizar.mjs";

const N = +(process.argv[2] || 12), PLIES = 70;
const exe = prepararMotor();
const RUTA = new URL("./frases-motor.json", import.meta.url);
const leido = JSON.parse(fs.readFileSync(RUTA, "utf8"));
let semilla = 20261202;
const azar = () => (semilla = (semilla * 1103515245 + 12345) % 2147483648) / 2147483648;

const partidas = [];
const motores = await Promise.all([1, 2, 3, 4].map(async i => { const m = new MotorNode(exe, i); await m.arrancar(); return m; }));
const planes = Array.from({ length: N }, (_, g) => Array.from({ length: PLIES }, () => [azar(), azar()]));
let sig = 0;
await Promise.all(motores.map(async m => {
  while (sig < N) {
    const g = sig++, c = new Chess(), plan = planes[g];
    for (let k = 0; k < PLIES && !c.game_over(); k++) {
      const fen = c.fen();
      const ev = leido.evs[fen] || (leido.evs[fen] = await m.analizar(fen));
      const [a, b] = plan[k], legales = c.moves({ verbose: true });
      let uci = ev.mejor;
      if (a > 0.82) uci = null;
      else if (a > 0.7 && ev.segunda && ev.segunda.mov) uci = ev.segunda.mov;
      const mv = uci ? legales.find(x => x.from + x.to + (x.promotion || "") === uci)
                     : legales[Math.floor(b * legales.length)];
      c.move(mv || legales[0]);
    }
    const fen = c.fen();
    if (!leido.evs[fen]) leido.evs[fen] = await m.analizar(fen);
    c.header("Event", `armada ${g + 1}`, "Result", "*");
    partidas[g] = c.pgn();
  }
}));
motores.forEach(m => m.terminar());
fs.mkdirSync(new URL("./frases/", import.meta.url), { recursive: true });
fs.writeFileSync(new URL("./frases/armadas.pgn", import.meta.url), partidas.join("\n\n\n") + "\n");
const orden = Object.fromEntries(Object.keys(leido.evs).sort().map(k => [k, leido.evs[k]]));
fs.writeFileSync(RUTA, JSON.stringify({ motor: leido.motor, evs: orden }) + "\n");
console.log(`${N} partidas, ${Object.keys(orden).length} posiciones en la caché`);
