/* LA TARJETA CON EL MOTOR DE VERDAD, y lo que se contradice (tanda de la
   tarjeta, 2-dic; prevención de APRENDIZAJES.md, pasada del domingo 29-nov).

   Por qué existe: `frases.mjs` sin motor dice cada jugada como "buena sin
   pérdida" y "error de un peón", así que nunca ve lo que depende de la
   evaluación —la categoría, el rumbo, "Había", la respuesta del rival—, y
   ahí estaban las tarjetas que se contradicen: "Genial" con "La posición
   pasa de ganando a parejo", graves donde lo que las define no entra en las
   dos frases. Las encontró el revisor de ajedrez a mano sobre 848 tarjetas;
   esto las busca en cada corrida.

   Las evaluaciones son las del MISMO motor que la app y la nube
   (`nube/analizar.mjs`: Stockfish 18 lite, profundidad 16, MultiPV 2, memoria
   limpia por posición), así que dan lo mismo en cualquier compu. Se guardan
   en `frases-motor.json` (commiteado) y solo se analiza lo que falta: la
   corrida de siempre no espera al motor.

   Las tarjetas se arman como `pintarRevision` (src/revision.js): la mejor y
   la respuesta del rival en notación, `observarJugada`, el error del rival en
   la fila anterior, dos ranuras (el largo "media", que es el de fábrica) y la
   jugada como del usuario. Sin libro: toda jugada se juzga, también las de
   apertura (más casos, ninguno falso: el libro solo calla frases). */
import fs from "node:fs";
import os from "node:os";
import { Chess } from "../chess.js";
import { MotorNode, prepararMotor, PROF, MPV, MOTOR_VER } from "../nube/analizar.mjs";

const RUTA = new URL("./frases-motor.json", import.meta.url);
const CABEZA = `${MOTOR_VER}|d${PROF}|mpv${MPV}`;

/* LOS CASOS DE LA HOJA DE RUTA: cada posición que un revisor citó con una
   tarjeta mal, con la jugada que la mostraba. Quedan para siempre: lo que se
   arregló una vez no vuelve sin que se note. `previa` es la jugada anterior
   cuando importa y no se tiene la posición de antes (la recaptura). */
export const CASOS = [
  { de: "pérdida que nombra una pieza que no conviene comer (8.Nb5)",
    fen: "rn1qkbnr/p2pp1pp/1pp5/5P2/3P4/2N5/PPP2P1P/R1BQK1NB w Qkq - 0 8", sans: ["Nb5"] },
  { de: "pérdida que nombra una pieza que no conviene comer (26...Qh3)",
    fen: "5rk1/5p2/p3p1pP/7P/2p1Q3/2q5/r1P2P2/3R1RK1 b - - 0 26", sans: ["Qh3"] },
  { de: "pérdida que nombra una pieza que no conviene comer (26...Rab8)",
    fen: "r4rk1/pR3ppp/4p3/1N1p1nPP/5P2/7B/P7/5RK1 b - - 4 26", sans: ["Rab8"] },
  { de: "pérdida que nombra una pieza que no conviene comer (28.hxg6)",
    fen: "5rk1/8/p3pppP/7P/2pQ4/7q/r1P2P2/3R1RK1 w - - 0 28", sans: ["hxg6"] },
  { de: "pérdida que nombra un peón cuando corona c7 (39...Rxg2)",
    fen: "Q7/p5pk/2P3p1/7p/8/2K5/r5PP/8 b - - 8 39", sans: ["Rxg2"] },
  { de: "Genial que pasa de ganando a parejo (24.Rf1)",
    fen: "1r4k1/2p2pp1/1np1b3/4P3/p1Pr1P2/B2PR1NP/P7/R5K1 w - - 0 24", sans: ["Rf1"] },
  { de: "Genial que pasa de ganando a parejo (11.Qc4)",
    fen: "r1bqkr2/ppp2p1p/2n1p1p1/1B1n4/1b1QN3/5N2/PP3PPP/R1B2K1R w q - 0 11", sans: ["Qc4"] },
  { de: "Genial que pasa de ganando a parejo (11.Bc4)",
    fen: "r1bqkr2/ppp2p1p/2n1p1p1/1B1n4/1b1QN3/5N2/PP3PPP/R1B2K1R w q - 0 11", sans: ["Bc4"] },
  { de: "grave que no nombra Qxc7 (4...Rah6)",
    fen: "1nbqkbnr/1pQpppp1/r7/7p/8/4P3/PPPP1PPP/RNB1KBNR b KQk - 0 4", sans: ["Rah6"] },
  { de: "grave donde Defiende le gana a Había (23.Nc6)",
    fen: "2rr2k1/p3bpp1/5n1p/Nb2p3/PP1P1B2/3b1N1P/2B2PP1/R5K1 w - - 0 23", sans: ["Nc6"] },
  { de: "el motor da jaque y después cae la torre (40...Bxf3)",
    fen: "3r1n2/4r1pk/7b/1p1b3Q/p2p4/5RP1/2P5/K3R3 b - - 0 40", sans: ["Bxf3"] },
  { de: "Había cxd5 cuando se comió un caballo (21...Bxe2)",
    fen: "rn2r1k1/p4qbp/bppn2p1/3Ppp2/1P1P4/2P4P/P1BNNPP1/1RBQR1K1 b - - 0 21", sans: ["Bxe2"] },
  { de: "comer igual: Bxd5 gratis con Rxd4 también gratis",
    fen: "2r2rk1/p4ppp/8/3b4/3n4/1B6/P4PPP/3R1RK1 w - - 0 1", sans: ["Bxd5"] },
  { de: "comer igual: Bxd5 que se recupera, con Rxd4 gratis",
    fen: "2r2rk1/p4ppp/4p3/3b4/3n4/1B6/P4PPP/3R1RK1 w - - 0 1", sans: ["Bxd5"] },
  { de: "cambio de damas que ataca la torre (8.Qxf6)",
    fen: "r1b1k1nr/pppp1pQp/2n2q2/8/2B1P3/8/PPP2PPP/RNB1K2R w KQkq - 1 8", sans: ["Qxf6"] },
  { de: "recaptura de dama en otra casilla (22.Nxa5 Bxd3)",
    fen: "2rr2k1/p3bpp1/5n1p/Nb2p3/PP1P1B2/3Q1N1P/2B2PP1/R5K1 b - - 0 22", sans: ["Bxd3"],
    previa: { captured: "q", to: "a5", color: "w" } },
  { de: "clavada antes que salvar el peón (Bb5)",
    fen: "r3k3/1p6/2n5/8/P7/8/8/4KB2 w - - 0 1", sans: ["Bb5"] },
  { de: "la clavada vieja que se cobra (Bxf6+)",
    fen: "7k/8/4qr2/8/3Bn3/8/8/4Q1K1 w - - 0 1", sans: ["Bxf6+"] },
  { de: "atacar una pieza sin defensa (10.Bg5)",
    fen: "r1b1k2r/ppp2p1p/2np1n2/8/2B1P3/2N5/PPP2PPP/R1B1K2R w KQkq - 0 10", sans: ["Bg5"] },
  { de: "El rival tiene Kg8, su única legal (15.Qh5+)",
    fen: "r1bq1r2/ppp1nppk/3p4/3P4/2B4R/8/PP3PPP/R2Q2K1 w - - 0 15", sans: ["Qh5+"] },
  { de: "ganaba 2 peones cuando es la calidad (Bxa6 no jugada)",
    fen: "1nbqkbnr/1ppppppp/r7/p6Q/8/4P3/PPPP1PPP/RNB1KBNR w KQk - 2 3", sans: ["Nc3"] },
  { de: "Destapa la dama con motivo menor (Bxa7)",
    fen: "r3r1k1/p4ppp/8/8/8/4B3/4Q1PP/6K1 w - - 0 1", sans: ["Bxa7"] },
  { de: "ataque doble y «Atrapa» sobre la misma torre, sin el jaque descubierto (14.g7+)",
    fen: "1nrqkbnr/4p2p/pppp2P1/7Q/3P1B2/2N5/PPP2P1P/R3K1NB w Qk - 0 14", sans: ["g7+"] },
];

/* una partida de prueba o un caso, como jugadas y posiciones */
export function partidasDe(A, pgns) {
  const out = pgns.map(([nombre, pgn]) => ({ de: nombre, ...A.prepararPartida(pgn) }));
  for (const c of CASOS) {
    const r = new Chess(c.fen), fens = [c.fen], jugadas = [];
    for (const s of c.sans) { jugadas.push(r.move(s)); fens.push(r.fen()); }
    out.push({ de: c.de, fens, jugadas, previa: c.previa || null, caso: true });
  }
  return out;
}

/* lo que falta en la caché se analiza con todos los núcleos */
export async function evaluar(partidas, avisar = () => {}) {
  let cache = {};
  try {
    const leido = JSON.parse(fs.readFileSync(RUTA, "utf8"));
    if (leido.motor === CABEZA) cache = leido.evs;
  } catch (e) { /* primera vez */ }
  const faltan = [...new Set(partidas.flatMap(p => p.fens))].filter(f => !cache[f]);
  if (faltan.length) {
    avisar(`analizando ${faltan.length} posiciones con el motor (queda guardado)…`);
    const exe = prepararMotor();
    const ms = Array.from({ length: Math.max(1, os.cpus().length) }, (_, i) => new MotorNode(exe, i + 1));
    await Promise.all(ms.map(m => m.arrancar()));
    let sig = 0;
    await Promise.all(ms.map(async m => {
      while (sig < faltan.length) { const f = faltan[sig++]; cache[f] = await m.analizar(f); }
    }));
    ms.forEach(m => m.terminar());
    const orden = Object.fromEntries(Object.keys(cache).sort().map(k => [k, cache[k]]));
    fs.writeFileSync(RUTA, JSON.stringify({ motor: CABEZA, evs: orden }, null, 0) + "\n");
  }
  return cache;
}

const sanDe = (fen, uci) => {
  if (!uci) return null;
  try {
    const m = new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    return m ? m.san : null;
  } catch (e) { return null; }
};

/* las tarjetas de una partida con un bloque de análisis dado (el de ahora o
   el de otra versión: `derivarFilas` también puede haber cambiado) */
export function tarjetas(M, p, cache, ranuras = 2) {
  const evs = p.fens.map(f => cache[f]);
  const libro = { pos: new Set(), nombres: {} };
  const { filas } = M.derivarFilas(p.jugadas, p.fens, evs, libro, 0, "critico", null,
                                   M.MATE_A_LA_VISTA, p.previa);
  return filas.map((f, i) => {
    const antes = p.fens[i];
    const rivalErro = (i > 0 && ["error", "grave", "omision"].includes(filas[i - 1].cat)) ||
                      (i === 0 && !!p.previa && p.previa.malo);
    let partes;
    try {
      partes = M.partesDeLaExplicacion(f, f.mejor === f.uci ? null : sanDe(antes, f.mejor), true,
                                       f.remate ? null : sanDe(f.fen, f.mejorRival),
                                       M.observarJugada(f, antes),
                                       { ranuras, salioDelLibro: false, rivalErro });
    } catch (e) { partes = [{ txt: "ERROR: " + e.message }]; }
    return { f, antes, partes, txt: partes.map(x => x.txt).join(" ") };
  });
}

/* LO QUE SE CONTRADICE. Cada regla es contra una CLASE de tarjeta, no contra
   el caso que la destapó (APRENDIZAJES.md, arriba de las causas):
   - una categoría buena con un rumbo que baja de banda: la frase fija elogia
     y la de abajo dice que la posición empeoró;
   - una mala con oportunidad donde "Había…" no entra: lo que define la
     Omisión, o lo que el Error dejó pasar, queda afuera;
   - una mala con una frase de pérdida armada (`mecanismo`) que no entra;
   - una mala donde lo único que se dice es un elogio de la jugada. */
const BANDAS = ["perdiendo", "parejo", "ganando"];
const BUENAS = ["brillante", "genial", "mejor", "excelente"];
const MALAS = ["error", "grave", "omision"];
/* las que se ordenan como malas: lo que se pierde y lo que había antes que
   los logros (la imprecisión desde el arreglo del 7-dic, "La imprecisión
   deja «Había» detrás de los logros"; causa B: la regla miraba solo las malas) */
const ORDEN_MALA = [...MALAS, "imprecision"];
const ELOGIO = /^(En cambio, )?(Ataca|Clava|Es un ataque doble|Es la captura|Era la única|Salva|Defiende|Tapa|Atrapa|Toma la columna|Descubre|Corona|Enroca|La torre entra|El caballo de [a-h][1-8] se planta|Te quedás|Se queda con la pareja)/i;
export function contradicciones(t) {
  const { f, partes, txt } = t, out = [];
  const rumbo = /La posición pasa de (\w+) a (\w+)\./.exec(txt);
  if (BUENAS.includes(f.cat) && rumbo && BANDAS.indexOf(rumbo[2]) < BANDAS.indexOf(rumbo[1]))
    out.push(`${f.cat} con el rumbo para abajo`);
  /* LA MEJOR, DICHA UNA VEZ Y SIN ATRIBUIRLE LO QUE LA JUGADA TAMBIÉN HIZO
     (7-dic, revisor de ajedrez del 6-dic; causa F): "La mejor era X, que se
     llevaba…" con la jugada que también comió eso, y "La mejor era X"
     después de otra frase que ya nombró X. En cualquier categoría */
  const mej = /La mejor era ([^\s,.]+)(, que (se llevaba|gana))?/.exec(txt);
  if (mej && mej[2] && (f.tomoConOtra || f.comioIgual))
    out.push(`${f.cat}: "La mejor era ${mej[1]}, que…" y la jugada también comió`);
  /* la jugada entera (c3 no es Bxc3+), y sin la respuesta del rival, que
     es otra jugada aunque se escriba igual */
  const sinRival = txt.replace(/El rival tiene [^.]*\./g, "");
  const veces = mej ? sinRival.split(/[\s:]/).filter(w => w.replace(/[.,]$/, "") === mej[1]).length : 0;
  if (mej && veces > 1 && !txt.includes("Había " + mej[1]))
    out.push(`${f.cat}: nombra ${mej[1]} dos veces`);
  if (ORDEN_MALA.includes(f.cat) && f.oportunidad && !/Había/.test(txt))
    out.push(`${f.cat} con oportunidad sin "Había"`);
  /* LO QUE EXPLICA LA CATEGORÍA NO SE PUEDE CAER (v1.30): la tarjeta saca
     frases de atrás para adelante hasta que entren en lo reservado, salvo
     las `fija`. Toda frase que explica la categoría tiene que venir
     marcada, en cualquier categoría que se sume */
  const td = partes.todas || {};
  const define = [...([...MALAS, "imprecision"].includes(f.cat) ? [td.mecanismo, td.habia] : []),
                  ...(["brillante", "genial"].includes(f.cat) ? [td.merito] : [])].filter(Boolean);
  if (define.some(d => !d.fija)) out.push(`${f.cat} con lo que la explica sin marcar fija`);
  const mec = partes.todas && partes.todas.mecanismo;
  if (ORDEN_MALA.includes(f.cat) && mec && !partes.some(p => p.txt.toLowerCase().endsWith(mec.txt.toLowerCase())))
    out.push(`${f.cat} sin su pérdida ("${mec.txt}")`);
  if (MALAS.includes(f.cat) && partes.length && partes.every(p => ELOGIO.test(p.txt)))
    out.push(`${f.cat} que solo elogia`);
  /* una buena que dice lo que se pierde (el Brillante lo dice a propósito:
     "queda comible, y aun así es la mejor") */
  const PERDIDA = /queda comible|sigue comible|en el cambio|a tiro de|queda sin defender|Deja mate|La captura iba/;
  if (["genial", "mejor", "excelente"].includes(f.cat) && partes.some(p => PERDIDA.test(p.txt) && !/^(Salva|Saca|Tapa|Defiende)/.test(p.txt)))
    out.push(`${f.cat} con una frase de pérdida`);
  /* lo mismo dos veces: la misma marca sobre la misma casilla */
  const vistas = partes.map(p => `${(p.marca || "").toLowerCase()}|${[].concat(p.sq || p.uci || "").join()}`);
  if (new Set(vistas).size < vistas.length) out.push("dice lo mismo dos veces");
  /* una enumeración que repite lo mismo ("un peón y un peón", "tu alfil y tu
     alfil"): toda frase armada con join (revisor de UX, v1.21) */
  if (/\b(\p{L}+ \p{L}+)(,| y) \1\b/u.test(txt)) out.push("enumera lo mismo dos veces");
  /* lo que logra una pieza que la respuesta del rival se come sin perder
     (revisor de ajedrez, v1.21): toda frase con `de` es un logro de esa
     pieza; si el motor la come y no le cuesta, el logro no existe */
  const tab = new Chess(f.fen).board(), cas = sq => tab[8 - +sq[1]]["abcdefgh".indexOf(sq[0])];
  const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  if (f.mejorRival) {
    const come = cas(f.mejorRival.slice(0, 2)), aca = f.mejorRival.slice(2, 4), comida = cas(aca);
    if (come && comida && comida.color === f.turno &&
        partes.some(p => p.de === aca && VAL[come.type] <= VAL[comida.type]))
      out.push("un logro de la pieza que el rival se come");
  }
  /* un ataque que ya estaba (Juan, 3-dic; causa B: "lo que ya estaba no lo
     causó esta jugada" se aplicaba a las colgadas y no a lo atacado): toda
     frase que diga que la jugada ataca algo, si eso ya se ganaba antes de
     jugarla. Medido aparte, con chess.js: una captura legal en esa casilla
     que come algo más caro o algo que el rival no puede retomar. */
  const yaSeGanaba = sq => new Chess(t.antes).moves({ verbose: true }).some(m => {
    if (m.to !== sq || !m.captured) return false;
    if (VAL[m.captured] > VAL[m.piece]) return true;
    const r = new Chess(t.antes); r.move(m);
    return !r.moves({ verbose: true }).some(x => x.to === sq);
  });
  for (const p of partes) {
    if (!/\bataca\b|ataque doble/i.test(p.txt)) continue;
    const blancos = p.marca === "de paso" ? [[].concat(p.sq).at(-1)] : [].concat(p.sq || []);
    if (blancos.some(yaSeGanaba)) out.push("un ataque a lo que ya se ganaba");
  }
  /* el espejo del rumbo: una mala con la banda para arriba */
  if (MALAS.includes(f.cat) && rumbo && BANDAS.indexOf(rumbo[2]) > BANDAS.indexOf(rumbo[1]))
    out.push(`${f.cat} con el rumbo para arriba`);
  /* "ganaba N peones en el cambio" cuando es un cambio de dos piezas que se
     pueden nombrar (la calidad, la dama por una torre…) */
  const cap = f.oportunidad && f.oportunidad.tipo === "material" ? f.oportunidad : null;
  if (cap && /ganaba \d+ peones? en el cambio/.test(txt)) {
    const que = /^[NBRQK]/.test(cap.san) ? cap.san[0].toLowerCase() : "p";
    if (cap.gana === VAL[cap.comida] - VAL[que]) out.push("un cambio que se podía nombrar, en peones");
  }
  return out;
}
