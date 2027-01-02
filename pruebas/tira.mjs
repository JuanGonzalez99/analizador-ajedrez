/* AYUDANTE PARA DECIDIR ENTRE VARIANTES DE UN PEDAZO DE PANTALLA.
   Se importa desde una maqueta (`pruebas/maqueta-*.mjs`, que no se commitea) y
   desde `mirar.mjs`. Correr esto solo no hace nada: son funciones.

   POR QUÉ EXISTE, que es lo que no se puede recuperar leyendo el código: la
   regla de §10 dice que toda decisión visual se dibuja y la elige el usuario
   mirando, y la de las maquetas dice que el script que las dibuja se tira. Las
   dos siguen en pie. Lo que se descubrió en la v0.92 es que **el andamio era
   siempre el mismo**: clonar un pedazo de la pantalla real una vez por
   variante, cambiarle una cosa a cada clon y fotografiar todo junto. Eso se
   escribió entero dos veces —las seis formas del botón en la v0.91 y las cinco
   tuercas de la v0.92— y son ~1.600 tokens de escritura cada vez, que es el
   grueso del costo de una tanda: el dibujo en sí eran ~100. Acá vive ese
   andamio; la maqueta queda siendo solo la lista de variantes.

   NO ES UN CAMBIO DE LA REGLA DE LAS MAQUETAS. Lo que se tira sigue siendo la
   decisión temporal —qué cinco tuercas se compararon—; lo que queda es la forma
   de compararlas, que se usó en las dos tandas y se va a usar en la próxima.

   SE CLONA LA PANTALLA DE VERDAD, no se maqueta un renglón parecido. Es la
   diferencia entre mirar el ícono y mirar el renglón: el clon trae el título al
   lado, el `gap` del contenedor, la tipografía y los márgenes reales, o sea las
   cosas contra las que el ojo compara. Un botón dibujado solo, en el aire, se
   ve bien siempre. */

/* --- ABRIR LA APP --------------------------------------------------------- */

/* La otra mitad del andamio repetido: levantar un servidor sobre el repo, abrir
   un Chromium al tamaño del celular del usuario y dejar la app cargada.

   NO ANALIZA NINGUNA PARTIDA, y es a propósito. `mirar.mjs` tiene que hacerlo
   —mide veredictos, tablas y capturas de la vista llena— y para eso arrastra un
   motor de mentira de 150 líneas. Una decisión de forma no necesita nada de
   eso: el renglón que se va a clonar existe en el HTML aunque esté escondido, y
   el clon se dibuja igual. Si alguna vez hace falta una tira con datos de
   verdad, se resuelve entonces; hoy sería complejidad para nadie.

   EL TAMAÑO SALE DE UNA MEDICIÓN, la misma de `mirar.mjs`: sobre una captura
   del celular del usuario, y sacando la escala del tablero (360 CSS de ancho),
   su viewport es de ~420 x 810. Se dibuja a 412 x 760, que es el caso apretado
   —con la barra de direcciones a la vista—, porque es el que decide si algo
   entra. */
import * as fsSync from "node:fs";
import { createHash } from "node:crypto";

/* DOS ESTADOS DISTINTOS, DOS CAPTURAS DISTINTAS (v1.58, causa C: la captura
   "pensando" de Maia salió idéntica a "jugando" porque el arnés pone la
   espera del motor en 0, y quien programó creyó que tenía la foto del estado).
   Toda captura PNG escrita en `capturas/` desde que se importó este módulo
   se compara byte a byte con las demás de la misma corrida: dos nombres
   distintos con el mismo contenido son OJO. Atrapa todo estado que se cree
   fotografiado y no lo está: una espera que el arnés no deja ver, un toque
   que no abrió nada, un hover que no llegó.
   LO LEGAL, al lado: la misma pantalla a 2x y a escala CSS (`x.png` y
   `x-css.png`) no son iguales al byte, así que no grita; las capturas de una
   corrida anterior que esta no reescribió quedan afuera por la hora; y dos
   nombres que tienen que dar lo mismo a propósito se pasan en `iguales`
   (pares "a.png=b.png") y no gritan. Corre solo al salir (`process.on
   ("exit")`, se prende en `abrirApp`), así que cubre `mirar` y toda maqueta;
   `mirar` lo llama antes, para que sus OJO entren a la cuenta de nuevos. */
const T_IMPORTADO = Date.now();
let repetidasDichas = false;
export function capturasRepetidas(dir, { desde = T_IMPORTADO, iguales = [] } = {}) {
  repetidasDichas = true;
  if (!fsSync.existsSync(dir)) return [];
  const porHuella = new Map();
  for (const n of fsSync.readdirSync(dir)) {
    if (!n.endsWith(".png")) continue;
    const f = dir + "/" + n;
    if (fsSync.statSync(f).mtimeMs < desde) continue;
    const h = createHash("sha1").update(fsSync.readFileSync(f)).digest("hex");
    (porHuella.get(h) || porHuella.set(h, []).get(h)).push(n);
  }
  const permitido = new Set(iguales.map(p => p.split("=").sort().join("=")));
  const ojos = [];
  for (const ns of porHuella.values()) {
    if (ns.length < 2) continue;
    ns.sort();
    const resto = ns.filter((n, i) => !ns.some((m, j) => j !== i && permitido.has([n, m].sort().join("="))));
    if (resto.length > 1) ojos.push(`OJO: capturas idénticas byte a byte con otro nombre (¿el estado no llegó?): ${resto.join(" = ")}`);
  }
  return ojos;
}

/* `usuario` (17-dic): con quién se entra; por defecto, el de las blancas.
   Con el de las negras se mira la partida perdida ("acá se te fue"). */
export async function abrirApp({ puerto = 8098, alto = 900, partida = null, ancho = 412, usuario = null } = {}) {
  const [{ chromium }, http, fs, path, { fileURLToPath }] = await Promise.all([
    import("playwright"), import("node:http"), import("node:fs"),
    import("node:path"), import("node:url"),
  ]);
  const RAIZ = path.dirname(fileURLToPath(new URL("../index.html", import.meta.url)));
  const SALIDA = path.join(RAIZ, "capturas");
  fs.mkdirSync(SALIDA, { recursive: true });
  const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript",
                  ".json": "application/json", ".wasm": "application/wasm", ".wav": "audio/wav",
                  ".png": "image/png", ".webmanifest": "application/manifest+json" };
  const srv = http.createServer((req, res) => {
    const ruta = decodeURIComponent(req.url.split("?")[0]);
    /* con `partida`, el servidor contesta además la API de chess.com y sirve un
       motor de mentira en lugar del wasm. Sin ella no sirve ninguna de las dos
       cosas y la app queda en la pantalla de entrada, que para decidir la forma
       de un renglón alcanza y sobra. */
    if (partida) {
      if (partida.API[ruta]) {
        res.writeHead(200, { "content-type": "application/json" });
        return res.end(JSON.stringify(partida.API[ruta]));
      }
      if (ruta.endsWith("stockfish-18-lite-single.js")) {
        res.writeHead(200, { "content-type": "text/javascript" });
        return res.end(partida.FALSO);
      }
    }
    const f = path.join(RAIZ, ruta === "/" ? "/index.html" : ruta);
    if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": TIPOS[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => srv.listen(puerto, r));
  /* el Chromium del entorno si lo hay: en los contenedores viene preinstalado y
     bajarlo de nuevo no sirve. El primero es un enlace que el entorno mantiene
     apuntando a la versión que trae (en nov-2026, chromium-1243): las rutas con
     número viejo dejaron de existir y `mirar` explotaba pidiendo
     `playwright install`. Se dejan de respaldo por si el enlace no está. */
  const CH = process.env.CHROMIUM_PATH ||
    ["/opt/pw-browsers/chromium", "/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
     "/opt/pw-browsers/chromium/chrome-linux/chrome"]
      .find(p => fs.existsSync(p));
  const b = await chromium.launch(CH ? { executablePath: CH } : {});
  /* `ancho`: para abrir ya en la compu y que el análisis termine ahí, sin
     un cambio de ventana que recalcule todo (revisor de UX, v1.24) */
  const pg = await b.newPage({ viewport: { width: ancho, height: alto }, deviceScaleFactor: 2 });
  pg.on("pageerror", e => console.log("PAGEERROR:", e.message));
  /* LO QUE CAMBIA SIN QUE NADIE TOQUE NADA, QUIETO, DE FÁBRICA (prevención
     del 27-dic; causa A: cada medida de `vigilarQuieto` corría solo en la
     zona donde se la prendió, del 16 al 21-dic una por una). Toda página
     que levanta `abrirApp` —`mirar`, `mono` no, toda maqueta— lleva el
     mismo vigilante prendido desde que carga hasta `cerrar`, sin nombrar
     ninguna pantalla. Lo que pasa en los `VENTANA` ms después de un toque
     es del toque y no se compara: toque es todo lo que hace el arnés (cada
     `evaluate`, clic, tecla, `goto`, cambio de ventana o de tema) y todo
     evento de entrada o scroll en la página. Lo que llega después (el
     motor que contesta, el mes que avanza, la nube, lo que nazca) se
     compara. Mientras corre uno por zona (`vigilarQuieto`) este calla para
     no decir dos veces lo mismo. Al cerrar imprime "quieto, de fábrica" con
     sus OJO. Probado con un salto metido a propósito (grita) y con la
     pantalla de entrada quieta (cero); lo legal, al lado: lo que mueve un
     toque, aunque tarde hasta `VENTANA`, no grita. */
  const VENTANA = 400;
  const fab = { tandas: 0, ojos: [] };
  await pg.exposeBinding("__quietoAviso", (_, o) => {
    if (o === null) fab.tandas++;
    else if (!fab.ojos.includes(o)) fab.ojos.push(o);
  });
  await pg.addInitScript({ content: `window.__crearQuieto = (f) => (${crearQuieto.toString()})(f, o => window.__quietoAviso(o), ${VENTANA});
window.__ultimoToque = performance.now();
window.__toque = () => { window.__ultimoToque = performance.now(); };
for (const ev of ["pointerdown", "pointerup", "pointerover", "click", "keydown", "keyup", "input", "change", "scroll", "wheel", "resize", "focusin"])
  addEventListener(ev, window.__toque, true);
{ const prender = () => { window.__quietoFab = window.__crearQuieto(true); };
  if (document.body) prender(); else addEventListener("DOMContentLoaded", prender); }` });
  {
    const ev0 = pg.evaluate.bind(pg);
    const toque = () => ev0(() => window.__toque && window.__toque()).catch(() => {});
    for (const m of ["evaluate", "click", "fill", "tap", "hover", "press", "type", "check", "selectOption", "setViewportSize", "emulateMedia", "goto", "reload", "dispatchEvent", "focus"]) {
      const orig = pg[m].bind(pg);
      pg[m] = m === "evaluate"
        ? async (...a) => { await toque(); return orig(...a); }
        : async (...a) => { await toque(); const r = await orig(...a); await toque(); return r; };
    }
  }
  const cerrar = async () => {
    console.log("quieto, de fábrica:", JSON.stringify({ tandas: fab.tandas, ojos: fab.ojos.length }), "(ojos = 0)");
    for (const o of fab.ojos.slice(0, 12)) console.log(`OJO: quieto, de fábrica: ${o}`);
    if (fab.ojos.length > 12) console.log(`OJO: quieto, de fábrica: y ${fab.ojos.length - 12} más`);
    await b.close(); srv.close();
  };

  /* SE ENTRA POR LA LISTA, que es como lo usa el usuario, y no pegando el PGN:
     son dos caminos distintos y el del PGN no tiene el JSON del mes, o sea que
     por ahí no aparece el motivo del final. Eso ya escondió un error (v0.63.1). */
  if (partida) {
    await pg.route("https://api.chess.com/**", r =>
      r.fulfill({ status: 200, contentType: "application/json",
                  body: JSON.stringify(partida.API["/api/archives"]) }));
  }
  /* EL ANILLO DE FOCO CON MOUSE (revisor de UX, v1.8; causas A y C): un
     botón que se esconde al tocarlo deja el foco suelto, y si la app lo
     pasa a otro con `.focus()` el anillo de teclado aparece sin que nadie
     haya usado el teclado. Se vigila TODA la sesión y en todo elemento
     —no un botón con nombre—: cada foco que llega con el mouse como última
     entrada y dibuja contorno queda anotado, y `anillosConMouse()` lo lee.
     Lo usan `mirar` y cualquier maqueta que levante la app con esto. Los
     campos de texto no cuentan: ahí el anillo es lo correcto. */
  /* UN SOLO LECTOR DE COLORES PARA TODAS LAS MEDIDAS (revisor de UX, v1.20;
     causa F: un `color-mix` devuelve `color(srgb 0.8 0.79 0.74)` y cada
     medida de contraste tenía su propio parser que lo leía como 0-255, así
     que el contraste de la paleta dio 1). `window.__aRgb(s)` da [r, g, b] en
     0-255 de `rgb()`, `rgba()` o `color(srgb …)`; lo usan `mirar` y
     `amedias`, y lo tiene cualquier maqueta que levante la app con esto. */
  /* LA ESPERA DEL MOTOR DE POSICIONES, FIJA (revisor de UX, v1.23): en la
     app se sortea entre 500 y 1500 ms, y una captura a mitad de "Piensa el
     motor…" cambiaría de una corrida a otra. En el arnés, sin espera: el
     motor falso ya demora lo suyo, como antes de la v1.23. */
  await pg.addInitScript(() => { window.__esperaPos = [0, 0]; });
  /* SIN MOVIMIENTO DE JS EN LAS FOTOS (v1.33): la pieza que pasa de jugada
     y la tira que se centra duran 180 ms, y `mirar` fotografía y mide a
     los 40-150 ms de pasar: en la primera corrida cambiaron 10 capturas y
     la medida de la tira con variante, agarradas en camino. Las de CSS
     quedan como estaban (ya se fotografiaban así). El movimiento se mide
     aparte, prendiéndolo (`mirar`, "el movimiento"). */
  await pg.addInitScript(() => { window.__sinMovimiento = true; });
  await pg.addInitScript(() => {
    window.__aRgb = s => {
      const n = (String(s).match(/-?[\d.]+(e-?\d+)?/g) || [0, 0, 0]).slice(0, 3).map(Number);
      return /^color\(srgb/.test(s) ? n.map(v => v * 255) : n;
    };
  });
  await pg.addInitScript(() => {
    let ultimo = "";
    addEventListener("keydown", () => { ultimo = "tecla"; }, true);
    addEventListener("pointerdown", () => { ultimo = "mouse"; }, true);
    window.__anillos = [];
    addEventListener("focusin", () => setTimeout(() => {
      const el = document.activeElement;
      if (ultimo !== "mouse" || !el || el === document.body || !el.getClientRects().length) return;
      if (el.matches("input:not([type=button]):not([type=checkbox]):not([type=radio]), textarea, select, [contenteditable]")) return;
      let fv = false; try { fv = el.matches(":focus-visible"); } catch (e) { /* navegador viejo */ }
      const cs = getComputedStyle(el);
      if (!fv || cs.outlineStyle === "none" || !(parseFloat(cs.outlineWidth) > 0)) return;
      const n = el.id ? "#" + el.id : el.classList[0] ? "." + el.classList[0] : el.tagName.toLowerCase();
      if (!window.__anillos.includes(n)) window.__anillos.push(n);
    }, 40), true);
  });
  await pg.goto(`http://localhost:${puerto}/index.html`);
  if (partida) {
    await pg.fill("#usuario", usuario || partida.cabPgn("White", "Blancas"));
    await pg.click("#buscar");
    await pg.waitForSelector("#partidas div[data-i]", { timeout: 20000 });
    /* desde la v0.120 tocar la fila ya entra: analiza y pasa a la Partida */
    await pg.click("#partidas div[data-i]");
    try {
      await pg.waitForSelector("#zonaRevision:not(.oculto)", { timeout: 45000 });
    } catch (e) {
      /* si no llega, la foto de lo que quedó y el registro dicen por qué. Sin
         esto lo único que se veía era "Timeout exceeded", que no dice nada. */
      await pg.screenshot({ path: path.join(SALIDA, "atascado.png"), fullPage: true });
      console.log("ATASCADO, mirá capturas/atascado.png. Registro:");
      console.log(await pg.evaluate(() => (window.LOG && window.LOG.texto && window.LOG.texto()) || "sin registro"));
      await cerrar(); process.exit(1);
    }
    await pg.waitForTimeout(800);
  }
  process.once("exit", () => { if (!repetidasDichas) for (const o of capturasRepetidas(SALIDA)) console.log(o); });
  return { pg, salida: SALIDA, cerrar, navegador: b };
}

/* --- MEDIR, que sale más barato que mirar -------------------------------- */

/* Los focos que dibujaron anillo con el mouse como última entrada, desde que
   se abrió la app (ver `abrirApp`). Tiene que ser []. */
export const anillosConMouse = pg => pg.evaluate(() => window.__anillos || []);

/* LO TOCADO QUE ASOMA POR UNA ESQUINA REDONDEADA (v1.27, revisor de UX
   sobre la v1.9.2; causa A: la lista se juzgaba en reposo, nunca con una
   fila apretada). No nombra ningún id: toda caja a la vista con radio y
   `overflow: visible` cuyo primer o último hijo se toca (cursor de mano) se
   prueba apretando ese hijo —el botón abajo sin soltar, y se suelta afuera
   para que no sea un clic—. Si el hijo apretado pinta fondo y su radio en
   esa esquina es menor que el de la caja, el fondo asoma cuadrado: OJO.
   Atrapa cualquier lista, menú o tarjeta de filas, en cualquier pantalla. */
export async function asomaEnEsquinas(pg) {
  const casos = await pg.evaluate(() => {
    const out = [];
    const nom = e => e.id ? "#" + e.id : "." + (e.classList[0] || e.tagName.toLowerCase());
    for (const c of document.querySelectorAll("body *")) {
      const cs = getComputedStyle(c);
      if (!c.getClientRects().length || cs.overflow !== "visible" || parseFloat(cs.borderTopLeftRadius) < 2) continue;
      const hs = [...c.children].filter(h => h.getClientRects().length);
      if (!hs.length) continue;
      for (const [h, cual] of hs.length > 1 ? [[hs[0], "primero"], [hs.at(-1), "último"]] : [[hs[0], "único"]]) {
        if (getComputedStyle(h).cursor !== "pointer") continue;
        const r = h.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        h.dataset.asoma = out.length;
        out.push({ caja: nom(c), cual, x: r.left + r.width / 2, y: r.top + r.height / 2,
                   radio: parseFloat(cs.borderTopLeftRadius) });
      }
    }
    return out;
  });
  const malos = [];
  for (const [i, k] of casos.entries()) {
    await pg.mouse.move(k.x, k.y);
    await pg.mouse.down();
    const v = await pg.evaluate(i => {
      const h = document.querySelector(`[data-asoma="${i}"]`), cs = getComputedStyle(h);
      const pinta = !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor);
      return { pinta, radio: Math.min(parseFloat(cs.borderTopLeftRadius), parseFloat(cs.borderBottomLeftRadius)) };
    }, i);
    /* soltar afuera no es clic, pero arrastra: deja texto seleccionado, y
       las capturas que siguen saldrían pintadas de azul */
    await pg.mouse.move(1, 1);
    await pg.mouse.up();
    await pg.evaluate(() => getSelection().removeAllRanges());
    if (v.pinta && v.radio < k.radio - 1) malos.push(`${k.caja}: el ${k.cual}, apretado, pinta hasta las esquinas`);
  }
  await pg.evaluate(() => document.querySelectorAll("[data-asoma]").forEach(h => delete h.dataset.asoma));
  return [...new Set(malos)];
}

/* LOS BOTONES APAGADOS AL ALCANCE DEL TECLADO (revisor de UX, v1.17; causa
   A): un apagado hecho solo con CSS —opacidad y `pointer-events: none`—
   deja afuera el mouse pero no el Tab y el Enter. Devuelve los botones a la
   vista que se ven apagados (opacidad < 1, propia o heredada) y no tocan con
   el mouse, sin `disabled` ni `aria-disabled`. Tiene que ser []. */
export const apagadosATeclado = pg => pg.evaluate(() => [...document.querySelectorAll("button")].filter(b => {
  if (!b.getClientRects().length || b.disabled || b.getAttribute("aria-disabled") === "true" || b.tabIndex < 0) return false;
  let op = 1; for (let e = b; e && e !== document.body; e = e.parentElement) op *= +getComputedStyle(e).opacity;
  return op < 1 && getComputedStyle(b).pointerEvents === "none";
}).map(b => "#" + (b.id || b.className || b.tagName)));

/* TODO LO QUE SE CLICKEA RESPONDE AL MOUSE Y AL TECLADO (DISENO.md §1.10,
   "Estados"; v1.20). Hasta acá el hover se escribía componente por
   componente y nadie medía cuál quedaba sin: una regla con `#id` que pone
   el fondo le gana a `button:hover`, y así el principal, la paleta de Armar
   o el "cambiar" no respondían. Contra la causa, no contra un botón: en la
   pantalla que esté a la vista (y lo que tenga abierto), todo lo clickeable
   —botones, campos, filas, `[role=button]`, lo que tenga `cursor: pointer`—
   que esté arriba de todo en su centro se pasa con el mouse y se enfoca
   como con Tab, y se compara su estilo (y el de sus hijos y `::before`/
   `::after`) contra el de reposo. Devuelve:
   - `sinHover`: no cambia nada al pasar el mouse.
   - `sinFoco`: se enfoca y no se dibuja nada.
   - `focoAjeno`: se dibuja algo, pero no el contorno de §1.7 (el anillo
     fino del navegador, en lo que no es un control nativo).
   - `sinTeclado`: se clickea y no se llega con Tab, ni vive adentro de
     algo enfocable que lo maneje con flechas (la planilla), ni declara su
     camino de teclado con `data-teclado` (la curva: ← →).
   No cuentan lo elegido (tocarlo no hace nada: `aria-current`, `-checked`,
   `-selected`, y el `aria-pressed` de una elección entre hermanos), lo
   apagado ni el tablero, que tiene sus propias marcas. Un menú abierto sí
   cuenta para el foco y el teclado (tocarlo lo cierra), pero no para el
   hover: abierto ya lleva el fondo del hover. */
export const sinEstados = (pg, espera = 60) => (async () => {
  /* enfocar a mano con el mouse como última entrada lo anotaría como anillo
     dibujado con el mouse (`abrirApp`): esa lista se guarda y se repone */
  const anillos = await pg.evaluate(() => (window.__anillos || []).slice());
  await pg.mouse.move(2, 2);
  await pg.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
  const cs = await pg.evaluate(() => {
    const SEL = "button, a[href], select, summary, input, [role=button], [role=tab], [role=radio], [role=option], [role=menuitem], [tabindex]:not([tabindex='-1'])";
    const vis = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e);
      return r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth &&
        c.visibility !== "hidden" && !e.disabled && e.getAttribute("aria-disabled") !== "true"; };
    const todos = new Set(document.querySelectorAll(SEL));
    for (const e of document.querySelectorAll("body *"))
      if (getComputedStyle(e).cursor === "pointer" && !(e.parentElement && getComputedStyle(e.parentElement).cursor === "pointer")) todos.add(e);
    /* un menú abierto no cuenta como elegido: tocarlo lo cierra (revisor,
       v1.20), y abierto lleva el fondo del hover */
    const elegido = e => e.matches("[aria-current]:not([aria-current=false]), [aria-checked=true], [aria-selected=true]") ||
      e.getAttribute("aria-pressed") === "true" && [...e.parentElement.children].filter(h => h.hasAttribute("aria-pressed")).length > 1;
    const out = [];
    let k = 0;
    for (const e of todos) {
      if (!vis(e) || e.closest("svg") || elegido(e)) continue;
      /* un contenedor enfocable que maneja a sus hijos con flechas (la
         planilla) no se pasa entero: se pasan sus hijos */
      if ([...todos].some(o => o !== e && e.contains(o) && vis(o))) continue;
      const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      const arriba = document.elementFromPoint(x, y);
      if (!arriba || !(e === arriba || e.contains(arriba))) continue;
      e.dataset.estado = ++k;
      const texto = e.matches("input, select") ? (e.getAttribute("aria-label") || e.name || "") : (e.getAttribute("aria-label") || e.textContent || "");
      const nombre = (e.id ? "#" + e.id : e.classList[0] ? "." + e.classList[0] : e.tagName.toLowerCase()) +
        (texto.trim() ? " «" + texto.trim().replace(/\s+/g, " ").slice(0, 14) + "»" : "");
      const campo = e.matches("input:not([type=button]):not([type=checkbox]):not([type=radio]), textarea");
      /* una elección con flechas (radio, pestañas): se llega al elegido con
         Tab y a los demás con ← →, el "tabindex itinerante" */
      const itinerante = e.matches("[role=radio], [role=tab], [role=option], [role=menuitem]") &&
        [...e.parentElement.children].some(h => h.tabIndex >= 0);
      const tecla = e.tabIndex >= 0 || itinerante ||
        !!e.closest("[data-teclado]") || [...todos].some(o => o !== e && o.contains(e) && o.tabIndex >= 0);
      out.push({ k, x, y, nombre, campo, tecla, abierto: e.getAttribute("aria-expanded") === "true" });
    }
    return out;
  });
  const foto = k => pg.evaluate(k => {
    const e = document.querySelector(`[data-estado="${k}"]`);
    const P = ["backgroundColor", "backgroundImage", "color", "borderTopColor", "borderBottomColor", "borderLeftColor",
      "borderBottomStyle", "boxShadow", "textDecorationLine", "opacity", "outlineStyle", "outlineColor", "fill", "stroke", "filter"];
    const s = [];
    for (const x of [e, ...[...e.querySelectorAll("*")].slice(0, 40)]) {
      const c = getComputedStyle(x); s.push(P.map(p => c[p]).join("|"));
      for (const ps of ["::before", "::after"]) { const d = getComputedStyle(x, ps); if (d.content !== "none") s.push(P.map(p => d[p]).join("|")); }
    }
    return s.join("\n");
  }, k);
  /* EL FOCO ES EL DE §1.7, no cualquier cambio (revisor de UX, v1.20; causa
     D: el anillo fino del navegador también "cambia algo"): contorno sólido
     de 2 px en el acento, separado 2 (o -2, hacia adentro). */
  const focoDeSistema = k => pg.evaluate(k => {
    const e = document.querySelector(`[data-estado="${k}"]`), c = getComputedStyle(e);
    const acento = getComputedStyle(document.documentElement).getPropertyValue("--acento").trim();
    const a = window.__aRgb(c.outlineColor).map(Math.round).join(","), h = acento.match(/\w\w/g).map(x => parseInt(x, 16)).join(",");
    return c.outlineStyle === "solid" && c.outlineWidth === "2px" && Math.abs(parseFloat(c.outlineOffset)) === 2 && a === h;
  }, k);
  const sinHover = [], sinFoco = [], sinTeclado = [], focoAjeno = [];
  for (const c of cs) {
    const reposo = await foto(c.k);
    /* abierto, el botón ya lleva el fondo del hover (§1.10): pasar el mouse
       no tiene por qué cambiarlo; que tenga marca lo mide otra cosa */
    if (!c.campo && !c.abierto) {
      await pg.mouse.move(c.x, c.y); await pg.waitForTimeout(espera);
      if (await foto(c.k) === reposo) sinHover.push(c.nombre);
      await pg.mouse.move(2, 2); await pg.waitForTimeout(espera);
    }
    if (!c.tecla) { sinTeclado.push(c.nombre); continue; }
    /* COMO LLEGA EL TECLADO (v1.27): `focusVisible: true` Chrome no lo
       lee, y el foco por código dibuja o no según con qué se tocó lo
       último. Con el mouse como última entrada salían "sin foco" pantallas
       enteras que con Tab lo marcan. Una tecla suelta (Shift no hace nada
       en la app) deja al teclado como última entrada. */
    await pg.keyboard.press("Shift");
    const llego = await pg.evaluate(k => { const e = document.querySelector(`[data-estado="${k}"]`);
      e.focus({ focusVisible: true }); return document.activeElement === e; }, c.k);
    if (llego) {
      await pg.waitForTimeout(espera);
      if (await foto(c.k) === reposo) sinFoco.push(c.nombre);
      else if (!c.campo && !await focoDeSistema(c.k)) focoAjeno.push(c.nombre);
    }
    await pg.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
  }
  await pg.evaluate(a => { document.querySelectorAll("[data-estado]").forEach(e => delete e.dataset.estado);
    window.__anillos = a; }, anillos);
  return { medidos: cs.length, sinHover, sinFoco, sinTeclado, focoAjeno };
})();

/* TODO TEXTO QUE NO ENTRA EN SU CAJA, en cualquier elemento visible: con
   "…" o cortado por un `overflow` que no deja ver el resto (revisor de UX,
   v1.8: la variante B de la Partida salió con su fila de datos rota y nadie
   lo midió; causa F). No mide un id: barre la página entera, y por eso lo
   usan `pantallas()` —contra su línea base, así que solo avisa lo que la
   variante agrega— y `mirar`. `salvo`: lo que se corta a propósito
   (nombres de rivales, aperturas). Un contenedor con scroll no cuenta: ahí
   el resto se alcanza bajando. */
export const recortados = (pg, salvo = "") => pg.evaluate(salvo => [...document.querySelectorAll("body *")].filter(e => {
  if (!e.getClientRects().length || (salvo && e.closest(salvo))) return false;
  if (e.scrollWidth <= e.clientWidth + 1) return false;
  const cs = getComputedStyle(e);
  if (cs.textOverflow === "ellipsis") return true;
  if (!/hidden|clip/.test(cs.overflowX)) return false;
  /* que tenga texto propio, no un envase de cosas que se corren a propósito */
  return [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
}).map(e => (e.id ? "#" + e.id : e.classList[0] ? "." + e.classList[0] : e.tagName.toLowerCase()) +
            " «" + e.textContent.trim().replace(/\s+/g, " ").slice(0, 24) + "»"), salvo);

/* TEXTO APLASTADO (7-dic, el tablero de la hoja): `recortados` mira lo que
   no entra de costado, y esto lo que no entra de alto. Todo elemento visible
   con texto propio cuya caja mide menos que un renglón: pasó con los títulos
   de las tarjetas, que una columna flexible achicó a 0 cuando no entraban
   (en la compu la columna era más alta y no se vio). Un corte a propósito en
   N renglones (`line-clamp`) deja al menos uno y no cuenta. */
export const aplastados = (pg, salvo = "") => pg.evaluate(salvo => [...document.querySelectorAll("body *")].filter(e => {
  if (!e.getClientRects().length || (salvo && e.closest(salvo))) return false;
  if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return false;
  const cs = getComputedStyle(e);
  if (cs.display === "inline" || cs.visibility === "hidden") return false;
  const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
  return e.getBoundingClientRect().height + 1 < Math.min(lh, parseFloat(cs.fontSize) * 1.1);
}).map(e => (e.id ? "#" + e.id : e.classList[0] ? "." + e.classList[0] : e.tagName.toLowerCase()) +
            " «" + e.textContent.trim().replace(/\s+/g, " ").slice(0, 24) + "»"), salvo);

/* TABLERITOS QUE NO SE LEEN (revisor de UX, v1.36.1; causa D: faltaba el
   criterio de que un dibujo chico tiene que poder leerse; a 32 px la casilla
   medía 4 y las piezas eran textura). Todo SVG a la vista con 64 casillas y piezas
   (`<use>` de los dibujos de Cburnett, `cb-` o `mini-`) con casillas de
   menos de 6 px CSS: atrapa la miniatura que venga (Práctica, Lecciones). */
export const tableritos = pg => pg.evaluate(() => [...document.querySelectorAll("svg")].filter(s => {
  /* un tablero, no una pieza suelta (la paleta de Armar): 64 casillas y piezas */
  if (!s.getClientRects().length || !s.querySelector('use[href^="#cb-"], use[href^="#mini-"]') || s.querySelectorAll("rect").length < 64) return false;
  return s.getBoundingClientRect().width / 8 < 6;
}).map(s => (s.closest("[id]") ? "#" + s.closest("[id]").id + " " : "") + "svg " + Math.round(s.getBoundingClientRect().width) + " px"));

/* TEXTO PISADO (revisor de UX, v1.37; causas F y C: el renglón del
   análisis y su barra quedaron encima del título de una pantalla nueva que
   no heredó la regla de esconderlos, y nada medía texto sobre texto). Por
   cada par de renglones de texto a la vista (las cajas de un `Range` sobre
   cada texto) de elementos que no son uno ancestro del otro, y por cada
   `.barra` contra los renglones: si se cruzan más de 2 px en los dos
   sentidos y en ese punto no hay entre los dos nada con fondo opaco (una
   hoja o un aviso que tapa a propósito), es texto pisado. No nombra zonas:
   atrapa el rótulo, aviso, progreso o insignia que caiga sobre otro texto
   en cualquier pantalla. */
export const textoPisado = pg => pg.evaluate(() => {
  const opac = new Map();
  const visible = el => {
    if (opac.has(el)) return opac.get(el);
    const cs = getComputedStyle(el);
    const v = cs.visibility !== "hidden" && parseFloat(cs.opacity) > 0.05 &&
      (!el.parentElement || visible(el.parentElement));
    opac.set(el, v);
    return v;
  };
  const cajas = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: t => t.nodeValue.trim() && t.parentElement && !t.parentElement.closest("script,style,svg,title,option")
      ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
  const r = document.createRange();
  for (let t; (t = w.nextNode());) {
    if (!visible(t.parentElement)) continue;
    r.selectNodeContents(t);
    for (const c of r.getClientRects()) if (c.width > 1 && c.height > 1) cajas.push({ el: t.parentElement, c });
  }
  for (const b of document.querySelectorAll(".barra")) {
    const c = b.getBoundingClientRect();
    if (c.width > 1 && c.height > 0 && visible(b)) cajas.push({ el: b, c, barra: true });
  }
  const opaco = el => { const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
    return m && (m.length < 4 || parseFloat(m[3]) > 0.9) && !(m.length >= 4 && parseFloat(m[3]) === 0); };
  /* `elementsFromPoint` saltea lo que lleva `pointer-events: none` (el
     renglón del análisis lo lleva): mientras se mide, todo cuenta */
  const todo = document.createElement("style");
  todo.textContent = "* { pointer-events: auto !important; }";
  document.head.appendChild(todo);
  const sale = [], vistos = new Set();
  for (let i = 0; i < cajas.length; i++) for (let j = i + 1; j < cajas.length; j++) {
    const A = cajas[i], B = cajas[j];
    if (A.barra && B.barra || A.el === B.el || A.el.contains(B.el) || B.el.contains(A.el)) continue;
    const x0 = Math.max(A.c.left, B.c.left), x1 = Math.min(A.c.right, B.c.right);
    const y0 = Math.max(A.c.top, B.c.top), y1 = Math.min(A.c.bottom, B.c.bottom);
    if (x1 - x0 <= 2 || y1 - y0 <= (A.barra || B.barra ? 0.5 : 2)) continue;
    const px = (x0 + x1) / 2, py = (y0 + y1) / 2;
    if (px < 0 || py < 0 || px > innerWidth || py > innerHeight) continue;
    const pila = document.elementsFromPoint(px, py);
    const ia = pila.findIndex(e => e === A.el || A.el.contains(e) && !e.contains(B.el)),
          ib = pila.findIndex(e => e === B.el || B.el.contains(e) && !e.contains(A.el));
    if (ia < 0 || ib < 0) continue;
    const [arriba, abajo] = ia < ib ? [A, B] : [B, A];
    const tapa = pila.slice(Math.min(ia, ib), Math.max(ia, ib)).some(e => !e.contains(abajo.el) && opaco(e));
    if (tapa) continue;
    const nom = e => (e.id ? "#" + e.id : e.classList[0] ? "." + e.classList[0] : e.tagName.toLowerCase()) +
      (e.classList.contains("barra") ? "" : " «" + e.textContent.trim().replace(/\s+/g, " ").slice(0, 18) + "»");
    const k = nom(arriba.el) + " sobre " + nom(abajo.el);
    if (!vistos.has(k)) { vistos.add(k); sale.push(k); }
  }
  todo.remove();
  return sale;
});

/* UN RÓTULO, UN SENTIDO POR CAPTURA (prevención de la v1.31, revisor de UX;
   causa F: "Pérdida" sola en el cuadro del Mes —peones por jugada— chocaba
   con la "Pérdida" de la tarjeta de la jugada, y se renombró midiendo el
   cuadro sin leer dónde más vivía la palabra). Junta los rótulos a la vista
   —todo elemento cuyo texto propio son una a tres palabras sin cifras: los
   `.et`, los `th`, los `dt`, los renglones chicos— con el número que los
   acompaña (el `th`, el de las celdas de su columna; los demás, el de su
   padre sin el rótulo), le da una clase a cada número (porcentaje, tiempo,
   evaluación con signo, decimal, cuenta) y dice OJO si la misma palabra
   acompaña números de dos clases en la misma captura. Porcentaje y cuenta
   cuentan como uno ("Malas 5" y "Malas 12 %": cuántas y qué parte), y un
   nombre de usuario no es un rótulo. No nombra pantallas:
   atrapa todo rótulo que se repita con otro sentido, en lo que ya está y en
   lo que venga. */
export const rotulosDobles = pg => pg.evaluate(() => {
  const vis = e => e.getClientRects().length && !e.closest(".oculto, [hidden], script, style, svg, option") &&
    getComputedStyle(e).visibility !== "hidden";
  const propio = e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue).join(" ").replace(/\s+/g, " ").trim();
  const clase = t => {
    const m = t.match(/[+−-]?\d+(?:[.,]\d+)?\s*%|\d+:\d\d|[+−-]\d+(?:[.,]\d+)?|[#M]\d+\b|\d+[.,]\d+|\b\d+\b/);
    if (!m) return null;
    const s = m[0];
    return /%/.test(s) ? "porcentaje" : /:/.test(s) ? "tiempo" : /^[+−-]|^[#M]/.test(s) ? "evaluación"
      : /[.,]/.test(s) ? "decimal" : "cuenta";
  };
  const por = {};
  const anotar = (rot, cl, donde) => {
    if (!cl) return;
    const k = rot.toLowerCase();
    ((por[k] ||= { rot, cl: {} }).cl[cl] ||= donde);
  };
  const nom = e => e.id ? "#" + e.id : e.classList[0] ? "." + e.classList[0] : e.tagName.toLowerCase();
  for (const e of document.querySelectorAll("body *")) {
    if (e.children.length > 2 || !vis(e)) continue;
    const rot = propio(e);
    /* un rótulo son palabras comunes: un nombre de usuario ("MewoneX") no */
    if (!rot || rot.length > 24 || !rot.split(" ").every(w => /^[A-ZÁÉÍÓÚÑ]?[a-záéíóúüñ.]+$/.test(w)) || rot.split(" ").length > 3) continue;
    if (e.closest("button, a, select, label, [role=tab], [role=option]")) continue;
    if (e.tagName === "TH") {
      const tabla = e.closest("table"), i = [...e.parentElement.children].indexOf(e);
      if (!tabla || i < 0) continue;
      for (const fila of tabla.querySelectorAll("tbody tr")) {
        const c = fila.children[i];
        if (c && vis(c)) { const cl = clase(c.textContent); if (cl) { anotar(rot, cl, nom(tabla)); break; } }
      }
      continue;
    }
    const p = e.parentElement;
    if (!p || p === document.body || p.textContent.length > 80) continue;
    const resto = p.textContent.replace(rot, " ");
    anotar(rot, clase(resto), nom(p));
  }
  /* cuántas y qué parte de eso ("Malas 5" y "Malas 12 %") son el mismo
     sentido: porcentaje y cuenta van juntos */
  const sentidos = v => new Set(Object.keys(v.cl).map(c => c === "porcentaje" ? "cuenta" : c)).size;
  return Object.values(por).filter(v => sentidos(v) > 1)
    .map(v => `«${v.rot}»: ` + Object.entries(v.cl).map(([c, d]) => `${c} en ${d}`).join(", "));
});

/* NOMBRES ACCESIBLES PEGADOS (7-dic, revisor de UX sobre la variedad; causa
   G): un nombre armado con el `textContent` de un rótulo junta sin espacio lo
   que un vecino le metió adentro ("VariedadCuenta solo en el nivel 8", el
   grupo de pastillas de `pastillasDe`). En todo diálogo o hoja abierta, cada
   control con `aria-label` o con su `<label>`: una minúscula pegada a una
   mayúscula es dos textos juntos. Afuera de los diálogos no mira: ahí hay
   nombres de usuario con mayúsculas al medio. */
export const nombresPegados = pg => pg.evaluate(() => {
  const malos = [];
  for (const d of document.querySelectorAll("dialog[open], [role=dialog]")) {
    if (!d.getClientRects().length) continue;
    for (const e of d.querySelectorAll("[aria-label], select, input, button")) {
      if (!e.getClientRects().length && e.tagName !== "SELECT") continue;
      /* el rótulo sin lo que tiene adentro el propio control (las opciones del select, las pastillas) */
      let n = e.getAttribute("aria-label");
      if (!n && e.labels && e.labels[0]) { const c = e.labels[0].cloneNode(true); c.querySelectorAll("select, input, .ajSeg").forEach(x => x.remove()); n = c.textContent; }
      n = n || "";
      if (/[a-záéíóúñ][A-ZÁÉÍÓÚÑ]/.test(n)) malos.push((e.id ? "#" + e.id : e.className ? "." + String(e.className).split(" ")[0] : e.tagName.toLowerCase()) + " «" + n.trim().slice(0, 40) + "»");
    }
  }
  return [...new Set(malos)];
});

/* LA HOJA QUE SUBE MÁS ALTA QUE LO QUE TIENE (7-dic, revisor de UX sobre el
   tablero; causa A): toda hoja abierta que sube desde abajo —un `dialog`
   abierto, `[role=dialog]` o lo que se pase en `sel`— pegada al borde de
   abajo y no a todo el alto, cuyo alto pasa en más de 48 px al fondo de lo
   que tiene adentro. Un panel de alto completo (arriba en 0) es a propósito y
   no cuenta. Devuelve "selector: N px de más". */
export const hojaDeMas = (pg, sel = "") => pg.evaluate(sel => [...document.querySelectorAll("dialog[open], [role=dialog]" + (sel ? ", " + sel : ""))]
  .filter(e => e.getClientRects().length).map(e => {
    const r = e.getBoundingClientRect();
    if (r.top <= 1 || Math.abs(r.bottom - innerHeight) > 2) return null;
    let fondo = r.top;
    for (const d of e.querySelectorAll("*")) {
      if (![...d.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && !/^(IMG|SVG|BUTTON|INPUT|SELECT)$/i.test(d.tagName)) continue;
      const b = d.getBoundingClientRect(); if (b.height) fondo = Math.max(fondo, b.bottom);
    }
    const sobra = Math.round(r.bottom - fondo - parseFloat(getComputedStyle(e).paddingBottom || 0));
    return sobra > 48 ? (e.id ? "#" + e.id : e.className || e.tagName.toLowerCase()) + ": " + sobra + " px de más" : null;
  }).filter(Boolean), sel);

/* LO QUE EL MOUSE NO ALCANZA (7-dic, revisor de UX sobre el tablero; causa
   C): una caja que scrollea de costado con la barra escondida
   (`scrollbar-width: none`) se desliza con el dedo, pero en la compu queda
   trabada: lo que se pasa del borde no se alcanza. Correrla solo en anchos
   de compu. Devuelve "selector: N px fuera". */
export const trabados = pg => pg.evaluate(() => [...document.querySelectorAll("body *")].filter(e => {
  if (!e.getClientRects().length || e.scrollWidth <= e.clientWidth + 1) return false;
  const cs = getComputedStyle(e);
  return /auto|scroll/.test(cs.overflowX) && cs.scrollbarWidth === "none";
}).map(e => (e.id ? "#" + e.id : e.classList[0] ? "." + e.classList[0] : e.tagName.toLowerCase()) + ": " + (e.scrollWidth - e.clientWidth) + " px fuera"));

/* LO QUE SE ABRE Y SE TAPA A SÍ MISMO (10-dic, revisor de UX sobre la
   prioridad del tablero; causa A: "Mover a…" abierto scrolleaba su caja y
   su propio botón quedaba arriba, fuera de la vista, con la lista para
   cerrarlo escondida). Todo control abierto (`[aria-expanded=true]`) a la
   vista tiene que seguir adentro de la parte visible de cada caja que lo
   contiene y scrollea. Atrapa cualquier plegable o menú que, al abrirse,
   empuje o scrollee fuera de la vista el botón que lo cierra. Devuelve
   "texto del botón: N px tapado". */
export const abiertoTapado = pg => pg.evaluate(() => [...document.querySelectorAll('[aria-expanded="true"]')].filter(e => e.getClientRects().length).map(e => {
  const r = e.getBoundingClientRect();
  for (let p = e.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    const cs = getComputedStyle(p);
    if (!/auto|scroll|hidden/.test(cs.overflowY) || p.scrollHeight <= p.clientHeight + 1) continue;
    const c = p.getBoundingClientRect();
    const fuera = Math.max(c.top - r.top, r.bottom - c.bottom);
    if (fuera > 2) return (e.textContent.trim().slice(0, 24) || e.id || e.tagName.toLowerCase()) + ": " + Math.round(fuera) + " px tapado";
  }
  return null;
}).filter(Boolean));

/* Distancia vertical entre el centro de la MAYÚSCULA de un texto y el centro de
   la tinta de otro elemento. Es la medición que faltó en la v0.91 y mandó
   corregir 8 px que ya estaban bien: la caja del renglón reserva lugar para
   colas y tildes, así que centrar contra ella deja el vecino alto. El `Range`
   devuelve la caja del renglón YA UBICADA, y el canvas da el ascenso real de la
   fuente; nada se deduce del relleno del elemento, que es donde estuvo el error.
   Devuelve cuánto hay que MOVER el elemento: positivo, para abajo. */
export const alinear = (raiz, selTexto, selVecino) => raiz.evaluate(
  ([sT, sV], ) => {
    const cv = document.createElement("canvas").getContext("2d");
    const fuente = el => {
      const cs = getComputedStyle(el);
      return `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    };
    /* la línea de base de un elemento, sin suponer dónde arranca el texto */
    const base = (el, m) => {
      const r = document.createRange(); r.selectNodeContents(el);
      const caja = r.getBoundingClientRect();
      return caja.top + (caja.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2
             + m.fontBoundingBoxAscent;
    };
    const texto = document.querySelector(sT), vecino = document.querySelector(sV);
    if (!texto || !vecino) return { error: `no encontré ${!texto ? sT : sV}` };
    cv.font = fuente(texto);
    const mT = cv.measureText((texto.textContent.trim()[0] || "R").toUpperCase());
    const centroTexto = base(texto, mT) - mT.actualBoundingBoxAscent / 2;
    /* un SVG se mide por su caja; un glifo, por su tinta, que no es lo mismo */
    const svg = vecino.querySelector("svg") || (vecino.tagName === "svg" ? vecino : null);
    let centroVecino;
    if (svg) { const r = svg.getBoundingClientRect(); centroVecino = r.top + r.height / 2; }
    else {
      cv.font = fuente(vecino);
      const mV = cv.measureText(vecino.textContent);
      centroVecino = base(vecino, mV) - (mV.actualBoundingBoxAscent - mV.actualBoundingBoxDescent) / 2;
    }
    return { desvio: +(centroTexto - centroVecino).toFixed(2) };
  }, [selTexto, selVecino]);

/* Qué toca qué adentro de un contenedor. Contesta de un saque las dos preguntas
   que uno va a buscar a la captura —¿algo quedó pegado?, ¿algo quedó
   encimado?—, que es la regla de §10 de mirar los ESPACIOS y no solo lo que se
   cambió. Son ~100 tokens contra los 417 de una pantalla a escala CSS.
   Solo mira elementos que se dibujan y que no son ancestros uno del otro: un
   hijo adentro de su padre se superpone siempre y eso no es una falla. */
export const espacios = async (raiz, selector, minimo = 8, topear = true) => {
  const r = await espaciosCrudos(raiz, selector, minimo, topear);
  const cero = r.error ? [] : await pegadosACero(raiz, selector);
  return cero.length ? { ...r, OJO_pegadosACero: cero } : r;
};
const espaciosCrudos = (raiz, selector, minimo, topear) => raiz.evaluate(
  ([sel, min, topear]) => {
    const cont = document.querySelector(sel);
    if (!cont) return { error: `no encontré ${sel}` };
    /* `data-tira` marca lo que agrega el andamio —los rótulos de cada variante
       y las celdas de la ampliada—. Sin esto, el rótulo pegado a su clon (que
       es a propósito, tiene margen negativo) sale reportado como falla: la
       primera corrida devolvió dos "div ~ div: 0.0px" que no eran nada. Lo que
       se juzga es la pantalla, no la vitrina donde se la exhibe. */
    const nombrar = el => {
      if (el.id) return "#" + el.id;
      const cl = typeof el.className === "string" && el.className.trim();
      if (cl) return el.tagName.toLowerCase() + "." + cl.split(/\s+/)[0];
      const i = [...(el.parentElement?.children || [])].indexOf(el) + 1;
      return el.tagName.toLowerCase() + ":nth-child(" + i + ")";
    };
    const cajas = [...cont.querySelectorAll("*")]
      .filter(el => el.getClientRects().length && getComputedStyle(el).visibility !== "hidden")
      .filter(el => !el.closest("[data-tira]"))
      /* NO SE ENTRA ADENTRO DE UN SVG. Un dibujo tiene sus partes pegadas por
         definición: medir `.revtab` con el tablero adentro devolvió 183
         elementos y una lista de las 64 casillas tocándose entre sí, que es
         ruido puro y tapa el único renglón que importaba. El `<svg>` cuenta
         como una caja y lo de adentro es su contenido, no la pantalla. */
      .filter(el => !el.parentElement?.closest("svg"))
      .map(el => ({ el, r: el.getBoundingClientRect(), id: nombrar(el) }))
      .filter(c => c.r.width > 1 && c.r.height > 1);
    const encimados = [], pegados = [];
    for (let i = 0; i < cajas.length; i++)
      for (let j = i + 1; j < cajas.length; j++) {
        const a = cajas[i], b = cajas[j];
        if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
        const dx = Math.max(b.r.left - a.r.right, a.r.left - b.r.right);
        const dy = Math.max(b.r.top - a.r.bottom, a.r.top - b.r.bottom);
        if (dx < 0 && dy < 0) { encimados.push(`${a.id} × ${b.id}`); continue; }
        /* "pegado" solo entre vecinos de verdad: los que se cruzan en el otro
           eje. Dos cosas en esquinas opuestas están lejos aunque el número dé
           chico en un eje. */
        const luz = dx < 0 ? dy : dy < 0 ? dx : Math.max(dx, dy);
        if ((dx < 0 || dy < 0) && luz >= 0 && luz < min)
          pegados.push(`${a.id} ~ ${b.id}: ${luz.toFixed(1)}px`);
      }
    /* un tope, porque una lista de cien renglones no se lee y además cuesta
       más que la captura que venía a reemplazar */
    const tope = (a, n) => topear && a.length > n ? [...a.slice(0, n), `… y ${a.length - n} más`] : a;
    return { encimados: tope(encimados, 8), pegados: tope(pegados, 8), mirados: cajas.length };
  }, [selector, minimo, topear]);

/* OJO, PEGADOS A CERO (prevención del 10-dic, causa A). Al esconder
   `#capMes` el plegable quedó a 0 px de los selects, y `espacios` lo decía
   entre los `pegados` sin OJO, perdido en el ruido: 0 px entre la etiqueta y
   el valor de un dato es normal, entre dos bloques no. Acá van solo los que
   no pueden ser a propósito: dos HERMANOS uno encima del otro, los dos
   bloques con algo adentro (no renglones de texto sueltos, que toman el aire
   de su interlineado), a menos de medio píxel, y que no sean de una misma
   serie (filas de Ajustes, secciones del Mes: las separa su borde) ni de un
   mismo control (el `summary` y lo que abre, una lista, una tabla). Corre en
   cada captura sobre toda la página (`MEDIDAS_POR_CAPTURA`) y dentro de todo
   `espacios()`: atrapa cualquier aire que dependía de algo que se esconde o
   se muda, en cualquier pantalla, sin nombrar ninguna. En la primera corrida
   sobre toda la app dio 89 capturas de ruido (el título en dos renglones, las
   pestañas sobre su panel, las columnas de la grilla) y se ajustó contra la
   causa: hace falta un control o dibujo en alguno, ninguno con caja propia,
   ninguno un renglón de texto, y que el padre no sea una grilla (la segunda
   corrida dejó 80 de esas tres clases).
   Probada con el caso de vuelta (`#capMes` escondido sin su regla: "div.fila ~ details.quemide"). */
export const pegadosACero = (pg, selector = "body") => pg.evaluate(sel => {
  const raiz = document.querySelector(sel);
  if (!raiz) return [];
  const nombrar = el => {
    if (el.id) return "#" + el.id;
    const cl = typeof el.className === "string" && el.className.trim();
    if (cl) return el.tagName.toLowerCase() + "." + cl.split(/\s+/)[0];
    const i = [...(el.parentElement?.children || [])].indexOf(el) + 1;
    return el.tagName.toLowerCase() + ":nth-child(" + i + ")";
  };
  const bloque = el => /^(block|flex|grid|flow-root|list-item|table)$/.test(getComputedStyle(el).display);
  const serie = p => p.matches("[role=group],[role=radiogroup],[role=tablist],[role=toolbar],[role=list],[role=listbox],ul,ol,table,tbody,thead,tr,details,svg,[data-tira]");
  const seVe = el => el.firstElementChild && (el.textContent.trim() || el.querySelector("svg,img,canvas,input,select,button"));
  const control = el => !!el.querySelector("svg,img,canvas,input,select,button,textarea") || el.matches("button,select,input");
  const caja = el => { const c = getComputedStyle(el);
    return (c.backgroundColor !== "rgba(0, 0, 0, 0)" && c.backgroundColor !== "transparent") || c.backgroundImage !== "none"
      || ["Top", "Bottom"].some(k => parseFloat(c["border" + k + "Width"]) > 0 && c["border" + k + "Style"] !== "none") || c.boxShadow !== "none"; };
  /* un renglón: todo lo de adentro va en línea y entra en un renglón y
     medio (el título en dos líneas, "Santico26 · cambiar"): lo separa su
     interlineado. Un bloque con selects de 44 no lo es. */
  const renglon = el => { const lh = parseFloat(getComputedStyle(el).lineHeight) || parseFloat(getComputedStyle(el).fontSize) * 1.3;
    return [...el.children].every(c => getComputedStyle(c).display.startsWith("inline") || getComputedStyle(c).display === "none")
      && el.getBoundingClientRect().height <= lh * 1.6; };
  const out = [];
  for (const p of [raiz, ...raiz.querySelectorAll("*")]) {
    if (p.children.length < 2 || serie(p) || p.closest("svg,[data-tira]")) continue;
    /* las columnas de una grilla de pantalla se separan por su `gap` y sus
       cajas: 0 entre áreas es la disposición, no un aire perdido */
    if (getComputedStyle(p).display.endsWith("grid")) continue;
    const hs = [...p.children].filter(h => h.getClientRects().length && getComputedStyle(h).visibility !== "hidden"
      && bloque(h) && seVe(h)).map(h => ({ h, r: h.getBoundingClientRect() })).filter(c => c.r.width > 1 && c.r.height > 1);
    for (let i = 0; i < hs.length; i++)
      for (let j = i + 1; j < hs.length; j++) {
        const a = hs[i], b = hs[j];
        if (a.h.tagName === b.h.tagName && a.h.className === b.h.className) continue;
        /* dos renglones de texto (el título en dos líneas, `.l1` y `.l2`)
           toman el aire de su interlineado: hace falta un control o un
           dibujo en alguno para que el 0 sea un bloque contra otro */
        if (!control(a.h) && !control(b.h)) continue;
        if (renglon(a.h) || renglon(b.h)) continue;
        /* una caja con fondo, borde o sombra pegada a otra es a propósito
           (las pestañas sobre su panel, la cabecera sobre su tabla, las
           columnas de una grilla): se ve dónde termina cada una */
        if (caja(a.h) || caja(b.h)) continue;
        const dx = Math.max(b.r.left - a.r.right, a.r.left - b.r.right);
        const dy = Math.max(b.r.top - a.r.bottom, a.r.top - b.r.bottom);
        if (dx < 0 && dy >= 0 && dy < 0.5) out.push(`${nombrar(a.h)} ~ ${nombrar(b.h)}`);
      }
  }
  return out;
}, selector);

/* --- DIBUJAR LAS VARIANTES ----------------------------------------------- */

/* Clona `selector` una vez por variante, le corre `aplicar` a cada clon y
   fotografía todo junto.

   SACA LAS DOS ESCALAS A PROPÓSITO, y la diferencia está medida (v0.91): la de
   escala CSS es para quien programa —157 tokens las seis variantes juntas, o
   sea 26 cada una— y la de 2x es para mandarle al usuario, que es quien la
   tiene que leer en un teléfono. Mandarlas no cuesta nada; mirarlas, sí. Ojo
   con invertirlo: la MISMA tira a 2x sale 627 tokens, más cara que seis
   recortes sueltos. El ahorro es la escala, no la tira.

   `aplicar` corre ADENTRO DEL NAVEGADOR, así que no puede usar variables de
   node: todo lo que necesite viaja en la variante. */
/* LA FOTO DE UN PEDAZO QUE DEJA AFUERA EL ESTADO (revisor de UX, v1.15:
   el foco que se le describió no entraba en el recorte; prevención del
   2-dic). Fotografía `selector` y avisa con OJO si el elemento con foco o
   con el mouse encima —el estado que se quiere mostrar— cae fuera del
   recorte, entero o en parte. Atrapa toda captura de estado, en cualquier
   maqueta: se usa en vez de `locator.screenshot()`. `dentro` limita qué
   foco cuenta (la tira tapa la app: el foco de abajo no es de la foto). */
export async function recorte(pg, selector, ruta, { escala = null, dentro = null } = {}) {
  const fuera = await pg.evaluate(([sel, den]) => {
    const c = document.querySelector(sel); if (!c) return [];
    const q = c.getBoundingClientRect(), out = [];
    /* el foco que se dibuja (el que deja un clic no es un estado de la foto)
       y lo clickeable que tiene el mouse encima */
    const foco = document.activeElement && document.activeElement.matches(":focus-visible") ? document.activeElement : null;
    const hov = [...document.querySelectorAll(":hover")].reverse()
      .find(e => e.matches("button, a[href], input, select, label, [role=tab], [role=button], [tabindex]"));
    for (const [que, e] of [["el foco", foco], ["el mouse", hov]]) {
      if (!e || e === document.body || e === document.documentElement || !e.getClientRects().length) continue;
      if (den && !e.closest(den)) continue;
      if (e.contains(c)) continue;
      const r = e.getBoundingClientRect();
      if (r.left < q.left - 1 || r.right > q.right + 1 || r.top < q.top - 1 || r.bottom > q.bottom + 1)
        out.push(`${que} (${e.id ? "#" + e.id : e.tagName.toLowerCase()}) queda fuera de ${sel}`);
    }
    return out;
  }, [selector, dentro]);
  for (const f of fuera) console.log(`OJO: la captura ${ruta}: ${f}`);
  await pg.locator(selector).screenshot({ path: ruta, ...(escala ? { scale: escala } : {}) });
  return fuera;
}

export async function tira(pg, { selector, variantes, aplicar, nombre, salida,
                                 estilo = "", ampliar = null }) {
  const datos = variantes.map(v => ({ ...v }));
  await pg.evaluate(({ sel, vs, fn, css }) => {
    document.getElementById("tira")?.remove();
    const caja = document.createElement("div");
    caja.id = "tira";
    caja.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:99999;" +
                         "background:Canvas;padding:10px 14px 16px;" +
                         "font:14px system-ui,sans-serif";
    /* EL CLON PIERDE LOS ID, Y CON ELLOS SU CSS. Esta app estila mucho por id
       —`#btnAjustes` trae el redondeado, el borde y el tamaño—, así que un clon
       sin id se dibuja distinto del original: la primera corrida mostró el
       botón CUADRADO cuando en la app es un círculo. Eso no es un detalle del
       andamio, es una decisión tomada mirando algo que no era la pantalla, o
       sea exactamente lo que estas tiras existen para evitar.
       El arreglo es copiar las reglas de `#x` a `.v-x`, recorriendo las hojas
       de estilo de verdad en vez de repetirlas a mano en cada maqueta —que es
       lo que se hizo en la v0.91 y la v0.92, y por eso había que acordarse—.
       Se entra en los @media porque la app tiene reglas de PC y la tira se
       dibuja al ancho del celular: hay que conservar cuál gana. */
    const espejar = (reglas, ids) => {
      let css = "";
      for (const regla of reglas) {
        if (regla.cssRules && regla.conditionText !== undefined) {
          const dentro = espejar(regla.cssRules, ids);
          if (dentro) css += `@media ${regla.conditionText}{${dentro}}`;
          continue;
        }
        if (!regla.selectorText) continue;
        let sel = regla.selectorText, toco = false;
        for (const id of ids) {
          const re = new RegExp("#" + id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\w-])", "g");
          if (re.test(sel)) { sel = sel.replace(re, ".v-" + id); toco = true; }
        }
        if (toco) css += `${sel}{${regla.style.cssText}}`;
        /* LAS ANIDADAS (CSS nesting, desde el 5-dic en estilos-compu.css):
           se escriben adentro de la de afuera, que ya pone el contexto; sin
           esto la tira perdía las reglas del inicio de la compu */
        if (regla.cssRules && regla.cssRules.length) {
          const dentro = espejar(regla.cssRules, ids);
          if (dentro) css += `${sel}{${dentro}}`;
        }
      }
      return css;
    };

    /* EL PRIMER MATCH NO SIRVE: hay selectores que aparecen más de una vez en
       el documento porque la app tiene las dos vistas montadas a la vez y solo
       muestra una. `.metricas` es el caso: la de la vista Mes está primera y
       VACÍA, así que clonarla daba un elemento sin hijos y un error que no
       decía nada ("no puedo leer cloneNode de undefined"). Mordió dos veces en
       la misma tanda. Lo que se quiere maquetar es siempre lo que está EN
       PANTALLA, así que se busca el primero visible y el primero a secas queda
       de reserva por si ninguno lo está. */
    const visibles = [...document.querySelectorAll(sel)];
    const modelo = visibles.find(e => e.getClientRects().length) || visibles[0];
    if (!modelo) throw new Error("no encontré " + sel);
    const correr = new Function("clon", "v", fn);
    const ids = new Set();
    if (modelo.id) ids.add(modelo.id);
    for (const el of modelo.querySelectorAll("[id]")) ids.add(el.id);
    for (const v of vs) {
      const rot = document.createElement("div");
      rot.textContent = v.nombre || v.clave;
      rot.dataset.tira = "rotulo";
      /* NADA DE MARGEN NEGATIVO: estaba en -18 para pegar el rótulo al clon
         cuando el clon es un renglón alto, y con uno bajo —una fila de
         cuadritos chatos— el rótulo le queda ENCIMA. La tira que decide no
         puede tener texto pisado. */
      rot.style.cssText = "font-size:12px;color:#777;margin:14px 0 3px";
      const clon = modelo.cloneNode(true);
      /* los id se duplicarían, y un id repetido rompe todo lo que los busque */
      if (clon.id) { clon.classList.add("v-" + clon.id); clon.removeAttribute("id"); }
      for (const el of clon.querySelectorAll("[id]")) {
        el.dataset.era = el.id;
        el.classList.add("v-" + el.id);
        el.removeAttribute("id");
      }
      correr(clon, v);
      caja.append(rot, clon);
    }
    const est = document.createElement("style");
    est.id = "tira-css";
    est.textContent = espejar([...document.styleSheets].flatMap(h => {
      try { return [...h.cssRules]; } catch (e) { return []; }
    }), [...ids]) + (css || "");
    document.head.append(est);
    document.body.append(caja);
  }, { sel: selector, vs: datos, fn: `(${aplicar})(clon, v)`, css: estilo });
  await pg.waitForTimeout(200);

  const rutas = {};
  const sacar = async (n, escala) => {
    const p = `${salida}/${n}.png`;
    await recorte(pg, "#tira", p, { escala, dentro: "#tira" });
    return p;
  };
  rutas.mirar = await sacar(nombre + "-css", "css");
  rutas.mandar = await sacar(nombre, null);

  /* SE MIDE ACÁ, sobre la tira a tamaño real, y no al final: la ampliada rearma
     todo adentro de celdas de una grilla, y esas cajas son vitrina, no
     pantalla. Midiéndola después salían dos "pegados" que eran las celdas entre
     sí. Lo que se juzga es cómo queda el renglón, que es esto. */
  const medidas = await espacios(pg, "#tira");

  /* la ampliada: cada variante sola y grande, que es donde se ve LA FORMA. A
     tamaño real se decide si entra en el renglón; acá, si el dibujo está bien */
  if (ampliar) {
    await pg.evaluate(({ vs, fn, sel, css }) => {
      const caja = document.getElementById("tira");
      caja.innerHTML = "";
      caja.style.display = "grid";
      caja.style.gridTemplateColumns = `repeat(${Math.min(vs.length, 3)}, 1fr)`;
      caja.style.alignContent = "start";
      const todos = [...document.querySelectorAll(sel)];
      const modelo = todos.find(e => e.getClientRects().length) || todos[0];
      const correr = new Function("clon", "v", fn);
      for (const v of vs) {
        const cel = document.createElement("div");
        cel.style.cssText = "display:grid;place-items:center;gap:6px;padding:10px 0";
        const clon = modelo.cloneNode(true);
        if (clon.id) { clon.classList.add("v-" + clon.id); clon.removeAttribute("id"); }
        for (const el of clon.querySelectorAll("[id]")) {
          el.classList.add("v-" + el.id); el.removeAttribute("id");
        }
        correr(clon, v);
        clon.classList.add("grande");
        const pie = document.createElement("div");
        pie.dataset.tira = "rotulo";
        pie.style.cssText = "font-size:11px;color:#777";
        pie.textContent = v.clave || v.nombre;
        cel.append(clon, pie); caja.append(cel);
      }
      const est = document.createElement("style");
      est.textContent = css;
      document.head.append(est);
    }, { vs: datos, fn: `(${aplicar})(clon, v)`, sel: selector, css: ampliar });
    await pg.waitForTimeout(200);
    rutas.mirarAmpliada = await sacar(nombre + "-grande-css", "css");
    rutas.mandarAmpliada = await sacar(nombre + "-grande", null);
  }

  await pg.evaluate(() => {
    document.getElementById("tira")?.remove();
    document.getElementById("tira-css")?.remove();
  });
  return { ...rutas, ...medidas };
}

/* --- LA PANTALLA ENTERA, que es otro problema ----------------------------- */

/* El estado de la pantalla en un momento: cuánto mide, dónde arranca el tablero
   y qué toca qué. Se usa para la línea base y para cada variante, y la gracia
   es restar una de otra. */
async function medirPantalla(pg, medir) {
  const caja = await pg.evaluate(() => {
    const t = document.getElementById("tablero");
    const r = t && t.getBoundingClientRect();
    return { alto: document.documentElement.scrollHeight,
             tableroArrancaEn: r ? Math.round(r.top + window.scrollY) : 0,
             ladoDelTablero: r ? Math.round(r.width) : null };
  });
  const e = medir ? await espacios(pg, medir, 8, false) : { encimados: [], pegados: [] };
  return { ...caja, ...e };
}

/* La hermana de `tira()` para cuando lo que se decide es la pantalla completa
   —el orden de los bloques, dónde va algo nuevo— y no un renglón.

   POR QUÉ NO SIRVE `tira()` ACÁ, que es lo que se probó primero: (1) no entra
   —una pantalla son 760 px de alto y tres apiladas son 2.280, y la gracia de la
   tira es comparar PEGADO—; (2) no se clona, se reordena: la variante no es una
   copia con algo cambiado sino la misma pantalla en otra configuración; (3)
   necesita datos, porque una pantalla con la tarjeta, la curva y el tablero
   vacíos no deja decidir nada. De (3) salió el refactor de `falso.mjs`.

   Así que esto aplica cada variante sobre la app DE VERDAD, fotografía, deshace
   y sigue. Y compara LADO A LADO, que es como sí entran.

   EL AHORRO ACÁ ES MUCHO MENOR QUE EN LA TIRA, y conviene no engañarse: una
   pantalla a escala CSS son 417 tokens y tres, 1.250, se las junte o no
   —juntarlas no ahorra nada, el ahorro siempre fue la escala—. La pantalla
   completa hay que mirarla igual: el usuario porque es su decisión y quien
   programa porque la regla de recorrer los espacios vive justamente ahí. Lo
   que sí baja es el andamio, y lo que evita mirar de más es `espacios()`, que
   viene medido por variante en el resultado.

   SE COMPONE EN EL NAVEGADOR, sin librerías de imagen: el contenedor no tiene
   ni PIL ni ImageMagick. Las capturas vuelven a entrar como <img> en una página
   aparte y se fotografía esa página. */
/* Los tamaños de compu en que se mira toda pantalla: los dos cortes de la
   app y los dos monitores de verdad (DISENO.md §1.12). Uno solo para
   `pantallas()` y `mirar.mjs`: si se suma un tamaño, se suma acá. */
export const COMPU = [[1000, 800], [1280, 800], [1366, 768], [1920, 1080]];
/* LOS ALTOS DE VENTANA EN QUE SE BARRE LA COMPU (revisor de UX, v1.33.2;
   causa A: el barrido de "pasa del pie" arrancaba en 720 y la notebook con
   el navegador mide 657, así que lo que entraba a 720 y no ahí no salía).
   Uno solo para todo barrido por alto: arranca en el apretado. */
export const ALTOS_COMPU = [657, 680, 720, 760, 800, 840, 880, 920, 960, 1000, 1040, 1080];

/* EL HUECO DEL TABLERO A LO DE SU DERECHA, desde el borde de las casillas y
   no desde la caja del SVG, que lleva 15 de 366 de margen para las
   coordenadas (v1.24; revisor de UX, causa D: el comentario prometía 32 y a
   1920×1080 se veían 43, porque nadie medía desde la casilla). Toma el
   tablero más grande a la vista, en cualquier pantalla, y el elemento más
   cercano a su derecha que comparta alto con las casillas: { hueco, quien }
   o null. `mirar` lo pide en toda pantalla con tablero, a cada ancho de
   compu, y marca OJO si no da 32 ± 2 (§1.5). */
export const huecoTablero = pg => pg.evaluate(() => {
  const [e, r] = [...document.querySelectorAll("svg")].filter(x => x.querySelector("[data-sq]") && x.getClientRects().length)
    .map(x => [x, x.getBoundingClientRect()]).sort((a, b) => b[1].width - a[1].width)[0] || [];
  if (!e) return null;
  const m = r.width * 15 / 366, der = r.right - m, arr = r.top + m, ab = r.bottom - m;
  let min = Infinity, quien = "";
  for (const x of document.body.querySelectorAll("*")) {
    if (x.contains(e) || e.contains(x) || x.closest("svg") || !x.getClientRects().length) continue;
    const cs = getComputedStyle(x);
    if (cs.position === "fixed" || cs.visibility === "hidden" || cs.opacity === "0") continue;
    const b = x.getBoundingClientRect();
    if (!b.width || !b.height || b.bottom <= arr || b.top >= ab || b.left < der - 2) continue;
    if (b.left - der < min) { min = b.left - der;
      quien = x.id ? "#" + x.id : typeof x.className === "string" && x.className ? "." + x.className.split(" ")[0] : x.tagName.toLowerCase(); }
  }
  return min === Infinity ? null : { hueco: Math.round(min), quien };
});

/* LO QUE EL JS UBICA Y NO SE RECALCULÓ (revisor de UX, v1.24; causa A: la
   curva de las tres columnas se calculaba con el Resumen todavía escondido
   y, como toda medida arranca a 412 y después agranda, el cambio de ventana
   la arreglaba antes de que nadie la mirara). Fotografía las cajas a la
   vista de la zona, dispara un `resize` —que vuelve a correr toda ubicación
   por JS— y las vuelve a medir: lo que se mueve estaba viejo, le faltaba
   un disparador. Devuelve hasta cinco "caja antes → después". La usan
   `mirar` (en cada monitor) y `largos.mjs` (al terminar un análisis con la
   ventana ya en la compu). */
export async function layoutViejo(pg, zona) {
  const foto = () => pg.evaluate(z => [...document.querySelectorAll(z)].flatMap(e => [e, ...e.querySelectorAll("*")])
    .filter(e => e.getClientRects().length && !e.closest("svg") && getComputedStyle(e).position !== "fixed")
    .map(e => { const r = e.getBoundingClientRect();
      return `${e.id ? "#" + e.id : e.classList[0] ? "." + e.classList[0] : e.tagName.toLowerCase()} ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}×${Math.round(r.height)}`; }), zona);
  const a = await foto();
  await pg.evaluate(() => dispatchEvent(new Event("resize")));
  await pg.waitForTimeout(200);
  const b = await foto();
  if (a.length !== b.length) return [`cambió la cantidad de cajas (${a.length} → ${b.length})`];
  return a.map((x, i) => x === b[i] ? null : `${x} → ${b[i].split(" ").slice(1).join(" ")}`).filter(Boolean).slice(0, 5);
}

/* TODO TRAMO DE ANCHO DE LA COMPU, leído del CSS (prevención pendiente de
   la v1.31, causa B: se arregló 1920 y de 1110 a 1699 seguía centrado,
   porque se medía solo en los monitores del ítem). Devuelve, ordenados,
   cada corte de @media de 1000 para arriba a los dos lados (c-1 y c) y el
   medio de cada tramo hasta `hasta`. No nombra ningún corte: uno nuevo en
   `src/*.css` entra solo. La usa `mirar` para `vacioALosCostados`. */
export function tramosDeAncho(desde = 1000, hasta = 1920) {
  const src = new URL("../src/", import.meta.url);
  const css = fsSync.readdirSync(src).filter(f => f.endsWith(".css"))
    .map(f => fsSync.readFileSync(new URL(f, src), "utf8")).join("\n");
  const cortes = new Set();
  for (const m of css.matchAll(/@media[^{]*/g))
    for (const c of m[0].matchAll(/(min|max)-width:\s*(\d+)px|width\s*>=\s*(\d+)px/g)) {
      const v = +(c[2] || c[3]); const min = c[1] !== "max";
      const corte = min ? v : v + 1;           // el primer ancho del tramo de arriba
      if (corte >= desde && corte <= hasta) cortes.add(corte);
    }
  const bordes = [...new Set([desde, ...cortes, hasta + 1])].sort((a, b) => a - b);
  const anchos = new Set();
  for (const c of cortes) { anchos.add(c - 1); anchos.add(c); }
  for (let i = 0; i + 1 < bordes.length; i++) anchos.add(Math.round((bordes[i] + bordes[i + 1] - 1) / 2));
  return [...anchos].filter(w => w >= desde - 1 && w <= hasta).sort((a, b) => a - b);
}

/* Cuánto queda vacío a cada lado de lo dibujado, sin contar el riel ni lo
   fijo: { izq, der, util }. La usan `pantallas()` y `mirar`. */
export const vacioALosCostados = pg => pg.evaluate(() => {
  const riel = document.getElementById("navMod");
  const r0 = riel && riel.getClientRects().length && getComputedStyle(riel).position === "fixed" && riel.getBoundingClientRect().height > innerHeight / 2
    ? riel.getBoundingClientRect().right : 0;
  const rs = [...document.body.querySelectorAll("*")]
    .filter(e => e.offsetParent !== null && getComputedStyle(e).position !== "fixed" && !(riel && riel.contains(e)))
    .map(e => e.getBoundingClientRect())
    .filter(r => r.width > 0 && r.height > 0 && r.width < innerWidth * .95 && r.right > 0 && r.top < innerHeight);
  if (!rs.length) return { izq: 0, der: 0, util: innerWidth - r0 };
  return { izq: Math.round(Math.min(...rs.map(r => r.left)) - r0),
           der: Math.round(innerWidth - Math.max(...rs.map(r => r.right))), util: Math.round(innerWidth - r0) };
});

/* LA DISPOSICIÓN DE LO QUE VA EN FILA, en toda la página (prevenciones
   pendientes de APRENDIZAJES.md, 2-dic; revisor de UX, v1.9 y v1.15, causas
   A, D y G). No nombra ningún id: barre todo envase flex o grid a la vista,
   así que atrapa toda fila de controles, tabla o grilla presente o futura,
   en cualquier pantalla y a cualquier ancho. La usan `mirar` (en cada
   monitor y a cada lado de cada corte de @media) y `pantallas()` (contra
   su línea base: solo lo que la variante agrega). Devuelve cinco listas:
   - `renglones`: una fila que pasa de renglón con tanto o más aire entre
     sus renglones que el que la separa de lo siguiente (se lee como dos
     grupos y lo de abajo, pegado al segundo).
   - `huerfano`: en una fila que pasa de renglón, un hijo solo en el último
     renglón y contra otro borde que sus hermanos (Estadísticas sola en un
     tercer renglón, a la derecha).
   - `paso`: controles hermanos del mismo alto en un renglón con huecos que
     difieren entre sí, o del `gap` del envase, en más de 8 px (se mide el
     control, no la celda que lo envuelve: la celda medía lo de la barra).
   - `pegado`: en una tabla o grilla, el texto de una celda alineada a la
     derecha a menos de 32 px del de la siguiente, alineada a la izquierda
     (se lee como una frase). Solo a 1000 o más, donde hay columnas.
   - `cabFila`: el encabezado de una tabla hecha de filas que mide lo mismo
     que una fila (no se distingue).
   - `partido`: un botón con el texto en más de un renglón. */
export const disposicion = pg => pg.evaluate(() => {
  const vis = e => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden" &&
    e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().height > 0;
  const nom = e => e.id ? "#" + e.id : "." + (e.classList[0] || e.tagName.toLowerCase());
  const suelto = e => /absolute|fixed/.test(getComputedStyle(e).position);
  const CONTROL = "button, a[href], input, select, textarea, label, [role=tab], [role=button], [tabindex]";
  /* el control que se ve: el hijo mismo, o el único control adentro de una celda */
  const caja = h => { if (h.matches(CONTROL)) return h.getBoundingClientRect();
    const cs = [...h.querySelectorAll(CONTROL)].filter(vis);
    return cs.length === 1 ? cs[0].getBoundingClientRect() : null; };
  const filasDe = rs => { const out = [];
    for (const r of [...rs].sort((a, b) => a.r.top - b.r.top)) {
      /* mismo renglón si se superponen en vertical más de la mitad del más
         bajo (con `align-items: center` los tops difieren: el separador) */
      const f = out.find(f => Math.min(f[0].r.bottom, r.r.bottom) - Math.max(f[0].r.top, r.r.top) >
        Math.min(f[0].r.height, r.r.height) / 2);
      f ? f.push(r) : out.push([r]); }
    return out.map(f => f.sort((a, b) => a.r.left - b.r.left)); };
  const texto = e => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), out = [];
    for (let n; (n = w.nextNode());) if (n.textContent.trim()) {
      const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect();
      if (r.width) out.push(r); }
    return out.length ? { left: Math.min(...out.map(r => r.left)), right: Math.max(...out.map(r => r.right)) } : null; };
  const renglones = [], huerfano = [], paso = [], pegado = [], cabFila = [];
  for (const p of document.querySelectorAll("body *")) {
    if (p.closest("svg") || !vis(p)) continue;
    const c = getComputedStyle(p);
    if (!/flex|grid/.test(c.display)) continue;
    const hijos = [...p.children].filter(h => vis(h) && !suelto(h)).map(h => ({ h, r: h.getBoundingClientRect() }));
    if (hijos.length < 2) continue;
    const enFila = /flex/.test(c.display) ? !/column/.test(c.flexDirection) : true;
    if (!enFila) continue;
    const fs = filasDe(hijos);
    /* 1 y 1bis: lo que pasa de renglón (flex-wrap: wrap) */
    if (/flex/.test(c.display) && /wrap/.test(c.flexWrap) && fs.length > 1) {
      let entre = Infinity;
      for (let i = 1; i < fs.length; i++)
        entre = Math.min(entre, Math.min(...fs[i].map(x => x.r.top)) - Math.max(...fs[i - 1].map(x => x.r.bottom)));
      const fondo = Math.max(...hijos.map(x => x.r.bottom));
      let sig = null;
      for (let e = p; e && e !== document.body && !sig; e = e.parentElement)
        for (let s = e.nextElementSibling; s && !sig; s = s.nextElementSibling)
          if (vis(s) && !suelto(s) && s.getBoundingClientRect().top >= fondo - 1) sig = s;
      if (sig) { const afuera = sig.getBoundingClientRect().top - fondo;
        if (entre >= afuera && afuera < 24) renglones.push(`${nom(p)}: ${Math.round(entre)} entre renglones, ${Math.round(afuera)} hasta ${nom(sig)}`); }
      const ult = fs.at(-1);
      /* un hijo que ocupa casi todo el renglón está ahí a propósito (un título
         o una lista que baja entera), no quedó solo */
      if (ult.length === 1 && fs[0].length > 1 && Math.abs(ult[0].r.left - fs[0][0].r.left) > 2 &&
          ult[0].r.width < p.getBoundingClientRect().width * .6)
        huerfano.push(`${nom(p)}: ${nom(ult[0].h)} solo en el renglón ${fs.length}, corrido ${Math.round(ult[0].r.left - fs[0][0].r.left)} px`);
    }
    /* 2: el paso entre controles hermanos */
    const gap = parseFloat(c.columnGap) || 0, repartido = /space-|stretch/.test(c.justifyContent) && !/grid/.test(c.display);
    for (const f of fs) {
      const cs = f.map(x => caja(x.h));
      if (cs.length < 2 || cs.some(r => !r)) continue;
      if (cs.some(r => Math.abs(r.height - cs[0].height) > 1)) continue;
      const huecos = cs.slice(1).map((r, i) => r.left - cs[i].right);
      /* huecos enormes son puntas de un renglón (uno a cada lado), no un paso */
      if (huecos.some(h => h < -1 || h > 120)) continue;
      /* un solo hueco grande con los demás (uno o más) iguales al gap es un
         corte de grupo a propósito (el principal empujado a la punta), no
         un paso desparejo */
      const iguales = huecos.filter(h => Math.abs(h - gap) <= 2).length;
      const corte = huecos.length >= 2 && iguales >= 1 && iguales === huecos.length - 1;
      const malo = !corte && (Math.max(...huecos) - Math.min(...huecos) > 8 || (!repartido && huecos.some(h => Math.abs(h - gap) > 8)));
      if (malo) paso.push(`${nom(p)}: huecos ${huecos.map(Math.round).join(", ")} con gap ${Math.round(gap)}`);
    }
  }
  /* 4 y 5: tablas y grillas hechas de filas */
  const tablas = [];
  for (const t of document.querySelectorAll("table")) {
    if (!vis(t)) continue;
    const cab = t.querySelector("thead tr"), filas = [...t.querySelectorAll("tbody tr")].filter(vis);
    if (filas.length) tablas.push({ n: nom(t), cab: cab && vis(cab) ? cab : null, filas });
  }
  for (const l of document.querySelectorAll("body *")) {
    if (l.closest("svg, table") || !vis(l)) continue;
    const gs = [...l.children].filter(h => vis(h) && getComputedStyle(h).display === "grid");
    if (gs.length < 3) continue;
    const cols = getComputedStyle(gs.at(-1)).gridTemplateColumns;
    const mismas = gs.filter(g => getComputedStyle(g).gridTemplateColumns.split(" ").length === cols.split(" ").length);
    if (mismas.length < 3 || cols.split(" ").length < 3) continue;
    const resto = mismas.slice(1), cab = mismas[0].className !== resto[0].className &&
      resto.every(g => g.className === resto[0].className) ? mismas[0] : null;
    tablas.push({ n: nom(l), cab, filas: cab ? resto : mismas });
  }
  for (const { n, cab, filas } of tablas) {
    if (cab && Math.abs(cab.getBoundingClientRect().height - filas[0].getBoundingClientRect().height) < 0.5)
      cabFila.push(`${n}: encabezado y fila de ${Math.round(filas[0].getBoundingClientRect().height)}`);
    if (innerWidth < 1000) continue;
    for (const fila of [cab, ...filas.slice(0, 3)].filter(Boolean)) {
      /* en el orden en que se ven, no el del DOM (la grilla reordena) */
      const cel = [...fila.children].filter(vis).sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
      for (let i = 0; i + 1 < cel.length; i++) {
        const a = getComputedStyle(cel[i]).textAlign, b = getComputedStyle(cel[i + 1]).textAlign;
        if (!/right|end/.test(a) || !/left|start|justify/.test(b)) continue;
        const ta = texto(cel[i]), tb = texto(cel[i + 1]);
        if (ta && tb && tb.left - ta.right < 32 && tb.left - ta.right > -2)
          pegado.push(`${n}: «${cel[i].textContent.trim().slice(0, 12)}» a ${Math.round(tb.left - ta.right)} de «${cel[i + 1].textContent.trim().slice(0, 12)}»`);
      }
    }
  }
  /* 6: un botón con el texto partido en dos renglones (revisor de UX, 2-dic:
     en la C de Posiciones, a 1000, "Nueva / partida"; causa F). Todo botón
     a la vista con texto: si las cajas de su texto caen en más de un
     renglón, OJO. Atrapa cualquier botón, en cualquier pantalla y ancho. */
  const partido = [];
  for (const b of document.querySelectorAll("button")) {
    if (!vis(b) || b.closest("svg")) continue;
    /* solo el botón de UN texto: uno con título y subtítulo (la tarjeta del
       Mes) va en dos renglones a propósito */
    const rs = [], ts = [], w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) if (n.textContent.trim()) ts.push(n);
    if (ts.length !== 1) continue;
    { const g = document.createRange(); g.selectNodeContents(ts[0]); rs.push(...g.getClientRects()); }
    const tops = rs.filter(r => r.width > 1).map(r => r.top).sort((a, c) => a - c)
      .filter((t, i, l) => i === 0 || t - l[i - 1] > 4);
    if (tops.length > 1 && b.textContent.trim().includes(" ")) partido.push(`${nom(b)} «${b.textContent.trim().slice(0, 20)}»`);
  }
  const uno = l => [...new Set(l)];
  return { renglones: uno(renglones), huerfano: uno(huerfano), paso: uno(paso), pegado: uno(pegado), cabFila: uno(cabFila), partido: uno(partido) };
});

/* CADA VARIANTE EN TODOS SUS ESTADOS (revisor de UX, v1.19; causa A, que
   salió once veces en la semana del 5-dic): las variantes de Posiciones se
   dibujaron solo con la partida a mitad —sin menú abierto, vacía, con
   negras ni terminada— y hubo que pedir los demás después. Con
   `estados: [{ clave, nombre?, antes, despues? }]`, cada variante sale en
   cada estado y en cada tamaño, con su línea base y sus medidas propias.
   `antes` y `despues` corren en Node y reciben `pg` (para hacer clic,
   esperar o evaluar): `antes` lleva la app a ese estado y `despues` la
   devuelve; sin `despues`, el `antes` del siguiente estado tiene que
   arrancar de cualquier lado. Como lo que se abre se cierra al cambiar la
   ventana, en cada tamaño se vuelve a llevar al estado (con `deshacer`).
   Devuelve `porEstado[clave]` con lo de siempre, y `juntas`/`mirar` como
   listas, una por estado. Atrapa cualquier tanda de cualquier pantalla: el
   estado que no se dibujó es el que no se pidió, y ahora se pide en una
   línea. Sin `estados`, igual que antes. */
/* LOS ESTADOS DE SIEMPRE, QUE FALTE UNO GRITA (revisor de rumbo, 26-dic;
   causa A, siete veces del 20 al 26-dic pese a dos reglas escritas: v1.58
   la falla tapada por la hoja abierta, v1.60 sin "falló", v1.61 una
   posición y no el recorrido, v1.62.1 el Mes vacío, v1.63 Editar en la
   compu). Toda tanda de `pantallas()` dibuja cada uno de estos estados o lo
   excusa con `sin: { falló: "no baja nada" }`; si no, OJO "falta el estado
   X". Se reconocen por la clave o el nombre del estado (la misma lectura
   que "lo que se baja, también cuando falla", abajo). Y cada modo que
   prende un botón de la pantalla (`[aria-pressed]` o `[role=switch]` a la
   vista al llamar) tiene que tener un estado que nombre su rótulo, o su
   excusa en `sin` con el rótulo como clave. Lo legal, al lado: una
   pantalla sin carga que lo excusa (`sin: { cargando: "…", falló: "…" }`)
   no grita, y una excusa vacía ("") no vale como excusa. Atrapa toda
   maqueta, de cualquier pantalla, también de lo que todavía no existe; sin
   `estados` grita por todos menos el que se dibujó, que no tiene nombre. */
export const ESTADOS_DE_SIEMPRE = [
  { clave: "vacío", re: /vac[ií]|cero|sin datos|nada|ninguna|ningún/ },
  { clave: "cargando", re: /baj|carg|le[ey]end|esquelet|esper|pensando/ },
  { clave: "falló", re: /fall|error|sin red/ },
  { clave: "a mitad", re: /mitad|medio|parcial|empezad/ },
  { clave: "lleno", re: /llen|larg|much|termin|complet/ },
  { clave: "abierto", re: /abiert|abre|men[uú]|hoja|despleg/ },
];
export function estadosQueFaltan(estados, { sin = {}, modos = [] } = {}) {
  const dicen = (estados || []).map(e => `${e.clave} ${e.nombre || ""}`.toLowerCase());
  const excusa = k => typeof sin[k] === "string" && sin[k].trim() !== "";
  const faltan = ESTADOS_DE_SIEMPRE.filter(s => !excusa(s.clave) && !dicen.some(d => s.re.test(d))).map(s => s.clave);
  for (const m of new Set(modos.map(x => x.trim()).filter(Boolean)))
    if (!excusa(m) && !dicen.some(d => d.includes(m.toLowerCase()))) faltan.push(`modo «${m}»`);
  return faltan;
}
const modosALaVista = pg => pg.evaluate(() => [...document.querySelectorAll("[aria-pressed], [role=switch]")]
  .filter(b => b.getClientRects().length && getComputedStyle(b).visibility !== "hidden")
  .map(b => (b.getAttribute("aria-label") || b.textContent || "").trim().replace(/\s+/g, " ").slice(0, 30)));

/* EL ALTO DE LAS FILAS REPETIDAS, IGUAL ENTRE ESTADOS (revisor de UX,
   variantes de la v1.63; causa A: en la C a 1366 los títulos de Mis
   posiciones pasaban a dos y tres renglones al entrar a Editar, y cada
   estado se miró por separado). `altosDeFilas` anota, por cada grupo de
   hermanos visibles de la misma etiqueta y clase (dos o más: una lista, una
   grilla, una tabla), el alto de cada fila, con una llave que es el padre,
   la clase y el principio del texto de la fila (no el índice: así un estado
   vacío y uno lleno no comparan filas distintas). `filasQueCambianDeAlto`
   compara, para cada variante y tamaño, la misma fila en dos estados: OJO
   si cambia más de 1 px. Lo legal, al lado: una fila que suma un renglón
   por un dato propio (un "Lograda" de dos renglones) mide lo mismo en los
   dos estados y no grita; una fila abierta a propósito (`[open]`,
   `[aria-expanded=true]`, adentro o en ella) no se mide; y una fila que
   está en un solo estado no se compara. Atrapa toda fila que gana un
   control al abrir un modo, un hover que suma un botón, una insignia que
   aparece, en toda pantalla. */
export const altosDeFilas = pg => pg.evaluate(() => {
  const out = {};
  const nombre = e => e.id ? "#" + e.id : e.tagName.toLowerCase() + (e.classList.length ? "." + [...e.classList].join(".") : "");
  const visible = e => { const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
  for (const p of document.querySelectorAll("body *")) {
    if (p.closest("svg") || p.children.length < 2 || !visible(p)) continue;
    const grupos = new Map();
    for (const c of p.children) {
      if (!visible(c)) continue;
      const k = c.tagName + "." + [...c.classList].filter(x => !/^(sel|aca|pend|activa?|on|hover|foco)$/.test(x)).sort().join(".");
      (grupos.get(k) || grupos.set(k, []).get(k)).push(c);
    }
    let cam = []; for (let a = p; a && a !== document.body && cam.length < 3; a = a.parentElement) { cam.unshift(nombre(a)); if (a.id) break; }
    for (const [k, l] of grupos) {
      if (l.length < 2) continue;
      const vistos = {};
      for (const c of l) {
        if (c.matches("[open], [aria-expanded=true]") || c.querySelector("[open], [aria-expanded=true]")) continue;
        /* el primer texto propio, sin el de los botones: el control que
           suma un modo no cambia la llave */
        const tw = document.createTreeWalker(c, NodeFilter.SHOW_TEXT, { acceptNode: n =>
          n.textContent.trim() && !n.parentElement.closest("button, [role=button], input, select") ? 1 : 3 });
        const t = ((tw.nextNode() || {}).textContent || "").trim().slice(0, 24);
        const base = cam.join(" > ") + " > " + k + " «" + t + "»";
        vistos[base] = (vistos[base] || 0) + 1;
        out[base + (vistos[base] > 1 ? " #" + vistos[base] : "")] = Math.round(c.getBoundingClientRect().height);
      }
    }
  }
  return out;
});
/* `porEstado`: { estado: { variante: { tamaño: altosDeFilas } } } → renglones OJO */
export function filasQueCambianDeAlto(porEstado, { tope = 6 } = {}) {
  const ojo = [];
  const est = Object.keys(porEstado);
  const vars = new Set(est.flatMap(e => Object.keys(porEstado[e] || {})));
  for (const v of vars) {
    let n = 0;
    const dichas = new Set();
    for (let i = 0; i < est.length; i++) for (let j = i + 1; j < est.length; j++) {
      const A = (porEstado[est[i]] || {})[v] || {}, B = (porEstado[est[j]] || {})[v] || {};
      for (const w of Object.keys(A)) { if (!B[w]) continue;
        for (const [k, a] of Object.entries(A[w])) {
          const b = B[w][k];
          if (b === undefined || Math.abs(a - b) <= 1 || dichas.has(k)) continue;
          dichas.add(k);
          if (n++ < tope) ojo.push(`la variante ${v} a ${w}: ${k} mide ${a} en «${est[i]}» y ${b} en «${est[j]}»`);
        }
      }
    }
    if (n > tope) ojo.push(`la variante ${v}: y ${n - tope} filas más que cambian de alto`);
  }
  return ojo;
}

export async function pantallas(pg, opciones) {
  const { estados = null, nombre, sin = {} } = opciones;
  {
    const faltan = estadosQueFaltan(estados, { sin, modos: await modosALaVista(pg).catch(() => []) });
    for (const f of faltan) console.log(`OJO: ${nombre}: falta el estado ${f} (dibujalo en \`estados\` o excusalo en \`sin: { "${f.replace(/^modo «(.*)»$/, "$1")}": "por qué" }\`)`);
  }
  if (!estados || !estados.length) return pantallasEnUnEstado(pg, opciones);
  /* LO QUE SE BAJA, TAMBIÉN CUANDO FALLA (revisor de UX, v1.60; causa A: la
     gente al lado se dibujó "bajando" y no "falló", y un esqueleto quedaba
     para siempre). Si algún estado es de carga (su clave o nombre dice
     baja, carga, lee o esqueleto) y ninguno es de falla (falla, falló,
     error, sin red), OJO. Lo legal, al lado: una pantalla sin nada que se
     baje no nombra ninguno y no grita; una con los dos, tampoco. Atrapa
     toda zona con carga en segundo plano: el Mes, la nube, la gente, Maia. */
  {
    const dice = e => `${e.clave} ${e.nombre || ""}`.toLowerCase();
    if (estados.some(e => /baj|carg|le[ey]end|esquelet/.test(dice(e))) && !estados.some(e => /fall|error|sin red/.test(dice(e))))
      console.log(`OJO: ${nombre}: hay un estado de carga y ninguno de falla (dibujá "falló" con lo que dice y hace)`);
  }
  const porEstado = {};
  for (const e of estados) {
    await e.antes(pg);
    await pg.waitForTimeout(opciones.espera ?? 250);
    console.log(`— estado ${e.clave}${e.nombre ? " (" + e.nombre + ")" : ""}`);
    porEstado[e.clave] = await pantallasEnUnEstado(pg, { ...opciones, nombre: `${nombre}-${e.clave}`, estado: e });
    if (e.despues) { await e.despues(pg); await pg.waitForTimeout(80); }
  }
  for (const o of filasQueCambianDeAlto(Object.fromEntries(Object.entries(porEstado)
    .map(([k, x]) => [k, Object.fromEntries(x.medidas.map(m => [m.clave, m.altos || {}]))]))))
    console.log(`OJO: ${nombre}: una fila repetida cambia de alto entre estados: ${o}`);
  const l = Object.values(porEstado);
  return { porEstado, sueltas: l.flatMap(x => x.sueltas), juntas: l.map(x => x.juntas),
           mirar: l.map(x => x.mirar), medidas: l.flatMap((x, i) => x.medidas.map(m => ({ ...m, estado: estados[i].clave }))) };
}

async function pantallasEnUnEstado(pg, { variantes, aplicar, deshacer, nombre, salida,
                                      medir = null, espera = 250, navegador = null,
                                      scrollY = 0, anchos = COMPU, estado = null,
                                      cortesOk = ".rival, .cabTit .l2, #yaUsuarioNombre, #partidas, #mesLista",
                                      nuevo = null, masLargo = null }) {
  /* LO NUEVO DE CADA VARIANTE, A LA VISTA EN CADA TAMAÑO (revisor de UX,
     v1.51; causa A: en las variantes de "acá se te fue" el renglón de la B
     no aparecía a 1366 y el de la D quedaba detrás de la pestaña Resumen
     cerrada, y se eligió mirando capturas donde lo que se decidía no
     estaba). Con `nuevo` (un selector, o `v => selector`), OJO si en un
     tamaño o estado ninguno de esos elementos se ve adentro de la ventana
     (sin caja, escondido o fuera). Atrapa toda variante no dibujada en un
     ancho y todo lo nuevo escondido detrás de una pestaña o un menú. */
  const verNuevo = async (v, donde) => {
    if (!nuevo) return;
    const sel = typeof nuevo === "function" ? nuevo(v) : nuevo;
    const ve = await pg.evaluate(sel => [...document.querySelectorAll(sel)].some(e => {
      const r = e.getBoundingClientRect();
      if (r.width < 1 || r.height < 1 || getComputedStyle(e).visibility === "hidden") return false;
      return r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
    }), sel);
    if (!ve) console.log(`OJO: la variante ${v.clave}${estado ? " (" + estado.clave + ")" : ""} a ${donde}: lo nuevo (${sel}) no se ve`);
  };
  /* al cambiar de tamaño se vuelve a llevar la app al estado, entre
     deshacer y aplicar la variante (lo que se abre se cierra al cambiar
     la ventana, igual que la variante) */
  /* UN ESTADO QUE CAMBIA LA VENTANA (27-dic, navegar; causa C: el `antes`
     de la maqueta volvía a 412 y las cuatro capturas "de compu" salieron
     de celu, y nada lo dijo). Si el `antes` deja otra ventana, OJO y se
     vuelve a la del tamaño, con el estado puesto. Lo legal, al lado: un
     `antes` que no toca la ventana no grita. */
  const reestado = async () => { if (!estado) return;
    const v0 = pg.viewportSize();
    if (estado.despues) await estado.despues(pg);
    await estado.antes(pg); await pg.waitForTimeout(espera);
    const v1 = pg.viewportSize();
    if (v1.width !== v0.width || v1.height !== v0.height) {
      console.log(`OJO: ${nombre}: el estado ${estado.clave} cambia la ventana (${v0.width}×${v0.height} → ${v1.width}×${v1.height}); se vuelve a la del tamaño`);
      await pg.setViewportSize(v0); await pg.waitForTimeout(espera);
    } };
  const fs = await import("node:fs");
  const sueltas = [], medidas = [];

  /* LA LÍNEA BASE, y sin esto la medición no sirve para nada en una pantalla
     entera: `.principal` tiene la tira de jugadas, donde los renglones pasan
     POR DEBAJO de los chevrones a propósito, así que salían 12 "encimados" y
     96 "pegados" que ya estaban antes de la variante y tapaban lo único que
     importaba. Lo que se reporta es lo que la variante AGREGA. Y el alto de
     acá es contra el que se compara cuánto empuja cada una. */
  /* LA CAPTURA SIN SUFIJO ES LA DEL CELU (revisor de UX, v1.55; causa C:
     una maqueta abrió la app a 1366 y las capturas "de celu" salieron de
     compu, y el revisor eligió mirándolas). Atrapa toda maqueta que pierda
     el viewport del celu, con cualquier pantalla. */
  { const vp = pg.viewportSize();
    if (!vp || vp.width > 430) console.log(`OJO: ${nombre}: la captura de celu sale a ${vp && vp.width}×${vp && vp.height}, no a 412×760 (abrí la app con el ancho del celu)`); }
  const foto0 = await medirPantalla(pg, medir);
  /* a 386, el ancho de verdad del celu de Juan (`tablaAncha`, arriba) */
  const a386 = async () => { const vp = pg.viewportSize();
    await pg.setViewportSize({ width: 386, height: vp.height });
    await pg.waitForTimeout(espera);
    return vp; };
  let ancha0 = [];
  { const vp = await a386(); await reestado(); ancha0 = await tablaAncha(pg);
    await pg.setViewportSize(vp); await pg.waitForTimeout(espera); await reestado(); }
  /* EL REGISTRO DE MEDIDAS POR CAPTURA (`MEDIDAS_POR_CAPTURA`, abajo), contra
     la línea base y en cada tamaño (prevención del 6-dic, segunda parte:
     cada medida corría solo en la pasada donde nació). Atrapa toda medida
     que se sume al registro, en toda variante y estado, sin nombrarla. */
  const reg0 = {};
  await medirCaptura(pg, "celu", reg0);
  reg0.filas = { celu: await filasDeBotones(pg) };
  /* el texto recortado, también contra la línea base y en cada tamaño */
  const tamanos = anchos.map(t => Array.isArray(t) ? t : [t, 800]);
  const corte0 = { celu: await recortados(pg, cortesOk) };
  /* LO QUE QUEDA FUERA DE LA VENTANA, por tamaño (revisor de UX, 29-nov:
     la A de la navegación cortaba el pie de la Partida a 1366×768 y ninguna
     medida lo decía; causa C). Contra la línea base: solo lo que la
     variante agrega. Atrapa toda variante que sume alto, en toda pantalla. */
  const sobra0 = {}, disp0 = {};
  if (tamanos.length) {
    const vp = pg.viewportSize();
    for (const [w, h] of tamanos) {
      await pg.setViewportSize({ width: w, height: h });
      await pg.waitForTimeout(espera);
      await reestado();
      corte0[w] = await recortados(pg, cortesOk);
      await medirCaptura(pg, w, reg0);
      reg0.filas[w] = await filasDeBotones(pg);
      sobra0[w] = await pg.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      disp0[w] = await disposicion(pg);
    }
    await pg.setViewportSize(vp);
    await pg.waitForTimeout(espera);
    await reestado();
  }
  for (const v of variantes) {
    const cortes = {}, sobra = {}, vacio = {}, disp = {}, reg = {};
    await pg.evaluate(({ fn, v }) => new Function("v", fn)(v),
                      { fn: `(${aplicar})(v)`, v });
    await pg.waitForTimeout(espera);
    /* EL SCROLL SE FIJA ANTES DE CADA FOTO. Sin esto la comparación miente: la
       pantalla queda donde la dejó la navegación, y una variante que pone algo
       ARRIBA —en la cabecera, por ejemplo— sale sin nada a la vista, no porque
       no se vea sino porque la foto empieza más abajo. Pasó con la primera
       tanda del reloj. Y de paso es la pregunta de verdad: ¿se ve esto cuando
       estás mirando el tablero?
       Acepta un número o un SELECTOR, y casi siempre se quiere lo segundo: la
       app es una sola página larga, así que scroll 0 es la pantalla de entrada
       y no la vista que se está decidiendo. Con un selector, ese elemento queda
       arriba de todo, que es como se ve la vista al llegar. */
    await pg.evaluate(y => {
      if (typeof y === "number") return window.scrollTo(0, y);
      const el = document.querySelector(y);
      if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 8);
    }, scrollY);
    await pg.mouse.move(2, 2);
    const base = `${salida}/${nombre}-${v.clave}`;
    await pg.screenshot({ path: base + "-css.png", scale: "css" });
    await verNuevo(v, "celu");
    await pg.screenshot({ path: base + ".png" });
    sueltas.push(base + "-css.png");
    cortes.celu = await recortados(pg, cortesOk);
    await medirCaptura(pg, "celu", reg);
    reg.filas = { celu: await filasDeBotones(pg) };
    reg.altos = estado ? { celu: await altosDeFilas(pg) } : {};
    { const vp = await a386();
      if (deshacer) {
        await pg.evaluate(({ fn, v }) => new Function("v", fn)(v), { fn: `(${deshacer})(v)`, v });
        await pg.waitForTimeout(80); await reestado();
        await pg.evaluate(({ fn, v }) => new Function("v", fn)(v), { fn: `(${aplicar})(v)`, v });
        await pg.waitForTimeout(espera);
      }
      if (masLargo) { await pg.evaluate(({ fn, v }) => new Function("v", fn)(v), { fn: `(${masLargo})(v)`, v }); await pg.waitForTimeout(80); }
      await pg.screenshot({ path: `${base}-386-css.png`, scale: "css" });
      const ancha = (await tablaAncha(pg)).filter(x => !ancha0.includes(x));
      if (ancha.length) console.log(`OJO: la variante ${v.clave}${estado ? " (" + estado.clave + ")" : ""} a 386${masLargo ? " con lo más largo" : ""}: ${ancha.join("; ")}`);
      if (!masLargo && await pg.evaluate(() => [...document.querySelectorAll("table")].some(t => t.getClientRects().length)))
        console.log(`nota: ${nombre}-${v.clave} tiene una tabla y la maqueta no pasó \`masLargo\`: a 386 se midió con sus datos, no con lo más largo`);
      await pg.setViewportSize(vp); await pg.waitForTimeout(espera);
      if (deshacer || masLargo) {
        if (deshacer) await pg.evaluate(({ fn, v }) => new Function("v", fn)(v), { fn: `(${deshacer})(v)`, v });
        await pg.waitForTimeout(80); await reestado();
        await pg.evaluate(({ fn, v }) => new Function("v", fn)(v), { fn: `(${aplicar})(v)`, v });
        await pg.waitForTimeout(espera);
      }
    }
    /* Y EN PC, SIN QUE SE LO PIDAN (revisor de UX, barra de módulos del
       26-nov: la tanda vino solo de celu y la barra abajo no servía a 1280;
       causas B y F de APRENDIZAJES.md). `anchos: []` lo apaga. Son todos
       los tamaños de compu que mide `mirar` (COMPU, arriba), no dos: hasta
       el 28-nov eran 1000 y 1280 a 800 de alto, y la regla del 27-nov pide
       los monitores de verdad (repaso contra la causa, tanda 2). Un número
       suelto es ancho a 800 de alto; un par, [ancho, alto]. */
    if (anchos.length) {
      const vp = pg.viewportSize();
      for (const t of anchos) {
        const [w, h] = Array.isArray(t) ? t : [t, 800];
        await pg.setViewportSize({ width: w, height: h });
        await pg.waitForTimeout(espera);
        /* SE VUELVE A APLICAR EN CADA TAMAÑO (28-nov): lo que se abre (un
           menú) se cierra al cambiar la ventana, y lo que se ubica con la
           medida del momento queda donde estaba; las fotos de compu salían
           con el menú cerrado. Deshacer y aplicar de nuevo es como llega
           el usuario a ese tamaño. */
        if (deshacer) {
          await pg.evaluate(({ fn, v }) => new Function("v", fn)(v), { fn: `(${deshacer})(v)`, v });
          await pg.waitForTimeout(80);
          await reestado();
          await pg.evaluate(({ fn, v }) => new Function("v", fn)(v), { fn: `(${aplicar})(v)`, v });
          await pg.waitForTimeout(espera);
        }
        await pg.screenshot({ path: `${base}-${w}-css.png`, scale: "css" });
        await verNuevo(v, w);
        cortes[w] = await recortados(pg, cortesOk);
        await medirCaptura(pg, w, reg);
        reg.filas[w] = await filasDeBotones(pg);
        if (estado) reg.altos[w] = await altosDeFilas(pg);
        sobra[w] = await pg.evaluate(() => document.documentElement.scrollHeight - innerHeight);
        vacio[w] = await vacioALosCostados(pg);
        disp[w] = await disposicion(pg);
      }
      await pg.setViewportSize(vp);
      await pg.waitForTimeout(espera);
      if (deshacer) {
        await pg.evaluate(({ fn, v }) => new Function("v", fn)(v), { fn: `(${deshacer})(v)`, v });
        await pg.waitForTimeout(80);
        await reestado();
        await pg.evaluate(({ fn, v }) => new Function("v", fn)(v), { fn: `(${aplicar})(v)`, v });
        await pg.waitForTimeout(espera);
      }
    }
    /* CUÁNTO EMPUJA, que en una pantalla de 760 px es la mitad de la decisión:
       algo que se ve lindo pero baja el tablero 44 px puede dejar la navegación
       fuera de la pantalla. Sale gratis y no está en ninguna captura. */
    const m = await medirPantalla(pg, medir);
    const nuevos = (a, b) => {
      const antes = new Map();
      for (const x of b) antes.set(x, (antes.get(x) || 0) + 1);
      return a.filter(x => antes.get(x) ? (antes.set(x, antes.get(x) - 1), false) : true);
    };
    medidas.push({
      clave: v.clave,
      empujaElTablero: m.tableroArrancaEn - foto0.tableroArrancaEn,
      alargaLaPagina: m.alto - foto0.alto,
      ladoDelTablero: m.ladoDelTablero,
      encimaNuevo: nuevos(m.encimados, foto0.encimados),
      pegaNuevo: nuevos(m.pegados, foto0.pegados),
      recortaNuevo: Object.fromEntries(Object.entries(cortes)
        .map(([k, l]) => [k, nuevos(l, corte0[k] || [])]).filter(([, l]) => l.length)),
    });
    medidas.at(-1).altos = reg.altos;
    medidas.at(-1).dejaFuera = Object.fromEntries(Object.entries(sobra)
      .map(([w, x]) => [w, x - (sobra0[w] || 0)]).filter(([, d]) => d > 0));
    /* EL VACÍO A UN COSTADO (revisor de UX, 1-dic; causa D en apariencia:
       la regla de "800 vacíos a 1920" ya estaba en DISENO §2, pero ninguna
       medida de las variantes la miraba, y la A del inicio llegó con un tope
       de 1240 y 576 vacíos a la derecha). En cada tamaño de compu, OJO si más
       del 20 % del ancho útil (sin el riel) queda vacío de un lado. Atrapa
       toda variante topada, centrada o corrida a un costado, en toda pantalla. */
    medidas.at(-1).vacio = vacio;
    for (const [w, x] of Object.entries(vacio))
      for (const lado of ["izq", "der"])
        if (x[lado] > x.util * .2) console.log(`OJO: la variante ${v.clave} deja ${x[lado]} px vacíos a la ${lado === "izq" ? "izquierda" : "derecha"} a ${w} (${Math.round(x[lado] / x.util * 100)} % del ancho útil)`);
    /* la disposición (`disposicion`, arriba): solo lo que la variante agrega */
    medidas.at(-1).disposicion = {};
    for (const [w, d] of Object.entries(disp)) for (const [k, l] of Object.entries(d)) {
      const nuevo = l.filter(x => !(disp0[w] && disp0[w][k].includes(x)));
      if (nuevo.length) { (medidas.at(-1).disposicion[w] = medidas.at(-1).disposicion[w] || {})[k] = nuevo;
        console.log(`OJO: la variante ${v.clave} a ${w}, ${k}: ${nuevo.join("; ")}`); }
    }
    for (const [w, d] of Object.entries(medidas.at(-1).dejaFuera))
      console.log(`OJO: la variante ${v.clave} deja ${d} px más fuera de la ventana a ${w}`);
    for (const [k, l] of Object.entries(medidas.at(-1).recortaNuevo))
      console.log(`OJO: la variante ${v.clave} recorta texto (${k}): ${l.join(", ")}`);
    /* el registro: solo lo que la variante agrega a la línea base */
    medidas.at(-1).registro = {};
    for (const mm of [...MEDIDAS_POR_CAPTURA, { nombre: "filas", dice: "una fila de botones se parte o repite un control" }]) for (const [k, l] of Object.entries(reg[mm.nombre] || {})) {
      const nuevo = nuevos(l, (reg0[mm.nombre] || {})[k] || []);
      if (!nuevo.length) continue;
      ((medidas.at(-1).registro[mm.nombre] = medidas.at(-1).registro[mm.nombre] || {})[k] = nuevo);
      console.log(`OJO: la variante ${v.clave} (${k}): ${mm.dice}: ${nuevo.join(", ")}`);
    }
    if (deshacer)
      await pg.evaluate(({ fn, v }) => new Function("v", fn)(v),
                        { fn: `(${deshacer})(v)`, v });
    await pg.waitForTimeout(80);
  }

  /* la comparación lado a lado, armada con las capturas ya sacadas */
  /* una página aparte para componer. `pg.context().newPage()` NO sirve: la
     página de la app nace de `browser.newPage()`, que se queda con su contexto
     en exclusiva y rechaza una segunda. Por eso `abrirApp` devuelve el
     navegador y se lo pasa acá. */
  /* A TAMAÑO DE LECTURA, NO ACHICADAS (Juan, 28-nov, dos veces: "la
     captura de las variantes tiene baja calidad, no se ve nada"). Hasta acá
     cada captura entraba a 412 de ancho, el del celu, y una pantalla de
     compu de 1366 quedaba a un tercio: ilegible. Ahora cada una va a su
     ancho CSS de verdad, de a dos por fila si es de compu (de a varias si
     es de celu), y la de mandar sale a 2x de las capturas a 2x. Y una
     comparación por cada tamaño de compu (`-juntas-1366`, …), que es donde
     se decide un ítem de compu. */
  const vpBase = pg.viewportSize();
  const componer = async (lista, ancho, dsf, destino) => {
    const hoja = await (navegador || pg.context().browser()).newPage({ deviceScaleFactor: dsf });
    const cols = ancho > 600 ? 2 : Math.max(1, lista.length);
    await hoja.setViewportSize({ width: cols * (ancho + 12) + 12, height: 400 });
    await hoja.setContent(`<body style="margin:0;background:#f6f6f6;font:15px system-ui,sans-serif">` +
      `<div style="display:grid;grid-template-columns:repeat(${cols}, ${ancho}px);gap:12px;padding:12px">` +
      lista.map(x => `<div><div style="padding:4px 2px 6px;color:#333;font-weight:600">${x.rot}</div>` +
        `<img src="data:image/png;base64,${x.b64}" style="width:${ancho}px;display:block;` +
        `outline:1px solid #ccc"></div>`).join("") + `</div></body>`);
    await hoja.waitForTimeout(300);
    await hoja.screenshot({ path: destino + "-css.png", fullPage: true, scale: "css" });
    if (dsf > 1) await hoja.screenshot({ path: destino + ".png", fullPage: true });
    await hoja.close();
  };
  const rot = i => variantes[i].nombre || variantes[i].clave;
  const juntas = `${salida}/${nombre}-juntas`;
  await componer(sueltas.map((f, i) => ({ rot: rot(i),
    b64: fs.readFileSync(f.replace(/-css\.png$/, ".png")).toString("base64") })), vpBase.width, 2, juntas);
  for (const t of anchos) {
    const [w] = Array.isArray(t) ? t : [t];
    await componer(sueltas.map((f, i) => ({ rot: `${rot(i)} · ${w}`,
      b64: fs.readFileSync(f.replace(/-css\.png$/, `-${w}-css.png`)).toString("base64") })), w, 1, `${juntas}-${w}`);
  }

  return { sueltas, juntas: juntas + ".png", mirar: juntas + "-css.png", medidas };
}

/* LAS CAJAS QUE SCROLLEAN DE COSTADO Y ESCONDEN ALGO (v1.24 en largos.mjs;
   desde la v1.29 también acá, para `mirar` en cada pantalla y corte:
   revisor de UX, causa A: la lista del Mes scrolleaba a 1000 con nombres
   normales y la medida corría solo en la pasada de nombres largos). La
   tira de jugadas scrollea a propósito. */
export const costado = pg => pg.evaluate(() => [...document.querySelectorAll("body *")].filter(e => {
  if (!e.getClientRects().length || e.closest("svg, .tira, #tiraSc")) return false;
  const cs = getComputedStyle(e);
  /* una tira que se desliza a propósito (un renglón, sin barra: la de
     jugadas de Posiciones) no esconde nada en el celu; en la compu la mide
     `trabados` (7-dic, al correr esta medida en cada captura) */
  if (cs.whiteSpace === "nowrap" && cs.scrollbarWidth === "none" && /auto|scroll/.test(cs.overflowX)) return false;
  return /auto|scroll|hidden|clip/.test(cs.overflowX) && e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 &&
    ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
}).map(e => `${e.id ? "#" + e.id : e.classList[0] ? "." + e.classList[0] : e.tagName.toLowerCase()} (${e.scrollWidth} en ${e.clientWidth})`));

/* LA TABLA QUE SE ENSANCHA, A 386 CON LO MÁS LARGO (revisor de UX, v1.60;
   causa A: la tabla del explorador sumó dos columnas y se miró solo a 412
   con los datos de la maqueta). Por cada `table` a la vista y cada fila
   hecha con grid de tres celdas con texto o más: OJO si la tabla es más
   ancha que su caja o que la ventana, y si en un renglón el texto de dos
   celdas vecinas queda a menos de 8 px (medido sobre el texto, no sobre la
   celda: un número alineado a la derecha pegado al de al lado se lee como
   una sola cifra). Lo legal, al lado: una tabla que entra con 8 px o más
   entre textos no grita; una celda vacía o con "—" corto tampoco, porque
   se mide solo donde las dos tienen texto. `pantallas()` la corre a 386 en
   cada variante, después de `masLargo` (el dato más largo que la maqueta
   sabe poner: `exd8=Q+`, conteos de tres cifras; se deshace con `deshacer`
   o con el estado). Atrapa toda tabla o fila
   que crece de costado, en cualquier pantalla. */
export const tablaAncha = pg => pg.evaluate(() => {
  const out = [];
  const nombre = e => e.id ? "#" + e.id : e.classList[0] ? "." + e.classList[0] : e.tagName.toLowerCase();
  const textoDe = c => {
    if (!c.textContent.trim()) return null;
    const r = document.createRange(); r.selectNodeContents(c);
    const b = r.getBoundingClientRect();
    return b.width ? b : null;
  };
  const filas = [];
  for (const t of document.querySelectorAll("table")) {
    if (!t.getClientRects().length || getComputedStyle(t).visibility === "hidden") continue;
    const caja = t.parentElement, rt = t.getBoundingClientRect();
    if (rt.width > caja.clientWidth + 1 || rt.right > innerWidth + 1)
      out.push(`${nombre(t)}: ${Math.round(rt.width)} px en ${caja.clientWidth} (ventana ${innerWidth})`);
    for (const tr of t.rows) filas.push([nombre(t), [...tr.cells]]);
  }
  for (const g of document.querySelectorAll("body *")) {
    if (g.closest("table, svg") || !g.getClientRects().length) continue;
    if (getComputedStyle(g).display !== "grid") continue;
    const cs = [...g.children].filter(c => c.getClientRects().length && c.textContent.trim());
    if (cs.length >= 3) filas.push([nombre(g), cs]);
  }
  for (const [n, cs] of filas) {
    for (let i = 0; i + 1 < cs.length; i++) {
      const a = textoDe(cs[i]), b = textoDe(cs[i + 1]);
      if (!a || !b || a.bottom <= b.top || b.bottom <= a.top) continue;
      const gap = Math.round(b.left - a.right);
      if (gap < 8) out.push(`${n}: «${cs[i].textContent.trim().slice(0, 12)}» y «${cs[i + 1].textContent.trim().slice(0, 12)}» a ${gap} px`);
    }
  }
  return [...new Set(out)];
});

/* LO QUE RESERVA RENGLONES NO SE PASA (v1.30; revisor de UX, causas A y C:
   la reserva de la explicación se midió en un solo elemento y con los
   datos de prueba). Toda regla de la hoja de estilos con `min-height` en
   `lh` —renglones guardados para un texto que cambia, para que lo de abajo
   no salte— cuyo `@media` valga ahora: cada elemento a la vista que la
   cumpla, con `min-height` en 0 un instante, no puede medir más que lo
   reservado. No nombra ids: atrapa toda reserva de hoy o de mañana, en el
   estado y el ancho de cada captura. Las de `em` no: son pisos de un
   ícono o un renglón (`.cGrupo`), no una reserva de texto. */
export const reservaPasada = pg => pg.evaluate(() => {
  const sels = new Set();
  const rec = (l, vale) => { for (const r of l) {
    const v = vale && (!r.media || matchMedia(r.media.mediaText).matches);
    /* "1lh": entre el 1 y la l no hay límite de palabra, así que \blh no
       matcheaba nada y la medida daba {} siempre (se vio probándola) */
    if (v && r.style && /\dlh\b/.test(r.style.minHeight)) sels.add(r.selectorText);
    if (r.cssRules) rec(r.cssRules, v);
  } };
  for (const sh of document.styleSheets) { try { rec(sh.cssRules, true); } catch (e) { /* de otro origen */ } }
  const out = [];
  for (const sel of sels) for (const e of document.querySelectorAll(sel)) {
    if (!e.getClientRects().length || out.some(o => o.e === e)) continue;
    /* lo reservado, con un clon vacío al lado: el `min-height` calculado
       vuelve como `calc(…)` y no en píxeles (la primera versión daba NaN y
       no comparaba nada; se probó con una tarjeta crecida a propósito) */
    const vacio = e.cloneNode(false);   /* con su id: la regla puede ser por id */
    e.after(vacio);
    const res = vacio.getBoundingClientRect().height;
    vacio.remove();
    const antes = e.style.minHeight; e.style.minHeight = "0";
    const nat = e.getBoundingClientRect().height; e.style.minHeight = antes;
    if (res && nat > res + 1) out.push({ e, t: `#${e.id || e.classList[0]} (${Math.round(nat)} de ${Math.round(res)})` });
  }
  return out.map(o => o.t);
});

/* EL AVISO NO TAPA LO QUE HAY ABAJO (revisor de UX, v1.28; causa A: se
   miró el botón quieto y no lo que aparece al tocarlo, y el aviso de
   "Copiado" tapaba el final de Posiciones en el celu y caía sobre el
   tablero en la compu). En cualquier pantalla y estado: se muestra un aviso
   de prueba con `window.avisar`, se lista con qué se cruza su caja —todo
   botón a la vista, las casillas de un tablero, todo `[aria-live]` con
   texto (un desenlace, un estado)— y se borra. [] es que no tapa nada.
   Atrapa todo aviso de hoy o de mañana contra lo que haya abajo. */
/* QUÉ BOTÓN DISPARA CADA AVISO (prevención del 23-dic, revisor de UX,
   aviso de la compu; causa D, y causa A al revés: se medía con un texto de
   prueba que no sale nunca y desde ningún botón). Cada entrada: el botón
   (o la fila) que lo dispara, todos los textos que puede decir ahí (el más
   largo es el que se mide) y si lleva botón adentro. `npm test` exige que
   todo texto que `src/` le pasa a `avisar(` esté en esta tabla: un aviso
   nuevo sin su botón no pasa. Lo dinámico (el nombre de una variante, a lo
   sumo 12 letras) va con su peor caso. */
export const AVISOS_DE_BOTON = [
  { boton: "#partidas div[data-i]", accion: true, textos: ["Esperá que termine el mes", "Esperá que termine la otra"] },
  { boton: "#partidas div[data-i]", accion: false, textos: ["Las partidas de Kingofthehil no se analizan todavía."] },
  { boton: "#usarPgn", accion: true, textos: ["Esperá que termine el mes", "Esperá que termine la otra"] },
  { boton: "#analizarMes", accion: true, textos: ["Esperá que termine el mes", "Esperá que termine la otra"] },
  { boton: "#seguirMes", accion: true, textos: ["Esperá que termine el mes", "Esperá que termine la otra"] },
  { boton: "#tarjetaMes", accion: true, textos: ["Esperá que termine el mes", "Esperá que termine la otra"] },
  { boton: "#instalarApp", accion: false, textos: ["Instalala desde el menú ⋮ › Instalar aplicación"] },
  { boton: "#posNota", accion: false, textos: ["Sin micrófono: la nota se escribe."] },
  { boton: "#posAnalizar", accion: true, textos: ["Esperá que termine el mes", "Analizando para el profe", "Esperá que termine el análisis"] },
  { boton: "#posProfe", accion: true, textos: ["Analizando para el profe"] },
  { boton: "#posProfe", accion: false, textos: ["No se pudo copiar: el navegador no lo deja", "La partida cambió mientras analizaba: tocá de nuevo"] },
  { boton: "#misPos .posGuardada", accion: false, textos: ["No se pudo abrir esa posición"] },
  /* v1.63: borrar una fila (con su título más largo) y empezar de nuevo encima de una a medias */
  { boton: "#misPos .misX", accion: true, textos: ["Borraste «Sacar tablas con negras · Defensa siciliana Najdorf»"] },
  { boton: "#misInicial", accion: true, textos: ["Empezaste de cero"] },
  { boton: "#posInicial", accion: true, textos: ["Empezaste de cero"] },
  { boton: "#armJugar", accion: true, textos: ["Empezaste de cero"] },
  { boton: "#revProfe", accion: false, textos: ["No se pudo copiar: el navegador no lo deja"] },
  { boton: "#revProfeCab", accion: false, textos: ["No se pudo copiar: el navegador no lo deja"] },
  /* el toque de antes de que arranque el módulo: cualquier botón */
  { boton: "button", accion: false, textos: ["La app todavía está arrancando: probá de nuevo en un momento."] },
];

/* Además de lo de arriba (lo que el aviso tapa), cada aviso disparado con su
   texto más largo y desde su botón a la vista: OJO si su caja, con 8 px de
   aire, cruza ese botón (el que contesta un toque no tapa lo tocado). Lo
   legal, al lado: un aviso que cae lejos de su botón, o un botón que en esa
   pantalla no se ve, no grita; "button" (el toque de antes de arrancar) se
   mide solo contra lo que tapa, no contra cada botón. Atrapa todo lugar
   futuro del aviso, toda hoja o tooltip que conteste a un toque. */
export const avisoTapa = pg => pg.evaluate(tabla => {
  if (!window.avisar) return [];
  const a = document.getElementById("aviso");
  const estaba = a && !a.classList.contains("oculto");
  if (estaba) return [];
  const vis0 = e => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden" && !e.closest(".oculto");
  const largo = ts => ts.reduce((x, y) => y.length > x.length ? y : x, "");
  const propios = [];
  const presentes = tabla.filter(f => f.boton !== "button" && [...document.querySelectorAll(f.boton)].some(vis0));
  const accionFalsa = { texto: "Parar", hacer: () => {} };
  for (const f of presentes) {
    const t = largo(f.textos);
    window.avisar(t, f.accion ? accionFalsa : undefined);
    const r = a.getBoundingClientRect();
    for (const b of document.querySelectorAll(f.boton)) {
      if (!vis0(b)) continue;
      const q = b.getBoundingClientRect();
      if (q.width && q.height && q.left < r.right + 8 && q.right > r.left - 8 && q.top < r.bottom + 8 && q.bottom > r.top - 8) {
        propios.push(`${f.boton} (su aviso «${t.slice(0, 24)}…» a menos de 8 px)`); break;
      }
    }
    window.borrarAviso();
  }
  /* lo que tapa, con el más largo que esta pantalla puede disparar */
  const todos = presentes.length ? presentes : tabla.filter(f => f.boton === "button");
  const peor = todos.reduce((x, f) => { const t = largo(f.textos); return t.length + (f.accion ? 6 : 0) > x.n ? { t, acc: f.accion, n: t.length + (f.accion ? 6 : 0) } : x; }, { t: "", acc: false, n: -1 });
  window.avisar(peor.t, peor.acc ? accionFalsa : undefined);
  const r = a.getBoundingClientRect();
  const cruza = e => { const q = e.getBoundingClientRect();
    return q.width > 0 && q.height > 0 && q.left < r.right - 1 && q.right > r.left + 1 && q.top < r.bottom - 1 && q.bottom > r.top + 1; };
  const vis = e => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden" && !e.closest(".oculto");
  const nom = e => e.id ? "#" + e.id : (e.className && typeof e.className === "string" ? "." + e.className.split(" ")[0] : e.tagName.toLowerCase());
  const out = [];
  for (const e of document.querySelectorAll("button, svg.tab [data-sq], [aria-live]")) {
    if (a.contains(e) || e === a || !vis(e) || !cruza(e)) continue;
    if (e.matches("[aria-live]") && !e.textContent.trim()) continue;
    out.push(e.matches("[data-sq]") ? "el tablero" : nom(e));
  }
  window.borrarAviso();
  return [...new Set([...propios, ...out])];
}, AVISOS_DE_BOTON);

/* --- las cuatro del revisor de UX sobre la v1.22 (prevenciones del 3-dic) --- */

/* EL HOVER NO COPIA LA MARCA DE LO ELEGIDO (causa F: la planilla quedó con
   dos subrayados en el mismo renglón, el del mouse y el de "estás acá"). No
   nombra ninguna lista: todo lo elegido a la vista (`.sel`, `aria-pressed`,
   `aria-current`, `aria-selected`, `aria-checked`) que tiene hermanos de su
   misma clase es una lista o una tabla. Se compara qué dibuja la marca de lo
   elegido (lo elegido contra un hermano en reposo) con qué dibuja el hover
   (el hermano en reposo contra el mismo con `:hover` forzado por CDP, él y
   sus ancestros hasta la lista, como lo pone el mouse de verdad). Cada
   diferencia se lleva a un TIPO de marca —fondo (de la misma familia de color), subrayado, sombra adentro
   abajo/arriba/al costado, anillo, borde de un lado—; el color del texto y
   el peso no cuentan, que cambian con todo. Devuelve, por lista, los tipos
   de cada una y los que comparten (`comun`): es el mouse diciendo "acá
   estás" sobre otra fila. Atrapa toda lista o tabla nueva, en cualquier
   pantalla y estado. */
export async function hoverComoElegido(pg) {
  const listas = await pg.evaluate(() => {
    const ELEG = ".sel, [aria-pressed=true], [aria-current]:not([aria-current=false]), [aria-selected=true], [aria-checked=true]";
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
    const clase = e => [...e.classList].find(c => c !== "sel") || "";
    const out = [];
    let k = 0;
    for (const e of document.querySelectorAll(ELEG)) {
      if (!vis(e) || e.closest("svg")) continue;
      const lista = e.parentElement && (e.parentElement.parentElement || e.parentElement);
      if (!lista) continue;
      const c = clase(e);
      const h = [...lista.querySelectorAll(e.tagName)].find(x => x !== e && clase(x) === c && vis(x) &&
        !x.matches(ELEG) && !x.disabled && !x.contains(e) && !e.contains(x));
      if (!h) continue;
      const conId = e.parentElement.closest("[id]");
      const nombre = `${conId ? "#" + conId.id + " " : ""}${e.tagName.toLowerCase()}${c ? "." + c : ""}`;
      if (out.some(o => o.nombre === nombre)) continue;   // una por lista
      e.dataset.hovE = ++k; h.dataset.hovH = k;
      for (let a = h; a && a !== lista; a = a.parentElement) a.dataset.hovA = (a.dataset.hovA ? a.dataset.hovA + " " : "") + k;
      out.push({ k, nombre });
    }
    return out;
  });
  if (!listas.length) return [];
  /* la foto de lo que dibuja una marca: el elemento, sus hijos y sus ::before/::after */
  const foto = sel => pg.evaluate(sel => {
    const e = document.querySelector(sel);
    const P = ["backgroundColor", "backgroundImage", "boxShadow", "textDecorationLine",
      ...["Top", "Right", "Bottom", "Left"].flatMap(l => [`border${l}Color`, `border${l}Width`, `border${l}Style`])];
    const s = [];
    for (const x of [e, ...[...e.querySelectorAll("*")].slice(0, 30)])
      for (const ps of [null, "::before", "::after"]) {
        const c = getComputedStyle(x, ps);
        if (ps && c.content === "none") { s.push(null); continue; }
        s.push(Object.fromEntries(P.map(p => [p, c[p]])));
      }
    return s;
  }, sel);
  /* qué tipos de marca aparecen al pasar de `a` a `b` (se lee lo de `b`) */
  const LADO = { Top: "arriba", Right: "derecha", Bottom: "abajo", Left: "izquierda" };
  /* DOS FONDOS SON LA MISMA MARCA SI SON DE LA MISMA FAMILIA: el de la
     planilla de la v0.82 era el 10 % contra el 20 % del mismo color, y en la
     captura se veían iguales. Uno teñido (el 14 % del acento de lo elegido)
     contra uno gris (el `--elevada` del hover, DISENO.md §1.10) son dos
     marcas: el color dice cuál es la elegida a cualquier intensidad. Familia:
     los dos casi grises (croma < 6 de 255) o el mismo tono (menos de 40°). */
  const rgb = c => (String(c).match(/-?[\d.]+(e-?\d+)?/g) || [0, 0, 0]).slice(0, 3).map(Number)
    .map(v => /^color\(srgb/.test(c) ? v * 255 : v);
  const tono = c => { const [r, g, b] = rgb(c), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m;
    const h = !d ? 0 : M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return { croma: d, h: (h * 60 + 360) % 360 }; };
  const familia = (c1, c2) => { const a = tono(c1), b = tono(c2);
    if (a.croma < 6 || b.croma < 6) return a.croma < 6 && b.croma < 6;
    const dh = Math.abs(a.h - b.h); return Math.min(dh, 360 - dh) < 40; };
  const tipos = (a, b) => {
    const t = new Set();
    b.forEach((y, i) => {
      const x = a[i];
      if (!y || !x) return;
      if (x.backgroundColor !== y.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(y.backgroundColor))
        t.add("fondo " + y.backgroundColor);
      if (x.backgroundImage !== y.backgroundImage && y.backgroundImage !== "none") t.add("fondo con imagen");
      if (x.textDecorationLine !== y.textDecorationLine && /underline/.test(y.textDecorationLine)) t.add("subrayado");
      if (x.boxShadow !== y.boxShadow && y.boxShadow !== "none")
        for (const sh of y.boxShadow.split(/,(?![^(]*\))/)) {
          const [dx = 0, dy = 0, , sp = 0] = (sh.replace(/rgba?\([^)]*\)|color\([^)]*\)/g, "").match(/-?[\d.]+px/g) || []).map(parseFloat);
          if (!/inset/.test(sh)) t.add("sombra afuera");
          else if (dy < 0) t.add("sombra adentro abajo");
          else if (dy > 0) t.add("sombra adentro arriba");
          else if (dx) t.add("sombra adentro al costado");
          else if (sp) t.add("anillo adentro");
        }
      for (const l of Object.keys(LADO))
        if ((x[`border${l}Color`] !== y[`border${l}Color`] || x[`border${l}Width`] !== y[`border${l}Width`] ||
             x[`border${l}Style`] !== y[`border${l}Style`]) && y[`border${l}Style`] !== "none" && parseFloat(y[`border${l}Width`]) > 0)
          t.add("borde " + LADO[l]);
    });
    return t;
  };
  const cdp = await pg.context().newCDPSession(pg);
  await cdp.send("DOM.enable"); await cdp.send("CSS.enable");
  const out = [];
  try {
    for (const { k, nombre } of listas) {
      const reposo = await foto(`[data-hov-h="${k}"]`);
      const marca = tipos(reposo, await foto(`[data-hov-e="${k}"]`));
      const { root } = await cdp.send("DOM.getDocument", { depth: 0 });
      const { nodeIds } = await cdp.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: `[data-hov-a~="${k}"]` });
      for (const nodeId of nodeIds) await cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: ["hover"] });
      const hover = tipos(reposo, await foto(`[data-hov-h="${k}"]`));
      for (const nodeId of nodeIds) await cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: [] });
      const igual = (x, y) => x === y || x.startsWith("fondo ") && y.startsWith("fondo ") && familia(x.slice(6), y.slice(6));
      const corto = l => [...new Set([...l].map(x => x.startsWith("fondo ") ? (tono(x.slice(6)).croma < 6 ? "fondo gris" : "fondo teñido") : x))];
      out.push({ nombre, marca: corto(marca), hover: corto(hover),
        comun: corto([...hover].filter(x => [...marca].some(y => igual(x, y)))) });
    }
  } finally {
    await pg.evaluate(() => document.querySelectorAll("[data-hov-e], [data-hov-h], [data-hov-a]").forEach(e => {
      delete e.dataset.hovE; delete e.dataset.hovH; delete e.dataset.hovA; }));
    await cdp.detach();
  }
  return out;
}

/* ESTIRADO (causa B: las variantes de 1920 contestaron solo la pregunta del
   ítem, y en una fila el número quedaba lejísimo de lo que cuenta). En toda
   la página, cada texto que es un número (con signo, decimales, % o
   minutos) contra el texto con letras más cercano EN SU MISMO RENGLÓN —su
   rótulo, o la jugada en la planilla—, medido sobre la tinta (un `Range`, no
   la caja de la celda, que en una tabla estirada llega hasta el otro). Si el
   más cercano queda a más de `tope` px (el hueco más grande del camino, si
   en el medio hay otros números), se lee como dos cosas sueltas.
   Renglón: centros a menos de medio alto y altos parecidos (así el número
   grande de un cuadrito no se junta con el rótulo chico de otro), y en el
   medio del hueco algo de los dos (la fila, una celda), no otra pieza de la
   pantalla: el número de la barra no es de la planilla. No nombra
   ninguna tabla: atrapa toda fila o grilla que se estire en un monitor, en
   cualquier pantalla. */
export const estirados = (pg, tope = 240) => pg.evaluate(tope => {
  const NUM = /^[+\-−±]?\d+([.,:]\d+)*\s*[%″']?$/, LETRA = /\p{L}/u;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n => n.textContent.trim() ? 1 : 3 });
  const textos = [];
  for (let n; (n = w.nextNode());) {
    const p = n.parentElement;
    if (!p || p.closest("svg, script, style") || getComputedStyle(p).visibility === "hidden") continue;
    const rg = document.createRange(); rg.selectNodeContents(n);
    const r = rg.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) continue;
    const t = n.textContent.trim().replace(/\s+/g, " ");
    textos.push({ t, r, p, num: NUM.test(t), letra: LETRA.test(t) });
  }
  const nom = e => e.id ? "#" + e.id : "." + (e.classList[0] || e.tagName.toLowerCase());
  const out = new Set();
  for (const a of textos.filter(x => x.num)) {
    const cy = (a.r.top + a.r.bottom) / 2;
    const fila = textos.filter(b => { const h = Math.min(a.r.height, b.r.height), H = Math.max(a.r.height, b.r.height);
      return Math.abs((b.r.top + b.r.bottom) / 2 - cy) <= h / 2 && H <= h * 1.6; }).sort((x, y) => x.r.left - y.r.left);
    /* hacia cada lado, hasta el primer texto con letras; lo que cuenta es el
       hueco más grande del camino (en una tabla de dos columnas de números,
       el de la segunda llega a su rótulo pasando por el de la primera) */
    const k = fila.indexOf(a);
    let mejor = null;
    for (const paso of [-1, 1]) {
      let hueco = 0, prev = a;
      for (let j = k + paso; j >= 0 && j < fila.length; j += paso) {
        const b = fila[j];
        hueco = Math.max(hueco, paso < 0 ? prev.r.left - b.r.right : b.r.left - prev.r.right);
        if (b.letra) { if (!mejor || hueco < mejor.g) mejor = { b, g: hueco }; break; }
        prev = b;
      }
    }
    if (!mejor || mejor.g <= tope) continue;
    /* y que el hueco sea de los dos: en el medio del camino tiene que haber
       algo suyo (una celda o la fila que los tiene a los dos), no otra pieza
       de la pantalla (el tablero entre el número de la barra y la planilla) */
    const [i, d] = a.r.left < mejor.b.r.left ? [a, mejor.b] : [mejor.b, a];
    const arriba = document.elementFromPoint((i.r.right + d.r.left) / 2, cy);
    let comun = a.p; while (comun && !comun.contains(mejor.b.p)) comun = comun.parentElement;
    const suyo = arriba && (arriba.contains(a.p) || arriba.contains(mejor.b.p) ||
      arriba.parentElement === comun || arriba.parentElement && arriba.parentElement.parentElement === comun);
    if (suyo) out.add(`${nom(mejor.b.p)} «${mejor.b.t.slice(0, 16)}» … ${nom(a.p)} «${a.t}» (${Math.round(mejor.g)})`);
  }
  return [...out].slice(0, 8);
}, tope);

/* QUIETO AL ENCADENAR (causa A: el salto de las tres mejores se midió con
   la alternativa que trae el arnés, de un renglón, y probando una sola). En
   `zona`, todo grupo de hermanos que se tocan en serie —clickeables a la
   vista con la misma clase bajo el mismo dueño con id: las tres mejores, la
   planilla, la tira, las pastillas, los botones de pasar, y los que vengan—
   se toca uno por uno (hasta `cuantos`, repartidos) y después de cada toque,
   ya quieto, se mide el rectángulo del dueño del grupo y el del tablero. Si
   cambia entre un toque y el siguiente, lo que el dedo iba a tocar ya no
   está ahí: OJO. El primer toque puede abrir algo (una variante); lo que se
   compara es lo que queda DESPUÉS de cada uno. No cuentan lo que abre o
   conmuta otra cosa (pestañas, menús, `aria-controls`), los campos ni lo de
   adentro del tablero o la curva (svg). Devuelve { grupos, mueven }. */
export async function quietoAlEncadenar(pg, zona, { cuantos = 4 } = {}) {
  const grupos = await pg.evaluate(z => {
    const raiz = document.querySelector(z);
    if (!raiz) return [];
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== "hidden"; };
    const TOCA = "button, [role=button], [role=option], [role=radio], [data-i], [data-v], [data-uci]";
    const tocable = e => e.matches(TOCA) ||
      getComputedStyle(e).cursor === "pointer" && !(e.parentElement && getComputedStyle(e.parentElement).cursor === "pointer");
    const NO = "svg *, [role=tab], [aria-controls], [aria-haspopup], [aria-expanded], :disabled, input, select, textarea, a[href], summary";
    const clase = e => [...e.classList].find(c => c !== "sel") || "";
    const g = {};
    for (const e of raiz.querySelectorAll("*")) {
      if (!vis(e) || e.matches(NO) || !tocable(e)) continue;
      /* un tocable adentro de otro (lo de adentro de una fila) es el mismo toque */
      const padre = e.parentElement.closest(TOCA);
      if (padre && raiz.contains(padre)) continue;
      const duenio = e.parentElement.closest("[id]");
      if (!duenio) continue;
      const sel = `${e.tagName.toLowerCase()}${clase(e) ? "." + CSS.escape(clase(e)) : ""}`;
      (g[`#${duenio.id} ${sel}`] ||= { duenio: duenio.id, sel, n: 0 }).n++;
    }
    return Object.entries(g).filter(([, v]) => v.n > 1).map(([nombre, v]) => ({ nombre, ...v }));
  }, zona);
  const medir = d => pg.evaluate(([z, d]) => {
    const r4 = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); };
    const tab = [...document.querySelectorAll(z + " svg")].find(v => v.querySelector("[data-sq]") && v.getClientRects().length);
    return JSON.stringify({ grupo: r4(document.getElementById(d)), tablero: r4(tab) });
  }, [zona, d]);
  /* después de un toque, hasta que dos lecturas seguidas den lo mismo (el
     motor de mentira demora 400 lo que no es de la partida) */
  const quieto = async d => {
    await pg.waitForTimeout(450);
    let a = await medir(d);
    for (let t = 0; t < 12; t++) { await pg.waitForTimeout(120); const b = await medir(d); if (a === b) return b; a = b; }
    return a;
  };
  const mueven = [];
  for (const gr of grupos) {
    const idx = gr.n <= cuantos ? [...Array(gr.n).keys()]
      : [...new Set([...Array(cuantos).keys()].map(i => Math.round(i * (gr.n - 1) / (cuantos - 1))))];
    const lecturas = [];
    for (const i of idx) {
      const ok = await pg.evaluate(([d, s, i]) => {
        const v = [...document.querySelectorAll(`#${CSS.escape(d)} ${s}`)].filter(e => e.getClientRects().length && !e.disabled);
        if (!v[i]) return false;
        v[i].click(); return true;
      }, [gr.duenio, gr.sel, i]);
      if (ok) lecturas.push([i, await quieto(gr.duenio)]);
    }
    for (let k = 1; k < lecturas.length; k++) if (lecturas[k][1] !== lecturas[k - 1][1]) {
      const a = JSON.parse(lecturas[k - 1][1]), b = JSON.parse(lecturas[k][1]);
      const que = ["grupo", "tablero"].filter(q => JSON.stringify(a[q]) !== JSON.stringify(b[q]))
        .map(q => `${q} ${JSON.stringify(a[q])} → ${JSON.stringify(b[q])}`);
      mueven.push(`${gr.nombre}, del toque ${lecturas[k - 1][0] + 1} al ${lecturas[k][0] + 1}: ${que.join(", ")}`);
      break;
    }
  }
  return { grupos: grupos.map(g => `${g.nombre} (${g.n})`), mueven };
}

/* LO QUE CAMBIA SIN QUE NADIE TOQUE NADA, QUIETO (revisor de rumbo, 12-dic;
   causa A tres veces en una semana: la barra en vivo en la v1.41, la barra
   de una pendiente al encadenar en la v1.43, la última partida que empujaba
   la fila en la v1.44, y cada prevención midió solo su zona). Mientras corre
   algo solo (la última partida, el análisis del mes, lo que llegue de la
   nube), un `MutationObserver` sobre el documento: después de cada tanda de
   cambios, con dos cuadros quietos y sin animaciones, se mide la caja de
   todo lo que está a la vista y se compara con la medida anterior. OJO si
   algo que NO es lo que cambió (ni está adentro de lo que cambió) se corre
   más de 4 px, o si un texto que cambió salta más de 24 px. De lo que se
   corre junto se nombra solo el de más afuera. No sabe de ninguna pantalla:
   atrapa todo lo que se actualice solo, también lo que nazca.
   `vigilarQuieto(pg)` lo prende; `leerQuieto(pg)` lo apaga y devuelve
   { tandas, ojos }. Se prende DESPUÉS del toque que arranca el trabajo:
   lo que mueve el toque no es "solo". */
/* el corazón de las dos, una sola función: corre en la página (va como
   texto en un `addInitScript` de `abrirApp`, como `window.__crearQuieto`).
   `fabrica`: el que prende `abrirApp` solo (abajo). */
const crearQuieto = (fabrica, avisar, VENTANA) => {
  const ids = new WeakMap(); let n = 0;
  const id = e => { if (!ids.has(e)) ids.set(e, ++n); return ids.get(e); };
  const nombre = e => {
    const c = [...e.classList].filter(x => x !== "sel").slice(0, 2).map(x => "." + x).join("");
    const t = (e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 24);
    return `${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""}${c}${t ? ` «${t}»` : ""}`;
  };
  const medir = () => {
    const m = new Map();
    for (const e of document.querySelectorAll("body *")) {
      if (e.closest("svg") && e.tagName.toLowerCase() !== "svg") continue;
      const r = e.getBoundingClientRect();
      if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
      if (getComputedStyle(e).visibility === "hidden") continue;
      m.set(e, { x: r.left, y: r.top });
    }
    return m;
  };
  const q = { tandas: 0, ojos: [], antes: medir(), tocados: new Set(), timer: 0, anchos: new WeakMap() };
  /* el de fábrica: no dice nada mientras uno por zona mira lo mismo, y lo
     que pasa dentro de la ventana de un toque es del toque: se mide de nuevo
     y no se compara */
  const delToque = () => fabrica && (window.__quieto || performance.now() - window.__ultimoToque < VENTANA);
  const comparar = () => {
    if (document.getAnimations().some(a => a.playState === "running")) { q.timer = requestAnimationFrame(() => requestAnimationFrame(comparar)); return; }
    const ahora = medir(), tocados = [...q.tocados].filter(t => t.isConnected);
    q.tocados = new Set();
    if (delToque()) { q.antes = ahora; return; }
    q.tandas++; if (fabrica) avisar(null);
    const n0 = q.ojos.length;
    const adentro = e => tocados.some(t => t === e || t.contains(e));
    const corridos = [];
    for (const [e, a] of ahora) {
      const b = q.antes.get(e); if (!b) continue;
      const dx = a.x - b.x, dy = a.y - b.y, d = Math.max(Math.abs(dx), Math.abs(dy));
      if (adentro(e)) {
        if (d > 24 && tocados.includes(e) && e.textContent.trim()) q.ojos.push(`un texto que cambió salta ${Math.round(d)} px: ${nombre(e)}`);
        continue;
      }
      if (d > 4) corridos.push([e, dx, dy]);
    }
    /* de lo que se corre junto, el de más afuera */
    const set = new Map(corridos.map(([e, dx, dy]) => [e, [dx, dy]]));
    for (const [e, dx, dy] of corridos) {
      const p = e.parentElement && set.get(e.parentElement);
      if (p && Math.abs(p[0] - dx) < 1 && Math.abs(p[1] - dy) < 1) continue;
      /* las dos cifras con palabras (26-dic: "0,106 px" se leyó como un
         decimal, 0,1 px, y era 106 px para abajo; en castellano la coma es
         la del decimal) */
      const txt = `se corre ${Math.round(dy)} px en vertical y ${Math.round(dx)} en horizontal sin que nadie toque nada: ${nombre(e)}`;
      if (!q.ojos.includes(txt)) q.ojos.push(txt);
    }
    /* UN CONTADOR QUE NO TIEMBLA (20-dic, de la prevención de la v1.46: el
       "Analizando N de M" cambiaba de ancho con cada cifra). Todo texto con
       números que cambió solo: si su ancho cambia en dos tandas seguidas,
       tiembla. Pasar de 9 a 10 una vez está bien; con cifras de ancho
       variable cambia casi siempre. Atrapa todo contador que corra solo,
       en cualquier pantalla donde esto esté prendido. */
    for (const t of tocados) {
      if (!/\d/.test(t.textContent || "") || !t.getClientRects().length) continue;
      const w = Math.round(t.getBoundingClientRect().width * 2) / 2;
      const h = q.anchos.get(t);
      if (h && h.w !== w) {
        h.cambios++;
        if (h.cambios >= 2 && !h.dicho) { h.dicho = true; q.ojos.push(`un contador tiembla (cambia de ancho en dos cuentas seguidas): ${nombre(t)}`); }
      } else if (h) h.cambios = 0;
      q.anchos.set(t, { w, cambios: h ? h.cambios : 0, dicho: h && h.dicho });
    }
    q.antes = ahora;
    if (fabrica) for (const o of q.ojos.slice(n0)) avisar(o);
  };
  q.comparar = comparar;
  q.obs = new MutationObserver(ms => {
    for (const m of ms) {
      const t = m.target.nodeType === 1 ? m.target : m.target.parentElement;
      if (t) q.tocados.add(t);
      for (const a of m.addedNodes) if (a.nodeType === 1) q.tocados.add(a);
    }
    cancelAnimationFrame(q.timer);
    q.timer = requestAnimationFrame(() => requestAnimationFrame(comparar));
  });
  q.obs.observe(document.body, { attributes: true, childList: true, subtree: true, characterData: true });
  return q;
};
export const vigilarQuieto = pg => pg.evaluate(() => {
  if (window.__quieto) window.__quieto.obs.disconnect();
  window.__quieto = window.__crearQuieto(false);
});
export const leerQuieto = pg => pg.evaluate(async () => {
  const q = window.__quieto; if (!q) return { tandas: 0, ojos: [] };
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  q.obs.disconnect(); cancelAnimationFrame(q.timer);
  /* lo que quedó sin comparar porque una animación seguía corriendo (la
     barra que se acomoda con cada cifra en vivo: 17-dic, la medida dio 0
     tandas) se compara al final, con las animaciones ya quietas */
  if (q.tocados.size) {
    for (let t = 0; t < 30 && document.getAnimations().some(a => a.playState === "running"); t++)
      await new Promise(r => setTimeout(r, 50));
    const corre = () => document.getAnimations().some(a => a.playState === "running");
    if (!corre()) q.comparar();
  }
  /* suelto: el de fábrica vuelve a mirar */
  window.__quieto = null;
  return { tandas: q.tandas, ojos: q.ojos.slice(0, 12), mas: Math.max(0, q.ojos.length - 12) };
});

/* DOS FLECHAS DE LA APP QUE TERMINAN EN LA MISMA CASILLA (revisor de UX,
   v1.38; causa A: la pista que retoma ponía su punta verde sobre la azul
   de la jugada del motor y se miró solo que nada se moviera). En todo
   tablero a la vista, las flechas (`data-flecha`, de `dibujar`) con el
   mismo destino. Atrapa la jugada contra la mejor, la probada contra la
   mejor y toda flecha que se sume, en toda pantalla. */
export const flechasEncimadas = pg => pg.evaluate(() => {
  const out = [];
  for (const t of document.querySelectorAll("svg.tab")) {
    if (!t.getClientRects().length || t.closest(".oculto")) continue;
    const fl = [...t.querySelectorAll("[data-flecha]")].map(g => g.dataset.flecha);
    const por = {};
    for (const u of fl) (por[u.slice(2, 4)] = por[u.slice(2, 4)] || []).push(u);
    const id = t.parentElement && t.parentElement.id ? "#" + t.parentElement.id : "tablero";
    for (const [sq, l] of Object.entries(por)) if (l.length > 1) out.push(`${id}: ${l.join(" y ")} en ${sq}`);
  }
  return out;
});
/* EL REGISTRO DE MEDIDAS POR CAPTURA (prevención del 6-dic, revisión del
   criterio; causa A, repetida ~12 veces en una semana): cada medida corría
   solo en la pasada donde nació (`costado` con nombres largos, `reservaPasada`
   en una tarjeta, el aviso quieto, lo fijo con el scroll arriba). Las que
   barren la página entera sin pedir nada viven acá, y `medirCaptura` las
   corre todas en cada captura de `mirar` (`foto` y `fotoM`), en el estado y
   el ancho que tenga. `compu: true` es solo desde 761 (lo que pasa con mouse).
   Una medida nueva que toma solo `pg` entra acá o a `MEDIDAS_APARTE` con su
   porqué: `npm test` (estaticos, "toda medida en el registro") no deja otra.
   Desde la segunda parte (8-dic) corren también en `largos.mjs` (cada
   pantalla con los nombres de 25 letras, a cada tamaño) y en `pantallas()`
   (cada variante y estado, contra su línea base). */
/* UNA HOJA QUE CAMBIA EL TABLERO NO LO TAPA (revisor de UX, v1.54; causa
   A: la de Posiciones nunca tuvo el tope de alto de la v1.27 y entraba de
   casualidad con cuatro filas; con la quinta tapó 21 px a 760). Por cada
   hoja abierta (`[role=dialog]` a la vista) que no lleva velo
   (`data-velo`) ni cuelga de su botón (la compu, con `style.top`), con un
   tablero a la vista detrás: tiene que arrancar 8 o más debajo del tablero
   con sus letras, salvo en su mínimo de 180, donde vuelve el velo a
   propósito. Atrapa toda hoja que crezca una fila, la de la Partida, la de
   Posiciones y las que vengan, sin nombrar ninguna. */
export const hojaTapaTablero = pg => pg.evaluate(() => {
  const ve = e => { const r = e.getBoundingClientRect(); return r.height > 100 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(e).visibility !== "hidden"; };
  const tableros = [...document.querySelectorAll('#tablero, [id$="Tablero"]')].filter(ve);
  const out = [];
  for (const h of document.querySelectorAll("[role=dialog]")) {
    if (!h.getClientRects().length || h.hasAttribute("data-velo") || h.style.top) continue;
    const r = h.getBoundingClientRect();
    if (r.height <= 181) continue;
    for (const t of tableros) {
      const b = t.getBoundingClientRect().bottom;
      if (b < innerHeight && r.top < b + 8 - 0.5) out.push(`#${h.id} arranca en ${Math.round(r.top)} con #${t.id} hasta ${Math.round(b)}`);
    }
  }
  return out;
});
/* TEXTO POR DEBAJO DE 4,5, MEDIDO SOBRE LO PINTADO (v1.56; pasada de
   accesibilidad del 4-dic, causa B: `DISENO.md` §1 pide 4,5 para texto y
   3 para íconos, y la jugada del rival —texto, apagado con `opacity`— daba
   2,9 sin que ninguna medida lo dijera: el contraste se medía en la paleta,
   token contra token, y la opacidad y el fondo de verdad no entraban). Todo
   elemento a la vista con texto propio: su color con su alfa y la opacidad
   de cada antepasado, contra el primer fondo opaco de atrás (los fondos con
   alfa se mezclan encima). 3:1 desde 24 px, o 18,66 px en negrita; 4,5 si
   no. Afuera lo que WCAG exime: lo desactivado (`disabled`, `aria-disabled`,
   `.inerte`) y los `placeholder` (tienen su medida, pendiente). Atrapa todo
   texto apagado con opacidad, todo color de categoría usado como texto y
   todo texto sobre una superficie más clara, en toda pantalla y ancho. */
export const textoSinContraste = pg => pg.evaluate(() => {
  const rgb = s => window.__aRgb(s);
  const alfa = s => { const m = String(s).match(/\/\s*([\d.]+)\)|rgba\([^)]*,\s*([\d.]+)\)/); return m ? +(m[1] || m[2]) : 1; };
  const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const sobre = (c, a, f) => c.map((v, i) => v * a + f[i] * (1 - a));
  /* lo que está pintado atrás, en el centro del texto: la pila de
     `elementsFromPoint` desde el texto hacia abajo, no solo sus antepasados
     (el número de la barra de evaluación cae sobre una hermana) */
  const fondoDe = e => {
    const r = e.getBoundingClientRect(), capas = [];
    /* medio afuera de la ventana: `elementsFromPoint` no ve nada ahí */
    const cy = r.top + r.height / 2, cx = r.left + r.width / 2;
    if (cy < 0 || cy >= innerHeight || cx < 0 || cx >= innerWidth) return null;
    const pila = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    const desde = pila.indexOf(e);
    /* con `pointer-events: none` el texto no está en la pila: lo de atrás
       es la pila entera, sin lo que tenga adentro */
    /* si no está y sí recibe el puntero, lo tapa otra caja (un velo, una
       cabecera fija): eso no es contraste, lo mide "tablero tapado" */
    if (desde < 0 && getComputedStyle(e).pointerEvents !== "none") return null;
    const abajo = desde >= 0 ? pila.slice(desde) : pila.filter(n => !e.contains(n));
    /* lo de atrás todavía en una transición (la barra que crece): la foto
       quieta lo mide en la próxima */
    if (anims.some(t => abajo.includes(t))) return null;
    if (!abajo.length) for (let n = e; n && n.nodeType === 1; n = n.parentElement) abajo.push(n);
    for (const n of abajo) {
      if (n.closest("svg") && n.tagName.toLowerCase() !== "svg") continue;
      const bg = getComputedStyle(n).backgroundColor, a = alfa(bg);
      if (a > 0) { capas.push([rgb(bg), a]); if (a >= 1) break; }
    }
    let f = rgb(getComputedStyle(document.body).backgroundColor);
    for (const [c, a] of capas.reverse()) f = sobre(c, a, f);
    return f;
  };
  const anims = document.getAnimations().filter(a => a.playState === "running").map(a => a.effect && a.effect.target);
  const out = [];
  for (const e of document.querySelectorAll("body *")) {
    if (!e.getClientRects().length || e.closest("svg, .oculto, [disabled], [aria-disabled=true], .inerte")) continue;
    const propio = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (!propio) continue;
    const cs = getComputedStyle(e);
    if (cs.visibility === "hidden") continue;
    const r = e.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
    let op = alfa(cs.color);
    for (let n = e; n && n.nodeType === 1; n = n.parentElement) op *= +getComputedStyle(n).opacity;
    if (op < .05) continue;
    const f = fondoDe(e);
    if (!f) continue;
    const c = sobre(rgb(cs.color), op, f);
    const px = parseFloat(cs.fontSize), negrita = +cs.fontWeight >= 700;
    /* un símbolo sin letras ni números (★, ›, ??) es un ícono: 3:1 */
    const icono = !/[\p{L}\p{N}]/u.test(e.textContent);
    const pide = icono || px >= 24 || (px >= 18.66 && negrita) ? 3 : 4.5;
    const v = cr(c, f);
    if (v < pide - .05) out.push(`${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""}${e.classList.length ? "." + [...e.classList].join(".") : ""} «${e.textContent.trim().slice(0, 14)}» ${v.toFixed(2)}`);
  }
  return out;
});
/* LA ELEGIDA EN CADA CATEGORÍA (v1.57, revisor de UX; causa A: las
   variantes de la jugada elegida se midieron con tres categorías de once, y
   una captura muestra solo las que tenga la partida de prueba). En cada
   tira y planilla a la vista, toma una jugada, le pone por turno el color de
   cada categoría (`--ct-X`, o `--c-X`), el del rival y el de pendiente, la
   marca elegida y corre `textoSinContraste` sobre ella. Devuelve lo que no
   pasa. Deja todo como estaba. Atrapa todo lo que se pinte según la
   categoría en la jugada escrita, cuando cambie un token o una regla. */
export async function elegidaEnCadaCategoria(pg) {
  const cajas = await pg.evaluate(() => {
    const raiz = [...document.styleSheets].flatMap(h => { try { return [...h.cssRules]; } catch (e) { return []; } })
      .find(r => r.selectorText === ":root");
    const cats = raiz ? [...raiz.style].filter(p => p.startsWith("--c-")).map(p => p.slice(4)) : [];
    const out = [];
    for (const sel of ["#tiraSc", "#jugadas"]) {
      const c = document.querySelector(sel);
      if (!c || !c.getClientRects().length) continue;
      const j = [...c.querySelectorAll(".jg[data-i]")].find(e => { const r = e.getBoundingClientRect(), k = c.getBoundingClientRect();
        return r.width && r.left >= k.left && r.right <= k.right && r.top >= 0 && r.bottom <= innerHeight; });
      if (j) out.push({ sel, i: j.dataset.i, cats });
    }
    return out;
  });
  const malas = [];
  for (const { sel, i, cats } of cajas) {
    for (const k of [...cats, "rival", "pend"]) {
      const r = await pg.evaluate(async ({ sel, i, k }) => {
        const j = document.querySelector(`${sel} .jg[data-i="${i}"]`);
        if (!j) return null;
        if (!j.dataset.antes) j.dataset.antes = JSON.stringify([j.className, j.getAttribute("style"), j.querySelector(".sm").textContent]);
        j.className = "jg sel" + (k === "rival" ? " rival" : k === "pend" ? " pend" : "");
        j.setAttribute("style", k === "rival" || k === "pend" ? "" : `color:var(--ct-${k}, var(--c-${k}))`);
        j.querySelector(".sm").textContent = k === "pend" ? "" : "★";
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        return true;
      }, { sel, i, k });
      if (!r) break;
      for (const t of await textoSinContraste(pg)) if (/^span\.(sa|sm)\b/.test(t) && await pg.evaluate(({ sel, i, t }) => {
        const j = document.querySelector(`${sel} .jg[data-i="${i}"]`);
        return j && [...j.children].some(e => t.includes("«" + e.textContent.trim().slice(0, 14) + "»"));
      }, { sel, i, t })) malas.push(`${sel} elegida ${k}: ${t}`);
    }
    await pg.evaluate(({ sel, i }) => {
      const j = document.querySelector(`${sel} .jg[data-i="${i}"]`);
      if (!j || !j.dataset.antes) return;
      const [c, st, sm] = JSON.parse(j.dataset.antes);
      j.className = c; if (st == null) j.removeAttribute("style"); else j.setAttribute("style", st);
      j.querySelector(".sm").textContent = sm; delete j.dataset.antes;
    }, { sel, i });
  }
  return malas;
}
/* EL RÓTULO DE UNA PARTE, SOBRE ESA PARTE (revisor de UX, v1.59; causa D:
   en el resumen del explorador "2 tablas" iba centrado al medio y caía
   entero bajo el tramo de ganadas). Convención: cada rótulo de una leyenda
   lleva `data-de="<clase de su parte>"`, y la parte se busca subiendo
   desde el rótulo hasta el primer antepasado que la tenga. OJO si la parte
   mide más de 0 y el centro del rótulo no cae sobre ella. Lo legal, al
   lado (revisor de UX, segunda vuelta: la medida se había probado solo
   contra el error): una parte tan chica que entra entera bajo el rótulo,
   una que no está porque su dato es 0, y un rótulo acotado contra su
   vecino. Atrapa
   toda leyenda bajo una barra o una curva que use la convención, en
   cualquier pantalla. */
export const leyendaFuera = pg => pg.evaluate(() => {
  const out = [];
  for (const e of document.querySelectorAll("[data-de]")) {
    if (!e.getClientRects().length || e.closest(".oculto")) continue;
    let a = e.parentElement, parte = null;
    while (a && !(parte = [...a.querySelectorAll("." + e.dataset.de)].find(x => x !== e && !x.contains(e)))) a = a.parentElement;
    /* legal: la parte no está porque su dato es 0 ("0 ganadas") */
    if (!parte) { if (!/^0(\D|$)/.test(e.textContent.trim())) out.push(`«${e.textContent.trim()}»: no hay .${e.dataset.de}`); continue; }
    const r = e.getBoundingClientRect(), p = parte.getBoundingClientRect();
    const centro = (r.left + r.right) / 2;
    /* legal: acotado contra el rótulo vecino del lado de su parte (a 9 px o
       menos), que no lo deja acercarse más */
    const haciaDer = (p.left + p.right) / 2 > centro;
    const vecinos = [...e.parentElement.querySelectorAll("[data-de]")].filter(x => x !== e).map(x => x.getBoundingClientRect());
    const acotado = vecinos.some(v => haciaDer ? v.left >= r.right - 1 && v.left - r.right <= 9 : v.right <= r.left + 1 && r.left - v.right <= 9);
    if (p.width > 0 && !acotado && !(centro >= p.left && centro <= p.right) && !(p.left >= r.left && p.right <= r.right))
      out.push(`«${e.textContent.trim()}» ${Math.round(r.left)}-${Math.round(r.right)} fuera de .${e.dataset.de} ${Math.round(p.left)}-${Math.round(p.right)}`);
  }
  return out;
});
/* LA MISMA CIFRA DOS VECES, PEGADA (revisor de UX, v1.59; causa B: la
   regla de la v1.32, "no repite lo del de al lado", se aplicó a frases y no
   a cifras, y la barra del explorador decía "19" con "19 ganadas" 4 px
   abajo). OJO cuando un elemento cuyo texto es solo un número tiene, a 24 px
   o menos, otro que empieza con ese número y una palabra de tres letras o
   más ("1" y "1 a 10" en el paginador del Mes no son lo mismo). Solo HTML (las
   coordenadas del tablero son SVG). Atrapa cuadritos, tarjetas y cabeceras
   que repitan una cuenta, en cualquier pantalla. */
export const cifrasDobles = pg => pg.evaluate(() => {
  const hojas = [...document.querySelectorAll("body *")].filter(e => e instanceof HTMLElement && !e.children.length &&
    e.getClientRects().length && !e.closest(".oculto") && getComputedStyle(e).visibility !== "hidden" && e.textContent.trim());
  const solos = hojas.filter(e => /^\d+$/.test(e.textContent.trim()));
  const out = [];
  for (const n of solos) {
    const c = n.textContent.trim(), rn = n.getBoundingClientRect();
    const re = new RegExp(`^${c}\\s+\\p{L}{3}`, "u");
    for (const o of hojas) {
      if (o === n || !re.test(o.textContent.trim())) continue;
      const ro = o.getBoundingClientRect();
      const dx = Math.max(0, ro.left - rn.right, rn.left - ro.right), dy = Math.max(0, ro.top - rn.bottom, rn.top - ro.bottom);
      if (Math.max(dx, dy) <= 24) out.push(`«${c}» y «${o.textContent.trim().slice(0, 20)}» a ${Math.round(Math.max(dx, dy))} px`);
    }
  }
  return [...new Set(out)];
});
/* EL ESQUELETO, DEL ALTO DE LO QUE LLEGA (revisor de UX, v1.59; causa C:
   `mirar` fotografiaba el esqueleto pero no lo medía contra lo que lo
   reemplaza, y el de la tabla del explorador era 4 px más bajo desde la
   v1.55). Guarda el alto del contenedor de cada `.esqueleto` a la vista,
   corre `llegar(pg)` (lo que trae los datos) y devuelve los que cambiaron
   más de 1 px. Atrapa todo esqueleto, de esta pantalla o de las que vengan. */
export async function esqueletosQueSaltan(pg, llegar) {
  const antes = await pg.evaluate(() => [...document.querySelectorAll(".esqueleto")].filter(e => e.getClientRects().length)
    .map(e => { const c = e.parentElement; c.dataset.esqMedido = c.id || c.className || "?"; return [c.dataset.esqMedido, c.getBoundingClientRect().height]; }));
  await llegar(pg);
  const despues = await pg.evaluate(() => [...document.querySelectorAll("[data-esq-medido]")].map(c => {
    const r = [c.dataset.esqMedido, c.getBoundingClientRect().height]; delete c.dataset.esqMedido; return r; }));
  const d = new Map(despues);
  return antes.filter(([k, h]) => Math.abs((d.get(k) ?? 0) - h) > 1).map(([k, h]) => `${k}: ${Math.round(h)} → ${Math.round(d.get(k) ?? 0)}`);
}
/* UNA FILA MARCADA NO CORRE LO QUE TIENE ADENTRO (revisor de UX, v1.44,
   arreglado el 25-dic; causa A: el borde de 3 de `.lista > div.sel` salía
   del relleno en el celu y no en la tabla de la compu, que pisa el relleno,
   y el rival de la fila marcada quedaba 3 px a la derecha). Por cada
   elemento marcado (`.sel`, `.aca`, `[aria-current]`, `[aria-selected=
   true]`) con un hermano de la misma etiqueta, apilado debajo o encima (la
   misma x y el mismo ancho) y sin marcar: el primer hijo con la misma clase
   tiene que arrancar a la misma distancia del borde de su fila. OJO si
   difiere en más de 1 px. Se mira solo el que arranca más a la izquierda.
   LO LEGAL, al lado: en una fila que fluye (el celu) los que siguen al
   primero arrancan según el largo de los textos de antes y no cuentan;
   botones de un segmentado
   (uno al lado del otro, otra x) no se comparan; una fila centrada
   (`text-align` o `justify-content: center`) tampoco, porque su contenido
   arranca donde lo deja el largo del texto. Atrapa todo estado de fila que
   sume borde, relleno o sangría: la lista, el Mes, la planilla, Mis
   posiciones, el explorador. */
export const marcadaCorrida = pg => pg.evaluate(() => {
  const out = [];
  const marcadas = document.querySelectorAll('.sel, .aca, [aria-current]:not([aria-current="false"]), [aria-selected="true"]');
  const centrada = e => { const cs = getComputedStyle(e); return cs.textAlign === "center" || cs.justifyContent === "center"; };
  for (const m of marcadas) {
    if (!m.getClientRects().length || !m.parentElement || centrada(m)) continue;
    const rm = m.getBoundingClientRect();
    const otra = [...m.parentElement.children].find(o => o !== m && o.tagName === m.tagName && o.getClientRects().length &&
      !o.matches('.sel, .aca, [aria-current]:not([aria-current="false"]), [aria-selected="true"]') &&
      Math.abs(o.getBoundingClientRect().x - rm.x) <= 1 && Math.abs(o.getBoundingClientRect().width - rm.width) <= 1);
    if (!otra) continue;
    /* el hijo que arranca más a la izquierda (en una subgrilla el relleno
       corre solo la primera columna, que no es la primera del DOM: `order`),
       comparado con el de la misma primera clase en la otra fila ("lado w"
       y "lado b" son el mismo). Solo ese: en una fila que fluye, la x de
       los que siguen depende del largo de los textos de antes (en el celu
       el resultado va después del rival, y el rival cambia de largo) */
    const nom = e => e.id ? "#" + e.id : e.tagName.toLowerCase() + (e.classList[0] ? "." + e.classList[0] : "");
    const ro = otra.getBoundingClientRect();
    const vis = [...m.children].filter(c => c.classList.length && c.getClientRects().length && c.getBoundingClientRect().width > 0);
    if (!vis.length) continue;
    const c = vis.reduce((a, b) => b.getBoundingClientRect().x < a.getBoundingClientRect().x ? b : a);
    const ho = [...otra.children].find(o => o.classList[0] === c.classList[0] && o.getClientRects().length);
    if (!ho) continue;
    const d1 = c.getBoundingClientRect().x - rm.x, d2 = ho.getBoundingClientRect().x - ro.x;
    if (Math.abs(d1 - d2) > 1) out.push(`${nom(m.parentElement)} > ${nom(m)}: .${c.classList[0]} a ${Math.round(d1)} contra ${Math.round(d2)}`);
  }
  return [...new Set(out)];
});
/* TODO DESENLACE TIENE SALIDA (revisor de UX, v1.64; causa A: el final de
   Abandonar se capturó y se miró como forma —dónde cae la tarjeta— y no como
   qué le ofrece a Juan: "Perdiste" sin "Otra vez" ni nada prendido). Todo
   `[data-desenlace]` a la vista (un final, un ejercicio resuelto, una carga
   que falló: el código pone el atributo donde termina algo) sin ningún botón
   a la vista y prendido adentro: OJO. Lo legal, al lado: el atributo con un
   motivo escrito (`data-desenlace="llegó terminada"`: la posición vino ya
   terminada y "Otra vez" volvería a lo mismo) no grita. Atrapa todo control
   que termina o reemplaza algo y se olvida de ofrecer qué sigue. */
export const desenlacesSinSalida = pg => pg.evaluate(() => [...document.querySelectorAll("[data-desenlace]")].filter(e => {
  if (!e.getClientRects().length || e.closest(".oculto") || e.getAttribute("data-desenlace")) return false;
  return ![...e.querySelectorAll("button, [role=button]")].some(b => b.getClientRects().length &&
    getComputedStyle(b).visibility !== "hidden" && !b.disabled && b.getAttribute("aria-disabled") !== "true");
}).map(e => (e.id ? "#" + e.id : e.classList[0] ? "." + e.classList[0] : e.tagName.toLowerCase()) +
            " «" + e.innerText.trim().replace(/\s+/g, " ").slice(0, 30) + "»"));

/* LO ABIERTO QUE NO TIENE NADA (prevención de la v1.62.1, hecha el 1-ene;
   causa A: el Mes vacío abría sus secciones y "Cómo se leen estos números"
   a nada, y ninguna captura lo armaba). Todo `details[open]` a la vista, y
   todo `[aria-expanded="true"]` con lo que abre (`aria-controls`, o el
   `data-ayuda` de las ayudas del Mes): OJO si lo de debajo del título no
   tiene texto o mide menos de 8 px. LO LEGAL, al lado: cerrado no cuenta, y
   abierto con un solo renglón de mensaje ("Todavía no hay…") tiene texto y
   alto, no grita; un botón que abre algo sin decir qué (sin `aria-controls`
   ni `data-ayuda`) no se puede medir y no cuenta. Probada con el Mes vacío
   (grita, `vacio.mjs`) y con el lleno (cero). Atrapa toda sección, ayuda u
   hoja que se abra a nada, en cualquier pantalla. */
export const abiertosVacios = pg => pg.evaluate(() => {
  const out = [];
  const nom = e => e.id ? "#" + e.id : e.tagName.toLowerCase() + (e.classList[0] ? "." + e.classList[0] : "");
  const visible = e => e.getClientRects().length && !e.closest(".oculto") && getComputedStyle(e).visibility !== "hidden";
  const medir = els => {
    const vis = els.filter(visible);
    const texto = vis.map(e => e.innerText || "").join("").trim();
    if (!vis.length) return { texto: "", alto: 0 };
    const rs = vis.map(e => e.getBoundingClientRect());
    return { texto, alto: Math.max(...rs.map(r => r.bottom)) - Math.min(...rs.map(r => r.top)) };
  };
  for (const d of document.querySelectorAll("details[open]")) {
    if (!visible(d)) continue;
    const titulo = d.querySelector(":scope > summary");
    const t = titulo && (titulo.querySelector(".tit") || titulo);
    const { texto, alto } = medir([...d.children].filter(c => c.tagName !== "SUMMARY"));
    if (!texto || alto < 8) out.push(`${nom(d)} «${(t ? t.innerText : "").trim().slice(0, 30)}»: ${texto ? Math.round(alto) + " px" : "sin texto"}`);
  }
  for (const b of document.querySelectorAll('[aria-expanded="true"]')) {
    if (!visible(b)) continue;
    const id = b.getAttribute("aria-controls") || b.dataset.ayuda;
    const c = id && document.getElementById(id);
    if (!c) continue;
    const { texto, alto } = medir([c]);
    if (!texto || alto < 8) out.push(`${nom(b)} abre #${id}: ${texto ? Math.round(alto) + " px" : "sin texto"}`);
  }
  return out;
});

/* LO QUE CUELGA FUERA DE SU CAJA (prevención de la v1.51, hecha el 2-ene;
   causa A: el banderín de "se te fue" cuelga con `position: absolute` en el
   aire de arriba de la curva y a 1280 y 1366 quedaba pegado a la tarjeta.
   Ninguna medida lo veía: `espacios()` saltea a un hijo contra su padre, y
   la partida perdida no estaba en `mirar`, `perdida.mjs`). Todo elemento a
   la vista con `position: absolute` cuya tinta sale de la caja de su
   `offsetParent` (y el padre no lo recorta) se mide contra todo lo que se
   pinta afuera de ese padre: OJO si se encima o si queda a menos de 4 px en
   un eje donde los dos se cruzan en el otro. "Lo que se pinta" es una hoja
   (sin hijos a la vista) o una caja con fondo o borde propios; y la tinta
   del que cuelga, la de sus hojas, o su caja si no tiene hijos y se pinta
   (el banderín es un borde). Así un renglón ancho que comparte la fila con
   otros controles a propósito (las comidas de abajo con Girar, en la
   compu) no grita por su caja, y un contenedor sin dibujo que llega hasta
   la curva (el del tablero, a 412) tampoco. LO LEGAL, al lado: lo que
   cuelga adentro de su caja (los puntos de la curva, una insignia en la
   esquina de su botón) no cuenta, tampoco lo que toca a su propio padre
   (el banderín a 2 o 6 px de la curva, de la que cuelga) ni lo recortado
   por un padre con `overflow` distinto de `visible`, ni lo que queda
   debajo del velo de una hoja abierta; y a 4 px justos no grita. Su
   primera corrida sobre `mirar` encontró uno de verdad: la barra de
   progreso del Mes, a 1280, cruza el renglón "Análisis › Estadísticas". Atrapa toda marca, globo o insignia que se salga de su caja, en
   cualquier pantalla. */
export const colgados = pg => pg.evaluate(() => {
  const out = [];
  const visible = e => e.getClientRects().length && !e.closest(".oculto") && getComputedStyle(e).visibility !== "hidden";
  const nom = e => e.id ? "#" + e.id : e.tagName.toLowerCase() + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/)[0] : "");
  /* la caja recortada por todo lo que scrollea o recorta arriba: una fila
     de la planilla scrolleada fuera de la vista conserva su caja, pero no
     se ve (la primera corrida la dio "encima" del banderín) */
  const recortada = e => {
    const b = e.getBoundingClientRect();
    let r = { left: b.left, top: b.top, right: b.right, bottom: b.bottom };
    for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
      const cs = getComputedStyle(a);
      if (cs.overflowX === "visible" && cs.overflowY === "visible") continue;
      const q = a.getBoundingClientRect();
      r = { left: Math.max(r.left, q.left), top: Math.max(r.top, q.top), right: Math.min(r.right, q.right), bottom: Math.min(r.bottom, q.bottom) };
    }
    if (r.right - r.left <= 0 || r.bottom - r.top <= 0) return null;
    return { ...r, width: r.right - r.left, height: r.bottom - r.top };
  };
  const todos = [...document.body.querySelectorAll("*")]
    .filter(e => !e.parentElement?.closest("svg") && !e.closest("[data-tira]") && visible(e))
    .map(e => ({ e, r: recortada(e) })).filter(c => c.r && c.r.width > 1 && c.r.height > 1);
  const enLista = new Set(todos.map(c => c.e));
  const hoja = e => ![...e.children].some(h => enLista.has(h));
  const pinta = e => {
    const cs = getComputedStyle(e), transp = c => /rgba\(0, 0, 0, 0\)|transparent/.test(c);
    return !transp(cs.backgroundColor) || ["Top", "Right", "Bottom", "Left"].some(l =>
      parseFloat(cs["border" + l + "Width"]) > 0 && !transp(cs["border" + l + "Color"]) && cs["border" + l + "Style"] !== "none");
  };
  /* un velo (fijo y de toda la ventana: el fondo de una hoja abierta) tapa
     todo a propósito: no cuenta */
  const velo = c => getComputedStyle(c.e).position === "fixed" && c.r.width >= innerWidth * 0.9 && c.r.height >= innerHeight * 0.9;
  const pintados = todos.filter(c => (hoja(c.e) || pinta(c.e)) && !velo(c));
  for (const { e: el } of todos) {
    if (getComputedStyle(el).position !== "absolute") continue;
    const p = el.offsetParent;
    if (!p || p === document.body || p === document.documentElement) continue;
    const cp = getComputedStyle(p);
    if (cp.overflowX !== "visible" || cp.overflowY !== "visible") continue;
    const tinta = hoja(el) ? (pinta(el) ? [el.getBoundingClientRect()] : [])
      : todos.filter(c => c.e !== el && el.contains(c.e) && hoja(c.e)).map(c => c.r);
    if (!tinta.length) continue;
    const q = p.getBoundingClientRect();
    const r = { left: Math.min(...tinta.map(t => t.left)), right: Math.max(...tinta.map(t => t.right)),
                top: Math.min(...tinta.map(t => t.top)), bottom: Math.max(...tinta.map(t => t.bottom)) };
    if (r.left >= q.left - 1 && r.right <= q.right + 1 && r.top >= q.top - 1 && r.bottom <= q.bottom + 1) continue;
    for (const { e: o, r: caja } of pintados) {
      if (o === el || p.contains(o) || o.contains(el)) continue;
      /* un SVG se mide por lo que dibuja, no por su caja: la del tablero
         guarda un margen para las coordenadas, y las comidas de arriba van
         en ese margen a propósito */
      const cajas = o.tagName.toLowerCase() === "svg"
        ? [...o.querySelectorAll("rect, path, text, image, use, circle, line, polygon")].map(x => x.getBoundingClientRect()).filter(x => x.width > 1 && x.height > 1)
        : [caja];
      for (const s of cajas) {
      const dx = Math.max(s.left - r.right, r.left - s.right);
      const dy = Math.max(s.top - r.bottom, r.top - s.bottom);
      if (dx < 0 && dy < 0) { out.push(`${nom(el)} (cuelga de ${nom(p)}) encima de ${nom(o)}`); break; }
      const luz = dx < 0 ? dy : dy < 0 ? dx : Infinity;
      if (luz < 4 - 0.5) { out.push(`${nom(el)} (cuelga de ${nom(p)}) a ${luz.toFixed(1)} px de ${nom(o)}`); break; }
      }
      if (out.length && out[out.length - 1].startsWith(nom(el) + " (cuelga")) break;
    }
  }
  return out;
});
export const MEDIDAS_POR_CAPTURA = [
  { nombre: "hoja tapa", fn: hojaTapaTablero, dice: "una hoja sin velo tapa el tablero (o queda a menos de 8)" },
  { nombre: "aviso encima", fn: avisoTapa, dice: "un aviso de prueba taparía algo" },
  { nombre: "reserva pasada", fn: reservaPasada, dice: "una reserva de renglones se pasa" },
  { nombre: "de costado", fn: costado, dice: "scrollea de costado" },
  { nombre: "aplastado", fn: aplastados, dice: "texto aplastado (más bajo que un renglón)" },
  { nombre: "hoja de más", fn: hojaDeMas, dice: "una hoja que sube es más alta que lo que tiene" },
  { nombre: "trabado", fn: trabados, compu: true, dice: "el mouse no alcanza lo que scrollea de costado" },
  { nombre: "abierto tapado", fn: abiertoTapado, dice: "un control abierto quedó fuera de la vista de su caja" },
  { nombre: "nombre pegado", fn: nombresPegados, dice: "un nombre accesible junta dos textos sin espacio" },
  { nombre: "texto pisado", fn: textoPisado, dice: "un texto o una barra cae encima de otro texto" },
  { nombre: "flechas encima", fn: flechasEncimadas, dice: "dos flechas terminan en la misma casilla" },
  { nombre: "tablerito", fn: tableritos, dice: "un tablero dibujado con casillas de menos de 6 px" },
  { nombre: "pegado a cero", fn: pegadosACero, dice: "dos bloques hermanos quedan a 0 px, uno encima del otro" },
  { nombre: "texto tenue", fn: textoSinContraste, dice: "un texto pintado queda debajo de 4,5 (3 si es grande)" },
  { nombre: "rótulo doble", fn: rotulosDobles, dice: "la misma palabra acompaña números de distinta clase" },
  { nombre: "leyenda fuera", fn: leyendaFuera, dice: "el rótulo de una parte no cae sobre su parte" },
  { nombre: "cifra doble", fn: cifrasDobles, dice: "la misma cifra sola y con su palabra, a 24 px o menos" },
  { nombre: "marcada corrida", fn: marcadaCorrida, dice: "una fila marcada corre lo que tiene adentro" },
  { nombre: "sin salida", fn: desenlacesSinSalida, dice: "un desenlace a la vista no ofrece ningún botón prendido" },
  { nombre: "abierto vacío", fn: abiertosVacios, dice: "algo abierto no tiene nada debajo del título (o menos de 8 px)" },
  { nombre: "colgado", fn: colgados, dice: "algo que cuelga fuera de su caja se encima o queda a menos de 4 px de otra cosa" },
];
/* LAS FILAS DE BOTONES: CUÁNTOS RENGLONES Y SI REPITEN UN CONTROL (revisor
   de UX, v1.38; causa C: la B de la Pista salió con dos "Pista" y una fila
   partida en dos, y `pantallas()` dio "medidas limpias" porque medía
   empuje, pegados y lo que queda fuera). Por cada `.fila` a la vista:
   cuántos renglones ocupan sus botones, y todo texto que se repite entre
   dos botones visibles. `pantallas()` la compara contra la línea base:
   atrapa una fila que se parte según el ancho o el texto de un estado, y un
   control duplicado por la maqueta o por el código, en cualquier pantalla. */
export const filasDeBotones = pg => pg.evaluate(() => {
  const out = [];
  for (const f of document.querySelectorAll(".fila")) {
    if (!f.getClientRects().length || f.closest(".oculto")) continue;
    const bs = [...f.querySelectorAll("button")].filter(b => b.getClientRects().length && getComputedStyle(b).visibility !== "hidden");
    if (!bs.length) continue;
    const nom = f.id ? "#" + f.id : "." + [...f.classList].filter(c => c !== "fila")[0];
    const tops = new Set(bs.map(b => Math.round(b.getBoundingClientRect().top / 4)));
    if (tops.size > 1) out.push(`${nom}: ${tops.size} renglones`);
    const textos = bs.map(b => b.textContent.trim()).filter(Boolean);
    for (const t of new Set(textos)) if (textos.filter(x => x === t).length > 1) out.push(`${nom}: «${t}» repetido`);
  }
  return out;
});
/* Las que toman `pg` y no corren en cada captura, con su porqué. */
export const MEDIDAS_APARTE = {
  anillosConMouse: "lee lo que juntó un recorrido con el mouse; no mide la página quieta",
  asomaEnEsquinas: "mueve el scroll arriba y abajo: `mirar` la corre por pantalla",
  apagadosATeclado: "recorre con Tab y cambia el foco: una vez por pantalla",
  sinEstados: "fuerza hover y foco en todo lo clickeable (~60 ms cada uno): a 1366, por pantalla",
  recortados: "necesita la lista de lo que se corta a propósito (`NO_SE_CORTA` de mirar)",
  huecoTablero: "devuelve un número para comparar, no una lista de fallas",
  layoutViejo: "pide la zona de la pantalla",
  vacioALosCostados: "devuelve números que `mirar` compara entre anchos",
  disposicion: "se compara entre los dos lados de cada corte, no sola",
  hoverComoElegido: "fuerza :hover por CDP en cada lista: a 1366, por pantalla",
  estirados: "devuelve distancias que se comparan entre anchos",
  quietoAlEncadenar: "toca botones de la pantalla: cambia el estado",
  recorte: "herramienta: fotografía, no mide",
  tira: "herramienta: arma variantes",
  filasDeBotones: "una fila que ocupa dos renglones puede ser a propósito: se compara contra la línea base en `pantallas()`",
  altosDeFilas: "devuelve altos que se comparan entre estados de la misma variante, no solos: `filasQueCambianDeAlto` en `pantallas({ estados })`",
  pantallas: "herramienta: arma variantes",
  elegidaEnCadaCategoria: "cambia la clase y el color de una jugada por turno (13 vueltas): una vez por ancho, desde `mirar`",
  vigilarQuieto: "mira una secuencia mientras algo corre solo, no una captura quieta: se prende antes y se lee después",
  leerQuieto: "lee lo que juntó `vigilarQuieto`",
  esqueletosQueSaltan: "necesita lo que trae los datos: mide antes y después de que lleguen",
  tablaAncha: "las filas de grid apretadas a propósito (la planilla, con 4 px) gritarían en cada captura: se compara contra la línea base a 386 en `pantallas()`, después de `masLargo`",
};
export async function medirCaptura(pg, n, acum) {
  const ancho = (pg.viewportSize() || {}).width || 0;
  for (const m of MEDIDAS_POR_CAPTURA) {
    if (m.compu && ancho < 761) continue;
    const r = await m.fn(pg);
    if (r.length) (acum[m.nombre] = acum[m.nombre] || {})[n] = r;
  }
}
/* Un renglón por medida y un OJO por la que dio algo. */
export function informarMedidas(acum, log = console.log) {
  for (const m of MEDIDAS_POR_CAPTURA) {
    const a = acum[m.nombre] || {};
    log((m.nombre + ":").padEnd(16), Object.keys(a).length ? Object.keys(a).length + " capturas" : "{}",
      `(en cada captura${m.compu ? " de compu" : ""}; ${m.dice}: {})`);
    if (Object.keys(a).length) log(`OJO: ${m.dice} en ` + Object.entries(a).map(([k, v]) => k + ": " + v.join(", ")).join("; "));
  }
}
