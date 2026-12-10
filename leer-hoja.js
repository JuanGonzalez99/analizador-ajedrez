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
  let sec = { titulo: "", grupos: [], desde: 0, fin: 0 }, grupo = { titulo: null, items: [], parrafos: [] };
  sec.grupos.push(grupo); secciones.push(sec);
  let item = null, parrafo = null, blanco = false;
  /* `desde` y `fin` (10-dic): los renglones de cada ítem y de cada sección,
     para que el tablero los mueva. `fin` es uno después del último renglón
     con texto: sin los blancos ni el `---` del final */
  md.replace(/\r/g, "").split("\n").forEach((linea, k) => {
    let m;
    if ((m = linea.match(/^(#{1,3}) (.+)$/))) {
      item = parrafo = null;
      if (m[1] === "##") {
        sec = { titulo: m[2].trim(), grupos: [], desde: k, fin: k + 1 }; secciones.push(sec);
        grupo = { titulo: null, items: [], parrafos: [] }; sec.grupos.push(grupo);
      } else if (m[1] === "###") {
        grupo = { titulo: m[2].trim(), items: [], parrafos: [] }; sec.grupos.push(grupo);
      }
      if (m[1] !== "##") sec.fin = k + 1;
      return;
    }
    if (!linea.trim()) { blanco = true; parrafo = null; return; }
    if (/^---+$/.test(linea.trim())) { item = parrafo = null; return; }
    sec.fin = k + 1;
    if ((m = linea.match(/^- (?:\[( |x)\] )?(.*)$/))) {
      item = { marca: m[1] ?? null, lineas: [m[2]], desde: k, fin: k + 1 }; grupo.items.push(item);
      parrafo = null; blanco = false; return;
    }
    if (/^\s/.test(linea) && item) { item.lineas.push(linea.trim()); item.fin = k + 1; blanco = false; return; }
    item = null;
    if (parrafo && !blanco) parrafo.push(linea.trim());
    else { parrafo = [linea.trim()]; grupo.parrafos.push(parrafo); }
    blanco = false;
  });
  for (const s of secciones) for (const g of s.grupos) {
    g.parrafos = g.parrafos.map(p => p.join(" "));
    g.items = g.items.map(it => {
      const texto = it.lineas.join(" ");
      const casilla = it.marca !== null;
      return { casilla, hecho: it.marca === "x", texto, seccion: nombreDe(s.titulo), grupo: g.titulo, desde: it.desde, fin: it.fin,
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
  const iArreglos = secs.findIndex(s => /^Arreglos/.test(s.titulo));
  const enTandas = s => /^Tandas/.test(s.titulo);
  let id = 0;
  const ticket = (i, columna, grupo) => {
    const etiquetas = [];
    const titulo = i.titulo.replace(/~~/g, "").replace(/^\[(PC|celu)\]\s*/i, (m, e) => { etiquetas.push(e === "celu" ? "celu" : "PC"); return ""; });
    return { id: "t" + (++id), titulo, etiquetas, origen: origenDe(i.resto), columna, grupo, nota: i.nota,
             detalle: i.resto, hecho: i.hecho, version: i.hecho ? versionDe(i.resto) : null, epicas: [], n: norm(i.titulo),
             tituloHoja: i.titulo, desde: i.desde, fin: i.fin };
  };
  const tickets = [], etapas = [];
  secs.forEach((s, k) => {
    if (!s.titulo || enTandas(s) || k === 0) return;
    /* Más adelante es toda etapa entre Arreglos y Esperan a Juan que no sea
       la en curso, esté escrita arriba o abajo de ella: hasta el 10-dic
       contaban solo las de abajo, y Posiciones, en pausa y escrita arriba,
       no salía en ningún lado */
    const col = k === iEtapa ? "curso" : k === iArreglos ? "arreglos" : /^Relleno/.test(s.titulo) ? "relleno"
      : k === iJuan ? "juan" : k > iArreglos && (iJuan < 0 || k < iJuan) ? "despues" : null;
    if (!col) return;
    if (col === "despues") etapas.push({ nombre: nombreDe(s.titulo), titulo: s.titulo, desde: s.desde, fin: s.fin,
      intro: s.grupos[0].parrafos, abiertos: s.grupos.reduce((n, g) => n + g.items.filter(i => i.casilla && !i.hecho).length, 0) });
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
    tickets: [...tickets, ...hechos.slice(0, hechas)], epicas, etapas,
    hechosTotal: hechos.length, hechosVistos: Math.min(hechas, hechos.length),
  };
}

/* MOVER EN LA HOJA (10-dic, Juan: "cambiar fácilmente de prioridad las
   cosas desde el tablero"). La prioridad es el orden en que están escritas
   las cosas: el primer ítem abierto de la etapa en curso es lo que sigue, y
   las etapas van en el orden de la hoja. Mover es cortar los renglones de un
   ítem o de una etapa y pegarlos en otro lugar; nada más cambia, salvo el
   `sigue "…"` del renglón de Estado, que `npm test` exige igual al primero
   de la etapa (si no, la próxima sesión arrancaría en rojo).
   `pedido`: { item: n, accion: "principio" | "subir" | "bajar" | "a", destino }
   con destino "curso" | "arreglos" | "relleno" | "etapa:<nombre>", o
   { etapa: nombre, accion: "principio" | "subir" | "bajar" }.
   Devuelve { md, mensaje, n } o tira un Error con qué no se pudo. */
export const MOVIBLES = ["curso", "arreglos", "relleno", "despues"];
export const DONDE = { curso: "la etapa en curso", arreglos: "Arreglos", relleno: "Relleno", despues: "Más adelante" };

/* la lista en la que un ticket tiene su puesto: la de su columna y su grupo,
   tal como la muestra el tablero */
export const listaDe = (tb, t) => tb.tickets.filter(o => !o.hecho && o.columna === t.columna && o.grupo === t.grupo);

export function moverEnHoja(md, pedido) {
  const cr = md.includes("\r\n"), L = md.replace(/\r/g, "").split("\n");
  const tb = tableroDeLaHoja(md);
  let nuevas, mensaje, n;
  if (pedido.etapa != null) {
    const et = tb.etapas, k = et.findIndex(e => e.nombre === pedido.etapa);
    if (k < 0) throw new Error(`la etapa "${pedido.etapa}" ya no está en Más adelante`);
    const a = pedido.accion === "principio" ? 0 : pedido.accion === "subir" ? k - 1 : pedido.accion === "bajar" ? k + 1 : -1;
    if (a < 0 || a >= et.length || a === k) throw new Error(pedido.accion === "bajar" ? "ya es la última" : "ya es la primera");
    /* las etapas de Más adelante van seguidas; se rearma ese tramo entero,
       una etapa detrás de otra con un renglón en blanco */
    for (let j = 1; j < et.length; j++) if (L.slice(et[j - 1].fin, et[j].desde).some(l => l.trim()))
      throw new Error("las etapas de Más adelante no están seguidas en la hoja");
    const bloques = et.map(e => L.slice(e.desde, e.fin));
    const [b] = bloques.splice(k, 1); bloques.splice(a, 0, b);
    nuevas = [...L.slice(0, et[0].desde), ...bloques.flatMap((x, j) => j ? ["", ...x] : x), ...L.slice(et.at(-1).fin)];
    mensaje = `la etapa «${pedido.etapa}» ${a === 0 ? "pasa a ser la primera de Más adelante" : a < k ? "sube un lugar" : "baja un lugar"}`;
    n = pedido.etapa;
  } else {
    const t = tb.tickets.find(o => !o.hecho && o.n === pedido.item);
    if (!t) throw new Error("ese ítem ya no está abierto en la hoja");
    if (!MOVIBLES.includes(t.columna)) throw new Error("lo que espera a Juan no se mueve desde acá");
    const lista = listaDe(tb, t), k = lista.indexOf(t);
    let donde, dicho;
    if (pedido.accion === "a") {
      const d = pedido.destino || "";
      const sec = d === "curso" ? tb.etapa : d === "arreglos" ? "Arreglos" : d === "relleno" ? null : d.replace(/^etapa:/, "");
      const destino = d === "relleno" ? tb.tickets.filter(o => !o.hecho && o.columna === "relleno").slice(0, 1)
        : tb.tickets.filter(o => !o.hecho && (d === "curso" ? o.columna === "curso" : d === "arreglos" ? o.columna === "arreglos"
          : o.columna === "despues" && o.grupo === sec));
      if (destino.includes(t) || (d.startsWith("etapa:") && !tb.etapas.some(e => e.nombre === sec))) throw new Error("ya está ahí");
      /* a Arreglos y a Relleno, al principio (se movió por algo); a una
         etapa, al final (lo que ya estaba sigue primero) */
      const alPrincipio = d === "arreglos" || d === "relleno";
      if (destino.length) donde = alPrincipio ? destino[0].desde : destino.at(-1).fin;
      else {
        const s = leerHoja(md).find(x => x.titulo && nombreDe(x.titulo) === sec);
        if (!s) throw new Error("no encontré adónde moverlo");
        donde = s.fin;
      }
      dicho = d === "curso" ? "al final de la etapa en curso" : d === "arreglos" ? "al principio de Arreglos"
        : d === "relleno" ? `al principio de Relleno${destino[0]?.grupo ? ` («${destino[0].grupo}»)` : ""}` : `al final de «${sec}»`;
      /* sacarlo: con el blanco que lo separaba del de al lado, si era solo
         blanco (si en el medio hay un tachado o un párrafo, queda) */
      const blanco = (x, y) => L.slice(x, y).every(l => !l.trim());
      const sig = lista[k + 1], ant = lista[k - 1];
      const corte = sig && blanco(t.fin, sig.desde) ? [t.desde, sig.desde]
        : !sig && ant && blanco(ant.fin, t.desde) ? [ant.fin, t.fin] : [t.desde, t.fin];
      /* pegarlo: con el mismo aire que ya usa la lista de destino */
      const ref = d === "relleno" && destino.length ? listaDe(tb, destino[0]) : destino;
      const aire = ref.length > 1 && blanco(ref[0].fin, ref[1].desde) ? L.slice(ref[0].fin, ref[1].desde) : [];
      const bloque = L.slice(t.desde, t.fin);
      const pegar = !destino.length ? ["", ...bloque] : alPrincipio ? [...bloque, ...aire] : [...aire, ...bloque];
      nuevas = [...L.slice(0, Math.min(corte[0], donde)), ...(donde <= corte[0] ? [...pegar, ...L.slice(donde, corte[0])] : [...L.slice(corte[1], donde), ...pegar]),
                ...L.slice(Math.max(corte[1], donde))];
    } else {
      const a = pedido.accion === "principio" ? 0 : pedido.accion === "subir" ? k - 1 : pedido.accion === "bajar" ? k + 1 : -1;
      if (a < 0 || a >= lista.length || a === k) throw new Error(pedido.accion === "bajar" ? "ya es el último" : "ya es el primero");
      /* dentro de su lista se mueven los ítems y lo que hay entre ellos
         (blancos, tachados, un párrafo) queda donde estaba: subir y bajar
         dejan la hoja idéntica */
      const items = lista.map(o => L.slice(o.desde, o.fin));
      const entre = lista.slice(0, -1).map((o, j) => L.slice(o.fin, lista[j + 1].desde));
      const [b] = items.splice(k, 1); items.splice(a, 0, b);
      nuevas = [...L.slice(0, lista[0].desde), ...items.flatMap((x, j) => j < entre.length ? [...x, ...entre[j]] : x), ...L.slice(lista.at(-1).fin)];
      const en = t.columna === "curso" ? "de la etapa en curso" : `de ${t.grupo ? "«" + t.grupo + "»" : DONDE[t.columna]}`;
      dicho = a === 0 ? `al principio ${en}` : a < k ? `sube un lugar ${en}` : `baja un lugar ${en}`;
    }
    mensaje = `«${t.tituloHoja.replace(/~~/g, "")}» ${dicho}`;
    n = t.n;
  }
  let out = nuevas.join("\n");
  /* el renglón de Estado dice qué sigue: si cambió el primero de la etapa,
     se cambia ahí también. Las comillas del título se vuelven «» para no
     cortar la cita */
  const antes = tb.tickets.find(o => o.sigue), ahora = tableroDeLaHoja(out).tickets.find(o => o.sigue);
  if (ahora && (!antes || antes.n !== ahora.n)) {
    const i = out.indexOf("**Estado (");
    const cita = ahora.tituloHoja.replace(/~~/g, "").replace(/\*\*/g, "").replace(/"([^"]*)"/g, "«$1»").replace(/"/g, "«");
    if (i >= 0) out = out.slice(0, i) + out.slice(i).replace(/sigue "[^"]+"/, () => `sigue "${cita}"`);
  }
  return { md: cr ? out.replace(/\n/g, "\r\n") : out, mensaje, n };
}

/* EL TEXTO DE LA FICHA (10-dic): el primer paréntesis del ítem dice de
   dónde salió y va como campo; lo que sigue, sin el ":" o el "." que en la
   hoja lo separaba del título o del paréntesis (62 de 102 fichas empezaban
   con uno: revisor de UX, 10-dic). Lo usan el tablero y la prueba */
export function textoDeFicha(t) {
  const d = t.detalle || "";
  const m = d.match(/^\(([^)]{0,200})\)[.:]?\s*/);
  return { origen: m ? m[1] : null, texto: (m ? d.slice(m[0].length) : d).replace(/^[.:;,]\s*/, "") };
}
