/* LEER LA HOJA DE RUTA (7-dic-2026). Lo usan dos: `tablero.html`, el tablero
   tipo Jira donde Juan ve solo cómo va la hoja, y `pruebas/estaticos.mjs`, que exige
   que lo que la hoja nombra en otro lugar siga abierto. Los dos leen la hoja
   con esto para que lo que el tablero muestra y lo que la prueba controla no
   se desfasen. Sin dependencias: corre igual en el navegador y en node. */

/* un título o una mención, sin comillas, negritas ni mayúsculas */
export const norm = s => s.replace(/[«»"“”*~`]/g, "").replace(/…\s*$/, "")
  .replace(/\s+/g, " ").trim().toLowerCase();

/* las menciones de un texto: un título de ítem entre comillas rectas. `dicho`
   es que al lado dice que se hizo ("se hizo", "hecha", "(v1.32)") */
export function menciones(texto) {
  const out = [];
  for (const m of texto.matchAll(/(?<![\w*])"([^"]{8,160}?)"(?!\w)/g)) {
    const cola = texto.slice(m.index + m[0].length, m.index + m[0].length + 25);
    out.push({ texto: m[1].replace(/\s+/g, " "), n: norm(m[1]),
               dicho: /^\s*(se hizo|hech[oa]|\(v\d)/.test(cola) });
  }
  return out;
}

/* ¿la mención n nombra el título t? Entero, o su principio si la mención es
   larga ("«La mejor era X…»…"): una frase corta de la tarjeta citada en un
   ítem ("queda comible") no es mención */
export const nombra = (t, n) => n.length >= 8 && (t === n || (n.length >= 20 && t.startsWith(n)));

/* el título de un ítem. Casi todos lo traen en negrita; los que esperan
   llevan delante a qué ("⏸ espera a Juan · **…**"), y unos pocos no tienen
   negrita: ahí, hasta los dos puntos o el paréntesis */
function partirItem(texto) {
  let s = texto.replace(/^~~/, ""), nota = null;
  if (s.startsWith("⏸")) {
    s = s.slice(1).trim();
    const m = s.match(/^((?:espera a Juan|a prueba con Juan|va con [^·:]{1,40}?)(?:\s*\([^)]*\))?)\s*[·:]\s*/);
    if (m) { nota = m[1].replace(/\s*\([^)]*\)$/, ""); s = s.slice(m[0].length); }
    else nota = "espera";
  }
  const b = s.match(/^(?:~~)?\*\*([\s\S]+?)\*\*(?:~~)?/);
  if (b) return { titulo: b[1].trim(), nota, resto: s.slice(b[0].length).trim() };
  const corte = s.search(/:\s|\s\(|\.\s/);
  const titulo = corte > 0 && corte < 100 ? s.slice(0, corte)
    : s.length <= 90 ? s.replace(/\.$/, "") : s.slice(0, 90).replace(/\s\S*$/, "") + "…";
  return { titulo, nota, resto: s.slice(titulo.replace(/…$/, "").length).replace(/^[:.]\s*/, "").trim() };
}

/* La hoja en secciones (## …), cada una en grupos (### …, el primero sin
   título), cada grupo con sus viñetas y sus párrafos sueltos. Una viñeta
   sigue mientras los renglones vengan con sangría, aunque haya uno en
   blanco en el medio. */
export function leerHoja(md) {
  const secciones = [];
  let sec = { titulo: "", grupos: [] }, grupo = { titulo: null, items: [], parrafos: [] };
  sec.grupos.push(grupo); secciones.push(sec);
  let item = null, parrafo = null, blanco = false;
  for (const linea of md.replace(/\r/g, "").split("\n")) {
    let m;
    if ((m = linea.match(/^(#{1,3}) (.+)$/))) {
      item = parrafo = null;
      if (m[1] === "##") {
        sec = { titulo: m[2].trim(), grupos: [] }; secciones.push(sec);
        grupo = { titulo: null, items: [], parrafos: [] }; sec.grupos.push(grupo);
      } else if (m[1] === "###") {
        grupo = { titulo: m[2].trim(), items: [], parrafos: [] }; sec.grupos.push(grupo);
      }
      continue;
    }
    if (!linea.trim()) { blanco = true; parrafo = null; continue; }
    if ((m = linea.match(/^- (?:\[( |x)\] )?(.*)$/))) {
      item = { marca: m[1] ?? null, lineas: [m[2]] }; grupo.items.push(item);
      parrafo = null; blanco = false; continue;
    }
    if (/^\s/.test(linea) && item) { item.lineas.push(linea.trim()); blanco = false; continue; }
    item = null;
    if (/^---+$/.test(linea.trim())) { parrafo = null; continue; }
    if (parrafo && !blanco) parrafo.push(linea.trim());
    else { parrafo = [linea.trim()]; grupo.parrafos.push(parrafo); }
    blanco = false;
  }
  for (const s of secciones) for (const g of s.grupos) {
    g.parrafos = g.parrafos.map(p => p.join(" "));
    g.items = g.items.map(it => {
      const texto = it.lineas.join(" ");
      const casilla = it.marca !== null;
      return { casilla, hecho: it.marca === "x", texto, seccion: nombreDe(s.titulo), grupo: g.titulo,
               ...(casilla ? partirItem(texto) : { titulo: (texto.match(/^\*\*(.+?)\*\*/) || [])[1] || null, nota: null, resto: texto }) };
    });
  }
  return secciones;
}

/* el nombre de una sección sin su cola: "Etapa 4 · Posiciones, y el puente
   con el profe — primer módulo nuevo · etapa en curso" → "Etapa 4 ·
   Posiciones, y el puente con el profe"; "Arreglos" queda igual */
export const nombreDe = t => t.replace(/ — .*$/, "").replace(/ · (etapa en curso|después de|para sesiones).*$/, "")
  .replace(/\s*\([^)]*\)$/, "").trim();

/* De dónde salió un ítem: lo que dice su primer paréntesis ("(revisor de
   ajedrez, v1.30; ya estaba)", "(Juan, 26-nov)"). "revisor" a secas era el
   de UX, que fue el primero */
const ORIGENES = [[/revisor de ajedrez/, "Rev. ajedrez"], [/revisor de c[oó]digo/, "Rev. código"],
  [/revisor de rumbo|\brumbo\b/, "Rev. rumbo"], [/revisor de UX|revisor(?! de),? ?v?\d|\brevisor\)/, "Rev. UX"],
  [/\bJuan\b/, "Juan"], [/\bmono\b/, "Mono"]];
const origenDe = resto => {
  const p = (resto.match(/^\(([^)]{0,200})\)/) || [])[1] || "";
  return ORIGENES.filter(([re]) => re.test(p)).map(([, n]) => n);
};
const versionDe = t => (t.match(/\bv(\d+(?:\.\d+)+)/) || [])[1] || null;
const masNueva = (a, b) => {
  const pa = a.split(".").map(Number), pb = b.split(".").map(Number);
  for (let k = 0; k < Math.max(pa.length, pb.length); k++) if ((pa[k] || 0) !== (pb[k] || 0)) return (pb[k] || 0) - (pa[k] || 0);
  return 0;
};

/* EL TABLERO (7-dic, Juan: "algo tipo jira o trello"): cada ítem con casilla
   es un ticket en una columna según dónde vive; las tandas son épicas (no
   tickets) y marcan a los tickets que nombran. Hecho son las últimas, con su
   versión, de la hoja y de HOJA-DE-RUTA-HECHO.md. */
export function tableroDeLaHoja(md, mdHecho = "", { hechas = 20 } = {}) {
  const secs = leerHoja(md);
  const estado = secs[0].grupos.flatMap(g => g.parrafos).find(p => p.startsWith("**Estado")) || "";
  const iEtapa = secs.findIndex(s => /etapa en curso/.test(s.titulo));
  const iJuan = secs.findIndex(s => /^Esperan a Juan/.test(s.titulo));
  const enTandas = s => /^Tandas/.test(s.titulo);
  let id = 0;
  const ticket = (i, columna, grupo) => {
    const etiquetas = [];
    const titulo = i.titulo.replace(/~~/g, "").replace(/^\[(PC|celu)\]\s*/i, (m, e) => { etiquetas.push(e === "celu" ? "celu" : "PC"); return ""; });
    return { id: "t" + (++id), titulo, etiquetas, origen: origenDe(i.resto), columna, grupo, nota: i.nota,
             detalle: i.resto, hecho: i.hecho, version: i.hecho ? versionDe(i.resto) : null, epicas: [], n: norm(i.titulo) };
  };
  const tickets = [];
  secs.forEach((s, k) => {
    if (!s.titulo || enTandas(s) || k === 0) return;
    const col = k === iEtapa ? "curso" : /^Arreglos/.test(s.titulo) ? "arreglos" : /^Relleno/.test(s.titulo) ? "relleno"
      : k === iJuan ? "juan" : k > iEtapa && (iJuan < 0 || k < iJuan) ? "despues" : null;
    if (!col) return;
    for (const g of s.grupos) for (const i of g.items) if (i.casilla && !i.hecho)
      tickets.push(ticket(i, col, col === "despues" ? nombreDe(s.titulo) : g.titulo ? nombreDe(g.titulo) : null));
  });
  const sigue = tickets.find(t => t.columna === "curso");
  if (sigue) sigue.sigue = true;

  /* las épicas: cada tanda abierta (y Sueltos), con los tickets que nombra;
     una mención de una sección entera de Relleno ("Que se sienta bien") se
     lleva todo lo que le queda */
  const tandasS = secs.find(enTandas);
  const epicas = [];
  for (const i of tandasS ? tandasS.grupos[0].items : []) {
    if (i.hecho || !i.titulo) continue;
    const nombre = i.titulo.replace(/~~/g, "").replace(/\*\*/g, "");
    const suyos = new Set();
    for (const m of menciones(i.texto)) {
      if (m.dicho) continue;
      const t = tickets.find(t => nombra(t.n, m.n));
      if (t) suyos.add(t);
      else tickets.filter(t => t.grupo && norm(t.grupo) === m.n).forEach(t => suyos.add(t));
    }
    if (!suyos.size) continue;
    epicas.push({ nombre, cuantos: suyos.size });
    for (const t of suyos) t.epicas.push(nombre);
  }
  if (sigue && iEtapa >= 0) sigue.epicas.unshift(nombreDe(secs[iEtapa].titulo).split(" · ")[0]);

  /* hecho: lo tachado con versión, de la hoja (sin las tandas) y de lo hecho */
  const vistos = new Set();
  const hechos = [];
  for (const [texto, dondeHoja] of [[md, true], [mdHecho, false]]) for (const s of leerHoja(texto)) {
    if (dondeHoja && enTandas(s)) continue;
    for (const g of s.grupos) for (const i of g.items) {
      if (!i.casilla || !i.hecho) continue;
      const t = ticket(i, "hecho", null);
      if (!t.version || vistos.has(t.n)) continue;
      vistos.add(t.n); hechos.push(t);
    }
  }
  hechos.sort((a, b) => masNueva(a.version, b.version));
  return {
    estado, fecha: (estado.match(/\*\*Estado \(([^)]+)\)/) || [])[1] || null,
    etapa: iEtapa >= 0 ? nombreDe(secs[iEtapa].titulo) : null,
    tickets: [...tickets, ...hechos.slice(0, hechas)], epicas,
    hechosTotal: hechos.length, hechosVistos: Math.min(hechas, hechos.length),
  };
}
