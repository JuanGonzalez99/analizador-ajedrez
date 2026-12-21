/* Cómo se le pasa una posición a Maia-3 y cómo se lee lo que contesta.
   Entrada: 64 casillas × 12 piezas, siempre vistas por el que mueve (con
   negras, el tablero se da vuelta y se cambian los colores), y los dos
   ratings. Salida: un número por jugada (4096 de casilla a casilla y 256 de
   coronación) que se vuelve probabilidad solo entre las legales. */
const PIEZAS_MAIA = "PNBRQKpnbrqk";
export const JUGADAS_MAIA = 4352;

export function fichas(fen) {
  const [filas, turno] = fen.split(" ");
  const t = new Float32Array(64 * 12);
  filas.split("/").forEach((fila, i) => {
    let col = 0;
    for (const c of fila) {
      if (c >= "1" && c <= "8") { col += +c; continue; }
      let p = PIEZAS_MAIA.indexOf(c), hor = 7 - i;
      if (turno === "b") { p = (p + 6) % 12; hor = i; }
      t[(hor * 8 + col) * 12 + p] = 1;
      col++;
    }
  });
  return t;
}

/* `uci` es la jugada en el tablero de verdad; `negras`, si mueven ellas */
export function indiceMaia(uci, negras) {
  const col = c => c.charCodeAt(0) - 97, hor = c => (negras ? 8 - +c : +c - 1);
  if (uci.length > 4) return 4096 + (col(uci[0]) * 8 + col(uci[2])) * 4 + "qrbn".indexOf(uci[4]);
  return (hor(uci[1]) * 8 + col(uci[0])) * 64 + hor(uci[3]) * 8 + col(uci[2]);
}

/* [{ uci, p }], de la más probable a la menos */
export function reparto(logits, legales, negras) {
  const l = legales.map(u => logits[indiceMaia(u, negras)]);
  const tope = Math.max(...l), e = l.map(x => Math.exp(x - tope)), suma = e.reduce((a, b) => a + b, 0);
  return legales.map((uci, i) => ({ uci, p: e[i] / suma })).sort((a, b) => b.p - a.p);
}

/* Una jugada al azar según el reparto, como saldría una persona de ese rating.
   La cola rara (lo que queda después del 95 %) no se juega: son jugadas que
   casi nadie haría. */
export function sortear(rep, azar = Math.random(), hasta = 0.95) {
  const quedan = [];
  let suma = 0;
  for (const j of rep) { quedan.push(j); suma += j.p; if (suma >= hasta) break; }
  let r = azar * suma;
  for (const j of quedan) { r -= j.p; if (r <= 0) return j; }
  return quedan[quedan.length - 1];
}
