/* Chequeos estáticos sobre index.html. Correr: node pruebas/estaticos.mjs
   Agarran los errores que las pruebas de node no ven, porque viven en el DOM. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const fallas = [];
const chequear = (nombre, malas) => {
  if (malas.length) fallas.push(`${nombre}: ${malas.join(", ")}`);
  else console.log(`  ok  ${nombre}`);
};

/* 0. index.html es exactamente lo que sale de juntar src/ (etapa 2, v1.0.9).
      Las sesiones editan los pedazos de src/; si index.html se editó a mano,
      o se tocó src/ sin juntar, lo que se pushea no es lo que se probó. */
import { juntar, ORDEN } from "../juntar.mjs";
chequear("index.html sale de src/", juntar() === html ? [] : ["no coincide: correr npm run juntar (y si index.html se editó a mano, pasar el cambio a src/)"]);

/* 0bis. El mapa del §3 del traspaso dice la verdad (revisor de código,
      25-nov; causa F): cada nombre entre comillas invertidas de una fila
      `| \`pedazo\` | … |` aparece en ese pedazo (salvo las etiquetas, `<head>`…). El mapa es lo que evita leer
      el código, y una fila mandaba a buscar el arrastre al pedazo equivocado. */
{
  const tras = fs.readFileSync(new URL("../TRASPASO.md", import.meta.url), "utf8");
  const sec = tras.slice(tras.indexOf("## 3. Mapa del archivo"), tras.indexOf("El **menú de ajustes**"));
  const malas = [];
  /* una fila por pedazo: si no encuentra el mapa (otro título) o falta la
     fila de un pedazo nuevo, rojo; sin esto daba verde sin mirar nada */
  const conFila = new Set([...sec.matchAll(/^\| `([\w.-]+)` \|/gm)].map(m => m[1]));
  for (const f of ORDEN) if (!conFila.has(f)) malas.push(`${f} sin fila en el mapa`);
  for (const [, f, desc] of sec.matchAll(/^\| `([\w.-]+)` \| (.*) \|$/gm)) {
    const u = new URL(`../src/${f}`, import.meta.url);
    if (!fs.existsSync(u)) { malas.push(`${f} no existe`); continue; }
    const t = fs.readFileSync(u, "utf8");
    for (const [, n] of desc.matchAll(/`([^`]+)`/g))
      for (const parte of n.split("/")) if (!parte.startsWith("<") && !t.includes(parte.replace(/\(.*$/, ""))) malas.push(`${f}: ${parte}`);
  }
  chequear("el mapa del §3 dice dónde vive cada cosa", malas);
}

/* 1. Todo id referenciado en JS existe en el HTML. */
const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
const usados = new Set([
  ...[...html.matchAll(/\$\("([^"]+)"\)/g)].map(m => m[1]),
  ...[...html.matchAll(/getElementById\("([^"]+)"\)/g)].map(m => m[1]),
]);
chequear("ids referenciados existen", [...usados].filter(i => !ids.has(i)));

/* 2. Toda tabla tiene una leyenda justo antes.
      Antes esto miraba los nombres: <table id="mesX"> tenía que ir con un id
      "capX". Esa convención no describía la realidad —la leyenda de mesFranja
      se llama capMesFranja, y la de mesResumen se llama capMes— y el chequeo
      pasaba de casualidad, porque existían capFranja y capResumen, que eran las
      leyendas de OTRAS tablas. Al borrar la tabla de franjas por partida, en la
      v34, quedó al descubierto.
      Ahora se mira la estructura y no el nombre: antes de cada tabla, cerca,
      tiene que haber un elemento con class="cap". Cubre todas las tablas y no
      solo las del mes. */
/* 2bis. Ningún comentario adentro de un template literal de HTML.

   Pasó de verdad y se vio desde el celular: un `/* ... *\/` puesto adentro de
   los backticks no es un comentario, es TEXTO, y se imprime en la pantalla en
   el medio de la tabla. Rompió cinco tablas a la vez, y ni las pruebas de
   unidad ni la medición de alineación lo agarraron, porque las dos miraban
   filas y celdas y el texto caía fuera de ellas. Lo vio el usuario. */
const enTemplate = [...html.matchAll(/innerHTML = `([\s\S]*?)`;/g)]
  .flatMap(m => [...m[1].matchAll(/\/\*[\s\S]*?\*\//g)]
    .map(c => c[0].replace(/\s+/g, " ").slice(0, 50) + "…"));
chequear("sin comentarios adentro del HTML", enTemplate);

/* Sin ventana de N caracteres: se mira el tramo que va desde la tabla ANTERIOR
   hasta esta. Ahí adentro tiene que haber un class="cap", o sea una leyenda
   propia y no la de la tabla de arriba. La ventana de 200 caracteres se rompía
   sola cuando algo se metía en el medio —pasó al agregar el interruptor de la
   v0.48— sin que hubiera nada mal. */
const tablas = [...html.matchAll(/<table id="([^"]+)"/g)];
/* La traspuesta (`data-traspuesta`, v0.137) es la MISMA tabla dada vuelta
   para la compu, y se muestra en lugar de la otra, nunca junto: comparte su
   leyenda. */
const sinLeyenda = tablas.filter((m, i) => {
  if (/^<table id="[^"]+" data-traspuesta=/.test(html.slice(m.index, m.index + 80))) return false;
  const desde = i ? tablas[i - 1].index : 0;
  return !html.slice(desde, m.index).includes('class="cap"');
}).map(m => m[1]);
chequear("cada tabla tiene su propia leyenda", sinLeyenda);

/* 3. Todo lugar que asigna la partida elegida rehabilita los botones. */
const asigna = [...html.matchAll(/^.*\bPARTIDA\s*=\s*(?!null).*$/gm)].map(m => m[0].trim());
chequear("asignar PARTIDA rehabilita botones",
  asigna.filter(l => !/habilitar|disabled\s*=\s*false/.test(l)
                  && !/habilitar\(/.test(html.slice(html.indexOf(l), html.indexOf(l) + 400))));

/* 4. Toda tabla y leyenda declarada en el HTML se usa desde el JS.
      Agarra los restos de una tabla borrada a medias. */
const citado = i => new RegExp(`"${i}"`, "g");
const huerfanos = [...ids].filter(i =>
  /^(mes|cap)[A-Z]/.test(i) && (html.match(citado(i)) || []).length < 2);
chequear("sin tablas ni leyendas huérfanas", huerfanos);

/* 5. Toda tabla vive dentro de un contenedor que scrollea. Sin eso, una fila
      con etiqueta larga estira la tabla y el celu recorta la última columna:
      el número queda invisible y nada avisa. */
const sueltas = [...html.matchAll(/(.{0,24})<table id="([^"]+)"/g)]
  .filter(m => !m[1].includes('class="tw"')).map(m => m[2]);
chequear("cada tabla scrollea sola", sueltas);

/* 6. El módulo entero parsea. Los extractores solo miran dos pedazos, así que
      un error de sintaxis en el resto —la interfaz, el motor, la caché— no lo
      agarraba nada y aparecía como pantalla en blanco en el celu. */
const mod = (html.match(/<script type="module">([\s\S]*?)<\/script>/) || [])[1];
const tmp = path.join(os.tmpdir(), "analizador-modulo.mjs");
let malSintaxis = [];
if (!mod) malSintaxis = ["no se encontró el <script type=module>"];
else {
  fs.writeFileSync(tmp, mod, "utf8");
  const r = spawnSync(process.execPath, ["--check", tmp], { encoding: "utf8" });
  if (r.status !== 0) malSintaxis = [(r.stderr || "").split(String.fromCharCode(10)).slice(0, 4).join(" ").trim()];
  fs.unlinkSync(tmp);
}
chequear("el módulo parsea", malSintaxis);

/* 6bis. Ninguna función de nivel superior sin quien la llame (25-nov,
      APRENDIZAJES.md, causa G). `entregaMaterial` vivió diez versiones
      reemplazada por `enPeligro`, y `atacadaPor` sin uso desde que llegó
      `atacantesDe`: código muerto que cada sesión paga en tokens y que una
      prueba de "existe" sostenía. Se cuenta el nombre fuera de los
      comentarios (también pasado como valor, como `adelgazar`); con una sola
      aparición —la definición— no la llama nadie. */
const sinComentarios = html.replace(/\/\*[\s\S]*?\*\//g, " ")
  .replace(/<!--[\s\S]*?-->/g, " ").replace(/^\s*\/\/.*$/gm, " ");
chequear("toda función tiene quien la llame",
  [...html.matchAll(/^(?:async\s+)?function\*?\s+([\w$]+)\s*\(/gm)].map(m => m[1])
    .filter(n => (sinComentarios.match(new RegExp(
      "(?<![\\w$.])" + n.replace(/\$/g, "\\$") + "(?![\\w$])", "g")) || []).length < 2));

/* 7. El traspaso dice en qué versión está al día. Si el HTML subió de versión
      y el documento no, alguien cambió algo y no lo anotó (§10). */
const doc = fs.readFileSync(new URL("../TRASPASO.md", import.meta.url), "utf8");
/* Desde la v0.35 la versión se muestra como "v0.35" y no como "v35". Es el
   mismo contador de siempre —no se reinició nada, v35 es v0.35—, solo que
   escrito como un número de versión de verdad. Las dos formas se aceptan
   porque las secciones viejas del traspaso nombran commits reales. */
/* "v35" y "v0.35" son la misma versión —el contador nunca se reinició—, así que
   se normalizan antes de comparar. Desde la v0.56.1 hay un TERCER número para
   los parches, y por eso ya no alcanza con mirar el primero: v0.56 y v0.56.1
   son dos deploys distintos y el traspaso tiene que decir cuál. */
const norm = t => {
  const s = String(t || "").replace(/^v/, "");
  return /^\d+$/.test(s) ? "0." + s : s;
};
const vHtml = norm((html.match(/window\.VERSION = "(v[\d.]+)/) || [])[1]);
const vDoc = norm((doc.match(/al día en la \*\*(v[\d.]+)\*\*/) || [])[1]);
chequear("el traspaso está al día",
  vHtml && vHtml === vDoc ? [] : [`index.html es ${vHtml} y TRASPASO.md dice ${vDoc}`]);

/* 7bis. La precisión de la fila dice qué es (v0.129). Juan no entendió el
   número suelto ("Ganada 89"): el número va con "prec." y el Mes no pone un
   "—" mudo donde no hay precisión. */
{
  const fila = (html.match(/function filaDePartida[\s\S]*?\n\}/) || [""])[0];
  const lista = (html.match(/function pintarLista[\s\S]*?\n\}/) || [""])[0];
  chequear("la precisión de la fila dice qué es", [
    ...(/prec\.\\u00a0/.test(fila) ? [] : ["filaDePartida no antepone \"prec.\" al número"]),
    ...(/"\\u2014" : Math\.round/.test(lista) ? ["pintarLista vuelve a poner un guion mudo"] : []),
  ]);
}

/* 7ter. La fila sin jugada no pone glifos mudos (v0.131): en la inicial va la
   leyenda en vez de tres "—", y sin reloj Pensó dice "sin reloj" y no "·". */
/* 7quater. Todo objeto de partida que lleva `reloj` lleva `clk` (revisor de
   ajedrez, v1.53): sin `clk`, la daily vuelve a decir "sin reloj" sin que
   nada se ponga en rojo. Mira cada `reloj` pasado como campo (`reloj,`,
   `reloj }`, `reloj: p.reloj`) en el HTML armado. */
const conReloj = [...html.matchAll(/[^\n]*(?:\bquedan, reloj\b|\breloj: \w+\.reloj\b)[^\n]*/g)].map(m => m[0]);
chequear("todo objeto con reloj lleva clk", [
  ...(conReloj.length >= 5 ? [] : [`solo ${conReloj.length} objetos con reloj: cambió la forma, revisar este chequeo`]),
  ...conReloj.filter(l => !/\bclk\b/.test(l)).map(l => "sin clk: " + l.trim().slice(0, 80))]);

chequear("la fila sin jugada dice qué pasa", [
  ...(/id="mLeyenda"/.test(html) ? [] : ["falta la leyenda del arranque (#mLeyenda)"]),
  ...(/toggle\("enInicio", (?:enInicio|leyenda)\)/.test(html) ? [] : ["la fila no se entera de la posición inicial"]),
  /* desde la v1.53 lo dice `sinRelojDice` ("sin reloj", "diaria", "sin medir") */
  ...(/sinReloj \? sinRelojDice\(R\)/.test(html) && /return "sin reloj"/.test(html) ? [] : ["Pensó vuelve al \"·\" sin reloj"]),
]);

/* 7quater. [PC] Las comidas van arriba y abajo del tablero (v0.132), no en
   una columna al costado que en la apertura quedaba vacía. */
chequear("las comidas no vuelven a la columna", [
  ...(/flex: 0 0 64px; padding: var\(--mTab\) 0/.test(html) ? ["volvió la columna de 64"] : []),
  ...(/\.comidas \{ position: absolute;/.test(html) ? [] : [".comidas no se superpone al tablero"]),
  ...(/b\.style\.top = \(s\.bottom - r\.top \+ 4\)/.test(html) ? [] : ["Girar no va en el renglón de abajo"]),
]);

/* 7quinquies. [PC] En ventanas angostas y altas la curva baja debajo del
   tablero (v0.135), y lo decide una cuenta en JS, no un ancho: una media
   query no puede restar vh de vw. Sin el listener de `resize` no cambiaría al
   achicar el alto, porque el observador de `.revtab` no se entera (el tablero
   no cambia de tamaño). */
chequear("la curva baja cuando sobra alto", [
  ...(/#zonaRevision\.curvaAbajo > \.curva \{ grid-column: 1; grid-row: 5;/.test(html) ? [] : ["falta el CSS de .curvaAbajo"]),
  ...(/function ubicarCurva\(\)/.test(html) ? [] : ["falta ubicarCurva()"]),
  ...(/window\.addEventListener\("resize", ubicarCurva\)/.test(html) ? [] : ["ubicarCurva no escucha el resize"]),
  ...(/function ubicarGirar\(f\) \{\n  ubicarCurva\(\);/.test(html) ? [] : ["ubicarGirar no llama a ubicarCurva"]),
]);

/* 7sexies. [PC] La barra horizontal va arriba del panel, al ancho del panel
   (v0.151), en el renglón de las comidas del de arriba: 24 del subtítulo, 20
   de renglón, 12 hasta las casillas y el panel, que arrancan juntos. Hasta la
   v0.150 iba de la columna a al borde del panel (`--izqCurva`, v0.136) y no
   era de ninguna de las dos columnas. `mirar` imprime dónde cae. */
chequear("la barra horizontal va arriba del panel", [
  ...(/#zonaRevision > \.parriba > \.evalh \{ margin: 26px 0 2px calc\(100% - var\(--panel\)\); \}/.test(html) ? [] : ["falta el margen de la barra horizontal"]),
  ...(/#zonaRevision:not\(\.sinEvalH\) > \.tarjetas \{ margin-top: 12px; \}/.test(html) ? [] : ["el panel no arranca a 12 del renglón"]),
  ...(/#zonaRevision:not\(\.sinEvalH\) \.revtab \{ margin-top: calc\(12px - var\(--mTab\)\); \}/.test(html) ? [] : ["las casillas no arrancan a 12 del renglón"]),
  ...(/#zonaRevision:not\(\.sinEvalH\) \.comidas > #cArriba \{ bottom: calc\(100% \+ 12px\); \}/.test(html) ? [] : ["las comidas de arriba no van en el renglón de la barra"]),
]);

/* 7septies. [PC] El Resumen es una pestaña del panel (v1.7; de la v0.137 a
   la v1.6 iba abajo, al ancho del grupo). `ubicarResumen()` sigue: el pie
   arranca con la columna a. `mirar` mide la pestaña ("pestañas:"). */
chequear("el resumen va en la pestaña del panel", [
  ...(/body\.enVista:has\(#zonaRevision:not\(\.oculto\)\) #zonaResumen \{ display: none; \}/.test(html) ? [] : ["en la Partida de la compu la zona de abajo sigue a la vista"]),
  ...(/<button role="tab" id="tabResumen"/.test(html) && /\$\("tabResumen"\)\.onclick/.test(html) ? [] : ["falta la pestaña Resumen o su manejador"]),
  ...(/window\.addEventListener\("resize", ubicarResumen\)/.test(html) ? [] : ["ubicarResumen no se recalcula al cambiar el ancho"]),
  ...(/ubicarResumen\(\);\n/.test(html) ? [] : ["ubicarGirar no llama a ubicarResumen"]),
  /* y en la compu va la tabla traspuesta, una fila por jugador; en el celu
     sigue escondida (no entran diez columnas en 386) */
  ...(/<div class="resAncho" id="resAncho" role="tabpanel"[^>]*>(?:<button[^>]*id="seFueAncho"[^>]*><\/button>)?<div class="tw"><table id="resumenAncho"/.test(html) ? [] : ["falta la tabla traspuesta"]),
  ...(/\n  \.resAncho \{ display: none; \}/.test(html) ? [] : ["la tabla traspuesta no arranca escondida"]),
]);

/* 7septies-b. [PC] La tanda de la Partida en la compu (v1.22). La versión
   al pie del riel (con ella debajo de todo la Partida pedía bajar 103 a
   1366×657), la
   jugada elegida con una sola marca y la variante que no corre la lista.
   `mirar` mide lo que se ve (`sobra657`, `abajo657`, las capturas a 1920). */
chequear("la Partida de la compu de la v1.22", [
  ...(/body:is\(\.conRiel, \.conBarra\) \.pie \{ position: fixed;[^}]*width: 80px;/.test(html) ? [] : ["la versión no va al pie del riel"]),
  ...(/body\.conRiel:is\(\.enPartida, \.enArmar\) \{ padding-bottom: 0; \}/.test(html) ? [] : ["la Partida y Armar siguen con el relleno de la barra del celu"]),
  ...(/\.jugadas \.jg\.sel \{ background: none; \}/.test(html) ? [] : ["la jugada elegida de la planilla lleva dos marcas"]),
  ...(/#pExp \{ min-height: calc\(\(var\(--rExp, 2\) - 1\) \* 1lh\); \}/.test(html) ? [] : ["la variante vuelve a correr las tres mejores"]),
]);

/* 7septies-c. EL ESTADO ES LO QUE PASA, EL AVISO CONTESTA UN TOQUE (v1.27,
   revisor de UX; causa B: la regla nueva no se buscó en el script clásico,
   que seguía contestando en el renglón del estado). Solo `pintarEstado`
   escribe `#estado` en el módulo, y en el script clásico solo lo que sigue
   valiendo hasta que arranca (NO_ARRANCO, "busco apenas esté"). Atrapa
   cualquier camino futuro que conteste un toque con la forma vieja. */
{
  const mod = (html.match(/<script type="module">([\s\S]*?)<\/script>/) || [])[1] || "";
  const directas = (mod.match(/\$\("estado"\)\.(textContent|innerHTML)\s*=/g) || []).length;
  const clasico = html.slice(0, html.indexOf('<script type="module">'));
  /* la sentencia entera, con todos sus textos: el ternario de la v1.26
     ocupaba tres renglones y el tercero era el que contestaba un toque */
  const textos = [...clasico.matchAll(/\best\.textContent\s*=([^;]*);/g)]
    .flatMap(m => [...m[1].matchAll(/"([^"]*)"/g)].map(x => x[1]));
  chequear("el estado no contesta toques", [
    ...(directas === 1 ? [] : [`el módulo escribe #estado en ${directas} lugares (solo pintarEstado)`]),
    ...textos.filter(t => !/busco apenas esté/.test(t)).map(t => `el script clásico contesta en el estado: «${t.slice(0, 50)}»`),
  ]);
}

/* 7septies-bis. La Partida en tres columnas de la v1.24: a 1920 la planilla
   va a todo el alto pegada al tablero y la jugada con su análisis en una
   columna de 400 a 480 al lado, sin pestañas; la curva toma el alto que
   sobra; el hueco del tablero al panel es 32 desde la casilla; el Resumen
   reparte el ancho y centra; las tres mejores con el número pegado. `mirar`
   mide lo que se ve (las capturas a 1920 y la medida del hueco). */
chequear("la Partida en tres columnas de la v1.24", [
  ...(/z\.classList\.toggle\("tresCol", tres\)/.test(html) && /area >= plan \+ 24 \+ 400/.test(html) ? [] : ["falta la decisión de las tres columnas"]),
  ...(/#zonaRevision\.tresCol #lateral > \.pestanas \{ display: none; \}/.test(html) ? [] : ["en tres columnas siguen las pestañas"]),
  ...(/Math\.min\(480, area - plan - 24\)/.test(html) ? [] : ["la columna del análisis no tiene tope de 480"]),
  ...(/#zonaRevision > \.pmedio \{ margin-right: var\(--mDer\); \}/.test(html) ? [] : ["el hueco del tablero al panel crece con el tablero"]),
  ...(/#resumenAncho \{ width: 100%; table-layout: fixed; \}/.test(html) ? [] : ["el Resumen no reparte el ancho"]),
  ...(/grid-template-columns: 16px max-content 64px;/.test(html) ? [] : ["las tres mejores dejan el número lejos de su jugada"]),
  ...(!/resAlLado/.test(html) ? [] : ["queda el panel ancho de la v1.22"]),
]);

/* 7octies. "cambiar" no cambia la cabecera (v0.138): el renglón del usuario
   se queda con la tuerca, el enlace pasa a "cancelar" y vuelve a plegar, y
   el renglón se achica en vez de tirar la tuerca abajo con un nombre largo. */
chequear("cambiar no cambia la cabecera", [
  ...(/body\.cambiando #yaUsuario \{ display: none/.test(html) ? ["el renglón del usuario se esconde al cambiar"] : []),
  ...(/function cambiando\(si\)/.test(html) ? [] : ["falta cambiando()"]),
  ...(/#yaUsuario \{[^}]*flex: 1 1 0; min-width: 0;/.test(html) ? [] : ["el renglón del usuario no se achica"]),
]);

/* 7octies-b. [PC] La cabecera del inicio vive adentro de la columna izquierda
   (v0.145): la tuerca quedaba sola arriba a la derecha, sobre la lista. Si la
   cabecera o el PGN vuelven a ser hijos del body, vuelve el problema. */
chequear("la cabecera del inicio va en la columna del mes", [
  ...(/<div class="iniGrid"><div class="iniIzq">\n(<!--[\s\S]*?-->\n)*<div class="cabInicio soloInicio">/.test(html) ? [] : ["la cabecera no es lo primero de .iniIzq"]),
  ...(/<div id="zonaPegar"[^>]*>[\s\S]*?<div id="zonaMeses"[\s\S]*?<\/div><div class="iniDer">/.test(html) ? [] : ["el PGN no está en la columna izquierda"]),
  ...(/> \.cabInicio \{ max-width/.test(html) ? ["quedó el tope viejo de la cabecera"] : []),
]);

/* 7octies-c. El Mes ya no es una pila de siete iguales (v0.146): arriba lo
   de partidas ("Cómo terminaron" abierta, "Partida por partida" segunda) y
   abajo, bajo un rótulo, las cinco que cuentan jugadas malas. Y la lista
   sigue al selector de ritmo. */
chequear("el Mes va en dos grupos", (() => {
  const tits = [...html.matchAll(/<summary><span class="tit">([^<]+)<\/span>/g)].map(m => m[1]);
  const lista = (html.match(/function pintarLista[\s\S]*?\n\}/) || [""])[0];
  return [
    ...(tits[0] === "Cómo terminaron" && tits[1] === "Partida por partida" ? [] : ["el orden de las secciones cambió: " + tits.slice(0, 2).join(", ")]),
    ...(/<details class="seccion" open>\s*<summary><span class="tit">Cómo terminaron/.test(html) ? [] : ["Cómo terminaron no arranca abierta"]),
    ...(/<h2 class="rotulo">Jugada por jugada<\/h2>\s*(<p class="cap capGrupo" id="capJugadas"><\/p>\s*)?<details class="seccion">\s*<summary><span class="tit">Por ventaja antes de mover/.test(html) ? [] : ["falta el rótulo sobre las cinco tablas"]),
    ...(/delRitmo\(r\)/.test(lista) && !/de cualquier ritmo/.test(html) ? [] : ["la lista del Mes no sigue al ritmo"]),
  ];
})());

/* 7nonies. Lo que hace un mouse de verdad (v0.144): la previa no se arma con
   el aviso que manda el navegador cuando la lista se mueve debajo del puntero,
   el arrastre de la pieza y el de la tira capturan el puntero para enterarse
   de que se soltó afuera, las flechas recorren la variante y no se comen los
   atajos del navegador. `mirar` lo mide con el mouse ("mouse de verdad:"). */
chequear("el mouse quieto no pide la previa", [
  ...(/ev\.clientX === MOUSE_X && ev\.clientY === MOUSE_Y\) return;/.test(html) ? [] : ["la previa no descarta el aviso sin movimiento"]),
  ...(/if \(i === IDX && !PRUEBA\) return volverDeLaPrevia\(\);/.test(html) ? [] : ["la jugada elegida tiene previa"]),
  ...(/cont\.setPointerCapture\(ev\.pointerId\)/.test(html) ? [] : ["el arrastre de la pieza no captura el puntero"]),
  ...(/sc\.setPointerCapture\(e\.pointerId\)/.test(html) ? [] : ["el arrastre de la tira no captura el puntero"]),
  ...(/const sola = !ev\.ctrlKey && !ev\.altKey && !ev\.metaKey;\n\s+const nave = sola &&/.test(html) ? [] : ["las flechas se comen Alt+← del navegador"]),
  ...(/else pasarConVariante\(tecla === "ArrowRight" \? 1 : -1\);/.test(html) ? [] : ["las flechas no recorren la variante"]),
  ...(/pasarConVariante\(junta > 0 \? 1 : -1\);/.test(html) ? [] : ["la rueda no recorre la variante"]),
  ...(/if \(PRUEBA && !PRUEBA\.linea\.length\) return irA\(IDX \+ dir\);/.test(html) ? [] : ["una variante sin jugadas deja muertas las flechas"]),
]);

/* La tarjeta del veredicto no cambia de alto al pasar jugadas (v0.149, Juan:
   "es medio molesto"): el renglón de la frase reserva lo que puede medir, y el
   ajuste de largo es el que dice cuánto. `mirar` y la maqueta lo midieron. */
chequear("la tarjeta del veredicto no cambia de alto", [
  ...(/#vSub, #vExp \{ grid-area: frase; min-height: calc\(var\(--rExp, 2\) \* 1lh\);/.test(html) ? [] : ["la frase no reserva sus renglones"]),
  ...(/\$\("veredicto"\)\.style\.setProperty\("--rExp", LARGO_EXP === "larga" \? 3 : 2\);/.test(html) ? [] : ["la reserva no sigue al largo de la explicación"]),
  ...(/#veredicto \{ display: grid;[^}]*gap: 0;/.test(html) ? [] : ["el gap de .veredicto se cuela entre las filas"]),
]);

/* Y la de la variante tampoco (v0.164, Juan: "tienen los saltos de tablero
   con el cambio de tamaño"): pensando, con resultado o sin frase, mide lo
   mismo. La explicación vacía no se esconde: guarda su lugar. */
chequear("la tarjeta de la variante no cambia de alto", [
  ...(/#pExp \{ grid-area: exp; min-height: calc\(var\(--rExp, 2\) \* 1lh\);/.test(html) ? [] : ["la explicación no reserva sus renglones"]),
  ...(/#pSub \{ grid-area: sub; min-height: 1lh;/.test(html) ? [] : ["el renglón del pierde no se reserva"]),
  ...(/\$\("prueba"\)\.style\.setProperty\("--rExp", LARGO_EXP === "larga" \? 3 : 2\);/.test(html) ? [] : ["la reserva no sigue al largo de la explicación"]),
  ...(!/\$\("pExp"\)\.classList\.toggle\("oculto"/.test(html) ? [] : ["la explicación vacía se esconde y la tarjeta se achica"]),
]);

/* Con una variante abierta, la barra es la de la variante (v0.165, Juan:
   "cuando se prueban jugadas no se mueve la barra de evaluación"). */
/* Las dos filas del sonido son hermanas (v1.42, revisor de UX): la de
   Posiciones y la de la Partida, con el mismo rótulo y las mismas opciones
   en el mismo orden. Si se renombran las familias, se renombran en las dos. */
{
  const fila = id => (html.match(new RegExp(`<span>([^<]*)</span>\\s*<select id="${id}"[^>]*>([\\s\\S]*?)</select>`)) || []).slice(1).join("|");
  const a = fila("posSonido"), b = fila("sonidoPartida");
  chequear("las dos filas del sonido son hermanas", a && a === b ? [] : [`Posiciones «${a}» y la Partida «${b}»`]);
}

chequear("la barra de evaluación sigue a la variante", [
  ...(/if \(PRUEBA\.linea\[k\]\.fila\) \{ fb = PRUEBA\.linea\[k\]\.fila; break; \}\n\s+\}[\s\S]{0,2400}?const pct = (?:pendSin && !vivo && !isNaN\(quieto\) \? quieto : )?llenadoBarra\(fb\);/.test(html) ? [] : ["la barra lee la jugada de la partida"]),
  ...(/fb = filaDePosicion\(PRUEBA\.desde0\) \|\| f;/.test(html) ? [] : ["el arranque de la variante muestra la evaluación de después de la jugada"]),
  /* desde la v1.41 (la barra en vivo), pensando muestra la cifra
     provisional si la hay, pero marcada (`.vivo`) en las dos barras; si
     no, "…". Desde la v1.43, igual una pendiente de la partida a medias */
  ...(/const pensando = \(!!eB && !eB\.fila && !eB\.error\) \|\| pendSin;/.test(html) &&
      /const numB = pensando && !vivo \? "\\u2026" : fb\.evalTexto;/.test(html) && /"horizontal" \? numB : ""/.test(html) &&
      /\$\("evalbar"\)\.classList\.toggle\("vivo", !!vivo\);/.test(html) && /\$\("evalh"\)\.classList\.toggle\("vivo", !!vivo\);/.test(html)
      ? [] : ["el número de la barra no sigue a la variante, o afirma un número mientras piensa sin marcarlo provisional"]),
]);

/* Y lo demás de la variante habla de la jugada probada (v0.166, revisor de
   ajedrez): los cuadritos de pérdida y caída, y la mejor nombrada en la
   explicación ("Había mate forzado en 1, con Qxf7#"). */
chequear("los cuadritos y la explicación siguen a la variante", [
  ...(/\$\("mPerdida"\)\.textContent = sinJugada \? raya : \(fP \|\| f\)\.perdida/.test(html) ? [] : ["la pérdida es la de la jugada de la partida"]),
  ...(/\$\("mCaida"\)\.textContent = sinJugada \? raya : \(fP \|\| f\)\.caida/.test(html) ? [] : ["la caída es la de la jugada de la partida"]),
  ...(/partes: partesDeLaExplicacion\(f, f\.mejor && f\.mejor !== f\.uci \? sanDeUci\(fenAntes, f\.mejor\) : null,/.test(html) ? [] : ["la explicación de la variante no nombra la mejor"]),
]);

/* 7decies. Toda medida del arnés está en el registro (prevención del 6-dic,
      causa A: cada medida corría solo en la pasada donde nació). Cada
      función exportada de pruebas/tira.mjs que toma solo la página (`pg`)
      está en MEDIDAS_POR_CAPTURA —y entonces `mirar` la corre en cada
      captura— o en MEDIDAS_APARTE con su porqué. Se lee el texto: las
      pruebas no cargan Playwright. */
{
  const tira = fs.readFileSync(new URL("./tira.mjs", import.meta.url), "utf8");
  const conPg = [...tira.matchAll(/^export (?:const (\w+) = (?:async )?\(?pg\b|async function (\w+)\(pg\b)/gm)].map(m => m[1] || m[2]).filter(n => n !== "medirCaptura");
  const reg = (tira.match(/MEDIDAS_POR_CAPTURA = \[([\s\S]*?)\n\];/) || [])[1] || "";
  const ap = (tira.match(/MEDIDAS_APARTE = \{([\s\S]*?)\n\};/) || [])[1] || "";
  const en = new Set([...[...reg.matchAll(/fn: (\w+)/g)].map(m => m[1]), ...[...ap.matchAll(/^\s+(\w+):/gm)].map(m => m[1])]);
  chequear("toda medida del arnés en el registro de medidas por captura", [
    ...(conPg.length < 10 ? ["no encontré las medidas de tira.mjs (¿cambió la forma de exportarlas?)"] : []),
    ...conPg.filter(n => !en.has(n)).map(n => `${n} (sumarla a MEDIDAS_POR_CAPTURA o a MEDIDAS_APARTE con su porqué)`),
    ...[...en].filter(n => !conPg.includes(n)).map(n => `${n} está en el registro y no es una medida exportada`),
  ]);
}

/* 8. La versión SUBIÓ respecto del último commit, si index.html cambió.
      La versión es lo que ubica un reporte del usuario en el historial (§10) y
      cada push es un deploy en vivo, así que dos deploys distintos no pueden
      decir lo mismo. Se compara contra HEAD y no contra una lista, para que no
      haya nada que mantener a mano. Si index.html no cambió no se pide nada:
      el archivo servido es idéntico y no hay reporte que ubicar. */
/* LA HOJA DE RUTA NO CITA RENGLONES (revisor de rumbo, 28-nov, causa G): la
   partición del 25-nov corrió toda la numeración y varios ítems quedaron
   apuntando a nada ("index.html ~8470"). Cualquier cambio corre renglones,
   así que un ítem cita pedazo y función. Solo los ítems abiertos: lo tachado
   es historia. */
{
  const hoja = fs.readFileSync(new URL("../HOJA-DE-RUTA.md", import.meta.url), "utf8");
  const abiertos = hoja.split(/\n(?=- \[)/).filter(b => b.startsWith("- [ ]"));
  /* el número pegado a un archivo o a "renglón", no cualquier "~240": la
     primera versión saltó con "~240 vacíos a cada lado", que es una medida
     (28-nov). Lo que se busca es la forma de una cita, sea del archivo que
     sea; una medida suelta no apunta a nada que se corra */
  const malos = abiertos.filter(b => /(index\.html|\.(m?js|css|html)\b|rengl[oó]n(es)?|l[ií]neas?)[\s:,]*~?\d{3,}|\(~?\d{3,}[–-]~?\d{3,}\)/.test(b))
    .map(b => b.slice(0, 70).replace(/\s+/g, " ") + "…");
  chequear("la hoja de ruta cita pedazo y función, no renglones", malos);
}

/* LO QUE LA HOJA NOMBRA EN OTRO LUGAR SIGUE ABIERTO (6-dic, causa F): desde
   las tandas del 2-dic un ítem vive en su lugar (Arreglos, Relleno) y además
   se lo nombra por su título entre comillas en otro (una tanda, "Sueltos",
   la lista de la compu, "Lo que ya estaba" de una etapa). Al hacerlo se
   tachaba donde vive y la mención quedaba: "«Saca»…" en la tanda de la
   tarjeta (v1.32) y "«Sin reloj»…" en Sueltos (v1.23.1), que siguió ahí
   aunque el rumbo del 5-dic editó ese mismo renglón. No se mira a mano:
   - toda mención, en cualquier parte abierta de la hoja, que sea el título
     de un ítem tachado (acá o ya mudado a HOJA-DE-RUTA-HECHO.md) falla,
     salvo que diga al lado que se hizo ("se hizo", "hecha", "(v1.32)");
   - en las listas que nombran ítems (la sección Tandas y todo ítem abierto
     que marca "(Arreglos)" o "(Relleno)"), una mención que no es ítem
     abierto ni título de sección falla también: un ítem renombrado o
     borrado deja la mención apuntando a nada.
   Lo tachado ([x]) es historia y no se mira. La hoja se lee con
   `leer-hoja.js`, el mismo módulo que el tablero (`tablero.html`). */
{
  const leer = f => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
  const hoja = leer("HOJA-DE-RUTA.md"), hecho = leer("HOJA-DE-RUTA-HECHO.md");
  /* la hoja se lee con el mismo módulo que `tablero.html` (7-dic) */
  const { leerHoja, tableroDeLaHoja, menciones, norm, nombra: nombraT, nombreDe } = await import("../leer-hoja.js");
  const secs = leerHoja(hoja);
  const casillas = ss => ss.flatMap(s => s.grupos.flatMap(g => g.items.filter(i => i.casilla)));
  const abiertos = casillas(secs).filter(i => !i.hecho).map(i => norm(i.titulo));
  const tachados = casillas([...secs, ...leerHoja(hecho)]).filter(i => i.hecho).map(i => norm(i.titulo));
  const secciones = secs.flatMap(s => [s.titulo, ...s.grupos.map(g => g.titulo)]).filter(Boolean).map(t => norm(nombreDe(t)));
  const nombra = (lista, n) => lista.some(t => nombraT(t, n));
  const malas = [];
  for (const s of secs) for (const g of s.grupos) {
    const enTandas = nombreDe(s.titulo) === "Tandas";
    /* bloques: cada ítem y cada párrafo suelto, sin los tachados */
    const bloques = [...g.items.filter(i => !i.hecho).map(i => ({ t: i.texto, lista: enTandas || (i.casilla && /\((Arreglos|Relleno)\)/.test(i.texto)) })),
                     ...g.parrafos.map(p => ({ t: p, lista: enTandas }))];
    for (const b of bloques) for (const m of menciones(b.t)) {
      const suelta = m.texto.slice(0, 60);
      if (nombra(tachados, m.n) && !nombra(abiertos, m.n) && !m.dicho) malas.push(`"${suelta}" ya está hecho`);
      else if (b.lista && !m.dicho && /^[«\[A-ZÁÉÍÓÚ`¿]/.test(m.texto) && !nombra(abiertos, m.n) && !nombra(tachados, m.n) && !secciones.includes(m.n))
        malas.push(`"${suelta}" no es ningún ítem`);
    }
  }
  /* y el renglón de Estado, que es otro resumen de lo mismo: lo que dice
     que "sigue" es el primer ítem abierto de la etapa en curso (el que el
     tablero marca "Sigue") */
  const tb = tableroDeLaHoja(hoja, hecho);
  const sigue = (tb.estado.match(/sigue "([^"]+)"/) || [])[1];
  const primero = tb.tickets.find(t => t.sigue);
  if (!sigue || !primero) malas.push("el Estado no dice qué sigue, o no hay etapa en curso");
  else if (norm(sigue) !== primero.n) malas.push(`el Estado dice que sigue "${sigue}" y el primero abierto de la etapa es otro`);
  chequear("lo que la hoja nombra en otro lugar sigue abierto", malas);

  /* EL TABLERO ENCUENTRA LO QUE BUSCA (7-dic): lee la hoja por sus títulos,
     así que renombrar "## Arreglos" o sacar el renglón de Estado lo dejaría
     con columnas vacías sin que nadie se entere */
  const faltan = [
    [/etapa en curso/, "la etapa en curso"], [/^Tandas/, "Tandas"], [/^Arreglos/, "Arreglos"],
    [/^Relleno/, "Relleno"], [/^Esperan a Juan/, "Esperan a Juan"],
  ].filter(([re]) => !secs.some(s => re.test(s.titulo))).map(([, n]) => "no hay sección " + n);
  if (!tb.fecha) faltan.push("el renglón de Estado no dice su fecha");
  if (!tb.epicas.length) faltan.push("no encontró ninguna tanda abierta");
  if (!tb.tickets.some(t => t.columna === "hecho")) faltan.push("no encontró nada hecho con su versión");
  chequear("el tablero encuentra en la hoja lo que muestra", faltan);

  /* NADA ABIERTO QUEDA AFUERA DEL TABLERO, Y LAS ETAPAS VAN EN EL ORDEN EN
     QUE ESTÁN ESCRITAS (10-dic). Posiciones, en pausa, quedó escrita arriba
     de la etapa en curso y el tablero, que tomaba Más adelante como "lo de
     abajo", no la mostraba en ningún lado, mientras el orden de verdad
     vivía en una cadena de "después de…" en los títulos que el archivo no
     respetaba. Ahora el orden es el lugar: la etapa en curso es la primera
     después de Arreglos, ningún título de etapa dice "después de", y todo
     ítem abierto con casilla de Arreglos para abajo es una tarjeta (si una
     sección nueva no encaja en ninguna columna, salta acá). */
  const iArr = secs.findIndex(s => /^Arreglos/.test(s.titulo)), iJ = secs.findIndex(s => /^Esperan a Juan/.test(s.titulo));
  const enTablero = new Set(tb.tickets.filter(t => !t.hecho).map(t => t.n));
  const orden = [
    ...secs.slice(iArr).flatMap(s => s.grupos.flatMap(g => g.items)).filter(i => i.casilla && !i.hecho && !enTablero.has(norm(i.titulo)))
      .map(i => `"${i.titulo.slice(0, 60)}" (${i.seccion}) no sale en el tablero`),
    ...(/etapa en curso/.test(secs[iArr + 1]?.titulo || "") ? [] : ["la etapa en curso no es la primera sección después de Arreglos"]),
    ...secs.slice(iArr + 1, iJ).filter(s => /después de/.test(s.titulo.slice(nombreDe(s.titulo).length)))
      .map(s => `"${nombreDe(s.titulo)}" dice en el título después de qué va: el orden es el lugar`),
  ];
  chequear("todo lo abierto está en el tablero, y las etapas van en el orden de la hoja", orden);
}

/* EL TEXTO PARA EL PROFE SIGUE AL LINK (etapa 4, 6-dic): `PROFE.md` es lo
   que el profe pega en su proyecto, y "se rehace cada vez que el link sume
   algo". Todo parámetro que la app lee del link (`fen=` y lo que pasa por
   `paramDelLink`) tiene que estar explicado ahí; si no, el profe no sabe
   que existe. Atrapa cualquier parámetro nuevo (apertura, variedad…). */
{
  const profe = fs.readFileSync(new URL("../PROFE.md", import.meta.url), "utf8");
  const pos = ["posicion.js", "rival.js"].map(f => fs.readFileSync(new URL("../src/" + f, import.meta.url), "utf8")).join("\n");
  const params = new Set(["fen", ...[...pos.matchAll(/paramDelLink\([^,()]+,\s*"(\w+)"\)/g)].map(m => m[1])]);
  chequear("el texto para el profe explica cada parámetro del link",
    [...params].filter(p => !profe.includes("**`" + p + "`**")).map(p => p + " no está en PROFE.md"));
}

/* EL BOTÓN SE LLAMA COMO LA HOJA QUE ABRE (7-dic, revisor de UX; causa F):
   la hoja de Posiciones pasó a "Nivel, color y sonido" en la v1.25 y el
   botón siguió diciendo "Nivel y color", que en la compu es lo único que
   nombra el menú (su título va escondido). Todo diálogo con
   `aria-labelledby`: cada botón que lo controla (`aria-controls`) lleva
   ese mismo texto en `aria-label` y `title`, si los tiene. Atrapa el caso
   al revés también (renombrar el botón y no la hoja). */
{
  const h = fs.readdirSync(new URL("../src/", import.meta.url)).filter(n => n.endsWith(".html"))
    .map(n => fs.readFileSync(new URL("../src/" + n, import.meta.url), "utf8")).join("\n");
  const malas = [];
  for (const m of h.matchAll(/<\w+([^>]*role="dialog"[^>]*)>/g)) {
    const id = (/ id="([^"]+)"/.exec(m[1]) || [])[1], lb = (/aria-labelledby="([^"]+)"/.exec(m[1]) || [])[1];
    if (!id || !lb) continue;
    const tit = ((new RegExp('id="' + lb + '"[^>]*>([^<]*)<').exec(h) || [])[1] || "").trim();
    for (const b of h.matchAll(new RegExp('<button([^>]*aria-controls="' + id + '"[^>]*)>', "g")))
      for (const at of ["aria-label", "title"]) {
        const v = (new RegExp(at + '="([^"]*)"').exec(b[1]) || [])[1];
        if (v !== undefined && v.trim() !== tit) malas.push(`el botón de #${id} dice ${at}="${v}" y la hoja «${tit}»`);
      }
  }
  chequear("el botón se llama como la hoja que abre", malas);
}

/* EL ÁRBOL DE LAS APERTURAS SIGUE AL LIBRO (etapa 4, 7-dic):
   aperturas-arbol.json se arma de aperturas.json con arbol-aperturas.mjs
   (~30 s, no entra en las pruebas); si el libro cambia y el árbol no, la
   apertura del link jugaría sobre otras posiciones sin que nadie se entere. */
{
  const { huellaLibro } = await import("../arbol-aperturas.mjs");
  const libro = JSON.parse(fs.readFileSync(new URL("../aperturas.json", import.meta.url), "utf8"));
  const arbol = JSON.parse(fs.readFileSync(new URL("../aperturas-arbol.json", import.meta.url), "utf8"));
  chequear("el árbol de las aperturas está al día con el libro", [
    ...(arbol.huella !== huellaLibro(libro.posiciones) ? ["la huella no es la del libro: correr node arbol-aperturas.mjs"] : []),
    ...(arbol.hijos.length !== libro.posiciones.length + 1 ? ["no tiene una lista por posición más la inicial"] : []),
  ]);
}

const previo = spawnSync("git", ["show", "HEAD:index.html"],
                         { encoding: "utf8", maxBuffer: 1 << 28 });
if (previo.status !== 0) {
  console.log("  --  la versión subió (sin git o sin HEAD: no se puede comparar)");
} else if (previo.stdout === html) {
  console.log("  ok  la versión subió (index.html no cambió: no hace falta)");
} else {
  const vAntes = norm((previo.stdout.match(/window\.VERSION = "(v[\d.]+)/) || [])[1]);
  /* compara de a números, así 0.56.1 > 0.56 y 0.100 > 0.99 */
  const mayor = (a, b) => {
    const pa = a.split(".").map(Number), pb = b.split(".").map(Number);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const d = (pa[i] || 0) - (pb[i] || 0);
      if (d) return d > 0;
    }
    return false;
  };
  chequear("la versión subió",
    vAntes && vHtml && mayor(vHtml, vAntes) ? []
      : [`index.html cambió pero la versión sigue en ${vHtml} (el último commit es ${vAntes})`]);
}

/* LO QUE SE PENSÓ QUEDA ESCRITO (Juan, 8-dic; CLAUDE.md, "Dejar escrito lo
   que se pensó"). Del chat queda lo que se hizo y no el porqué: Mis
   posiciones (v1.36) salió sin variantes y se pudo diagnosticar solo porque
   el traspaso tenía el argumento. Dos cosas:
   - todo commit sin pushear que sube la versión dice cómo se decidió la
     forma en un renglón `Diseño:`; "sin variantes" vale solo con su porqué
     de los tres que no son forma (comportamiento, ajuste, texto): en algo
     nuevo que se ve, no hay forma de escribirlo y pasar;
   - la entrada del traspaso de la versión de ahora (desde la v1.37) lleva
     su renglón `**Decisiones**`. */
{
  const DISENO_OK = /^Diseño: (no se ve\b.*|sin variantes \((comportamiento|ajuste|texto)\)\s*|.*(\d+|dos|tres|cuatro|cinco|seis) variantes.*|.*eligió.*)$/m;
  /* sin \b alrededor de "eligió": en JS el límite de palabra es ASCII y la
     "ó" no cuenta como letra ("Juan eligió la 2" no pasaba) */
  const base = spawnSync("git", ["rev-parse", "--verify", "-q", "origin/main"], { encoding: "utf8" });
  if (base.status !== 0) console.log("  --  el renglón Diseño (sin origin/main: no se puede saber qué falta pushear)");
  else {
    const hs = spawnSync("git", ["log", "--format=%H", "origin/main..HEAD", "--", "src/registro.js"], { encoding: "utf8" })
      .stdout.split("\n").filter(Boolean);
    const malas = [];
    for (const h of hs) {
      const diff = spawnSync("git", ["show", "--format=", h, "--", "src/registro.js"], { encoding: "utf8" }).stdout;
      if (!/^\+\s*window\.VERSION = /m.test(diff)) continue;
      const msg = spawnSync("git", ["log", "-1", "--format=%B", h], { encoding: "utf8" }).stdout;
      if (!DISENO_OK.test(msg)) malas.push(`${h.slice(0, 7)} sube la versión y no dice cómo se decidió la forma (un renglón "Diseño: …"; ver CLAUDE.md)`);
    }
    chequear("el renglón Diseño", malas);
  }
  const num = v => v.replace(/^v/, "").split(".").map(Number);
  const desde = (a, b) => { const pa = num(a), pb = num(b);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) { const d = (pa[i] || 0) - (pb[i] || 0); if (d) return d > 0; }
    return true; };
  const tr = fs.readFileSync(new URL("../TRASPASO.md", import.meta.url), "utf8");
  const v = "v" + vHtml;
  if (desde(v, "v1.37")) {
    const ini = tr.search(new RegExp("^\\*\\*" + v.replace(/\./g, "\\.") + "[,:. ]", "m"));
    const resto = ini < 0 ? "" : tr.slice(ini + 3);
    const fin = resto.search(/^\*\*v\d|^## /m);
    const entrada = ini < 0 ? "" : resto.slice(0, fin < 0 ? undefined : fin);
    chequear("la entrada del traspaso dice lo que se pensó",
      ini < 0 ? [`el traspaso no tiene la entrada de la ${v}`]
        : /\*\*Decisiones\*\*/.test(entrada) ? [] : [`la entrada de la ${v} no tiene su renglón **Decisiones** (CLAUDE.md, "Dejar escrito lo que se pensó")`]);
  }
}

/* La noche lee la hoja con `npm run hoja` (8-dic): solo el Estado, "Cómo
   entra lo nuevo", las Perillas, Arreglos, la etapa en curso y "La compu, lo
   que quedó". Si un título cambia y el script deja de encontrar alguno, la
   noche decidiría sin él: que avise acá, de día. */
{
  const { hojaDeLaNoche } = await import("./hoja.mjs");
  const h = hojaDeLaNoche(fs.readFileSync(new URL("../HOJA-DE-RUTA.md", import.meta.url), "utf8"));
  chequear("npm run hoja encuentra lo que decide la noche", h.faltan.map(f => `no encuentra ${f}`));
}

/* Un botón que da vuelta un estado es un modo, y `mirar` lo prende en la
   compu (revisor de UX, v1.63; causa A: "Editar" de Mis posiciones solo se
   fotografiaba apagado y la ✕ salió de 48). La pasada de la compu recorre
   `[aria-pressed]` y `[data-modo]`: todo botón cuyo `onclick` empieza dando
   vuelta una variable (`X = !X`) tiene que llevar uno de los dos, o el modo
   no lo mira nadie. Lo legal, al lado: un botón con `aria-pressed` (las tres
   mejores, `btnAlts`) no necesita `data-modo`; uno que abre una hoja o
   navega no da vuelta nada y no se mira acá. */
{
  const malas = [];
  for (const n of ORDEN.filter(f => f.endsWith(".js"))) {
    const t = fs.readFileSync(new URL("../src/" + n, import.meta.url), "utf8");
    for (const m of t.matchAll(/\$\("([\w-]+)"\)\.onclick\s*=([^\n]{0,160})/g)) {
      const v = m[2].match(/(\b[\w$]+)\s*=\s*!\s*\1\b/);
      if (!v) continue;
      const tag = (html.match(new RegExp(`<[a-z]+[^>]*\\bid="${m[1]}"[^>]*>`)) || [])[0];
      if (!tag) malas.push(`#${m[1]} (${n}) da vuelta ${v[1]} y no está en el HTML`);
      else if (!/\saria-pressed=|\sdata-modo[\s>=]/.test(tag)) malas.push(`#${m[1]} (${n}) da vuelta ${v[1]} sin aria-pressed ni data-modo`);
    }
  }
  chequear("todo botón de modo lo recorre la compu", malas);
}

if (fallas.length) { console.error("\nFALLA:\n- " + fallas.join("\n- ")); process.exit(1); }
console.log("\nchequeos estáticos: todo bien");
