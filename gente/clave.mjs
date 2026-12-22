/* Cómo se lee gente.json (formato en gente/LEEME.md). Sin dependencias:
   la pantalla que lo use se lleva estas dos funciones a src/. */
const LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

/* la clave de una posición, desde su FEN. chess.js pone la casilla al paso
   después de todo avance doble; acá va solo si hay un peón que podría comer
   (si no, la misma posición tendría dos claves). La misma cuenta la hace
   `clave` en gente/src/main.rs. */
export function claveGente(fen) {
  let [tablero, turno, enroques, paso] = fen.split(" ");
  if (paso !== "-") {
    const fila = tablero.split("/")[turno === "w" ? 3 : 4].replace(/\d/g, d => " ".repeat(+d));
    const col = paso.charCodeAt(0) - 97, peon = turno === "w" ? "P" : "p";
    if (fila[col - 1] !== peon && fila[col + 1] !== peon) paso = "-";
  }
  let a = 2166136261, b = 2538058380;
  for (const c of `${tablero} ${turno} ${enroques} ${paso}`) {
    a = Math.imul(a ^ c.charCodeAt(0), 16777619);
    b = Math.imul(b ^ c.charCodeAt(0), 1540483477);
    b ^= b >>> 13;
  }
  a ^= a >>> 15; b ^= b >>> 15;
  let s = "";
  for (let i = 0; i < 7; i++) s += LETRAS[(i < 4 ? a >>> (6 * i) : b >>> (6 * (i - 4))) & 63];
  return s;
}

/* el archivo como Map: clave → { n, filas: [{ san, n, blancas, tablas,
   negras }] }, con los tres en porcentaje. Las filas no suman `n`: faltan
   las jugadas raras, y las partidas que terminaron ahí no están en `n`. */
export function leerGente(d) {
  const m = new Map();
  for (const r of d.posiciones.split("\n")) {
    const [clave, n, ...x] = r.split(" ");
    const filas = [];
    for (let i = 0; i < x.length; i += 4) {
      const blancas = +x[i + 2], negras = +x[i + 3];
      filas.push({ san: x[i], n: +x[i + 1], blancas, tablas: 100 - blancas - negras, negras });
    }
    m.set(clave, { n: +n, filas });
  }
  return m;
}
