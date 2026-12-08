/* CUÁNTO GASTÓ UNA SESIÓN, Y EN QUÉ (8-dic-2026).
   Lee el registro que Claude Code deja de cada sesión (un .jsonl por sesión en
   ~/.claude/projects/<carpeta del repo>/, con los tokens de cada paso) y dice
   dónde se fue el gasto. No es para anotar: es para encontrar qué recortar.

   Lo que hay que saber para leerlo: el modelo no recuerda nada entre pasos, así
   que CADA paso relee la charla entera. Releerla sale barato (×0,1) si el paso
   anterior fue hace poco; después de una pausa la caché vence y se vuelve a
   cargar entera (×2, unas veinte veces más). Por eso lo que pesa es el largo de
   la sesión y las recargas, no lo que se escribe.

   Uso: node pruebas/uso.mjs              → la sesión más reciente del repo (la que corre)
        node pruebas/uso.mjs -- <id|ruta> → otra
   Si no encuentra el registro lo dice y sale en 0: es un dato, no una prueba. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const PESO = { lee: 0.1, escribe: 2, entra: 1, sale: 5 }; // relativo a un token de entrada común
const PAUSA = 5 * 60 * 1000; // más que esto sin pasos y una escritura grande = recarga
const tok = (n) => Math.round(n / 3.6); // caracteres → tokens, a ojo
const M = (n) => (n / 1e6).toFixed(1) + " M";
const k = (n) => Math.round(n / 1000) + "k";

function carpeta() {
  const base = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), ".claude"), "projects");
  if (!fs.existsSync(base)) return null;
  const propia = path.join(base, process.cwd().replace(/[^a-zA-Z0-9]/g, "-"));
  if (fs.existsSync(propia)) return propia;
  const otra = fs.readdirSync(base).find((d) => d.endsWith("analizador-ajedrez"));
  return otra ? path.join(base, otra) : null;
}
function elegir(arg) {
  if (arg && fs.existsSync(arg)) return arg;
  const dir = carpeta();
  if (!dir) return null;
  const todos = fs.readdirSync(dir).filter((f) => f.endsWith(".jsonl")).map((f) => path.join(dir, f));
  if (arg) return todos.find((f) => path.basename(f).startsWith(arg)) || null;
  return todos.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0] || null;
}
const leer = (f) => fs.readFileSync(f, "utf8").split("\n").filter(Boolean)
  .map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);

/* qué es cada cosa que entró al contexto, para agrupar */
function clase(uso) {
  if (!uso) return "otros resultados";
  const i = uso.input || {};
  if (uso.name === "Bash" || uso.name === "PowerShell") {
    const c = (i.command || "").replace(/^(cd \S+|S=\S+)\s*(&&|;)\s*/g, "").trim();
    /* sed, cat, head y grep son casi siempre leer un archivo: se agrupa por cuál */
    const lee = /^(sed|cat|head|tail|grep)\b/.test(c) && c.match(/[\w./-]+\.(md|js|mjs|css|html|json|txt)\b/);
    if (lee) return "leer: " + path.basename(lee[0]);
    const m = c.match(/npm (run )?[\w-]+|node pruebas\/[\w-]+|git \w+|sed|grep|cat|python3?|node -e|[\w.-]+/);
    return "comando: " + (m ? m[0] : "?");
  }
  if (uso.name === "Read") return /\.(png|jpe?g)$/i.test(i.file_path || "") ? "mirar imágenes" : "leer: " + path.basename(i.file_path || "");
  if (uso.name === "Agent") return "informes de subagentes";
  return uso.name;
}

function medir(lineas) {
  const pasos = [], usos = new Map(), datos = [], vistos = new Set();
  let compact = 0;
  for (const o of lineas) {
    if (o.type === "system" && o.subtype === "compact_boundary") { compact++; datos.push({ corte: true }); }
    if (o.type === "assistant" && o.message?.usage && !vistos.has(o.message.id)) {
      vistos.add(o.message.id);
      const u = o.message.usage;
      pasos.push({ t: Date.parse(o.timestamp), lee: u.cache_read_input_tokens || 0, escribe: u.cache_creation_input_tokens || 0, entra: u.input_tokens || 0, sale: u.output_tokens || 0 });
      datos.push({ paso: true });
    }
    for (const p of (o.type === "assistant" && o.message?.content) || []) if (p.type === "tool_use") usos.set(p.id, p);
    if (o.type === "user" && Array.isArray(o.message?.content)) for (const p of o.message.content) {
      if (p.type !== "tool_result") continue;
      const partes = typeof p.content === "string" ? [{ type: "text", text: p.content }] : p.content || [];
      const texto = partes.reduce((s, q) => s + (q.text?.length || 0), 0), imgs = partes.filter((q) => q.type === "image").length;
      const cl = imgs ? "mirar imágenes" : clase(usos.get(p.tool_use_id));
      datos.push({ cl, n: tok(texto) + imgs * 1600 });
    }
  }
  /* el peso de cada cosa: sus tokens por cada paso que la sigue releyendo */
  const grupos = {};
  let quedan = 0;
  for (let j = datos.length - 1; j >= 0; j--) {
    const d = datos[j];
    if (d.corte) quedan = 0; else if (d.paso) quedan++;
    else (grupos[d.cl] ??= { n: 0, peso: 0 }, grupos[d.cl].n += d.n, grupos[d.cl].peso += d.n * quedan);
  }
  const total = { lee: 0, escribe: 0, entra: 0, sale: 0 };
  for (const p of pasos) for (const c in total) total[c] += p[c];
  const recargas = pasos.filter((p, j) => j > 0 && p.escribe > 30000 && p.t - pasos[j - 1].t > PAUSA);
  return { pasos, total, compact, grupos, recargas };
}
const equiv = (t) => Object.keys(PESO).reduce((s, c) => s + t[c] * PESO[c], 0);

const arg = process.argv.slice(2).find((a) => a !== "--");
const archivo = elegir(arg);
if (!archivo) { console.log(`uso: no encontré ${arg ? "la sesión " + arg : "el registro de la sesión"} (busqué en ~/.claude/projects). No se midió.`); process.exit(0); }

const r = medir(leer(archivo));
if (!r.pasos.length) { console.log("uso: el registro " + path.basename(archivo) + " no tiene pasos con tokens. No se midió."); process.exit(0); }
const ctx = r.pasos.map((p) => p.lee + p.escribe + p.entra);
const subDir = archivo.replace(/\.jsonl$/, "") + path.sep + "subagents";
const subs = fs.existsSync(subDir) ? fs.readdirSync(subDir).filter((f) => f.endsWith(".jsonl")).map((f) => medir(leer(path.join(subDir, f)))) : [];
const subEq = subs.reduce((s, x) => s + equiv(x.total), 0);
const principal = equiv(r.total), todo = principal + subEq;
const horas = ((r.pasos.at(-1).t - r.pasos[0].t) / 3600000).toFixed(1);

console.log(`uso de ${path.basename(archivo).slice(0, 8)}: ${r.pasos.length} pasos en ${horas} h, ~${M(todo)} equivalentes` +
  ` (la sesión ${M(principal)}, ${subs.length} subagentes ${M(subEq)})`);
console.log(`  contexto: arrancó en ${k(ctx[0])}, terminó en ${k(ctx.at(-1))}, llegó a ${k(Math.max(...ctx))}` +
  (r.compact ? `, ${r.compact} compactación(es)` : ""));
console.log(`  releer la charla: ${M(r.total.lee * PESO.lee)} · cargarla: ${M(r.total.escribe * PESO.escribe)} · escribir: ${M(r.total.sale * PESO.sale)}`);
if (r.recargas.length) console.log(`  recargas después de una pausa de más de 5 min: ${r.recargas.length}, ${M(r.recargas.reduce((s, p) => s + p.escribe, 0) * PESO.escribe)}` +
  ` (la mayor, ${k(Math.max(...r.recargas.map((p) => p.escribe)))} de una)`);
const pesoTotal = Object.values(r.grupos).reduce((s, g) => s + g.peso, 0) || 1;
const top = Object.entries(r.grupos).sort((a, b) => b[1].peso - a[1].peso).slice(0, 5);
console.log("  lo que más se releyó (tokens × pasos que lo cargaron): " +
  top.map(([cl, g]) => `${cl} ${Math.round((g.peso / pesoTotal) * 100)} %`).join(" · "));
