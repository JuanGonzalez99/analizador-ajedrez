/* Mira la app en un navegador de verdad y saca capturas. Correr: npm run mirar
   (las capturas quedan en capturas/, que está en .gitignore).

   Es el tercer chequeo, y contesta lo que los otros dos no pueden:

   | analisis.test.mjs | los números  |
   | estaticos.mjs     | la estructura del HTML |
   | este              | LA PANTALLA  |

   Existe por la regla de §10: "un cambio que toca lo que se dibuja se MIRA en
   la pantalla, no solo se mide". El comentario impreso en el medio de cinco
   tablas (v0.51) se escapó de los otros dos y lo vio el usuario.

   NO TOCA index.html y no entra al sitio: levanta un servidor de archivos sobre
   el repo y abre la app tal cual, en modo simple, que es como se usa.

   EL MOTOR VA FALSEADO, y es lo que lo hace usable: el wasm real tarda minutos
   por partida —hay una medición fallida de eso: profundidad 13 sobre 25 jugadas
   no terminó en 10 minutos en un contenedor— y acá se está mirando el DIBUJO.
   Se sirve un worker de mentira que habla el pedacito de UCI que usa la clase
   Motor y contesta de una tabla FEN → evaluación armada de antemano con
   chess.js. LAS EVALUACIONES SON INVENTADAS: los veredictos de la pantalla no
   significan nada, la disposición sí. Para juzgar un veredicto está el celu. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Chess } from "../chess.js";
import { partidaFalsa } from "./falso.mjs";
import { esqueletosQueSaltan, aplastados, hojaDeMas, trabados, abiertoTapado, costado, medirCaptura, informarMedidas, abrirApp, tramosDeAncho, alinear, espacios, COMPU, huecoTablero, layoutViejo, recortados, anillosConMouse, vacioALosCostados, apagadosATeclado, disposicion, recorte, asomaEnEsquinas, sinEstados, hoverComoElegido, estirados, vigilarQuieto, leerQuieto, elegidaEnCadaCategoria, capturasRepetidas } from "./tira.mjs";
import { revisarAMedias } from "./amedias.mjs";
/* lo que juntó `vigilarQuieto`, impreso igual en cada lugar donde algo
   corre solo (segunda parte, 17-dic: el mes, las encadenadas, la barra) */
const ojosQuieto = (donde, q) => {
  console.log(`quieto, ${donde}:`, JSON.stringify({ tandas: q.tandas, ojos: q.ojos.length + q.mas }), "(ojos = 0)");
  for (const o of q.ojos) console.log(`OJO: ${donde}: ${o}`);
  /* una medida que no vio ningún cambio no midió nada: se dice */
  if (!q.tandas) console.log(`OJO: ${donde}: no vio ningún cambio mientras corría (la medida llegó tarde)`);
};
import { revisarCompartido } from "./compartido.mjs";
import { revisarRecargar, revisarRecargarPartida } from "./recargar.mjs";
import { revisarUltima } from "./ultima.mjs";
import { revisarVacio } from "./vacio.mjs";
import { revisarPerdida } from "./perdida.mjs";
import { revisarArrastre } from "./arrastre.mjs";
import { revisarLargos } from "./largos.mjs";

/* EL ARRANQUE SALIÓ A DOS MÓDULOS (v0.92) y acá quedan tres líneas. Eran ~250:
   la partida de prueba y el motor de mentira viven en `falso.mjs`, y levantar
   el servidor, el navegador y el camino de entrada, en `tira.mjs::abrirApp`.
   No es prolijidad: sin eso, una maqueta que quiera mirar la pantalla ENTERA
   tiene que reescribirlas o quedarse sin datos, y una pantalla vacía no deja
   decidir nada. Se verificó byte a byte: las 45 capturas quedaron idénticas.

   Qué partida se mira: `npm run mirar <nombre>` lee `partida-<nombre>.pgn`.
   Hay más de una porque CÓMO TERMINA LA PARTIDA es una pantalla propia y la
   partida larga no llega nunca a ninguna de ellas —no termina ni en mate ni en
   tablas—, así que sin esto no había forma de mirarlas. Ahí vivió el bug del
   `mate 0`: la jugada que daba el mate salía "Omisión" y la barra decía "M0". */
/* LOS OJO NUEVOS SE DICEN APARTE (revisor de UX, v1.20; causa F: un OJO de
   Armar que nació en la v1.20 quedó entre los de siempre y nadie lo leyó).
   Cada OJO se junta acá; al final se comparan con los de la corrida anterior
   de la misma partida (`capturas/ojos-<partida>.txt`, sin los números, para
   que un píxel de más no cuente como nuevo) y se imprimen los que no estaban. */
const OJOS = [];
/* LOS DIÁLOGOS QUE SE FOTOGRAFÍAN EN LA COMPU (v1.25, revisor de UX): la
   fila nueva del sonido vivía en una hoja que ningún monitor abría, y quien
   programó creyó que tenía captura (APRENDIZAJES, causa A). `fotoM` anota
   cada `[role=dialog]` que se ve en la foto, y al final sale OJO por todo
   diálogo de la app que no apareció en ninguna: vale para el que se sume
   mañana en cualquier pantalla, sin listar ids a mano. */
const DIALOGOS_VISTOS = new Set();
{ const log = console.log;
  console.log = (...a) => { const t = a.join(" "); if (t.startsWith("OJO")) OJOS.push(t); log(...a); }; }
const FALSA = partidaFalsa({ cual: process.argv[2] || "de-prueba", puerto: 8099 });
const { PGN, SUFIJO, jugadas, fens, forma, base, cabPgn } = FALSA;
const { pg, salida: SALIDA, cerrar } = await abrirApp({ puerto: 8099, alto: 760, partida: FALSA });
/* QUÉ VERSIÓN SE FOTOGRAFIÓ (revisor de UX, v1.31; causa G: al revisor le
   llegaron capturas sacadas antes del último cambio). Se anota la versión que
   dibujó la app y la hora de arranque; al final, `capturas/version.txt` la
   guarda y sale OJO si algún archivo de `src/` cambió durante la corrida o
   si la versión de `src/registro.js` ya no es la fotografiada. Vale para
   toda captura de `mirar`, de cualquier pantalla. */
const VERSION_MIRADA = await pg.evaluate(() => window.VERSION);
const T_ARRANQUE = Date.now();
/* EL BOTÓN DE PASAR QUE SE VE (v1.11): en la compu los ‹ › de la tira se
   esconden y pasan a la barra bajo el tablero (#ctlAnt, #ctlSig), que se
   prenden y apagan igual que ellos */
const pasar = async id => (await pg.locator("#" + id).isVisible()) ? "#" + id
  : "#ctl" + id[0].toUpperCase() + id.slice(1);
/* TODO ATAJO QUE SE LISTA, HACE ALGO (revisor de UX, v1.11; causa A: el
   mismo menú se abre desde dos tuercas y los atajos de la Partida salían
   también en el del inicio, donde no hacen nada). Con un menú abierto, lee
   las teclas de toda ayuda `.atajos` a la vista, cierra, y manda cada una
   a la pantalla de atrás: si el tablero, el título de la jugada y la vista
   no cambian, OJO. Atrapa toda ayuda nueva, en cualquier pantalla, y la
   que se queda vieja cuando cambia una tecla. Esc y ? no se prueban (el
   primero depende del estado; el segundo es la ayuda misma). Entre tecla y
   tecla vuelve a donde estaba con ← y → para no quedar en una punta. */
const TECLA = { "←": "ArrowLeft", "→": "ArrowRight", "Inicio": "Home", "Fin": "End" };
async function atajosQueAndan(donde) {
  const teclas = await pg.evaluate(() => [...document.querySelectorAll(".atajos kbd")]
    .filter(k => k.getClientRects().length).map(k => k.textContent.trim()));
  await pg.keyboard.press("Escape"); await pg.waitForTimeout(200);
  const huella = () => pg.evaluate(() => [document.getElementById("tablero").innerHTML.length,
    document.getElementById("tablero").innerHTML.slice(0, 4000), document.getElementById("vTit").textContent,
    [...document.querySelectorAll("main > div, body > div")].filter(e => e.getClientRects().length).map(e => e.id).join()].join("|"));
  const muertas = [];
  for (const t of teclas.filter(t => t !== "Esc" && t !== "?")) {
    const antes = await huella();
    await pg.keyboard.press(TECLA[t] || t); await pg.waitForTimeout(150);
    let cambio = (await huella()) !== antes;
    /* si no cambió, se prueba desde el principio y desde el final: en una
       punta, o sin errores para ese lado, la tecla no tiene adónde ir */
    for (const punta of ["Home", "End"]) {
      if (cambio) break;
      await pg.keyboard.press(punta); await pg.waitForTimeout(150);
      const a2 = await huella(); await pg.keyboard.press(TECLA[t] || t); await pg.waitForTimeout(150);
      cambio = (await huella()) !== a2;
    }
    if (!cambio) muertas.push(t);
    if (t === "f") { await pg.keyboard.press("f"); await pg.waitForTimeout(100); }
  }
  /* también cuando pasa: "cero OJO" no se distingue si no de "no se midió" */
  const probadas = teclas.filter(t => t !== "Esc" && t !== "?").length;
  console.log(`atajos ${donde}:`.padEnd(22), teclas.length ? `${probadas} probadas, ${muertas.length} muertas` : "sin ayuda");
  if (muertas.length) console.log(`OJO: en ${donde} la ayuda lista atajos que no hacen nada: ${muertas.join(", ")}`);
  return muertas;
}

/* AL PASAR JUGADAS, NADA CAMBIA DE ALTO (repaso, tanda 4, 1-dic; causa C).
   Nació de dos chequeos estáticos escritos contra el caso —la tarjeta del
   veredicto (v0.149) y la de la variante (v0.164) buscan su CSS exacto— y de
   uno de `mirar` que mide solo la zona de las mejores (v1.8). Contra la
   causa: recorre la partida entera con → y mide el alto de cada pieza de la
   Partida a la vista (toda caja hasta tres niveles adentro de #zonaRevision) y el
   lugar del tablero; si alguno cambia, OJO con cuál y entre qué altos.
   Atrapa toda tarjeta, cabecera o renglón que crezca según la jugada, en el
   celu y en cada tamaño de compu, también los que todavía no existen.
   Vuelve a la jugada donde estaba. */
async function quietoAlPasar(donde) {
  const medir = () => pg.evaluate(() => {
    const z = document.getElementById("zonaRevision");
    /* hasta tres niveles adentro, solo cajas (no texto suelto) */
    const piezas = [];
    const bajar = (e, n) => { for (const h of e.children) {
      if (!h.getClientRects().length || /^inline/.test(getComputedStyle(h).display)) continue;
      piezas.push(h); if (n < 3) bajar(h, n + 1);
    } };
    bajar(z, 1);
    const m = {};
    for (const e of piezas) {
      const cl = String(e.className).split(" ")[0];
      const k = e.id ? "#" + e.id : `#${e.parentElement.closest("[id]").id} ${e.tagName.toLowerCase()}${cl ? "." + cl : ""}`;
      m[k] = Math.round(e.getBoundingClientRect().height);
    }
    m["lugar del tablero"] = Math.round(document.getElementById("tablero").getBoundingClientRect().top + scrollY);
    return m;
  });
  const idx = await pg.evaluate(() => { const s = document.querySelector("#tiraSc .jg.sel[data-i]"); return s ? +s.dataset.i : -1; });
  await pg.keyboard.press("Home"); await pg.waitForTimeout(120);
  const altos = {};
  let n = 0;
  for (;; n++) {
    for (const [k, v] of Object.entries(await medir())) (altos[k] = altos[k] || new Set()).add(v);
    if (await pg.evaluate(() => document.getElementById("sig").disabled) || n > 400) break;
    await pg.keyboard.press("ArrowRight"); await pg.waitForTimeout(40);
  }
  await pg.keyboard.press("Home"); await pg.waitForTimeout(80);
  for (let i = -1; i < idx; i++) await pg.keyboard.press("ArrowRight");
  await pg.waitForTimeout(150);
  const cambian = Object.entries(altos).filter(([, s]) => s.size > 1).map(([k, s]) => `${k} (${[...s].sort((a, b) => a - b).join(", ")})`);
  console.log(`quieto al pasar ${donde}:`.padEnd(22), `${n + 1} jugadas, ${Object.keys(altos).length} piezas, ${cambian.length} cambian`);
  if (cambian.length) console.log(`OJO: en ${donde}, al pasar jugadas cambia de alto: ${cambian.join("; ")}`);
}

/* SE ESTACIONA EL PUNTERO ANTES DE CADA CAPTURA (v0.82). Sin esto la captura
   depende de dónde haya quedado el mouse: al agregar las reglas de hover, seis
   capturas del celular cambiaron porque el puntero seguía encima del último
   elemento clickeado y lo dejaba iluminado. En un celular eso no pasa nunca.
   NO se emula un aparato táctil —con `hasTouch` la página dice `hover: none`,
   que es lo honesto, pero se fija al crear el contexto y entonces la pasada
   ancha no podría probar nada de lo que solo existe con mouse—. Estacionar da
   el mismo dibujo y además hace la captura REPETIBLE, que antes no era. */
const foto = async n => {
  await pg.mouse.move(2, 2);
  await pg.waitForTimeout(300);
  await pg.screenshot({ path: path.join(SALIDA, n + SUFIJO + ".png") });
  /* después de la foto: todo el registro de tira.mjs (MEDIDAS_POR_CAPTURA) */
  await medirCaptura(pg, n, MEDIDAS);
};
const MEDIDAS = {};
/* lo mismo para las capturas de UN elemento: dos de la curva salían distintas
   porque el puntero quedaba encima y le encendía el borde */
const fotoDe = async (sel, n) => {
  await pg.mouse.move(2, 2);
  await pg.waitForTimeout(120);
  await recorte(pg, sel, path.join(SALIDA, n + ".png"));
};
/* EL TOQUE, MEDIDO (prevención de la v1.1: los botones de 36 de Posiciones
   no los midió nadie). DISENO.md §1.7: área de toque de 48 en el celu,
   contando el `::before` o `::after` invisible que agranda, y 12 entre vecinos. Devuelve
   los que no llegan, por nombre: [] es que está todo bien. */
/* LA ESCALA DE TÍTULOS (revisor, v1.2: el final de Posiciones salió a 22/600
   y §1.4 dice título = 22/700). Lo que está a la vista a 22 px con otro peso. */
const pesos = () => pg.evaluate(() => [...document.querySelectorAll("body *")].filter(e => {
  const cs = getComputedStyle(e);
  return e.getClientRects().length && cs.fontSize === "22px" && cs.fontWeight !== "700" &&
    [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 2);
}).map(e => (e.id || e.className || e.tagName) + " " + getComputedStyle(e).fontWeight));
/* VOLVER COMO EL USUARIO: en la compu, el eslabón del padre del camino
   (v1.10); en el celu, el "‹" */
const atras = async (zona, id) => {
  const e = `#camino${zona} .eslabon:last-of-type`;
  await pg.click(await pg.locator(e).isVisible() ? e : "#" + id);
};
/* lo apretado que asoma por una esquina redondeada (`asomaEnEsquinas` de
   tira.mjs, v1.27): arriba de todo y al fondo, que es donde está la última
   fila; el scroll vuelve a donde estaba */
const esquinas = async donde => {
  const y = await pg.evaluate(() => window.scrollY), l = [];
  for (const a of [0, 1e6]) { await pg.evaluate(a => window.scrollTo(0, a), a); await pg.waitForTimeout(80); l.push(...await asomaEnEsquinas(pg)); }
  await pg.evaluate(y => window.scrollTo(0, y), y); await pg.waitForTimeout(80);
  const u = [...new Set(l)];
  console.log(`esquinas, ${donde}:`, JSON.stringify(u), "(tiene que ser [])");
  if (u.length) console.log(`OJO: en ${donde} lo apretado asoma por una esquina redondeada: ${u.join(", ")}`);
};
const toques = () => pg.evaluate(() => {
  const px = v => (v && v.endsWith("px")) ? parseFloat(v) : 0;
  const els = [...document.querySelectorAll("button, select")].filter(el => {
    const r = el.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0 && el.offsetParent !== null &&
      getComputedStyle(el).visibility !== "hidden" && r.bottom > 0 && r.top < innerHeight)) return false;
    /* LO QUE TAPA EL VELO DE UNA HOJA NO SE TOCA (v1.4): la barra de los
       módulos queda debajo, y con dos botones lado a lado en la hoja de
       Posiciones salía "pegada" a ellos */
    const arriba = document.elementFromPoint((r.left + r.right) / 2, Math.min(innerHeight - 1, (r.top + r.bottom) / 2));
    return !(arriba && !el.contains(arriba) && (arriba.id === "fondoAjustes" ||
      (arriba.closest("#hojaPos, #hojaAjustes") && !el.closest("#hojaPos, #hojaAjustes"))));
  }).map(el => {
    const r = el.getBoundingClientRect();
    let l = r.left, t = r.top, d = r.right, b = r.bottom;
    for (const ps of ["::before", "::after"]) {
      const a = getComputedStyle(el, ps);
      if (!a.content || a.content === "none" || a.position !== "absolute") continue;
      l = Math.min(l, r.left + px(a.left)); t = Math.min(t, r.top + px(a.top));
      d = Math.max(d, r.right - px(a.right)); b = Math.max(b, r.bottom - px(a.bottom));
    }
    const nombre = el.id || (el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 18);
    return { nombre, l, t, d, b, r, el, nav: el.closest("nav, [role=group]") };
  });
  /* LAS EXCEPCIONES, ESCRITAS (v1.27, "el toque de 48 en lo que ya
     estaba"): un campo (select) de 44 o más es lo que pide §1.7 (campo =
     44) y no admite `::before` para agrandarse; lo que lo protege es el
     aire hasta el vecino, que mide `pegados`. Y Girar del costado del
     tablero va, a lo ancho, del borde de la pantalla a las casillas: no hay
     más lugar (v0.116); se mide su alto. */
  const vale = e => (e.el.tagName === "SELECT" && e.r.height >= 43.5) ||
    (e.el.id === "btnGirarTab" && e.b - e.t >= 47.5 && (e.l <= 1 || e.d >= innerWidth - 1));
  const chicos = els.filter(e => (e.d - e.l < 47.5 || e.b - e.t < 47.5) && !vale(e))
    .map(e => `${e.nombre} ${Math.round(e.d - e.l)}×${Math.round(e.b - e.t)}`);
  const pegados = [];
  for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
    /* los de una misma barra de navegación se reparten el ancho a propósito:
       cada uno es su área de toque entera (v1.3). Lo mismo un grupo
       (`role="group"`: la paleta de Armar, con paso de 52, y el conmutador
       blancas/negras, que va pegado; v1.4) */
    if (els[i].nav && els[i].nav === els[j].nav) continue;
    const A = els[i].r, B = els[j].r;
    const vert = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
    const hor = Math.min(A.right, B.right) - Math.max(A.left, B.left);
    const gap = vert > 0 ? Math.max(A.left, B.left) - Math.min(A.right, B.right)
              : hor > 0 ? Math.max(A.top, B.top) - Math.min(A.bottom, B.bottom) : 99;
    if (gap >= 0 && gap < 11.5) pegados.push(`${els[i].nombre}|${els[j].nombre} ${Math.round(gap)}`);
  }
  return { chicos, pegados };
});
/* frena solo al llegar a la última: el botón se deshabilita ahí, y sin esto
   el arnés se muere de timeout clickeando algo que no responde */
const avanzar = async n => {
  for (let i = 0; i < n; i++) {
    if (await pg.locator("#sig").isDisabled()) return;
    await pg.click(await pasar("sig"));
  }
};

/* LAS PERILLAS VIVEN ADENTRO DEL MENÚ DE AJUSTES desde la v0.91, así que para
   tocarlas hay que abrirlo, que es además lo que hace el usuario: esto no es un
   rodeo del arnés, es el camino de verdad. Se cierra siempre —si quedara
   abierto, la captura siguiente saldría con la hoja tapando media pantalla— y
   se devuelve el scroll a donde estaba, porque abrir el menú obliga a llevar la
   tuerca a la vista y eso mueve la página. */
const elegir = async (sel, valor) => {
  const y = await pg.evaluate(() => window.scrollY);
  await pg.click("#btnAjustes");
  await pg.waitForSelector("#hojaAjustes:not(.oculto)");
  /* [PC] desde la v1.9 en la compu es un menú con pastillas y sin "Listo":
     se toca la pastilla y se cierra con Esc, que es lo que hace el usuario */
  const pastilla = `${sel} + .ajSeg [data-v="${valor}"]`;
  if (await pg.locator(pastilla).isVisible()) {
    await pg.click(pastilla);
    await pg.keyboard.press("Escape");
  } else {
    await pg.selectOption(sel, valor);
    await pg.click("#cerrarAjustes");
  }
  await pg.evaluate(y => window.scrollTo(0, y), y);
  await pg.waitForTimeout(120);
};

/* MEDIR EN VEZ DE MIRAR (v0.92). Las dos preguntas que uno va a buscar a la
   captura —¿quedó algo encimado o pegado?, ¿quedó algo corrido?— se contestan
   con números, y son ~100 tokens contra los 1.670 de la pantalla a 2x. Van acá
   arriba y en cada corrida a propósito: `tira.mjs` lo usan las maquetas, que
   son desechables, así que sin un uso fijo el ayudante se rompería sin que se
   entere nadie. La tuerca contra la "R" es justo la medición que en la v0.91
   salió mal y mandó corregir 8 px que ya estaban bien. */
console.log("cabecera de la vista:", JSON.stringify({
  ...await espacios(pg, ".cabvista"),
  tuercaContraLaR: (await alinear(pg, ".cabvista h2", "#btnAjustes")).desvio,
}));

/* LA POSICIÓN INICIAL (v0.124): la Partida abre antes de la primera jugada.
   Se fotografía y se pasa a la primera, así el resto de las capturas sigue
   siendo el mismo que antes y la comparación byte a byte sirve. */
console.log("inicial:", JSON.stringify(await pg.evaluate(() => ({
  titulo: document.getElementById("vTit").textContent,
  sub: document.getElementById("vSub").textContent,
  anterior: document.getElementById("ant").disabled,
  elegidaEnLaTira: !!document.querySelector("#tiraSc .sel"),
  perdida: document.getElementById("mPerdida").textContent,
}))));
await foto("revision-inicio");
{ const a = await apagadosATeclado(pg);
  console.log("apagados al teclado, la Partida:", JSON.stringify(a), "(tiene que ser [])");
  if (a.length) console.log("OJO: botones apagados al alcance del teclado en la Partida: " + a.join(", ")); }
console.log("toque, partida:".padEnd(16), JSON.stringify(await toques()));
console.log("títulos, partida:".padEnd(16), JSON.stringify(await pesos()), "(22 px va a 700: [])");
await pg.click(await pasar("sig"));
await pg.waitForTimeout(200);
await foto("revision-1");
/* LA ELEGIDA EN CADA CATEGORÍA (v1.57, revisor de UX): la tira y la
   planilla, con cada color de categoría, el rival y la pendiente, en los
   anchos donde cambia la marca (la planilla de menos de 1000 lleva fondo;
   la de 1000 o más, no) */
{
  const malas = [];
  for (const w of [412, 386, 850, 1366]) {
    await pg.setViewportSize({ width: w, height: w > 700 ? 800 : 760 });
    await pg.waitForTimeout(250);
    for (const m of await elegidaEnCadaCategoria(pg)) malas.push(`a ${w}: ${m}`);
  }
  await pg.setViewportSize({ width: 412, height: 760 });
  await pg.waitForTimeout(250);
  console.log("la elegida, cada categoría:", malas.length, "(0)");
  for (const m of malas) console.log("OJO: la elegida en cada categoría " + m);
}
/* la vista desde su primer renglón: es donde se ve si la barra y la tarjeta
   quedaron pegadas, que es lo que pasó al reordenar en la v0.74 */
await pg.evaluate(() => {
  document.getElementById("zonaRevision").scrollIntoView({ block: "start" });
  window.scrollBy(0, -8);
});
await foto("revision-arriba");
await quietoAlPasar("el celu");

/* LAS TRES UBICACIONES DE LA EXPLICACIÓN (v0.64), sobre la misma jugada: es lo
   único que cambia entre las tres capturas. La jugada NO se elige a ojo —se
   avanza hasta la primera que tenga algo que explicar, leyendo la pantalla— y
   por eso sirve igual en cualquiera de las partidas de prueba.
   Esto se va junto con el interruptor, cuando el usuario elija una. */
/* La jugada NO se elige a ojo: se recorre la partida leyendo la pantalla y se
   vuelve a la que MÁS tiene para explicar. Una que solo dice el rumbo no sirve
   para juzgar la disposición, porque es la frase más corta de todas. */
const textos = [];
for (let i = 0; ; i++) {
  textos.push(((await pg.locator("#vExp").textContent()) || "").trim());
  if (await pg.locator("#sig").isDisabled()) break;
  await pg.click(await pasar("sig"));
}
/* Se prefiere la que MÁS tiene para explicar, salvo que haya un ataque doble:
   esa es la frase que la partida de prueba `doble` existe para mostrar, y
   dejarla al azar del largo la escondía detrás de otra más larga. */
let mejor = 0;
textos.forEach((t, i) => { if (t.length > textos[mejor].length) mejor = i; });
const conDoble = textos.findIndex(t => t.includes("ataque doble"));
if (conDoble >= 0) mejor = conDoble;
for (let i = textos.length - 1; i > mejor; i--) await pg.click(await pasar("ant"));
console.log("explicación:", JSON.stringify(textos[mejor]),
            `(jugada ${mejor + 1} de ${textos.length}; ` +
            `${textos.filter(Boolean).length} tienen algo que decir)`);
/* TOCAR LA FRASE ENCIENDE EL TABLERO (v0.69): no te lo explica, te lo muestra.
   La frase que señala algo lleva la clase `senala`; si no hay ninguna en esta
   jugada, se dice y no se saca la foto, en vez de sacar una foto vacía. */
const senala = pg.locator("#vExp span.senala").first();
if (await senala.count()) {
  await senala.click();
  await pg.evaluate(() => document.getElementById("tablero").scrollIntoView({ block: "start" }));
  await pg.evaluate(() => window.scrollBy(0, -60));
  await foto("senala-encendida");
  console.log("señala: ", JSON.stringify((await senala.textContent()).trim()));
  await senala.click();
} else console.log("señala:  (esta jugada no señala nada)");

/* LAS TRES POSICIONES DEL DIAL DE LA v0.77, sobre la misma jugada: cuánto habla
   la tarjeta. Se va con el dial, cuando el usuario elija. Además se recorre la
   partida entera en cada una y se cuenta cuántas jugadas hablan y cuántas
   frases salen, que es el número que decide. */
for (const largo of ["corta", "media", "larga"]) {
  await elegir("#largoExp", largo);
  await pg.waitForTimeout(150);
  await pg.evaluate(() => document.getElementById("tablero").scrollIntoView({ block: "start" }));
  await pg.evaluate(() => window.scrollBy(0, -190));
  await foto("largo-" + largo);
  await fotoDe("#veredicto", "tarjeta-" + largo + SUFIJO);
  console.log("largo " + largo.padEnd(6), JSON.stringify(await pg.evaluate(() => {
    const t = document.getElementById("vExp");
    return { frases: t.querySelectorAll("span.fr").length,
             texto: (t.textContent || "").trim() };
  })));
}
await elegir("#largoExp", "media");

/* La tarjeta como quedó: el título y UN renglón, que es la explicación o la
   frase fija de la categoría. Las tres ubicaciones que se comparaban acá se
   fueron con el interruptor en la v0.72. */
await pg.evaluate(() => document.getElementById("tablero").scrollIntoView({ block: "start" }));
await pg.evaluate(() => window.scrollBy(0, -60));
await foto("revision-tarjeta");
await fotoDe("#veredicto", "tarjeta" + SUFIJO);

/* PROBAR JUGADAS: LA VARIANTE (v0.66), sobre esa misma jugada. Las jugadas NO
   se eligen a ojo: se le piden a chess.js, y la primera es una legal que no sea
   la que se jugó de verdad, para que la captura muestre una comparación y no la
   misma jugada dos veces. */
const posPrueba = new Chess(fens[mejor + 1]);
const alterna = posPrueba.moves({ verbose: true })[0];
if (!alterna) console.log("OJO: sin alternativa legal, no hay capturas de la variante");
else {
  /* La variante se abre TOCANDO una pieza (v0.74): la puerta del botón se fue
     con la fila de botones grandes. Arranca de la posición de DESPUÉS de la
     jugada, o sea la del rival, así que la alternativa sale de ahí. Desde la
     v0.152 el primer toque solo marca la pieza —la tarjeta sigue siendo la de
     la jugada— y la variante se abre con el segundo, al jugar. */
  await pg.click(`#tablero [data-sq="${alterna.from}"]`);
  /* "prueba-2-elegida" se fue (22-dic, `capturasRepetidas`): desde la
     v0.152 el primer toque solo marca la pieza, y salía igual a esta */
  await foto("prueba-1-eligiendo");
  await pg.click(`#tablero [data-sq="${alterna.to}"]`);
  await pg.waitForFunction(
    () => !/^Probando/.test(document.getElementById("pTit").textContent || ""),
    null, { timeout: 30000 });
  await foto("prueba-3-resultado");

  /* LA RESPUESTA DEL RIVAL, que es lo que la v0.65 no dejaba hacer. Sale de la
     posición que quedó, así que también se la pide chess.js. */
  /* Se encadenan CINCO más, de los dos lados: es la pregunta de si la variante
     deja seguir la partida inventada o solo mide una jugada suelta. */
  posPrueba.move(alterna.san);
  let respuesta = null;
  for (let k = 0; k < 5; k++) {
    const m = posPrueba.moves({ verbose: true })[0];
    if (!m) break;
    respuesta = m;
    await pg.click(`#tablero [data-sq="${m.from}"]`);
    await pg.click(`#tablero [data-sq="${m.to}"]`);
    await pg.waitForFunction(
      () => !/^Probando/.test(document.getElementById("pTit").textContent || ""),
      null, { timeout: 30000 });
    posPrueba.move(m.san);
  }
  if (respuesta) {
    await foto("prueba-5-encadenada");
    await fotoDe("#prueba", "tarjeta-prueba" + SUFIJO);
  /* la maqueta del borde violeta se fue en la v0.71: el usuario eligió el color
     de la categoría mirando las dos. */
    /* LAS CUATRO FORMAS DEL DIAL DE LA v0.76, sobre la misma variante
       encadenada: es lo único que cambia entre las cuatro capturas. La pantalla
       se ancla arriba de la tarjeta que quedó más arriba, que es lo que el
       usuario ve al mirar el celu. Esto se va junto con el dial, cuando el
       usuario elija una forma. */
    for (const forma of ["sinLista", "abajo"]) {   /* (dos desde la v0.160) */
      await elegir("#formaPrueba", forma);
      await pg.evaluate(() => {
        const p = document.getElementById("prueba");
        const arriba = p.classList.contains("oculto") ? document.getElementById("veredicto") : p;
        arriba.scrollIntoView({ block: "start" });
        window.scrollBy(0, -14);
      });
      await foto("prueba-forma-" + forma);
      console.log("forma " + forma.padEnd(9),
        JSON.stringify(await pg.evaluate(() => ({
          tarjetaReal: !document.getElementById("veredicto").classList.contains("oculto"),
          probadasAbajo: document.querySelectorAll("#tiraSc .jg.inv").length,
          elegidaAbajo: (document.querySelector("#tiraSc .jg.sel") || {}).textContent || null
        }))));
    }
    /* queda en "abajo", donde la variante vive en la tira de la partida: es lo
       que mira lo que sigue ("adentro" se fue en la v0.160). */
    await elegir("#formaPrueba", "abajo");
    console.log("variante:", JSON.stringify(
      (await pg.evaluate(() => [...document.querySelectorAll("#tiraSc .jg.inv")].map(x => x.textContent).join(" "))).replace(/\s+/g, " ").trim()));

    /* volver a la PRIMERA jugada de la variante tocando su tira. Iba al
       arranque con data-v="0" hasta la v0.71, que le sacó ese eslabón. */
    await pg.click('#tiraSc .jg.inv[data-v="1"]');
    await foto("prueba-6-volviendo");
    /* LOS BORDES DE LA TIRA CON VARIANTE (v0.182): ninguna jugada cortada
       contra "‹" y la elegida fuera del desvanecido de 24 de cada lado, en la
       primera de la variante y en la última */
    const bordes = () => pg.evaluate(() => {
      const sc = document.getElementById("tiraSc"), sel = sc.querySelector(".sel");
      const x = sc.scrollLeft;
      const cortada = [...sc.children].some(h => h.offsetWidth && h.offsetLeft < x - 1 && h.offsetLeft + h.offsetWidth > x + 1);
      return { cortadaALaIzq: cortada,
               aireDerecha: Math.round(x + sc.clientWidth - sel.offsetLeft - sel.offsetWidth),
               aireIzquierda: Math.round(sel.offsetLeft - x) };
    });
    const enLaPrimera = await bordes();
    while (!(await pg.locator("#sig").isDisabled())) await pg.click(await pasar("sig"));
    console.log("tira con variante:", JSON.stringify({ primera: enLaPrimera, ultima: await bordes() }),
                "(sin cortada y con aire de 24 o más)");
    await pg.click('#tiraSc .jg.inv[data-v="1"]');
  }
  console.log("prueba:  ", JSON.stringify(await pg.locator("#pTit").textContent()),
              JSON.stringify(await pg.locator("#pSub").textContent()),
              JSON.stringify(await pg.locator("#pExp").textContent()));
  /* EL TABLERO NO ESPERA AL MOTOR, Y SE PUEDEN ENCADENAR (v0.79). Con el motor
     falso demorando a propósito, se miden dos tiempos desde el mismo click:
     cuánto tarda la pantalla en mostrar la jugada, y cuánto en mostrar el
     veredicto. Si el dibujo esperara al motor los dos números serían iguales.

     Y SE MIRA EL TABLERO DE VERDAD, no la tarjeta: la versión vieja también
     decía "Probando Xx" enseguida, pero el tablero se quedaba en la posición
     anterior hasta que volvía el motor. Medido contra la v0.78, ahí está la
     diferencia. Se lee la pieza dibujada en la casilla de destino, que se
     puede porque el `<rect>` que recibe el toque y el `<use>` de la pieza
     comparten las mismas coordenadas.

     Y en el medio se juega OTRA sin esperar a la primera, que es lo que antes
     no se podía: el toque volvía sin hacer nada mientras el motor pensaba. */
  await elegir("#formaPrueba", "abajo");
  /* AL FINAL DE LA LÍNEA PRIMERO: acá arriba el arnés volvió a la primera
     jugada de la variante para mirarla, así que la posición en pantalla no es
     la que `posPrueba` viene siguiendo. Sin esto, las jugadas de abajo son
     ilegales en lo que se ve y los toques no hacen nada. */
  while (!(await pg.locator("#sig").isDisabled())) await pg.click(await pasar("sig"));
  const desdeAca = new Chess(posPrueba.fen());
  const uno = desdeAca.moves({ verbose: true })[0];
  if (uno) {
    const t0 = Date.now();
    await pg.click(`#tablero [data-sq="${uno.from}"]`);
    await pg.click(`#tablero [data-sq="${uno.to}"]`);
    await pg.waitForFunction(
      () => /^Probando/.test(document.getElementById("pTit").textContent || ""),
      null, { timeout: 5000 });
    const dibujo = Date.now() - t0;
    /* ¿La casilla de ORIGEN ya quedó vacía, con el veredicto todavía sin
       llegar? Se mira el origen y no el destino, y costó una medición: si la
       jugada es una captura, en el destino hay una pieza en las dos versiones
       —la que se come— y el número da true aunque el tablero no se haya movido.
       El origen no tiene esa ambigüedad: o la pieza se fue, o sigue ahí. */
    const origenVacio = await pg.evaluate(sq => {
      const rect = document.querySelector(`#tablero [data-sq="${sq}"]`);
      if (!rect) return null;
      const t = `translate(${rect.getAttribute("x")} ${rect.getAttribute("y")})`;
      return ![...document.querySelectorAll("#tablero use")]
        .some(u => (u.getAttribute("transform") || "").startsWith(t));
    }, uno.from);
    desdeAca.move(uno.san);
    /* la segunda, encadenada mientras la primera todavía piensa */
    const dos = desdeAca.moves({ verbose: true })[0];
    let encadenadas = 1;
    if (dos) {
      await pg.click(`#tablero [data-sq="${dos.from}"]`);
      await pg.click(`#tablero [data-sq="${dos.to}"]`);
      encadenadas = await pg.evaluate(() =>
        document.querySelectorAll("#tiraSc .jg.inv").length);
    }
    const pendientes = await pg.evaluate(() =>
      [...document.querySelectorAll("#tiraSc .jg.inv .sm")].filter(x => x.textContent === "\u2026").length);
    await foto("encadenadas");
    /* las pendientes que se completan solas, quietas (`vigilarQuieto`,
       segunda parte, 17-dic): desde que los dos toques ya pasaron hasta que
       la última tiene veredicto, nada que no cambió se corre */
    await vigilarQuieto(pg);
    await pg.waitForFunction(
      () => !/^Probando/.test(document.getElementById("pTit").textContent || ""),
      null, { timeout: 30000 });
    await pg.waitForTimeout(150);
    ojosQuieto("las encadenadas, mientras se completan solas", await leerQuieto(pg));
    console.log("encadenar:", JSON.stringify({
      dibujoMs: dibujo, veredictoMs: Date.now() - t0, origenVacio,
      eslabonesAlToque: encadenadas, sinVeredictoTodavia: pendientes }));

    /* LA BARRA EN VIVO (v1.41): una jugada más y se anota cada estado de la
       barra mientras piensa. Medida y no foto: lo provisional dura décimas
       con el motor falso, y una foto agarraría un estado distinto en cada
       corrida. Tiene que haber cifras marcadas `.vivo` (no "…") y terminar
       firme, sin `.vivo`, con la cifra de la fila. */
    if (dos) desdeAca.move(dos.san);
    const tres = desdeAca.moves({ verbose: true })[0];
    if (tres) {
      await pg.evaluate(() => {
        window.__barra = [];
        const anotar = () => {
          const b = [...document.querySelectorAll("#evalh, #evalbar")].find(x => !x.classList.contains("oculto"));
          if (!b) return;
          const r = b.querySelector(".num").getBoundingClientRect();
          const e = { vivo: b.classList.contains("vivo"), num: b.querySelector(".num").textContent,
                      x: Math.round(r.left), y: Math.round(r.top) };
          const u = window.__barra.at(-1);
          if (!u || u.vivo !== e.vivo || u.num !== e.num || u.x !== e.x || u.y !== e.y) window.__barra.push(e);
        };
        window.__obsBarra = new MutationObserver(anotar);
        for (const b of document.querySelectorAll("#evalh, #evalbar"))
          window.__obsBarra.observe(b, { attributes: true, childList: true, subtree: true, characterData: true });
      });
      await pg.click(`#tablero [data-sq="${tres.from}"]`);
      await pg.click(`#tablero [data-sq="${tres.to}"]`);
      /* y la barra que pasa de en vivo a firme, con la tarjeta que llega
         (segunda parte de "todo lo que cambia solo, quieto", 17-dic): se
         prende apenas vuelve el toque; esperar dos cuadros dejaba pasar el
         análisis entero con el motor falso y no medía nada (0 tandas) */
      await vigilarQuieto(pg);
      await pg.waitForFunction(
        () => !/^Probando/.test(document.getElementById("pTit").textContent || ""),
        null, { timeout: 30000 });
      await pg.waitForTimeout(100);
      const barra = await pg.evaluate(() => { window.__obsBarra.disconnect(); return window.__barra; });
      ojosQuieto("la barra de vivo a firme", await leerQuieto(pg));
      const vivas = barra.filter(e => e.vivo);
      const ult = barra.at(-1) || {};
      console.log("barra en vivo:", JSON.stringify(barra));
      if (!vivas.length) console.log("OJO: la barra en vivo no mostró ninguna cifra provisional mientras pensaba");
      if (vivas.some(e => !/^[+-]?(\d|M)/.test(e.num))) console.log("OJO: la barra en vivo marcó provisional algo que no es una cifra");
      if (ult.vivo || ult.num === "\u2026") console.log("OJO: la barra en vivo no quedó firme al terminar");
      /* LO QUE SE ACTUALIZA SOLO NO SALTA (revisor de UX, v1.41; causa A: se
         juzgó un cuadro de algo que es una secuencia). Entre dos estados en
         vivo de la misma jugada, sin que nadie toque nada, el número no se
         corre más de 24 px: con las cifras cruzando el cero, saltaba de
         punta a punta de la barra. */
      for (let k = 1; k < barra.length; k++) {
        const a = barra[k - 1], z = barra[k];
        if (a.vivo && z.vivo && Math.max(Math.abs(z.x - a.x), Math.abs(z.y - a.y)) > 24)
          console.log(`OJO: el número de la barra salta mientras piensa: ${a.num} (${a.x}, ${a.y}) → ${z.num} (${z.x}, ${z.y})`);
      }
    }
  }

  /* al volver a la partida, la pantalla tiene que quedar EXACTAMENTE como
     estaba: es lo que dice, mirándolo, que la variante no ensució nada */
  await pg.click("#btnProbar");
  await foto("prueba-4-vuelta");
}

/* la pantalla entera: con la disposición de la v0.74 entra todo —barra,
   tarjeta, tablero, tira y curva— y eso es justamente lo que hay que mirar */
await pg.evaluate(() => document.getElementById("tablero").scrollIntoView({ block: "start" }));
await pg.evaluate(() => window.scrollBy(0, -60));
await foto("revision-tablero-y-curva");
await avanzar(13);
await foto("revision-final");
await fotoDe("#curva", "curva");
/* la barra sola: cómo termina la partida se juega en 16 px de alto, y en la
   captura de la pantalla entera esa franja es demasiado chica para juzgarla */
await fotoDe("#evalh", "barra" + SUFIJO);
/* la jugada ANTERIOR a la última: en la partida que termina en mate es la que
   permite el mate, o sea la otra mitad del arreglo de la v0.60 */
await pg.click(await pasar("ant"));
await foto("revision-anteultima");

/* Parado JUSTO en una jugada marcada: es donde se ve si la marca queda tapada
   por la raya del "estás acá", que es la única que nunca puede desaparecer.
   La jugada NO se elige a ojo: se lee la posición de una marca del HTML y se
   toca la curva ahí, que es lo mismo que haría el dedo. */
/* (desde la v0.160 la curva usa siempre el punto chico, sin ajuste) */
await pg.waitForTimeout(200);
const donde = await pg.evaluate(() => {
  const pt = document.querySelector("#curva .pt");
  return pt ? parseFloat(pt.style.left) / 100 : null;
});
if (donde === null) { console.log("OJO: la curva no tiene ni una marca"); }
else {
  const caja = await pg.locator("#curva").boundingBox();
  await pg.mouse.click(caja.x + caja.width * donde, caja.y + caja.height / 2);
  await pg.waitForTimeout(250);
  await fotoDe("#curva", "marcas-encima-punto");
}

/* lo que dice la cabecera y el cierre, en texto: una captura no deja copiar y
   pegar el resultado a una prueba, y esto sí */
/* la alineación de la tira, medida en la app de verdad: el vértice del chevron
   contra el centro de la mayúscula. Es lo que `medirTira()` deja acomodado, y
   si algún día se rompe, se rompe acá y no en el celular. */
console.log("tira:     ", await pg.evaluate(() => {
  const jg = document.querySelector("#tiraSc .jg");
  const cs = getComputedStyle(jg);
  const cv = document.createElement("canvas").getContext("2d");
  cv.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const cap = cv.measureText("N").actualBoundingBoxAscent;
  const sonda = document.createElement("span");
  sonda.style.cssText = "display:inline-block;width:0;height:0";
  jg.appendChild(sonda);
  const base = sonda.getBoundingClientRect().top;
  sonda.remove();
  const p = document.querySelector("#ant path").getBoundingClientRect();
  const sel = document.querySelector("#tiraSc .jg.sel").getBoundingClientRect();
  return JSON.stringify({
    verticeChevron: +((p.top + p.bottom) / 2).toFixed(1),
    centroDeLaN: +(base - cap / 2).toFixed(1),
    recuadroArriba: +((base - cap) - sel.top).toFixed(1),
    recuadroAbajo: +(sel.bottom - base).toFixed(1) });
}));

/* CUÁNTO HABLA LA TARJETA, recorriendo la partida entera en cada posición del
   dial: es el número que decide cuál queda. Las evaluaciones son inventadas
   (motor falseado), pero cuántas jugadas tienen algo que decir no depende de
   eso sino de la posición, que es de verdad. */
for (const largo of ["corta", "media", "larga"]) {
  await elegir("#largoExp", largo);
  while (!(await pg.locator("#ant").isDisabled())) await pg.click(await pasar("ant"));
  let hablan = 0, frases = 0, largos = 0;
  for (let i = 0; ; i++) {
    const d = await pg.evaluate(() => {
      const t = document.getElementById("vExp");
      return { n: t.classList.contains("oculto") ? 0 : t.querySelectorAll("span.fr").length,
               c: (t.textContent || "").trim().length };
    });
    if (d.n) { hablan++; frases += d.n; largos = Math.max(largos, d.c); }
    if (await pg.locator("#sig").isDisabled()) break;
    await pg.click(await pasar("sig"));
  }
  console.log(`habla ${largo.padEnd(6)}`, JSON.stringify(
    { jugadasQueHablan: hablan, frases, masLarga: largos }));
}
await elegir("#largoExp", "media");

console.log("cabecera:", JSON.stringify(await pg.locator("#revRival").textContent()),
            JSON.stringify(await pg.locator("#revFin").textContent()));
const cierreEl = pg.locator(".tira .cierre");
console.log("cierre:  ", await cierreEl.count() ? JSON.stringify((await cierreEl.textContent()).trim()) : "(no hay)");

/* LA PASADA ANCHA (v0.80). Todo lo de arriba se dibuja a 412 x 760, que es el
   celular del usuario y donde se toman las decisiones. Esto es lo otro: la app
   en una compu, que hasta la v0.80 no existía —el archivo entero tenía UNA
   media query y era la de claro contra oscuro— y por eso nadie había visto que
   los combos salían blancos sobre blanco ni que la tira no se podía arrastrar.
   Se dibuja a 1280 x 800, y además a 1050 y 1049, que son los dos lados del
   corte: es donde se rompe si alguien toca los anchos. */
/* LA HOJA DE AJUSTES ABIERTA (v0.103), en el celu: hasta acá ninguna captura
   la mostraba, y es una pantalla de la etapa 1. Se abre y se cierra con el
   mismo camino que `elegir` y se devuelve el scroll, así las capturas que
   siguen no cambian. */
{
  const y = await pg.evaluate(() => window.scrollY);
  await pg.click("#btnAjustes");
  await pg.waitForSelector("#hojaAjustes:not(.oculto)");
  console.log("hoja de ajustes:", JSON.stringify({
    ...await espacios(pg, "#hojaAjustes"),
    alto: await pg.evaluate(() => Math.round(document.getElementById("hojaAjustes").getBoundingClientRect().height)),
  }));
  await foto("ajustes");
  /* Y LA HOJA SCROLLEADA HASTA EL FINAL (v0.143.1). La de arriba la muestra sin
     scrollear, así que desde la v0.143 —que mudó la atribución de las piezas al
     pie de la hoja— había una parte de la app que ninguna captura registraba, y
     la comparación byte a byte de cada tanda no la cubría. Lo notó el revisor. */
  await pg.evaluate(() => { const h = document.getElementById("hojaAjustes"); h.scrollTop = h.scrollHeight; });
  await pg.waitForTimeout(150);
  console.log("hoja de ajustes, al fondo:", JSON.stringify(await pg.evaluate(() => {
    const h = document.getElementById("hojaAjustes"), c = document.querySelector(".ajCredito");
    const rc = c.getBoundingClientRect(), rh = h.getBoundingClientRect();
    const toque = [...c.querySelectorAll("a")].map(a => {
      const r = a.getBoundingClientRect(), cs = getComputedStyle(a, "::before");
      const dy = parseFloat(cs.top) || 0, dx = parseFloat(cs.left) || 0;
      return Math.round(r.height - 2 * dy) + "x" + Math.round(r.width - 2 * dx);
    });
    return { renglones: c.getClientRects().length, alBorde: +(rh.bottom - rc.bottom).toFixed(1), toque };
  })));
  await foto("ajustes-fondo");
  /* EL GRUPO "LA APP" (v1.39): sale solo con dedo y fuera de la app
     instalada, y el arnés arranca sin dedo, así que ninguna captura lo
     tendría. Se prende a mano, al fondo, a 412 y a 386 (la nota en dos
     renglones), y se mide el aire entre la nota y el botón. */
  for (const w of [412, 386]) {
    await pg.setViewportSize({ width: w, height: 760 });
    await pg.evaluate(() => { document.getElementById("ajApp").classList.remove("oculto");
      const h = document.getElementById("hojaAjustes"); h.scrollTop = h.scrollHeight; });
    await pg.waitForTimeout(150);
    console.log(`hoja de ajustes con "La app", a ${w}:`, JSON.stringify(await pg.evaluate(() => {
      const t = document.querySelector("#ajApp .ajFila > span").getBoundingClientRect(), b = document.getElementById("instalarApp").getBoundingClientRect();
      return { aire: Math.round(b.left - t.right), botón: Math.round(b.width) + "x" + Math.round(b.height),
               renglones: (n => Math.round(n.getBoundingClientRect().height / parseFloat(getComputedStyle(n).lineHeight)))(document.querySelector("#ajApp .ajNota")) };
    })), "(aire 12 o más)");
    await foto(w === 412 ? "ajustes-instalar" : "ajustes-instalar-386");
  }
  await pg.evaluate(() => document.getElementById("ajApp").classList.add("oculto"));
  await pg.setViewportSize({ width: 412, height: 760 });
  /* EL AVISO DE INSTALAR, QUE LLEGA SOLO (`vigilarQuieto`, segunda parte,
     21-dic): Chrome manda `beforeinstallprompt` cuando quiere, con Ajustes
     abierto o no, y el grupo "La app" aparece sin que Juan toque nada. Se
     dispara el evento de verdad (el camino de la app: el escuchador y
     `ofrecerInstalar`), con un dedo de mentira en `matchMedia` porque el
     arnés arranca sin dedo, arriba y al fondo de la hoja. */
  for (const donde of ["arriba", "al fondo"]) {
    await pg.evaluate(alFondo => {
      const h = document.getElementById("hojaAjustes"); h.scrollTop = alFondo ? h.scrollHeight : 0;
      window.__mmViejo = window.matchMedia;
      window.matchMedia = q => /pointer:\s*coarse/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : window.__mmViejo.call(window, q);
    }, donde === "al fondo");
    await pg.waitForTimeout(100);
    await vigilarQuieto(pg);
    await pg.evaluate(() => window.dispatchEvent(new Event("beforeinstallprompt", { cancelable: true })));
    await pg.waitForTimeout(200);
    ojosQuieto(`Ajustes ${donde}, cuando llega el aviso de instalar`, await leerQuieto(pg));
    await pg.evaluate(() => { window.matchMedia = window.__mmViejo; document.getElementById("ajApp").classList.add("oculto"); });
  }
  await pg.evaluate(() => { document.getElementById("hojaAjustes").scrollTop = 0; });
  await pg.click("#cerrarAjustes");
  await pg.evaluate(y => window.scrollTo(0, y), y);
  await pg.waitForTimeout(120);
}
console.log("");
/* DE ACÁ PARA ABAJO SE DIBUJA UNA COMPU, así que hay que deshacer el `hasTouch`
   de arriba: si no, las reglas de `@media (hover: hover)` no existirían y la
   pasada ancha estaría midiendo una pantalla que no es la que se quiere probar.
   Va por CDP porque `hasTouch` se fija al crear la página y no se puede cambiar,
   y crear otra costaría volver a analizar la partida entera. */
/* 1500 y 1499 son los dos lados del corte de TRES columnas (v0.90), igual que
   1110 y 1109 lo son del de dos. */
for (const [w, h, n] of [[1280, 800, "ancho"], [1110, 800, "ancho-justo"],
                         [1109, 800, "ancho-angosto"], [1500, 800, "tres"],
                         [1499, 800, "tres-angosto"]]) {
  await pg.setViewportSize({ width: w, height: h });
  await pg.waitForTimeout(300);
  await pg.evaluate(() => document.getElementById("zonaRevision").scrollIntoView({ block: "start" }));
  await pg.evaluate(() => window.scrollBy(0, -10));
  await foto(n);
  console.log(n.padEnd(15), JSON.stringify(await pg.evaluate(() => {
    const r = q => { const e = document.querySelector(q); if (!e) return null;
      const b = e.getBoundingClientRect();
      return { x: Math.round(b.x), ancho: Math.round(b.width) }; };
    /* el LADO del tablero es lo que compran los cambios de la v0.86 en
       adelante: en una compu el tablero está limitado por el alto, así que
       cada píxel que otra cosa deja de gastar arriba es un píxel de tablero. */
    /* el que importa es el SVG y no su caja: la caja se estira al ancho de la
       columna y el tablero lo limita el ALTO (el clamp de la media query). */
    const t = document.querySelector("svg.tab").getBoundingClientRect();
    /* LA CURVA CRUZA LAS DOS COLUMNAS desde la v0.88, y lo que se mide es que
       sea más ancha que la principal y que arranque donde arranca ella: si
       quedara corrida, la jugada 20 de la curva no caería debajo de la 20 de
       la tira. `orden` es el orden vertical de verdad, leído de la pantalla,
       porque el precio que este cambio parecía tener era que la curva
       terminara DEBAJO de los cuadritos. */
    const y = q => Math.round(document.querySelector(q).getBoundingClientRect().y);
    const orden = [["tira", "#tira"], ["curva", "#curva"], ["cuadritos", ".pabajo .metricas"]]
      .sort((a, b) => y(a[1]) - y(b[1])).map(p => p[0]).join(" > ");
    /* la tarjeta al costado no se ve en el orden vertical sino en la X: en tres
       columnas termina ANTES de donde empieza el tablero */
    const tj = document.getElementById("veredicto").getBoundingClientRect();
    const tb = document.querySelector("svg.tab").getBoundingClientRect();
    return { principal: r(".principal"), lista: r("#jugadas"), tablero: Math.round(t.width),
             curva: r("#curva"), orden, tarjetaAlaIzq: Math.round(tj.right) <= Math.round(tb.left),
             eval: document.getElementById("verEval").value,
             desborde: document.documentElement.scrollWidth > window.innerWidth };
  })));
}
/* Las dos formas de la lista, una captura cada una: son dos densidades y cuál
   sirve se decide mirándolas. */
await pg.setViewportSize({ width: 1280, height: 800 });
for (const f of ["planilla"]) {   /* "una por renglón" se fue en la v0.160 */
  await pg.waitForTimeout(250);
  await pg.evaluate(() => document.getElementById("zonaRevision").scrollIntoView({ block: "start" }));
  await pg.evaluate(() => window.scrollBy(0, -10));
  await foto("ancho-" + f);
}
/* DESDE LA v0.125 en la compu la tira no se ve (queda "‹ ›" al pie de la
   lista), así que el arrastre y la rueda se miden a 900 de ancho, donde la
   Partida es la columna del celu y el mouse se la encuentra. */
await pg.setViewportSize({ width: 900, height: 800 });
await pg.waitForTimeout(300);

/* EL ARRASTRE Y LA RUEDA de la tira, con el mouse de verdad: con el dedo se
   scrollea sola, pero con mouse arrastrar un overflow-x selecciona el texto y
   la rueda vertical no la mueve. Se mide que se mueva, que NO seleccione, que
   un clic siga navegando y que la rueda no se lleve la página puesta. */
await pg.evaluate(() => document.getElementById("tira").scrollIntoView({ block: "center" }));
await pg.waitForTimeout(200);
const cajaTira = await pg.locator("#tiraSc").boundingBox();
const yTira = cajaTira.y + cajaTira.height / 2;
const izq = () => pg.evaluate(() => document.getElementById("tiraSc").scrollLeft);
await pg.evaluate(() => { document.getElementById("tiraSc").scrollLeft = 200; });
const antesArr = await izq();
await pg.mouse.move(cajaTira.x + cajaTira.width - 40, yTira);
await pg.mouse.down();
for (let i = 1; i <= 6; i++) await pg.mouse.move(cajaTira.x + cajaTira.width - 40 - i * 20, yTira);
const durante = await izq();
const seleccion = await pg.evaluate(() => (window.getSelection().toString() || "").trim());
await pg.mouse.up();
console.log("arrastre:      ", JSON.stringify(
  { scrollLeft: antesArr + " -> " + durante, seleccionoTexto: seleccion }));
const selAntes = await pg.locator("#tiraSc .jg.sel .sa").textContent();
await pg.locator("#tiraSc .jg:not(.sel)").nth(3).click();
await pg.waitForTimeout(300);
console.log("clic:          ", JSON.stringify(
  { de: selAntes, a: await pg.locator("#tiraSc .jg.sel .sa").textContent() }));
await pg.evaluate(() => { document.getElementById("tiraSc").scrollLeft = 100; });
const pagAntes = await pg.evaluate(() => window.scrollY);
const tiraAntes = await izq();
await pg.mouse.move(cajaTira.x + cajaTira.width / 2, yTira);
await pg.mouse.wheel(0, 200);
await pg.waitForTimeout(250);
console.log("rueda:         ", JSON.stringify(
  { tira: tiraAntes + " -> " + await izq(),
    pagina: pagAntes + " -> " + await pg.evaluate(() => window.scrollY) }));

/* LO QUE SOLO EXISTE CON MOUSE (v0.82), medido y no leído del código. */
await pg.setViewportSize({ width: 1280, height: 860 });
await pg.waitForTimeout(350);
await pg.evaluate(() => document.getElementById("zonaRevision").scrollIntoView({ block: "start" }));
await pg.waitForTimeout(200);
const tiempos = await pg.evaluate(() =>
  [...document.querySelectorAll("#jugadas .se")].slice(0, 6).map(e => e.textContent));
console.log("tiempos:       ", JSON.stringify(tiempos),
  tiempos.every(t => t === "\u00b7")
    ? "(esta partida no trae reloj; con `npm run mirar reloj` salen números)" : "");

/* LA PREVIA: pasar el mouse por una jugada muestra esa posición y al salir
   devuelve EXACTAMENTE lo que había. Se mide el tablero entero, no un pedazo:
   lo que interesa es que no quede nada distinto. */
const tablero = () => pg.evaluate(() => document.getElementById("tablero").innerHTML);
const elegida = () => pg.evaluate(() =>
  ((document.querySelector("#jugadas .jg.sel") || {}).textContent || "").trim());
const t0 = await tablero(), e0 = await elegida();
await pg.locator("#jugadas .jg").nth(12).hover();
/* v0.139: la previa espera (500 ms desde la v0.141) antes de aparecer, así que recién entrado el
   mouse el tablero tiene que seguir igual. Es lo que evita que parpadee al
   cruzar la lista. */
await pg.waitForTimeout(300);
const tPronto = await tablero();
await pg.waitForTimeout(400);
const t1 = await tablero();
/* y con la previa ya abierta, el renglón de al lado no vuelve a esperar ni pasa
   por la posición real: a los 40 ms ya es OTRA previa */
await pg.locator("#jugadas .jg").nth(14).hover();
await pg.waitForTimeout(40);
const tVecino = await tablero();
await pg.locator("#jugadas .jg").nth(12).hover();
await pg.waitForTimeout(150);
/* v0.141: pararse en los segundos, entre las dos jugadas del renglón, no
   cierra la previa. Es lo que dejaba pasar a la de al lado sin que se fuera. */
/* sin reloj la planilla de la compu no tiene la columna (v1.8): el hueco
   entre las dos mitades del renglón es lo que queda entre las jugadas */
{
  const se = pg.locator("#jugadas .se").nth(12);
  if (await se.isVisible()) await se.hover();
  else {
    const b = await pg.locator("#jugadas .jg").nth(12).boundingBox();
    await pg.mouse.move(b.x + b.width + 8, b.y + b.height / 2);
  }
}
await pg.waitForTimeout(250);
const tSegundos = await tablero();
/* v0.142: pero si el mouse se QUEDA ahí, a los 500 ms se cierra */
await pg.waitForTimeout(450);
const tQuieto = await tablero();
await pg.screenshot({ path: path.join(SALIDA, "previa" + SUFIJO + ".png") });
await pg.mouse.move(5, 5);
await pg.waitForTimeout(250);
console.log("previa:        ", JSON.stringify(
  { esperaAntesDeAparecer: tPronto === t0, cambioElTablero: t0 !== t1,
    elVecinoNoEspera: tVecino !== t0 && tVecino !== t1,
    sigueSobreLosSegundos: tSegundos === t1, ySeCierraSiSeQueda: tQuieto === t0,
    volvioIgual: t0 === (await tablero()),
    yNoNavego: e0 === (await elegida()) }));

/* LA RUEDA SOBRE EL TABLERO pasa de jugada. */
const cajaTab = await pg.locator("#tablero").boundingBox();
const antesRueda = await elegida();
/* UN CLIC DE RUEDA ES UNA JUGADA, mande lo que mande (v0.139). Se mide con los
   dos valores que manda un mouse de verdad —100 y 120— y contando jugadas.
   OJO: a escala 2 Chromium entrega LA MITAD de lo que se le pide (medido: en una
   página a escala 1 llegan enteros), y por eso la versión vieja acá pasaba una
   sola con 120 mientras que en la compu de Juan pasaba 2 o 3. Los tres de 30 del
   final son el trackpad: llegan como 15 y recién el tercero junta los 40. */
const cualElegida = () => pg.evaluate(() =>
  [...document.querySelectorAll("#jugadas .jg")].findIndex(e => e.classList.contains("sel")));
await pg.mouse.move(cajaTab.x + cajaTab.width / 2, cajaTab.y + cajaTab.height / 2);
const pasos = [];
for (const d of [100, 120, 100, -100, 30, 30, 30, 400]) {
  const a = await cualElegida();
  await pg.mouse.wheel(0, d);
  await pg.waitForTimeout(250);
  pasos.push(d + ":" + ((await cualElegida()) - a));
}
console.log("rueda tablero: ", JSON.stringify({ de: antesRueda, a: await elegida(), pasos }));

/* LA TECLA `n` SALTA AL PRÓXIMO ERROR, y el símbolo dice si acertó. */
await pg.keyboard.press("n");
await pg.waitForTimeout(400);
console.log("tecla n:       ", JSON.stringify(await pg.evaluate(() => {
  const s = document.querySelector("#jugadas .jg.sel");
  return s ? { jugada: s.querySelector(".sa").textContent,
               simbolo: s.querySelector(".sm").textContent } : null;
})));
/* ARRASTRAR UNA PIEZA (v0.84), con el mouse de verdad. Se vuelve a una jugada
   conocida para que la posición sea determinista y la jugada salga de chess.js,
   no de mirar el tablero. */
if (await pg.locator("#prueba").isVisible()) await pg.locator("#prueba button").first().click();
for (let i = 0; i < 60; i++) { if (await pg.locator("#ant").isDisabled()) break; await pg.click(await pasar("ant")); }
/* 7 y no 6 desde la v0.124: el primer paso sale de la posición inicial */
for (let i = 0; i < 7; i++) await pg.click(await pasar("sig"));
await pg.waitForTimeout(300);
await pg.evaluate(() => document.getElementById("tablero").scrollIntoView({ block: "center" }));
await pg.waitForTimeout(250);
const mv = new Chess(fens[7]).moves({ verbose: true })[0];
const medio = async sq => {
  const c = await pg.locator(`#tablero [data-sq="${sq}"]`).boundingBox();
  return { x: c.x + c.width / 2, y: c.y + c.height / 2 };
};
const desdeXY = await medio(mv.from), hastaXY = await medio(mv.to);
await pg.mouse.move(desdeXY.x, desdeXY.y);
await pg.mouse.down();
await pg.mouse.move(desdeXY.x + 14, desdeXY.y + 14);
await pg.waitForTimeout(150);
const enElAire = await pg.evaluate(sq => {
  /* desde la v1.70 la que vuela es la suelta (`.piezaEnElAire`, fija a la
     ventana) y la del tablero queda escondida: se mira que la suelta se
     haya corrido de su casilla, no un número */
  const p = document.querySelector(`#tablero [data-pz="${sq}"]`);
  const a = document.querySelector(".piezaEnElAire");
  const r = document.querySelector(`#tablero rect[data-sq="${sq}"]`).getBoundingClientRect();
  const b = a && a.getBoundingClientRect();
  return { corrida: !!b && (Math.abs(b.left - r.left) > 1 || Math.abs(b.top - r.top) > 1),
           sordaAlMouse: !!a && getComputedStyle(a).pointerEvents === "none",
           escondida: !!p && getComputedStyle(p).visibility === "hidden" };
}, mv.from);
await pg.mouse.move(hastaXY.x, hastaXY.y);
await pg.mouse.up();
await pg.waitForFunction(() => !/^Probando/.test(document.getElementById("pTit").textContent || ""),
  null, { timeout: 30000 });
await pg.waitForTimeout(300);
console.log("arrastre pieza:", JSON.stringify(
  { jugada: mv.from + "->" + mv.to, enElAire,
    quedo: (await pg.locator("#pTit").textContent()).trim() }));
if (await pg.locator("#prueba").isVisible()) await pg.locator("#prueba button").first().click();

/* LO QUE UN MOUSE DE VERDAD HACE Y EL ARNÉS NO HACÍA (v0.144): dejar el mouse
   QUIETO sobre la lista mientras se pasa con el teclado, soltar una pieza
   AFUERA del tablero, y usar las flechas con una variante abierta. Las cuatro
   fallas pasaban todas las medidas de arriba, que siempre mueven el mouse
   antes de mirar. */
{
  const sel = () => pg.evaluate(() => +(document.querySelector("#jugadas .jg.sel") || { dataset: {} }).dataset.i);
  const enElAireAhora = () => pg.evaluate(() =>
    [...document.querySelectorAll("#tablero [data-pz]")].some(p => p.style.pointerEvents === "none"));
  /* 1. el mouse apoyado en la lista y doce flechas: la lista scrollea debajo
     del puntero, y el tablero NO tiene que irse a la jugada que quedó ahí */
  const cj = await pg.locator("#jugadas .jg").nth(9).boundingBox();
  await pg.mouse.move(cj.x + cj.width / 2, cj.y + cj.height / 2);
  for (let i = 0; i < 12; i++) { await pg.keyboard.press("ArrowRight"); await pg.waitForTimeout(30); }
  const q0 = await tablero();
  await pg.waitForTimeout(800);
  const quietoNoPrevisualiza = q0 === (await tablero());
  /* y moverlo de verdad adentro del mismo renglón sí la pide */
  await pg.mouse.move(cj.x + cj.width / 2 + 3, cj.y + cj.height / 2 + 1);
  await pg.waitForTimeout(700);
  const sobre = await pg.evaluate(([x, y]) => {
    const e = document.elementFromPoint(x, y), j = e && e.closest(".jg");
    return j ? +j.dataset.i : null; }, [cj.x + cj.width / 2 + 3, cj.y + cj.height / 2 + 1]);
  const moverSiLaPide = sobre === null || sobre === (await sel()) || q0 !== (await tablero());
  await pg.mouse.move(5, 5); await pg.waitForTimeout(250);
  /* 2. Alt+← es del navegador: ni se lo come ni pasa jugada */
  const s0 = await sel();
  const altComido = await pg.evaluate(() => {
    const e = new KeyboardEvent("keydown", { key: "ArrowLeft", altKey: true, bubbles: true, cancelable: true });
    document.body.dispatchEvent(e); return e.defaultPrevented; });
  const altNoNavega = s0 === (await sel());
  /* 3. soltar la pieza afuera del tablero: vuelve a su casilla y no sigue al mouse */
  const mv2 = new Chess(fens[(await sel()) + 1]).moves({ verbose: true })[0];
  const o = await medio(mv2.from), ct = await pg.locator("#tablero").boundingBox();
  await pg.mouse.move(o.x, o.y); await pg.mouse.down();
  await pg.mouse.move(o.x + 12, o.y + 12);
  await pg.mouse.move(ct.x - 50, o.y, { steps: 4 });
  await pg.mouse.up();
  await pg.waitForTimeout(100);
  const sueltaAfuera = !(await enElAireAhora());
  await pg.mouse.move(o.x + 60, o.y - 30, { steps: 3 });
  const noSigueAlMouse = !(await enElAireAhora());
  const sinTextoPintado = (await pg.evaluate(() => getSelection().toString())) === "";
  /* 4. con una variante abierta, las flechas y la rueda la recorren (no la
     cierran) y Escape sale */
  const h = await medio(mv2.to);
  await pg.mouse.click(h.x, h.y);
  await pg.waitForFunction(() => !/^Probando/.test(document.getElementById("pTit").textContent || ""), null, { timeout: 30000 });
  const veo = () => pg.evaluate(() => ({ abierta: !document.getElementById("prueba").classList.contains("oculto"),
                                         ant: document.getElementById("ant").disabled, sig: document.getElementById("sig").disabled }));
  const v0 = await veo();
  await pg.keyboard.press("ArrowLeft"); await pg.waitForTimeout(80);
  const v1 = await veo();
  await pg.mouse.move(ct.x + ct.width / 2, ct.y + ct.height / 2);
  await pg.mouse.wheel(0, 120); await pg.waitForTimeout(150);
  const v2 = await veo();
  await pg.keyboard.press("Escape"); await pg.waitForTimeout(80);
  const v3 = await veo();
  const sigueEnLaJugada = s0 === (await sel());
  /* 5. un clic suelto en una pieza la MARCA y no abre la variante (v0.152;
     hasta la v0.151 abría una vacía, "Elegiste…"): el tablero no se mueve, la
     pieza queda marcada, y las flechas y la rueda siguen pasando jugadas */
  const arriba = () => pg.evaluate(() => document.getElementById("tablero").getBoundingClientRect().top);
  const t0 = await arriba();
  await pg.mouse.click(o.x, o.y); await pg.waitForTimeout(80);
  const elegidaSinJugar = !(await veo()).abierta && (await arriba()) === t0 &&
    (await pg.evaluate(() => document.querySelectorAll('#tablero rect[stroke="#6a1b9a"]').length)) === 1;
  await pg.keyboard.press("ArrowRight"); await pg.waitForTimeout(80);
  const s1 = await sel();
  await pg.mouse.click(o.x, o.y); await pg.waitForTimeout(80);
  await pg.mouse.move(ct.x + ct.width / 2, ct.y + ct.height / 2);
  await pg.mouse.wheel(0, -120); await pg.waitForTimeout(150);
  const unClicNoLasMata = elegidaSinJugar && s1 === s0 + 1 && (await sel()) === s0;
  await pg.mouse.move(5, 5);
  /* y se vuelve a la jugada de antes: lo que sigue mide y fotografía desde ahí */
  for (let i = 0; i < 12; i++) await pg.keyboard.press("ArrowLeft");
  await pg.waitForTimeout(200);
  console.log("mouse de verdad:", JSON.stringify({
    quietoNoPrevisualiza, moverSiLaPide, altComido, altNoNavega,
    sueltaAfuera, noSigueAlMouse, sinTextoPintado,
    flechaRecorreLaVariante: v0.abierta && v0.sig && v1.abierta && v1.ant && !v1.sig,
    ruedaTambien: v2.abierta && v2.sig && !v2.ant,
    escapeSale: !v3.abierta, sigueEnLaJugada, unClicNoLasMata }));
}

/* LA CURVA ANCHA NO SE PUEDE IR ABAJO DEL PLIEGUE (v0.88). Se prueba con la
   lista en su forma más alta —"una por renglón" gasta el doble— que es donde la
   lista le ganaba a la columna y empujaba la curva para abajo. */
await pg.setViewportSize({ width: 1280, height: 800 });
await pg.waitForTimeout(350);
await pg.evaluate(() => document.getElementById("zonaRevision").scrollIntoView({ block: "start" }));
await pg.evaluate(() => window.scrollBy(0, -10));
await pg.waitForTimeout(200);
await foto("ancho-curva");
/* SE MIDE EN LAS DOS FORMAS DE LA EVALUACIÓN: la vertical le da 26 px más al
   tablero, así que es la que empuja la curva más abajo, y es la de fábrica. */
const curvaEn = async forma => {
  await elegir("#verEval", forma);
  await pg.waitForTimeout(300);
  await pg.evaluate(() => document.getElementById("zonaRevision").scrollIntoView({ block: "start" }));
  await pg.evaluate(() => window.scrollBy(0, -10));
  await pg.waitForTimeout(150);
  return pg.evaluate(() => {
    const c = document.getElementById("curva").getBoundingClientRect();
    /* la columna del tablero TERMINA en `.pmedio` desde la v0.90: `.parriba` es
       solo el encabezado, así que comparar contra él daría siempre que desborda */
    const col = document.querySelector(".pmedio").getBoundingClientRect();
    const li = document.getElementById("lateral").getBoundingClientRect();
    return { ancho: Math.round(c.width),
             listaDesbordaLaColumna: Math.round(li.bottom - col.bottom) > 1,
             aireAbajo: Math.round(window.innerHeight - c.bottom) };
  });
};
console.log("curva ancha:   ", JSON.stringify(
  { horizontal: await curvaEn("horizontal"), barra: await curvaEn("barra") }));
/* Y LO MISMO EN TRES COLUMNAS (v0.90): ahí el presupuesto de alto es otro
   —la tarjeta se fue a la columna de al lado y deja de gastar— y el aire de
   abajo de la curva es lo que dice si el número está bien puesto. */
await pg.setViewportSize({ width: 1500, height: 800 });
await pg.waitForTimeout(300);
const tres = { horizontal: await curvaEn("horizontal"), barra: await curvaEn("barra") };
tres.lado = await pg.evaluate(() =>
  Math.round(document.querySelector("svg.tab").getBoundingClientRect().width));
/* con la barra vertical, que es la de fábrica en compu: es la pantalla que ve
   de verdad el que tiene el monitor ancho */
await foto("tres-barra");
console.log("tres columnas: ", JSON.stringify(tres));
await pg.setViewportSize({ width: 1280, height: 800 });
await pg.waitForTimeout(300);

/* EL ORDEN DE TAB DE LA PARTIDA EN LA COMPU (v0.182.1): el de lectura, de
   arriba a abajo del panel y Girar al final. Se recorre con Tab de verdad
   desde "volver" y se anotan los que se cruzan. */
{
  await pg.focus("#volverDeLaPartida");
  const pasos = ["volverDeLaPartida"];
  for (let i = 0; i < 7; i++) {
    await pg.keyboard.press("Tab");
    pasos.push(await pg.evaluate(() => document.activeElement.id || document.activeElement.tagName));
  }
  console.log("orden de tab:  ", pasos.join(" > "),
              "(volver, tuerca, Mejor, las tres mejores, lista, ‹ ›, Girar)");
  await pg.evaluate(() => document.activeElement.blur());
}

/* LAS TRES FORMAS DE LA EVALUACIÓN Y CUÁNTO TABLERO CUESTA CADA UNA (v0.86).
   En una compu el tablero está limitado por el alto, así que la barra que se
   suma arriba se le descuenta al lado. Se mide, no se estima. */
await pg.setViewportSize({ width: 1280, height: 800 });
await pg.waitForTimeout(250);
const lado = () => pg.evaluate(() =>
  Math.round(document.querySelector("svg.tab").getBoundingClientRect().width));
const porForma = {};
for (const f of ["horizontal", "barra", "tarjeta"]) {
  await elegir("#verEval", f);
  await pg.waitForTimeout(250);
  porForma[f] = await lado();
  /* la barra horizontal va al ancho del panel, arriba de él (v0.151; hasta la
     v0.150 arrancaba con la columna a), las casillas y el panel arrancan a la
     misma altura, y el título sigue alineado con la columna a: todo en 0 */
  if (f === "horizontal") console.log("barra horizontal:", JSON.stringify(await pg.evaluate(() => {
    const b = document.getElementById("evalh").getBoundingClientRect(), s = document.querySelector("svg.tab").getBoundingClientRect();
    const p = document.querySelector("#zonaRevision > .tarjetas").getBoundingClientRect();
    const m = s.width * 15 / 366;
    return { izq: Math.round(b.left - p.left),
             der: Math.round(b.right - p.right),
             arranque: Math.round(s.top + m - p.top),
             /* el renglón del título, con un Range: arranca con la columna a */
             titulo: (() => { const r = document.createRange(); r.selectNodeContents(document.getElementById("revRival"));
                              return Math.round(r.getBoundingClientRect().left - (s.left + m)); })() };
  })), "(1280×800; todo en 0)");
  /* el Resumen, en la pestaña del panel (v1.7; de la v0.137 a la v1.6 iba
     abajo, de la columna a al borde del panel), en las tres formas: la zona
     de abajo escondida, y la tabla al ras del panel a la izquierda (0) y sin
     pasarse a la derecha (≤ 0): desde la v1.22 va en columnas fijas y lo que
     sobra queda al final, como en la planilla */
  await pg.click("#tabResumen"); await pg.waitForTimeout(200);
  porForma[f + "Resumen"] = await pg.evaluate(() => {
    const t = document.getElementById("resumenAncho"), p = document.querySelector("#zonaRevision > .tarjetas").getBoundingClientRect();
    if (!t.offsetParent) return [null, null, "MAL: no se ve"];
    const r = t.getBoundingClientRect();
    return [Math.round(r.left - p.left), Math.round(r.right - p.right),
            document.getElementById("zonaResumen").offsetParent ? "MAL: la de abajo también" : "pestaña"];
  });
  await pg.click("#tabJugadas"); await pg.waitForTimeout(150);
}
console.log("resumen en la pestaña:", JSON.stringify(["horizontal", "barra", "tarjeta"].map(f => porForma[f + "Resumen"])), "(1280×800; izquierda 0, derecha ≤ 0)");
for (const f of ["horizontal", "barra", "tarjeta"]) {
  const [a, b, e] = porForma[f + "Resumen"];
  if (e !== "pestaña" || Math.abs(a) > 1 || b > 1) console.log(`OJO: con la forma ${f} el Resumen no queda al ras del panel en su pestaña (${a}, ${b}, ${e})`);
}
console.log("lado del tablero:", JSON.stringify(porForma), "(compu, 800 de alto)");
/* LA BARRA PEGADA AL TABLERO Y EL NÚMERO ENTERO ADENTRO. Las dos fallaron en la
   primera captura de la v0.86 y ninguna de las dos la agarraba una cuenta: la
   barra quedaba a 170 px del tablero y "+0.26" salía cortado. */
await elegir("#verEval", "barra");
await pg.waitForTimeout(250);
/* SE MIDE EN DOS JUGADAS: una con el número corto y otra con el largo. "+0.26"
   entra en la barra y "+10.00" no entraba, y el recorte no avisa. Desde la
   v0.105 el largo sale "+10.0", con la letra en 11 igual que el corto. */
const barra = () => pg.evaluate(() => {
  const b = document.getElementById("evalbar").getBoundingClientRect();
  const t = document.querySelector("svg.tab").getBoundingClientRect();
  const n = document.getElementById("evalnum");
  /* entero Y CON AIRE (revisor de UX, v1.24; causa C): "+2.67" entraba
     justo y quedaba pegado a los bordes de una barra de 32. La tinta (un
     `Range`) a 2 px o más de cada borde de la barra */
  const rg = document.createRange(); rg.selectNodeContents(n);
  const k = rg.getBoundingClientRect(), aire = Math.min(k.left - b.left, b.right - k.right);
  return { texto: n.textContent, hastaElTablero: Math.round(t.left - b.right),
           entero: n.scrollWidth <= Math.ceil(b.width) && aire >= 2, aire: Math.round(aire * 10) / 10,
           letra: getComputedStyle(n).fontSize };
});
const barraCorta = await barra();
await pg.evaluate(() => { for (let i = 0; i < 30; i++) document.getElementById("sig").click(); });
await pg.waitForTimeout(500);
const barraLarga = await barra();
/* Y EN UN ANCHO INTERMEDIO (v0.107): de 413 a 1109 el tablero no crece —son
   360— pero la columna sí, y la barra quedaba a 140 px. El arreglo de la v0.86
   vivía solo en el `@media` de 1110 y este ancho no lo medía nadie. */
await pg.setViewportSize({ width: 1000, height: 700 });
await pg.waitForTimeout(250);
const barraMedia = await barra();
await pg.setViewportSize({ width: 1280, height: 800 });
await pg.waitForTimeout(250);
console.log("barra vertical: ", JSON.stringify({ corto: barraCorta, largo: barraLarga,
  a1000x700: barraMedia.hastaElTablero }));
/* LOS ANCHOS DEL MEDIO (v0.118): de 700 a 949 el tablero crece en la columna
   de 700, y desde 950 arrancan las dos columnas. Lo que se cuida: el lado a
   cada lado de los cortes (que agrandar la ventana no lo achique de golpe más
   de ~150), la barra pegada, que la curva entre en la pantalla y que nada
   desborde. Con la barra vertical, que es la de fábrica en compu. */
const anchosMedio = {};
/* desde la v0.125 el corte de la Partida es 1000 */
for (const [w, h] of [[800, 1000], [949, 900], [999, 900], [1000, 900], [1050, 900], [1109, 900], [1110, 900], [1109, 800]]) {
  await pg.setViewportSize({ width: w, height: h });
  await pg.waitForTimeout(250);
  anchosMedio[`${w}x${h}`] = await pg.evaluate(() => {
    const z = document.getElementById("zonaRevision");
    window.scrollTo(0, z.getBoundingClientRect().top + window.scrollY - 8);
    const t = document.querySelector("svg.tab").getBoundingClientRect();
    const c = document.getElementById("curva").getBoundingClientRect();
    const b = document.querySelector(".evalbar").getBoundingClientRect();
    return { lado: Math.round(t.width), barra: Math.round(t.left - b.right),
             curva: `${Math.round(c.bottom)}/${innerHeight}`,
             lista: getComputedStyle(document.querySelector(".colLista")).display !== "none",
             /* y si desborda, QUÉ: el primero que se pasa del borde */
             desborde: document.documentElement.scrollWidth > innerWidth &&
               ([...document.querySelectorAll("body *")].map(e => [e, e.getBoundingClientRect()])
                 .filter(([, r]) => r.width && r.right > innerWidth + 0.5)
                 .map(([e, r]) => `${e.id || e.className || e.tagName}:${Math.round(r.right)}`)[0] ||
                `${document.documentElement.scrollWidth - innerWidth} px sin culpable a la vista`) };
  });
}
await pg.setViewportSize({ width: 1280, height: 800 });
await pg.waitForTimeout(250);
console.log("anchos del medio:", JSON.stringify(anchosMedio));
await pg.evaluate(() => { for (let i = 0; i < 30; i++) document.getElementById("ant").click(); });
await pg.waitForTimeout(500);
await elegir("#verEval", "barra");
await pg.waitForTimeout(250);
await pg.evaluate(() => document.getElementById("zonaRevision").scrollIntoView({ block: "start" }));
await pg.evaluate(() => window.scrollBy(0, -10));
await foto("ancho-eval-barra");

/* LAS TRES MEJORES DEL MOTOR (v0.89). Se pide con el botón —no se calculan
   solas— y se mide qué quedó dibujado, que la primera sea la mejor jugada que ya
   dice el cuadrito, y que tocar una abra la variante con ESA jugada. */
await pg.evaluate(() => document.getElementById("zonaRevision").scrollIntoView({ block: "start" }));
await pg.waitForTimeout(200);
const alt = {};
alt.antesDePedir = await pg.locator("#altLista").innerText();
await pg.click("#btnAlts");
await pg.waitForFunction(() => document.querySelectorAll("#altLista .alt").length > 0,
  null, { timeout: 30000 });
await pg.waitForTimeout(200);
alt.filas = await pg.evaluate(() => [...document.querySelectorAll("#altLista .alt")]
  .map(e => e.querySelector(".as").textContent + " " + e.querySelector(".ae").textContent));
/* Desde la v0.139 las tres son de la posición ANTERIOR —las que había en lugar
   de la jugada que se mira—, o sea la misma de la que habla el cuadrito
   "Mejor": la primera tiene que ser esa. */
alt.titulo = await pg.locator("#altTit").textContent();
alt.jugadaMirada = ((await pg.locator("#jugadas .jg.sel .sa").textContent()) || "").trim();
alt.mejorDelCuadrito = await pg.evaluate(() =>
  (document.getElementById("tileMejor").textContent || "").replace(/\s+/g, " ").trim());
alt.lasTres = await pg.evaluate(() =>
  [...document.querySelectorAll("#altLista .alt .as")].map(e => e.dataset.uci));
alt.marcada = await pg.evaluate(() =>
  [...document.querySelectorAll("#altLista .alt.jugada .as")].map(e => e.textContent));
/* desde la v1.8 pedirlas es un modo: el botón no se va, dice "Ocultar" */
alt.boton = { texto: (await pg.locator("#btnAlts").textContent()).trim(),
  prendido: await pg.locator("#btnAlts").getAttribute("aria-pressed") };
await foto("ancho-alternativas");
/* tocar la segunda abre la variante CON ESA jugada */
const san2 = await pg.locator("#altLista .alt").nth(1).locator(".as").textContent();
await pg.locator("#altLista .alt").nth(1).locator(".as").click();
await pg.waitForFunction(() => !/^Probando/.test(document.getElementById("pTit").textContent || ""),
  null, { timeout: 30000 });
await pg.waitForTimeout(250);
alt.alTocarLaSegunda = { pedida: san2, quedo: (await pg.locator("#pTit").textContent()).trim(),
  /* la variante reemplaza a la jugada: la lista sigue siendo la misma y ahora
     la marcada es la que se acaba de probar */
  titulo: await pg.locator("#altTit").textContent(),
  marcada: await pg.evaluate(() =>
    [...document.querySelectorAll("#altLista .alt.jugada .as")].map(e => e.textContent)) };
await foto("ancho-alternativas-probada");
console.log("alternativas:  ", JSON.stringify(alt));
if (await pg.locator("#prueba").isVisible()) await pg.locator("#prueba button").first().click();
await pg.waitForTimeout(300);
/* EL MODO SIGUE AL PASAR JUGADAS, y la pantalla no cambia de forma (v1.8,
   revisor de UX: si se cerraran solas, la cabecera crecería y achicaría
   según la jugada). Contra la causa: se mide el alto de toda la zona antes y
   después de pasar, no solo el de las tres. Y se apaga, para que el resto
   del arnés vea la pantalla de fábrica. */
{
  const altoZona = () => pg.evaluate(() => {
    return { cab: Math.round(document.getElementById("alts").getBoundingClientRect().bottom),
             filas: document.querySelectorAll("#altLista .alt").length };
  });
  const antes = await altoZona();
  await pg.evaluate(() => document.getElementById("sig").click());
  await pg.waitForTimeout(150);
  const durante = await altoZona();
  await pg.waitForFunction(() => document.querySelectorAll("#altLista .alt:not(.fant)").length > 0, null, { timeout: 30000 });
  const despues = await altoZona();
  await pg.click("#btnAlts"); await pg.waitForTimeout(150);
  console.log("modo mejores:  ", JSON.stringify({ antes, durante, despues,
    apagado: { filas: await pg.locator("#altLista .alt").count(),
               texto: (await pg.locator("#btnAlts").textContent()).trim() } }));
  if (antes.cab !== durante.cab || antes.cab !== despues.cab)
    console.log("OJO: con las tres mejores pedidas, pasar de jugada cambia el alto de la zona");
}

/* LA TIRA DE PIEZAS COMIDAS (v0.87). Se va a una jugada donde ya se comieron
   cosas de los dos lados y se mide qué quedó dibujado, no que exista el div.
   La jugada sale de chess.js y no de mirar el tablero. */
await pg.evaluate(() => { for (let i = 0; i < 30; i++) document.getElementById("sig").click(); });
await pg.waitForTimeout(500);
await pg.evaluate(() => document.getElementById("zonaRevision").scrollIntoView({ block: "start" }));
await pg.evaluate(() => window.scrollBy(0, -10));
await pg.waitForTimeout(250);
await foto("ancho-comidas");
console.log("comidas:       ", JSON.stringify(await pg.evaluate(() => {
  const g = id => {
    const e = document.getElementById(id);
    const b = e.getBoundingClientRect();
    return { piezas: e.querySelectorAll("use").length,
             dif: (e.querySelector(".cDif") || {}).textContent || "",
             x: Math.round(b.x) };
  };
  const t = document.querySelector("svg.tab").getBoundingClientRect();
  return { arriba: g("cArriba"), abajo: g("cAbajo"),
           /* pegada al tablero y no flotando: el hueco es el gap y nada más */
           delTableroALaTira: Math.round(document.getElementById("cArriba").getBoundingClientRect().x - t.right),
           lado: Math.round(t.width), desborde: document.documentElement.scrollWidth > window.innerWidth };
})));

/* MARCAR CON EL BOTÓN DERECHO (v0.85), con el mouse de verdad. Se cuentan los
   hijos de las dos capas y no se mira el dibujo: lo que importa es que el gesto
   agregue y saque, y cuántos elementos tiene cada marca es cosa de `svgMarcas`
   —una casilla es un <rect> y una flecha son dos, la línea y la punta—. */
const derecho = async (a, z) => {
  const p = await medio(a), q = await medio(z);
  await pg.mouse.move(p.x, p.y);
  await pg.mouse.down({ button: "right" });
  if (a !== z) await pg.mouse.move(q.x, q.y);
  await pg.mouse.up({ button: "right" });
  await pg.waitForTimeout(120);
};
const marcas = () => pg.evaluate(() => {
  const n = id => (document.getElementById(id) || { children: [] }).children.length;
  return n("mBajo") + "+" + n("mAlto");
});
await pg.evaluate(() => document.getElementById("tablero").scrollIntoView({ block: "center" }));
await pg.waitForTimeout(250);
const marcado = {};
await derecho("g1", "f3"); await derecho("c1", "h6");
await derecho("e5", "e5"); await derecho("d4", "d4");
marcado.dosFlechasYDosCasillas = await marcas();
await pg.locator("#tablero").screenshot({ path: path.join(SALIDA, "marcas" + SUFIJO + ".png") });
/* repetir el mismo gesto borra */
await derecho("e5", "e5"); await derecho("g1", "f3");
marcado.repitiendoElGesto = await marcas();
/* soltar afuera del tablero cancela */
const esq = await medio("a1");
await pg.mouse.move(esq.x, esq.y);
await pg.mouse.down({ button: "right" });
await pg.mouse.move(5, 5);
await pg.mouse.up({ button: "right" });
await pg.waitForTimeout(120);
marcado.soltandoAfuera = await marcas();
/* y el clic izquierdo las borra todas, por `pintarRevision` */
const h3 = await medio("h3");
await pg.mouse.click(h3.x, h3.y);
await pg.waitForTimeout(400);
marcado.trasClicIzquierdo = await marcas();
marcado.menuCancelado = await pg.evaluate(() => {
  const e = new MouseEvent("contextmenu", { bubbles: true, cancelable: true });
  document.querySelector("#tablero svg").dispatchEvent(e);
  return e.defaultPrevented;
});
console.log("marcas:        ", JSON.stringify(marcado));
if (await pg.locator("#prueba").isVisible()) await pg.locator("#prueba button").first().click();

/* LOS ESTADOS QUE FALTABAN (APRENDIZAJES.md, 22-nov-2026). Nueve de catorce
   lavados de la etapa 1 se escaparon porque la zona se juzgaba en el único
   estado, ancho o pantalla que traía el arnés (causas A, B y F). Acá se suman
   esos estados, con capturas NUEVAS —ninguna de las de arriba cambia, así que
   la comparación byte a byte sigue valiendo— y medidas que se leen sin mirar:
   - todo texto cortado con "…" (salvo nombres y aperturas) a 386, 1000 y 1280;
   - [PC] la lista de jugadas bajada hasta el final (caso v0.179: el fundido se
     eligió mirando la lista solo arriba de todo);
   - [PC] la barra horizontal en una captura propia (caso 1);
   - los bordes de la Partida, que se comparan al final con los del Mes y el
     inicio (casos 2 y 10).
   El dial en "la lista abajo" (caso 7) ya tiene la suya: prueba-forma-abajo. */
const NO_SE_CORTA = ".rival, .cabTit .l2, #yaUsuarioNombre, #partidas, #mesLista";
/* desde el 28-nov el barrido vive en `tira.mjs` (`recortados`) y cuenta
   también el texto que un `overflow` corta sin "…", y no solo el de "…" */
const cortados = () => recortados(pg, NO_SE_CORTA);
const BORDES = {};
const bordesDe = (sels) => pg.evaluate(sels => {
  const rs = sels.map(s => [...document.querySelectorAll(s)]).flat()
    .filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect());
  return rs.length ? [Math.round(Math.min(...rs.map(r => r.left))), Math.round(Math.max(...rs.map(r => r.right)))] : null;
}, sels);
{
  const cortes = {};
  /* en todos los tamaños de compu, no en dos: la regla vale para todos (el
     de 1280 al final, que es donde siguen las capturas de abajo) */
  for (const [w, h] of [[386, 760], [1000, 800], [1366, 768], [1920, 1080], [1280, 800]]) {
    await pg.setViewportSize({ width: w, height: h });
    await pg.waitForTimeout(250);
    cortes[w] = await cortados();
    if (w > 900) BORDES["partida " + w] = await bordesDe(["#zonaRevision .principal", "#lateral"]);
  }
  console.log("texto cortado, partida:", JSON.stringify(cortes), "(tiene que ser todo [])");

  await elegir("#verEval", "horizontal");
  await pg.waitForTimeout(250);
  await pg.evaluate(() => { document.getElementById("zonaRevision").scrollIntoView({ block: "start" }); window.scrollBy(0, -10); });
  await foto("ancho-barra-horizontal");
  await elegir("#verEval", "barra");

  /* la lista no entra a 1600×900: se la baja hasta el final y se mira el
     borde de ARRIBA, que es el que no veía nadie */
  await pg.setViewportSize({ width: 1600, height: 900 });
  await pg.waitForTimeout(300);
  await pg.evaluate(() => { document.getElementById("zonaRevision").scrollIntoView({ block: "start" }); window.scrollBy(0, -10); });
  const listaEn = async donde => {
    await pg.evaluate(d => { const l = document.getElementById("jugadas"); l.scrollTop = d === "abajo" ? l.scrollHeight : 0;
                             l.dispatchEvent(new Event("scroll")); }, donde);
    await pg.waitForTimeout(200);
    return pg.evaluate(() => {
      const l = document.getElementById("jugadas"), f = l.firstElementChild ? l.firstElementChild.offsetHeight : 1;
      return { noEntra: l.scrollHeight > l.clientHeight + 1, hayMas: l.classList.contains("hayMas"),
               arribaAsoma: Math.round(l.scrollTop % f), abajoAsoma: Math.round((l.scrollTop + l.clientHeight) % f) };
    });
  };
  const arriba = await listaEn("arriba");
  const abajo = await listaEn("abajo");
  await foto("ancho-lista-abajo");
  await listaEn("arriba");
  console.log("lista, 1600×900:", JSON.stringify({ arriba, abajo }),
              "(arribaAsoma/abajoAsoma: px de una fila cortada contra ese borde; 0 es fila entera)");
  await pg.setViewportSize({ width: 1280, height: 800 });
  await pg.waitForTimeout(250);
}

/* LA VISTA DEL MES, en el celu (v0.105). Hasta acá ninguna captura la
   mostraba: la v0.98 la miró con una maqueta descartable, y en la v0.104 los
   campos pasaron a 44 sin que nadie viera cómo quedaban los dos selects de
   arriba. Se analiza el mes de la API falsa —una sola partida, que ya está en
   la caché, así que es instantáneo— y se fotografía la cabecera y la primera
   sección abierta. Va al final porque cambia de vista y deja el mes analizado:
   las capturas de antes quedan iguales al byte. */
{
  await pg.setViewportSize({ width: 412, height: 760 });
  await pg.evaluate(() => document.getElementById("analizarMes").click());
  await pg.waitForSelector("#zonaMes:not(.oculto)", { timeout: 30000 });
  await pg.waitForTimeout(400);
  await pg.evaluate(() => {
    const z = document.getElementById("zonaMes");
    window.scrollTo(0, z.getBoundingClientRect().top + window.scrollY - 8);
  });
  const sel = await pg.evaluate(() => ["fuente", "cadencia"].map(id => {
    const r = document.getElementById(id).getBoundingClientRect();
    return { id, alto: Math.round(r.height), ancho: Math.round(r.width), x: Math.round(r.left), y: Math.round(r.top) };
  }));
  console.log("mes:           ", JSON.stringify({ selects: sel, ...await espacios(pg, "#zonaMes") }));
  await foto("mes");
console.log("toque, mes:".padEnd(16), JSON.stringify(await toques()));
await esquinas("el Mes");
console.log("títulos, mes:".padEnd(16), JSON.stringify(await pesos()), "(22 px va a 700: [])");
  await pg.evaluate(() => { const d = document.querySelector("#zonaMes details.seccion"); d.open = true; });
  await pg.waitForTimeout(200);
  await pg.evaluate(() => document.querySelector("#zonaMes details.seccion").scrollIntoView());
  await foto("mes-seccion");

  /* EL MES EN LA COMPU (v0.119): resumen a la izquierda en 400 y secciones a
     la derecha con tope de 640. Lo que se mide es lo que pidió el lavado: que
     las columnas de números caigan en el mismo x en todas las tablas de la
     derecha, que ninguna desborde y que el resumen quede fijo al bajar. La
     captura empieza con "ancho", así que la comparación del celu la saltea. */
  await pg.setViewportSize({ width: 1280, height: 900 });
  await pg.evaluate(() => document.querySelectorAll("#zonaMes details.seccion").forEach(d => d.open = true));
  await pg.evaluate(() => window.scrollTo(0, 0));
  await pg.waitForTimeout(200);
  const mesPc = await pg.evaluate(() => {
    const R = e => e.getBoundingClientRect();
    const xs = [...document.querySelectorAll("#zonaMes .mesDer table")]
      .map(t => [...(t.rows[0]?.cells || [])].slice(1).map(c => Math.round(R(c).right)).join("/"));
    const iz = R(document.querySelector(".mesIzq")), de = R(document.querySelector(".mesDer"));
    return { izq: [Math.round(iz.left), Math.round(iz.width)], der: [Math.round(de.left), Math.round(de.width)],
             columnasDistintas: new Set(xs.map(x => x.split("/").slice(-2).join("/"))).size,
             desbordan: [...document.querySelectorAll("#zonaMes .tw")].filter(t => t.scrollWidth > t.clientWidth + 1).length };
  });
  await foto("ancho-mes");
  await pg.evaluate(() => window.scrollTo(0, 900));
  await pg.waitForTimeout(150);
  mesPc.fijoAlBajar = await pg.evaluate(() => Math.round(document.querySelector(".mesIzq").getBoundingClientRect().top));
  console.log("mes en la compu:", JSON.stringify(mesPc));
  /* [PC] EL HOVER SOBRE UN TÍTULO DE SECCIÓN (caso 3 de APRENDIZAJES.md: la
     banda del hover se vio recién en la v0.146 porque el arnés nunca pasaba
     el mouse por ahí). Recorte del título con el puntero encima, y la banda
     medida contra la columna. */
  {
    const sum = pg.locator("#zonaMes .mesDer details.seccion > summary").first();
    await sum.scrollIntoViewIfNeeded();
    await sum.hover();
    await pg.waitForTimeout(250);
    await sum.screenshot({ path: path.join(SALIDA, "ancho-mes-hover.png") });
    console.log("mes, hover:    ", JSON.stringify(await pg.evaluate(() => {
      const s = document.querySelector("#zonaMes .mesDer details.seccion > summary"), cs = getComputedStyle(s);
      const r = s.getBoundingClientRect(), col = document.querySelector(".mesDer").getBoundingClientRect();
      return { fondo: cs.backgroundColor, sobraIzq: Math.round(col.left - r.left), sobraDer: Math.round(r.right - col.right) };
    })), "(la banda no sale de la columna: los dos en ≤ 0)");
    await pg.mouse.move(2, 2);
  }
  const cortesMes = {};
  for (const [w, h] of [[1000, 800], [1366, 768], [1920, 1080], [1280, 900], [386, 760]]) {
    await pg.setViewportSize({ width: w, height: h });
    await pg.waitForTimeout(250);
    cortesMes[w] = await cortados();
    if (w > 900) BORDES["mes " + w] = await bordesDe(["#zonaMes .mesIzq", "#zonaMes .mesDer", "#zonaMes .mesJugadas"]);
  }
  console.log("texto cortado, mes:", JSON.stringify(cortesMes), "(tiene que ser todo [])");
  await pg.setViewportSize({ width: 412, height: 760 });
}

/* EL DEFAULT DE LA EVALUACIÓN SALE DEL ANCHO (v0.86), y se mide con dos cargas
   limpias porque el valor se decide UNA vez, al arrancar. Va al final de todo:
   recarga la página y se lleva puesto el análisis. */
const defaultEval = async w => {
  await pg.setViewportSize({ width: w, height: 800 });
  await pg.evaluate(() => { try { localStorage.removeItem("eval"); } catch (e) { /* incógnito */ } });
  /* desde la v1.66.2 recargar en el Mes o en la Partida vuelve ahí: estas
     cargas son las del arranque en el inicio, así que se recarga desde una
     entrada sin pantalla (lo de recargar se mide en `recargar.mjs`) */
  await pg.evaluate(() => history.replaceState(null, "", location.href));
  await pg.reload();
  /* "attached" y no "visible": sin una partida abierta la fila de perillas está
     escondida, pero el valor ya está puesto —se decide al arrancar— */
  await pg.waitForSelector("#verEval", { state: "attached" });
  return pg.evaluate(() => document.getElementById("verEval").value);
};
console.log("eval de fábrica:", JSON.stringify(
  { compu: await defaultEval(1280), celu: await defaultEval(412) }));

/* EL INICIO PLEGADO Y CON "cambiar" ABIERTO (v0.138). La última recarga de
   arriba deja la app a 412 con el usuario guardado, o sea plegada: es como
   arranca para Juan. Abrir "cambiar" no tiene que mover la tuerca ni el
   renglón del usuario, el enlace pasa a "cancelar", y cancelar vuelve a
   plegar con el usuario guardado en el campo aunque se haya escrito otro. */
await pg.waitForSelector("#partidas div[data-i]", { timeout: 20000 });
await pg.waitForTimeout(300);
await foto("inicio");
{ const a = await apagadosATeclado(pg);
  console.log("apagados al teclado, el inicio:", JSON.stringify(a), "(tiene que ser [])");
  if (a.length) console.log("OJO: botones apagados al alcance del teclado en el inicio: " + a.join(", ")); }
console.log("toque, inicio:".padEnd(16), JSON.stringify(await toques()));
await esquinas("el inicio");
/* LO FIJO, ARRIBA Y ABAJO DEL SCROLL (v1.27, revisor de UX; causa A: el
   aviso se miró con la lista arriba, y abajo la barra se esconde y lo
   dejaba flotando sobre 64 vacíos). Con un aviso a la vista, todo lo
   `position: fixed` se mide contra lo que tiene debajo (otro fijo que lo
   cruza a lo ancho, o el borde): si abajo del scroll el hueco crece más de
   8, OJO. No nombra ids: atrapa todo lo que se ancla a algo que se mueve. */
{
  const huecos = () => pg.evaluate(() => {
    const out = {};
    const fijos = [...document.querySelectorAll("body *")].filter(e => e.getClientRects().length &&
      getComputedStyle(e).position === "fixed" && getComputedStyle(e).visibility !== "hidden");
    for (const e of fijos) {
      const r = e.getBoundingClientRect();
      if (r.height > innerHeight * .5 || r.bottom <= 0 || r.top >= innerHeight) continue;
      let piso = innerHeight;
      for (const o of fijos) {
        if (o === e || o.contains(e) || e.contains(o)) continue;
        const q = o.getBoundingClientRect();
        if (q.top >= r.bottom - 1 && q.top < innerHeight && q.left < r.right && q.right > r.left) piso = Math.min(piso, q.top);
      }
      out[e.id ? "#" + e.id : "." + (e.classList[0] || e.tagName.toLowerCase())] = Math.round(piso - r.bottom);
    }
    return out;
  });
  const y0 = await pg.evaluate(() => window.scrollY);
  /* la lista de prueba entra casi entera y la barra no llegaba a
     esconderse: se alarga la página, como con un mes de cuarenta partidas */
  const pb = await pg.evaluate(() => { const v = document.body.style.paddingBottom; document.body.style.paddingBottom = "1600px"; return v; });
  await pg.evaluate(() => window.scrollTo(0, 0)); await pg.waitForTimeout(120);
  await pg.evaluate(() => window.avisar("Esperá que termine la otra", { texto: "Parar", hacer: () => {} }));
  await pg.waitForTimeout(100);
  const arriba = await huecos();
  await pg.evaluate(() => window.scrollTo(0, 1e6)); await pg.waitForTimeout(200);
  const abajo = await huecos();
  await pg.screenshot({ path: path.join(SALIDA, "inicio-aviso.png") });
  await pg.evaluate(() => window.borrarAviso());
  await pg.evaluate(pb => { document.body.style.paddingBottom = pb; }, pb);
  await pg.evaluate(y => window.scrollTo(0, y), y0); await pg.waitForTimeout(120);
  const crecen = Object.keys(abajo).filter(k => k in arriba && abajo[k] - arriba[k] > 8).map(k => `${k} ${arriba[k]} → ${abajo[k]}`);
  console.log("lo fijo, arriba y abajo:", JSON.stringify({ arriba, abajo }), "(nada crece más de 8)");
  if (crecen.length) console.log("OJO: con el scroll abajo, lo fijo queda flotando lejos de lo que tenía debajo: " + crecen.join(", "));
}
console.log("títulos, inicio:".padEnd(16), JSON.stringify(await pesos()), "(22 px va a 700: [])");
const cab = () => pg.evaluate(() => {
  const r = s => Math.round(document.querySelector(s).getBoundingClientRect().top);
  return { tuerca: r("#btnAjustesInicio"), usuario: r("#yaUsuario"), enlace: document.getElementById("cambiarUsuario").textContent,
           campo: document.querySelector(".cabInicio > .campo").offsetParent ? r(".cabInicio > .campo") : null, valor: document.getElementById("usuario").value };
});
const plegada = await cab();
await pg.click("#cambiarUsuario");
await pg.fill("#usuario", "otro");
await pg.evaluate(() => document.activeElement.blur());
await foto("inicio-cambiar");
const abierta = await cab();
await pg.click("#cambiarUsuario");
console.log("inicio, cambiar:", JSON.stringify({ plegada, abierta, cancelada: await cab() }),
            "(la tuerca y el usuario quietos; cancelar vuelve a plegar con el guardado)");

/* [PC] EL INICIO EN LA COMPU (v0.145): la cabecera vive en la columna del
   mes. La tuerca termina en el borde del select, la lista arranca al ras de
   su techo, y abrir "cambiar" no mueve ni la tuerca ni la lista. */
await pg.setViewportSize({ width: 1280, height: 800 });
await pg.waitForTimeout(200);
const iniPc = () => pg.evaluate(() => {
  const b = s => document.querySelector(s).getBoundingClientRect();
  return { tuercaAlBordeDelMes: Math.round(b("#btnAjustesInicio").right - b("#meses").right),
           listaAlTechoDeLaTuerca: Math.round(b("#partidas").top - b("#btnAjustesInicio").top),
           tuerca: [Math.round(b("#btnAjustesInicio").left), Math.round(b("#btnAjustesInicio").top)] };
});
const iniCerrado = await iniPc();
await pg.click("#cambiarUsuario");
const iniAbierto = await iniPc();
await pg.click("#cambiarUsuario");
console.log("inicio en la compu:", JSON.stringify({ cerrado: iniCerrado, conCambiar: iniAbierto }),
            "(los dos primeros en 0, y la tuerca quieta)");
/* LOS BORDES DEL MES (v0.154): 400 + 32 + 640, como el Mes. A 1280 tienen que
   dar 99–499 y 531–1171, los del Mes en "mes en la compu"; la tarjeta y el
   select cierran en el borde de la columna, y en 1000 no hay desborde. */
const bordes = {};
for (const [w, h] of [[1280, 800], [1500, 900], [1000, 700]]) {
  await pg.setViewportSize({ width: w, height: h });
  await pg.waitForTimeout(150);
  bordes[w] = await pg.evaluate(() => {
    const b = s => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; };
    return { mes: b("#meses"), tarjeta: b("#tarjetaMes")[1], lista: b("#partidas"),
             desborde: document.documentElement.scrollWidth > innerWidth };
  });
}
console.log("inicio, bordes:", JSON.stringify(bordes), "(a 1280: 104–504 y 536–1176, corrido por el riel desde la v1.3.3)");
await pg.setViewportSize({ width: 412, height: 760 });

/* LOS BORDES DE LAS TRES PANTALLAS EN LA COMPU, EN UNA LÍNEA (casos 2, 9, 10
   y 13 de APRENDIZAJES.md: lo que vive en dos pantallas se miraba en una, y
   el inicio quedó corrido dos meses sin que nadie comparara). Y con un Mes de
   VARIAS partidas, que es el de verdad: hasta acá la API falsa traía una sola,
   y una fila o una tabla que se rompe con dos no se veía nunca. Va al final y
   con capturas nuevas para no cambiar ni una de las de arriba. */
for (const [w, h] of [[1000, 700], [1280, 800]]) {
  await pg.setViewportSize({ width: w, height: h });
  await pg.waitForTimeout(150);
  BORDES["inicio " + w] = await bordesDe(["#meses", "#partidas"]);
}
{
  const otras = ["ahogado", "mate", "doble", "reloj"].map((cual, i) => {
    const pgn = fs.readFileSync(new URL(`./partida-${cual}.pgn`, import.meta.url), "utf8");
    const res = (pgn.match(/\[Result "([^"]*)"/) || [, "1-0"])[1];
    const g = JSON.parse(JSON.stringify(FALSA.API["/api/mes/2026/10"].games[0]));
    g.url = "https://www.chess.com/game/live/" + (i + 2); g.pgn = pgn; g.end_time += (i + 1) * 3600;
    g.white.result = res === "1-0" ? "win" : res === "0-1" ? "resigned" : "stalemate";
    g.black.result = res === "0-1" ? "win" : res === "1-0" ? "resigned" : "stalemate";
    return g;
  });
  FALSA.API["/api/mes/2026/10"].games.push(...otras);
  await pg.setViewportSize({ width: 1280, height: 800 });
  await pg.evaluate(() => history.replaceState(null, "", location.href));
  await pg.reload();
  await pg.waitForSelector("#partidas div[data-i]", { timeout: 20000 });
  await pg.waitForTimeout(300);
  const filas = await pg.locator("#partidas div[data-i]").count();
  await foto("ancho-inicio-varias");
  await pg.evaluate(() => document.getElementById("analizarMes").click());
  await pg.waitForSelector("#zonaMes:not(.oculto)", { timeout: 90000 });
  /* mientras el mes se analiza solo, nada de lo que no cambió se corre
     (`vigilarQuieto`, 16-dic): se prende con el Mes ya abierto */
  await vigilarQuieto(pg);
  /* el mes analiza las que no están en la caché: se espera a que termine */
  await pg.waitForFunction(() => document.getElementById("barra").classList.contains("oculto"), null, { timeout: 120000 });
  await pg.waitForTimeout(500);
  ojosQuieto("el mes, mientras se analiza solo", await leerQuieto(pg));
  await pg.evaluate(() => document.querySelectorAll("#zonaMes details.seccion").forEach(d => d.open = true));
  await foto("ancho-mes-varias");
  const varias = await pg.evaluate(() => ({
    desbordan: [...document.querySelectorAll("#zonaMes .tw")].filter(t => t.scrollWidth > t.clientWidth + 1).length,
    desborde: document.documentElement.scrollWidth > innerWidth }));
  const cortes = await cortados();
  await pg.setViewportSize({ width: 412, height: 760 });
  await pg.waitForTimeout(250);
  await foto("mes-varias");
  console.log("mes de varias: ", JSON.stringify({ filas, ...varias, cortados: cortes,
              cortados386: (await pg.setViewportSize({ width: 386, height: 760 }), await pg.waitForTimeout(200), await cortados()) }),
              "(filas = 5; nada desborda ni se corta)");
}
/* POSICIONES (prevención de la v1.1, causas A, C y F de APRENDIZAJES.md).
   Se armó mirada con cero a dos jugadas y `mirar` no pasaba por ahí: los
   botones de 36 y los que se corrían al crecer la lista los vio el revisor
   de casualidad. Se abre el link (`#fen=` con el arranque de la partida de
   prueba), se juegan las blancas tocando el tablero y el falso contesta las
   negras (`falso.mjs`, "la partida como rival"). Con `mirar mate` y
   `mirar ahogado` la partida entera llega al final: la pantalla del
   resultado. Va al final para no cambiar ninguna captura de arriba. */
{
  await pg.setViewportSize({ width: 412, height: 760 });
  /* la primera vez, sin nada guardado: Mis posiciones vacía (v1.37) */
  await pg.evaluate(() => document.getElementById("navPosiciones").click());
  await pg.waitForSelector("#zonaMisPos:not(.oculto)", { timeout: 10000 });
  await foto("posiciones-vacia");
  await pg.evaluate(f => { location.hash = "fen=" + encodeURIComponent(f) + "&color=w"; }, fens[0]);
  await pg.waitForSelector("#zonaPosicion:not(.oculto)", { timeout: 10000 });
  await pg.waitForTimeout(300);
  /* la fila y el tablero no se mueven en toda la partida, ni al terminar
     (revisor de UX, v1.2: en una variante el final tapaba Deshacer) */
  /* todo botón a la vista de la pantalla y el tablero, no solo Deshacer
     (tanda 3 del repaso, contra la causa): lo que estaba en los dos
     estados tiene que seguir en el mismo lugar */
  const fijos = () => pg.evaluate(() => {
    const o = {}, z = document.getElementById("zonaPosicion");
    for (const e of [document.getElementById("posTablero"), document.getElementById("posFin"), ...z.querySelectorAll("button[id]")]) {
      if (!e.getClientRects().length || e.closest(".oculto, [role=dialog]")) continue;
      const r = e.getBoundingClientRect(); o[e.id] = [Math.round(r.x), Math.round(r.y + scrollY)];
    }
    return o; });
  const seMovio = (a, b) => Object.keys(a).filter(k => b[k] && (a[k][0] !== b[k][0] || a[k][1] !== b[k][1]));
  /* AL TERMINAR (lavado del 2-ene, la B): en el celu la fila de jugar se va
     y la tarjeta cae en su lugar, con el mismo borde de arriba que tenía la
     fila a mitad de partida (diferencia 0). LO LEGAL, al lado: la fila
     Analizar · Copiar (con el ↶) baja ~30 px solo al terminar, nunca entre
     jugadas; el tablero, la tira y lo de arriba no se mueven nunca */
  const seMovioAlTerminar = (a, b) => {
    const m = seMovio(a, b).filter(k => !/^pos(Analizar|Profe|DeshacerFin)$/.test(k));
    if (b.posFin && a.posDeshacer && b.posFin[1] !== a.posDeshacer[1]) m.push(`posFin (cae en ${b.posFin[1]} y la fila de jugar estaba en ${a.posDeshacer[1]})`);
    return m;
  };
  const fijo0 = await fijos();
  await foto("posicion");
  /* LA PISTA EN SUS DOS ESCALONES (revisor de UX, v1.38; causa A: se miró
     el rótulo corto y no "Ver la jugada", que partía la fila a 386 y 412):
     al cambiar el rótulo de un botón no se mueve nada, a los dos anchos.
     Al arranque, que el falso conoce; la primera jugada borra la marca. */
  {
    const pistaMov = {}, f0 = {}, anchosP = [412, 386];
    const aAncho = async w => { await pg.setViewportSize({ width: w, height: 760 }); await pg.waitForTimeout(200); };
    for (const w of anchosP) { await aAncho(w); f0[w] = await fijos(); pistaMov[w] = { movidos: [] }; }
    for (const paso of [1, 2]) {
      await aAncho(412);
      await pg.click("#posPista", { timeout: 5000 }).catch(() => console.log(`OJO: la Pista no se pudo tocar (escalón ${paso})`));
      await pg.waitForFunction(() => !document.getElementById("posEstado").textContent.startsWith("Buscando"), null, { timeout: 8000 }).catch(() => {});
      await pg.waitForTimeout(200);
      if (paso === 2) await foto("posicion-pista");
      for (const w of anchosP) {
        await aAncho(w);
        const m = pistaMov[w];
        m["rotulo" + paso] = await pg.evaluate(() => document.getElementById("posPistaTxt").textContent);
        m["estado" + paso] = await pg.evaluate(() => document.getElementById("posEstado").textContent);
        m.movidos = [...new Set([...m.movidos, ...seMovio(f0[w], await fijos())])];
      }
    }
    for (const w of anchosP) if (pistaMov[w].movidos.length) console.log(`OJO: a ${w} la Pista movió ` + pistaMov[w].movidos.join(", "));
    await pg.setViewportSize({ width: 412, height: 760 }); await pg.waitForTimeout(200);
    console.log("pista:         ", JSON.stringify(pistaMov), "(movidos [])");
  }
  const t0 = await toques();
  const { ucis } = FALSA;
  let jugadas = 0;
  for (let k = 0; k < ucis.length; k += 2) {
    const u = ucis[k];
    await pg.click(`#posTablero [data-sq="${u.slice(0, 2)}"]`);
    await pg.click(`#posTablero [data-sq="${u.slice(2, 4)}"]`);
    jugadas = k + 1;
    if (k + 1 < ucis.length) {
      /* espera la respuesta del falso (demora 400 ms): vuelve a tocarle a Juan */
      await pg.waitForFunction(() => !document.getElementById("posEstado").textContent.startsWith("Piensa"), null, { timeout: 5000 });
      jugadas = k + 2;
    }
  }
  await pg.waitForTimeout(300);
  const movidos = seMovio(fijo0, await fijos());
  await foto("posicion-jugadas");
  const est = await pg.evaluate(() => ({ estado: document.getElementById("posEstado").textContent,
    lista: document.getElementById("posJugadas").textContent.slice(-60) }));
  console.log("posiciones:    ", JSON.stringify({ jugadas, ...est,
    movidos }), "(movidos [])");
  if (movidos.length) console.log("OJO: al crecer la partida se movieron " + movidos.join(", "));
  const t1 = await toques();
  console.log("toque, posición:", JSON.stringify({ vacia: t0, jugada: t1 }));
  /* NAVEGAR LAS JUGADAS (etapa 4): tocar una jugada de la tira muestra
     esa posición sin deshacer; la tira deja la vista entera a la vista;
     nada fijo se mueve; tocar el tablero vuelve a la última sin mover.
     Lo legal, al lado: en la última, › apagado y la última entera. */
  {
    const nav = () => pg.evaluate(() => {
      const t = document.getElementById("posJugadas"), r = t.getBoundingClientRect();
      const a = t.querySelector(".j.aca") || [...t.querySelectorAll(".j")].pop();
      const q = a && a.getBoundingClientRect();
      return { vista: window.__navPos.vista(), ultima: window.__navPos.ultima(), estado: document.getElementById("posEstado").textContent,
               entera: !q || (q.left >= r.left - 1 && q.right <= r.right + 1), ant: document.getElementById("posAnt").disabled,
               sig: document.getElementById("posSig").disabled, jugadas: document.querySelectorAll("#posJugadas .j:not(.vacio)").length };
    });
    const r = { ultima: await nav() };
    await pg.click("#posJugadas .j[data-i='2']");
    await pg.waitForTimeout(250);
    r.atras = await nav();
    r.movidos = seMovio(fijo0, await fijos()).filter(k => !/^pos(Ant|Sig)$/.test(k));
    await foto("posicion-atras");
    await pg.click("#posAnt"); await pg.waitForTimeout(150);
    r.anterior = (await nav()).vista;
    await pg.click(`#posTablero [data-sq="e2"]`); await pg.waitForTimeout(250);
    r.tablero = await nav();
    console.log("navegar:       ", JSON.stringify(r), "(atras en 3 y entera, anterior 2, tablero vuelve a la última con las mismas jugadas)");
    if (r.atras.vista !== 3 || !r.atras.entera || r.atras.sig) console.log("OJO: navegar: tocar la 2.ª jugada no la muestra entera, o › quedó apagado");
    if (!r.ultima.entera || !r.ultima.sig) console.log("OJO: navegar: en la última, la última no se ve entera o › no está apagado");
    if (r.tablero.vista !== r.tablero.ultima || r.tablero.jugadas !== r.ultima.jugadas) console.log("OJO: navegar: tocar el tablero mirando atrás no volvió a la última, o jugó");
    if (r.movidos.length) console.log("OJO: navegar: mirando atrás se movió " + r.movidos.join(", "));
  }
  /* y lo dice con OJO (revisor de UX, v1.6: el "+" salió 34×34 en este
     renglón y nadie lo frenó; causa C) */
  if (t0.chicos.length || t1.chicos.length || t0.pegados.length || t1.pegados.length)
    console.log("OJO: Posiciones con botones de toque chico o pegados");
  /* LA ENTRADA CON UNA PARTIDA A MEDIAS (revisor de UX, v1.37; causa A:
     se fotografiaba solo sin jugadas y "Seguís jugando" no existía en el
     celu, así que nadie vio la partida repetida en la lista). Lo general:
     lo que una pantalla muestra según un estado se fotografía prendido y
     apagado. Y se vuelve a la partida por su fila, como Juan. */
  await pg.click("#volverDePos"); await pg.waitForSelector("#zonaMisPos:not(.oculto)", { timeout: 10000 });
  await pg.waitForTimeout(200);
  await foto("posiciones-sigue");
  /* desde la v1.63 la partida a medias es el estado de la fila de su
     posición (arriba, la última que se tocó); y Editar, con su ✕ */
  console.log("seguís jugando:", JSON.stringify(await pg.evaluate(() => ({
    sigue: /toca/.test((document.querySelector("#misPos .misFila .pgEst") || {}).textContent || ""),
    filas: document.querySelectorAll("#misPos .posGuardada").length }))), "(sigue true, filas 1)");
  await pg.click("#misEditar"); await pg.waitForTimeout(150);
  await foto("posiciones-editar");
  console.log("editar:", JSON.stringify(await pg.evaluate(() => ({ x: document.querySelectorAll("#misPos .misX").length,
    inertes: document.querySelectorAll('#misPos .posGuardada[aria-disabled="true"]').length }))), "(x = filas = inertes)");
  await pg.click("#misEditar"); await pg.waitForTimeout(150);
  await pg.click("#misPos .misFila .posGuardada"); await pg.waitForSelector("#zonaPosicion:not(.oculto)", { timeout: 10000 });
  await pg.waitForTimeout(300);
  /* EL FINAL, que la partida de prueba no alcanza (y `mirar mate` se cae
     antes de llegar acá, en la pasada de la compu): un mate en una y un
     ahogado en una, jugados por Juan. Deshacer y el tablero, en el mismo
     lugar que con la partida a medias. */
  for (const [nom, fen, u] of [["mate", "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "h5f7"],
                               ["tablas", "7k/8/6K1/8/8/8/8/5Q2 w - - 0 1", "f1f7"]]) {
    await pg.evaluate(f => { location.hash = "fen=" + encodeURIComponent(f) + "&color=w"; }, fen);
    await pg.waitForTimeout(300);
    /* la línea de base de esta misma pasada (ver la del objetivo, abajo) */
    const f0 = await fijos();
    await pg.click(`#posTablero [data-sq="${u.slice(0, 2)}"]`);
    await pg.click(`#posTablero [data-sq="${u.slice(2, 4)}"]`);
    await pg.waitForTimeout(300);
    const movFin = seMovioAlTerminar(f0, await fijos());
    await foto("posicion-" + nom);
    console.log(("final, " + nom + ":").padEnd(16), JSON.stringify({
      ...await pg.evaluate(() => ({ barra: document.getElementById("posEstado").textContent,
        tarjeta: document.getElementById("posFin").innerText.replace(/\n+/g, " | "),
        alto: document.documentElement.scrollHeight })),
      movidos: movFin }));
    if (movFin.length) console.log("OJO: el final movió " + movFin.join(", "));
    console.log(("títulos, " + nom + ":").padEnd(16), JSON.stringify(await pesos()), "(22 px va a 700: [])");
  }
  /* ABANDONAR (v1.64): el renglón del pie, y al tocarlo la tarjeta en su
     lugar, sin mover nada de lo que estaba; Deshacer lo devuelve. En la
     última posición de arriba (la de tablas) abierta de nuevo, con una
     jugada (Qa1): abandonar sin jugar no se puede. Anota una perdida en Mis
     posiciones, pero las capturas de esa lista en el celu ya se sacaron. */
  {
    await pg.evaluate(() => { location.hash = "fen=" + encodeURIComponent("7k/8/6K1/8/8/8/8/5Q2 w - - 0 1") + "&color=w&x=1"; });
    await pg.waitForTimeout(300);
    /* sin jugada de Juan no está (no hay partida que abandonar) */
    const sinJugar = await pg.evaluate(() => !!document.getElementById("posAbandonar").getClientRects().length);
    if (sinJugar) console.log("OJO: Abandonar se ve antes de la primera jugada de Juan");
    await pg.click('#posTablero [data-sq="f1"]'); await pg.click('#posTablero [data-sq="a1"]');
    await pg.waitForTimeout(600);
    const ab0 = await pg.evaluate(() => { const b = document.getElementById("posAbandonar"); const r = b.getBoundingClientRect();
      return { visible: !!b.getClientRects().length, alto: Math.round(r.height), y: Math.round(r.y + scrollY) }; });
    const f0 = await fijos();
    await pg.click("#posAbandonar"); await pg.waitForTimeout(300);
    const mov = seMovioAlTerminar(f0, await fijos());
    await foto("posicion-abandonada");
    const ab1 = await pg.evaluate(() => ({ tarjeta: document.getElementById("posFin").innerText.replace(/\n+/g, " | "),
      yTarjeta: Math.round(document.getElementById("posFin").getBoundingClientRect().y + scrollY),
      renglon: !!document.getElementById("posAbandonar").getClientRects().length,
      deshacer: !document.getElementById("posDeshacer").disabled }));
    /* terminada, en el celu Deshacer es el ↶ de la fila de abajo (2-ene) */
    const enFin = await pg.evaluate(() => { const b = document.getElementById("posDeshacerFin"); const r = b.getBoundingClientRect();
      return b.getClientRects().length ? [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)] : null; });
    if (!enFin) console.log("OJO: abandonada, no se ve el ↶ de Deshacer");
    await pg.click(enFin ? "#posDeshacerFin" : "#posDeshacer"); await pg.waitForTimeout(300);
    /* un segundo toque en el mismo lugar (encadenar dos Deshacer, v1.61) no
       cae en Analizar ni en Copiar: ya no hay nada jugado que deshacer
       y, si cae en algo, es una sorpresa */
    const segundo = enFin && await pg.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); const b = e && e.closest("button");
      return b && b.getClientRects().length ? b.id : ""; }, enFin);
    if (segundo && !/^pos(Deshacer|DeshacerFin)$/.test(segundo)) console.log("OJO: después de deshacer el final, el mismo toque cae en #" + segundo);
    const vuelve = await pg.evaluate(() => !!document.getElementById("posAbandonar").getClientRects().length && document.getElementById("posFin").classList.contains("oculto"));
    console.log("abandonar:".padEnd(16), JSON.stringify({ antes: ab0, ...ab1, movidos: mov, vuelve }),
      "(visible de 48, la tarjeta donde estaba la fila de jugar, sin renglón, Deshacer prendido, movidos [], vuelve true)");
    if (!ab0.visible || ab0.alto < 44) console.log("OJO: el renglón de Abandonar no se ve o mide menos de 44");
    if (mov.length) console.log("OJO: abandonar movió " + mov.join(", "));
    if (ab1.renglon || !ab1.deshacer || !vuelve || !/Abandonaste/.test(ab1.tarjeta)) console.log("OJO: abandonar no termina o Deshacer no lo devuelve");
    /* desde el lavado del 2-ene la tarjeta cae donde estaba la fila de
       jugar, no donde estaba Abandonar (lo mide `seMovioAlTerminar`) */
  }
  /* JUGAR CON RELOJ (etapa 4, 28-dic): 5+3 desde el link, a mitad (corre
     el de Juan), con poco tiempo y cuando se le acaba: la fila debajo del
     tablero no mueve el tablero, nadie queda encendido al terminar y el
     final ofrece "Otra vez". Sin reloj la fila no ocupa nada. */
  {
    const FEN0 = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
    const yTab = () => pg.evaluate(() => Math.round(document.getElementById("posTablero").getBoundingClientRect().y + scrollY));
    await pg.evaluate(f => { location.hash = "fen=" + encodeURIComponent(f) + "&color=w&x=reloj0"; }, FEN0);
    await pg.waitForTimeout(400);
    const sin = { y: await yTab(), fila: await pg.evaluate(() => !!document.getElementById("posRelojes").getClientRects().length) };
    await pg.evaluate(f => { location.hash = "fen=" + encodeURIComponent(f) + "&color=w&reloj=5+3&x=reloj1"; }, FEN0);
    await pg.waitForTimeout(400);
    for (const [a, b] of [["e2", "e4"], ["g1", "f3"]]) {
      await pg.click(`#posTablero [data-sq="${a}"]`); await pg.click(`#posTablero [data-sq="${b}"]`);
      await pg.waitForFunction(() => /Te toca/.test(document.getElementById("posEstado").textContent), null, { timeout: 8000 }).catch(() => {});
    }
    const leer = () => pg.evaluate(() => ({ yo: document.getElementById("posRelYoT").textContent, rival: document.getElementById("posRelRivalT").textContent,
      corre: [...document.querySelectorAll(".posRel.corre")].map(e => e.id), fin: !document.getElementById("posFin").classList.contains("oculto") }));
    const con = { y: await yTab(), ...await leer() };
    await pg.evaluate(() => window.__relojPos.dejar("w", 8400)); await pg.waitForTimeout(150);
    await foto("posicion-reloj");
    await pg.evaluate(() => window.__relojPos.dejar("w", 200)); await pg.waitForTimeout(500);
    const fin = await leer();
    await foto("posicion-reloj-fin");
    console.log("reloj:".padEnd(16), JSON.stringify({ sin, con, fin }), "(sin fila sin reloj; el tablero no se mueve; al terminar nadie corre)");
    if (sin.fila || sin.y !== con.y || con.corre.join() !== "posRelYo" || !fin.fin || fin.corre.length) console.log("OJO: el reloj de Posiciones no se porta como debe");
  }
  /* EL OBJETIVO DEL LINK (v1.32): el título lo dice mientras se juega, y la
     tarjeta del final dice si se cumplió; lo no cumplido, medido con el
     motor (el falso contesta una cifra inventada: se mira la forma, no el
     veredicto). El título más largo, a 386, no se corta. Y el final no
     mueve nada de lo que ya estaba. */
  {
    const obj = {};
    for (const [nom, fen, u, o] of [["objetivo", "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "h5f7", "ganar"],
                                    ["objetivo-no", "7k/8/6K1/8/8/8/8/5Q2 w - - 0 1", "f1f7", "ganar"]]) {
      await pg.evaluate(([f, o]) => { location.hash = "fen=" + encodeURIComponent(f) + "&color=w&objetivo=" + o; }, [fen, o]);
      await pg.waitForTimeout(300);
      if (nom === "objetivo") await foto("posicion-objetivo-jugando");
      /* LA LÍNEA DE BASE, DE LA MISMA PASADA (revisor de UX, v1.71; causa
         E: se comparaba contra `fijo0`, tomado al entrar la primera vez sin
         reloj, y el reloj que queda guardado de la pasada anterior bajaba
         la tira 40 px: un OJO falso en cada corrida). Se toma justo antes de
         la jugada que termina. LO LEGAL, al lado: la tira y la tarjeta que
         bajan juntas por una fila que ya estaba antes de esa jugada (el
         reloj, el renglón de la apertura) dan 0 */
      const f0 = await fijos();
      await pg.click(`#posTablero [data-sq="${u.slice(0, 2)}"]`);
      await pg.click(`#posTablero [data-sq="${u.slice(2, 4)}"]`);
      await pg.waitForFunction(() => !/Lo mide/.test(document.getElementById("posFinObj").textContent), null, { timeout: 8000 }).catch(() => {});
      await pg.waitForTimeout(200);
      const mov = seMovioAlTerminar(f0, await fijos());
      await foto("posicion-" + nom);
      obj[nom] = { ...await pg.evaluate(() => ({ titulo: document.getElementById("posTit").textContent,
        tarjeta: document.getElementById("posFin").innerText.replace(/\n+/g, " | ") })), movidos: mov };
      if (mov.length) console.log("OJO: el final con objetivo movió " + mov.join(", "));
    }
    await pg.evaluate(() => { location.hash = "fen=" + encodeURIComponent("7k/8/6K1/8/8/8/8/5Q2 w - - 0 1") + "&color=w&objetivo=tablas"; });
    await pg.waitForTimeout(300);
    await pg.setViewportSize({ width: 386, height: 760 });
    await pg.waitForTimeout(200);
    obj.largo386 = await pg.evaluate(() => { const t = document.getElementById("posTit"), r = t.getBoundingClientRect(),
      b = document.getElementById("btnPosNueva").getBoundingClientRect();
      return { texto: t.textContent, cortado: t.scrollWidth > t.clientWidth + 1, alBoton: Math.round(b.left - r.right) }; });
    await pg.setViewportSize({ width: 412, height: 760 });
    await pg.waitForTimeout(200);
    console.log("objetivo:      ", JSON.stringify(obj), "(movidos [], cortado false, alBoton ≥ 8)");
    if (obj.largo386.cortado || obj.largo386.alBoton < 8) console.log("OJO: el título con objetivo no entra a 386");
  }
  /* LA APERTURA DEL LINK (etapa 4, 7-dic): el renglón mientras el motor la
     sigue (Juan con negras: el motor abre con 1.e4, la única que acerca a la
     Najdorf) y después de salirse Juan con 1…e5; el nombre más largo, a 386,
     sin cortarse; y en la compu, a 1366. Las del celu, `posicion-apertura` y
     `posicion-apertura-salio`. */
  {
    const ap = {};
    const leer = () => pg.evaluate(() => { const e = document.getElementById("posApertura"), r = e.getBoundingClientRect();
      return { texto: e.textContent, visible: !!e.getClientRects().length, alto: Math.round(r.height),
        cortado: e.scrollWidth > e.clientWidth + 1 }; });
    await pg.evaluate(() => { location.hash = "color=b&apertura=Sicilian_Defense:_Najdorf_Variation"; });
    await pg.waitForFunction(() => /e4/.test(document.getElementById("posJugadas").textContent) &&
      document.getElementById("posApertura").textContent, null, { timeout: 15000 }).catch(() => {});
    await pg.waitForTimeout(400);
    ap.sigue = await leer();
    /* LO FIJO NO SE MUEVE ENTRE JUGADAS (revisor de UX, v1.34; causa A: se
       miraron los dos estados y no el paso de uno al otro, y el renglón que
       pasaba de uno a dos renglones bajaba Deshacer 20 px). Los botones y el
       tablero de Posiciones, antes y después de cada jugada de Juan: atrapa
       todo texto de la pantalla que cambie de largo entre jugadas */
    const fijoAp = await fijos();
    await foto("posicion-apertura");
    await pg.click('#posTablero [data-sq="e7"]'); await pg.click('#posTablero [data-sq="e5"]');
    /* y mientras el motor piensa y contesta solo, nada que no cambió se
       corre (`vigilarQuieto`, segunda parte, 18-dic): se prende apenas
       vuelve el toque de Juan, así lo que mueve el toque no cuenta */
    await vigilarQuieto(pg);
    await pg.waitForFunction(() => /dejó/.test(document.getElementById("posApertura").textContent), null, { timeout: 8000 }).catch(() => {});
    await pg.waitForFunction(() => document.querySelectorAll("#posJugadas .j").length >= 3, null, { timeout: 8000 }).catch(() => {});
    await pg.waitForTimeout(400);
    ojosQuieto("Posiciones, mientras contesta el motor", await leerQuieto(pg));
    ap.salio = await leer();
    ap.movidos = seMovio(fijoAp, await fijos());
    if (ap.movidos.length) console.log("OJO: entre jugadas de Posiciones se movió " + ap.movidos.join(", "));
    await foto("posicion-apertura-salio");
    await pg.setViewportSize({ width: 386, height: 760 }); await pg.waitForTimeout(200);
    ap.a386 = await leer();
    await pg.setViewportSize({ width: 1366, height: 768 }); await pg.waitForTimeout(400);
    await pg.mouse.move(2, 2);
    await pg.screenshot({ path: path.join(SALIDA, "ancho-1366-posicion-apertura.png"), scale: "css" });
    await medirCaptura(pg, "ancho-1366-posicion-apertura", MEDIDAS);
    ap.a1366 = await leer();
    await pg.setViewportSize({ width: 412, height: 760 }); await pg.waitForTimeout(300);
    console.log("apertura:      ", JSON.stringify(ap), "(sigue y salio visibles con su texto, cortado false)");
    for (const [k, v] of Object.entries(ap)) if (k !== "movidos" && (!v.visible || !v.texto || v.cortado)) console.log("OJO: el renglón de la apertura (" + k + "): " + JSON.stringify(v));
    if (!/El motor la sigue/.test(ap.sigue.texto)) console.log("OJO: con la apertura recién abierta el renglón no dice que la sigue: " + ap.sigue.texto);
    if (!/dejó la apertura con 1…e5/.test(ap.salio.texto)) console.log("OJO: después de 1…e5 el renglón no dice que salió: " + ap.salio.texto);
  }
  /* EL RIVAL JUEGA LO QUE JUEGA LA GENTE (v1.62): con `variedad=no` juega
     siempre la más jugada, así la captura no depende del sorteo. Juan con
     negras: el motor abre con 1.e4 (la más jugada de la gente) y el renglón
     dice qué parte de la gente la juega; Juan contesta 1…a5 y 2…Ra6, que la gente casi
     no juega, y el renglón dice dónde se terminó. `posicion-gente` y
     `posicion-gente-fin`; a 386 y a 1366, sin cortarse. */
  {
    const gt = {};
    const leer = () => pg.evaluate(() => { const e = document.getElementById("posApertura"), r = e.getBoundingClientRect();
      return { texto: e.textContent, visible: !!e.getClientRects().length, alto: Math.round(r.height),
        cortado: e.scrollWidth > e.clientWidth + 1 }; });
    await pg.evaluate(() => { location.hash = "color=b&variedad=no&gente=si"; });
    await pg.waitForFunction(() => /gente/.test(document.getElementById("posApertura").textContent) &&
      /e4/.test(document.getElementById("posJugadas").textContent), null, { timeout: 15000 }).catch(() => {});
    await pg.waitForTimeout(400);
    gt.sigue = await leer();
    const fijoG = await fijos();
    await foto("posicion-gente");
    await pg.click('#posTablero [data-sq="a7"]'); await pg.click('#posTablero [data-sq="a5"]');
    await pg.waitForFunction(() => document.querySelectorAll("#posJugadas .j").length >= 3, null, { timeout: 8000 }).catch(() => {});
    await pg.waitForTimeout(300);
    await pg.click('#posTablero [data-sq="a8"]'); await pg.click('#posTablero [data-sq="a6"]');
    await pg.waitForFunction(() => /casi no llega/.test(document.getElementById("posApertura").textContent), null, { timeout: 8000 }).catch(() => {});
    await pg.waitForTimeout(400);
    gt.fin = await leer();
    gt.movidos = seMovio(fijoG, await fijos());
    if (gt.movidos.length) console.log("OJO: entre jugadas de Posiciones con la gente se movió " + gt.movidos.join(", "));
    await foto("posicion-gente-fin");
    await pg.setViewportSize({ width: 386, height: 760 }); await pg.waitForTimeout(200);
    gt.a386 = await leer();
    await pg.setViewportSize({ width: 1366, height: 768 }); await pg.waitForTimeout(400);
    await pg.mouse.move(2, 2);
    await pg.screenshot({ path: path.join(SALIDA, "ancho-1366-posicion-gente.png"), scale: "css" });
    await medirCaptura(pg, "ancho-1366-posicion-gente", MEDIDAS);
    gt.a1366 = await leer();
    await pg.setViewportSize({ width: 412, height: 760 }); await pg.waitForTimeout(300);
    console.log("la gente:      ", JSON.stringify(gt), "(sigue y fin visibles con su texto, cortado false)");
    for (const [k, v] of Object.entries(gt)) if (k !== "movidos" && (!v.visible || !v.texto || v.cortado)) console.log("OJO: el renglón de la gente (" + k + "): " + JSON.stringify(v));
    if (!/1\.e4 la juega el \d+\u00a0%/.test(gt.sigue.texto)) console.log("OJO: con la gente recién abierta el renglón no dice cuánta gente juega 1.e4: " + gt.sigue.texto);
    if (!/la gente casi no llega/.test(gt.fin.texto)) console.log("OJO: con la gente terminada el renglón no lo dice: " + gt.fin.texto);
  }
  /* EL MOMENTO CRÍTICO, QUE SE ABRE SOLO (`vigilarQuieto`, segunda parte,
     19-dic): con `critico=si` y `__criticoSiempre`, Juan juega las blancas
     de la partida falsa (el falso solo contesta prefijos de ella) hasta que
     el motor sale del libro y la caja de la Nota se abre con la pregunta
     sin que nadie la toque. Mientras pasa, nada se corre; y la caja pasa por
     las medidas de cada noche con su captura, `posicion-critico`. */
  {
    await pg.evaluate(() => { window.__criticoSiempre = true;
      location.hash = "fen=rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR_w_KQkq_-_0_1&color=w&critico=si"; });
    await pg.waitForFunction(() => document.querySelector('#posTablero [data-sq="e2"]'), null, { timeout: 8000 }).catch(() => {});
    await pg.waitForTimeout(400);
    let abrio = false, q = null, k = 0;
    for (; k + 1 < FALSA.ucis.length && k < 40 && !abrio; k += 2) {
      const u = FALSA.ucis[k];
      await pg.click(`#posTablero [data-sq="${u.slice(0, 2)}"]`); await pg.click(`#posTablero [data-sq="${u.slice(2, 4)}"]`);
      await vigilarQuieto(pg);
      await pg.waitForFunction(n => document.querySelectorAll("#posJugadas .j").length >= n, k + 2, { timeout: 8000 }).catch(() => {});
      await pg.waitForTimeout(300);
      abrio = await pg.evaluate(() => !!document.querySelector("#posNotaCaja.critico"));
      q = await leerQuieto(pg);
    }
    if (!abrio) console.log("OJO: con critico=si y __criticoSiempre la caja del momento crítico no se abrió en " + k / 2 + " jugadas");
    else { ojosQuieto("el momento crítico, al abrirse solo (jugada " + k / 2 + ")", q); await foto("posicion-critico"); }
    await pg.evaluate(() => { window.__criticoSiempre = false; });
  }
  /* APRENDER, EL EXPLORADOR CON TUS PARTIDAS (v1.55): con partidas de
     mentira de números creíbles (`__expl.datos`), a mitad de una línea, en
     el celu (`aprender`) y a 1366 (`ancho-1366-aprender`), para que pase
     por las medidas de cada noche; y el final de la rama, sin tabla */
  {
    await pg.evaluate(() => document.getElementById("navAprender").click());
    await pg.waitForTimeout(600);
    /* el esqueleto, del alto de lo que llega (v1.59): se arranca leyendo y
       los datos llegan adentro de \`esqueletosQueSaltan\` */
    /* en la misma posición que lo que llega, con la gente ya bajada (v1.60:
       el esqueleto cuenta las filas de la gente) */
    await pg.evaluate(async () => { await window.__expl.conGente(); window.__expl.ir(["e4", "c5", "Nf3"]); window.__expl.datos(null); });
    let ex;
    const saltan = await esqueletosQueSaltan(pg, async pg => { ex = await pg.evaluate(() => {
      const P = [], add = (s, n, pts, lado = "w") => { for (let i = 0; i < n; i++)
        P.push({ lado, sans: s.split(" "), puntos: i < Math.floor(pts) ? 1 : (i === Math.floor(pts) && pts % 1 ? 0.5 : 0) }); };
      add("e4 c5 Nf3 d6 d4", 14, 8.5); add("e4 c5 Nf3 Nc6 d4", 11, 5); add("e4 c5 Nf3 e6 d4", 7, 4.5); add("e4 c5 Nf3 a6 c3", 2, 2);
      add("e4 e5 Nf3", 60, 31); add("d4 d5 c4", 31, 14.5); add("d4 d5 c4 e6", 12, 5.5, "b");
      window.__expl.datos(P); window.__expl.ir(["e4", "c5", "Nf3"]);
      /* las filas tuyas: desde la v1.60 se suman las de la gente ("0") */
      return { filas: [...document.querySelectorAll("#explTabla tbody tr")].filter(t => t.children[1].textContent !== "0").length, nom: document.getElementById("explNom").textContent,
               sub: document.getElementById("explSub").textContent, res: document.getElementById("explRes").textContent,
               ley: (document.querySelector("#explRes .explLey") || {}).textContent || "" };
    }); });
    if (saltan.length) console.log("OJO: un esqueleto no tiene el alto de lo que llega: " + saltan.join(", "));
    await foto("aprender");
    await pg.setViewportSize({ width: 1366, height: 768 }); await pg.waitForTimeout(400);
    await pg.mouse.move(2, 2);
    await pg.screenshot({ path: path.join(SALIDA, "ancho-1366-aprender.png"), scale: "css" });
    await medirCaptura(pg, "ancho-1366-aprender", MEDIDAS);
    ex.sobra1366 = await pg.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    await pg.setViewportSize({ width: 412, height: 760 }); await pg.waitForTimeout(300);
    /* en el fin, ninguna fila tuya: desde la v1.60 quedan las de la gente ("0") */
    ex.fin = await pg.evaluate(() => { window.__expl.ir(["e4", "c5", "Nf3", "a6", "c3"]);
      return { filas: [...document.querySelectorAll("#explTabla tbody tr")].filter(t => t.children[1].textContent !== "0").length, fin: document.getElementById("explFin").textContent,
               pie: document.getElementById("explPie").textContent, res: document.getElementById("explRes").textContent }; });
    /* el resumen de arriba (v1.59) suma lo mismo que dice la cabecera, y el
       pie explica el porcentaje solo si hay alguno a la vista */
    const suma = s => (s.match(/^(\d+) ganadas?(\d+) tablas(\d+) perdidas?$/) || []).slice(1).reduce((x, y) => x + +y, 0);
    ex.sumaRes = suma(ex.ley); ex.totalSub = +(ex.sub.match(/\d+/) || [0])[0];
    console.log("aprender:      ", JSON.stringify(ex), "(filas 4, Defensa siciliana, 34 partidas, sumaRes = totalSub; sobra1366 0; en el fin 0 filas, el renglón del fin, y el pie con ½ porque hay resumen)");
    /* LA GENTE AL LADO (v1.60): con el archivo de verdad, en 1.e4 le toca
       al rival y entran filas que solo jugó la gente ("0" y "—"); la bajada
       que falla dice que se reintenta y no deja el esqueleto; y a 386, la
       jugada más larga con conteos de tres cifras no desborda la tabla */
    {
      await pg.evaluate(() => window.__expl.conGente());
      const g = await pg.evaluate(() => { window.__expl.ir(["e4"]);
        const tr = [...document.querySelectorAll("#explTabla tbody tr")];
        return { filas: tr.length, soloGente: tr.filter(t => t.children[1].textContent === "0" && t.children[2].textContent === "—").length,
                 conGente: tr.filter(t => /%/.test(t.children[3].textContent)).length, cols: tr[0] ? tr[0].children.length : 0 }; });
      await pg.evaluate(() => { document.getElementById("explNom").scrollIntoView({ block: "start" }); window.scrollBy(0, -8); }); await foto("aprender-gente");
      await pg.evaluate(() => window.__expl.sinGente(true));
      g.fallo = await pg.evaluate(() => ({ txt: document.getElementById("explGente").textContent,
        esq: document.querySelectorAll("#explTabla td i").length }));
      await pg.evaluate(() => { document.getElementById("explNom").scrollIntoView({ block: "start" }); window.scrollBy(0, -8); }); await foto("aprender-gente-fallo");
      await pg.evaluate(() => window.__expl.conGente());
      await pg.setViewportSize({ width: 386, height: 760 }); await pg.waitForTimeout(300);
      g.ancho386 = await pg.evaluate(() => { const t = document.querySelector("#explTabla tbody tr button"); if (t) t.textContent = "exd8=Q+";
        for (const td of document.querySelectorAll("#explTabla tbody td:nth-child(2)")) td.textContent = "140";
        const w = document.getElementById("explTabla"); return w.scrollWidth - w.clientWidth; });
      await pg.evaluate(() => { document.getElementById("explNom").scrollIntoView({ block: "start" }); window.scrollBy(0, -8); }); await foto("aprender-gente-386");
      await pg.setViewportSize({ width: 412, height: 760 }); await pg.waitForTimeout(300);
      console.log("aprender, la gente:", JSON.stringify(g), "(cols 5, conGente ≥ 3, soloGente ≥ 1; en el fallo el renglón dice que se reintenta y 0 esqueletos; ancho386 ≤ 0)");
      if (g.cols !== 5 || g.conGente < 3 || g.soloGente < 1 || !/se prueba de nuevo/.test(g.fallo.txt) || g.fallo.esq || g.ancho386 > 0)
        console.log("OJO: la gente en el explorador no dice lo que debe: " + JSON.stringify(g));
      await pg.evaluate(() => window.__expl.ir(["e4", "c5", "Nf3", "a6", "c3"]));
    }
    /* EN QUÉ JUGADA TE EQUIVOCÁS (segunda mitad de "Tus partidas al lado de
       la gente"): partidas con `malas` de mentira; el renglón con malas, en
       las tres salidas que no son la frase (leyendo, falló, sin analizar),
       con negras, y nada pasada la jugada 12 */
    {
      const sv = await pg.evaluate(() => {
        const P = [], add = (s, n, malas, lado = "w") => { for (let i = 0; i < n; i++) P.push({ lado, sans: s.split(" "), puntos: i % 2, malas: malas[i], enCache: malas[i] !== undefined }); };
        add("e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3 Be7 O-O O-O", 14, [[10], [10], [10], [12], [12], [8], [], [], []]);
        add("e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Nf5 d5 exd5 Bxf5", 11, [[10], [12], [], [10], [6]]);
        add("d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6", 12, [[5], [9], [9], [], [11]], "b");
        add("e4 c5 Nf3 e6 d4", 7, []); // tuyas sin analizar: el renglón no va
        const larga = "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O a4 a6 Re1 Ba7 Nbd2 h6 h3 Re8 Nf1 Be6 Bxe6 Rxe6";
        add(larga, 2, [[], [22]]);
        window.__expl.lado("w"); window.__expl.seva(null); window.__expl.datos(P); window.__expl.ir(["e4", "c5", "Nf3"]);
        const t = () => document.getElementById("explSeva").textContent;
        const o = { mitad: t() };
        window.__expl.seva("lee"); o.lee = document.querySelectorAll("#explSeva.esqueleto i").length;
        window.__expl.seva("falla"); o.falla = t();
        window.__expl.seva(null);
        window.__expl.datos(P.map(p => ({ ...p, malas: undefined, claves: undefined }))); window.__expl.ir(["e4", "c5", "Nf3"]); o.sin = t(); o.sinPie = document.getElementById("explPie").textContent;
        window.__expl.datos(P); window.__expl.ir(larga.split(" ").slice(0, 21)); o.antesDelTope = t();
        window.__expl.ir(larga.split(" ").slice(0, 23)); o.pasado = t();
        window.__expl.lado("b"); window.__expl.ir(["d4", "d5", "c4"]); o.negras = t();
        window.__expl.lado("w"); window.__expl.ir(["e4", "c5", "Nf3"]);
        return o; });
      /* BAJAR POR LA LÍNEA, LA TABLA QUIETA (revisor de UX, v1.61; causas A
         y C: el renglón arriba de la tabla aparecía y desaparecía según la
         posición y las filas saltaban 75 px bajo el dedo, y nada lo medía
         en el explorador). Por posiciones con analizadas, sin analizadas y
         con renglones de largo distinto, todas con partidas tuyas: el borde
         de arriba de la tabla no se mueve. Lo legal, al lado: lo de abajo
         de la tabla cambia de alto, y la tabla tiene más o menos filas.
         (`quietoAlEncadenar` no sirve acá: cuenta como movimiento el alto
         del grupo, que cambia con las filas.) Probada con el renglón
         metido arriba de la tabla: 632 → 703 y de vuelta. Atrapa todo
         renglón condicional arriba de una lista tocable. */
      {
        const tops = await pg.evaluate(() => { window.__expl.seva(null); const o = {};
          for (const c of ["e4 c5", "e4 c5 Nf3", "e4 c5 Nf3 d6", "e4 c5 Nf3 e6", "e4 c5 Nf3 Nc6 d4"]) {
            window.__expl.ir(c.split(" ")); o[c] = Math.round(document.getElementById("explTabla").getBoundingClientRect().top + scrollY); }
          window.__expl.ir(["e4", "c5", "Nf3"]); return o; });
        console.log("la tabla al bajar por la línea:", JSON.stringify(tops), "(el mismo número en todas)");
        if (new Set(Object.values(tops)).size > 1) console.log("OJO: la tabla del explorador se mueve al bajar por la línea: " + JSON.stringify(tops));
      }
      await pg.evaluate(() => { document.getElementById("explNom").scrollIntoView({ block: "start" }); window.scrollBy(0, -8); }); await foto("aprender-seva");
      await pg.evaluate(() => window.__expl.seva("falla"));
      await pg.evaluate(() => { document.getElementById("explNom").scrollIntoView({ block: "start" }); window.scrollBy(0, -8); }); await foto("aprender-seva-fallo");
      await pg.setViewportSize({ width: 1366, height: 768 }); await pg.waitForTimeout(400);
      await pg.evaluate(() => window.__expl.seva(null)); await pg.mouse.move(2, 2);
      await pg.screenshot({ path: path.join(SALIDA, "ancho-1366-aprender-seva.png"), scale: "css" });
      await medirCaptura(pg, "ancho-1366-aprender-seva", MEDIDAS);
      sv.sobra1366 = await pg.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      await pg.setViewportSize({ width: 412, height: 760 }); await pg.waitForTimeout(300);
      console.log("aprender, dónde te equivocás:", JSON.stringify(sv), "(mitad con «en la 6: 5 veces» y «3 con 6.Be2»; antes del tope, la mala de la 12; lee 2 (el esqueleto, dos renglones); falla «No se pudo»; sin analizar, nada arriba y el pie lo dice; pasado vacío; negras con «...»; sobra1366 ≤ 24: se acepta, como la tabla de seis filas, v1.60)");
      if (!/en la 6: 5 veces, 3 con 6\.Be2/.test(sv.mitad) || !/en 1 de las 2 analizadas: en la 12, con 12\.Bxe6/.test(sv.antesDelTope) || sv.lee !== 2 || !/^No se pudo leer/.test(sv.falla) || sv.sin !== "" || !/todas las cadencias, ninguna analizada\./.test(sv.sinPie) ||
          sv.pasado !== "" || !/\.\.\./.test(sv.negras) || sv.sobra1366 > 24) console.log("OJO: el renglón de en qué jugada te equivocás no dice lo que debe: " + JSON.stringify(sv));
    }
    if (ex.filas !== 4 || ex.sobra1366 > 0 || ex.sumaRes !== ex.totalSub || !/%/.test(ex.res) || ex.fin.filas || !/Ninguna/.test(ex.fin.fin) ||
        /½/.test(ex.fin.pie) !== /%/.test(ex.fin.res)) console.log("OJO: el explorador de Aprender no dice lo que debe: " + JSON.stringify(ex));
  }
  /* LA POSICIÓN QUE LLEGA YA TERMINADA (revisor, v1.2): sin jugadas de
     Juan, "Otra vez" no tiene a qué volver y no tiene que verse */
  await pg.evaluate(f => { location.hash = "fen=" + encodeURIComponent(f) + "&color=w"; },
    "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3");
  await pg.waitForTimeout(300);
  const yaTerminada = await pg.evaluate(() => ({ tarjeta: !document.getElementById("posFin").classList.contains("oculto"),
    otraVez: !!document.getElementById("posOtraVez").getClientRects().length,
    deshacer: !document.getElementById("posDeshacer").disabled }));
  console.log("llega terminada:", JSON.stringify(yaTerminada), "(tarjeta sí, otraVez y deshacer no)");
  if (yaTerminada.otraVez && !yaTerminada.deshacer) console.log("OJO: Otra vez a la vista sin nada que deshacer");
  await pg.click("#btnPosAjustes");
  await pg.waitForTimeout(250);
  await foto("posicion-hoja");
  console.log("toque, hoja pos.:", JSON.stringify(await toques()));
  await pg.keyboard.press("Escape");
  await pg.waitForTimeout(150);
  /* NUEVA PARTIDA (v1.6): la otra hoja, la del "+", con sus tres botones;
     tampoco tapa ni pega al tablero a 745 */
  /* TODA LISTA QUE CRECE SE FOTOGRAFÍA CON MUCHAS (revisor de UX, v1.36.1;
     causas A y C: con los 9 links de la pasada el menú de la compu todavía
     entraba, y con 13 aplastaba las filas de arriba). 16 links más (reyes y
     torre en otro lugar), y de vuelta a la que estaba; el menú de la compu
     (`posicion-menu`) los hereda */
  for (let i = 0; i < 16; i++) {
    const k = i % 8, K = (i * 3 + (i >> 3)) % 8, fila = (n, p) => (n ? n : "") + p + (7 - n ? 7 - n : "");
    const fen = "8/8/8/" + fila(k, "k") + "/8/8/" + fila(K, "K") + "/" + (k ? "R7" : "7R") + " w - - 0 1";
    await pg.evaluate(([f, o]) => { location.hash = "fen=" + encodeURIComponent(f) + "&color=w" + o; }, [fen, i % 3 ? "&objetivo=ganar" : ""]);
    await pg.waitForTimeout(60);
  }
  await pg.evaluate(f => { location.hash = "fen=" + encodeURIComponent(f) + "&color=w"; },
    "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3");
  await pg.waitForTimeout(300);
  await pg.click("#btnPosNueva"); await pg.waitForTimeout(250);
  console.log("mis posiciones:", await pg.evaluate(() => document.querySelectorAll(".posGuardada").length), "(≥ 20: la lista larga)");
  await foto("posicion-nueva");
  const nueva = { toque: await toques() };
  console.log("nueva partida:", JSON.stringify(nueva), "(toque sin chicos fuera de Listo)");
  await pg.keyboard.press("Escape"); await pg.waitForTimeout(150);
  /* MIS POSICIONES, LA ENTRADA (v1.37), con la lista larga: el "‹" de la
     partida lleva ahí, y el atrás vuelve a la partida */
  await pg.click("#volverDePos"); await pg.waitForSelector("#zonaMisPos:not(.oculto)", { timeout: 10000 });
  await foto("posiciones");
  console.log("toque, posiciones:", JSON.stringify(await toques()));
  await pg.click("#misPos .posGuardada"); await pg.waitForSelector("#zonaPosicion:not(.oculto)", { timeout: 10000 });
  await pg.evaluate(f => { location.hash = "fen=" + encodeURIComponent(f) + "&color=w"; },
    "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3");
  await pg.waitForTimeout(300);
  await pg.setViewportSize({ width: 386, height: 760 });
  await pg.waitForTimeout(200);
  console.log("posición a 386:", JSON.stringify({ desborde: await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth),
    cortados: await cortados() }), "(nada desborda ni se corta)");
  await pg.setViewportSize({ width: 1280, height: 800 });
  await pg.waitForTimeout(250);
  await foto("ancho-posicion");
  /* [PC] con la tarjeta del final, que es lo más alto que llega a medir */
  await pg.evaluate(f => { location.hash = "fen=" + encodeURIComponent(f) + "&color=w"; },
    "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4");
  await pg.waitForTimeout(300);
  await pg.click(`#posTablero [data-sq="h5"]`); await pg.click(`#posTablero [data-sq="f7"]`);
  await pg.waitForTimeout(300);
  await foto("ancho-posicion-final");
  const sobra = await pg.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  /* DESDE LA v1.6.1 el tablero toma el alto y las hojas son menús en la
     columna: se mide que ninguno pise el tablero, el tablero que crece
     (lado a 1280 × 800) y el margen derecho a 1000 (≥ 24) */
  const lado = await pg.evaluate(() => Math.round(document.querySelector("#posTablero svg").getBoundingClientRect().width));
  const pisa = {};
  for (const [b, hj] of [["btnPosAjustes", "hojaPos"], ["btnPosNueva", "hojaNueva"]]) {
    await pg.click("#" + b); await pg.waitForTimeout(200);
    if (b === "btnPosNueva") await foto("ancho-posicion-menu");
    pisa[hj] = await pg.evaluate(h => Math.round(document.querySelector("#posTablero svg").getBoundingClientRect().right -
      document.getElementById(h).getBoundingClientRect().left), hj);
    await pg.keyboard.press("Escape"); await pg.waitForTimeout(150);
  }
  await pg.setViewportSize({ width: 1000, height: 800 }); await pg.waitForTimeout(200);
  const margenDer1000 = await pg.evaluate(() => Math.round(innerWidth - document.getElementById("btnPosAjustes").getBoundingClientRect().right));
  /* el panel del costado al ras de las casillas, arriba (la cabecera, 1 px
     adentro del borde de la tarjeta) y abajo (la fila de Deshacer) (revisor,
     v1.6.1: el margen no se aplicaba y nadie lo medía; causa B; desde la
     v1.19 se mide la tarjeta entera, no el botón) */
  const alineaCab = await pg.evaluate(() => {
    const sq = [...document.querySelectorAll("#posTablero [data-sq]")].map(e => e.getBoundingClientRect());
    const arriba = Math.min(...sq.map(r => r.top)), abajo = Math.max(...sq.map(r => r.bottom));
    const cab = document.querySelector("#zonaPosicion > .cabvista").getBoundingClientRect();
    /* el pie es lo último del panel, sea lo que sea (v1.28: pasó a ser
       "Copiar para el profe" y la medida seguía mirando la fila de Deshacer) */
    const pie = { bottom: Math.max(...[...document.querySelectorAll("#zonaPosicion > *, #posJuego > *")]
      .filter(e => e.id !== "posTablero" && e.id !== "posJuego" && e.getClientRects().length)
      .map(e => e.getBoundingClientRect().bottom)) };
    const a = Math.round(cab.top - 1 - arriba), b = Math.round(pie.bottom + 1 - abajo);
    return Math.abs(a) >= Math.abs(b) ? a : b; });
  /* y un menú abierto se cierra si cambia la ventana: no sigue a la columna */
  await pg.click("#btnPosNueva"); await pg.waitForTimeout(150);
  await pg.setViewportSize({ width: 1100, height: 800 }); await pg.waitForTimeout(250);
  const menuTrasResize = await pg.evaluate(() => !document.getElementById("hojaNueva").classList.contains("oculto"));
  const sobra1000 = await pg.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  await pg.setViewportSize({ width: 1280, height: 800 }); await pg.waitForTimeout(200);
  /* Ctrl+Z deshace (v1.2.1 con ←; desde la v1.65, ← navega): la tarjeta
     del final se va */
  await pg.mouse.move(2, 2); await pg.keyboard.press("Control+z"); await pg.waitForTimeout(200);
  const deshizo = await pg.evaluate(() => document.getElementById("posFin").classList.contains("oculto"));
  console.log("posición en la compu:", JSON.stringify({ sobra, sobra1000, lado, pisa, margenDer1000, alineaCab, menuTrasResize, flechaDeshace: deshizo }),
    "(sobra ≤ 0, lado ≥ 700, pisa < 0, margenDer1000 ≥ 24, |alineaCab| ≤ 2, menuTrasResize false, flechaDeshace true)");
  if (sobra > 0 || sobra1000 > 0 || lado < 700 || Object.values(pisa).some(x => x >= 0) || margenDer1000 < 24 ||
      Math.abs(alineaCab) > 2 || menuTrasResize || !deshizo)
    console.log("OJO: Posiciones en la compu");
}
/* ARMAR UNA POSICIÓN (v1.4): se entra por la hoja, se vacía y se arma un
   final con el rey negro en jaque y mueven blancas, que es lo que más
   escribe el subtítulo. Entra sin scroll a 386 × 745 y en la compu; la
   paleta, a la altura de la primera fila de casillas en la compu; "Jugar"
   apagado con el problema y prendido sin él. */
{
  await pg.setViewportSize({ width: 412, height: 760 }); await pg.waitForTimeout(150);
  await pg.click("#btnPosNueva"); await pg.click("#posArmar"); await pg.waitForTimeout(250);
  await pg.click("#armVaciar");
  const poner = async (pz, sq) => { await pg.click(`#armPaleta [data-pz="${pz}"]`); await pg.click(`#armTablero [data-sq="${sq}"]`); };
  await poner("wk", "e1"); await poner("bk", "d8"); await poner("wr", "d1"); await poner("bp", "c7");
  const armar = { apagado: await pg.evaluate(() => document.getElementById("armJugar").disabled),
                  dice: await pg.evaluate(() => document.getElementById("armEstado").textContent) };
  await foto("armar");
  armar.toque = await toques();
  /* y a 386, donde las piezas miden 44 (revisor de UX, v1.4; causa A) */
  await pg.setViewportSize({ width: 386, height: 745 }); await pg.waitForTimeout(150);
  armar.toque386 = await toques();
  await pg.setViewportSize({ width: 412, height: 760 }); await pg.waitForTimeout(150);
  /* LO ELEGIDO NO SE PARECE AL FOCO (revisor de UX, v1.4: la pieza elegida
     llevaba el mismo anillo que el foco de teclado; causa D). Una pieza
     elegida y otra con foco: el contorno y el fondo no pueden coincidir */
  await pg.click('#armPaleta [data-pz="bn"]');
  armar.elegidaNoEsFoco = await pg.evaluate(() => {
    const e = document.querySelector('#armPaleta [data-pz="bn"]'), f = document.querySelector('#armPaleta [data-pz="wq"]');
    f.focus({ focusVisible: true });
    const a = getComputedStyle(e), b = getComputedStyle(f);
    const r = [a.outlineStyle + a.outlineColor + a.backgroundColor, b.outlineStyle + b.outlineColor + b.backgroundColor];
    f.blur();
    return r[0] !== r[1];
  });
  await pg.click('#armPaleta [data-pz="bn"]');
  /* PIEZAS QUE NO SE LEEN SOBRE SU FONDO (revisor de UX, v1.4: la negra de
     Cburnett sobre --elevada da 1,6:1). El relleno de cada <use> negro
     contra el fondo del botón que la lleva, ≥ 3:1 */
  /* el reposo, no el hover: el segundo toque deja el mouse encima */
  await pg.mouse.move(2, 2); await pg.waitForTimeout(150);
  armar.contraste = await pg.evaluate(() => {
    const lum = c => { const m = window.__aRgb(c).map(x => +x / 255)
      .map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * m[0] + .7152 * m[1] + .0722 * m[2]; };
    let peor = 99;
    for (const b of document.querySelectorAll('#armPaleta [data-pz^="b"]')) {
      const fondo = lum(getComputedStyle(b).backgroundColor), negro = lum("rgb(0,0,0)");
      peor = Math.min(peor, (Math.max(fondo, negro) + .05) / (Math.min(fondo, negro) + .05));
    }
    return Math.round(peor * 10) / 10;
  });
  const entra = {};
  /* cada corte con sus dos lados y un punto en el medio del tramo
     (revisor de UX, v1.4: de 768 a 990 la columna se salía de la pantalla
     y se miraba 999; causas A y C) */
  for (const [w, h] of [[386, 745], [412, 760], [700, 800], [850, 800], [999, 800], [1000, 1000], [1140, 800],
                        [1000, 800], [1280, 800], [1280, 1000]]) {
    await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(150);
    entra[w + "x" + h] = await pg.evaluate(() => {
      const sobra = document.documentElement.scrollHeight - innerHeight, ancho = document.documentElement.scrollWidth > innerWidth;
      const tab = document.querySelector("#armTablero svg").getBoundingClientRect();
      /* EL PANEL AL RAS DE LAS CASILLAS, arriba y abajo (v1.19: desde que
         el costado es una tarjeta, se mide la tarjeta —su cabecera arriba,
         lo último abajo, 1 px adentro del borde— y no la paleta). La
         primera fila de casillas arranca 15/366 adentro del SVG. Es la
         misma medida que la de Posiciones: `alRas` (abajo). */
      const cab = document.querySelector("#zonaArmar > .cabvista").getBoundingClientRect();
      const fin = document.querySelector("#zonaArmar .armLado").getBoundingClientRect();
      const alLado = cab.left > tab.right ? Math.max(Math.abs(Math.round(cab.top - 1 - (tab.top + tab.height * 15 / 366))),
        Math.abs(Math.round(fin.bottom + 1 - (tab.top + tab.height * 351 / 366)))) : null;
      /* el margen derecho del último control, no solo el scrollWidth */
      const der = Math.round(innerWidth - Math.max(...[...document.querySelectorAll("#zonaArmar button")].map(b => b.getBoundingClientRect().right)));
      return { sobra, ancho, alLado, der };
    });
    if (w === 1280) await foto("ancho-armar");
  }
  armar.entra = entra;
  await pg.setViewportSize({ width: 412, height: 760 }); await pg.waitForTimeout(150);
  await pg.click('#armPaleta [data-pz="goma"]'); await pg.click('#armTablero [data-sq="d1"]');
  armar.prende = await pg.evaluate(() => !document.getElementById("armJugar").disabled);
  await pg.keyboard.press("Escape"); await pg.waitForTimeout(200);
  armar.escVuelve = await pg.evaluate(() => document.body.classList.contains("enPosicion"));
  console.log("armar:", JSON.stringify(armar),
    "(apagado, prende, elegidaNoEsFoco y escVuelve true; contraste ≥ 3; toques sin chicos ni pegados; sobra ≤ 0, sin ancho, der ≥ 14 y alLado 0 en la compu)");
  /* un número del resumen que no está en el OJO no está aprobado (revisor,
     v1.4: "chicos" se imprimía y no frenaba; causa C) */
  if (!armar.apagado || !armar.prende || armar.contraste < 3 || !armar.escVuelve || !armar.elegidaNoEsFoco ||
      Object.values(entra).some(e => e.sobra > 0 || e.ancho || e.der < 14 || (e.alLado !== null && Math.abs(e.alLado) > 1)) ||
      armar.toque.pegados.length || armar.toque.chicos.length ||
      armar.toque386.pegados.length || armar.toque386.chicos.length) console.log("OJO: Armar posición");
}
/* LA BARRA DE LOS MÓDULOS CON UN MES LARGO (prevención de la v1.3, causas A
   y C: las variantes se dibujaron con un mes de una partida, que no
   scrollea). Se clona la fila hasta 40 y, al fondo, con la barra a la vista,
   entre la última fila (y la versión) y la barra tiene que haber 8 o más. */
{
  await pg.setViewportSize({ width: 412, height: 760 });
  /* desde la partida de Posiciones, hija desde la v1.37, la barra no está a
     la vista en el celu: el toque va por código */
  await pg.evaluate(() => document.getElementById("navAnalisis").click()); await pg.waitForTimeout(400);
  await pg.evaluate(() => { const l = document.getElementById("partidas"), f = l.querySelector("div[data-i]");
    for (let k = l.children.length; k < 40; k++) l.append(f.cloneNode(true)); });
  const barra = {};
  for (const [w, h] of [[412, 760], [386, 745]]) {
    await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(150);
    await pg.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await pg.waitForTimeout(150);
    barra[w] = await pg.evaluate(() => {
      const fs = document.querySelectorAll("#partidas div[data-i]"), n = document.getElementById("navMod");
      const tope = innerHeight - n.offsetHeight;
      return { fila: Math.round(tope - fs[fs.length - 1].getBoundingClientRect().bottom),
               version: Math.round(tope - document.getElementById("verPie").getBoundingClientRect().bottom),
               escondida: n.style.transform };
    });
  }
  /* el título de una pantalla sin "‹" al ras de lo de abajo (revisor, v1.3:
     el margen que era para el "‹" quedó; causa G). Por Range, a 412 y 1280 */
  /* al fondo la barra está escondida: el toque va por código */
  await pg.evaluate(() => document.getElementById("navPosiciones").click()); await pg.waitForTimeout(400);
  /* en toda pantalla de módulo (las que da el riel), el título sin "‹" al
     ras de lo que sigue, y desde 1000 el riel a la izquierda, en cada
     tamaño de compu (tanda 3 del repaso: se medía Posiciones a 412 y 1280 y
     el riel solo a 1000) */
  const ras = () => pg.evaluate(() => { const out = {};
    for (const c of document.querySelectorAll(".cabvista")) {
      if (!c.getClientRects().length || [...c.querySelectorAll(".volver")].some(v => v.getClientRects().length)) continue;
      const t = c.querySelector(".cabTit .rival")?.firstChild; let sig = c.nextElementSibling;
      while (sig && !sig.getClientRects().length) sig = sig.nextElementSibling;
      if (!t || !sig) continue;
      const rg = document.createRange(); rg.selectNodeContents(t);
      out[c.parentElement.id || c.parentElement.className] = Math.round(rg.getBoundingClientRect().left - sig.getBoundingClientRect().left);
    }
    return out; });
  const mods = await pg.evaluate(() => [...document.querySelectorAll("#navMod button[id]")].map(b => b.id));
  barra.tituloAlRas = {}; barra.riel = {};
  for (const [w, h] of [[412, 760], ...COMPU]) {
    await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(150);
    for (const m of mods) {
      await pg.evaluate(id => document.getElementById(id).click(), m); await pg.waitForTimeout(400);
      for (const [z, d] of Object.entries(await ras())) if (d) barra.tituloAlRas[`${m} ${z} ${w}`] = d;
      if (w >= 1000) {
        const r = await pg.evaluate(() => { const r = document.getElementById("navMod").getBoundingClientRect();
          return { ancho: Math.round(r.width), alto: Math.round(r.height), izq: Math.round(r.left) }; });
        if (!(r.alto > r.ancho && r.izq === 0)) barra.riel[`${m} ${w}`] = r;
      }
    }
  }
  await pg.evaluate(() => document.getElementById("navAnalisis").click()); await pg.waitForTimeout(300);
  if (Object.keys(barra.tituloAlRas).length) console.log("OJO: un título sin ‹ no está al ras de lo que sigue: " + JSON.stringify(barra.tituloAlRas));
  if (Object.keys(barra.riel).length) console.log("OJO: en la compu la barra de los módulos no es un riel a la izquierda: " + JSON.stringify(barra.riel));
  await pg.setViewportSize({ width: 412, height: 760 }); await pg.waitForTimeout(150);
  /* en la Partida no está */
  const enPartida = await pg.evaluate(() => { document.querySelector("#partidas div[data-i]").click();
    return new Promise(r => setTimeout(() => r(getComputedStyle(document.getElementById("navMod")).display), 600)); });
  /* [PC] desde la v1.10 la Partida tiene el riel, en el mismo lugar que el
     inicio, y el "‹" pasa a camino: en cada tamaño de compu (y 1110), el
     riel a la izquierda, el "‹" escondido, el camino a la vista y a 24 o
     más del riel, y nada de la Partida debajo del riel */
  barra.rielPartida = {};
  for (const [w, h] of [...COMPU, [1110, 800]]) {
    await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(250);
    barra.rielPartida[w] = await pg.evaluate(() => {
      const n = document.getElementById("navMod").getBoundingClientRect(), c = document.getElementById("caminoPartida");
      const izq = Math.min(...[...document.querySelectorAll("#zonaRevision *")].filter(e => e.getClientRects().length)
        .map(e => e.getBoundingClientRect().left));
      return { riel: getComputedStyle(document.getElementById("navMod")).display !== "none" && n.left === 0 ? Math.round(n.width) : 0,
               volver: !!document.getElementById("volverDeLaPartida").getClientRects().length,
               camino: c.getClientRects().length ? c.textContent : "",
               aire: Math.round(izq - n.right) }; });
  }
  if (Object.values(barra.rielPartida).some(a => !a.riel || a.volver || !a.camino || a.aire < 24))
    console.log("OJO: en la Partida de la compu falta el riel o el camino, se ve el ‹, o algo queda a menos de 24 del riel");
  await pg.setViewportSize({ width: 412, height: 760 }); await pg.waitForTimeout(150);
  console.log("barra de módulos:", JSON.stringify({ ...barra, enPartida }),
    "(fila y version ≥ 8 con la barra a la vista; escondida al fondo; en la Partida none)");
  if (Object.values(barra).some(b => b.fila < 8 || b.version < 8) || enPartida !== "none")
    console.log("OJO: la barra de los módulos tapa o pega lo último del inicio, o aparece en la Partida");
}
/* LO JUGADO EN POSICIONES, ANALIZADO (v1.5; prevención del revisor de UX,
   causas A y C): las comidas de la compu se contaban contra el juego
   completo y K+P contra K "había comido" todo, y el arnés no llevaba esta
   Partida a la compu. Un final sin capturas: arriba y abajo, cero piezas.
   Va al final para no cambiar ninguna captura de arriba. */
{
  await pg.setViewportSize({ width: 412, height: 760 }); await pg.waitForTimeout(150);
  await pg.evaluate(() => { location.hash = "fen=4k3/8/8/8/8/8/4P3/4K3_w_-_-_0_23&color=w"; });
  await pg.waitForSelector("#zonaPosicion:not(.oculto)", { timeout: 10000 });
  await pg.waitForTimeout(300);
  await pg.click(`#posTablero [data-sq="e2"]`); await pg.click(`#posTablero [data-sq="e4"]`);
  await pg.waitForTimeout(300);
  await pg.click("#posAnalizar");
  await pg.waitForSelector("#zonaRevision:not(.oculto)", { timeout: 30000 });
  await pg.waitForFunction(() => !document.getElementById("revEstado").textContent, null, { timeout: 30000 });
  await pg.setViewportSize({ width: 1280, height: 800 }); await pg.waitForTimeout(300);
  const desdePos = await pg.evaluate(() => ({
    comidas: ["cArriba", "cAbajo"].map(id => document.querySelectorAll(`#${id} use`).length),
    volver: document.getElementById("volverDeLaPartida").title,
    tira: document.getElementById("tiraSc").textContent.replace(/\s+/g, " ").trim().slice(0, 40) }));
  console.log("partida desde una posición:", JSON.stringify(desdePos), "(comidas 0 y 0; volver a la posición; tira desde 23.)");
  if (desdePos.comidas.some(n => n > 0) || !/posición/.test(desdePos.volver)) console.log("OJO: la Partida desde una posición");
  await pg.setViewportSize({ width: 412, height: 760 }); await pg.waitForTimeout(150);
}
/* MONITORES DE VERDAD (27-nov-2026; Juan: "es una app de celu adaptada a
   PC"). Hasta acá la compu se miraba solo a 1280×800, y ahí no se veía que a
   1920×1080 la página quedaba topada en 1110 con 800 vacíos, ni que a
   1366×768 —la notebook más común— la Partida no entraba. Las cuatro
   pantallas a los dos tamaños, A ESCALA CSS (un monitor a 100 % es 1x: así
   las ve quien las usa, y la de 1920 a 2x serían ~11.000 tokens si se mira).
   Empiezan con `ancho-` para que la comparación byte a byte del celu las
   saltee. Va al final para no cambiar ninguna captura de arriba.
   `sobra` es lo que hay que bajar para ver la pantalla entera (0 = entra), y
   `tablero`, su lado.
   LO QUE HACE QUE SE SIENTA DE CELU, MEDIDO (prevención del mismo día: la
   causa fue C —el arnés no tenía el caso— y D —"PC aprovechada" no decía
   qué era aprovechar—; DISENO.md §1.12). Cuatro OJO que valen para toda
   pantalla de compu, presente o futura:
   - `usa`: el ancho que ocupa lo dibujado de la pantalla, sin las barras de
     ancho entero (que lo ensuciaban). A 1920, menos de 3/4 es una columna
     de celu centrada (salvo el Mes, que es texto, y donde el tablero ya
     toma el alto).
   - el tablero, donde es lo principal, toma el alto: menos que el alto de la
     ventana menos 130 (cabecera, coordenadas y comidas) es tablero chico.
   - lo que se abre no sube desde abajo como una hoja de celu (`hoja`).
   - los botones de pasar jugadas no son de dedo: con mouse, 44 de alto o
     más es un área de toque que en la compu no hace falta (`ant`).
   SEGUNDA VUELTA, EL MISMO DÍA (Juan: "Posiciones se sigue sintiendo como
   una adaptación del celu", y el arnés la daba por buena; causa D otra vez:
   las cuatro medidas eran los síntomas de la Partida, no el criterio). Cuatro
   más, en TODA pantalla de compu y no en un botón con nombre:
   - `dedo`: cualquier botón de 44 de alto o más, salvo el riel y los campos.
   - `icono`: botones con solo un ícono que no es universal (tuerca, girar,
     volver, cerrar, flechas): con lugar al costado, el botón dice qué hace.
   - `listo`: un botón "Listo" a la vista, que es el cierre de una hoja.
   - `columna`: qué parte del alto del tablero ocupa lo que está a su lado;
     menos de la mitad es una columna con cuatro cosas arriba y el resto
     vacío, en vez de un panel a la altura del tablero.
   Y el recorrido suma el menú de Nueva partida y Armar, que no estaban. */
{
  const MONITORES = COMPU.filter(([w]) => w > 1280);   // los de verdad, de tira.mjs
  const fotoM = async n => {
    /* sin el foco que dejó el último clic (el anillo salía en la tuerca) */
    await pg.evaluate(() => document.activeElement && document.activeElement.blur());
    await pg.mouse.move(2, 2); await pg.waitForTimeout(300);
    await pg.screenshot({ path: path.join(SALIDA, n + SUFIJO + ".png"), scale: "css" });
    await medirCaptura(pg, n, MEDIDAS);
    for (const id of await pg.evaluate(() => [...document.querySelectorAll("[role=dialog]")]
      .filter(d => d.id && d.getClientRects().length && getComputedStyle(d).visibility !== "hidden").map(d => d.id)))
      DIALOGOS_VISTOS.add(id);
  };
  const medidaM = (tab, zona) => pg.evaluate(([t, z]) => {
    const tab = t && document.querySelector(t);
    const rs = [...document.querySelectorAll(z)].flatMap(e => [...e.querySelectorAll("*")])
      .filter(e => e.offsetParent !== null && getComputedStyle(e).position !== "fixed")
      .map(e => e.getBoundingClientRect())
      .filter(r => r.width > 0 && r.height > 0 && r.width < innerWidth * .95 && r.right > 0);
    const usa = rs.length ? Math.max(...rs.map(r => r.right)) - Math.min(...rs.map(r => r.left)) : 0;
    const vis = e => { const r = e.getBoundingClientRect();
      return e.offsetParent !== null && r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight &&
        getComputedStyle(e).visibility !== "hidden"; };
    const nombre = e => e.id || (e.getAttribute("aria-label") || e.textContent).trim().slice(0, 18);
    const bots = [...document.querySelectorAll("button")].filter(vis)
      .filter(e => !e.closest("#navMod, svg, [data-sq], #armPaleta"));
    /* el alto que viene de un dibujo (el tablerito de Mis posiciones, v1.36.1)
       es contenido, no área de toque: un ícono de 20 en un botón de 44 sí cuenta */
    const dedo = bots.filter(e => e.getBoundingClientRect().height >= 43.5 &&
        ![...e.querySelectorAll("svg, img")].some(i => i.getBoundingClientRect().height >= e.getBoundingClientRect().height - 16))
      .map(e => `${nombre(e)} ${Math.round(e.getBoundingClientRect().height)}`);
    /* principio y final (|‹ ›|) son las flechas de un reproductor: tan
       universales como ‹ › (v1.11, la barra bajo el tablero) */
    const UNIVERSAL = /ajustes|girar|volver|cerrar|anterior|siguiente|principio|final|borrar|goma/i;
    const icono = bots.filter(e => !e.textContent.trim() && e.querySelector("svg") &&
      !UNIVERSAL.test((e.getAttribute("aria-label") || "") + " " + (e.title || ""))).map(nombre);
    /* un menú de compu se cierra eligiendo, con Esc o tocando afuera: un
       "Listo" adentro es el cierre de una hoja de celu */
    const listo = bots.filter(e => /^listo$/i.test(e.textContent.trim())).map(nombre);
    let columna = null;
    if (tab) {
      const b = tab.getBoundingClientRect();
      const lado = [...document.querySelectorAll("body *")].filter(vis)
        .filter(e => getComputedStyle(e).position !== "fixed" && !e.closest("#navMod"))
        .map(e => e.getBoundingClientRect())
        .filter(r => r.left >= b.right && r.top < b.bottom && r.bottom > b.top && r.width < innerWidth * .95);
      columna = lado.length ? +((Math.min(b.bottom, Math.max(...lado.map(r => r.bottom))) -
        Math.max(b.top, Math.min(...lado.map(r => r.top)))) / b.height).toFixed(2) : 0;
    }
    /* lo que hay que bajar para ver LA ZONA entera, no el pie de la página
       con la versión (v1.7: §1.12 pide que entre lo principal; el pie está
       debajo en todas las pantallas) */
    /* sin lo que queda adentro de algo con scroll propio (las filas de la
       planilla que siguen abajo no son página) */
    const zs = [...document.querySelectorAll(z)];
    const recortado = e => { for (let p = e.parentElement; p && !zs.includes(p); p = p.parentElement)
      if (getComputedStyle(p).overflowY !== "visible") return true; return false; };
    const rf = [...zs].flatMap(e => [...e.querySelectorAll("*")])
      .filter(e => e.offsetParent !== null && getComputedStyle(e).position !== "fixed" && !recortado(e))
      .map(e => e.getBoundingClientRect()).filter(r => r.width > 0 && r.height > 0);
    const fondo = rf.length ? Math.max(...rf.map(r => r.bottom)) + scrollY : 0;
    /* TODO ENCABEZADO SOBRE SU COLUMNA, y ninguna columna de puro relleno
       (v1.8, revisor de UX: en la maqueta de la planilla los encabezados
       caían hasta 100 px corridos y nadie lo midió, y una columna entera de
       "·" sin reloj; causas B y C). Contra la causa: toda <table> con thead
       a la vista, en cualquier pantalla, y toda grilla que declare su
       encabezado con `data-encabeza="<selector de la lista>"`. Un encabezado
       está bien si su borde izquierdo, derecho o su centro cae a 4 px de
       algún texto de su celda en la primera fila (la celda puede traer un
       símbolo antes de la jugada). */
    const cajas = e => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), out = [];
      for (let n; (n = w.nextNode());) if (n.textContent.trim()) {
        const r = document.createRange(); r.selectNodeContents(n); out.push(r.getBoundingClientRect()); }
      return out; };
    const vis0 = e => e.offsetParent !== null && e.getBoundingClientRect().width > 0;
    const pares = [];
    for (const t of document.querySelectorAll("table")) {
      const cab = t.querySelector("thead tr"), filas = [...t.querySelectorAll("tbody tr")].filter(vis0);
      if (vis0(t) && cab && filas.length) pares.push([t.id || "tabla", cab, filas]);
    }
    for (const h of document.querySelectorAll("[data-encabeza]")) {
      const l = document.querySelector(h.dataset.encabeza);
      const filas = l ? [...l.children].filter(f => vis0(f) && getComputedStyle(f).display === "grid") : [];
      if (vis0(h) && filas.length) pares.push([h.id || "encabezado", h, filas]);
    }
    const encab = [], relleno = [];
    for (const [n, cab, filas] of pares) {
      const celdas = r => [...r.children].filter(vis0);
      const cs = celdas(cab), fs = celdas(filas[0]);
      cs.forEach((c, i) => {
        const a = cajas(c)[0], bs = fs[i] ? cajas(fs[i]) : [];
        if (!a || !bs.length) return;
        const d = Math.min(...bs.map(b => Math.min(Math.abs(a.left - b.left), Math.abs(a.right - b.right),
          Math.abs((a.left + a.right) / 2 - (b.left + b.right) / 2))));
        if (d > 4) encab.push(`${n} "${c.textContent.trim()}" ${Math.round(d)} px`);
      });
      if (filas.length >= 3) fs.forEach((_, i) => {
        const vs = filas.map(r => celdas(r)[i]).filter(Boolean).map(e => e.textContent.trim());
        if (vs.length >= 3 && vs.every(v => v === vs[0]) && /^[·—–-]{1,2}$/.test(vs[0]))
          relleno.push(`${n} columna ${i + 1} ("${vs[0]}")`);
      });
    }
    /* UNA PIEZA NO SE PARTE (v1.8, revisor de UX: con las tres mejores
       abiertas la cabecera de la jugada se veía como dos tarjetas, con 4 px
       de fondo y esquinas redondeadas en la unión; causa A). Contra la
       causa: dos cajas vecinas, una debajo de la otra, con el mismo borde
       izquierdo de color (2 px o más) son una pieza, en cualquier pantalla:
       entre ellas no va hueco ni radio. */
    const conBorde = [...document.querySelectorAll("body *")].filter(vis0).filter(e => {
      const c = getComputedStyle(e);
      return parseFloat(c.borderLeftWidth) >= 2 && c.borderLeftStyle !== "none" &&
        !/rgba\(0, 0, 0, 0\)|transparent/.test(c.borderLeftColor); });
    const partidas = [];
    for (const a of conBorde) for (const b of conBorde) {
      if (a === b || a.contains(b) || b.contains(a)) continue;
      const ca = getComputedStyle(a), cb = getComputedStyle(b);
      if (ca.borderLeftColor !== cb.borderLeftColor) continue;
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      const hueco = rb.top - ra.bottom;
      if (Math.abs(ra.left - rb.left) > 1 || hueco < -0.5 || hueco > 16) continue;
      if (hueco > 0.5 || parseFloat(ca.borderBottomLeftRadius) > 0 || parseFloat(cb.borderTopLeftRadius) > 0)
        partidas.push(`${a.id || a.className} / ${b.id || b.className} (hueco ${Math.round(hueco)})`);
    }
    /* LO DEL COSTADO MIDE LO QUE MIDE EL TABLERO (§1.12; revisor de UX,
       v1.22, causas F y C: sacar 10 de margen dejó el panel 10 más corto que
       las casillas y nadie lo medía). Las casillas, no el SVG (que trae las
       letras): el panel es todo lo visible a la derecha del tablero cuyo
       centro cae a la altura de las casillas; arriba y abajo, cuánto se
       pasa (+) o le falta (−). Si debajo de la fila del tablero hay algo
       apilado (la curva abajo, las mejores abajo), el panel termina con eso.
       Vale para toda pantalla con tablero y panel al lado. */
    let alto = null;
    const sv = tab && (tab.matches("svg") ? tab : tab.querySelector("svg.tab"));
    if (sv && sv.getBoundingClientRect().width) {
      const s = sv.getBoundingClientRect(), m = s.width * 15 / 366;
      const cas = { top: s.top + m, bottom: s.bottom - m, right: s.right - m };
      /* lo que se ve: recortado por los contenedores con scroll propio (las
         filas de la planilla que quedan arriba o abajo de su caja no cuentan) */
      const visto = e => { const r = e.getBoundingClientRect(); let top = r.top, bottom = r.bottom;
        for (let a = e.parentElement; a && a !== document.body; a = a.parentElement)
          if (getComputedStyle(a).overflowY !== "visible") { const c = a.getBoundingClientRect(); top = Math.max(top, c.top); bottom = Math.min(bottom, c.bottom); }
        return { left: r.left, right: r.right, top, bottom, width: r.width, height: bottom - top }; };
      const todo = [...document.querySelectorAll(z)].flatMap(e => [...e.querySelectorAll("*")])
        .filter(e => e.offsetParent !== null && getComputedStyle(e).position !== "fixed" && !e.closest("svg"))
        .map(visto).filter(r => r.width > 0 && r.height > 0);
      const der = todo.filter(r => r.left >= cas.right + 4 && (r.top + r.bottom) / 2 > cas.top && (r.top + r.bottom) / 2 < cas.bottom + 40);
      if (der.length) {
        const izqP = Math.min(...der.map(r => r.left));
        const apilado = todo.filter(r => r.right <= izqP - 2 && r.top > s.bottom + 38).map(r => r.bottom);
        const fin = apilado.length ? Math.max(...apilado) : cas.bottom;
        alto = [Math.round(Math.min(...der.map(r => r.top)) - cas.top), Math.round(Math.max(...der.map(r => r.bottom)) - fin)];
      }
    }
    /* LA VERSIÓN, ADENTRO DEL RIEL Y EN EL MISMO LUGAR EN TODAS (revisor de
       UX, v1.22, causas B y A: la regla nació para `conRiel` y el riel
       también se muestra con `conBarra`; y otra regla más específica la
       corría en la Partida). Se juntan por ancho abajo. */
    const pie = (() => { const p = document.getElementById("verPie"), n = document.getElementById("navMod");
      if (!p || !p.getClientRects().length || getComputedStyle(n).display === "none") return null;
      const a = p.getBoundingClientRect(), b = n.getBoundingClientRect();
      return `${Math.round(a.left)},${Math.round(a.bottom - innerHeight)}` + (a.left >= b.left - 1 && a.right <= b.right + 1 ? "" : " fuera del riel"); })();
    return { sobra: Math.max(0, Math.round(fondo - innerHeight)),
             tablero: tab ? Math.round(tab.getBoundingClientRect().width) : null,
             usa: Math.round(usa), dedo, icono, columna, listo, encab, relleno, partidas, alto, pie };
  }, [tab, zona]);
  const MON = {}, ESTADOS = {}, HOVER = {}, HUECOS = {};
  /* `antes` corre después de cada cambio de tamaño: un menú abierto se
     cierra al cambiar la ventana (a propósito, v1.6.1), así que se abre de
     nuevo en cada monitor */
  /* CADA ESTADO DE LO QUE CONMUTA, en toda pantalla (v1.7, revisor de UX
     sobre las pestañas Jugadas | Resumen de la Partida: en la maqueta los
     "‹ ›" desaparecían en la otra pestaña y la tabla quedaba cortada sin
     aviso; causa A, un solo estado mirado). Contra la causa: cualquier
     `[role=tab]` a la vista en la zona —hoy la Partida, mañana Posiciones,
     Ajustes o lo que venga— se toca uno por uno, con su foto y su medida, y
     salta OJO si un botón de fuera del contenido conmutado deja de verse, o
     si algo con scroll propio queda cortado sin fundido. */
  const visibles = zona => pg.evaluate(z => {
    const paneles = [...document.querySelectorAll("[role=tab][aria-controls]")]
      .map(t => document.getElementById(t.getAttribute("aria-controls"))).filter(Boolean);
    return [...document.querySelectorAll(z)].flatMap(e => [...e.querySelectorAll("button[id]")])
      .filter(e => { const r = e.getBoundingClientRect();
        return e.offsetParent !== null && r.width > 0 && r.bottom > 0 && r.top < innerHeight &&
          !paneles.some(p => p.contains(e)); })
      .map(e => e.id);
  }, zona);
  /* algo con scroll propio que no entra tiene que decirlo: fundido (un
     degradé en ::after) o la barra a la vista */
  const cortados = zona => pg.evaluate(z => [...document.querySelectorAll(z)]
    .flatMap(e => [...e.querySelectorAll("*")])
    .filter(e => { const c = getComputedStyle(e);
      return e.offsetParent !== null && /auto|scroll/.test(c.overflowY) && e.clientHeight > 40 &&
        e.scrollHeight > e.clientHeight + 1 && e.scrollTop + e.clientHeight < e.scrollHeight - 1 &&
        !/gradient/.test(getComputedStyle(e, "::after").backgroundImage) &&
        e.offsetWidth - e.clientWidth < 2; })
    .map(e => e.id || e.className.toString().split(" ")[0]), zona);
  /* LO ELEGIDO, A LA VISTA EN TODA LISTA CON SCROLL (v1.7, revisor de UX:
     a 1366 la planilla mostraba de la 3 a la 8 parada en la 15, porque el
     scroll se calculó con otro alto). Contra la causa: en cualquier pantalla
     y estado, todo `.sel`, `[aria-selected=true]` o `[aria-current]` adentro
     de algo con scroll propio tiene que caer en su caja visible, descontado
     el fundido. */
  /* LO ABIERTO QUE SUBE DESDE ABAJO, cualquiera sea (repaso contra la causa,
     tanda 3, 28-nov): hasta acá se medía solo Ajustes, con su id, y las
     hojas de Posiciones o cualquier diálogo nuevo pasaban sin medir. Todo
     `[role=dialog]` a la vista, pegado al fondo y más ancho que un tercio */
  /* LA MARCA DE LO ELEGIDO, UNA SOLA (revisor de UX, v1.9: la maqueta de
     Ajustes inventó un 18 % sin peso cuando la app ya tenía el 14 % y 600;
     causa D, "una marca, un significado" estaba escrita y nadie la medía).
     Se junta el fondo de todo lo que dice "elegido" (aria-pressed,
     aria-checked, aria-current, aria-selected) en cada pantalla de monitor
     y con Ajustes abierto; más de dos fondos distintos es OJO al final. */
  const ELEGIDOS = new Map();
  const juntarElegidos = async donde => {
    const l = await pg.evaluate(() => [...document.querySelectorAll(
      "[aria-pressed=true], [aria-checked=true], [aria-current]:not([aria-current=false]), [aria-selected=true]")]
      .filter(e => e.getClientRects().length && e.closest("[role=dialog]:not(.oculto), main, body"))
      .map(e => [getComputedStyle(e).backgroundColor, e.id || e.getAttribute("role") || e.tagName.toLowerCase()])
      .filter(([bg]) => !/rgba\(0, 0, 0, 0\)|transparent/.test(bg)));
    for (const [bg, quien] of l) if (!ELEGIDOS.has(bg)) ELEGIDOS.set(bg, `${quien} (${donde})`);
  };
  /* LO QUE CUELGA NO CAE SOBRE EL BORDE DE UN VECINO (revisor de UX, v1.9:
     el menú de Ajustes, abierto desde la tuerca del inicio, pisaba 1 px la
     tarjeta de la lista; se había medido contra el tablero y no contra los
     vecinos de la otra tuerca; causa F). Todo `[role=dialog]` abierto que no
     sea una hoja de abajo, contra todo lo visible con borde o fondo que no
     tapa entero: si lo pisa o queda a menos de 8 de costado, OJO. El
     tablero tiene su medida propia y no cuenta. */
  const colgadoPisa = () => pg.evaluate(() => {
    const out = [];
    for (const d of document.querySelectorAll("[role=dialog], [role=menu], [role=listbox], [popover]")) {
      if (d.classList.contains("oculto") || !d.getClientRects().length) continue;
      const m = d.getBoundingClientRect();
      if (Math.abs(m.bottom - innerHeight) < 2) continue;
      for (const e of document.querySelectorAll("body *")) {
        if (d.contains(e) || e.contains(d) || e.closest("svg, #tablero, [id^=fondo], #navMod")) continue;
        const cs = getComputedStyle(e);
        if (cs.borderLeftStyle === "none" && /rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)) continue;
        const r = e.getBoundingClientRect();
        if (!r.width || !r.height || r.bottom <= m.top || r.top >= m.bottom) continue;
        if (r.left >= m.left - 1.5 && r.right <= m.right + 1.5) continue;   // tapado entero
        const sep = Math.max(r.left - m.right, m.left - r.right);           // > 0 aire, < 0 pisa
        if (sep < 8 && (sep > -8 || r.left > m.left && r.left < m.right || r.right > m.left && r.right < m.right))
          out.push(`#${d.id} y ${e.id ? "#" + e.id : "." + (e.classList[0] || e.tagName.toLowerCase())} (${Math.round(sep)})` +
            (e.closest("#zonaRevision > :is(.colLista, .pabajo, .tarjetas, .curva)") ? " panel" : ""));
      }
    }
    return [...new Set(out)];
  });
  /* UN BOTÓN METIDO EN UN RENGLÓN DE TEXTO LLEVA LA LETRA DEL RENGLÓN
     (revisor de UX, v1.10; causa D: el eslabón "Análisis" salió en
     minúsculas dentro del rótulo en mayúsculas del Mes, porque un <button>
     no hereda `text-transform` ni `letter-spacing`). Todo botón a la vista
     cuyo padre tiene texto propio o va en línea: si difiere en mayúsculas, espaciado o
     tamaño, OJO. Atrapa todo enlace-botón en una frase o un rótulo. */
  const letraDistinta = () => pg.evaluate(() => [...document.querySelectorAll("button")].filter(b => {
    const p = b.parentElement;
    if (!b.getClientRects().length || !p) return false;
    const a = getComputedStyle(b), c = getComputedStyle(p);
    /* el padre es un renglón: tiene texto propio, o va en línea (el span
       del camino, adentro del rótulo) */
    if (![...p.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && c.display !== "inline") return false;
    return a.textTransform !== c.textTransform || a.letterSpacing !== c.letterSpacing || a.fontSize !== c.fontSize;
  }).map(b => b.id || b.className || b.textContent.trim().slice(0, 16)));
  /* LA CABECERA AL RAS DE LO PRINCIPAL (revisor de UX, v1.10; causa B: el
     título de la Partida quedaba 10 a la derecha de las casillas por el
     hueco del "‹" escondido, y el CSS decía "alineado a la columna a").
     El primer carácter del título de cada cabecera a la vista contra la
     casilla a8 del tablero de su pantalla (o la columna a si está girado):
     entre 1 y 12 px es "casi alineado", que se ve peor que corrido. */
  const casiAlineado = () => pg.evaluate(() => {
    const out = [];
    for (const c of document.querySelectorAll(".cabvista .cabTit")) {
      if (!c.getClientRects().length) continue;
      const zona = c.closest("[id^=zona]"), sq = zona && [...zona.querySelectorAll('[data-sq="a8"], [data-sq="h1"]')]
        .find(e => e.getClientRects().length);
      const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT, { acceptNode: n => n.textContent.trim() ? 1 : 3 });
      const t = w.nextNode();
      if (!sq || !t) continue;
      const rg = document.createRange(); rg.setStart(t, t.textContent.search(/\S/)); rg.setEnd(t, t.textContent.search(/\S/) + 1);
      const d = Math.round(rg.getBoundingClientRect().left - Math.min(sq.getBoundingClientRect().left,
        ...[...zona.querySelectorAll("[data-sq]")].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect().left)));
      if (Math.abs(d) >= 1 && Math.abs(d) <= 12) out.push(`${zona.id} ${d}`);
    }
    return out; });
  const hojasAbajo = () => pg.evaluate(() => [...document.querySelectorAll("[role=dialog]")]
    .filter(d => d.getClientRects().length && !d.classList.contains("oculto")).filter(d => {
      const r = d.getBoundingClientRect();
      return Math.abs(r.bottom - innerHeight) < 2 && r.width > innerWidth / 3;
    }).map(d => "#" + d.id));
  const fueraDeVista = zona => pg.evaluate(z => [...document.querySelectorAll(z)]
    .flatMap(e => [...e.querySelectorAll(".sel, [aria-selected=true], [aria-current]:not([aria-current=false])")])
    .filter(e => e.offsetParent !== null && !e.matches("[role=tab]"))
    .flatMap(e => { for (let p = e.parentElement; p; p = p.parentElement) {
        const c = getComputedStyle(p);
        if (/auto|scroll/.test(c.overflowY) && p.scrollHeight > p.clientHeight + 1) {
          const r = e.getBoundingClientRect(), q = p.getBoundingClientRect();
          const f = parseFloat(getComputedStyle(p, "::after").height) || 0;
          return r.top < q.top - 1 || r.bottom > q.bottom - f + 1 ? [p.id || p.className.toString().split(" ")[0]] : [];
        } }
      return []; }), zona);
  /* LA DISPOSICIÓN A CADA LADO DE CADA CORTE (prevenciones del 2-dic,
     `disposicion` de tira.mjs): lo que pasa de renglón cambia justo en los
     cortes de @media (700 y 1000) y en el celu angosto (386), así que se
     mide ahí, sin fotos, además de en cada monitor. Se junta por pantalla y
     se dice al final con OJO. */
  const DISP = {};
  const juntarDisp = (donde, d) => { for (const [k, l] of Object.entries(d)) for (const x of l) {
    const c = `${k}|${x}`; (DISP[c] = DISP[c] || []).push(donde); } };
  const TRAMOS = {};
  const CORTES = [[386, 760], [699, 800], [700, 800], [999, 800], [1000, 800]];
  const cadaMonitor = async (nombre, tab, zona, extra, antes) => {
    for (const [w, h] of CORTES) {
      await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(300);
      await pg.evaluate(() => scrollTo(0, 0));
      if (antes) await antes();
      juntarDisp(`${nombre} ${w}`, await disposicion(pg));
      { const c = await costado(pg); if (c.length) (MEDIDAS["de costado"] = MEDIDAS["de costado"] || {})[`${nombre} ${w}`] = c; }
      if (w >= 1000 && tab) HUECOS[`${nombre} ${w}`] = await huecoTablero(pg);
      /* en el celu lo abierto no se cierra al cambiar la ventana: se cierra acá */
      if (antes) { await pg.keyboard.press("Escape"); await pg.waitForTimeout(200); }
    }
    /* el vacío a los costados en todo tramo de ancho, no solo en los
       monitores (`tramosDeAncho`, leído del CSS; prevención de la v1.31,
       causa B): cada corte a los dos lados y el medio de cada tramo */
    for (const w of tramosDeAncho()) {
      await pg.setViewportSize({ width: w, height: 800 }); await pg.waitForTimeout(250);
      await pg.evaluate(() => scrollTo(0, 0));
      if (antes) await antes();
      const m = await medidaM(tab, zona);
      TRAMOS[`${nombre} ${w}`] = { tablero: m.tablero, vacio: await vacioALosCostados(pg) };
      if (antes) { await pg.keyboard.press("Escape"); await pg.waitForTimeout(150); }
    }
    for (const [w, h] of MONITORES) {
      await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(400);
      await pg.evaluate(() => scrollTo(0, 0));
      if (antes) await antes();
      await fotoM(`ancho-${w}-${nombre}`);
      MON[`${nombre} ${w}`] = await medidaM(tab, zona);
      MON[`${nombre} ${w}`].cortado = await cortados(zona);
      MON[`${nombre} ${w}`].fuera = await fueraDeVista(zona);
      MON[`${nombre} ${w}`].hojas = await hojasAbajo();
      MON[`${nombre} ${w}`].pisa = await colgadoPisa();
      MON[`${nombre} ${w}`].letra = await letraDistinta();
      MON[`${nombre} ${w}`].casi = await casiAlineado();
      MON[`${nombre} ${w}`].vacio = await vacioALosCostados(pg);
      if (tab) HUECOS[`${nombre} ${w}`] = await huecoTablero(pg);
      /* no con algo abierto: el `resize` cierra los menús colgados */
      if (!antes) MON[`${nombre} ${w}`].viejo = await layoutViejo(pg, zona);
      juntarDisp(`${nombre} ${w}`, await disposicion(pg));
      await juntarElegidos(`${nombre} ${w}`);
      /* hover, foco y teclado en todo lo clickeable (`sinEstados`, DISENO.md
         §1.10): a 1366 alcanza, las reglas no dependen del ancho; después de
         la foto, así no la cambia */
      if (w === 1366) ESTADOS[nombre] = await sinEstados(pg);
      /* el hover no copia la marca de lo elegido (`hoverComoElegido`, 3-dic):
         como `sinEstados`, a 1366 y después de la foto */
      if (w === 1366) HOVER[nombre] = await hoverComoElegido(pg);
      /* estirado (`estirados`, 3-dic): un número lejos de su rótulo o su
         jugada, en cada monitor */
      MON[`${nombre} ${w}`].estirado = await estirados(pg);
      const tabs = await pg.evaluate(z => [...document.querySelectorAll(z)]
        .flatMap(e => [...e.querySelectorAll("[role=tab]")])
        .filter(t => t.offsetParent !== null).map(t => [t.id, t.getAttribute("aria-selected") === "true"]), zona);
      if (tabs.length) {
        const base = await visibles(zona);
        for (const [id] of tabs.filter(([, sel]) => !sel)) {
          await pg.click("#" + id); await pg.waitForTimeout(300);
          await fotoM(`ancho-${w}-${nombre}-${id}`);
          const m = await medidaM(tab, zona);
          m.cortado = await cortados(zona);
          m.fuera = await fueraDeVista(zona);
          const ahora = await visibles(zona);
          m.pierde = base.filter(b => !ahora.includes(b));
          MON[`${nombre}-${id} ${w}`] = m;
          if (w === 1366) ESTADOS[`${nombre}-${id}`] = await sinEstados(pg);
          if (w === 1366) HOVER[`${nombre}-${id}`] = await hoverComoElegido(pg);
          m.estirado = await estirados(pg);
        }
        /* y la vuelta: con la otra pestaña puesta se pasan jugadas (ida y
           vuelta, así la jugada queda la misma) y se vuelve; lo que se
           repintó escondido tiene que quedar bien al mostrarse */
        for (const k of ["ArrowRight", "ArrowRight", "ArrowLeft", "ArrowLeft"]) { await pg.keyboard.press(k); await pg.waitForTimeout(60); }
        const [elegida] = tabs.find(([, sel]) => sel) || [];
        if (elegida) { await pg.click("#" + elegida); await pg.waitForTimeout(300);
          MON[`${nombre} ${w}`].fueraVuelta = await fueraDeVista(zona); }
      }
      /* Y CADA BOTÓN QUE SE PRENDE (v1.8, misma causa que las pestañas:
         las tres mejores abiertas no las miraba nadie). Todo `[aria-pressed]`
         a la vista en la zona se prende, se fotografía, se mide y se apaga.
         Y todo botón de modo, `[data-modo]` (revisor de UX, v1.63; causa A:
         "Editar" de Mis posiciones cambia la clase de su lista, no tiene
         `aria-pressed` porque su rótulo pasa a "Listo", y la compu solo se
         fotografiaba sin editar: la ✕ salió de 48). `npm test` exige uno de
         los dos atributos en todo botón cuyo `onclick` da vuelta un estado
         (`X = !X`), así que un modo nuevo no queda afuera. */
      const prendibles = await pg.evaluate(z => [...document.querySelectorAll(z)]
        .flatMap(e => [...e.querySelectorAll("[aria-pressed][id], [data-modo][id]")])
        .filter(t => t.offsetParent !== null && (t.hasAttribute("data-modo") || t.getAttribute("aria-pressed") === "false"))
        /* solo lo que se puede tocar: detrás del velo de una hoja abierta
           no (11-dic: Nota, el primer prendible de Posiciones, tapado por
           la hoja de nivel y color, colgaba la corrida) */
        .filter(t => { const r = t.getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          return e && t.contains(e); })
        .map(t => t.id), zona);
      /* los que no tienen id no se recorren: se dicen, agrupados por quién
         los tiene (revisión del criterio, 29-nov), para que un botón
         prendible nuevo sin id no quede afuera sin que nadie se entere */
      const sinId = await pg.evaluate(z => { const o = {};
        for (const t of [...document.querySelectorAll(z)].flatMap(e => [...e.querySelectorAll("[aria-pressed]:not([id])")]))
          if (t.offsetParent !== null) { const k = t.parentElement.id || t.parentElement.className; o[k] = (o[k] || 0) + 1; }
        return o; }, zona);
      if (Object.keys(sinId).length) console.log(`prendibles sin id a ${nombre} ${w}, no se recorren:`, JSON.stringify(sinId),
        "(la paleta de Armar, 13, es una sola elección: alcanza con la del arnés de Armar)");
      /* LO QUE SE PRENDE TIENE QUE QUEDAR APAGADO DESPUÉS (29-dic, causa A:
         "Nota" sin micrófono abre una caja para escribir y tocarla otra vez
         no la cierra —se cierra al jugar—, así que la foto de la pantalla
         en el ancho siguiente ya salía con la caja abierta y la de 1920
         con Nota era igual al byte que la de sin Nota). Se compara qué hay
         a la vista en la zona antes de prender y después de apagar; si no
         vuelve, OJO, salvo los que se cierran de otra forma, que se cierran
         así (LO LEGAL, al lado: `CIERRAN_DISTINTO`, cada uno con su porqué). */
      const CIERRAN_DISTINTO = {
        /* sin micrófono es un campo de texto, no un interruptor: se cierra al jugar */
        posNota: () => pg.evaluate(() => window.__navPos.cerrarNota()),
      };
      const aLaVista = () => pg.evaluate(z => [...document.querySelectorAll(z)].flatMap(e => [...e.querySelectorAll("[id]")])
        .filter(e => e.getClientRects().length).map(e => e.id).join(" "), zona);
      for (const id of prendibles) {
        const antes = await aLaVista();
        await pg.click("#" + id); await pg.waitForTimeout(1200);
        await fotoM(`ancho-${w}-${nombre}-${id}`);
        const m = await medidaM(tab, zona);
        m.cortado = await cortados(zona);
        m.fuera = await fueraDeVista(zona);
        MON[`${nombre}-${id} ${w}`] = m;
        /* los estados prendidos también (revisor, v1.20; causa A: "Ocultar"
           pintaba su fondo con un id y no respondía al mouse) */
        if (w === 1366) ESTADOS[`${nombre}-${id}`] = await sinEstados(pg);
        if (w === 1366) HOVER[`${nombre}-${id}`] = await hoverComoElegido(pg);
        m.estirado = await estirados(pg);
        await pg.click("#" + id); await pg.waitForTimeout(300);
        if (CIERRAN_DISTINTO[id]) { await CIERRAN_DISTINTO[id](); await pg.waitForTimeout(200); }
        if (await aLaVista() !== antes) console.log(`OJO: ${nombre} ${w}: #${id} no vuelve a como estaba al tocarlo otra vez (las fotos que siguen salen con él prendido)`);
      }
      if (extra) await extra(w);
      /* LA NOTEBOOK DE VERDAD (revisor de UX, v1.9; causa C): 1366×768 es la
         pantalla, pero con la barra del navegador quedan ~657 de alto. Lo que
         entra a 768 y no a 657 se corta en la notebook común. Toda pantalla
         de monitor, no una: cuánto hay que bajar a ese alto. Al final de cada
         tamaño, después de todas sus capturas, para no cambiarlas. */
      if (w === 1366) {
        await pg.setViewportSize({ width: w, height: 657 }); await pg.waitForTimeout(300);
        MON[`${nombre} ${w}`].sobra657 = await pg.evaluate(() => document.documentElement.scrollHeight - innerHeight);
        /* Y QUÉ ES LO QUE QUEDA ABAJO (v1.22; causa D): el OJO decía cuánto
           y no qué, y el ítem de la notebook culpó a la columna del tablero
           durante tres versiones cuando lo único afuera era el renglón de la
           versión y los 60 de relleno del celu. Las hojas visibles (sin hijos
           visibles) que pasan el borde, y si no hay ninguna, el relleno de
           quién: atrapa cualquier pantalla que se pase, por lo que se pase. */
        if (MON[`${nombre} ${w}`].sobra657 > 0) MON[`${nombre} ${w}`].abajo657 = await pg.evaluate(() => {
          const vis = e => { const r = e.getBoundingClientRect(); return r.height > 0 && r.width > 0 && getComputedStyle(e).visibility !== "hidden"; };
          const nom = e => e.id ? "#" + e.id : e.classList[0] ? "." + e.classList[0] : e.tagName.toLowerCase();
          /* el fondo que se ve: lo que corta un contenedor con scroll propio (la
             planilla) no obliga a bajar la página */
          const fondo = e => { let b = e.getBoundingClientRect().bottom;
            for (let a = e.parentElement; a && a !== document.body; a = a.parentElement)
              if (getComputedStyle(a).overflowY !== "visible") b = Math.min(b, a.getBoundingClientRect().bottom);
            return b; };
          const hojas = [...document.body.querySelectorAll("*")].filter(e => vis(e) && fondo(e) > innerHeight + 1 &&
            getComputedStyle(e).position !== "fixed" && ![...e.children].some(vis)).map(nom);
          if (hojas.length) return [...new Set(hojas)].slice(0, 6).join(", ");
          const pb = parseFloat(getComputedStyle(document.body).paddingBottom);
          return pb ? `el relleno de abajo del body (${pb})` : "nada visible: márgenes";
        });
        await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(300);
        await pg.evaluate(() => scrollTo(0, 0));
      }

    }
  };
  /* a la Partida de la partida de prueba, que es la que tiene de todo */
  await atras("Partida", "volverDeLaPartida");
  await pg.waitForSelector("#zonaPosicion:not(.oculto)", { timeout: 10000 });
  await pg.evaluate(() => document.getElementById("navAnalisis").click());
  await pg.waitForSelector("#partidas div[data-i]", { timeout: 20000 });
  await pg.waitForTimeout(300);
  await cadaMonitor("inicio", null, "#zonaMeses, #zonaAnalizar, #tarjetaMes, #zonaPartidas");
  await pg.click("#partidas div[data-i]");
  await pg.waitForSelector("#zonaRevision:not(.oculto)", { timeout: 45000 });
  await pg.waitForFunction(() => !document.getElementById("revEstado").textContent, null, { timeout: 45000 });
  await pg.waitForTimeout(400);
  /* a una jugada del medio, con flecha y categoría: la 15, el ?? */
  await pg.keyboard.press("Home");
  for (let i = 0; i < 29; i++) await pg.keyboard.press("ArrowRight");
  await cadaMonitor("partida", "#tablero", "#zonaRevision", async w => {
    /* el botón de pasar que se VE (desde la v1.11 en la compu es el de la
       barra bajo el tablero, y #ant queda escondido con alto 0) */
    MON[`partida ${w}`].ant = await pg.evaluate(() => Math.round(Math.max(...["ant", "ctlAnt"]
      .map(id => document.getElementById(id).getBoundingClientRect().height))));
    await pg.click("#btnAjustes"); await pg.waitForTimeout(400);
    MON[`partida ${w}`].hojas.push(...await hojasAbajo());
    MON[`partida ${w}`].pisa.push(...await colgadoPisa());
    await fotoM(`ancho-${w}-ajustes`);
    if (w === 1366) ESTADOS.ajustes = await sinEstados(pg);
    if (w === 1366) HOVER.ajustes = await hoverComoElegido(pg);
    /* y desde la otra tuerca, la del inicio (el caso que se escapó) */
    await pg.keyboard.press("Escape"); await pg.waitForTimeout(200);
    await atras("Partida", "volverDeLaPartida"); await pg.waitForTimeout(400);
    await pg.click("#btnAjustesInicio"); await pg.waitForTimeout(300);
    MON[`partida ${w}`].pisa.push(...await colgadoPisa());
    await atajosQueAndan(`inicio ${w}`);
    await pg.keyboard.press("Escape"); await pg.waitForTimeout(200);
    await pg.click("#partidas div[data-i]");
    await pg.waitForSelector("#zonaRevision:not(.oculto)", { timeout: 45000 });
    await pg.waitForTimeout(400);
    await pg.click("#btnAjustes"); await pg.waitForTimeout(400);
    await juntarElegidos(`ajustes ${w}`);
    await pg.keyboard.press("Escape"); await pg.waitForTimeout(300);
    /* LA AYUDA DE `?` (v1.11): abre el menú con los atajos a la vista, y
       `?` otra vez lo cierra. Se mide que los atajos entren enteros en la
       ventana y que no pise nada, como todo lo que cuelga */
    await pg.keyboard.press("?"); await pg.waitForTimeout(300);
    const at = await pg.evaluate(() => {
      const g = document.getElementById("ajAtajos"), l = g && g.nextElementSibling;
      if (!g || !g.getClientRects().length) return "no se ve";
      const h = document.getElementById("hojaAjustes").getBoundingClientRect();
      const b = l.getBoundingClientRect(), a = g.getBoundingClientRect();
      return a.top >= h.top && b.bottom <= Math.min(h.bottom, innerHeight) ? "" : `cortados (${Math.round(b.bottom)} de ${Math.round(Math.min(h.bottom, innerHeight))})`;
    });
    MON[`partida ${w}`].pisa.push(...await colgadoPisa());
    await fotoM(`ancho-${w}-atajos`);
    await atajosQueAndan(`partida ${w}`);
    await pg.keyboard.press("?"); await pg.waitForTimeout(300);
    await pg.keyboard.press("?"); await pg.waitForTimeout(200);
    const cerro = await pg.evaluate(() => document.getElementById("hojaAjustes").classList.contains("oculto"));
    if (at || !cerro) console.log(`OJO: a ${w} la ayuda de los atajos: ${at || "a la vista"}${cerro ? "" : ", y ? no la cierra"}`);
    /* la barra bajo el tablero, en la inicial y en la última */
    await pg.keyboard.press("Home"); await pg.waitForTimeout(150);
    const ini = await pg.evaluate(() => ["ctlPri", "ctlAnt", "ctlSig", "ctlFin"].map(id => document.getElementById(id).disabled ? 0 : 1).join(""));
    await pg.keyboard.press("End"); await pg.waitForTimeout(150);
    const fin = await pg.evaluate(() => ["ctlPri", "ctlAnt", "ctlSig", "ctlFin"].map(id => document.getElementById(id).disabled ? 0 : 1).join(""));
    if (ini !== "0011" || fin !== "1100") console.log(`OJO: a ${w} la barra bajo el tablero no se apaga en las puntas: inicial ${ini}, final ${fin} (1 = prendido)`);
    await quietoAlPasar(`la Partida a ${w}`);
    await pg.keyboard.press("Home");
    for (let i = 0; i < 29; i++) await pg.keyboard.press("ArrowRight");
  });
  await atras("Partida", "volverDeLaPartida");
  await pg.waitForSelector("#partidas div[data-i]", { timeout: 20000 });
  await pg.evaluate(() => document.getElementById("tarjetaMes").click());
  await pg.waitForSelector("#zonaMes:not(.oculto)", { timeout: 30000 });
  await pg.waitForTimeout(400);
  await cadaMonitor("mes", null, "#zonaMes");
  await atras("Mes", "volverDelMes");
  await pg.waitForTimeout(300);
  /* MIS POSICIONES, LA ENTRADA DEL MÓDULO (v1.37), en cada monitor, con la
     lista larga que dejó la pasada del celu; y de ahí, a la más reciente */
  await pg.click("#navPosiciones");
  await pg.waitForSelector("#zonaMisPos:not(.oculto)", { timeout: 10000 });
  await pg.waitForTimeout(300);
  await cadaMonitor("posiciones", null, "#zonaMisPos");
  await pg.click("#misPos .posGuardada");
  await pg.waitForSelector("#zonaPosicion:not(.oculto)", { timeout: 10000 });
  await pg.waitForTimeout(300);
  await cadaMonitor("posicion", "#posTablero svg", "#zonaPosicion");
  /* el de nivel, color y sonido (v1.25): no se fotografiaba en ningún
     monitor, ver `DIALOGOS_VISTOS`; antes que Nueva partida, que queda
     abierta para tocar Armar */
  await cadaMonitor("posicion-ajustes", "#posTablero svg", "#zonaPosicion", null, async () => {
    await pg.click("#btnPosAjustes"); await pg.waitForTimeout(300);
  });
  await pg.keyboard.press("Escape"); await pg.waitForTimeout(200);
  /* el menú de Nueva partida abierto, y Armar: lo que de Posiciones no se
     veía en ningún monitor */
  await cadaMonitor("posicion-menu", "#posTablero svg", "#zonaPosicion", null, async () => {
    await pg.click("#btnPosNueva"); await pg.waitForTimeout(300);
  });
  await pg.click("#posArmar");
  await pg.waitForSelector("#zonaArmar:not(.oculto)", { timeout: 10000 });
  await pg.waitForTimeout(300);
  await cadaMonitor("armar", "#armTablero svg", "#zonaArmar");
  await atras("Armar", "volverDeArmar"); await pg.waitForTimeout(300);
  await pg.setViewportSize({ width: 412, height: 760 }); await pg.waitForTimeout(150);
  {
    const QUE = { renglones: "pasa de renglón con más aire adentro que afuera", huerfano: "deja un huérfano en otro borde",
      paso: "tiene el paso desparejo entre hermanos", pegado: "pega un número al texto de la columna de al lado",
      cabFila: "tiene el encabezado del alto de una fila", partido: "tiene el texto partido en dos renglones" };
    for (const [c, donde] of Object.entries(DISP)) { const [k, x] = c.split("|");
      console.log(`OJO: ${x} — ${QUE[k]} (en ${donde.join(", ")})`); }
  }
  console.log("estados a 1366:", JSON.stringify(Object.fromEntries(Object.entries(ESTADOS).map(([k, v]) => [k, v.medidos]))),
    "(clickeables pasados con el mouse y el foco, por pantalla)");
  for (const [k, v] of Object.entries(ESTADOS)) {
    if (v.sinHover.length) console.log(`OJO: en ${k} no responden al mouse (§1.10): ${v.sinHover.join(", ")}`);
    if (v.sinFoco.length) console.log(`OJO: en ${k} no marcan el foco (§1.10): ${v.sinFoco.join(", ")}`);
    if (v.sinTeclado.length) console.log(`OJO: en ${k} se clickean y no se llega con el teclado (§1.10): ${v.sinTeclado.join(", ")}`);
    if (v.focoAjeno.length) console.log(`OJO: en ${k} el foco no es el de §1.7 (2 px de acento, separado 2): ${v.focoAjeno.join(", ")}`);
  }
  console.log("marcas de lo elegido:", JSON.stringify([...ELEGIDOS]), "(dos fondos como mucho)");
  { const l = {};
    for (const [k, v] of Object.entries(HOVER)) for (const x of v) l[x.nombre] = `${x.marca.join("+") || "-"} / ${x.hover.join("+") || "-"}`;
    console.log("hover contra lo elegido:", JSON.stringify(l), "(marca de lo elegido / del hover: ningún tipo en común)");
    const vistos = new Set();
    for (const [k, v] of Object.entries(HOVER)) for (const x of v) if (x.comun.length && !vistos.has(x.nombre)) {
      vistos.add(x.nombre);
      console.log(`OJO: en ${k}, el hover de ${x.nombre} dibuja la misma marca que lo elegido (${x.comun.join(", ")}): el mouse dice "estás acá" en otra fila`); } }
  if (ELEGIDOS.size > 2) console.log(`OJO: lo elegido se marca con ${ELEGIDOS.size} fondos distintos: ${[...ELEGIDOS.values()].join(", ")}`);
  console.log("monitores:", JSON.stringify(MON),
    "(sobra: px que hay que bajar, 0 = entra; tablero: lado; usa: ancho dibujado; hoja, ant, dedo, icono y columna, §1.12; capturas ancho-1366-* y ancho-1920-*)");
  { const porAncho = {};
    for (const [k, v] of Object.entries(MON)) if (v.pie) { const w = k.split(" ").pop(); (porAncho[w] ||= new Set()).add(v.pie); }
    console.log("la versión en el riel:", JSON.stringify(Object.fromEntries(Object.entries(porAncho).map(([w, s]) => [w, [...s]]))), "(un solo lugar por ancho, adentro del riel)");
    for (const [w, s] of Object.entries(porAncho))
      if (s.size > 1 || [...s].some(x => x.includes("fuera"))) console.log(`OJO: a ${w} la versión cambia de lugar entre pantallas o sale del riel: ${[...s].join(" | ")}`); }
  /* el hueco del tablero a lo de su derecha, desde la casilla h (v1.24,
     `huecoTablero`): 32 ± 2 en toda pantalla con tablero y a todo ancho */
  console.log("hueco del tablero:", JSON.stringify(Object.fromEntries(Object.entries(HUECOS).map(([k, v]) => [k, v && `${v.hueco} ${v.quien}`]))), "(32 desde la casilla, §1.5)");
  for (const [k, v] of Object.entries(HUECOS))
    if (v && Math.abs(v.hueco - 32) > 2) console.log(`OJO: a ${k} el tablero queda a ${v.hueco} de ${v.quien} desde la casilla (32, §1.5)`);
  /* el mismo vacío en cada tramo leído del CSS (`tramosDeAncho`), con la
     misma vara que en los monitores: ni el Mes ni donde el tablero toma el alto */
  for (const [k, v] of Object.entries(TRAMOS)) {
    if (/^mes/.test(k) || (v.tablero && v.tablero >= 800 - 130)) continue;
    for (const lado of ["izq", "der"])
      if (v.vacio[lado] > v.vacio.util * .2) console.log(`OJO: a ${k}×800 (tramo del CSS) quedan ${v.vacio[lado]} px vacíos a la ${lado === "izq" ? "izquierda" : "derecha"} (${Math.round(v.vacio[lado] / v.vacio.util * 100)} % del ancho útil, §1.12)`);
  }
  console.log(`vacío a los costados medido en ${Object.keys(TRAMOS).length} tramos del CSS (${tramosDeAncho().join(", ")})`);
  for (const [k, v] of Object.entries(MON)) {
    const [w, h] = MONITORES.find(m => k.endsWith(" " + m[0]));
    if (v.tablero && v.sobra > 0) console.log(`OJO: a ${k} hay que bajar ${v.sobra} px para ver la pantalla entera`);
    if (v.tablero && v.sobra657 > 0) console.log(`OJO: a ${k}×657 (la notebook con el navegador) hay que bajar ${v.sobra657} px: queda abajo ${v.abajo657}`);
    if (v.tablero && v.tablero < h - 130) console.log(`OJO: a ${k} el tablero mide ${v.tablero} con ${h} de alto (tablero chico, §1.12)`);
    /* el Mes no: es texto y tablas, y eso tiene un ancho de lectura (se
       juzga a ojo). Ni donde el tablero ya toma el alto: ahí el ancho lo
       pone el alto de la ventana, no una columna (Posiciones, v1.6.1) */
    const llena = v.tablero && v.tablero >= h - 130;
    if (w === 1920 && !/^mes/.test(k) && !llena && v.usa < w * .75) console.log(`OJO: a ${k} lo dibujado ocupa ${v.usa} de ${w} (columna centrada, §1.12)`);
    /* y el vacío a un costado en todo tamaño (revisor de UX, 1-dic): un
       contenido topado y corrido a la izquierda no es una columna centrada,
       y la medida de arriba no lo veía a 1366 */
    if (v.vacio && !/^mes/.test(k) && !llena)
      for (const lado of ["izq", "der"])
        if (v.vacio[lado] > v.vacio.util * .2) console.log(`OJO: a ${k} quedan ${v.vacio[lado]} px vacíos a la ${lado === "izq" ? "izquierda" : "derecha"} (${Math.round(v.vacio[lado] / v.vacio.util * 100)} % del ancho útil, §1.12)`);
    if (v.viejo && v.viejo.length) console.log(`OJO: a ${k} algo ubicado por JS se mueve con un resize (estaba viejo): ${v.viejo.join(" | ")}`);
    if (v.letra && v.letra.length) console.log(`OJO: a ${k} un botón adentro de un texto no lleva su letra (mayúsculas, espaciado o tamaño): ${v.letra.join(", ")}`);
    if (v.estirado && v.estirado.length) console.log(`OJO: a ${k} un número queda a más de 240 px de su rótulo o su jugada (estirado): ${v.estirado.join(", ")}`);
    if (v.casi && v.casi.length) console.log(`OJO: a ${k} la cabecera queda casi alineada con el tablero (1 a 12 px): ${v.casi.join(", ")}`);
    /* lo que tapa el panel de la Partida es un menú pasajero sobre lo de al
       lado del tablero: dato y no OJO (revisor de UX, v1.22); el tablero y
       todo lo demás siguen siendo OJO */
    const pisaPanel = (v.pisa || []).filter(x => x.endsWith(" panel")), pisaOjo = (v.pisa || []).filter(x => !x.endsWith(" panel"));
    if (pisaOjo.length) console.log(`OJO: a ${k} lo que cuelga pisa o pega a un vecino (menos de 8): ${pisaOjo.join(", ")}`);
    if (pisaPanel.length) console.log(`a ${k} lo que cuelga tapa parte del panel (se acepta, v1.22): ${pisaPanel.length} cajas`);
    if (v.alto && (Math.abs(v.alto[0]) > 2 || Math.abs(v.alto[1]) > 2))
      console.log(`OJO: a ${k} lo del costado no mide lo que el tablero (§1.12): arriba ${v.alto[0]}, abajo ${v.alto[1]} px contra las casillas`);
    if (v.hojas && v.hojas.length) console.log(`OJO: a ${k} ${v.hojas.join(", ")} sube desde abajo como hoja de celu (§1.12)`);
    if (v.ant >= 44) console.log(`OJO: a ${k} los botones de pasar jugadas miden ${v.ant} de alto: son de dedo (§1.12)`);
    if (v.dedo.length) console.log(`OJO: a ${k}, botones de dedo (44 o más de alto, §1.12): ${v.dedo.join(", ")}`);
    if (v.icono.length) console.log(`OJO: a ${k}, botones de solo ícono no universal (§1.12): ${v.icono.join(", ")}`);
    if (v.encab && v.encab.length) console.log(`OJO: a ${k} hay encabezados corridos de su columna: ${v.encab.join(", ")}`);
    if (v.relleno && v.relleno.length) console.log(`OJO: a ${k} hay columnas sin datos, todo relleno: ${v.relleno.join(", ")}`);
    if (v.partidas && v.partidas.length) console.log(`OJO: a ${k} una pieza partida (mismo borde de color, con hueco o radio en la unión): ${v.partidas.join(", ")}`);
    if (v.listo.length) console.log(`OJO: a ${k}, un "Listo" de hoja de celu adentro de lo que se abre (§1.12): ${v.listo.join(", ")}`);
    if (v.pierde && v.pierde.length) console.log(`OJO: a ${k} dejan de verse ${v.pierde.join(", ")} al cambiar de pestaña (la zona cambia de forma)`);
    if (v.fuera && v.fuera.length) console.log(`OJO: a ${k} lo elegido quedó fuera de vista en una lista con scroll: ${v.fuera.join(", ")}`);
    if (v.fueraVuelta && v.fueraVuelta.length) console.log(`OJO: a ${k}, al volver de otra pestaña, lo elegido quedó fuera de vista: ${v.fueraVuelta.join(", ")}`);
    if (v.cortado && v.cortado.length) console.log(`OJO: a ${k} ${v.cortado.join(", ")} no entra y no lo dice (sin fundido ni barra)`);
    if (v.columna !== null && v.columna < .5) console.log(`OJO: a ${k} lo del costado ocupa ${Math.round(v.columna * 100)} % del alto del tablero (columna vacía, §1.12)`);
  }
}
console.log("bordes en la compu:", JSON.stringify(BORDES),
            "(a un mismo ancho, las tres pantallas abren y cierran en el mismo x)");
/* y no queda en un número que hay que acordarse de leer: si a un mismo ancho
   las pantallas no coinciden (más de 2 px), lo dice con OJO, como el resto */
for (const [w] of COMPU) {
  /* el inicio no: desde la v1.3.3 se corre para dejarle lugar al riel, y
     el salto al ir a la Partida se acepta */
  /* la Partida tampoco desde la v1.7: usa el ancho de la ventana (§1.12) y
     el Mes y el inicio tienen ancho de lectura. Queda el recorrido para las
     pantallas que vengan con ancho de lectura */
  const b = ["mes"].map(n => BORDES[n + " " + w]).filter(Boolean);
  const dif = Math.max(...[0, 1].map(k => Math.max(...b.map(x => x[k])) - Math.min(...b.map(x => x[k]))));
  if (dif > 2) console.log(`OJO: a ${w} las pantallas no abren y cierran en el mismo borde (${dif} px)`);
}
/* el anillo de foco que dibujó un clic, en toda la corrida (ver `abrirApp`) */
{
  const an = await anillosConMouse(pg);
  console.log("anillo de foco con mouse:", JSON.stringify(an), "(tiene que ser [])");
  if (an.length) console.log(`OJO: con el mouse quedó dibujado el anillo de foco en ${an.join(", ")}`);
}
/* NINGÚN CAMINO ESPERADO PRENDE EL RENGLÓN DE ERROR (revisor de UX, v1.9.2;
   causas A y D: tocar una partida de 960, un límite conocido, se anotaba
   como ERR y destapaba el diagnóstico en modo simple, y nadie miraba esa
   marca). Todo lo que recorre este arnés es un camino esperado: si al final
   `html.hubo-error` está prendido, algo se anotó como falla. */
{
  const err = await pg.evaluate(() => document.documentElement.classList.contains("hubo-error") ?
    (window.LOG && window.LOG.texto ? window.LOG.texto().split("\n").filter(l => / ERR /.test(l)).slice(0, 3) : ["?"]) : []);
  console.log("errores en el recorrido:", JSON.stringify(err), "(tiene que ser [])");
  if (err.length) console.log("OJO: un camino esperado se anotó como error y prende el diagnóstico: " + err.join(" | "));
}
/* EL DATO PRINCIPAL DE UNA FILA NO LO CORTA UN SECUNDARIO (revisor de UX,
   v1.9.2; causa C: el falso trae rivales cortos y "Chess960, no se analiza"
   dejaba al rival en ~80 px). En toda lista de partidas a la vista (inicio y
   Mes), a 386, con un rival de 25 letras —el máximo de chess.com— y cada
   texto que puede ir en el lugar de la precisión, al rival le tienen que
   quedar 110 px o más (unas 12 letras). */
{
  await pg.setViewportSize({ width: 386, height: 760 });
  await pg.evaluate(() => { location.hash = ""; document.getElementById("navAnalisis").click(); });
  await pg.waitForTimeout(500);
  const rival = await pg.evaluate(() => {
    const out = {};
    for (const f of [...document.querySelectorAll(".lista div[data-i]")].filter(f => f.getClientRects().length).slice(0, 1)) {
      const r = f.querySelector(".rival"), p = f.querySelector(".prec"), r0 = r.textContent, p0 = p ? p.textContent : null;
      r.textContent = "abcdefghijklmnopqrstuvwxy";
      for (const t of ["prec.\u00a0100", "sin analizar", "analizada", "asistida", "Chess960", "King of the Hill", "abcdefghijkl"]) {
        if (p) p.textContent = t;
        out[t] = Math.round(r.getBoundingClientRect().width);
      }
      r.textContent = r0; if (p) p.textContent = p0;
    }
    return out; });
  await pg.setViewportSize({ width: 412, height: 760 });
  console.log("rival en la fila a 386:", JSON.stringify(rival), "(≥ 110 con cada texto)");
  const corto = Object.entries(rival).filter(([, w]) => w < 110).map(([t, w]) => `«${t}» ${w}`);
  if (corto.length) console.log("OJO: el rival de la fila queda cortado por lo de al lado: " + corto.join(", "));
}
/* TODA HOJA DEL CELU, CONTRA EL TABLERO DE SU PANTALLA (tanda 3 del repaso,
   contra la causa: hasta el 29-nov se medían hojaPos y hojaNueva por nombre,
   en Posiciones). En cada pantalla con tablero, cada botón a la vista que
   abre un diálogo (`aria-controls`) se abre a los altos de verdad del celu
   de Juan (745 con la barra de Chrome, 760, y 386 de ancho) y se mide el aire
   entre el diálogo y el tablero: menos de 8, OJO. Va después del anillo de
   foco para no sumarle los clics. */
{
  const aire = {}, conVelo = [], cabFuera = [], reemplazan = [];
  const pantallasCelu = [["posicion", () => pg.evaluate(() => { location.hash = "fen=" +
      encodeURIComponent("r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4") + "&color=w"; })],
    ["partida", async () => { await pg.evaluate(() => { location.hash = ""; document.getElementById("navAnalisis").click(); });
      await pg.waitForTimeout(400); await pg.evaluate(() => document.querySelector("#partidas div[data-i]").click()); }]];
  for (const [nom, ir] of pantallasCelu) {
    await pg.setViewportSize({ width: 412, height: 760 }); await ir(); await pg.waitForTimeout(800);
    const abren = await pg.evaluate(() => [...document.querySelectorAll("button[aria-controls][id]")]
      .filter(b => b.getClientRects().length && document.getElementById(b.getAttribute("aria-controls"))?.getAttribute("role") === "dialog")
      .map(b => b.id));
    for (const b of abren) for (const [w, h] of [[412, 745], [386, 745], [412, 760]]) {
      await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(150);
      await pg.evaluate(id => document.getElementById(id).click(), b); await pg.waitForTimeout(250);
      const m = await pg.evaluate(id => {
        const d = document.getElementById(document.getElementById(id).getAttribute("aria-controls"));
        const t = [...document.querySelectorAll("svg")].find(v => v.querySelector("[data-sq]") && v.getClientRects().length);
        if (!t || d.classList.contains("oculto")) return null;
        const tr = t.getBoundingClientRect(), aire = Math.round(d.getBoundingClientRect().top - tr.bottom);
        /* EL VELO (v1.27, revisor de UX; DISENO "una hoja que cambia el
           tablero no lo tapa"): lo que queda encima del centro del tablero,
           si no es el tablero, no puede tener fondo con alfa cuando la hoja
           arranca debajo, salvo una hoja que reemplaza la partida
           (`data-velo`) */
        const arriba = document.elementFromPoint(tr.left + tr.width / 2, tr.top + tr.height / 2);
        const fondo = arriba && !t.contains(arriba) ? getComputedStyle(arriba).backgroundColor : "transparent";
        const velo = aire >= 0 && !d.hasAttribute("data-velo") && !/transparent|rgba\([^)]*,\s*0\)/.test(fondo);
        /* LA CABECERA, CON LA HOJA BAJADA (v1.27, revisor de UX; causa A):
           bajada adentro hasta el fondo, el título y lo que la cierra tienen
           que seguir dentro de la caja */
        d.scrollTop = 1e6;
        const dr = d.getBoundingClientRect();
        const fuera = [...d.querySelectorAll("h2, .ajCab button")].filter(e => e.getClientRects().length &&
          e.getBoundingClientRect().top < dr.top - 1).map(e => e.id || e.tagName.toLowerCase());
        d.scrollTop = 0;
        return { aire, velo, fuera, reemplaza: d.hasAttribute("data-velo") };
      }, b);
      aire[`${nom} ${b} ${w}x${h}`] = m && m.aire;
      /* LA QUE REEMPLAZA LA PARTIDA PUEDE TAPARLO (v1.36, Mis posiciones):
         la regla de DISENO es "una hoja que CAMBIA el tablero no lo tapa";
         Nueva partida (`data-velo`) no lo cambia, lo reemplaza, y con la
         lista sube. Se informa igual, entre paréntesis, y no se cuenta */
      if (m && m.reemplaza) reemplazan.push(`${nom} ${b} ${w}x${h}`);
      if (m && m.velo) conVelo.push(`${nom} ${b} ${w}x${h}`);
      if (m && m.fuera.length) cabFuera.push(`${nom} ${b} ${w}x${h}: ${m.fuera.join(", ")}`);
      await pg.keyboard.press("Escape"); await pg.waitForTimeout(150);
    }
  }
  await pg.setViewportSize({ width: 412, height: 760 });
  console.log("hojas sobre el tablero:", JSON.stringify(aire), "(aire ≥ 8 en todas)");
  const tapan = Object.entries(aire).filter(([k, a]) => a !== null && a < 8 && !reemplazan.includes(k)).map(([k, a]) => `${k} (${a})`);
  if (tapan.length) console.log("OJO: una hoja tapa o pega al tablero: " + tapan.join(", "));
  console.log("hojas, velo y cabecera:", JSON.stringify({ conVelo, cabFuera }), "(las dos [])");
  if (conVelo.length) console.log("OJO: una hoja que arranca debajo del tablero lo apaga con el velo: " + conVelo.join(", "));
  if (cabFuera.length) console.log("OJO: con la hoja bajada hasta el fondo, el título o Listo se van: " + cabFuera.join("; "));
}
{
  const faltan = (await pg.evaluate(() => [...document.querySelectorAll("[role=dialog]")].map(d => d.id)))
    .filter(id => id && !DIALOGOS_VISTOS.has(id));
  console.log("diálogos fotografiados en la compu:", [...DIALOGOS_VISTOS].join(", ") || "ninguno", "(faltan: [])");
  for (const id of faltan) console.log(`OJO: el diálogo #${id} no sale abierto en ninguna captura de monitor (abrirlo con cadaMonitor)`);
}
/* EL MOVIMIENTO (v1.33, tanda de Animaciones). Las fotos lo tienen apagado
   (`__sinMovimiento`, `abrirApp`); acá se prende y se mide en el recorrido
   y no en un cuadro (DISENO.md, el fundido de la v0.110): pasar de jugada
   mueve UNA pieza que llega, para atrás también; la tira va pasando por el
   medio y no salta; ir al final no mueve nada; con el movimiento reducido
   del teléfono, nada. Va al final para no cambiar ninguna captura. */
{
  await pg.setViewportSize({ width: 412, height: 760 });
  await pg.evaluate(() => { window.__sinMovimiento = false; });
  const piezas = () => pg.evaluate(() => document.getAnimations()
    .filter(a => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest("#tablero") &&
                 a.effect.target.tagName === "use").map(a => a.effect.target.dataset.pz));
  const sc = () => pg.evaluate(() => Math.round(document.getElementById("tiraSc").scrollLeft));
  await pg.keyboard.press("Home"); await pg.waitForTimeout(300);
  for (let k = 0; k < 8; k++) { await pg.keyboard.press("ArrowRight"); await pg.waitForTimeout(250); }
  const s0 = await sc();
  await pg.keyboard.press("ArrowRight");
  const adelante = await piezas();
  await pg.waitForTimeout(70);
  const s1 = await sc();
  await pg.waitForTimeout(300);
  const s2 = await sc(), llego = await piezas();
  await pg.keyboard.press("ArrowLeft");
  const atras = await piezas();
  await pg.waitForTimeout(300);
  await pg.keyboard.press("End");
  const lejos = await piezas();
  await pg.waitForTimeout(300);
  /* NINGUNA PIEZA SE PIERDE A MITAD DE CAMINO (revisor de UX, v1.33; causas
     C y A: la comida desaparecía al arrancar la jugada desde la v1.23, y se
     probaba solo una jugada que no come). Cada clase de jugada que se
     desliza, pausada a los 45 ms: toda casilla ocupada en la posición de
     ANTES de la jugada, menos de donde salen la pieza y la torre, tiene que
     mostrar una pieza visible, se vaya para adelante o para atrás. Atrapa la
     que parpadea, la tapada por el reorden y la comida que se adelanta, en
     los dos tableros y en los movimientos que vengan. */
  const exigidas = (fen, uci) => {
    const c = new Chess(fen), m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || "q" });
    const fuera = new Set([m.from, ...(m.flags.includes("k") ? ["h" + m.from[1]] : []),
                           ...(m.flags.includes("q") ? ["a" + m.from[1]] : [])]);
    const sqs = [];
    new Chess(fen).board().forEach((fila, r) => fila.forEach((x, f) => {
      const sq = "abcdefgh"[f] + (8 - r);
      if (x && !fuera.has(sq)) sqs.push(sq);
    }));
    return { san: m.san, sqs };
  };
  const aMitad = (cont, sqs) => pg.evaluate(([cont, sqs]) => {
    const tab = document.querySelector(cont);
    const an = document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest(cont));
    an.forEach(a => { a.pause(); a.currentTime = 45; });
    const vis = [...tab.querySelectorAll("svg use")].filter(u => +getComputedStyle(u).opacity > 0).map(u => u.getBoundingClientRect());
    const faltan = sqs.filter(sq => {
      const r = tab.querySelector(`[data-sq="${sq}"]`).getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
      return !vis.some(b => b.x <= x && x <= b.right && b.y <= y && y <= b.bottom);
    });
    an.forEach(a => a.finish());
    return { faltan, anims: an.length };
  }, [cont, sqs]);
  const { ucis, fens } = FALSA;
  const clases = [];
  for (const [nom, prueba] of [["normal", m => !m.captured && m.flags === "b" || m.flags === "n"], ["comiendo", m => m.captured && !m.flags.includes("e")],
                               ["enroque", m => /[kq]/.test(m.flags)], ["al paso", m => m.flags.includes("e")]]) {
    const i = ucis.findIndex((u, k) => { const m = new Chess(fens[k]).move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" }); return m && prueba(m); });
    if (i >= 0) clases.push([nom, i]);
  }
  const perdidas = [], vistas = [];
  for (const [nom, i] of clases) {
    const { san, sqs } = exigidas(fens[i], ucis[i]);
    for (const hacia of ["adelante", "atrás"]) {
      await pg.evaluate(() => { window.__sinMovimiento = true; });
      await pg.keyboard.press("Home");
      for (let k = 0; k < i + (hacia === "atrás" ? 1 : 0); k++) await pg.keyboard.press("ArrowRight");
      await pg.waitForTimeout(80);
      await pg.evaluate(() => { window.__sinMovimiento = false; });
      await pg.keyboard.press(hacia === "atrás" ? "ArrowLeft" : "ArrowRight");
      const r = await aMitad("#tablero", sqs);
      vistas.push(`${san} ${hacia}${r.anims ? "" : " (quieta)"}`);
      if (!r.anims) perdidas.push(`${san} ${hacia} no se movió`);
      for (const sq of r.faltan) perdidas.push(`a mitad de ${san} ${hacia} falta la pieza de ${sq}`);
      await pg.waitForTimeout(250);
    }
  }
  console.log("a mitad de camino:", JSON.stringify({ vistas, perdidas }), "(perdidas [])");
  for (const x of perdidas) console.log("OJO: el movimiento: " + x);
  await pg.emulateMedia({ reducedMotion: "reduce" });
  await pg.keyboard.press("Home"); await pg.waitForTimeout(100);
  await pg.keyboard.press("ArrowRight");
  const reducido = await piezas();
  await pg.emulateMedia({ reducedMotion: null });
  /* la captura al paso, que la partida de prueba no tiene: en Posiciones,
     jugada por Juan tocando (el otro tablero, la otra puerta) */
  {
    const fen = "rnbqkbnr/ppp1pppp/8/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 2";
    await pg.evaluate(f => { location.hash = "fen=" + encodeURIComponent(f) + "&color=w"; }, fen);
    await pg.waitForSelector("#zonaPosicion:not(.oculto)", { timeout: 10000 });
    await pg.waitForTimeout(300);
    const { san, sqs } = exigidas(fen, "e5d6");
    await pg.click('#posTablero [data-sq="e5"]');
    await pg.click('#posTablero [data-sq="d6"]');
    const r = await aMitad("#posTablero", sqs);
    const mal = (r.anims ? [] : [`${san} en Posiciones no se movió`]).concat(r.faltan.map(sq => `a mitad de ${san} en Posiciones falta la pieza de ${sq}`));
    console.log("a mitad de camino, al paso:", JSON.stringify({ anims: r.anims, mal }), "(mal [])");
    for (const x of mal) console.log("OJO: el movimiento: " + x);
  }
  await pg.evaluate(() => { window.__sinMovimiento = true; });
  const m = { adelante, llego, atras, lejos, reducido, tira: [s0, s1, s2] };
  console.log("el movimiento:", JSON.stringify(m), "(una pieza adelante y atrás, ninguna al llegar, lejos ni reducido; la tira pasando por el medio)");
  const mal = [];
  if (adelante.length !== 1) mal.push("pasar de jugada no mueve una pieza");
  if (atras.length !== 1) mal.push("volver una jugada no mueve una pieza");
  if (llego.length) mal.push("la pieza sigue en camino a los 370 ms");
  if (lejos.length) mal.push("ir al final mueve piezas");
  if (reducido.length) mal.push("con el movimiento reducido la pieza se mueve");
  if (s2 === s0) mal.push("la tira no se corrió (elegir una jugada más adentro)");
  else if (!(Math.min(s0, s2) < s1 && s1 < Math.max(s0, s2))) mal.push("la tira saltó en vez de correrse");
  for (const x of mal) console.log("OJO: el movimiento: " + x);
}
/* EL TABLERO DE LA HOJA (`tablero.html`, 7-dic): donde Juan ve solo cómo va
   la hoja de ruta, tipo Jira. Lee HOJA-DE-RUTA.md en vivo, así que lo que lo
   rompe es un cambio en la hoja, no en la app: se mira en cada corrida.
   Capturas `tablero`, `tablero-detalle` (celu, una tarjeta abierta),
   `tablero-arreglos` (celu, deslizado a la segunda columna) y
   `ancho-1366-tablero`. OJO si no termina de leer, si la página scrollea de
   costado (el tablero scrollea adentro, la página no), si una columna queda
   vacía sin filtro, si deslizar no mueve la pestaña, si recorta texto que
   no está hecho para cortarse o si algo que se toca en el celu no llega a 40;
   y (revisor de UX) si la hoja del detalle es más alta que su texto o si en
   la compu queda algo que el mouse no alcanza. */
{
  const mal = [];
  /* LO QUE SE TOCA EN EL CELU, TODO (10-dic, revisor de UX; causa C: la
     lista era por clases —chips, pestañas, .boton, tarjetas— y la × y los
     enlaces nuevos se le escapaban). Todo botón, enlace o campo a la vista,
     menos los enlaces dentro de un texto corrido (un párrafo o un paso) */
  const bajos40 = () => pg.evaluate(() => [...document.querySelectorAll("button, a, input, select, [role=button]")]
    .filter(e => e.getClientRects().length && !(e.tagName === "A" && e.closest("p, li")))
    .filter(e => e.getBoundingClientRect().height < 39.5).map(e => (e.textContent.trim() || e.getAttribute("aria-label") || e.tagName).slice(0, 20)));
  /* LA × A LA ALTURA DEL TÍTULO (10-dic, revisor de UX; causa G: al
     llevarla a 40 de toque quedó más baja que un título de un renglón, y la
     medida de toque mira el alto, no dónde cae). El centro del botón de
     cerrar de la hoja abierta, contra el centro del primer renglón de su
     título (con un Range): más de 4 px es corrido. Devuelve los px o 0 */
  const cruzCorrida = () => pg.evaluate(() => {
    const d = document.querySelector("dialog[open]"), x = d?.querySelector(".cerrar"), h = d?.querySelector("h2");
    if (!x || !h) return 0;
    const r = document.createRange(); r.selectNodeContents(h);
    const l = r.getClientRects()[0], c = x.getBoundingClientRect();
    const dif = Math.abs((c.top + c.bottom) / 2 - (l.top + l.bottom) / 2);
    return dif > 4 ? Math.round(dif) : 0;
  });
  const fotoE = async n => { await pg.mouse.move(2, 2); await pg.waitForTimeout(150);
    await pg.screenshot({ path: path.join(SALIDA, n + ".png") }); };
  for (const [w, h] of [[386, 760], [412, 760], [1366, 768]]) {
    await pg.setViewportSize({ width: w, height: h });
    await pg.goto(new URL("tablero.html", pg.url()).href);
    await pg.waitForSelector("html[data-listo]", { timeout: 10000 }).catch(() => {});
    const m = await pg.evaluate(celu => ({
      listo: document.documentElement.dataset.listo,
      costado: document.documentElement.scrollWidth - innerWidth,
      vacias: [...document.querySelectorAll(".col")].filter(c => !c.querySelector(".tarjeta")).map(c => c.id),
    }), w < 760);
    /* cortados a propósito: el subtítulo, las etiquetas y el título de tres renglones */
    const rec = await recortados(pg, ".nombre, .etq, .tarjeta .tit");
    if (m.listo !== "1") mal.push(`${w}: no terminó de leer la hoja (${m.listo || "colgada"})`);
    if (m.costado > 0) mal.push(`${w}: la página scrollea ${m.costado} px de costado`);
    if (m.vacias.length) mal.push(`${w}: columnas vacías ${m.vacias.join(", ")}`);
    if (rec.length) mal.push(`${w}: recorta ${rec.join(", ")}`);
    const apl = await aplastados(pg); if (apl.length) mal.push(`${w}: texto aplastado en ${apl.slice(0, 4).join(", ")}`);
    if (w >= 761) { const tr = await trabados(pg); if (tr.length) mal.push(`${w}: el mouse no alcanza ${tr.join(", ")}`); }
    if (w < 760) { const b = await bajos40(); if (b.length) mal.push(`${w}: menos de 40 de toque en ${b.join(", ")}`); }
    if (w === 412) {
      await fotoE("tablero");
      await pg.locator(".tarjeta").first().click();
      await pg.waitForTimeout(200);
      await fotoE("tablero-detalle");
      const hm = await hojaDeMas(pg); if (hm.length) mal.push(`412: la hoja del detalle es más alta que su texto (${hm.join(", ")})`);
      await pg.keyboard.press("Escape");
      await pg.evaluate(() => { const tb = document.getElementById("tablero"); tb.scrollTo({ left: tb.children[1].offsetLeft - 12 }); });
      await pg.waitForTimeout(400);
      const pest = await pg.evaluate(() => document.querySelector('.pestanas [aria-selected="true"]')?.dataset.col);
      if (pest !== "arreglos") mal.push(`412: deslizar a Arreglos deja la pestaña en ${pest}`);
      const apl2 = await aplastados(pg); if (apl2.length) mal.push(`412, en Arreglos: texto aplastado en ${apl2.slice(0, 4).join(", ")}`);
      await fotoE("tablero-arreglos");
    }
    if (w === 1366) await fotoE("ancho-1366-tablero");
  }
  /* LA PRIORIDAD DESDE EL TABLERO (10-dic): con la clave cargada y GitHub
     de mentira (lee y escribe una copia de la hoja en memoria), la ficha
     muestra su puesto y los botones; Subir lo sube uno en su columna con
     un commit, Deshacer deja la hoja idéntica, y la ficha de una etapa de
     Más adelante la mueve. Sin clave, ni un botón: el tablero es público.
     Capturas `tablero-prioridad`, `tablero-mover` (Mover a… abierto) y
     `tablero-etapa` (celu) */
  {
    const fs2 = await import("node:fs");
    const original = fs2.readFileSync(new URL("../HOJA-DE-RUTA.md", import.meta.url), "utf8");
    let hojaGH = original, ver = 1; const commits = [];
    await pg.route("https://api.github.com/**", rt => {
      const q = rt.request();
      if (/contents/.test(q.url()) && q.method() === "GET") return rt.fulfill({ json: { sha: "s" + ver, content: Buffer.from(hojaGH).toString("base64") } });
      if (/contents/.test(q.url()) && q.method() === "PUT") {
        const j = q.postDataJSON(); if (j.sha !== "s" + ver) return rt.fulfill({ status: 409, json: {} });
        hojaGH = Buffer.from(j.content, "base64").toString("utf8"); ver++; commits.push(j.message);
        return rt.fulfill({ json: { content: { sha: "s" + ver } } });
      }
      return rt.fulfill({ json: { permissions: { push: true } } });
    });
    await pg.setViewportSize({ width: 412, height: 760 });
    await pg.evaluate(() => localStorage.setItem("tableroClave", "falsa"));
    await pg.goto(new URL("tablero.html", pg.url()).href);
    await pg.waitForSelector("html[data-listo]", { timeout: 10000 }).catch(() => {});
    const titulos = () => pg.evaluate(() => [...document.querySelectorAll("#col-arreglos .tarjeta .tit")].map(e => e.textContent));
    const antes = await titulos();
    await pg.click('[data-col="arreglos"]'); await pg.waitForTimeout(400);
    await pg.locator("#col-arreglos .tarjeta").nth(2).click(); await pg.waitForTimeout(200);
    const puesto = await pg.evaluate(() => document.querySelector(".prio .donde")?.textContent || "");
    if (!/3\.º de \d+ en Arreglos/.test(puesto)) mal.push(`prioridad: la ficha no dice su puesto ("${puesto.slice(0, 50)}")`);
    await fotoE("tablero-prioridad");
    { const c = await cruzCorrida(); if (c) mal.push(`prioridad: la × está ${c} px corrida del primer renglón del título`); }
    { const b = await bajos40(); if (b.length) mal.push(`prioridad: menos de 40 de toque en ${b.join(", ")}`); }
    await pg.click("[data-plegar]"); await pg.waitForTimeout(150);
    await fotoE("tablero-mover");
    { const t = await abiertoTapado(pg); if (t.length) mal.push(`prioridad: con Mover a… abierto, ${t.join(", ")}`); }
    await pg.click("[data-plegar]"); await pg.waitForTimeout(100);
    const hm = await hojaDeMas(pg); if (hm.length) mal.push(`prioridad: la hoja del detalle es más alta que su texto (${hm.join(", ")})`);
    await pg.click('[data-accion="subir"]');
    await pg.waitForSelector(".prio .donde.ok, .prio .donde.mal", { timeout: 5000 }).catch(() => {});
    const despues = await titulos();
    if (despues[1] !== antes[2] || despues[2] !== antes[1]) mal.push("prioridad: Subir no lo subió un lugar en Arreglos");
    if (commits.length !== 1 || !/sube un lugar de Arreglos/.test(commits[0] || "")) mal.push(`prioridad: el commit de Subir no es el esperado (${commits.join(" | ")})`);
    await pg.click("[data-deshacer]");
    await pg.waitForSelector('.prio .donde.ok:not(:has([data-deshacer])), .prio .donde.mal', { timeout: 5000 }).catch(() => {});
    if (hojaGH !== original) mal.push("prioridad: Deshacer no dejó la hoja idéntica");
    /* dos Subir seguidos dicen dos cosas: la línea dice dónde quedó (revisor
       de UX, 10-dic; causa C: se apretaba una sola vez) */
    const linea = () => pg.evaluate(() => document.querySelector(".prio [role=status]")?.textContent || "");
    await pg.click('[data-accion="subir"]'); await pg.waitForSelector(".prio .donde.ok, .prio .donde.mal", { timeout: 5000 }).catch(() => {});
    const l1 = await linea();
    await pg.click('[data-accion="subir"]'); await pg.waitForFunction(a => (document.querySelector(".prio [role=status]")?.textContent || "") !== a && !/Guardando/.test(document.querySelector(".prio [role=status]")?.textContent || ""), l1, { timeout: 5000 }).catch(() => {});
    const l2 = await linea();
    if (!l1 || l1 === l2) mal.push(`prioridad: dos Subir seguidos dicen lo mismo ("${l1.slice(0, 40)}")`);
    if (await pg.locator(".prio [role=status] [data-deshacer]").count()) { const b = await bajos40(); if (b.length) mal.push(`prioridad, guardado: menos de 40 de toque en ${b.join(", ")}`); }
    await pg.keyboard.press("Escape");
    await pg.click('[data-col="despues"]'); await pg.waitForTimeout(400);
    await pg.locator(".grupo.etapa").nth(1).click(); await pg.waitForTimeout(200);
    await fotoE("tablero-etapa");
    const etapaAntes = await pg.evaluate(() => document.querySelectorAll(".grupo.etapa")[1].dataset.etapa);
    await pg.click('[data-accion="subir"]');
    await pg.waitForSelector(".prio .donde.ok, .prio .donde.mal", { timeout: 5000 }).catch(() => {});
    const etapaPrimera = await pg.evaluate(() => document.querySelector(".grupo.etapa")?.dataset.etapa);
    if (etapaPrimera !== etapaAntes) mal.push("prioridad: Subir en la ficha de una etapa no la subió");
    await pg.keyboard.press("Escape");
    await pg.evaluate(() => localStorage.removeItem("tableroClave"));
    await pg.goto(new URL("tablero.html", pg.url()).href);
    await pg.waitForSelector("html[data-listo]", { timeout: 10000 }).catch(() => {});
    await pg.locator(".tarjeta").first().click(); await pg.waitForTimeout(200);
    if (await pg.locator("[data-accion]").count()) mal.push("prioridad: sin la clave la ficha muestra botones para mover");
    /* el camino entero: ficha → Conectá → pegar la clave → de vuelta en la
       misma ficha, ya con los botones (revisor de UX, 10-dic; causas A y F) */
    const fichaAntes = await pg.evaluate(() => document.getElementById("detTit")?.textContent);
    await pg.click("[data-conectar]"); await pg.waitForTimeout(150);
    { const b = await bajos40(); if (b.length) mal.push(`conectar: menos de 40 de toque en ${b.join(", ")}`); }
    { const c = await cruzCorrida(); if (c) mal.push(`conectar: la × está ${c} px corrida del primer renglón del título`); }
    await pg.fill("#clave", "falsa"); await pg.click("#formClave button");
    await pg.waitForSelector(".prio [data-accion]", { timeout: 5000 }).catch(() => {});
    const fichaDespues = await pg.evaluate(() => document.getElementById("detTit")?.textContent);
    if (fichaDespues !== fichaAntes || !(await pg.locator(".prio [data-accion]").count()))
      mal.push(`conectar desde una ficha no vuelve a ella con los botones (queda en "${fichaDespues}")`);
    await pg.keyboard.press("Escape");
    await pg.evaluate(() => localStorage.removeItem("tableroClave"));
    await pg.unroute("https://api.github.com/**");
  }
  console.log("el tablero:", mal.length ? mal.length + " problemas" : "bien", "(tablero.html a 386, 412 y 1366: lee, no scrollea la página de costado, columnas con tarjetas, la pestaña sigue al dedo, no recorta ni aplasta, toque de 40, la hoja a su alto, nada trabado en la compu; la prioridad: el puesto, Subir, Deshacer, la etapa y nada sin clave)");
  for (const x of mal) console.log("OJO: tablero.html: " + x);
}
await cerrar();
/* la partida a medias contra la terminada (v1.17, `amedias.mjs`): con
   reloj, y desde un FEN con negras */
/* la pasada aparte (3-dic, `largos.mjs`): con nombres de 25 letras, y el
   tocar en serie de cada grupo de hermanos */
{
  const t0 = Date.now();
  const { resumen, ojos } = await revisarLargos({ salvo: NO_SE_CORTA });
  console.log("nombres largos y en serie:", JSON.stringify(resumen), `(${Math.round((Date.now() - t0) / 1000)} s; cortado y seSale {}, sin OJO al tocar en serie; explicacion.crecen 0, y en la v1.30 se recortaban como mucho 11 de 756 en media, a 360)`);
  for (const o of ojos) console.log("OJO: " + o);
}
{
  const { resumen, ojos } = await revisarAMedias();
  console.log("a medias:", JSON.stringify(resumen), "(difiere 0, contraste maxNoTocable ≤ minTocable, apagados [])");
  for (const o of ojos) console.log("OJO: " + o);
}
{
  const { resumen, ojos } = await revisarCompartido();
  console.log("lo compartido:", JSON.stringify(resumen), "(la propia y sin usuario abren la partida; lo demás dice qué pasó)");
  for (const o of ojos) console.log("OJO: " + o);
}
{
  const { resumen, ojos } = await revisarRecargar();
  console.log("recargar:", JSON.stringify(resumen), "(posiciones, armar true, aprender b e4, posicion e4; a secas, inicio)");
  for (const o of ojos) console.log("OJO: " + o);
}
{
  const { resumen, ojos } = await revisarRecargarPartida();
  console.log("recargar la Partida y el Mes:", JSON.stringify(resumen), "(partida jugada lado; volver inicio; mes)");
  for (const o of ojos) console.log("OJO: " + o);
}
{
  const { resumen, ojos } = await revisarUltima();
  console.log("la última, sola:", JSON.stringify(resumen), "(arranca en su fila sin renglón ni Parar, termina en el inicio con su precisión, tocada abre con el texto de siempre, retoma, parada queda quieta)");
  for (const o of ojos) console.log("OJO: " + o);
}
/* arrastrar en Posiciones y en Armar, con mouse y con dedo (v1.70,
   `arrastre.mjs`) */
{
  const { resumen, ojos } = await revisarArrastre();
  const mal = k => Object.entries(resumen[k] || {}).filter(([, v]) => v === false).map(([n]) => n);
  console.log("arrastrar en Posiciones y Armar:", JSON.stringify({ mouse: mal("mouse"), dedo: mal("dedo") }), "(lo que falló: [] y [])");
  for (const o of ojos) console.log("OJO: " + o);
}
/* el Mes vacío (1-ene, `vacio.mjs`): toda pantalla con datos, también con
   cero. Hoy grita "abierto vacío" a propósito: las secciones del Mes vacío
   se abren a nada, y su lavado está en Relleno ("El Mes vacío"); cuando se haga, tiene que dar {} */
{
  const { resumen, ojos } = await revisarVacio();
  console.log("el Mes vacío:", JSON.stringify(resumen), "(la frase dice por qué; medidas {})");
  for (const o of ojos) console.log("OJO: " + o);
}
/* la partida perdida (2-ene, `perdida.mjs`): lo que solo aparece al perder
   —el banderín de "se te fue", su renglón y su título—, a celu, 1280 y 1366,
   con todas las medidas de cada captura. Tiene que dar {} salvo "aviso
   encima" a 1366, que sale igual en las otras capturas de la Partida */
{
  const { resumen, ojos } = await revisarPerdida();
  console.log("la partida perdida:", JSON.stringify(resumen), "(renglón «Se te fue en 16... f6», banderín, fue con «acá se te fue»; medidas {})");
  for (const o of ojos) console.log("OJO: " + o);
}
informarMedidas(MEDIDAS);
/* Dos estados, dos capturas (v1.58): el porqué y lo legal, en `capturasRepetidas` de tira.mjs. */
{
  /* las que dan lo mismo a propósito, cada una con su porqué: la vista ya
     estaba arriba al llegar ("arriba" mide que el scroll la deja ahí); la
     tarjeta y el tablero con la curva son el mismo scroll, uno para la
     tarjeta y otro para la pantalla entera; "ancho" y "ancho-planilla",
     la planilla es la única forma de la lista desde la v0.160; y el dial de
     largo en esta jugada: corta y media dicen lo mismo (lo cuenta el
     renglón "largo …" con las frases), y "tarjeta" es la de media */
  const r = capturasRepetidas(SALIDA, { iguales: ["revision-1.png=revision-arriba.png",
    "revision-tablero-y-curva.png=revision-tarjeta.png", "ancho-planilla.png=ancho.png",
    "largo-corta.png=largo-media.png", "tarjeta-corta.png=tarjeta-media.png", "tarjeta-media.png=tarjeta.png",
    "tarjeta-corta.png=tarjeta.png"] });
  /* UN ESTADO QUE NO LLEGA ES UN ERROR (prevención de la v1.64, 29-dic;
     causa A: `ancho-1920-posicion-posNota` salía igual al byte que
     `ancho-1920-posicion` desde antes y nadie lo frenó, porque esta OJO
     quedaba al final de la salida, una más entre muchas). Ahora `mirar`
     termina con código de error y lo dice en el último renglón.
     LO LEGAL, al lado: los pares de `iguales` (iguales a propósito, cada
     uno con su porqué arriba) y las maquetas (`mq-`), que pueden dibujar
     dos variantes iguales en una tira de prueba y no son estados de la
     app: no cuentan. */
  const deLaApp = r.filter(o => !/(^| )mq-/.test(o.split(": ").slice(1).join(": ")));
  console.log("capturas repetidas:", r.length || "ninguna", "(dos nombres con el mismo contenido = el estado no llegó)");
  for (const o of r) console.log(o);
  if (deLaApp.length) {
    process.exitCode = 1;
    process.once("exit", () => console.log(`OJO: ${deLaApp.length} estado(s) de la app no llegaron (capturas idénticas, arriba): mirar sale con error`));
  }
}
{
  const sinNum = t => t.replace(/-?\d+([.,]\d+)?/g, "#");
  const f = path.join(SALIDA, `ojos-${process.argv[2] || "de-prueba"}.txt`);
  const antes = fs.existsSync(f) ? new Set(fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map(sinNum)) : null;
  fs.writeFileSync(f, OJOS.join("\n") + "\n");
  const nuevos = antes ? OJOS.filter(o => !antes.has(sinNum(o))) : [];
  console.log(antes ? `OJO nuevos desde la corrida anterior: ${nuevos.length ? "\n  " + nuevos.join("\n  ") : "ninguno"}`
                    : "OJO nuevos desde la corrida anterior: no hay corrida anterior guardada");
}
{
  const cambiados = fs.readdirSync("src").filter(n => fs.statSync(path.join("src", n)).mtimeMs > T_ARRANQUE);
  const enSrc = (fs.readFileSync("src/registro.js", "utf8").match(/window\.VERSION = "([^"]+)"/) || [])[1];
  fs.writeFileSync(path.join(SALIDA, "version.txt"), VERSION_MIRADA + "\n");
  console.log("versión fotografiada:", VERSION_MIRADA, "(capturas/version.txt; tiene que ser la de src/registro.js y src/ quieto durante la corrida)");
  if (cambiados.length) console.log("OJO: src/ cambió durante la corrida (" + cambiados.join(", ") + "): estas capturas pueden ser viejas, volver a correr");
  if (enSrc && enSrc !== VERSION_MIRADA) console.log("OJO: src/registro.js dice " + enSrc + " y se fotografió " + VERSION_MIRADA + ": capturas viejas para el revisor");
}
console.log("listo: capturas/");
