/* EL MONO (v0.178.3): usa la app al azar, en condiciones feas, y vigila
   reglas que tienen que cumplirse SIEMPRE.

   Por qué existe: el arnés de capturas recorre un solo camino feliz —todo
   contesta parejo, se toca, se espera a que termine, foto— y los errores de
   la v0.175 (la lista que saltaba al cargar) y de la v0.178.2 (Parar dejaba
   la barra andando) vivían ENTRE foto y foto: cuando algo tarda, o cuando se
   toca mientras otra cosa corre. Ninguna prueba puntual los hubiera visto
   antes; una regla general, sí, y después ataja toda la familia.

   Cómo se lee una falla: imprime la regla, la semilla y los últimos pasos.
   `npm run mono -- --semilla 1234` repite ese recorrido. Los tiempos del
   motor y de la red salen de la semilla, pero el reloj de verdad mete ruido:
   la repetición es casi siempre igual, no byte a byte.

   Uso:
     npm run mono                      12 recorridos, semillas al azar
     npm run mono -- --n 200           una tanda larga
     npm run mono -- --semilla 1234    repetir uno
     npm run mono -- --html viejo.html probar otra versión del archivo
                                       (así se validó contra los dos errores)
     npm run mono -- --regla "pantalla que salta"   mirar una sola regla
     PARAR_Y_SEGUIR=1 npm run mono     todos con la escena de Parar y pedir de
                                       nuevo enseguida (regla 13)

   Sale con código 1 si alguna regla se rompió. Imprime una línea por falla y
   una de resumen: es barato de leer.

   AGREGAR UNA REGLA: cuando aparezca un error que el mono no vio, la pregunta
   no es "qué prueba lo hubiera atajado" sino "qué regla rompió". Se suma a
   REGLAS (lo que se mira cada 50 ms) o a `alFinal`, con su porqué. */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { partidaFalsa } from "./falso.mjs";

const RAIZ = path.dirname(fileURLToPath(new URL("../index.html", import.meta.url)));
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i < 0 ? d : process.argv[i + 1]; };
const N = +arg("n", 12);
const SEMILLA = arg("semilla", null);
const HTML = path.resolve(arg("html", path.join(RAIZ, "index.html")));
const PASOS = +arg("pasos", 22);
/* --regla "nombre": mira solo esa (las otras no cortan el recorrido). Sirve
   para validar una regla contra una versión vieja que rompe varias. */
const SOLO = arg("regla", null);
const PUERTO = +arg("puerto", 8097);

/* ---------- azar con semilla (mulberry32) ---------- */
const azar = s => () => {
  s |= 0; s = s + 0x6D2B79F5 | 0;
  let t = Math.imul(s ^ s >>> 15, 1 | s);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};

/* ---------- los datos: dos meses, doce y cinco partidas ----------
   La misma partida de prueba con distinta url: la caché va por partida, así
   que cada una se analiza de verdad. Doce, para que el mes tarde lo bastante
   como para tocar cosas en el medio y para que mirar la caché al cargar no
   sea instantáneo (ahí vivía el error de la v0.175). */
const P = partidaFalsa({ puerto: PUERTO });
const JUEGO = P.API["/api/mes/2026/10"].games[0];
const juegos = (mes, n) => Array.from({ length: n }, (_, k) => ({
  ...JUEGO, url: `https://www.chess.com/game/live/${mes}${k}`, end_time: JUEGO.end_time + k * 3600,
}));
const API = {
  "/api/archives": { archives: [`http://localhost:${PUERTO}/api/mes/2026/09`,
                                `http://localhost:${PUERTO}/api/mes/2026/10`] },
  "/api/mes/2026/09": { games: juegos(9, 5) },
  "/api/mes/2026/10": { games: juegos(10, 12) },
};

/* EL MOTOR TARDA DESPAREJO: cada respuesta entre 0 y 25 ms, y una de cada
   veinte, hasta 400. Con varios motores eso deja siempre alguno a mitad de una
   posición cuando otro termina o corta, que es justo lo que el falso de las
   capturas (parejo e instantáneo) no deja ver nunca. Con `lento`, de 300 a
   700 ms todas, como el de verdad en el celu (v1.26, abajo en `recorrido`). */
const motor = (sem, lento) => P.FALSO
  .replace("let fen = null;", `let fen = null; var _s = ${sem} ^ (Math.random() * 1e9 | 0);
  var _az = function () { _s = (_s * 1103515245 + 12345) & 0x7fffffff; return _s / 0x7fffffff; };
  var demora = function () { var r = _az(); return ${lento ? "300 + r * 400" : "r < 0.05 ? 50 + r * 7000 : r * 25"}; };`)
  .replace("var espera = deLaTabla || !LENTO ? 0 : LENTO;", "var espera = demora();");
if (!motor(1).includes("espera = demora();")) { console.error("mono: el motor falso cambió, no pude enchufar la demora"); process.exit(1); }

/* ---------- el servidor: la red también tarda, y desparejo ---------- */
let RED = Math.random;
const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".wasm": "application/wasm", ".wav": "audio/wav" };
let MOTOR = motor(1);
const srv = http.createServer((req, res) => {
  const ruta = decodeURIComponent(req.url.split("?")[0]);
  if (API[ruta]) {
    /* entre 0 y 1,5 s: los meses pueden llegar fuera de orden */
    return setTimeout(() => {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(API[ruta]));
    }, RED() * 1500);
  }
  if (ruta.endsWith("stockfish-18-lite-single.js")) {
    res.writeHead(200, { "content-type": "text/javascript" });
    return res.end(MOTOR);
  }
  const f = ruta === "/" || ruta === "/index.html" ? HTML : path.join(RAIZ, ruta);
  if (!f.startsWith(RAIZ) && f !== HTML || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TIPOS[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise(r => srv.listen(PUERTO, r));

/* ---------- las reglas que se miran todo el tiempo ----------
   SON PRINCIPIOS, NO CASOS (v0.180). La primera tanda (v0.178.3) nombraba
   cosas de la app —la barra, "Analizando", el botón del mes— y por eso cada
   regla atajaba un error y su primo. Ahora cada una es un principio que vale
   para cualquier pantalla, y lo específico de la app queda en dos listas
   chicas: qué palabras dicen "estoy trabajando" (EN_CURSO) y qué números se
   repiten en dos lugares (CUADRAN). Una pantalla nueva entra sola a casi
   todas; si dice "Bajando…" o repite un número, se suma a la lista.

   Los principios, y cuáles miran desde afuera (en el recorrido, más abajo):
   1. Sin trabajo, nada dice que trabaja.          (adentro)
   2. Lo que se repite, cuadra.                     (adentro, y el conteo vs el botón afuera)
   3. Nada se contradice: empezar y parar no se ofrecen juntos. (adentro)
   4. Sin trabajo, nada se mueve solo.              (adentro, todas las pantallas)
   5. Nada se sale del ancho.                       (adentro; el ancho va al azar entre 386 y 412)
   6. Todo lo que se toca responde.                 (afuera)
   7. Ir y volver no cambia nada.                   (afuera)
   8. Recargar no pierde nada.                      (afuera)
   9. Todo trabajo termina, y Parar para.           (afuera)
   10. Ningún error en la consola.                  (afuera)
   6bis. Lo que se toca antes de que arranque el módulo, también, y no se
       repite solo al arrancar. (afuera; en los recorridos con chess.js lento)
   11. Sin error de verdad, no hay cartel de error. (adentro; uno de cada
       cuatro recorridos demora chess.js 7 s, como un celu con mala señal)
   12. Sin trabajo, la pantalla no queda prendida ni suena; con trabajo, sí. (adentro)

   Corren ADENTRO de la página cada 50 ms. Una regla rota cuenta recién si
   sigue rota un rato (300 ms, o lo que diga): entre dos líneas de código la
   pantalla puede estar a medio pintar y eso no es un error. */
const VIGIA = () => {
  /* la app es un módulo: su estado no se ve desde afuera, así que todo se lee
     de la pantalla, que es además lo que importa */
  const $ = id => document.getElementById(id);
  const vis = id => { const e = $(id); return !!e && !e.classList.contains("oculto") && e.offsetParent !== null; };
  const texto = id => ($(id) || {}).textContent || "";
  /* hay algo corriendo ⇔ está Parar (lo prende y apaga `ocupado()`) */
  const ocupado = () => !$("detener").classList.contains("oculto");
  const vista = () => document.body.classList.contains("enPartida") ? "partida"
    : document.body.classList.contains("enVista") ? "mes" : "inicio";
  window.__vista = vista;
  /* el texto que se VE (innerText ignora lo oculto), de la pantalla entera */
  const visible = () => document.body.innerText;
  const saltear = (quien, por) => {
    const k = quien + " (" + por + ")";
    window.__salteadas = window.__salteadas || {};
    window.__salteadas[k] = (window.__salteadas[k] || 0) + 1;
  };

  /* LAS DOS LISTAS DE LA APP. EN_CURSO: las palabras con las que la app dice
     que está haciendo algo. "Cargando…" no va con Parar (cargar un mes no es
     `ocupado`), así que tiene su propio plazo: la red falsa tarda hasta 1,5 s. */
  const EN_CURSO = [
    { re: /Analizando|Levantando el motor|Deteniendo|Juntando/, plazo: 300 },
    { re: /Cargando…|Pensando…/, plazo: 4000 },
  ];
  /* CUADRAN: dos lugares que dicen el mismo número. Cada uno devuelve
     [lo que dice uno, lo que dice el otro, de qué se trata] o null si hoy no
     se ve. */
  const filas = () => [...document.querySelectorAll("#partidas div[data-i]")];
  const CUADRAN = [
    /* el progreso de la partida a medias y su tira (v1.26, revisor de
       ajedrez): "Analizando N de M" cuenta las jugadas prendidas de las que
       hay. Contaba posiciones, y después las calculadas antes de pintarlas. */
    () => {
      const m = texto("revEstado").match(/Analizando.* (\d+) de (\d+)/);
      if (!m || vista() !== "partida" || !vis("tiraSc")) return null;
      const jg = [...document.querySelectorAll("#tiraSc .jg")];
      if (!jg.length) return null;
      /* prendida es la que no es `.pend` (16-dic): desde la v1.43 las
         pendientes también llevan `data-i` (se tocan), y la regla las
         contaba como prendidas; saltó 11 de 30 recorridos sin error de la
         app, cuando el análisis llegaba a una partida que ya estaba en la
         caché por posición */
      return [`${m[1]} de ${m[2]}`, `${jg.filter(e => e.hasAttribute("data-i") && !e.classList.contains("pend")).length} de ${jg.length}`, "el progreso de la partida y las jugadas prendidas"];
    },
    /* el botón "faltan N" y las filas "sin analizar" (v0.178.3) */
    () => {
      const m = texto("analizarMes").match(/faltan (\d+)/);
      if (!m || !vis("analizarMes") || vista() !== "inicio") return null;
      return [+m[1], filas().filter(d => /sin analizar/.test(d.textContent)).length, "faltan del botón y filas sin analizar"];
    },
    /* el recuento "40 partidas · …" y las filas de la lista */
    () => {
      const m = texto("partidasMarcador").match(/(\d+) partidas?/);
      if (!m || vista() !== "inicio" || !filas().length) return null;
      return [+m[1], filas().length, "partidas del recuento y filas de la lista"];
    },
    /* ganadas + tablas + perdidas = partidas, en el mismo renglón */
    () => {
      const t = texto("partidasMarcador");
      const n = (t.match(/(\d+) partidas?/) || [])[1];
      const g = (t.match(/(\d+) ganadas?/) || [])[1], e = (t.match(/(\d+) tablas?/) || [])[1], p = (t.match(/(\d+) perdidas?/) || [])[1];
      if (n == null || g == null || p == null || vista() !== "inicio") return null;
      return [+n, +g + +(e || 0) + +p, "partidas del recuento y ganadas + tablas + perdidas"];
    },
  ];

  window.__cuadraron = CUADRAN.map(() => 0);
  /* el nombre de cada una, para decir cuál no se aplicó: el último texto
     entre comillas de su return */
  window.__cuadranNombres = CUADRAN.map(f => (String(f).match(/"([^"]+)"\]/g) || ['"?"]']).pop().slice(1, -2));
  const REGLAS = {
    /* 1. SIN TRABAJO, NADA DICE QUE TRABAJA. Atajó el de Parar (v0.178.2): la
       barra y "Analizando 1 de 40" seguían con todo quieto. Con el plazo largo
       ataja además una carga que se cuelga en "Cargando…". */
    "dice que trabaja sin trabajo": () => {
      if (ocupado()) return false;
      if (!$("barra").classList.contains("oculto")) return "la barra de progreso se ve sin nada corriendo";
      /* y lo que se dice sin texto (v1.26): las filas fantasma de "Tres
         mejores" dicen "Pensando…" en el aria-label de su role=status, y
         quedaban a la vista con el motor suelto. Todo estado con nombre
         cuenta, en cualquier pantalla. */
      const t = visible() + " " + [...document.querySelectorAll("[role=status][aria-label]")]
        .filter(e => e.offsetParent !== null).map(e => e.getAttribute("aria-label")).join(" ");
      for (const { re, plazo } of EN_CURSO) { const m = t.match(re); if (m) return { que: `dice "${m[0]}" sin nada corriendo`, plazo, clave: re.source }; }
      return false;
    },
    /* 2. LO QUE SE REPITE, CUADRA, y un "x de y" nunca se pasa */
    "no cuadra": () => {
      for (const f of CUADRAN) {
        const r = f();
        /* cuáles se aplicaron alguna vez: una que no se aplica en ningún
           recorrido no mira nada (v1.27), y el final lo dice */
        if (r) window.__cuadraron[CUADRAN.indexOf(f)] = 1;
        if (r && r[0] !== r[1]) return { que: `${r[2]}: ${r[0]} contra ${r[1]}`, clave: r[2] };
      }
      const m = visible().match(/(\d+) de (\d+)/g) || [];
      for (const x of m) { const [, a, b] = x.match(/(\d+) de (\d+)/); if (+a > +b) return { que: `dice "${x}"`, clave: "x de y" }; }
      return false;
    },
    /* 3bis. LO QUE MANDA A TOCAR, ESTÁ (v1.26, revisor de UX; causa A): el
       aviso "…, o tocá Parar" quedaba 2,4 s con Parar ya escondido. Todo
       texto a la vista que diga "tocá X" (X con mayúscula: el nombre de un
       botón) tiene que tener un botón X a la vista. Atrapa cualquier aviso,
       ayuda o tarjeta que mande a un control escondido o de otra pantalla. */
    "manda a un botón que no está": () => {
      const m = visible().match(/tocá ([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)/);
      if (!m) return false;
      /* a la vista quiere decir en la ventana, no solo en la página (v1.27,
         revisor de UX; causa F): con la lista bajada, el Parar del renglón
         del estado quedaba arriba, fuera de la pantalla. Si el texto mismo
         está en la ventana, el botón también. */
      const enVentana = e => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; };
      const dice = [...document.querySelectorAll("body *")].filter(e => e.offsetParent !== null &&
        [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.includes(m[0])));
      const botones = [...document.querySelectorAll("button, [role=button]")]
        .filter(b => b.offsetParent !== null && b.textContent.trim() === m[1]);
      const hay = botones.length && (!dice.some(enVentana) || botones.some(enVentana));
      return !hay && { que: `dice "${m[0]}" y no hay ningún botón "${m[1]}" a la vista`, plazo: 400 };
    },
    /* 3. NADA SE CONTRADICE: se ofrece empezar o parar, no las dos */
    "se contradice": () => ocupado() && ["analizarMes", "seguirMes"].some(vis) && "ofrece empezar y Parar a la vez",
    /* 11. SIN ERROR DE VERDAD, NO HAY CARTEL DE ERROR (25-nov, revisor de
       código; APRENDIZAJES.md, causa C). Con la red lenta el temporizador
       de 6 s del script clásico pintaba "el módulo no arrancó" con los tres
       archivos respondiendo 200, y el cartel quedaba aunque el módulo
       arrancara. Los errores reales los atajan "error de la página" y
       "error en la consola"; esta mira el cartel con el módulo ya andando. */
    "cartel de error falso": () => window.MODULO_OK &&
      (!$("errores").classList.contains("oculto") || document.documentElement.classList.contains("hubo-error")) &&
      { que: "con el módulo arrancado se ve el cartel rojo: " + (($("errores").textContent || "").slice(0, 80) ||
          /* sin texto en el cartel, la marca la puso una línea ERR del registro: se dice cuál */
          ((window.LOG && window.LOG.lineas || []).filter(l => / ERR /.test(l)).pop() || "").slice(0, 120)), plazo: 500 },
    /* 12. LO QUE SE TOMA PARA TRABAJAR SE SUELTA AL TERMINAR, Y SE TOMA
       MIENTRAS SE TRABAJA (v1.12 y v1.13; generalizada en el repaso del
       1-dic: eran cuatro reglas, dos por recurso). Cada recurso que la app
       pide mientras corre el motor —el Wake Lock, el sonido que evita que
       Android congele la pestaña— se cuenta en `__tomados[nombre]` desde
       su API falsa (abajo, en el addInitScript). Uno que quede tomado le
       gasta la batería al celu; uno que falte con 3 s de trabajo seguido
       deja que el celu corte el análisis. Un recurso nuevo se suma contando
       en `__tomados` y ya queda vigilado por las dos. */
    "queda tomado sin trabajo": () => {
      if (ocupado()) return false;
      const k = Object.keys(window.__tomados).find(k => window.__tomados[k] > 0);
      return k && { que: `quedan ${window.__tomados[k]} de "${k}" sin nada corriendo`, plazo: 500, clave: k };
    },
    "trabaja sin tomar": () => {
      if (!ocupado()) return false;
      const k = Object.keys(window.__tomados).find(k => window.__tomados[k] === 0);
      return k && { que: `Parar a la vista y sin "${k}"`, plazo: 3000, clave: k };
    },
    /* 5. NADA SE SALE DEL ANCHO: sin scroll de costado */
    "se sale del ancho": () => {
      const d = document.scrollingElement;
      return d.scrollWidth > innerWidth + 1 && { que: `la página mide ${d.scrollWidth} de ancho en ${innerWidth}`, plazo: 500 };
    },
  };
  const desde = {};
  window.__rotas = [];
  /* LO QUE SE SALTEÓ (v1.27): cada medida que no pudo mirar dice qué no
     encontró, en vez de dar verde. Se junta como __rotas y sale al final. */
  window.__salteadas = window.__salteadas || {};
  window.__marca = 0;   /* la última vez que el mono tocó algo, o que empezó/terminó un trabajo */
  window.__mut = 0;     /* cuántos cambios hubo en la pantalla: para "todo lo que se toca responde" */
  window.__trabajo = 0; /* cuántas veces empezó un trabajo: "ir y volver" solo compara si no corrió nada */
  let ocupadoAntes = null, vistaAntes = null, listaAntes = null;
  /* también cuenta como un cambio que se espera que la lista APAREZCA (de
     "Cargando…" a las filas): lo de abajo se corre porque llegó, y eso está
     bien. Lo que no está bien es que algo la corra DESPUÉS. Se mira con un
     MutationObserver y no en la vuelta de 50 ms: el aviso del salto llega
     antes que la vuelta, y la lista recién llegada contaba como salto. */
  const mirarCambio = () => {
    const o = ocupado(), v = vista(), l = !!document.querySelector("#partidas div[data-i]");
    if (o !== ocupadoAntes || v !== vistaAntes || l !== listaAntes) {
      window.__marca = performance.now(); ocupadoAntes = o; vistaAntes = v; listaAntes = l;
    }
  };
  /* un trabajo empezó cada vez que Parar dejó de estar oculto. Se cuenta con
     el valor viejo de cada cambio y no mirando cómo quedó: una partida que
     sale de la caché prende y apaga Parar en el mismo instante, y mirando el
     estado no se veía (y "ir y volver" acusaba una precisión que sí llegó) */
  new MutationObserver(ms => {
    window.__mut += ms.length;
    for (const m of ms) if (m.target.id === "detener" && m.attributeName === "class" && /oculto/.test(m.oldValue || "")) window.__trabajo++;
    mirarCambio();
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeOldValue: true });
  setInterval(() => {
    const ahora = performance.now();
    mirarCambio();
    for (const [nombre, regla] of Object.entries(REGLAS)) {
      let r = false;
      /* una regla que tira no rompe, pero tampoco miró (v1.27, APRENDIZAJES:
         ninguna regla se saltea en silencio): casi siempre es que su
         elemento ya no existe. Se cuenta y el resumen final lo dice. */
      try { r = regla(); } catch (e) { r = false; saltear(nombre, "tiró: " + String(e.message || e).slice(0, 60)); }
      if (!r) { delete desde[nombre]; continue; }
      if (typeof r === "string") r = { que: r };
      const k = nombre + "|" + (r.clave || "");
      if (desde[nombre] && desde[nombre].k !== k) delete desde[nombre];
      desde[nombre] = desde[nombre] || { t: ahora, k };
      if (ahora - desde[nombre].t >= (r.plazo || 300) && !window.__rotas.some(x => x.regla === nombre)) window.__rotas.push({ regla: nombre, que: r.que, t: ahora });
    }
  }, 50);
  /* 13. CADA EVALUACIÓN GUARDADA ES LA DE SU POSICIÓN (prevención del 2-dic,
     revisor de código; causas C y F). Tras Parar los motores seguían
     pensando, y el pedido siguiente se quedaba con la respuesta del
     anterior: las cifras quedaban corridas un lugar y se guardaban en la
     caché para siempre. Lo atrapa mirando lo guardado, que es lo que dura:
     cada partida (todas las del mono son la misma) y cada posición suelta
     de `posGuardar` tienen que dar lo que el falso contesta para esa
     posición. Atrapa todo cruce de respuestas, venga de Parar, del plazo
     vencido, de la cola del Mes, de retomar o de lo que venga; y también una
     respuesta cortada con "stop" guardada como buena (el falso contesta otra
     cifra). Sin abrir la base si la app todavía no la creó: abrirla sin
     versión la crearía vacía, sin el almacén. */
  const ESP = window.__esperado || {}, FENS = window.__fensFalso || [];
  const igual = (ev, e) => !!ev && (e.mate !== undefined ? ev.mate === e.mate : ev.cp === e.cp) &&
    (ev.mejor || null) === (e.mejor || null);
  const leerBase = async () => {
    if (!indexedDB.databases || !(await indexedDB.databases()).some(d => d.name === "analizador")) return [];
    return new Promise(ok => {
      const r = indexedDB.open("analizador");
      r.onerror = () => ok([]);
      r.onsuccess = () => {
        const db = r.result;
        if (!db.objectStoreNames.contains("evs")) { db.close(); return ok([]); }
        const q = db.transaction("evs").objectStore("evs").getAll();
        q.onsuccess = () => { db.close(); ok(q.result || []); };
        q.onerror = () => { db.close(); ok([]); };
      };
    });
  };
  const mal = (ev, fen) => {
    const e = ESP[fen];
    if (!e || igual(ev, e)) return null;
    return `guardó ${ev ? (ev.mate != null ? "mate " + ev.mate : "cp " + ev.cp) + " " + ev.mejor : "nada"} ` +
      `y era ${e.mate !== undefined ? "mate " + e.mate : "cp " + e.cp} ${e.mejor}`;
  };
  setInterval(async () => {
    if (window.__rotas.some(x => x.regla === "evaluación ajena")) return;
    let todas = [];
    try { todas = await leerBase(); } catch (e) { saltear("evaluación ajena", "no se pudo leer la base"); return; }
    for (const x of todas) {
      let que = null;
      if (String(x.clave).startsWith("pos|")) {
        const fen = String(x.clave).split("|")[1], m = mal(x.ev, fen);
        if (m) que = `la posición suelta ${fen.split(" ")[0].slice(0, 20)}…: ${m}`;
      } else if (Array.isArray(x.evs) && x.evs.length === FENS.length) {
        const i = x.evs.findIndex((ev, k) => mal(ev, FENS[k]));
        if (i >= 0) que = `la partida ${String(x.clave).split("|")[0].slice(-6)}, posición ${i}: ${mal(x.evs[i], FENS[i])}`;
      }
      if (que) { window.__rotas.push({ regla: "evaluación ajena", que, t: performance.now() }); return; }
    }
  }, 1500);
  /* 4. SIN TRABAJO, NADA SE MUEVE SOLO (v0.175): un salto de lo que se ve
     sin un toque en los últimos 600 ms, ni un trabajo que empiece o termine,
     ni un cambio de pantalla. Es el `layout-shift` del navegador, el mismo
     que mide el CLS. En todas las pantallas, pero solo sin trabajo: mientras
     se analiza, en el Mes y la Partida los números llegan y eso se espera.
     Desde 0,05 (la mitad de lo que el navegador llama "bueno" para toda una
     visita): el pie que baja 19 px mientras dice "Cargando…" da 0,007 y no es
     lo que se busca; la lista empujada de la v0.175 da 0,078. */
  try {
    new PerformanceObserver(l => {
      for (const e of l.getEntries()) {
        if (e.value < 0.05 || ocupado()) continue;
        if (performance.now() - window.__marca < 600) continue;
        const quien = (e.sources || []).map(s => s.node && (s.node.id || s.node.className || s.node.nodeName)).filter(Boolean).slice(0, 3).join(", ");
        if (!window.__rotas.some(x => x.regla === "se mueve solo"))
          window.__rotas.push({ regla: "se mueve solo", que: `en ${vista()} se movió (${quien || "?"}), ${e.value.toFixed(3)}`, t: performance.now() });
      }
    }).observe({ type: "layout-shift", buffered: false });
  } catch (e) { saltear("se mueve solo", "el navegador no da layout-shift"); }
};

/* ---------- las acciones ---------- */
const ACCIONES = [
  { nombre: "analizar el mes", peso: 4, sel: "#analizarMes" },
  /* LA MITAD DE LAS VECES, PARAR Y ENSEGUIDA OTRA COSA (v1.26): lo que hace
     una persona que se equivocó de partida. Con los motores todavía pensando
     lo de antes, el pedido nuevo les llega encimado: ahí vivía el cruce de
     respuestas. Primero lo que pide motor seguro (el Mes); una fila puede
     salir de la caché. */
  { nombre: "parar", peso: 6, sel: "#detener", luego: ["#analizarMes", "#seguirMes", "#partidas div[data-i]"] },
  { nombre: "seguir el mes", peso: 1, sel: "#seguirMes" },
  { nombre: "tocar una fila", peso: 3, sel: "#partidas div[data-i]", varios: true },
  { nombre: "volver del Mes", peso: 2, sel: "#volverDelMes" },
  { nombre: "volver de la Partida", peso: 2, sel: "#volverDeLaPartida" },
  { nombre: "estadísticas", peso: 1, sel: "#tarjetaMes" },
  /* prendida, sigue prendida en la partida siguiente (v1.26) */
  { nombre: "tres mejores", peso: 1, sel: "#btnAlts" },
  { nombre: "cambiar de mes", peso: 1, sel: "#meses", mes: true },
  { nombre: "recargar", peso: 1, recargar: true },
  { nombre: "esperar", peso: 2, esperar: true },
];

/* la primera diferencia entre dos firmas, en una línea */
function resumir(a, b) {
  const A = JSON.parse(a), B = JSON.parse(b);
  for (const k of Object.keys(A)) {
    const x = JSON.stringify(A[k]), y = JSON.stringify(B[k]);
    if (x === y) continue;
    if (Array.isArray(A[k])) {
      const i = A[k].findIndex((v, j) => v !== B[k][j]);
      return `${k}[${i + 1}]: "${A[k][i]}" → "${B[k][i]}"`;
    }
    return `${k}: "${A[k]}" → "${B[k]}"`;
  }
  return "?";
}

async function recorrido(sem, nav) {
  const r = azar(sem);
  RED = azar(sem ^ 0x9e3779b9);
  /* UNO DE CADA TRES, CON EL MOTOR LENTO Y LA ESCENA DE PARAR (v1.26):
     300 a 700 ms por posición, lo que tarda el de verdad en el celu. Con
     el rápido, los motores ya estaban libres cuando se pedía de nuevo y el
     cruce de respuestas no podía pasar; una sonda con el lento lo atrapó
     en la primera corrida. Su propio azar: no corre las semillas viejas. */
  const escena = !!process.env.PARAR_Y_SEGUIR || azar(sem ^ 0x51ed)() < 1 / 3;
  MOTOR = motor(sem, escena);
  /* el ancho, al azar entre el del celu de Juan (386) y el de las capturas (412) */
  const ancho = 386 + Math.floor(r() * 27);
  const ctx = await nav.newContext({ viewport: { width: ancho, height: 760 } });
  /* tres motores, como un celu de cuatro núcleos */
  /* el usuario es el que juega con blancas en la partida de prueba: con otro,
     las filas dicen "X vs Y · analizada" y la precisión no se ve nunca */
  await ctx.addInitScript(u => {
    Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 4 });
    /* UN WAKE LOCK FALSO que cuenta cuántas quedan pedidas (regla "queda tomado sin
       trabajo", v1.12): el de Chromium headless no deja ver eso */
    window.__tomados = { pantalla: 0, sonido: 0 };
    Object.defineProperty(navigator, "wakeLock", { get: () => ({
      request: () => new Promise(ok => setTimeout(() => {
        window.__tomados.pantalla++;
        const t = new EventTarget();
        t.released = false;
        t.release = async () => { if (!t.released) { t.released = true; window.__tomados.pantalla--; t.dispatchEvent(new Event("release")); } };
        ok(t);
      }, Math.random() * 200)),
    }) });
    /* EL SONIDO (v1.13): la app lo prende solo en pantallas táctiles, así que
       el mono dice que la pantalla lo es (solo a la app: el CSS no se entera)
       y cuenta cuántos suenan (misma regla) */
    const mm = window.matchMedia.bind(window);
    /* un objeto nuevo y no el de verdad con `matches` pisado: es un getter */
    window.matchMedia = q => q !== "(pointer: coarse)" ? mm(q) : { matches: true, media: q, onchange: null,
      addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} };
    const play0 = HTMLMediaElement.prototype.play, pause0 = HTMLMediaElement.prototype.pause;
    HTMLMediaElement.prototype.play = function () {
      if (!this.__suena) { this.__suena = true; window.__tomados.sonido++; }
      /* si el navegador no lo deja sonar (sin un toque antes, como después
         de recargar: v1.66.2, el Mes que se rearma solo), queda en pausa y
         no está tomado; contarlo daba "queda tomado sin trabajo" de algo
         que nunca sonó (29-dic, semilla 659066) */
      return play0.call(this).catch(() => { if (this.__suena && this.paused) { this.__suena = false; window.__tomados.sonido--; } });
    };
    HTMLMediaElement.prototype.pause = function () {
      if (this.__suena) { this.__suena = false; window.__tomados.sonido--; }
      return pause0.call(this);
    };
    try { localStorage.setItem("usuario", u); } catch (e) { /* nada */ }
  }, P.cabPgn("White", "Blancas"));
  /* lo que el falso contesta para cada posición de la partida (regla 13) */
  await ctx.addInitScript(([e, f]) => { window.__esperado = e; window.__fensFalso = f; }, [P.tabla, P.fens]);
  await ctx.addInitScript(`window.addEventListener("load", ${VIGIA.toString()});`);
  /* chess.com: la lista de meses, también con demora */
  await ctx.route("https://api.chess.com/**", ro => setTimeout(() =>
    ro.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(API["/api/archives"]) }), RED() * 1500));
  /* LA RED LENTA PARA LOS ARCHIVOS DE LA APP (regla 11): uno de cada cuatro
     recorridos, chess.js tarda 7 s, más que los 6 del temporizador del
     script clásico. Hasta acá solo tardaban la API y el motor. */
  const lenta = r() < 0.25;
  /* y uno de cada tres lentos, chess.js no llega nunca (404): el aviso no
     puede quedar prometiendo que arranca (6bis, revisor de UX, v1.0.10) */
  const rota = lenta && r() < 0.33;
  if (rota) await ctx.route("**/chess.js", ro => setTimeout(() => ro.fulfill({ status: 404, body: "" }).catch(() => {}), 500));
  else if (lenta) await ctx.route("**/chess.js", ro => setTimeout(() => ro.continue().catch(() => {}), 7000));
  /* a quién se le pidieron las partidas: el nombre escrito antes de arrancar le gana al guardado */
  const pedidos = [];
  ctx.on("request", q => { const m = /api\.chess\.com\/pub\/player\/([^/]+)/.exec(q.url()); if (m) pedidos.push(decodeURIComponent(m[1])); });
  const pg = await ctx.newPage();
  const pasos = [];
  const t0 = Date.now();
  const anotar = t => pasos.push(`${((Date.now() - t0) / 1000).toFixed(1)}s ${t}`);
  const rotas = [];
  const push0 = rotas.push.bind(rotas);
  rotas.push = x => (SOLO && x.regla !== SOLO) ? rotas.length : push0(x);
  /* 10. NINGÚN ERROR EN LA CONSOLA */
  pg.on("pageerror", e => rotas.push({ regla: "error de la página", que: e.message }));
  pg.on("console", m => { if (m.type() === "error" && !/favicon|404/.test(m.text())) rotas.push({ regla: "error en la consola", que: m.text().slice(0, 160) }); });

  /* las reglas de la página se juntan antes de recargar (se pierden con ella) */
  const juntar = async () => {
    try { for (const x of await pg.evaluate(() => window.__rotas || [])) if (!rotas.some(y => y.regla === x.regla)) rotas.push(x); } catch (e) { /* recargando */ }
    /* lo salteado y lo aplicado se suman y se vacían en la página, así una
       recarga no lo pierde ni lo cuenta dos veces */
    const sx = await pg.evaluate(() => { const r = { s: window.__salteadas || {}, c: window.__cuadraron || [], n: window.__cuadranNombres || [] };
      window.__salteadas = {}; return r; }).catch(() => null);
    if (sx) {
      for (const [k, v] of Object.entries(sx.s)) SALTEADAS[k] = (SALTEADAS[k] || 0) + v;
      sx.n.forEach((n, i) => { CUADRARON[n] = (CUADRARON[n] || 0) + (sx.c[i] || 0); });
    }
  };
  const marcar = () => pg.evaluate(() => { window.__marca = performance.now(); }).catch(() => {});
  const leer = (f, x) => pg.evaluate(f, x).catch(() => null);
  /* LA FIRMA DEL INICIO: lo que dice la lista, el recuento, el botón y el mes.
     Es lo que "ir y volver" y "recargar" comparan. `sinPrec` borra las
     precisiones, para cuando en el medio corrió un análisis (que sí las cambia). */
  const firma = sinPrec => leer(sp => {
    const $ = id => document.getElementById(id);
    if (document.body.classList.contains("enVista")) return null;
    const filas = [...document.querySelectorAll("#partidas div[data-i]")].map(d => d.innerText.replace(/\s+/g, " ").trim());
    if (!filas.length) return null;
    const limpiar = t => sp ? t.replace(/sin analizar|analizada|prec\. \d+|solo libro/g, "·") : t;
    const boton = $("analizarMes").classList.contains("oculto") ? "" : $("analizarMes").textContent;
    return JSON.stringify({ filas: filas.map(limpiar), recuento: $("partidasMarcador").textContent,
                            boton: sp ? "" : boton, mes: $("meses").value });
  }, sinPrec);
  const quieto = () => leer(() => document.getElementById("detener").classList.contains("oculto"));
  const ultimoMes = API["/api/archives"].archives.at(-1);
  /* lo de "ir y volver": la firma al salir del inicio, y cuántos trabajos iban */
  let alSalir = null;

  /* con chess.js lento, `goto` no espera el load (que espera al módulo):
     hay que poder tocar antes de que arranque */
  await pg.goto(`http://localhost:${PUERTO}/index.html`, lenta ? { waitUntil: "commit" } : {});
  anotar("abrir (con usuario guardado)" + (lenta ? ", chess.js lento" : ""));
  /* 6bis. LO QUE SE TOCA ANTES DE QUE ARRANQUE EL MÓDULO TAMBIÉN RESPONDE,
     Y NO SE REPITE SOLO (v1.0.10; revisor de UX; APRENDIZAJES.md, causa C y
     A). Con mala señal el inicio se ve listo ~10 s antes que el módulo, y
     Buscar no hacía nada: la regla 6 corre solo con la app arrancada. Acá se
     toca un botón al azar de los que se ven, antes de MODULO_OK: algo tiene
     que cambiar en la pantalla en 1,5 s, y al arrancar no puede aparecer un
     diálogo, una descarga ni algo abierto (`aria-expanded`) que nadie tocó
     después (la primera vuelta repetía la tuerca y el Descargar del
     registro). */
  if (lenta) {
    const dialogos = [], descargas = [];
    pg.on("dialog", d => { dialogos.push(d.message().slice(0, 40)); d.dismiss().catch(() => {}); });
    pg.on("download", d => descargas.push(d.suggestedFilename()));
    /* la tuerca y no Buscar (v1.27): con usuario guardado la cabecera llega
       plegada desde el primer cuadro y Buscar no se ve; esperándolo, la
       regla se salteaba entera sin decirlo */
    const ids = await pg.waitForSelector("#btnAjustesInicio", { state: "visible", timeout: 5000 })
      .then(() => leer(() => window.MODULO_OK ? null : [...document.querySelectorAll("button[id]")]
        .filter(b => b.offsetParent !== null && !b.disabled).map(b => b.id))).catch(() => null);
    /* si no hubo a qué tocar, se dice (v1.27, APRENDIZAJES): esperando un
       Buscar que ya no se veía, la regla se salteó en silencio. Con el
       módulo ya arrancado (`[]` no, `null` de MODULO_OK) no hay nada que
       probar y no se avisa. */
    if (ids === null && !(await leer(() => window.MODULO_OK)))
      console.log("mono: la regla 6bis no encontró la cabecera del inicio y se salteó");
    if (ids && ids.length) {
      const id = ids[Math.floor(r() * ids.length)];
      await leer(() => {
        window.__mutPrevia = 0;
        new MutationObserver(ms => { if (!window.MODULO_OK) window.__mutPrevia += ms.length; })
          .observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
      });
      if (id === "buscar") await pg.fill("#usuario", "otro").catch(() => {});
      anotar(`tocar #${id} antes de que arranque` + (id === "buscar" ? " (con otro nombre escrito)" : ""));
      await pg.click("#" + id, { timeout: 2000 }).catch(() => {});
      const ok = await pg.waitForFunction(() => window.__mutPrevia > 0, null, { timeout: 1500 }).then(() => true).catch(() => false);
      if (!ok && (await leer(() => !window.MODULO_OK))) rotas.push({ regla: "no responde", que: `tocar #${id} antes de que arranque el módulo no cambió nada en 1,5 s` });
      if (rota) {
        /* con el módulo que no llega: pasado el temporizador de 6 s, el
           aviso dice que no pudo arrancar. Los errores de consola de este
           recorrido son el 404 a propósito: no cuentan. */
        await pg.waitForTimeout(8000);
        const t = await leer(() => document.getElementById("estado").textContent);
        rotas.length = 0;
        if (/arrancando/.test(t || "") || !/no pudo arrancar/.test(t || ""))
          rotas.push({ regla: "aviso falso sin módulo", que: `con chess.js en 404, el estado dice "${t}"` });
        anotar("chess.js en 404: mirar el aviso");
        await ctx.close();
        return { rotas, pasos };
      }
      const abiertos = () => leer(() => [...document.querySelectorAll('[aria-expanded="true"]')].map(e => e.id).join(","));
      const antesAbiertos = await abiertos();
      await pg.waitForFunction(() => window.MODULO_OK, null, { timeout: 20000 }).catch(() => {});
      await pg.waitForTimeout(1500);
      const ahora = await abiertos();
      if (id === "buscar" && !pedidos.includes("otro"))
        rotas.push({ regla: "toque repetido solo", que: `escribí "otro" y toqué Buscar antes de arrancar; se pidió ${pedidos.join(", ") || "nada"}` });
      if (dialogos.length || descargas.length || (ahora && ahora !== antesAbiertos))
        rotas.push({ regla: "toque repetido solo", que: `tras tocar #${id} antes de arrancar: ` +
          [dialogos.length && "diálogo " + dialogos[0], descargas.length && "descarga " + descargas[0], ahora && ahora !== antesAbiertos && "se abrió " + ahora].filter(Boolean).join(", ") });
    } else anotar("(el módulo arrancó antes de poder tocar)");
    await pg.waitForLoadState("load").catch(() => {});
  }
  /* LA MITAD ARRANCA CON LA CACHÉ LLENA: se analiza el mes entero y se
     recarga. Con la caché vacía no hay nada que mirar al cargar, y el error de
     la v0.175 (la lista empujada al terminar de mirarla) no podía pasar. */
  if (!escena && r() < 0.5) {
    try {
      await pg.click("#analizarMes", { timeout: 8000 });
      await pg.waitForFunction(() => document.getElementById("detener").classList.contains("oculto"), null, { timeout: 60000 });
      await juntar();
      anotar("analizar el mes entero"); await pg.reload(); anotar("recargar con la caché llena");
    } catch (e) { anotar("(no se pudo llenar la caché)"); }
  } else if (escena) {
    /* CON EL MOTOR LENTO: PARAR Y PEDIR DE NUEVO ENSEGUIDA (v1.26).
       Con los motores todavía pensando lo de antes, el pedido nuevo les
       llega encimado: ahí vivía el cruce de respuestas de `Motor.analizar`
       (regla 13). El paseo al azar casi nunca toca Parar con trabajo en
       curso y algo más en los 150 ms siguientes, que es lo que hace una
       persona que se equivocó de botón. */
    try {
      await pg.click("#analizarMes", { timeout: 8000 });
      const ms = 500 + r() * 2500;
      await pg.waitForTimeout(ms);
      if (await pg.locator("#detener").isVisible()) {
        await pg.click("#detener", { timeout: 2000 });
        await pg.waitForTimeout(r() * 150);
        const otra = (await pg.locator("#analizarMes").isVisible()) ? "#analizarMes" : "#seguirMes";
        await pg.click(otra, { timeout: 3000 }).catch(() => {});
        anotar(`analizar el mes, parar a los ${Math.round(ms)} ms y enseguida ${otra}`);
        /* lo cruzado ya quedó en las posiciones sueltas: no hace falta
           esperar el mes entero, que con este motor son minutos */
        await pg.waitForTimeout(2000 + r() * 2000);
        if (await pg.locator("#detener").isVisible()) await pg.click("#detener", { timeout: 2000 }).catch(() => {});
        await pg.waitForFunction(() => document.getElementById("detener").classList.contains("oculto"), null, { timeout: 60000 });
        await pg.waitForTimeout(2000);
        await juntar();
      } else anotar(`analizar el mes: a los ${Math.round(ms)} ms ya había terminado`);
    } catch (e) { anotar("(no se pudo parar y seguir: " + (e.message || e).slice(0, 60) + ")"); }
  }
  /* lo que el botón prometía al tocar "analizar el mes": el conteo tiene que decir lo mismo */
  let prometio = null;

  for (let k = 0; k < PASOS && !rotas.length; k++) {
    await pg.waitForTimeout(r() * 1500);
    await juntar();
    if (rotas.length) break;
    /* elegir una acción posible */
    const posibles = [];
    for (const a of ACCIONES) {
      if (a.esperar || a.recargar) { posibles.push(a); continue; }
      const ok = await pg.locator(a.sel).first().isVisible().catch(() => false);
      if (ok && !(a.mes && !(await pg.locator("#meses").isEnabled()))) posibles.push(a);
    }
    let tot = posibles.reduce((s, a) => s + a.peso, 0), x = r() * tot, a = posibles[0];
    for (const p of posibles) { x -= p.peso; if (x <= 0) { a = p; break; } }
    try {
      if (a.esperar) { const ms = 300 + r() * 4000; anotar(`esperar ${Math.round(ms)} ms`); await pg.waitForTimeout(ms); continue; }
      if (a.recargar) {
        await juntar();
        /* 8. RECARGAR NO PIERDE NADA: con todo quieto, en el inicio y en el
           último mes (que es el que abre la app), lo que se ve después de
           recargar es lo mismo que antes. Con las precisiones incluidas. */
        const antes = (await quieto()) ? await firma(false) : null;
        anotar("recargar"); await pg.reload(); alSalir = null;
        if (antes && JSON.parse(antes).mes === ultimoMes) {
          const ok = await pg.waitForFunction(() => document.querySelector("#partidas div[data-i]") && !/Cargando/.test(document.body.innerText), null, { timeout: 8000 }).then(() => true).catch(() => false);
          await pg.waitForTimeout(1500);
          const despues = ok && (await quieto()) ? await firma(false) : null;
          if (despues && despues !== antes) rotas.push({ regla: "recargar pierde", que: `antes ${resumir(antes, despues)}` });
        }
        continue;
      }
      await marcar();
      const mut0 = await leer(() => window.__mut);
      const vista0 = await leer(() => window.__vista());
      /* 7. IR Y VOLVER: la firma al irse del inicio con todo quieto */
      if (vista0 === "inicio" && !a.mes && (await quieto()))
        alSalir = { firma: await firma(false), libre: await firma(true), trabajo: await leer(() => window.__trabajo) };
      if (a.mes) {
        const ops = await pg.locator("#meses option").evaluateAll(os => os.map(o => o.value));
        const v = ops[Math.floor(r() * ops.length)];
        anotar(`cambiar de mes a ${v.slice(-7)}`);
        /* cambiar de mes entre la ida y la vuelta cambia la lista a propósito:
           "ir y volver" ya no tiene con qué comparar (saltó en falso, 26-nov,
           semilla 910543: tocar una fila, cambiar de mes, volver) */
        alSalir = null;
        await pg.selectOption("#meses", v);
      } else if (a.varios) {
        const n = await pg.locator(a.sel).count();
        const i = Math.floor(r() * n);
        anotar(`tocar la fila ${i + 1}`);
        await pg.locator(a.sel).nth(i).click({ timeout: 2000 });
      } else {
        if (a.sel === "#analizarMes") {
          const m = (await pg.textContent("#analizarMes")).match(/faltan (\d+)/);
          prometio = m ? +m[1] : null;
        }
        anotar(a.nombre);
        await pg.click(a.sel, { timeout: 2000 });
        if (a.luego && r() < 0.5) {
          await pg.waitForTimeout(r() * 150);
          for (const sel of a.luego) {
            const n = await pg.locator(sel).count();
            if (!n || !(await pg.locator(sel).first().isVisible().catch(() => false))) continue;
            const i = Math.floor(r() * n);
            anotar(`  y enseguida ${sel}${n > 1 ? " " + (i + 1) : ""}`);
            await pg.locator(sel).nth(i).click({ timeout: 2000 }).catch(() => {});
            break;
          }
        }
      }
      await marcar();
      /* 6. TODO LO QUE SE TOCA RESPONDE: algo cambia en la pantalla en 1,5 s */
      const respondio = await pg.waitForFunction(m => window.__mut !== m, mut0, { timeout: 1500 }).then(() => true).catch(() => false);
      if (!respondio && mut0 != null) rotas.push({ regla: "no responde", que: `tocar "${a.nombre}" no cambió nada en 1,5 s` });
      /* 7. IR Y VOLVER NO CAMBIA NADA: de vuelta en el inicio, la misma firma.
         Si en el medio corrió un trabajo, sin las precisiones (eso sí cambia). */
      if (alSalir && vista0 !== "inicio" && (await leer(() => window.__vista())) === "inicio") {
        await pg.waitForTimeout(600);
        const corrio = (await leer(() => window.__trabajo)) !== alSalir.trabajo;
        const ahora = await firma(corrio);
        const antes = corrio ? alSalir.libre : alSalir.firma;
        if (ahora && antes && ahora !== antes && (await quieto()))
          rotas.push({ regla: "ir y volver cambia", que: resumir(antes, ahora) + (process.env.DEPURAR ? ` [trabajos ${alSalir.trabajo}→${await leer(() => window.__trabajo)}]` : "") });
        alSalir = null;
      }
      /* el conteo cierra con el botón (v0.178.2): se mira al primer "Analizando" */
      if (prometio != null) {
        const m = await pg.waitForFunction(() => (document.getElementById("estado").textContent.match(/Analizando \d+ de (\d+)/) || [])[1], null, { timeout: 3000 })
          .then(h => h.jsonValue()).catch(() => null);
        if (m == null) SALTEADAS['conteo vs botón (no apareció "Analizando n de N" en 3 s)'] = (SALTEADAS['conteo vs botón (no apareció "Analizando n de N" en 3 s)'] || 0) + 1;
        if (m != null && +m !== prometio && prometio <= 50) rotas.push({ regla: "conteo vs botón", que: `el botón decía faltan ${prometio} y el conteo dice "de ${m}"` });
        prometio = null;
      }
    } catch (e) {
      /* se fue de la pantalla entre que se eligió y se tocó: no es un error */
      anotar(`(${a.nombre} no se pudo tocar)`);
    }
  }

  /* AL FINAL: Parar, y en 15 s no queda nada corriendo ni a medio decir */
  if (!rotas.length) {
    await juntar();
    /* Parar vive en el inicio, "a un ‹" (v0.110): con trabajo y desde la
       Partida o el Mes, se vuelve primero. Con el motor rápido el trabajo
       ya había terminado al llegar acá; con el lento (v1.26), no. */
    for (let k = 0; k < 3; k++) {
      const ocupada = await leer(() => !document.getElementById("detener").classList.contains("oculto"));
      if (!ocupada || await pg.locator("#detener").isVisible().catch(() => false)) break;
      const v = ["#volverDeLaPartida", "#volverDelMes"];
      for (const sel of v) if (await pg.locator(sel).isVisible().catch(() => false)) { anotar("volver para parar"); await pg.click(sel).catch(() => {}); break; }
      await pg.waitForTimeout(400);
    }
    /* EL CIERRE ESPERA LO QUE ARRANCA TARDE (9-dic, tanda larga del mono:
       "no para" saltó con la máquina cargada). Se miraba una sola vez si
       Parar estaba a la vista: un "Analizar el mes" tocado justo antes
       todavía no había arrancado, nadie lo paraba y a los 15 s seguía. Ahora
       se toca Parar la primera vez que aparece, y quieto es 2 s seguidos sin
       Parar; si vuelve a aparecer después de tocarlo (algo que arranca solo)
       no se toca de nuevo, y la regla salta como antes. */
    let parado = false, quieto = false, desde = Date.now();
    for (const fin = Date.now() + 15000; Date.now() < fin;) {
      const vis = await pg.locator("#detener").isVisible().catch(() => false);
      if (vis && !parado) { anotar("parar (cierre)"); await pg.click("#detener").catch(() => {}); parado = true; }
      if (vis) desde = Date.now();
      else if (Date.now() - desde >= 2000) { quieto = true; break; }
      await pg.waitForTimeout(250);
    }
    /* 9. TODO TRABAJO TERMINA, Y PARAR PARA */
    if (!quieto) rotas.push({ regla: "no para", que: "15 s después de Parar sigue ocupado" });
    await pg.waitForTimeout(1200);   /* lo que llegue tarde, como en el error de Parar */
    await juntar();
  }
  /* con REGISTRO=1, las últimas líneas del registro de la app junto a la falla */
  if (rotas.length && process.env.REGISTRO) pasos.push(...(await pg.evaluate(() => ["estado: " + document.getElementById("estado").textContent + " / " + document.getElementById("revEstado").textContent].concat((window.LOG && window.LOG.lineas || []).slice(-25))).catch(() => [])).map(l => "[registro] " + l));
  await ctx.close();
  return { rotas, pasos };
}

const nav = await chromium.launch(fs.existsSync("/opt/pw-browsers/chromium") ? { executablePath: "/opt/pw-browsers/chromium" } : {});
const semillas = SEMILLA != null ? [+SEMILLA] : Array.from({ length: N }, () => Math.floor(Math.random() * 1e6));
let malas = 0;
const t0 = Date.now();
/* lo que se salteó en todos los recorridos (v1.27, APRENDIZAJES: ninguna
   regla se saltea en silencio) */
const SALTEADAS = {}, CUADRARON = {};
for (const s of semillas) {
  const { rotas, pasos } = await recorrido(s, nav);
  if (!rotas.length) continue;
  malas++;
  for (const x of rotas) console.log(`ROTA "${x.regla}" (semilla ${s}): ${x.que}`);
  console.log("  últimos pasos: " + pasos.filter(p => !p.startsWith("[registro]")).slice(process.env.REGISTRO ? -40 : -8).join(" · "));
  if (process.env.REGISTRO) console.log(pasos.filter(p => p.startsWith("[registro]")).join(" | "));
}
await nav.close(); srv.close();
{
  const nunca = Object.keys(CUADRARON).filter(k => !CUADRARON[k]);
  const lista = Object.entries(SALTEADAS).map(([k, v]) => `${k} ×${v}`)
    .concat(nunca.map(k => `no cuadra: "${k}" no se aplicó en ningún recorrido`));
  if (lista.length) console.log("mono: se salteó — " + lista.join(" · "));
}
console.log(`mono: ${semillas.length} recorridos en ${Math.round((Date.now() - t0) / 1000)} s, ` +
            (malas ? `${malas} con reglas rotas` : "ninguna regla rota"));
process.exit(malas ? 1 : 0);
