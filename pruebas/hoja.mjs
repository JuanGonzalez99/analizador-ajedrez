/* `npm run hoja`: lo de HOJA-DE-RUTA.md que decide el trabajo de la noche,
   sin el resto (8-dic). La noche leía la hoja entera al arrancar y la
   arrastraba en cada paso: medido con `uso.mjs` la noche del 8-dic, fue el
   21 % de la sesión. Imprime entero el Estado, "Cómo entra lo nuevo", las
   Perillas, Arreglos, la etapa en curso y "La compu, lo que quedó" (el
   párrafo, no la sección "Tandas"); de lo demás, un índice con el renglón
   donde empieza, cuántos ítems abiertos tiene y el primero, para leerlo con
   `sed -n` o grepearlo si hace falta. `npm test` controla que encuentre
   todo eso: si cambia un título de la hoja, avisa ahí y no a la noche. */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ENTERAS = [/^Cómo entra lo nuevo/, /^Perillas/, /^Arreglos/, /· etapa en curso/];
const COMPU = /^\*\*La compu, lo que quedó\*\*/;

// El título de un ítem abierto: lo que va en negrita al empezar, aunque
// siga en el renglón de abajo; si no empieza en negrita, la primera frase.
// Sin salirse del ítem (hasta el renglón vacío o el próximo "- [").
function tituloDe(lineas, i) {
  let t = lineas[i].replace(/^\s*- \[ \]\s*/, "");
  for (let j = i + 1; j < lineas.length && lineas[j].trim() !== "" && !/^\s*- \[/.test(lineas[j]); j++) t += " " + lineas[j].trim();
  const m = t.match(/^\*\*(.+?)\*\*/);
  if (m) return m[1];
  const frase = t.split(/(?<=[.:;])\s/)[0];
  return frase.length > 90 ? frase.slice(0, 87) + "…" : frase;
}

export function hojaDeLaNoche(md) {
  const lineas = md.replace(/\r/g, "").split("\n");
  // Secciones (##) y subsecciones (###), con su renglón (contado desde 1).
  const cortes = [];
  lineas.forEach((l, i) => { const m = l.match(/^(#{2,3}) (.+)/); if (m) cortes.push({ nivel: m[1].length, titulo: m[2], desde: i }); });
  cortes.forEach((c, k) => { c.hasta = k + 1 < cortes.length ? cortes[k + 1].desde : lineas.length; });
  const texto = (a, b) => lineas.slice(a, b).join("\n").trim();

  const partes = [];
  const cabecera = texto(0, cortes.length ? cortes[0].desde : lineas.length);
  partes.push({ nombre: "Estado", texto: cabecera });

  const encontradas = new Set();
  const indice = [];
  for (const c of cortes) {
    if (c.nivel === 2 && ENTERAS.some(r => r.test(c.titulo))) {
      // Entera, con sus subsecciones: hasta la próxima de nivel 2.
      const sig = cortes.find(o => o.desde > c.desde && o.nivel === 2);
      partes.push({ nombre: c.titulo, texto: texto(c.desde, sig ? sig.desde : lineas.length) });
      ENTERAS.forEach((r, k) => { if (r.test(c.titulo)) encontradas.add(k); });
      continue;
    }
    // ¿Está adentro de una entera? Entonces ya salió.
    const madre = [...cortes].reverse().find(o => o.nivel === 2 && o.desde <= c.desde);
    if (c.nivel === 3 && madre && ENTERAS.some(r => r.test(madre.titulo))) continue;
    // Una de nivel 2 con subsecciones cuenta solo su intro; cada ### va aparte.
    const fin = c.nivel === 2 ? (cortes.find(o => o.desde > c.desde)?.desde ?? c.hasta) : c.hasta;
    const abiertos = [];
    for (let i = c.desde; i < fin; i++) if (/^- \[ \]/.test(lineas[i])) abiertos.push(i);
    indice.push({ nivel: c.nivel, titulo: c.titulo, renglon: c.desde + 1, abiertos: abiertos.length,
      primero: abiertos.length ? tituloDe(lineas, abiertos[0]) : null });
  }

  // "La compu, lo que quedó": el párrafo en negrita adentro de Tandas, hasta
  // el próximo renglón vacío seguido de otro párrafo, una raya o un título.
  const iCompu = lineas.findIndex(l => COMPU.test(l));
  if (iCompu >= 0) {
    let j = iCompu + 1;
    while (j < lineas.length && lineas[j].trim() !== "") j++;
    partes.push({ nombre: "La compu, lo que quedó", texto: texto(iCompu, j) });
  }

  const faltan = ENTERAS.filter((_, k) => !encontradas.has(k)).map(String);
  if (iCompu < 0) faltan.push(String(COMPU));
  if (!/\*\*Estado \(/.test(cabecera)) faltan.push("el renglón **Estado (…)** de la cabecera");
  return { partes, indice, faltan };
}

export function imprimir({ partes, indice }) {
  const out = [];
  for (const p of partes) out.push(`\n======== ${p.nombre} ========\n`, p.texto);
  out.push("\n======== El resto, para leer si hace falta (sed -n 'N,Mp' HOJA-DE-RUTA.md o grep) ========\n");
  for (const s of indice) {
    const sangria = s.nivel === 3 ? "  " : "";
    const cuenta = s.abiertos ? ` · ${s.abiertos} abiertos · primero: ${s.primero}` : "";
    out.push(`${sangria}${s.renglon}: ${s.titulo}${cuenta}`);
  }
  return out.join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const md = readFileSync(new URL("../HOJA-DE-RUTA.md", import.meta.url), "utf8");
  const h = hojaDeLaNoche(md);
  console.log(imprimir(h));
  if (h.faltan.length) {
    console.log(`\nOJO: no encontré ${h.faltan.join(", ")}. Leé HOJA-DE-RUTA.md entera esta vez.`);
    process.exitCode = 1;
  }
}
