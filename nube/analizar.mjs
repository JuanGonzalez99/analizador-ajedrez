/* EL ANÁLISIS EN LA NUBE (v1.18, Juan, 1-dic: "¿no se puede hacer que se
   mida en un server rápido?", gratis y sin dejar nada legible).

   Lo corre GitHub Actions (`.github/workflows/nube.yml`): baja las partidas
   del usuario de chess.com, analiza cada posición con EL MISMO MOTOR que la
   app (`stockfish-18-lite-single.wasm`, el mismo archivo, corriendo en
   Node), con los mismos comandos (memoria limpia, MultiPV 2, Hash 16,
   profundidad 16), y arma las mismas entradas que guarda la caché del celu
   (`cache.guardar`, src/motor.js). Las cifras salen idénticas a las del
   celu: lo comprueba `nube/comparar.mjs` contra la huella del Chrome.

   Lo que sale va CIFRADO a la rama `datos` (ver `claveNube` y compañía al
   final de src/analisis-evaluacion.js, que se usan desde acá tal cual).
   Nada de lo que imprime dice el usuario ni las partidas: los registros de
   Actions son públicos en un repo público.

   Uso: USUARIO=… FRASE=… node nube/analizar.mjs [--meses 2026/11,2026/10]
        [--previo dir] [--salida dir] [--motores n] [--juegos archivo.json]
   `--juegos` lee las partidas de un archivo (el JSON de un mes de chess.com)
   en vez de pedirlas: es para probarlo sin red.
   Sin --meses, el mes en curso y el anterior. Con --previo, lee el archivo
   que ya había y no vuelve a analizar lo que ya está. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import A from "../pruebas/extraer.mjs";

const RAIZ = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
/* lo mismo que la app por defecto: `opcionesDePantalla` con memoria limpia y
   MultiPV 2 da la variante "limpio" (`variante`, src/mes.js), y la clave es
   la de `cache.clave` (src/motor.js) */
export const PROF = 16, MPV = 2, HASH = 16, MOTOR_VER = "sf18lite", VARIANTE = "limpio";
export const claveDe = id => `${id}|d${PROF}|${VARIANTE}|${MOTOR_VER}`;

/* el motor de la app es CommonJS y el repo es módulo ES: se copia como .cjs
   junto a su wasm, en una carpeta temporal, y corre como programa UCI */
export function prepararMotor() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sf-"));
  fs.copyFileSync(path.join(RAIZ, "stockfish-18-lite-single.js"), path.join(dir, "stockfish-18-lite-single.cjs"));
  fs.copyFileSync(path.join(RAIZ, "stockfish-18-lite-single.wasm"), path.join(dir, "stockfish-18-lite-single.wasm"));
  return path.join(dir, "stockfish-18-lite-single.cjs");
}

/* LA MISMA CONVERSACIÓN QUE `Motor` (src/motor.js): "uci" hasta "uciok",
   el Hash, el MultiPV, y por posición "ucinewgame", "position fen" y
   "go depth". La lectura de las líneas es la de `Motor.analizar`, copiada
   tal cual; si alguna vez cambia allá, `comparar.mjs` lo nota. */
export class MotorNode {
  constructor(exe, i) {
    this.i = i;
    this.p = spawn(process.execPath, [exe], { stdio: ["pipe", "pipe", "ignore"] });
    this.oyentes = [];
    readline.createInterface({ input: this.p.stdout }).on("line", s => this.oyentes.slice().forEach(f => f(s)));
  }
  enviar(s) { this.p.stdin.write(s + "\n"); }
  async arrancar() {
    await new Promise((ok, no) => {
      const t = setTimeout(() => no(new Error("el motor " + this.i + " no arrancó")), 60000);
      const fn = s => { if (s.startsWith("uciok")) { this.oyentes.splice(this.oyentes.indexOf(fn), 1); clearTimeout(t); ok(); } };
      this.oyentes.push(fn);
      this.enviar("uci");
    });
    this.enviar("setoption name Hash value " + HASH);
    this.enviar("setoption name MultiPV value " + MPV);
  }
  analizar(fen) {
    return new Promise((ok, no) => {
      const linea = {};
      const fn = s => {
        if (s.startsWith("info") && s.includes(" score ")) {
          const pv = /multipv (\d+)/.exec(s);
          const sc = /score (cp|mate) (-?\d+)/.exec(s);
          const mv = / pv ([a-h][1-8][a-h][1-8][qrbn]?)/.exec(s);
          if (sc) {
            const k = pv ? +pv[1] : 1;
            linea[k] = {
              cp: sc[1] === "cp" ? +sc[2] : null,
              mate: sc[1] === "mate" ? +sc[2] : null,
              mov: mv ? mv[1] : (linea[k] && linea[k].mov) || null
            };
          }
        } else if (s.startsWith("bestmove")) {
          this.oyentes.splice(this.oyentes.indexOf(fn), 1); clearTimeout(t);
          const uno = linea[1] || { cp: 0, mate: null, mov: null };
          const bm = s.split(" ")[1];
          ok({ cp: uno.cp, mate: uno.mate,
               mejor: (bm && bm !== "(none)" ? bm : null) || uno.mov,
               segunda: linea[2] || null, tercera: linea[3] || null });
        }
      };
      const t = setTimeout(() => no(new Error("el motor " + this.i + " no respondió")), 120000);
      this.oyentes.push(fn);
      this.enviar("ucinewgame");
      this.enviar("position fen " + fen);
      this.enviar("go depth " + PROF);
    });
  }
  terminar() { try { this.enviar("quit"); } catch (e) { /* ya cerró */ } }
}

/* Las partidas de chess.com (el JSON del mes, como lo usa la app) a
   entradas de la caché. Una posición que se repite entre partidas se
   analiza una sola vez: con la memoria limpia da lo mismo (§4.1), que es lo
   que ya usa "retomar" en la app. */
export async function analizarPartidas(juegos, { motores = os.cpus().length, avisar = () => {} } = {}) {
  const exe = prepararMotor();
  const ms = Array.from({ length: Math.max(1, motores) }, (_, i) => new MotorNode(exe, i + 1));
  await Promise.all(ms.map(m => m.arrancar()));
  const preparadas = juegos.map(g => ({ g, fens: A.prepararPartida(g.pgn, g.rules).fens }));
  const unicas = [...new Set(preparadas.flatMap(p => p.fens))];
  const evDe = new Map();
  let sig = 0, hechas = 0;
  const t0 = Date.now();
  await Promise.all(ms.map(async m => {
    while (sig < unicas.length) {
      const fen = unicas[sig++];
      evDe.set(fen, await m.analizar(fen));
      if (++hechas % 200 === 0) avisar(`${hechas} de ${unicas.length} posiciones`);
    }
  }));
  ms.forEach(m => m.terminar());
  const entradas = {};
  for (const { g, fens } of preparadas) {
    const evs = fens.map(f => evDe.get(f));
    entradas[claveDe(A.idPartida(g))] = { evs, n: evs.length, profBase: PROF, revs: [] };
  }
  const total = preparadas.reduce((s, p) => s + p.fens.length, 0);
  return { entradas, posiciones: total, unicas: unicas.length, ms: Date.now() - t0, motores: ms.length };
}

/* lo cifrado es: 12 bytes al azar (el vector) y después el JSON comprimido
   y cifrado; lo abre `descifrarNube`, en la app */
export async function cifrarNube(datos, clave) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const comprimido = await A.porElCano(new TextEncoder().encode(JSON.stringify(datos)), new CompressionStream("gzip"));
  const cifrado = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, clave, comprimido));
  const out = new Uint8Array(12 + cifrado.length);
  out.set(iv); out.set(cifrado, 12);
  return out;
}

/* el mes en curso y el anterior, en UTC, como "AAAA/MM" */
function mesesPorDefecto() {
  const h = new Date();
  const m = (a, b) => `${a}/${String(b).padStart(2, "0")}`;
  const y = h.getUTCFullYear(), mo = h.getUTCMonth() + 1;
  return [m(y, mo), mo === 1 ? m(y - 1, 12) : m(y, mo - 1)];
}

async function partidasDelMes(usuario, mes) {
  const r = await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(usuario.toLowerCase())}/games/${mes}`,
                        { headers: { "User-Agent": "analizador-ajedrez (GitHub Actions)" } });
  if (r.status === 404) return [];
  if (!r.ok) throw new Error(`chess.com contestó ${r.status} para el mes ${mes}`);
  return (await r.json()).games || [];
}

async function principal() {
  const arg = n => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : null; };
  const usuario = process.env.USUARIO, frase = process.env.FRASE;
  const local = arg("juegos");
  /* sin los secretos termina bien: si no, cada corrida de cada hora sería
     una falla y un mail a Juan hasta que los cargue */
  if ((!usuario && !local) || !frase) { console.log("faltan los secretos CHESS_USUARIO y FRASE_NUBE: no hay nada que hacer"); return; }
  const meses = (arg("meses") || process.env.MESES || "").split(",").map(s => s.trim()).filter(Boolean);
  const lista = meses.length ? meses : mesesPorDefecto();
  const salida = arg("salida") || "salida", previo = arg("previo");
  const clave = await A.claveNube(frase), nombre = await A.nombreNube(frase);

  let datos = { v: 1, partidas: {} };
  const ruta = previo && path.join(previo, nombre);
  if (ruta && fs.existsSync(ruta)) {
    datos = await A.descifrarNube(new Uint8Array(fs.readFileSync(ruta)), clave);
    console.log(`había ${Object.keys(datos.partidas).length} partidas analizadas`);
  }

  const juegos = [];
  for (const mes of local ? ["local"] : lista) {
    const gs = local ? JSON.parse(fs.readFileSync(local, "utf8")).games : await partidasDelMes(usuario, mes);
    const nuevas = gs.filter(g => g.pgn && !A.varianteRara(g.pgn, g.rules) && !datos.partidas[claveDe(A.idPartida(g))]);
    console.log(`mes ${mes}: ${gs.length} partidas, ${nuevas.length} sin analizar`);
    juegos.push(...nuevas);
  }
  fs.mkdirSync(salida, { recursive: true });
  if (!juegos.length) { console.log("nada nuevo"); return; }

  const r = await analizarPartidas(juegos, { motores: +arg("motores") || undefined, avisar: s => console.log("  " + s) });
  Object.assign(datos.partidas, r.entradas);
  datos.actualizado = new Date().toISOString();
  fs.writeFileSync(path.join(salida, nombre), await cifrarNube(datos, clave));
  fs.writeFileSync(path.join(salida, "cambio"), "");
  console.log(`${juegos.length} partidas nuevas (${r.posiciones} posiciones, ${r.unicas} distintas) en ` +
              `${Math.round(r.ms / 1000)} s con ${r.motores} motores; ${Object.keys(datos.partidas).length} en total`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) principal().catch(e => { console.error(e.message || e); process.exit(1); });
