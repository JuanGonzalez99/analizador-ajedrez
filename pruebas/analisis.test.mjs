/* Pruebas del bloque de análisis. Correr: npm test */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import A from "./extraer.mjs";
import { Chess } from "../chess.js";

const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");

test("el bloque exporta lo que las pruebas necesitan", () => {
  for (const n of ["categorizar", "derivarFilas", "quedaComible", "winPct", "mediana", "piezasComidas"])
    assert.ok(n in A, `falta ${n}`);
});

/* --- geometría --- */

test("quedaComible: dama sola en casilla atacada por un peón", () => {
  /* dama blanca en d5, peón negro en e6: come y nadie recaptura */
  assert.equal(A.quedaComible("4k3/8/4p3/3Q4/8/8/8/4K3 b - - 0 1", "d5"), true);
});

/* v0.180.1: la clavada contra la dama (chess.js solo frena la clavada al rey) */
test("quedaComible: la captura que destapa la dama propia no cuenta", () => {
  /* exd5 deja la dama de e8 a tiro de la torre de e1 */
  assert.equal(A.quedaComible("4q1k1/8/4p3/3N4/8/8/8/4R1K1 b - - 0 1", "d5"), false);
  assert.equal(A.quedaComible("4q1k1/8/4p3/3N4/8/8/8/6K1 b - - 0 1", "d5"), true);
});
test("cambioEn: la recaptura clavada contra la dama no cuenta", () => {
  /* exf4 destapa la dama de e1 a la torre de e8: el caballo se pierde entero */
  const c = A.cambioEn("4r1k1/8/8/6p1/5N2/4P3/8/4Q1K1 b - - 0 1", "f4");
  assert.equal(c.neto, 3);
  assert.deepEqual(c.linea.map(m => m.san), ["gxf4"]);
  assert.equal(A.cambioEn("4r1k1/8/8/6p1/5N2/4P3/8/6K1 b - - 0 1", "f4").neto, 2);
  assert.equal(A.quedaComible("4r1k1/8/8/6p1/5N2/4P3/8/4Q1K1 b - - 0 1", "f4"), true);
});
test("destapaLaDama: la dama que ya estaba atacada no es culpa de la jugada", () => {
  /* la torre de e1 ya mira la dama de e4; mover el peón de a7 no destapa nada */
  assert.equal(A.destapaLaDama("6k1/p7/8/8/4q3/8/8/4R1K1 b - - 0 1", { from: "a7", to: "a6", piece: "p", color: "b" }), null);
  /* la dama que se mueve sola no entra: su riesgo lo cuenta el cambio */
  assert.equal(A.destapaLaDama("4q1k1/8/8/8/8/8/8/4R1K1 b - - 0 1", { from: "e8", to: "e5", piece: "q", color: "b" }), null);
});
test("la captura que gana más de lo que entrega sigue contando (revisor, v0.180.1)", () => {
  /* Qd5?? exd5 Rxe8+ Kxe8: el negro gana dama y torre por su dama */
  const f = "4qk2/8/4p3/3Q4/8/8/8/4R1K1 b - - 0 1";
  assert.equal(A.quedaComible(f, "d5"), true);
  /* 9 hasta la v1.0.1; desde la v1.0.2 la cuenta ve que exd5 destapa la e
     (Rxe8+ Kxe8) y da lo neto: dama y torre por la dama, 5 */
  assert.equal(A.cambioEn(f, "d5").neto, 5);
  /* con una torre: torre + torre por la dama, todavía +1 */
  assert.equal(A.quedaComible("4qk2/8/4p3/3R4/8/8/8/4R1K1 b - - 0 1", "d5"), true);
});
test("la cuenta del cambio ve lo que deja la pieza que come (v1.0.2)", () => {
  /* Bh6 Nxh6?? Qxf6: el caballo de g8 cuidaba la dama. Y Bxf7+ Qxf7 Qxh8: la
     dama de f6 cuidaba la torre (con el rey en jaque, la cuenta de antes
     daba la torre por colgada desde antes) */
  const f = "r1b1k1nr/pppp1pQp/2n2q2/8/2B1P3/8/PPP2PPP/RNB1K2R w KQkq - 0 1";
  for (const san of ["Bh6", "Bxf7+"]) {
    const j = new Chess(f); const m = j.move(san);
    assert.equal(A.cambioEn(j.fen(), m.to).neto, 0, san);
  }
  /* lo que ya estaba colgado no es culpa de la captura: Rxe7 sigue ganando
     la dama aunque el peón de a7 esté a tiro desde antes */
  assert.equal(A.cambioEn("4r1k1/p3Q3/8/8/8/8/8/R5K1 b - - 0 1", "e7").neto, 9);
  /* y "queda comible" vuelve cuando del rival no se va nada: Nd5 exd5 y
     recapturar con la torre pierde la torre (cxd5) */
  const d5 = mirar("4k3/8/2p1p3/8/8/2N5/8/3RK3 w - - 0 1", "c3d5");
  assert.deepEqual(d5.cambio && d5.cambio.suyas, []);
  const evs = [{ cp: 0, mate: null, mejor: "e1e2", segunda: { cp: -10, mate: null } },
               { cp: 300, mate: null, mejor: "e6d5", segunda: null }];
  const fd5 = "4k3/8/2p1p3/8/8/2N5/8/3RK3 w - - 0 1";
  assert.ok(A.explicarJugada(unaFila(fd5, "Nd5", evs), null, true, null, d5).startsWith("Tu caballo queda comible en d5."));
  /* lo que se cobra afuera se nombra: Ne5 Nxe5 deja el peón de d4 (cxd4) */
  const ne5 = mirar("r1bqk2r/pppp1ppp/2n2n2/2b5/2BpP3/2P2N2/PP3PPP/RNBQK2R w KQkq - 0 6", "f3e5");
  assert.deepEqual(ne5.cambio, { pierde: 2, neto: 2, mias: ["n"], suyas: ["p"] });
  /* revisor de ajedrez: lo que ya se podía comer no se nombra entero. Ng5
     Nxg5 con bxc3 posible desde antes decía "tu caballo por un alfil" */
  const c3 = "r1bqk2r/pppp1ppp/2n5/8/2BPn3/2b2N2/PP3PPP/R1BQ1RK1 w kq - 0 9";
  for (const uci of ["f3g5", "c1g5"]) assert.deepEqual(mirar(c3, uci).cambio.suyas, [], uci);
  /* y con un solo peón, la frase solo si el motor come ahí: g4 con la dama
     colgada en d7 (el motor juega Qxd7) no dice "queda comible en g4" */
  const g4 = "1nbq1bnr/1p1Qpkp1/5p1r/7p/7P/4P3/PPPP1PP1/RNB1KBNR w KQ - 1 7";
  const og4 = mirar(g4, "g2g4");
  assert.equal(og4.cambio && og4.cambio.pierde, 1);
  const evg = rival => [{ cp: 0, mate: null, mejor: "d7c8", segunda: { cp: -10, mate: null } },
                        { cp: 1500, mate: null, mejor: rival, segunda: null }];
  assert.ok(!A.explicarJugada(unaFila(g4, "g4", evg("d8d7")), null, true, null, og4).includes("g4"));
  assert.ok(A.explicarJugada(unaFila(g4, "g4", evg("h5g4")), null, true, null, og4).startsWith("Tu peón queda comible en g4."));
});

test("quedaComible: no lo es si toda captura queda recapturada", () => {
  /* peón blanco en d5 defendido por peón en c4; el peón negro en e6 que lo coma
     queda recapturado, así que no cuenta como comible */
  assert.equal(A.quedaComible("4k3/8/4p3/3P4/2P5/8/8/4K3 b - - 0 1", "d5"), false);
});

/* --- evaluación --- */

test("winPct es monótona y simétrica en cero", () => {
  assert.equal(Math.round(A.winPct(0)), 50);
  assert.ok(A.winPct(100) > A.winPct(0));
  assert.ok(A.winPct(-100) < A.winPct(0));
  assert.ok(Math.abs(A.winPct(300) + A.winPct(-300) - 100) < 1e-9);
});

test("aBlancas invierte el signo cuando juegan las negras", () => {
  assert.equal(A.aBlancas({ cp: 120 }, "w"), 120);
  assert.equal(A.aBlancas({ cp: 120 }, "b"), -120);
});

test("mediana con cantidad par promedia los dos del medio", () => {
  assert.equal(A.mediana([1, 2, 3, 4]), 2.5);
  assert.equal(A.mediana([3, 1, 2]), 2);
});

test("dos tandas comparten un turnero sin pasarse de obreros, y la segunda arranca al agotarse la primera (v1.16)", async () => {
  /* dos obreros para dos tandas: la primera tiene una posición lenta al
     final; la segunda arranca con `alAgotar` y usa el obrero que la
     primera suelta, en vez de esperar a que termine la lenta */
  const t = A.turnero(["m1", "m2"]);
  let ocupados = 0, max = 0, segunda = null;
  const tarea = demora => async (o, x) => {
    ocupados++; max = Math.max(max, ocupados);
    await new Promise(r => setTimeout(r, demora(x)));
    ocupados--;
    return x * 10;
  };
  const orden = [];
  const primera = A.repartir([1, 2, 3], ["m1", "m2"], tarea(x => x === 3 ? 60 : 5), null, {
    turnero: t,
    alAgotar: () => { orden.push("agotada"); segunda = A.repartir([4, 5], ["m1", "m2"], tarea(() => 5), () => orden.push("avanza"), { turnero: t }); }
  });
  const r1 = await primera;
  assert.ok(segunda, "la segunda arrancó antes de que terminara la primera");
  assert.deepEqual(orden.slice(0, 1), ["agotada"]);
  assert.ok(orden.includes("avanza"), "la segunda avanzó mientras la lenta de la primera seguía");
  assert.deepEqual(r1, [10, 20, 30], "cada resultado en su lugar");
  assert.deepEqual(await segunda, [40, 50]);
  assert.ok(max <= 2, `nunca más obreros que los del turnero (llegó a ${max})`);
});

/* --- categorías --- */

test("categorizar: libro gana a todo lo demás", () => {
  assert.equal(A.categorizar({ esLibro: true, perdida: 9, oportunidad: true }), "libro");
});

test("categorizar: una pérdida grande es Grave aunque hubiera material para tomar (v0.134)", () => {
  /* Hasta la v0.133 era al revés y salía "Omisión: había Qxg3, que ganaba un
     peón" sobre una jugada que perdía 5,92 (H1 de la revisión). El mate
     soltado sigue siendo Omisión: ahí la pérdida está saturada. */
  const d = { perdida: 5, caida: 40, oportunidad: { tipo: "material" } };
  assert.equal(A.categorizar(d, "critico"), "grave");
  assert.equal(A.categorizar({ ...d, perdida: 1.5 }, "critico"), "omision");
  assert.equal(A.categorizar({ ...d, oportunidad: { tipo: "mate", n: 2 } }, "critico"), "omision");
});

test("los dos modos usan los mismos datos y solo cambian la etiqueta", () => {
  assert.ok("critico" in A.CORTES && "amigable" in A.CORTES);
  assert.notEqual(A.CORTES.critico.medida, A.CORTES.amigable.medida);
});

/* --- tabla "Por color", sacada en v18 --- */

test('no queda rastro de la tabla "Por color"', () => {
  /* Medida sobre dos jugadores (8,1 vs 5,5 y 7,1 vs 6,5 con 1.239 jugadas): es
     ruido. Si vuelve a aparecer, es que alguien la reintrodujo sin datos nuevos. */
  for (const rastro of ["mesColor", "capColor", "Por color", "Con blancas"])
    assert.ok(!html.includes(rastro), `volvió "${rastro}"`);
});

/* --- mecanismo del peón, sacado en v19 --- */

test('no queda rastro del mecanismo "casilla atacada por un peón"', () => {
  /* Era un caso particular de "dejé comible la pieza que moví" y no se sostiene
     solo. Se fue el campo, la señal, la tabla y el helper peonAtaca. */
  /* con borde de palabra (28-nov): `filaPeon`, un nombre cualquiera de la
     v1.8.1, contiene "aPeon" y la puso roja sin que el campo volviera */
  for (const rastro of ["aPeon", "peonAtaca", "atacada por un peón"])
    assert.ok(!new RegExp(`(^|[^\\wáéíóúñ])${rastro}($|[^\\wáéíóúñ])`).test(html), `volvió "${rastro}"`);
});

test("derivarFilas ya no emite el campo aPeon", () => {
  /* Sin ventana de N caracteres: se mira desde el push HASTA EL RETURN, que es
     exactamente el bloque de campos. La ventana de 400 se rompió sola en la
     v0.61 al agregar un comentario adentro del push, sin que hubiera nada mal;
     es el mismo fallo que tuvo el chequeo 2 de estaticos.mjs con su ventana de
     200, y la lección ya estaba escrita. */
  const campos = html.slice(html.indexOf("filas.push({"),
                            html.indexOf("return { filas, apertura };"));
  assert.ok(!campos.includes("aPeon"));
  assert.ok(campos.includes("colgada"), "colgada sí tiene que seguir");
});

/* --- tabla de contrastes, v19 --- */

test("la tabla de mecanismos es de contrastes, no de filas sí/no", () => {
  assert.ok(html.includes('tablaContrastes("mesMecanismos"'));
  for (const fila of ['"No fui"', '"No la dejé"', '"Resto de las jugadas"'])
    assert.ok(!html.includes(fila), `quedó la fila ${fila}`);
});

test("toda tasa pasa por textoPct(), que le pone su margen", () => {
  /* Si alguna tabla vuelve a calcular la tasa por su cuenta, se le escapa el
     margen y queda un numero pelado que se lee como firme. */
  assert.ok(html.includes("function textoPct(f) {"));
  assert.ok(!/\bNMIN\b(?!_MEDIANA)/.test(html), "no quedan cortes por cantidad");
});

/* --- PGN sin línea en blanco entre cabeceras y jugadas, v0.40 --- */

test("normalizarPgn separa las cabeceras de las jugadas", () => {
  /* chess.js EXIGE esa línea en blanco y si falta no lee NADA: el error decía
     "no pude leer ese PGN" con las 77 jugadas legales. Caso real, reportado
     desde el celular. */
  const pegado = '[White "A"]\n[Black "B"]\n1. e4 e5 2. Nf3 *';
  assert.ok(A.normalizarPgn(pegado).includes(']\n\n1. e4'));
});

test("normalizarPgn no toca un PGN que ya está bien", () => {
  const bien = '[White "A"]\n[Black "B"]\n\n1. e4 e5 *';
  assert.equal(A.normalizarPgn(bien), bien);
});

test("normalizarPgn no se confunde con los relojes de chess.com", () => {
  /* Los PGN de chess.com traen {[%clk 0:05:00]} DENTRO de las jugadas, así que
     buscar el último "]" del texto daría un corte en el medio de la partida. */
  const conReloj = '[White "A"]\n1. e4 {[%clk 0:05:00]} 1... e5 {[%clk 0:04:58]} *';
  const salida = A.normalizarPgn(conReloj);
  assert.ok(salida.includes('[White "A"]\n\n1. e4'), salida);
  assert.ok(salida.includes('{[%clk 0:04:58]}'), "no se comió el cuerpo");
});

test("normalizarPgn aguanta un PGN sin cabeceras y saltos de Windows", () => {
  assert.equal(A.normalizarPgn("1. e4 e5 *"), "1. e4 e5 *");
  assert.ok(A.normalizarPgn('[White "A"]\r\n1. e4 *').includes(']\n\n1. e4'));
});

/* --- qué cuenta como jugada mala, v20 --- */

import T from "./extraer-tablas.mjs";

const jugada = (perdida, cat) => ({ perdida, cat });

test("esMala es el único corte que queda por cantidad", () => {
  assert.equal(T.esMala(jugada(3, "grave")), true);
  assert.equal(T.esMala(jugada(2.99, "error")), false);
  assert.equal(T.pct({ malas: 3, total: 29 }), "10.3");
  assert.equal(T.pct({ malas: 3, total: 30 }), "10.0");
  assert.equal(T.pct({ malas: 0, total: 0 }), "\u2014", "sin casos no hay porcentaje");
});

/* --- el numero flojo se marca en vez de esconderse, v0.48 --- */

test("el margen va SIEMPRE, no solo con pocos casos", () => {
  /* Habia un corte en 30 y se cayo con el mismo argumento que el guion: "3 de
     29" mostraba margen de 22,8 puntos y "3 de 30" lo escondia con 22,2. La
     misma incertidumbre y tratamiento opuesto. */
  assert.match(T.textoPct({ malas: 3, total: 30 }), /\(3\u201326\)/);
  assert.match(T.textoPct({ malas: 32, total: 320 }), /\(7\u201314\)/);
  /* y el ancho del parentesis es el semaforo: firme se ve angosto */
  const ancho = t => { const m = t.match(/\((\d+)\u2013(\d+)\)/); return +m[2] - +m[1]; };
  assert.ok(ancho(T.textoPct({ malas: 32, total: 320 })) <
            ancho(T.textoPct({ malas: 3, total: 30 })));
});

test("con pocos casos aparece el margen, no un guion", () => {
  /* 3 de 21: el rango va de 5 a 35. El guion escondia el numero y ademas no
     distinguia una fila de 21 de una de 29. */
  const t = T.textoPct({ malas: 3, total: 21 }, "rango");
  assert.match(t, /^14\u00a0%/, "entero, con espacio duro (v0.158)");
  assert.match(t, /\(5\u201335\)/);
  assert.ok(t.includes('class="rango"'));
});

test("la columna de tasas se llama Tasa, y la de reparto sigue siendo %", () => {
  /* Son dos cosas distintas: una estima una propension y la otra reparte un
     conjunto cerrado. Y un "%" solo, en una columna ancha, flotaba sin decir de
     que era. */
  /* desde la v0.157 las tablas de tasas dicen QUÉ tasa: "La mejor" y
     "Malas"; la de contrastes (Mecanismos) sigue con "Tasa" */
  assert.equal((html.match(/<th>Tasa<\/th>/g) || []).length, 1);
  assert.ok(html.includes("<th>Jugadas</th><th>La mejor</th><th>Malas</th>"));
  const rep = html.slice(html.indexOf("function tablaReparto"));
  assert.ok(rep.slice(0, rep.indexOf("\n}")).includes("<th>%</th>"),
    "el reparto no es una tasa");
});

test("el margen va en su propio renglon, o se desalinea la columna", () => {
  /* Al lado del numero, lo que se pega a la derecha de la celda es el
     parentesis: el porcentaje de esa fila queda corrido respecto de los demas,
     y el encabezado "%" termina alineado con el parentesis. Medido en el
     navegador: al lado, tres numeros terminan en x=334 y el cuarto en 299;
     abajo, los cuatro y el encabezado en 334. Lo reporto el usuario. */
  assert.match(html, /\.rango \{[^}]*display: block;/);
  /* y sin espacio entre el numero y el span: con display:block ese espacio
     abriria el renglon del parentesis con un hueco */
  assert.ok(html.includes('${enteroPct(+pct(f), f.malas, f.total)}<span class="rango">'));
  assert.ok(!T.textoPct({ malas: 3, total: 21 }, "rango").includes('% <span'));
});

test("el modo gris se fue, y con el el interruptor", () => {
  /* Se dejo configurable para decidir con la app usada. Se decidio. */
  assert.ok(!html.includes("MARCA_FLOJO"));
  assert.ok(!html.includes("marcaFlojo"));
  assert.ok(!html.includes('class="flojo"'));
  assert.equal(T.textoPct.length, 1, "textoPct ya no recibe el modo");
});

test("el margen no se sale de 0 a 100", () => {
  /* Es la razon de usar Wilson y no el margen de manual: ese, sin ningun caso
     o con todos, da tasas negativas o de mas de 100. */
  for (const [k, n] of [[0, 5], [5, 5], [0, 100], [1, 2]]) {
    const r = T.rangoWilson(k, n);
    assert.ok(r.lo >= 0 && r.hi <= 100, `${k}/${n} -> ${r.lo}..${r.hi}`);
    assert.ok(r.lo <= r.hi);
  }
});

test("mas casos, margen mas angosto", () => {
  const ancho = (k, n) => { const r = T.rangoWilson(k, n); return r.hi - r.lo; };
  assert.ok(ancho(3, 21) > ancho(14, 100));
  assert.ok(ancho(14, 100) > ancho(140, 1000));
});

test("la explicacion del margen va en las dos tablas de tasas", () => {
  /* Ahora todas las filas lo llevan, asi que la explicacion es siempre
     pertinente y no hace falta decidir si corresponde. */
  const veces = (html.match(/AYUDA_RANGO\]\);/g) || []).length;
  assert.equal(veces, 2, "tablaTasas y tablaContrastes");
  assert.ok(!html.includes("ayudaFlojos"), "ya no hace falta decidir");
});

test("la explicacion es corta", () => {
  /* Pedido del usuario: ni "podria ser 5% o 35%" ni un parrafo entero. */
  assert.ok(T.AYUDA_RANGO.length < 320, T.AYUDA_RANGO.length);
  assert.ok(T.AYUDA_RANGO.includes("centro"), "tiene que decir que el numero es el centro");
});

test("toda leyenda de tabla dice qué cuenta como mala, y lo dice arriba", () => {
  /* Se agrega sola en las dos funciones que pintan tablas, así que ninguna
     tabla nueva puede quedarse sin decirlo. Y va en el texto CORTO, no detrás
     del ?: es lo que cambia cómo se lee el número. */
  assert.ok(T.DEF_MALA.includes("3+ peones"));
  /* el regex tolera la llamada en una linea o en varias: la forma del codigo
     no es lo que esta prueba tiene que vigilar */
  const pinta = html.match(/pintarLeyenda\(idCap,[\s\S]{0,200}?\[[^\]]*\],/g) || [];
  assert.equal(pinta.length, 3, "hay tres funciones que pintan leyenda");
  const cortos = pinta.map(l => l.slice(0, l.indexOf("],")));
  assert.equal(cortos.filter(l => l.includes("DEF_MALA")).length, 2,
    "las dos tablas de tasas la llevan en el texto corto");
  /* La de reparto no: sus porcentajes no son tasas de jugadas malas. Pero tiene
     que decir su denominador igual, que es la regla §5.1. */
  const reparto = cortos.find(l => !l.includes("DEF_MALA"));
  assert.ok(reparto.includes("Sobre ${cuantas(total"), `sin denominador: ${reparto}`);
});

test("la leyenda corta se queda con el universo y el ? con el porqué", () => {
  /* El corte no es de largo. Si "compara situaciones, no jugadas" volviera
     arriba, la leyenda vuelve a ser un párrafo y nadie la lee. */
  const cuerpo = html.slice(html.indexOf("function tablaTasas"),
                            html.indexOf("function tablaTasas") + 1200);
  const corto = cuerpo.slice(cuerpo.indexOf("pintarLeyenda(idCap,"));
  assert.ok(corto.includes("[duro(DEF_MEJOR), duro(DEF_MALA)],"),
    "arriba solo qué es la mejor y qué es mala (v0.157): el alcance lo dice la cabecera, una vez");
  assert.ok(corto.includes("[texto, conTiempo ? textoTiempo(tiempo)"),
    "detrás del ?: el texto explicativo y el detalle de las cadencias");
});

test("plegar la seccion cierra tambien la ayuda", () => {
  /* El panel vive adentro de la seccion: al plegarla el texto se escondia pero
     el ? seguia pintado. Reportado desde el celular. */
  const h = html.slice(html.indexOf('details.seccion").forEach'));
  assert.ok(h.slice(0, 400).includes('addEventListener("toggle"'));
  assert.ok(h.slice(0, 400).includes('setAttribute("aria-expanded", "false")'));
  assert.ok(h.slice(0, 400).includes('classList.add("oculto")'));
});

test("el ? de cada seccion cae en la misma columna", () => {
  /* Con space-between y el chip eran cuatro elementos repartiendose el ancho.
     El titulo se lleva el sobrante y el ? queda ultimo, con su columna fija. */
  assert.ok(html.includes(".seccion > summary > .tit { flex: 1; min-width: 0; }"));
  assert.ok(!/\.seccion > summary \{[^}]*space-between/.test(html));
  const sums = [...html.matchAll(/<summary><span class="tit">.*?<\/summary>/g)];
  assert.equal(sums.length, 7, "las siete secciones envuelven su titulo (Partida por partida, v0.128)");
  for (const m of sums)
    assert.ok(m[0].indexOf("cadChip") < 0 || m[0].indexOf("cadChip") < m[0].indexOf("class=\"ayuda"),
      "el chip va con el titulo, adentro; el ? queda ultimo");
});

test("la cabecera del mes no repite lo que la pantalla ya dice", () => {
  /* Decia "El mes seleccionado:", que es lo que dice el <select> de arriba, y
     "de USUARIO", que esta en el buscador. Eran 90 caracteres con la mitad de
     eco. El detalle se fue al plegable que ya existia. */
  assert.ok(html.includes('$("capMes").textContent = origenCorto(d);'));
  assert.ok(html.includes('$("capMesDetalle").textContent = origenLargo(d) +'));
  const corto = html.slice(html.indexOf("function origenCorto"), html.indexOf("function origenLargo"));
  assert.ok(!corto.includes("El mes seleccionado"), "vuelve el eco del <select>");
  assert.ok(!corto.includes("USUARIO"), "vuelve el eco del buscador");
  assert.ok(corto.includes("afuera"), "lo que no se conto tiene que decirse igual (§5.12)");
  /* §5.3: la profundidad y el modo se dicen, desde la v1.31 en el plegable */
  assert.ok(!corto.includes("prof "), "volvió el renglón técnico arriba de los cuadros");
  assert.ok(html.includes("`Profundidad ${prof}, modo ${nombreModo()}: los números de distinta profundidad"), "§5.3");
});

test("el modo se escribe con tilde y no con el value del select", () => {
  /* El value es ASCII a proposito ("critico"): escrito crudo quedaba
     "prof 13 · critico". Se vio en una captura desde el celular. */
  assert.ok(html.includes('$("modo").value === "amigable" ? "amigable" : "crítico"'));
  assert.ok(!html.includes('modo ${$("modo").value}'), "quedo un modo crudo en una leyenda");
});

test("la cadencia no se nombra en los titulos de seccion", () => {
  /* El chip decia "Por tramo · 5 min" mientras Malas y Jugadas eran de TODAS
     las partidas: dos denominadores en la misma tabla y el titulo nombraba uno.
     Lo detecto el usuario mirando la pantalla. Desde la v0.46 la cadencia es el
     alcance de la vista entera y se dice una sola vez, en la cabecera. */
  assert.ok(!html.includes("cadChip"), "volvio el chip por seccion");
  assert.ok(!html.includes("chipCadencia"));
  /* Desde la v0.108 la dice el selector de la cadencia, al lado del mes, y la
     línea corta no la repite (es el eco que se sacó en la v0.45). */
  const corto = html.slice(html.indexOf("function origenCorto"), html.indexOf("function origenLargo"));
  assert.ok(!corto.includes("d.tiempo.cadencia.nombre"), "la cadencia vuelve a estar dos veces");
  assert.ok(html.includes("o.textContent = `${censo[i].nombre} (${censo[i].partidas})`"),
    "la cabecera tiene que decir cual es");
});

test("la barra de progreso no queda suelta al terminar de juntar todo (v0.108.1)", () => {
  /* `ocupado(false)` la esconde; un `progreso()` después la vuelve a mostrar
     vacía, como franja gris bajo "Listo". */
  const j = html.slice(html.indexOf("async function juntarTodo"), html.indexOf('$("fuente").onchange'));
  const fin = j.slice(j.lastIndexOf("ocupado(false)"));
  assert.ok(!/progreso\(/.test(fin), "la barra vuelve a aparecer después de esconderla");
});

test("la cabecera del mes dice qué mes (v0.108)", () => {
  /* Decía "Estadísticas" y "El mes seleccionado", y el mes estaba en #meses,
     arriba, fuera de la pantalla. Ahora el selector de arriba ES el mes. */
  assert.ok(!html.includes("El mes seleccionado</option>"), "volvió el select que no dice cuál");
  /* v0.109: "Estadísticas" vuelve como rótulo chico arriba del mes (Juan, la 1 de tres) */
  /* v1.10: en la compu el camino ("Análisis ›") va adentro del rótulo */
  assert.ok(/<h2 class="rotulo">(<span class="camino" id="caminoMes"><\/span>)?Estadísticas<\/h2>/.test(html), "la sección sin nombre");
  assert.ok(/#zonaMes h2\.rotulo \{[^}]*text-transform: uppercase[^}]*color: var\(--tenue\)/.test(html),
    "el rótulo es chico y tenue: el título es el mes");
  assert.ok(html.includes('aria-label="Mes de las estadísticas"'));
  const f = html.slice(html.indexOf("function pintarFuente"), html.indexOf('$("fuente").onchange'));
  assert.ok(f.indexOf('"todo"') < f.indexOf("optgroup"), "Todo lo analizado va primero");
  assert.ok(f.includes('$("meses").value'), "el mes sale del de la entrada: es el mismo estado");
  const pm = html.slice(html.indexOf("function pintarMes"));
  assert.ok(pm.indexOf("pintarFuente()") < pm.indexOf("if (!todas.length)"),
    "también sin datos tiene que decir de qué mes");
  // el nombre sale de la url de chess.com
  const nombre = new Function(html.slice(html.indexOf("const NOMBRES_MES"),
    html.indexOf("/* EL SELECTOR DEL MES DE LAS")) + "return nombreMes;")();
  assert.equal(nombre("https://api.chess.com/pub/player/x/games/2026/10"), "Octubre 2026");
  assert.equal(nombre("https://api.chess.com/pub/player/x/games/2025/09"), "Septiembre 2025");
});

test("el ? no pliega la sección al tocarlo", () => {
  /* El botón vive dentro del <summary>: sin preventDefault, tocarlo cierra
     justo lo que se quiere leer. Pasó al probarlo. */
  const h = html.slice(html.indexOf('e.target.closest("button.ayuda")'));
  assert.ok(h.slice(0, 300).includes("e.preventDefault()"));
  assert.ok(h.slice(0, 600).includes("sec.open = true"),
    "si la sección está cerrada, el texto se mostraría donde no se ve");
});

test("cada tabla con leyenda tiene su ?", () => {
  /* Las cuatro de abajo todavia no: no cuelgan de un <summary> —capMes y
     capMesDetalle son la cabecera del mes, capResumen y capBanco son del banco
     de pruebas— asi que el ? no tiene de donde agarrarse y necesitan su propia
     decision de diseno. Esta lista es la deuda, escrita: si aparece una tabla
     nueva sin ?, esto falla. */
  const PENDIENTES = ["capMes", "capMesDetalle", "capResumen", "capBanco"];
  /* capMes y capMesDetalle ya no son deuda: son el par corto/largo del plegable
     "Cómo se leen estos números", que el usuario eligió dejar como esta (v0.45).
     Siguen en la lista porque no tienen ? y la comprobacion mira eso. */
  const caps = [...html.matchAll(/<p class="cap" id="(\w+)">/g)].map(m => m[1]);
  const botones = [...html.matchAll(/data-ayuda="(\w+)"/g)].map(m => m[1]);
  assert.deepEqual(caps.filter(c => !botones.includes(c) && !PENDIENTES.includes(c)), [],
    "hay una leyenda de tabla sin boton de ayuda");
  assert.deepEqual(PENDIENTES.filter(c => !caps.includes(c)), [],
    "un pendiente ya no existe: sacalo de la lista");
});

test("el desglose concilia la columna Malas con las categorías del resumen", () => {
  const todas = [
    ...Array(4).fill(0).map(() => jugada(5, "grave")),
    ...Array(2).fill(0).map(() => jugada(5, "omision")),
    jugada(5, "libro"),
    jugada(5, "bien"),          // modo amigable: mala pero etiquetada bien
    jugada(1.5, "omision"),     // omisión que no es mala
    jugada(0.2, "mejor"),
  ];
  const t = T.textoDesglose(todas);
  assert.ok(t.includes("De las 8 jugadas malas"), t);
  assert.ok(t.includes('4 como "Error grave"'), t);
  assert.ok(t.includes('2 como "Omisión"'), t);
  assert.ok(t.includes('1 como "Libro"'), t);
  assert.ok(t.includes("1 con otra etiqueta"), t);
  assert.ok(t.includes('Otra jugada figura en "Omisión" sin ser mala'), t);
});

test("sin jugadas malas el desglose no dice nada", () => {
  assert.equal(T.textoDesglose([jugada(0.2, "mejor")]), "");
});

/* --- ganadas, empatadas y perdidas, v0.39 --- */

test("el resultado se lee desde el lado del usuario", () => {
  const gana = (quien) => ({ white: { result: quien === "w" ? "win" : "resigned" },
                             black: { result: quien === "b" ? "win" : "resigned" } });
  assert.equal(T.resultadoDeLado("w", gana("w")), "gane");
  assert.equal(T.resultadoDeLado("b", gana("w")), "perdi");
  assert.equal(T.resultadoDeLado("b", gana("b")), "gane");
  assert.equal(T.resultadoDeLado("w", gana("b")), "perdi");
});

test("sin ganador es empate, cualquiera sea el motivo", () => {
  for (const motivo of ["agreed", "repetition", "stalemate", "insufficient", "50move"])
    assert.equal(T.resultadoDeLado("w", { white: { result: motivo }, black: { result: motivo } }),
      "empate", motivo);
});

test("sin meta cae al encabezado Result del PGN", () => {
  /* una partida pegada a mano no tiene el JSON de chess.com */
  assert.equal(T.resultadoDeLado("b", null, { Result: "0-1" }), "gane");
  assert.equal(T.resultadoDeLado("b", null, { Result: "1-0" }), "perdi");
  assert.equal(T.resultadoDeLado("w", null, { Result: "1/2-1/2" }), "empate");
});

test("no saber el resultado no es empatar", () => {
  /* Contar un desconocido como tablas sería inventar un resultado. Pasa con una
     partida sin terminar, y con una en la que no se sabe de qué lado jugaba. */
  assert.equal(T.resultadoDeLado("w", null, { Result: "*" }), null);
  assert.equal(T.resultadoDeLado("w", null, {}), null);
  assert.equal(T.resultadoDeLado(null, { white: { result: "win" }, black: { result: "resigned" } }), null);
  const c = T.contarResultados(["gane", "empate", null, "perdi", null]);
  assert.deepEqual(c, { gane: 1, empate: 1, perdi: 1, sinDato: 2, ajenas: 0 });
  /* donde tu usuario no figura hay resultado, pero no desde tu lado: va aparte y no
     como "sin resultado conocido" (v1.31) */
  const a = T.contarResultados(["gane", "ajena", null]);
  assert.deepEqual(a, { gane: 1, empate: 0, perdi: 0, sinDato: 1, ajenas: 1 });
  assert.equal(T.textoMarcador(a), "1 ganada · 0 tablas · 0 perdidas · 1 sin resultado conocido · 1 sin tu usuario");
  assert.equal(T.textoMarcador(T.contarResultados(["ajena", "ajena"])), "2 sin tu usuario");
});

test("el historial se cuenta sobre las mismas partidas que los promedios", () => {
  /* Si el historial contara las asistidas y los promedios no, habría dos
     totales distintos para lo mismo. En "todo lo analizado" las asistidas ni
     se guardan, así que la única opción coherente es excluirlas en los dos. */
  assert.ok(html.includes("const conMias = limpias.filter(r => filasDelUsuario(r).length)"));
  /* desde la v0.47 viaja el desenlace entero —resultado y motivo— porque son
     el mismo dato y se calculan de la misma partida */
  assert.ok(html.includes("conMias.map(r => desenlace(ladoDelUsuario(r), r.meta, r.cab))"));
});

/* --- el marcador del listado del mes, v0.42 --- */

test("el lado se saca del JSON del mes, sin importar mayúsculas", () => {
  const g = { white: { username: "JuanGonzalez99" }, black: { username: "Rival" } };
  assert.equal(T.ladoEnJuego(g, "juangonzalez99"), "w");
  assert.equal(T.ladoEnJuego(g, "RIVAL"), "b");
});

test("si el usuario no juega la partida, no hay lado", () => {
  /* y sin lado resultadoDeLado devuelve null, que es "no se sabe" y no "empate" */
  const g = { white: { username: "uno" }, black: { username: "otro" } };
  assert.equal(T.ladoEnJuego(g, "tercero"), null);
  assert.equal(T.ladoEnJuego(g, ""), null);
  assert.equal(T.ladoEnJuego({}, "uno"), null);
  assert.equal(T.resultadoDeLado(T.ladoEnJuego(g, "tercero"), g, null), null);
});

test("la fila y los números sacan el lado de la misma fuente", () => {
  /* revisor de ajedrez, v1.31 (arreglo de la v1.56): "un dato que sale dos
     veces se prueba donde los dos difieren". JSON "juan" y PGN "juanviejo"
     (un cambio de nombre): la fila (`ladoEnJuego` sobre el JSON) y los
     números (`ladoDelUsuario` sobre la partida armada) dicen lo mismo. */
  const ini = html.indexOf("function ladoDelUsuario(r)");
  const fin = html.indexOf("\n}\n", ini) + 3;
  const lado = new Function("USUARIO", "ladoEnJuego", html.slice(ini, fin) + "\nreturn ladoDelUsuario;")("juan", T.ladoEnJuego);
  const meta = { white: { username: "Juan" }, black: { username: "otro" } };
  const r = { meta, cab: { White: "juanviejo", Black: "otro" } };
  assert.equal(lado(r), T.ladoEnJuego(meta, "juan"));
  assert.equal(lado(r), "w");
  /* y al revés: el PGN dice que es él y el JSON no, manda el JSON */
  assert.equal(lado({ meta: { white: { username: "x" }, black: { username: "y" } }, cab: { White: "juan" } }), null);
  /* una partida pegada, sin JSON, sigue con el PGN */
  assert.equal(lado({ cab: { White: "otro", Black: "Juan".toLowerCase() } }), "b");
});

test("ningún lugar decide el lado comparando el PGN con el usuario por su cuenta", () => {
  /* revisor de ajedrez, v1.56.1 (causa B): el arreglo de las dos fuentes
     dejó una tercera, el giro del tablero (`GIRADO`), que leía `cab.Black`
     del PGN en tres lugares. Fuera de `ladoDelUsuario`, ninguna comparación
     de `cab.White`/`cab.Black` contra `USUARIO`. Atrapa el giro, una
     cabecera y toda copia futura. */
  const ini = html.indexOf("function ladoDelUsuario(r)");
  const fin = html.indexOf("\n}\n", ini) + 3;
  const resto = html.slice(0, ini) + html.slice(fin);
  const malas = resto.split("\n").filter(l => /cab\.(White|Black)/.test(l) && /USUARIO/.test(l)).map(l => l.trim());
  assert.deepEqual(malas, []);
});

test("el marcador se escribe en palabras, en singular y en plural", () => {
  assert.equal(T.textoMarcador({ gane: 7, empate: 3, perdi: 5, sinDato: 0 }),
    "7 ganadas · 3 tablas · 5 perdidas");
  assert.equal(T.textoMarcador({ gane: 1, empate: 1, perdi: 1, sinDato: 0 }),
    "1 ganada · 1 tablas · 1 perdida");
});

test("las partidas sin resultado conocido se nombran, no se callan", () => {
  /* §5.12: callarlas deja creyendo que se contaron y dieron cero. */
  assert.equal(T.textoMarcador({ gane: 2, empate: 0, perdi: 1, sinDato: 1 }),
    "2 ganadas · 0 tablas · 1 perdida · 1 sin resultado conocido");
  assert.equal(T.textoMarcador({ gane: 0, empate: 0, perdi: 0, sinDato: 2 }),
    "2 sin resultado conocido");
});

test("sin ninguna partida el marcador no dice nada", () => {
  assert.equal(T.textoMarcador(T.contarResultados([])), "");
});

test("toda analizada del mes entra en los números o se cuenta afuera (v1.31)", () => {
  /* §5.12, contra la causa y no contra el caso: el revisor de ajedrez encontró
     que las analizadas sin jugadas tuyas (tu usuario no figura, o no llegaste
     a mover) se tiraban sin decirlo. Se corre delMesBruto de verdad sobre un
     mes con una de cada clase, y lo que entra más lo que se cuenta afuera
     tiene que dar todas: cualquier filtro nuevo que se sume a `conMias` sin
     contarlo rompe esto. */
  const ini = html.indexOf("function delMesBruto()");
  const fin = html.indexOf("\n}\n", ini) + 3;
  const resultados = [
    { cab: { White: "yo", Black: "otro" }, filas: [{ turno: "w" }, { turno: "b" }] },
    { cab: { White: "yo", Black: "entrenador" }, filas: [{ turno: "w" }] },
    { cab: { White: "fulano", Black: "mengano" }, filas: [{ turno: "w" }] },
    { cab: { White: "otro", Black: "yo" }, filas: [{ turno: "w" }] },
  ];
  const lado = r => r.cab.White === "yo" ? "w" : r.cab.Black === "yo" ? "b" : null;
  const delMesBruto = new Function("MES", "esAsistida", "filasDelUsuario", "tieneReloj", "desenlace", "ladoDelUsuario",
    html.slice(ini, fin) + "\nreturn delMesBruto;")(
    { resultados }, r => r.cab.Black === "entrenador",
    r => lado(r) ? r.filas.filter(x => x.turno === lado(r)) : [], () => false, () => ({ res: null }), lado);
  const b = delMesBruto();
  assert.equal(b.porPartida.length, 1);
  assert.equal(b.porPartida.length + b.asistidas + b.sinMias, resultados.length,
    "una analizada no entra en los números ni se cuenta afuera");
  const corto = html.slice(html.indexOf("function origenCorto"), html.indexOf("function origenLargo"));
  assert.ok(corto.includes("(d.sinMias || 0)"), "las sin jugadas tuyas no suman a afuera");
});

test("los dos marcadores usan las mismas palabras y dicen de qué partidas hablan", () => {
  /* Si cada uno escribiera su texto, se irían separando. Y como cuentan
     partidas distintas —el listado todas las del mes, la vista Mes solo las
     analizadas y sin asistencia— el del listado lleva su denominador (§5.1). */
  /* desde la v1.31 el del Mes también lleva las partidas adelante: salieron
     del renglón técnico, y es el mismo formato que el del inicio */
  assert.ok(html.includes('const marcadorMes = textoRecuento(porPartida.length, d.marcador);'));
  /* desde la v0.120 el del inicio es un renglón: "40 partidas · " y el marcador */
  assert.ok(html.includes('const resto = textoMarcador(m);'));
  assert.ok(html.includes('return cuantas(n, "partida", "partidas") + (resto ?'));
});

test("el marcador del listado no necesita análisis", () => {
  /* Sale del JSON que ya se descargó. Si alguna vez pasara por MES o por la
     caché, dejaría de verse antes de analizar, que es todo el punto. */
  const bloque = html.slice(html.indexOf("async function cargarMes"),
                            html.indexOf("function textoRecuento"));
  assert.ok(bloque.includes("return l || !USUARIO ? resultadoDeLado(l, g, null) : \"ajena\";"));
  assert.ok(!/\bMES\.|cache\./.test(bloque));
});

/* --- el reloj, v0.43 --- */

test("la cadencia sale del TimeControl, y la correspondencia no cuenta", () => {
  assert.deepEqual(A.leerCadencia({ TimeControl: "300" }),
    { tc: "300", base: 300, inc: 0, clave: "300+0", nombre: "5 min" });
  assert.deepEqual(A.leerCadencia({ TimeControl: "180+2" }),
    { tc: "180+2", base: 180, inc: 2, clave: "180+2", nombre: "3 | 2" });
  /* "1/259200" es una partida por correspondencia: el reloj no mide lo mismo */
  assert.equal(A.leerCadencia({ TimeControl: "1/259200" }), null);
  assert.equal(A.leerCadencia({ TimeControl: "-" }), null);
  assert.equal(A.leerCadencia({}), null);
});

test("la clave distingue 3 min de 5 min, y no se parte por como esta escrita", () => {
  /* "blitz" mete a los dos en la misma bolsa y son casi el doble uno del otro:
     si esto se compara por time_class, los segundos dejan de significar. */
  assert.notEqual(A.leerCadencia({ TimeControl: "180" }).clave,
                  A.leerCadencia({ TimeControl: "300" }).clave);
  /* y al reves: "300" y "300+0" son la misma cadencia escrita de dos maneras */
  assert.equal(A.leerCadencia({ TimeControl: "300" }).clave,
               A.leerCadencia({ TimeControl: "300+0" }).clave);
});

test("el nombre que se muestra es el de chess.com, no la notacion exacta", () => {
  /* Decision del usuario: "5+0" no lo entiende un aficionado. */
  assert.equal(A.leerCadencia({ TimeControl: "300" }).nombre, "5 min");
  assert.equal(A.leerCadencia({ TimeControl: "600" }).nombre, "10 min");
  /* con incremento no se puede decir "3 min": perderia el incremento */
  assert.equal(A.leerCadencia({ TimeControl: "180+2" }).nombre, "3 | 2");
  assert.equal(A.leerCadencia({ TimeControl: "30" }).nombre, "30 seg");
});

test("los segundos salen de restar relojes, con el incremento", () => {
  const pgn = '[White "a"]\n[Black "b"]\n[TimeControl "300+2"]\n\n' +
    "1. e4 {[%clk 0:05:00]} e5 {[%clk 0:04:52]} 2. Nf3 {[%clk 0:04:55]} Nc6 {[%clk 0:04:50]}";
  const { tiempos } = A.prepararPartida(pgn);
  /* blancas: 300 -> 300, el reloj intacto de la primera no se midió (null,
     v1.11.1); negras: 300 -> 292, 8 + 2 de incremento = 10 */
  assert.deepEqual(tiempos, [null, 10, 7, 4]);
});

test("sin reloj los segundos son null, que no es cero", () => {
  /* §5.12: cero diria que se penso al instante; null dice que no se midio. */
  const pgn = '[White "a"]\n[Black "b"]\n[TimeControl "300"]\n\n1. e4 e5 2. Nf3';
  assert.deepEqual(A.prepararPartida(pgn).tiempos, [null, null, null]);
});

test("un reloj que sube no da un gasto negativo", () => {
  /* Los relojes de chess.com vienen redondeados y a veces el resto da abajo de
     cero. Eso es ruido, no que se haya ganado tiempo. */
  const pgn = '[White "a"]\n[Black "b"]\n[TimeControl "300"]\n\n' +
    "1. e4 {[%clk 0:04:58]} e5 {[%clk 0:04:59]} 2. Nf3 {[%clk 0:04:59]} Nc6 {[%clk 0:04:57]}";
  assert.deepEqual(A.prepararPartida(pgn).tiempos, [2, 1, 0, 2]);
});

test("la primera de cada lado con el reloj intacto no se midió", () => {
  /* §4duotrigies: chess.com escribe el reloj inicial en la primera de cada
     uno, y la resta daba "0s" aunque se hubiera pensado. Null, no cero; y
     solo la primera: después, un reloj por encima del inicial (incremento
     acumulado) se mide igual. Las negras empiezan en una posición propia
     (FEN), así que la primera de cada lado no es la jugada 1 de la lista. */
  const sin = '[White "a"]\n[Black "b"]\n[TimeControl "60+5"]\n\n' +
    "1. e4 {[%clk 0:01:05]} e5 {[%clk 0:01:00]} 2. Nf3 {[%clk 0:01:08]} Nc6 {[%clk 0:00:58]}";
  assert.deepEqual(A.prepararPartida(sin).tiempos, [null, null, 2, 7]);
  const bajo = '[White "a"]\n[Black "b"]\n[TimeControl "60"]\n\n' +
    "1. e4 {[%clk 0:00:57]} e5 {[%clk 0:01:00]}";
  assert.deepEqual(A.prepararPartida(bajo).tiempos, [3, null], "si el reloj ya bajó, se midió");
  const fen = '[White "a"]\n[Black "b"]\n[TimeControl "60"]\n[SetUp "1"]\n' +
    '[FEN "4k3/8/8/8/8/8/4P3/4K3 b - - 0 1"]\n\n' +
    "1... Kd7 {[%clk 0:01:00]} 2. e4 {[%clk 0:01:00]} Kc6 {[%clk 0:00:55]}";
  assert.deepEqual(A.prepararPartida(fen).tiempos, [null, null, 5]);
});

test("con reloj es que el PGN trae %clk, aunque no se haya medido nada", () => {
  /* revisor de ajedrez, v1.11.1: con una jugada por lado los dos relojes
     están intactos y todo da null ("no se midió"), pero la partida SÍ trae
     reloj: el cuadrito tiene que decir "sin medir" y el Mes no puede
     contarla entre las que no traen reloj. Un solo predicado, `tieneReloj`,
     para la tarjeta, la planilla y el Mes. */
  const una = '[White "a"]\n[Black "b"]\n[TimeControl "180"]\n\n' +
    "1. e4 {[%clk 0:03:00]} e5 {[%clk 0:03:00]}";
  const p = A.prepararPartida(una);
  assert.deepEqual(p.tiempos, [null, null]);
  assert.equal(p.reloj, true);
  assert.equal(A.tieneReloj(p), true);
  /* sin %clk, aunque haya cadencia */
  const sin = A.prepararPartida('[White "a"]\n[Black "b"]\n[TimeControl "300"]\n\n1. e4 e5 2. Nf3');
  assert.equal(sin.reloj, false);
  assert.equal(A.tieneReloj(sin), false);
  /* con %clk pero sin cadencia que permita restar (daily): hoy, sin reloj.
     Literal a propósito (revisor de ajedrez, v1.23.1): la versión anterior
     comparaba contra el mismo código y pasaba con cualquiera. Cuando se
     arregle "La daily dice «sin reloj»" (Arreglos), cambia acá. */
  const daily = A.prepararPartida('[White "a"]\n[Black "b"]\n[TimeControl "1/86400"]\n\n' +
    "1. e4 {[%clk 23:59:00]} e5 {[%clk 23:00:00]}");
  assert.equal(daily.reloj, false);
  assert.equal(A.tieneReloj(daily), false);
  /* desde la v1.53 el cuadrito dice "diaria", no "sin reloj" (literal) */
  assert.equal(A.sinRelojDice(daily), "diaria");
  /* desde una posición, la primera del que mueve con su reloj intacto */
  const fen = A.prepararPartida('[White "a"]\n[Black "b"]\n[TimeControl "60"]\n[SetUp "1"]\n' +
    '[FEN "4k3/8/8/8/8/8/4P3/4K3 b - - 0 1"]\n\n1... Kd7 {[%clk 0:01:00]}');
  assert.deepEqual(fen.tiempos, [null]);
  assert.equal(A.tieneReloj(fen), true);
  /* un objeto sin `reloj` (armado antes de la v1.23.1) cae a la cuenta vieja */
  assert.equal(A.tieneReloj({ tiempos: [null, 3] }), true);
  assert.equal(A.tieneReloj({ tiempos: [null, null] }), false);
  assert.equal(A.tieneReloj(null), false);
});

test("las filas llevan el segundo de su jugada", () => {
  const pgn = '[White "a"]\n[Black "b"]\n[TimeControl "300"]\n\n' +
    "1. e4 {[%clk 0:04:58]} e5 {[%clk 0:04:55]}";
  const { jugadas, fens, tiempos } = A.prepararPartida(pgn);
  const evs = fens.map(() => ({ cp: 0, mate: null, mejor: "a2a3", segunda: null }));
  const { filas } = A.derivarFilas(jugadas, fens, evs, { pos: new Set(), nombres: {} },
                                   0, "critico", tiempos);
  assert.deepEqual(filas.map(f => f.seg), [2, 5]);
});

test("el segundo viaja en la fila flaca", () => {
  /* Si no, "todo lo analizado" perderia la columna sin decir por que. */
  assert.ok(html.includes('"tomoConOtra", "comioIgual", "seg"'));
});

/* --- desglose de desenlaces, v0.47 --- */

const meta = (w, b) => ({ white: { result: w }, black: { result: b } });

test("el motivo lo escribe el que no gano", () => {
  /* chess.com le pone "win" al ganador y el detalle al otro: para una ganada
     hay que mirar el campo del RIVAL y para una perdida el propio. */
  assert.deepEqual(T.desenlace("w", meta("win", "checkmated")),
    { res: "gane", motivo: "mate" });
  assert.deepEqual(T.desenlace("b", meta("win", "checkmated")),
    { res: "perdi", motivo: "mate" });
  assert.deepEqual(T.desenlace("b", meta("timeout", "win")),
    { res: "gane", motivo: "tiempo" });
});

test("en las tablas los dos lados traen el mismo motivo", () => {
  assert.deepEqual(T.desenlace("w", meta("repetition", "repetition")),
    { res: "empate", motivo: "repetición" });
  assert.deepEqual(T.desenlace("b", meta("agreed", "agreed")),
    { res: "empate", motivo: "acuerdo" });
});

test("un motivo que la API sume manana no se descarta", () => {
  /* §5.12: descartarlo dejaria creyendo que se conto y dio cero. */
  const d = T.desenlace("w", meta("win", "loquesea"));
  assert.equal(d.res, "gane");
  assert.equal(d.motivo, "otro motivo");
});

test("sin saber el resultado no hay motivo", () => {
  assert.deepEqual(T.desenlace(null, meta("win", "resigned")), { res: null, motivo: null });
  /* un PGN pegado a mano no trae el JSON: hay resultado pero no motivo */
  assert.deepEqual(T.desenlace("w", null, { Result: "1-0" }), { res: "gane", motivo: null });
});

test("las filas se agrupan por resultado y dentro por cantidad", () => {
  /* Agrupadas y no todas por cantidad: se barre con el ojo "como gano" y
     "como pierdo" sin leer fila por fila. */
  const d = (res, motivo) => ({ res, motivo });
  const filas = T.filasDesenlace([
    d("perdi", "tiempo"), d("gane", "mate"), d("perdi", "mate"),
    d("gane", "abandono"), d("gane", "abandono"), d("perdi", "tiempo"),
    d("empate", "acuerdo"),
  ]);
  assert.deepEqual(filas.map(f => f.nombre), [
    "Gané por abandono", "Gané por mate", "Empaté por acuerdo",
    "Perdí por tiempo", "Perdí por mate",
  ]);
  assert.deepEqual(filas.map(f => f.total), [2, 1, 1, 2, 1]);
});

test("las partidas sin resultado conocido no inventan una fila", () => {
  assert.deepEqual(T.filasDesenlace([{ res: null, motivo: null }]), []);
  assert.deepEqual(T.filasDesenlace([]), []);
});

test("el desglose no lleva columna de malas", () => {
  /* Reparte PARTIDAS y no jugadas: una columna vacia ahi se leeria como
     "cero malas", que seria falso. */
  const f = html.slice(html.indexOf("function tablaReparto"));
  assert.ok(f.slice(0, 2000).includes("const conMalas = filas.some(f => f.malas != null)"));
  const filas = T.filasDesenlace([{ res: "gane", motivo: "mate" }]);
  assert.equal(filas[0].malas, null);
});

test("el desglose reparte partidas y no situaciones", () => {
  /* Decia "Sobre 5 situaciones" arriba de un desglose de partidas. Se vio al
     probarlo en el navegador. */
  assert.ok(html.includes('filasDesenlace(d.desenlaces), "Desenlace", ["partida", "partidas"]'));
  const f = html.slice(html.indexOf("function tablaReparto"));
  assert.ok(f.slice(0, 800).includes('unidad = ["situación", "situaciones"]'),
    "las otras tablas de reparto siguen hablando de situaciones");
});

test("el desglose y el marcador cuentan las mismas partidas", () => {
  /* Si no, la suma de las filas no daria el "8 ganadas · 1 empatada · 5
     perdidas" de arriba y no habria forma de saber cual esta mal. */
  const d = html.slice(html.indexOf("function datosDeTablas"), html.indexOf("function deTodoBruto"));
  assert.ok(d.includes("desenlaces: idx.map(i => bruto.desenlaces[i])"));
  assert.ok(d.includes("contarResultados(idx.map(i => bruto.desenlaces[i].res))"));
});

/* --- la cadencia como alcance de la vista, v0.43 y v0.46 --- */

const cad = (clave, nombre) => ({ clave, nombre });
const P = n => Array.from({ length: n }, () => ({ seg: 10 }));

test("el censo cuenta partidas por cadencia, de mayor a menor", () => {
  const c = T.censoCadencias(
    [cad("300+0", "5 min"), cad("600+0", "10 min"), cad("300+0", "5 min")],
    [P(2), P(3), P(2)]);
  assert.deepEqual(c, [
    { clave: "300+0", nombre: "5 min", partidas: 2, jugadas: 4 },
    { clave: "600+0", nombre: "10 min", partidas: 1, jugadas: 3 },
  ]);
});

test("de N meses cuenta solo los meses con partidas de la cadencia elegida", () => {
  /* Arreglos, revisor de ajedrez (v1.31): tres meses barridos, la de 10 min
     solo en dos; con 10 min elegido, "de 2 meses" y el rango de esos dos */
  const mesesDe = ["2026-09", "2026-10", "2026-10", "2026-11"];
  const cads = [cad("600+0", "10 min"), cad("300+0", "5 min"), cad("300+0", "5 min"), cad("600+0", "10 min")];
  const { idx } = T.elegidasDeCadencia(cads, [P(1), P(1), P(1), P(1)], "600+0");
  assert.deepEqual(idx, [0, 3]);
  assert.deepEqual(T.mesesDeLasElegidas(mesesDe, idx), { meses: 2, desde: "2026-09", hasta: "2026-11" });
  assert.deepEqual(T.mesesDeLasElegidas(mesesDe, T.elegidasDeCadencia(cads, [P(1), P(1), P(1), P(1)], "300+0").idx),
    { meses: 1, desde: "2026-10", hasta: "2026-10" });
  assert.deepEqual(T.mesesDeLasElegidas(mesesDe, [1, 2]), { meses: 1, desde: "2026-10", hasta: "2026-10" });
  assert.deepEqual(T.mesesDeLasElegidas(mesesDe, []), { meses: 0, desde: null, hasta: null });
  /* y la pantalla lo lee de ahí, no del barrido entero */
  const corto = html.slice(html.indexOf("function origenCorto"), html.indexOf("function origenLargo"));
  assert.ok(!corto.includes("TODO.meses") && corto.includes("d.meses"));
});

test("empatadas en partidas gana la que tiene mas jugadas", () => {
  /* Si no, el orden depende de en que orden vinieron las partidas, y la vista
     cambiaria de alcance sola al reanalizar. */
  const c = T.censoCadencias([cad("300+0", "5 min"), cad("600+0", "10 min")], [P(1), P(9)]);
  assert.equal(c[0].nombre, "10 min");
});

test("las partidas sin cadencia no entran al censo", () => {
  /* Las de correspondencia: el reloj no mide lo mismo ni de lejos. */
  const c = T.censoCadencias([cad("300+0", "5 min"), null], [P(1), P(1)]);
  assert.equal(c.length, 1);
  assert.equal(c[0].partidas, 1);
});

test("manda la pedida, y si no esta la que mas partidas tiene", () => {
  const censo = T.censoCadencias(
    [cad("300+0", "5 min"), cad("300+0", "5 min"), cad("600+0", "10 min")],
    [P(1), P(1), P(1)]);
  assert.equal(T.elegirCadencia(censo, null).nombre, "5 min");
  assert.equal(T.elegirCadencia(censo, "600+0").nombre, "10 min");
  /* cambiar de mes puede dejar sin partidas a la elegida: se cae a la
     dominante en vez de mostrar una vista vacia */
  assert.equal(T.elegirCadencia(censo, "60+0").nombre, "5 min");
  assert.equal(T.elegirCadencia([], "300+0"), null);
});

test("la vista se filtra UNA vez y todo sale del mismo subconjunto", () => {
  /* El error de la v0.43: las filas se filtraban por cadencia y el historial
     no, asi que "Malas" y "Seg." hablaban de universos distintos. Ahora se
     eligen los indices y de ahi salen filas, historial y denominadores. */
  const d = html.slice(html.indexOf("function datosDeTablas"), html.indexOf("function deTodoBruto"));
  /* desde la v1.60.1 los índices salen de una función pura, probada con datos */
  assert.ok(d.includes("const { censo, cad, idx } = elegidasDeCadencia(bruto.cadencias, bruto.porPartida, CADENCIA)"));
  assert.ok(d.includes("mesesDeLasElegidas(bruto.mesesDe, idx)"), "y los meses, de los mismos índices");
  assert.ok(d.includes("idx.map(i => bruto.porPartida[i])"));
  assert.ok(d.includes("contarResultados(idx.map(i => bruto.desenlaces[i].res))"),
    "el historial tiene que salir de los MISMOS indices que las filas");
  assert.ok(d.includes("desenlaces: idx.map(i => bruto.desenlaces[i])"),
    "y el desglose de motivos tambien");
});

test("el selector se llena con lo que hay y se bloquea con una sola", () => {
  const f = html.slice(html.indexOf("function pintarSelectorCadencia"));
  assert.ok(f.slice(0, 900).includes("sel.disabled = censo.length < 2"));
  assert.ok(f.slice(0, 900).includes("censo.map(c =>"), "las opciones salen del censo");
});

test("cambiar de cadencia no rehace el analisis", () => {
  /* Las filas ya estan: lo unico que cambia es cuales entran. Si esto llamara
     al motor, cambiar de cadencia costaria una corrida entera. */
  const h = html.slice(html.indexOf('$("cadencia").onchange'));
  const cuerpo = h.slice(0, h.indexOf("});"));
  assert.ok(cuerpo.includes("pintarMes("));
  assert.ok(!/analizar|evaluarPosiciones|derivarFilas/.test(cuerpo));
});

test("la cabecera no dice 1 partidas", () => {
  /* Con una sola partida de una cadencia queda "10 min · 1 partidas". Se vio al
     probarlo. El helper de singular ya existia desde la v0.42. */
  const corto = html.slice(html.indexOf("function origenCorto"), html.indexOf("function origenLargo"));
  assert.ok(corto.includes('cuantas(afuera, "partida", "partidas")'));
  /* las partidas, desde la v1.31 en el marcador, como el recuento del inicio */
  assert.ok(html.includes("const marcadorMes = textoRecuento(porPartida.length, d.marcador);"));
  assert.ok(!/\$\{[^}]*\.length\} partidas/.test(corto), "volvio el plural fijo");
});

test("la cabecera dice cuantas partidas quedaron afuera, y por que", () => {
  /* §5.12: filtrar por cadencia esconde partidas; que se escondieron va arriba
     y el motivo puede plegarse. */
  const corto = html.slice(html.indexOf("function origenCorto"), html.indexOf("function origenLargo"));
  assert.ok(corto.includes("d.otraCadencia"), "las de otra cadencia cuentan como afuera");
  const largo = html.slice(html.indexOf("function origenLargo"), html.indexOf("function origenLargo") + 1600);
  assert.ok(largo.includes("Quedaron afuera"));
  assert.ok(largo.includes("correspondencia"), "las daily tambien hay que nombrarlas");
});

test("la mediana tiene su propio piso, y es el unico que queda", () => {
  /* Los porcentajes ya no tienen corte. El de la mediana sobrevive porque una
     mediana de dos valores es un valor suelto disfrazado de resumen. */
  const fs = n => Array.from({ length: n }, () => ({ seg: 4, perdida: 0 }));
  assert.equal(T.NMIN, undefined, "NMIN se fue con el corte de los porcentajes");
  assert.equal(T.tasa(fs(T.NMIN_MEDIANA - 1), "x").seg, null);
  assert.equal(T.tasa(fs(T.NMIN_MEDIANA), "x").seg, 4);
  assert.equal(T.tasa(fs(10), "x").seg, 4, "10 tiempos ya son una mediana");
});

test("las tablas de reparto no tienen minimo", () => {
  /* El porcentaje ahi es composicion de un conjunto cerrado: el denominador ES
     la poblacion, no una muestra. No hay nada que estimar. */
  const f = html.slice(html.indexOf("function tablaReparto"));
  const cuerpo = f.slice(0, f.indexOf("\n}"));
  assert.ok(!cuerpo.includes("NMIN"), "volvio el minimo a una tabla de reparto");
  assert.ok(cuerpo.includes("total ? enteroPct(100 * f.total / total"));
  assert.ok(cuerpo.includes("enteroPct("),
    "el signo va igual que en las tablas de tasas: la misma función (v0.158)");
});

test("el universo de tiempo llega a las tablas que lo muestran", () => {
  /* Se rompió de verdad: las tablas se arman en pintarDetalle, que no tenía el
     dato, y quedó un `d.tiempo` sobre una `d` que ahí no existe. Las pruebas de
     unidad no lo vieron porque solo se rompe al pintar. */
  assert.ok(html.includes("function pintarDetalle(todas, porPartida, tiempo)"));
  assert.ok(html.includes("pintarDetalle(todas, porPartida, d.tiempo)"));
  const cuerpo = html.slice(html.indexOf("function pintarDetalle"),
                            html.indexOf("function datosDeTablas"));
  assert.ok(!/\bd\.tiempo\b/.test(cuerpo), "pintarDetalle no tiene ninguna `d`");
});

test("los segundos tienen su propio denominador", () => {
  /* Las partidas de otra cadencia cuentan para las malas y no para el tiempo:
     si compartieran denominador, uno de los dos numeros mentiria. */
  const fs = [...Array(40)].map((_, i) => ({ seg: i < 30 ? 4 : null, perdida: 0 }));
  const t = T.tasa(fs, "x");
  assert.equal(t.total, 40);
  assert.equal(t.conSeg, 30);
  assert.equal(t.seg, 4);
});

/* --- las tres pantallas: inicio, Partida y Mes (v0.38, rehecho en la v0.110) --- */

test("solo mostrarVista prende y apaga las zonas de las pantallas", () => {
  /* Con varias pantallas, un ver() suelto en cualquier final de análisis
     las desincroniza: quedan dos visibles, o ninguna. Tiene que haber una
     sola puerta. */
  const cuerpo = html.slice(html.indexOf("function mostrarVista"),
                            html.indexOf("function fundido"));
  /* se cuenta por subcadena y no con expresión regular: el paréntesis obliga a
     escapar y es justo donde se rompe sin que nadie lo note */
  const contar = (texto, sub) => texto.split(sub).length - 1;
  for (const z of ["zonaRevision", "zonaResumen", "zonaMes", "zonaEstado", "tarjetaMes"]) {
    const marca = `ver("${z}"`;
    assert.equal(contar(html, marca), contar(cuerpo, marca),
      `${z} se prende o apaga fuera de mostrarVista`);
  }
});

test("solo irAPantalla empuja historial, y sobre la misma url", () => {
  /* Un solo lugar empuja: así el gesto de volver de Android, la flecha del
     navegador y el "‹" de arriba deshacen siempre lo mismo. */
  /* y la variante, desde la v0.168: el "atrás" de Android la cierra primero */
  /* y la posición del link, desde la v1.1: la misma ruta, con el `#fen` */
  /* desde la v1.37 (Mis posiciones, la entrada del módulo) son seis: la
     posición del link y la que se abre desde la lista, volver a la partida y
     volver a la lista. Lo que se cuida es la ruta: cada una empuja la misma,
     con o sin el `#` */
  const empujes = [...html.matchAll(/history\.pushState\((\{[^}]*\}|\{ \.\.\.\(history\.state \|\| \{\}\), prueba: true \}), "", ([^)]*?\)?)\);/g)].map(m => m[2]);
  assert.equal(empujes.length, (html.match(/history\.pushState/g) || []).length, "todo pushState con su ruta a la vista");
  const RUTAS = ["location.href", "con", "POS.url || location.href", "location.pathname + location.search"];
  for (const r of empujes) assert.ok(RUTAS.includes(r), "la misma ruta: " + r);
  assert.ok(html.includes("const sin = location.pathname + location.search, con = sin + (opc.link != null ? opc.link : location.hash);"),
    "la posición empuja la misma ruta, solo con el #");
  const prueba = html.slice(html.indexOf("function abrirPrueba"), html.indexOf("function soltarPrueba"));
  assert.ok(prueba.includes('history.pushState({ ...(history.state || {}), prueba: true }, "", location.href)'),
    "la variante empuja sobre la misma url");
  const cuerpo = html.slice(html.indexOf("function irAPantalla"), html.indexOf("function volver()"));
  assert.ok(cuerpo.includes('history.pushState({ vista: v, de }, "", location.href)'),
    "sobre la misma url, o una recarga da 404 en GitHub Pages");
});

test("lo de la entrada lleva soloInicio y se esconde en la Partida y el Mes", () => {
  for (const id of ["zonaMeses", "zonaPartidas", "zonaAnalizar", "zonaPegar"])
    assert.match(html, new RegExp(`id="${id}" class="[^"]*soloInicio`), id);
  assert.ok(!html.includes('id="conmutador"'), "el conmutador lo reemplazó la tarjeta del mes");
});

/* --- de dónde salen los números, v0.36 --- */

test("el desglose dice si los números son del mes o de todo lo analizado", () => {
  const todas = [jugada(5, "grave")];
  assert.ok(T.textoDesglose(todas, false).includes("de este mes"));
  assert.ok(T.textoDesglose(todas, true).includes("de todo lo analizado"));
  /* sin el argumento se comporta como antes: es del mes */
  assert.ok(T.textoDesglose(todas).includes("de este mes"));
});

/* --- la columna "% resto" se fue, v0.36 --- */

test("la tabla de mecanismos no trae la columna % resto", () => {
  /* se mira la celda de encabezado y no el archivo entero: el comentario que
     explica por qué se sacó también nombra la columna */
  assert.ok(!html.includes(">% resto<"),
    "la columna mezclaba dos denominadores distintos sin decirlo");
});

test("la referencia de los mecanismos va en la leyenda, con su denominador", () => {
  assert.ok(html.includes("Referencia: ${base.malas} de ${base.total}"),
    "sin la referencia el porcentaje de un mecanismo no dice nada (§5.7)");
  /* y va arriba, no detras del ?: es con lo que se lee cada fila */
  const c = html.slice(html.indexOf("function tablaContrastes(idTabla"));
  const corto = c.slice(c.indexOf("pintarLeyenda(idCap,"));
  assert.ok(corto.slice(0, corto.indexOf("],")).includes("ref"));
  assert.ok(html.includes('"Mecanismo", tasa(todas))'),
    "la base tiene que ser todas las jugadas del usuario, una sola y bien definida");
});

/* --- franjas de ventaja por el camino común, v20 (arreglo 5) --- */

test("la tabla de franjas ya no se pinta sola", () => {
  assert.ok(html.includes('tablaTasas("mesFranja", "capMesFranja"'));
  assert.ok(!html.includes('$("mesFranja").innerHTML = `'),
    "volvió a armarse su propio HTML y se saltea el mínimo de 30");
});

test("ninguna tabla calcula el porcentaje por su cuenta", () => {
  /* Más ancho que la prueba anterior: cualquier "100 * algo / algo" suelto. */
  const permitido = {
    "100 * f.malas / f.total": "const pct = f =>",    // la tasa, una sola vez
    "100 * f.total / total": "function tablaReparto",  // el reparto, adentro suyo
    "100 * puntos / n": "const pctPuntos =",          // los puntos del explorador (v1.59)
    "100 * f.n / g.n": "function gentePara",          // cuánto juega la gente cada jugada (v1.60)
  };
  const sueltos = [...html.matchAll(/100 \* \w[\w.]* \/ \w[\w.]*/g)].map(m => m[0]);
  assert.ok(sueltos.length, "no quedó ningún cálculo de porcentaje");
  /* El cuerpo de la función y no una ventana de N caracteres: agregarle un
     comentario a tablaReparto rompía la prueba sin que nada estuviera mal. */
  const cuerpo = duenio => {
    const i = html.indexOf(duenio);
    if (i < 0) return "";
    const j = html.indexOf("\n}", i);
    return html.slice(i, j < 0 ? html.length : j);
  };
  for (const c of sueltos) {
    const duenio = permitido[c];
    assert.ok(duenio, `porcentaje nuevo sin dueño: ${c}`);
    assert.ok(cuerpo(duenio).includes(c), `${c} calculado fuera de ${duenio}`);
  }
});

test("ningún nombre suelto se declara en dos pedazos de src/", () => {
  /* v1.59: un \`const textoPct\` nuevo en el explorador chocó con la
     \`function textoPct\` de las tablas, y el explorador escribió "—" con la
     de las tablas sin que ninguna prueba se quejara (cada bloque se prueba
     por separado, así que adentro de cada uno el nombre era único). Atrapa
     cualquier función, constante o clase de primer nivel repetida entre
     pedazos, con cualquier nombre. */
  const dir = new URL("../src/", import.meta.url), donde = new Map();
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".js")))
    for (const m of fs.readFileSync(new URL(f, dir), "utf8").matchAll(/^(?:async\s+)?(?:function\*?|const|let|var|class)\s+([A-Za-z_$][\w$]*)/gm))
      donde.set(m[1], [...(donde.get(m[1]) || []), f]);
  const repetidos = [...donde].filter(([, l]) => l.length > 1).map(([n, l]) => `${n} (${l.join(", ")})`);
  assert.deepEqual(repetidos, [], "nombres declarados dos veces: " + repetidos.join("; "));
});

/* --- buena captura decidida por el motor, v22 --- */

test("capturaBuena pide las dos cosas: mejor del motor Y ganar material", () => {
  /* torre negra en d5 sin defensa, dama blanca en d1: Dxd5 gana torre */
  const fen = "4k3/8/8/3r4/8/8/8/3QK3 w - - 0 1";
  assert.ok(A.capturaBuena(fen, "d1d5"), "gana torre y es la mejor: es buena");
  assert.equal(A.capturaBuena(fen, "d1d3"), null, "no es captura: no es buena");
});

test("capturaBuena descarta el intercambio que no gana material", () => {
  /* torre por torre, con la torre negra defendida por su rey en d6: come 5 y
     le recomen 5, ganancia 0. Verificado con chess.js, no de memoria (§5.6). */
  const fen = "8/8/3k4/3r4/8/8/8/3RK3 w - - 0 1";
  assert.equal(A.capturaBuena(fen, "d1d5"), null);
});

test("capturaBuena aguanta una jugada mejor que no existe o viene rota", () => {
  const fen = "4k3/8/8/3r4/8/8/8/3QK3 w - - 0 1";
  for (const m of [null, undefined, "", "d1"]) assert.equal(A.capturaBuena(fen, m), null);
});

test("no queda rastro de la definición vieja, de material", () => {
  for (const rastro of ["capDisponible", "tomoGanadora", "captura ganadora y la tomé"])
    assert.ok(!html.includes(rastro), `volvió "${rastro}"`);
});

test("tomoBuena exige haber jugado la mejor del motor", () => {
  /* Es lo que hace imposible la fila contradictoria: si jugaste la mejor, la
     pérdida es cero, así que "la vi y la tomé" no puede contar jugadas malas.
     Por eso tomoConOtra es una variable APARTE y no un tomoBuena más flojo:
     tomar con la pieza equivocada sí puede perder, y hundiría el canario. */
  assert.ok(html.includes("const tomoBuena = esMejor && !!capB;"));
  assert.ok(html.includes("const tomoConOtra = !!capB && !esMejor && !!j.captured &&"));
});

test("el canario vive en la columna Malas, no en el porcentaje", () => {
  /* Guion cuando da cero, que es lo que tiene que pasar siempre; el número
     crudo si alguna vez no da cero, porque entonces hay algo para revisar. */
  const i = html.indexOf("f.canario && !f.malas");
  assert.ok(i > 0, "se perdió el canario");
  const guion = String.fromCharCode(34, 92) + "u2014" + String.fromCharCode(34);
  assert.ok(html.slice(i).startsWith(`f.canario && !f.malas ? ${guion} : f.malas`),
    html.slice(i, i + 70));
  const cuerpoPct = html.slice(html.indexOf("const pct = f =>"), html.indexOf("const esMala"));
  assert.ok(!cuerpoPct.includes("canario"), "pct() ya no tiene que saber del canario");
});

test("la tabla de capturas reparte las cuatro cosas que se pueden hacer", () => {
  assert.ok(html.includes('tablaReparto("mesCapturas"'));
  for (const fila of ['"La vi y la tomé"', '"La tomé con otra pieza"',
                      '"Tomé otra"', '"No capturé"'])
    assert.ok(html.includes(fila), `falta la fila ${fila}`);
  assert.ok(html.includes("{ canario: true }"), "la fila 1 tiene que ser canario");
  /* La fila de contraste se fue: en un reparto no tiene sentido, porque las
     tres filas parten un mismo total y los porcentajes ya suman 100. */
  assert.ok(!html.includes('"No había buena captura"'));
});

test("las cuatro filas del reparto son excluyentes y cubren todo el grupo", () => {
  const en = [f => f.tomoBuena,
              f => f.tomoConOtra,
              f => !f.tomoBuena && !f.tomoConOtra && f.esCaptura,
              f => !f.tomoBuena && !f.tomoConOtra && !f.esCaptura];
  /* tomoConOtra implica esCaptura y no-tomoBuena, así que los casos posibles
     son estos cinco y no las ocho combinaciones sueltas. */
  for (const f of [{ tomoBuena: true, tomoConOtra: false, esCaptura: true },
                   { tomoBuena: false, tomoConOtra: true, esCaptura: true },
                   { tomoBuena: false, tomoConOtra: false, esCaptura: true },
                   { tomoBuena: false, tomoConOtra: false, esCaptura: false },
                   { tomoBuena: true, tomoConOtra: false, esCaptura: false }])
    assert.equal(en.filter(t => t(f)).length, 1, `${JSON.stringify(f)} cae en una sola fila`);
});

/* --- Omisión con el mismo juez, v23 --- */

test("Omisión por material la decide el motor, no la heurística", () => {
  assert.ok(html.includes("if (!oportunidad && !tomoBuena && !tomoConOtra && !comioIgual && capB)"));
  assert.ok(!html.includes("capDisp"), "quedó la variable de la definición vieja");
});

/* --- el volcado de medición, v0.57 --- */

test("la medición no pasa por el registro", () => {
  /* El registro es un buffer rotativo de 500 líneas compartido con todo, y
     analizar un mes ya escribe una por partida: un volcado por jugada se
     comería sus propios datos. Va al portapapeles y listo. */
  const med = html.slice(html.indexOf("function medicionGenial()"),
                         html.indexOf("function reDerivar"));
  assert.ok(!med.includes("LOG.add"), "la medición no puede escribir en el registro");
  assert.ok(med.includes("navigator.clipboard"), "tiene que ir al portapapeles");
});

test("la medición sale del mes analizado y avisa si no hay", () => {
  /* Las filas flacas no llevan huecoSegunda ni legales, así que "todo lo
     analizado" no sirve como fuente. Y sin mes tiene que avisar, no romper. */
  const med = html.slice(html.indexOf("function medicionGenial()"),
                         html.indexOf("function reDerivar"));
  assert.ok(med.includes("if (!MES || !MES.resultados.length)"), "sin mes tiene que avisar");
  assert.ok(!med.includes("TODO"), "no puede salir de las filas flacas");
  assert.ok(med.includes("filasDelUsuario"), "solo las jugadas del usuario");
});

test("el histograma se ordena por número y no por texto", () => {
  /* Ordenado como texto quedaba "150-199" antes que "25-49". Por eso el mapa
     guarda el índice del cubo y el nombre se arma al imprimir. */
  const med = html.slice(html.indexOf("function medicionGenial()"),
                         html.indexOf("function reDerivar"));
  assert.ok(med.includes("sort((a, b) => a[0] - b[0])"), "volvió el orden por texto");
  assert.ok(med.includes("const nombreCubo ="));
});

/* --- el hueco crudo, para poder medir, v0.56.1 --- */

test("la fila lleva el hueco crudo entre la mejor y la segunda", () => {
  /* Antes se calculaba, se comparaba contra 150 y se tiraba. El 150 está
     elegido para disparar "Genial" y no significa nada más, así que sin el
     número no se puede probar ningún otro corte sin volver a correr el motor. */
  const { jugadas, fens } = A.prepararPartida("1. e4 e5");
  const evs = [
    { cp: 200, mate: null, mejor: "e2e4", segunda: { cp: 60, mate: null, mov: "d2d4" } },
    { cp: -200, mate: null, mejor: "e7e5", segunda: null },
    { cp: 200, mate: null, mejor: "g1f3", segunda: null },
  ];
  const { filas } = A.derivarFilas(jugadas, fens, evs, { pos: new Set(), nombres: {} });
  assert.equal(filas[0].huecoSegunda, 140, "200 contra 60");
  assert.equal(filas[1].huecoSegunda, null, "sin segunda no hay hueco, y null no es cero");
  /* el sí/no sale del mismo hueco, pasado a probabilidad (H3, tanda de la
     tarjeta): 140 desde +2 no llega */
  assert.equal(filas[0].unicaBuena, false);
});

test("va legales junto al hueco, no el hueco solo", () => {
  /* El hueco queda en null cuando el motor no devuelve segunda, y una razón de
     que no la devuelva es que haya UNA SOLA jugada legal: sin `legales` al
     lado, la posición más forzada posible cae en el grupo de "no sé". */
  const antes = "k7/8/8/8/8/8/6q1/7K w - - 0 1";
  const j = new Chess(antes);
  const hecho = j.move("Kxg2");
  const evs = [{ cp: -900, mate: null, mejor: "h1g2", segunda: null },
               { cp: 900, mate: null, mejor: "a8b8", segunda: null }];
  const f = A.derivarFilas([hecho], [antes, j.fen()], evs,
                           { pos: new Set(), nombres: {} }).filas[0];
  assert.equal(f.huecoSegunda, null);
  assert.equal(f.legales, 1, "acá el null es 'no había nada que elegir'");
});

test("los datos para medir no viajan en la fila flaca", () => {
  /* Ninguna tabla los usa todavía y un año de filas flacas tiene que pesar
     poco. Medir sobre las filas completas de un mes alcanza para decidir. */
  const campos = (html.match(/const CAMPOS_FLACOS = \[([^\]]+)\]/) || [])[1];
  for (const c of ["huecoSegunda", "legales", "esRecaptura", "forzada"])
    assert.ok(!campos.includes(`"${c}"`), `${c} no tiene por qué viajar a las tablas`);
});

/* --- la recaptura no es Genial, v0.56 --- */

test("una recaptura no es Genial, pero comer lo que se acaba de mover sí puede serlo", () => {
  /* El par que fija las dos mitades del arreglo, en la MISMA partida:
       2. exd5  come un peón que se acaba de mover a d5 → NO es recaptura
       2… Qxd5  come de vuelta donde el rival comió    → SÍ es recaptura
     Las dos son la mejor del motor y las dos tienen la segunda a 200
     centipeones, así que lo único que las separa es el filtro. Si la definición
     de recaptura fuera "terminar en la misma casilla" —como la tuve un rato—
     las dos quedarían afuera, y cobrar algo colgado sí puede ser un hallazgo. */
  const { jugadas, fens } = A.prepararPartida("1. e4 d5 2. exd5 Qxd5");
  const evs = [
    { cp: 0,    mate: null, mejor: "e2e4", segunda: null },
    { cp: 0,    mate: null, mejor: "d7d5", segunda: null },
    { cp: 200,  mate: null, mejor: "e4d5", segunda: { cp: 0, mate: null, mov: "g1f3" } },
    { cp: -200, mate: null, mejor: "d8d5", segunda: { cp: -400, mate: null, mov: "g8f6" } },
    { cp: 200,  mate: null, mejor: "b1c3", segunda: null },
  ];
  /* libro vacío a propósito: esto es una escandinava y "libro" le ganaría a todo */
  const { filas } = A.derivarFilas(jugadas, fens, evs, { pos: new Set(), nombres: {} },
                                   0, "critico", null, 3);
  assert.equal(filas[2].esRecaptura, false, "exd5 no es recaptura");
  assert.equal(filas[3].esRecaptura, true, "Qxd5 sí lo es");
  assert.equal(filas[2].cat, "genial", "la que no es recaptura pasa");
  assert.equal(filas[3].cat, "mejor", "la recaptura queda en Mejor");
});

test("el filtro tapa las dos mitades de la regla, no solo unicaBuena", () => {
  /* Una recaptura tampoco es un hallazgo cuando cambia de banda: la ibas a
     jugar igual. La condición va sobre el `if` entero. */
  assert.ok(html.includes(
    'return (d.unicaBuena || cruce) && d.legales >= 2 && !d.esRecaptura;'));
});

test("la segunda opinión recibe la jugada anterior", () => {
  /* Ese llamado pasa UNA jugada suelta, así que no tiene jugadas[i - 1]. Sin
     esto, una recaptura revisada a más profundidad se colaría como Genial. */
  assert.ok(html.includes("MATE_VISTA(),\n        jugadas[i - 1] || null).filas[0];"));
});

/* --- el dial no te mueve de lugar, v0.55 --- */

test("mover el dial de mate rebarre en el lugar, no te devuelve al mes", () => {
  /* Mover un dial no es pedir cambiar de vista. Antes te sacaba de "todo lo
     analizado" sin que lo hubieras pedido, y parecía que había que reanalizar. */
  const man = html.slice(html.indexOf('$("mateVista").onchange'),
                         html.indexOf('$("modo").onchange'));
  assert.ok(man.includes("await juntarTodo()"), "tiene que rebarrer solo");
  assert.ok(!man.includes('FUENTE = "mes"; $("fuente").value = "mes"'),
    "quedó el camino que te echaba de la vista");
});

test("el barrido vive en una función y no duplicado en dos manejadores", () => {
  /* Dos copias se desincronizan: una arregla un error de barrido y la otra no. */
  assert.equal(html.split("await barrerCache(").length - 1, 1, "hay más de un barrido");
  assert.ok(html.includes("async function juntarTodo()"));
  const fuente = html.slice(html.indexOf('$("fuente").onchange'),
                            html.indexOf("async function cargarMes"));
  assert.ok(fuente.includes("await juntarTodo()"), "la fuente también usa la función");
});

/* --- jugada forzada, v0.54 --- */

test("con una sola jugada legal la fila queda marcada como forzada", () => {
  /* Rey blanco en h1, en jaque de la dama en g2, y la única legal es comerla.
     La posición la verifica chess.js, no la memoria. */
  const antes = "k7/8/8/8/8/8/6q1/7K w - - 0 1";
  const j = new Chess(antes);
  assert.deepEqual(j.moves(), ["Kxg2"], "la posición tiene que tener UNA sola legal");
  const hecho = j.move("Kxg2");
  const evs = [{ cp: -900, mate: null, mejor: "h1g2", segunda: null },
               { cp: 900, mate: null, mejor: "a8b8", segunda: null }];
  const f = A.derivarFilas([hecho], [antes, j.fen()], evs,
                           { pos: new Set(), nombres: {} }, 0, "critico", null).filas[0];
  assert.equal(f.forzada, true);
  /* la categoría de siempre sigue estando: las tablas cuentan lo que contaban */
  assert.ok(f.cat && f.cat !== "forzada", `la categoría siguió siendo ${f.cat}`);
});

test("con dos o más jugadas legales no es forzada", () => {
  const { jugadas, fens } = A.prepararPartida("1. e4 e5");
  const evs = fens.map(() => ({ cp: 0, mate: null, mejor: "a2a3", segunda: null }));
  const { filas } = A.derivarFilas(jugadas, fens, evs, { pos: new Set(), nombres: {} });
  assert.deepEqual(filas.map(f => f.forzada), [false, false]);
});

test("forzada no es una categoría: no se cuenta en ninguna tabla", () => {
  /* Es la condición que puso el usuario. Si entrara en ORDEN o en CATEGORIAS
     sumaría "Mejor" que no son mérito, y el denominador de las tasas incluiría
     jugadas donde no había ninguna decisión que tomar. */
  assert.ok(!A.ORDEN.includes("forzada"), "se coló en el orden de las categorías");
  assert.ok(!("forzada" in A.CATEGORIAS), "se coló en CATEGORIAS");
  const campos = (html.match(/const CAMPOS_FLACOS = \[([^\]]+)\]/) || [])[1];
  assert.ok(!campos.includes('"forzada"'), "no tiene por qué viajar a las tablas");
});

test("los dos lugares que pintan una jugada usan el mismo presentador", () => {
  /* La tarjeta del veredicto y la tira de jugadas. Si uno se olvida, la misma
     jugada sale forzada en un lado y Mejor en el otro. */
  assert.ok(html.includes("const c = enInicio || pend ? null : presentar(f);"), "la tarjeta del veredicto");
  assert.ok(html.includes("const p = presentar(x);"), "la tira de jugadas");
  assert.ok(!html.includes("CATEGORIAS[x.cat].icono"), "quedó el camino viejo en la tira");
  assert.ok(!html.includes("const c = CATEGORIAS[f.cat];"), "quedó el camino viejo en la tarjeta");
  /* y en una forzada no se muestran los números: no hubo elección que juzgar */
  /* Los números se fueron de la tarjeta en la v0.72 —eran los mismos que los
     cuadritos de abajo— y con ellos el caso especial de la forzada, que existía
     para que una jugada sin elección no los mostrara. */
  assert.ok(!html.includes("puntos de victoria`"), "los números ya no están en la tarjeta");
  assert.ok(/\$\("vSub"\)\.textContent = hayExp \? ""\s*: enInicio \? [^\n]+\s*: pend \? textoPendiente\(IDX\) : c\.desc;/.test(html),
    "un solo renglón: la explicación, o la frase fija cuando no hay");
});

/* --- el mate soltado y el dial "mate a la vista", v0.53 --- */

/* Los tres casos usan las evaluaciones REALES de la jugada 40 de la partida
   MewoneX-Santico26: mate en 8 antes, cp -980 después. Las jugadas son de
   relleno —derivarFilas solo necesita que existan— y el libro va vacío para que
   "libro" no gane antes que nada. */
const EVS_MATE_40 = () => [
  { cp: null, mate: 8, mejor: "d4d5", segunda: null },
  { cp: -980, mate: null, mejor: "a7a6", segunda: null },
  { cp: 980, mate: null, mejor: "a2a3", segunda: null },
];
const SIN_LIBRO = { pos: new Set(), nombres: {} };

test("soltar un mate a la vista es Omisión aunque la pérdida sea mínima", () => {
  /* La evaluación está topeada en 1000 cuando hay mate, así que soltarlo mueve
     la pérdida apenas 0,20 y nunca alcanzaba el corte de 1. La app veía el mate
     —lo escribía en la señal— y aun así etiquetaba "Bien". */
  const { jugadas, fens } = A.prepararPartida("1. e4 e5");
  const f = A.derivarFilas(jugadas, fens, EVS_MATE_40(), SIN_LIBRO, 0, "critico", null, 99).filas[0];
  assert.equal(f.perdida, 0.2, "la pérdida no cambia, cambia la etiqueta");
  assert.equal(f.cat, "omision");
  assert.ok(f.senales.some(s => s.includes("mate forzado en 8")), f.senales.join(" | "));
});

test("un mate más largo que el dial no es una oportunidad", () => {
  /* Es lo que impide que toda partida ganada se llene de omisiones, y lo que
     pidió el usuario: un mate en 8 a 570 de Elo no se iba a ver. */
  const { jugadas, fens } = A.prepararPartida("1. e4 e5");
  const f = A.derivarFilas(jugadas, fens, EVS_MATE_40(), SIN_LIBRO, 0, "critico", null, 3).filas[0];
  assert.equal(f.cat, "bien");
  assert.deepEqual(f.senales, [], "sin oportunidad tampoco hay cartel");
});

test("si el mate sigue en pie no hay omisión, solo se demoró", () => {
  /* Decisión tomada a propósito, y es donde nos separamos de chess.com: ellos
     marcan Miss cuando el mate pasa de 8 a 13; nosotros exigimos que se pierda.
     Alargarlo no cuesta la partida. */
  const { jugadas, fens } = A.prepararPartida("1. e4 e5");
  const evs = EVS_MATE_40();
  evs[1] = { cp: null, mate: -7, mejor: "a7a6", segunda: null };
  const f = A.derivarFilas(jugadas, fens, evs, SIN_LIBRO, 0, "critico", null, 99).filas[0];
  assert.notEqual(f.cat, "omision");
  assert.deepEqual(f.senales, []);
});

test("el dial arranca en 3 y el bloque de análisis no lo lee del DOM", () => {
  assert.ok(html.includes("const MATE_A_LA_VISTA = 3;"), "cambió el valor inicial");
  assert.ok(html.includes('const MATE_VISTA = () => +$("mateVista").value || MATE_A_LA_VISTA;'));
  assert.ok(html.includes(
    'if (omiteMate || (d.oportunidad && x >= c.error && x < c.grave)) return "omision";'));
  const ini = html.indexOf("/* ============ evaluación ============ */");
  const fin = html.indexOf("/* ===================== fin del bloque de análisis");
  assert.ok(!html.slice(ini, fin).includes("mateVista"),
    "el bloque es puro: el dial entra por parámetro, no leyendo el DOM");
});

test("todos los llamados a derivarFilas pasan el dial", () => {
  /* Uno que se olvide se queda con el valor por defecto en silencio, y esa
     pantalla mostraría otra etiqueta que el resto de la app. */
  const llamados = html.split("derivarFilas(").length - 1 - 1;  /* menos la definición */
  const conDial = html.split("MATE_VISTA()").length - 1;
  assert.equal(conDial, llamados, `${llamados} llamados pero ${conDial} pasan el dial`);
});

/* --- tomar el material con la pieza equivocada, v0.52 --- */

test("recapturar con otra pieza no es omisión: el material se cobró igual", () => {
  /* Partida real (MewoneX-Santico26, 7. Nxd1). Tras 6...Qxd1+ hay exactamente
     DOS jugadas legales y las dos comen la dama: Kxd1, que es la del motor, y
     Nxd1, que es la que se jugó. Elegir la otra cuesta 1,36 —el caballo de c3
     deja de defender e4 y entra Nxe4—, y eso es un Error. No es material
     dejado pasar: la dama se cobró. La posición la verifica chess.js, no la
     memoria. */
  const antes = "rnb1k2r/ppp1bppp/5n2/4N3/4P3/2N5/PPP2PPP/R1BqKB1R w KQkq - 0 7";
  const j = new Chess(antes);
  assert.deepEqual(j.moves().sort(), ["Kxd1", "Nxd1"]);
  const hecho = j.move("Nxd1");
  const evs = [{ cp: 137, mate: null, mejor: "e1d1", segunda: { cp: 7, mate: null, mov: "c3d1" } },
               { cp: -1, mate: null, mejor: "f6e4", segunda: null }];
  const { filas } = A.derivarFilas([hecho], [antes, j.fen()], evs,
                                   { pos: new Set(), nombres: {} }, 12, "critico", null);
  const f = filas[0];
  assert.equal(f.perdida, 1.36, "la pérdida es real y no cambia");
  assert.equal(f.tomoConOtra, true);
  assert.equal(f.cat, "error", "Error sí; Omisión no");
  assert.ok(!f.senales.some(s => s.includes("ganaba")),
    "no puede anunciar los 9 puntos de una dama que se cobró: " + f.senales.join(" | "));
  assert.ok(f.senales.some(s => s.includes("la mejor era Kxd1")), f.senales.join(" | "));
});

test("capturar en OTRA casilla sigue siendo omisión", () => {
  /* El arreglo mira la casilla de destino, así que tiene que dejar intacto el
     caso que la omisión existe para agarrar: había material en un lado y se
     capturó en otro. Torre blanca en d1 y dama negra colgada en d8; en vez de
     Rxd8 se toma un peón en a7 con la torre de a1. */
  const antes = "3qk3/p6p/8/8/8/8/7P/R2RK3 w - - 0 1";
  const j = new Chess(antes);
  const hecho = j.move("Rxa7");
  assert.ok(hecho, "Rxa7 tiene que ser legal");
  const evs = [{ cp: 300, mate: null, mejor: "d1d8", segunda: null },
               { cp: -100, mate: null, mejor: "d8d1", segunda: null }];
  const { filas } = A.derivarFilas([hecho], [antes, j.fen()], evs,
                                   { pos: new Set(), nombres: {} }, 0, "critico", null);
  const f = filas[0];
  assert.equal(f.tomoConOtra, false, "otra casilla no es la misma casilla");
  assert.equal(f.cat, "omision");
  assert.ok(f.senales.some(s => s.includes("ganaba")), f.senales.join(" | "));
});

test("capturaGanadora se fue, porque ya no la usa nadie", () => {
  assert.ok(!html.includes("capturaGanadora"));
  assert.ok("gananciaDeCaptura" in A, "esta sí se sigue usando");
});

test("capturar otra cosa ya no tapa la omisión", () => {
  /* Antes la condición era !j.captured: si capturabas cualquier otra cosa, la
     omisión no se registraba. Ahora la condición es no haber jugado la buena. */
  assert.ok(!html.includes("!j.captured && cap"));
});

test("una jugada que deja pasar material y pierde >= 3 cae en Grave (v0.134)", () => {
  const base = { perdida: 5, caida: 40, esMejor: false, esLibro: false, entrega: false,
                 unicaBuena: false, legales: 20, antesMio: 0, despuesMio: 0 };
  assert.equal(A.categorizar({ ...base, oportunidad: { tipo: "material" } }), "grave");
  assert.equal(A.categorizar({ ...base, oportunidad: null }), "grave");
});

/* --- solapamiento entre mecanismos, v25 --- */

const jug = i => ({ i, perdida: 0.2 });

test("el solapamiento se cuenta por identidad y es exacto", () => {
  const a = [jug(1), jug(2), jug(3)];
  const dos = T.textoSolape([{ nombre: "A", dentro: a },
                             { nombre: "B", dentro: [a[0], a[1], jug(9)] }]);
  assert.ok(dos.includes("2 jugadas caen en las dos filas"), dos);
});

test("una sola jugada solapada se dice en singular", () => {
  const a = [jug(1), jug(2)];
  assert.ok(T.textoSolape([{ nombre: "A", dentro: a },
                           { nombre: "B", dentro: [a[0]] }])
    .includes("1 jugada cae en las dos filas"));
});

test("cuando no se solapan lo dice igual, en vez de callarse", () => {
  /* Callarse sería ambiguo: no se sabría si no hay solapamiento o si no se
     calculó. Son dos cosas distintas y el lector no puede distinguirlas. */
  assert.ok(T.textoSolape([{ nombre: "A", dentro: [jug(1)] },
                           { nombre: "B", dentro: [jug(2)] }])
    .includes("no se solapan"));
});

test("si una fila no trae su conjunto, no se afirma nada", () => {
  assert.equal(T.textoSolape([{ nombre: "A" }, { nombre: "B", dentro: [jug(1)] }]), "");
});

test("con más de dos filas nombra cada par que se solapa", () => {
  const a = [jug(1), jug(2)];
  const t = T.textoSolape([{ nombre: "A", dentro: a }, { nombre: "B", dentro: [a[0]] },
                           { nombre: "C", dentro: [a[1]] }]);
  assert.ok(t.includes('1 entre "A" y "B"') && t.includes('1 entre "A" y "C"'), t);
});

test("la fila de mecanismos armada a mano también lleva su conjunto", () => {
  /* Si se olvida, textoSolape se calla y el aviso desaparece sin ruido. */
  assert.ok(html.includes("dentro: trasMala"));
  assert.ok(html.includes("const dentro = todas.filter(test);"));
});

/* --- todo lo analizado, v26 --- */

test("cada fila trae las dos etiquetas, y cat es la del modo pedido", () => {
  /* Es lo que permite cambiar de modo sin haber guardado las evaluaciones. */
  const pgn = "[White \"a\"]\n[Black \"b\"]\n\n1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0";
  const { jugadas, fens } = A.prepararPartida(pgn);
  const evs = fens.map(() => ({ cp: 0, mate: null, mejor: "a2a3", segunda: null }));
  for (const modo of ["critico", "amigable"]) {
    const libro = { pos: new Set(), nombres: {} };
    const { filas } = A.derivarFilas(jugadas, fens, evs, libro, 0, modo);
    assert.ok(filas.length);
    for (const f of filas) {
      assert.ok(f.cats && "critico" in f.cats && "amigable" in f.cats, "faltan las dos");
      assert.equal(f.cat, f.cats[modo], "cat tiene que ser la del modo pedido");
    }
  }
});

test("las dos etiquetas se calculan sobre los mismos datos", () => {
  /* Un desplome de +10 a +6: grave en crítico, bien en amigable. Si alguna vez
     dieran lo mismo siempre, el modo dejó de tener efecto. */
  const d = { perdida: 4, caida: 3, esMejor: false, esLibro: false, entrega: false,
              unicaBuena: false, oportunidad: null, legales: 20,
              antesMio: 10, despuesMio: 6 };
  assert.equal(A.categorizar(d, "critico"), "grave");
  assert.equal(A.categorizar(d, "amigable"), "bien");
});

test("la fila flaca lleva lo que las tablas usan y nada más", () => {
  const campos = (html.match(/const CAMPOS_FLACOS = \[([^\]]+)\]/) || [])[1];
  assert.ok(campos, "se perdió CAMPOS_FLACOS");
  for (const c of ["cats", "perdida", "precision", "franja", "pieza", "esCaptura",
                   "colgada", "capBuena", "tomoBuena", "tomoConOtra", "n"])
    assert.ok(campos.includes(`"${c}"`), `falta ${c}, alguna tabla se va a romper`);
  for (const pesado of ["fens", "evs", "jugadas", "senales", "fen", "meta"])
    assert.ok(!campos.includes(`"${pesado}"`), `${pesado} no tiene por qué viajar`);
});

test("la lista de partidas no pasa por el interruptor", () => {
  const lista = html.slice(html.indexOf("function pintarLista"),
                           html.indexOf("function pintarLista") + 600);
  assert.ok(lista.includes("MES.resultados"), "la lista sale del mes elegido");
  assert.ok(!lista.includes("TODO"), "y nunca de lo acumulado");
});

test("el barrido no toca el motor", () => {
  const barrido = html.slice(html.indexOf("async function barrerCache"),
                             html.indexOf("function reDerivar"));
  for (const motor of ["evaluarPosiciones", "new Motor", "analizarPartida", "grupo"])
    assert.ok(!barrido.includes(motor), `el barrido llama a ${motor}`);
  assert.ok(barrido.includes("cache.leer"), "tiene que salir de la caché");
});

test("lo juntado se descarta cuando deja de corresponder", () => {
  /* La clave de la caché lleva profundidad y variante: si cambian, lo barrido
     es de otra cosa. Y al analizar partidas nuevas queda corto. */
  assert.ok(html.includes('["prof", "optMpv", "optLimpiar", "optBarrido", "optBloques"]'));
  assert.ok(html.includes("barrido descartado: cambió la configuración"));
  assert.ok(html.includes("barrido descartado: se van a analizar partidas nuevas"));
});

/* --- la curva de quién va ganando, v0.58 --- */

/* Una partida de mentira: N filas con la evaluación que se le pida, en
   centipeones desde las blancas. `franja` es la posición ANTES de la jugada
   vista por el que mueve, que es de donde sale el punto 0 de la curva. */
const filasCurva = (evals, cats) => evals.map((cp, i) => ({
  n: Math.floor(i / 2) + 1,
  turno: i % 2 === 0 ? "w" : "b",
  evalBlancas: cp,
  franja: i === 0 ? 0.2 : 0,
  cat: (cats && cats[i]) || "bien",
  forzada: false
}));

test("la curva tiene un punto más que jugadas: el punto 0 es la posición inicial", () => {
  const c = A.curvaVentaja(filasCurva([50, -50, 300]), null, false);
  assert.equal(c.puntos.length, 4);
  assert.equal(c.puntos[0].x, 0);
  assert.equal(c.puntos[3].x, 100, "la última jugada cae en el borde derecho");
});

test("el punto 0 sale de `franja` y no de suponer que la partida arranca igualada", () => {
  /* `franja` es antesMio: con las blancas moviendo, +0,20 son +20 centipeones
     desde las blancas, o sea apenas arriba de la mitad. Un PGN que arranca
     desde una posición cualquiera no empieza en 50%. */
  const c = A.curvaVentaja(filasCurva([50, -50]), null, false);
  assert.ok(c.puntos[0].y < 50, "arriba de la mitad = ventaja blanca");
  assert.ok(Math.abs(c.puntos[0].y - (100 - A.winPct(20))) < 1e-9);
  /* y con las negras moviendo primero el mismo +0,20 es ventaja NEGRA */
  const negras = filasCurva([50, -50]);
  negras[0].turno = "b";
  assert.ok(A.curvaVentaja(negras, null, false).puntos[0].y > 50);
});

test("el eje vertical es winPct, así que un +9 no aplasta el resto", () => {
  /* Era la decisión pendiente. Con centipeones crudos, +900 contra +50 deja a
     la segunda pegada a la mitad y a la primera contra el borde; con winPct
     las dos se ven, y ninguna toca el borde porque TOPE es 1000. */
  const c = A.curvaVentaja(filasCurva([900, 50]), null, false);
  const [ , nueve, cincuenta ] = c.puntos;
  assert.ok(nueve.y > 1, "ni siquiera un +9 llega al borde de arriba");
  assert.ok(cincuenta.y - nueve.y > 25, "y quedan bien separadas");
  assert.ok(Math.abs(cincuenta.y - 50) < 10, "un +0,50 sigue cerca de la mitad");
});

test("solo se marcan las seis categorías que vale la pena buscar", () => {
  const cats = ["mejor", "grave", "bien", "genial", "libro", "excelente",
                "omision", "forzada"];
  const c = A.curvaVentaja(filasCurva(cats.map(() => 0), cats), null, false);
  assert.deepEqual(c.marcas.map(m => m.clave), ["grave", "genial", "omision"]);
  assert.deepEqual(c.marcas.map(m => m.i), [1, 3, 6]);
});

test("una forzada no se marca aunque su categoría sí esté en la lista", () => {
  /* `presentar` tapa la categoría con Forzada, y Forzada no se busca: no hubo
     nada que decidir. Sin pasar por `presentar` esta jugada saldría como grave. */
  const filas = filasCurva([0], ["grave"]);
  filas[0].forzada = true;
  assert.deepEqual(A.curvaVentaja(filas, null, false).marcas, []);
});

test("con un lado conocido se marcan solo las jugadas del usuario", () => {
  const cats = ["grave", "grave", "grave", "grave"];
  const filas = filasCurva([0, 0, 0, 0], cats);
  assert.deepEqual(A.curvaVentaja(filas, "w", false).marcas.map(m => m.i), [0, 2]);
  assert.deepEqual(A.curvaVentaja(filas, "b", false).marcas.map(m => m.i), [1, 3]);
  assert.deepEqual(A.curvaVentaja(filas, "b", true).marcas.map(m => m.i), [0, 1, 2, 3],
                   "con 'Pintar las dos' vuelven todas");
  assert.deepEqual(A.curvaVentaja(filas, null, false).marcas.map(m => m.i), [0, 1, 2, 3],
                   "sin saber de qué lado jugaba, tampoco se esconde nada");
});

test("una partida sin filas no rompe la curva", () => {
  assert.deepEqual(A.curvaVentaja([], null, false), { puntos: [], marcas: [] });
});

test("el toque sobre la curva cae en la jugada de abajo", () => {
  /* La inversa de ejeX, y es lo que hace que el dedo caiga siempre en algo:
     el borde izquierdo es la posición inicial (v0.124) y el derecho la última, sin
     agujeros ni índices fuera de rango. */
  assert.equal(A.jugadaEnLaCurva(0, 10), -1, "el punto 0 es la posición inicial (v0.124)");
  assert.equal(A.jugadaEnLaCurva(0.04, 10), -1);
  assert.equal(A.jugadaEnLaCurva(0.06, 10), 0, "y el punto 1, la primera jugada");
  assert.equal(A.jugadaEnLaCurva(1, 10), 9);
  assert.equal(A.jugadaEnLaCurva(0.54, 10), 4, "5,4 cae en el punto 5, que es la jugada 4");
  assert.equal(A.jugadaEnLaCurva(0.56, 10), 5, "y 5,6 en el punto 6, que es la jugada 5");
  assert.equal(A.jugadaEnLaCurva(-0.3, 10), -1, "un toque afuera no se sale del rango");
  assert.equal(A.jugadaEnLaCurva(1.3, 10), 9);
  assert.equal(A.jugadaEnLaCurva(0.5, 0), -1, "sin jugadas no hay a dónde ir");
});

test("los puntos de la curva NO van adentro del SVG", () => {
  /* Con preserveAspectRatio="none" la tira se estira al ancho que haya y todo
     se deforma en el eje x: un <circle> saldría óvalo, y de un ancho distinto en
     cada partida según cuántas jugadas tenga. Por eso los puntos son elementos
     HTML posicionados en porcentaje, que se miden contra el contenedor. */
  const conComentarios = html.slice(html.indexOf("function dibujarCurva"),
                                    html.indexOf("/* Temas de tablero"));
  /* sin los comentarios: el de acá al lado NOMBRA a <circle> para explicar por
     qué no se usa, y buscar el texto pelado se agarraba de esa explicación */
  const f = conComentarios.replace(/\/\*[\s\S]*?\*\//g, "");
  assert.ok(!f.includes("<circle"), "un círculo adentro del SVG sale deformado");
  assert.ok(f.includes('preserveAspectRatio="none"'));
  assert.ok(f.includes('border-radius: 50%') === false, "el redondeo va en el CSS");
  assert.ok(html.includes(".curva .pt { position: absolute; border-radius: 50%"),
            "el punto se redondea desde el CSS, sobre un elemento sin deformar");
  /* lo que sí queda adentro del SVG se defiende con non-scaling-stroke, que deja
     el grosor en píxeles de pantalla: la línea, la mitad y las dos del "estás
     acá" */
  assert.equal((f.match(/non-scaling-stroke/g) || []).length, 4);
});

test("el 'estás acá' no usa ninguno de los colores de las categorías", () => {
  /* Los diez colores ya significan algo. Un color nuevo al lado de ellos se lee
     como una categoría más, así que el marcador va sin color: línea clara con
     funda oscura, los dos tonos que ya usa la barra. */
  const f = html.slice(html.indexOf("function dibujarCurva"),
                       html.indexOf("/* Temas de tablero"));
  const aca = f.slice(f.indexOf("const aca ="), f.indexOf('class="pt"'));
  assert.ok(!aca.includes("var(--c-"), "el marcador no toma un color de categoría");
  assert.ok(aca.includes('stroke="var(--eval-negras)"') && aca.includes('stroke="var(--eval-blancas)"'),
            "la funda oscura y la línea clara son los dos tonos de la barra");
});

test("el tablero de fábrica es el de A, y la madera guardada sola no se hereda (v0.97)", () => {
  /* Hasta la v0.96 el tema se guardaba SIEMPRE al cargar: todos los teléfonos
     tienen "madera" escrito aunque nadie la haya elegido. */
  const t = html.slice(html.indexOf("const TEMAS = {"), html.indexOf("function aplicarTema"));
  assert.ok(/noche:\s*\{[^}]*claro: "#e6e1d3", oscuro: "#7f9466"/.test(t), "Noche con las casillas de A");
  const ini = html.slice(html.indexOf("(function iniciarTema"), html.indexOf("let GIRADO"));
  assert.ok(ini.includes('viejo !== "madera"'), "la madera vieja no se hereda");
  assert.ok(ini.includes('getItem("tablero")'), "la clave nueva manda");
  assert.ok(/--claro: #e6e1d3; --oscuro: #7f9466;/.test(html), "y el :root arranca igual, sin parpadeo");
});

test("el violeta de lo inventado, como texto, es el que se lee sobre el fondo (v0.97)", () => {
  const css = html.slice(html.indexOf("<style>"), html.indexOf("</style>"));
  assert.ok(!css.includes("#6a1b9a"), "el #6a1b9a da 1,8:1 sobre el fondo: solo para la flecha");
  assert.ok(css.includes(".tira .jg.inv { color: var(--inventada); }"));
});

test("las marcas se dibujan DESPUÉS del 'estás acá'", () => {
  /* Si no, la marca de la jugada que se está mirando queda tapada justo por la
     raya que dice que la estás mirando, que es la única que nunca puede
     desaparecer. Pasaba con la raya en la v0.58 y se vio en el celu. */
  const f = html.slice(html.indexOf("function dibujarCurva"),
                       html.indexOf("/* Temas de tablero"));
  const aca = f.indexOf("const aca =");
  assert.ok(aca > 0);
  assert.ok(f.indexOf('class="pt"') > aca, "el punto se dibuja después");
});

test("la curva se pinta con la misma regla de lado que la tira de jugadas", () => {
  /* Si se separaran, la curva marcaría jugadas del rival que la tira pinta en
     gris, o al revés. Comparten `lado` y VER_AMBOS, calculados una sola vez. */
  assert.ok(html.includes('$("curva").innerHTML = dibujarCurva(R.filas, pend ? -1 : IDX, lado, VER_AMBOS)'));
});

test("la curva marca con el punto chico, la única forma desde la v0.160", () => {
  /* Juan eligió "punto chico" al repasar la hoja; el punto con aro y la raya
     se sacaron en la v1.0.3. Sin selector y sin forma que elegir. */
  const f = html.slice(html.indexOf("function dibujarCurva"),
                       html.indexOf("/* Temas de tablero"));
  assert.ok(f.includes("width:6px;height:6px;"), "el punto mide 6 px");
  assert.ok(!f.includes("box-shadow"), "y no lleva aro");
  assert.ok(!html.includes("MARCAS_CURVA") && !html.includes("MARCA_CURVA"), "no quedan las formas");
  assert.ok(!html.includes('<select id="marcasCurva"'), "y el selector se fue");
});

test("una marca nunca se corta contra el borde de la tira", () => {
  /* Media marca cortada se lee como una marca más chica, y entonces el tamaño
     dejaría de significar lo mismo en todas. El punto de 6 px sobre una tira de
     46 tiene 3 de radio, o sea 6,5%: el margen tiene que cubrirlo. */
  const m = html.match(/const MARGEN_MARCA = (\d+);/);
  assert.ok(m, "se perdió MARGEN_MARCA");
  assert.ok(+m[1] >= 3 * 100 / 46 && +m[1] < 50, "cubre el radio y deja tira usable");
  const f = html.slice(html.indexOf("function dibujarCurva"), html.indexOf("/* Temas de tablero"));
  assert.ok(f.includes("Math.max(MARGEN_MARCA, Math.min(100 - MARGEN_MARCA, y))"), "y se aplica arriba y abajo");
});

/* --- el mate visto de los dos lados, v0.60 --- */

const UNA = () => A.prepararPartida("1. e4 e5");
const EVS = (a, b) => {
  const { jugadas } = UNA();
  return [a, b, { cp: 0, mate: null, mejor: "a2a3", segunda: null }];
};
const fila1 = (a, b, mateVista = 3) => {
  const { jugadas, fens } = UNA();
  return A.derivarFilas(jugadas, fens, EVS(a, b), { pos: new Set(), nombres: {} },
                        0, "critico", null, mateVista).filas[0];
};
const UCI_PRIMERA = UNA().jugadas[0].from + UNA().jugadas[0].to;

test("dar el mate no es soltarlo: `mate 0` es la partida terminada", () => {
  /* Reportado desde el celular: un `40. Qxg7#` salía "Omisión — había mate o
     material y se dejó pasar", con pérdida 0,00 y con "MEJOR: la jugada" al
     lado. Leído en voz alta no cerraba (§5 regla 9).

     La causa era una comparación: el mate que le queda al rival se mira con
     `sig < 0`, y cuando el mate se EJECUTA el motor dice `mate 0`, que en UCI
     significa "el que mueve ya está mateado". Cero no es menor que cero, así
     que la jugada que mataba caía del lado de "lo dejó pasar". */
  const f = fila1({ cp: null, mate: 1, mejor: UCI_PRIMERA, segunda: null },
                  { cp: null, mate: 0, mejor: null, segunda: null });
  assert.notEqual(f.cat, "omision", "jugó el mate: no dejó pasar nada");
  assert.equal(f.cat, "mejor");
  assert.deepEqual(f.senales, [], "y no hay nada que avisar");
});

test("el mate soltado de verdad sigue siendo Omisión", () => {
  /* La otra mitad del arreglo: el `<=` no puede haberse comido el caso que la
     v0.53 vino a resolver. Había mate en 1, se jugó otra cosa y el mate ya no
     está: eso sí es una omisión, valga lo que valga en centipeones. */
  const f = fila1({ cp: null, mate: 1, mejor: "d2d4", segunda: null },
                  { cp: 20, mate: null, mejor: "a7a6", segunda: null });
  assert.equal(f.cat, "omision");
  assert.ok(f.senales.some(s => s.includes("mate forzado en 1")));
});

test("permitir un mate se avisa, aunque la pérdida no lo note", () => {
  /* Es el espejo del mate soltado y falla por el MISMO motivo: la evaluación
     está topeada en 1000, así que caer de -8,16 a mate da 1,84 y no llega al
     corte de 3 de "Error grave". La tarjeta decía "Empeora la posición" y la
     barra, al lado, "-M1". */
  const f = fila1({ cp: -816, mate: null, mejor: "d2d4", segunda: null },
                  { cp: null, mate: 1, mejor: "a7a6", segunda: null });
  assert.ok(f.senales.includes("permite mate forzado en 1"), f.senales.join(" | "));
  /* Y la CATEGORÍA no se toca: cambiarla movería los conteos de todas las
     tablas, y esa decisión es del usuario. Por ahora la app avisa, no juzga. */
  assert.equal(f.cat, "error", "la etiqueta sigue saliendo de la pérdida");
  assert.equal(f.perdida, 1.84);
});

test("si ya te estaban matando, permitirlo otra vez no es un hallazgo", () => {
  /* Misma decisión que la del mate estirado: la señal se dispara UNA vez, en la
     jugada que crea el mate, y no en todas las que vienen después. Sin esto una
     partida perdida se llenaría del mismo cartel repetido. */
  const f = fila1({ cp: null, mate: -2, mejor: "d2d4", segunda: null },
                  { cp: null, mate: 1, mejor: "a7a6", segunda: null });
  assert.deepEqual(f.senales.filter(s => s.startsWith("permite")), []);
});

test("la barra dice 'mate' y no 'M0' cuando la partida terminó", () => {
  /* "M0" es como lo dice el motor, no como lo diría una persona. Quién ganó ya
     lo dice la barra, que en esa posición está llena de una sola punta. */
  assert.equal(A.textoEval({ cp: null, mate: 0 }, "b"), "mate");
  assert.equal(A.textoEval({ cp: null, mate: 0 }, "w"), "mate");
  /* y los mates de verdad no se tocaron */
  assert.equal(A.textoEval({ cp: null, mate: 3 }, "w"), "M3");
  assert.equal(A.textoEval({ cp: null, mate: 3 }, "b"), "-M3");
  assert.equal(A.textoEval({ cp: -50, mate: null }, "w"), "-0.50");
});

test("la barra vertical acorta el número largo en vez de achicar la letra (v0.105)", () => {
  /* a 11 px "+10.00" no entra en los 36 de la barra, y la barra recorta sin avisar */
  assert.equal(A.textoBarra("+0.26"), "+0.26");
  assert.equal(A.textoBarra("-9.99"), "-9.99");
  assert.equal(A.textoBarra("+10.00"), "+10.0");
  assert.equal(A.textoBarra("-35.47"), "-35.5");
  assert.equal(A.textoBarra("-100.00"), "-100");
  assert.equal(A.textoBarra("+153.60"), "+154");
  /* lo que no es un número se queda como está */
  for (const t of ["M3", "-M12", "mate", "1-0", "Tablas"]) assert.equal(A.textoBarra(t), t);
});

/* --- cómo termina la partida, v0.61 --- */

test("el remate se lee del tablero, no del encabezado del PGN", () => {
  /* `desenlace()`, en el bloque de tablas, sale de las cabeceras y contesta
     "cómo terminó" para el mes. Esta contesta otra cosa: si la posición está
     terminada EN EL TABLERO, que es lo que decide si se pisa la evaluación. */
  const fin = ms => {
    const { fens } = A.prepararPartida(ms);
    return A.remateEnTablero(fens[fens.length - 1]);
  };
  assert.equal(fin("1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7#"), "1-0");
  assert.equal(fin("1. f3 e5 2. g4 Qh4#"), "0-1", "el mate de las negras es 0-1");
  assert.equal(fin("1. e3 a5 2. Qh5 Ra6 3. Qxa5 h5 4. Qxc7 Rah6 5. h4 f6 6. Qxd7+ Kf7" +
                   " 7. Qxb7 Qd3 8. Qxb8 Qh7 9. Qxc8 Kg6 10. Qe6"), "tablas",
               "el ahogado son tablas");
  assert.equal(fin("1. e4 e5"), null, "una posición viva no tiene remate");
});

test("las tablas por material insuficiente también son un remate", () => {
  /* Sale del FEN igual que el ahogado: dos reyes solos no es una posición que
     el motor esté evaluando, es una partida terminada. */
  assert.equal(A.remateEnTablero("4k3/8/8/8/8/8/8/4K3 w - - 0 60"), "tablas");
  /* y la regla de las 50 jugadas, que viaja en el propio FEN */
  assert.equal(A.remateEnTablero("4k3/8/8/8/8/8/4Q3/4K3 w - - 100 80"), "tablas");
  assert.equal(A.remateEnTablero("4k3/8/8/8/8/8/4Q3/4K3 w - - 99 80"), null,
               "a 99 la partida sigue");
});

test("la triple repetición NO se caza, y está anotado", () => {
  /* No está en el FEN sino en la historia de la partida, y acá se arranca de
     una posición suelta. Una tablas por repetición o por acuerdo sigue
     mostrando la evaluación, igual que un abandono. La prueba existe para que
     la limitación sea una decisión escrita y no una sorpresa. */
  const { fens } = A.prepararPartida("1. Nf3 Nf6 2. Ng1 Ng8 3. Nf3 Nf6 4. Ng1 Ng8");
  assert.equal(A.remateEnTablero(fens[fens.length - 1]), null);
});

test("con la partida terminada la barra muestra el resultado y se llena entera", () => {
  const { jugadas, fens } = A.prepararPartida("1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7#");
  const evs = fens.map((f, i) => i === fens.length - 1
    ? { cp: null, mate: 0, mejor: null, segunda: null }
    : { cp: 30, mate: null, mejor: "e2e4", segunda: null });
  const filas = A.derivarFilas(jugadas, fens, evs, { pos: new Set(), nombres: {} }).filas;
  const ultima = filas[filas.length - 1];
  assert.equal(ultima.remate, "1-0");
  assert.equal(ultima.evalTexto, "1-0", "el resultado le gana a 'mate' y a 'M0'");
  /* y ninguna otra fila lo lleva: una posición terminal corta la partida */
  assert.deepEqual(filas.slice(0, -1).map(f => f.remate), filas.slice(0, -1).map(() => null));
  assert.equal(A.llenadoBarra(ultima), 100, "y la barra va entera");
});

test("el remate devuelve una CLAVE, y el texto vive en un solo lugar", () => {
  /* "½-½" duró una versión: el glifo es diminuto a los 9,5 px del número de la
     barra. Separar la clave del texto es lo que hizo que cambiarlo por "Tablas"
     fuera una línea y no una cacería. */
  assert.deepEqual(A.TEXTO_REMATE, { "1-0": "1-0", "0-1": "0-1", tablas: "Tablas" });
});

test("un mate forzado llena la barra entera, aunque la partida siga", () => {
  /* La evaluación se topea en 1000, así que un mate en 5 y un +9,90 pintan casi
     la misma barra: 97,5 contra 97,2. Es la MISMA saturación que obligó a
     inventar "Omisión" en la v0.53, pero en la barra. Llenarla entera desatura
     lo único que la escala no puede expresar. */
  assert.ok(Math.abs(A.winPct(1000) - A.winPct(990)) < 0.5,
            "las dos evaluaciones son indistinguibles: ese es el problema");
  assert.equal(A.llenadoBarra({ mateDe: "w", evalBlancas: 1000 }), 100);
  assert.equal(A.llenadoBarra({ mateDe: "b", evalBlancas: -1000 }), 0);
  /* y sin mate vuelve el tope, que es lo que deja ver que el mate se soltó */
  const soltado = A.llenadoBarra({ mateDe: null, evalBlancas: 980 });
  assert.ok(soltado > 90 && soltado < 98, `quedó en ${soltado}`);
});

test("los tres llenados de la barra, y su orden de precedencia", () => {
  /* El remate le gana al mate forzado: la última jugada de un mate tiene las dos
     cosas y lo que corresponde mostrar es el resultado. */
  assert.equal(A.llenadoBarra({ remate: "1-0", mateDe: "w" }), 100);
  assert.equal(A.llenadoBarra({ remate: "0-1", mateDe: "b" }), 0);
  assert.equal(A.llenadoBarra({ remate: "tablas" }), 50, "las tablas parten la barra al medio");
  assert.equal(A.llenadoBarra({ remate: null, mateDe: null, evalBlancas: 0 }), 50);
});

/* --- cómo terminó la partida, en la pantalla de revisión (v0.63) --- */

test("comoTermino cubre también las partidas que NO terminan en el tablero", () => {
  /* Era el agujero: un abandono o una perdida por tiempo terminan en una
     posición viva, así que `remateEnTablero` no las ve y la barra muestra la
     evaluación —con razón—, pero nada decía que la partida había terminado. */
  assert.deepEqual(T.comoTermino({ Result: "1-0" },
    { white: { result: "win" }, black: { result: "resigned" } }),
    { res: "1-0", motivo: "abandono" });
  assert.deepEqual(T.comoTermino({ Result: "0-1" },
    { white: { result: "timeout" }, black: { result: "win" } }),
    { res: "0-1", motivo: "tiempo" });
});

test("el motivo lo escribe el que NO ganó, y en tablas lo traen los dos", () => {
  /* chess.com le pone "win" al ganador y el detalle al otro. Es la misma regla
     que `motivoDesenlace`, pero sin necesitar de qué lado jugaba el usuario:
     un PGN pegado no lo sabe y aun así el resultado se puede mostrar. */
  assert.equal(T.comoTermino({ Result: "1/2-1/2" },
    { white: { result: "agreed" }, black: { result: "agreed" } }).motivo, "acuerdo");
  assert.equal(T.comoTermino({ Result: "1/2-1/2" },
    { white: { result: "50move" }, black: { result: "50move" } }).motivo,
    "regla de 50 jugadas");
});

test("sin resultado conocido no se inventa nada", () => {
  /* Callarse es mejor que inventar: ahí la cabecera queda como estaba. */
  assert.equal(T.comoTermino({ Result: "*" }, null), null);
  assert.equal(T.comoTermino({}, null), null);
  assert.equal(T.comoTermino(null, null), null);
  /* y con un PGN pegado hay resultado pero no motivo: degrada, no se rompe */
  assert.deepEqual(T.comoTermino({ Result: "1-0" }, null), { res: "1-0", motivo: null });
});

test("el cierre cuenta JUGADAS DE AJEDREZ, no filas", () => {
  /* `filas.length` son medias jugadas: en la partida de prueba da 36 cuando en
     ajedrez son 18. El número sale del `n` de la última fila, que es el mismo
     que muestra la tarjeta del veredicto. Es lo que deja UN SOLO sistema de
     numeración en toda la vista. */
  const filas = [{ n: 1 }, { n: 1 }, { n: 2 }, { n: 2 }, { n: 3 }];
  const html_ = T.cierreDeLaTira({ res: "1-0", motivo: "abandono" }, filas);
  assert.ok(html_.includes("3 jugadas"), html_);
  assert.ok(!html_.includes("5 jugadas"), "5 son las filas, no las jugadas");
});

test("el cierre calla el motivo cuando no lo hay, y no aparece sin resultado", () => {
  assert.equal(T.cierreDeLaTira(null, [{ n: 3 }]), "");
  assert.equal(T.cierreDeLaTira({ res: "1-0", motivo: null }, []), "");
  const sinMotivo = T.cierreDeLaTira({ res: "1-0", motivo: null }, [{ n: 3 }]);
  assert.ok(sinMotivo.includes("<b>1-0</b> \u00b7 3 jugadas"), sinMotivo);
  /* desde la v0.74 el cierre es un eslabón MÁS de la tira horizontal, no un
     renglón abajo de una lista: por eso es un <span> y no un <div> */
  assert.ok(sinMotivo.startsWith("<span class=\"cierre\">"), sinMotivo);
});

test("la cabecera perdió el contador de medias jugadas", () => {
  /* Contaba plies, así que la misma posición tenía dos números en la misma
     pantalla: la tarjeta "18… Kg8" y el contador "36 de 36". */
  assert.ok(!html.includes("jugada ${IDX + 1} de"), "volvió el contador");
  assert.ok(!html.includes('id="revJugada"'), "y su elemento");
  assert.ok(html.includes('$("revFin").textContent = fin || "";'));
});

test("el nombre del rival cede y el resultado no", () => {
  /* El nombre de chess.com puede tener 25 caracteres: sin el recorte parte el
     renglón en dos y empuja el tablero hacia abajo. Medido: con el recorte,
     0 de 30 combinaciones de nombre y resultado envuelven. */
  /* desde la v0.123 vive en la barra de título: el nombre se recorta, la
     fuerza y el resultado nunca */
  assert.ok(html.includes(".cabTit .rival { font-weight: 700; min-width: 0; overflow: hidden; text-overflow: ellipsis; }"));
  assert.ok(html.includes(".cabTit .elo { flex: none;"));
  assert.ok(html.includes(".cabTit .fin { flex: none;"));
});

test("la tira se centra sola en la jugada actual", () => {
  /* De acá sale, sin ninguna regla extra, que SIEMPRE se vea que hay más para
     los dos lados cuando lo hay: la tira lleva la partida entera y la actual va
     al medio. Reemplaza al scroll de la lista vertical, que hasta la v0.73
     tenía además un caso especial para que el cierre se viera en la última. */
  assert.ok(html.includes("function centrarTira()"));
  assert.ok(html.includes("let x = sel.offsetLeft - (sc.clientWidth - sel.offsetWidth) / 2;"));
  assert.ok(html.includes("sc.scrollLeft = x;"));
  /* y el scroll se mueve a mano, no con scrollIntoView, que arrastra la página */
  const cuerpo = html.slice(html.indexOf("function centrarTira()"),
                            html.indexOf("function irA(i)"));
  assert.ok(!cuerpo.includes("scrollIntoView"));
});

test("con una variante la tira no corta una jugada contra ‹ ni pega la elegida a › (v0.182)", () => {
  /* el corte del borde izquierdo se corre al borde de una jugada, y al final
     el hueco de la cola se estira lo que falta; `mirar` lo mide en el navegador */
  const cuerpo = html.slice(html.indexOf("function centrarTira()"), html.indexOf("function irA(i)"));
  assert.ok(cuerpo.includes('classList.contains("conVariante")'));
  assert.ok(cuerpo.includes('sc.style.setProperty("--colaVar", (F + sig - max) + "px");'));
  assert.ok(html.includes('#zonaRevision.conVariante #tiraSc::after { content: ""; flex: 0 0 var(--colaVar, 24px); }'));
});

test("en la compu el orden de Tab sigue al de lectura, sin tabindex positivos (v0.182.1)", () => {
  assert.ok(html.includes("function ordenDeTab(compu)"));
  assert.ok(html.includes("ordenDeTab(window.matchMedia(CORTE_ANCHO).matches);"));
  /* las tres mejores, debajo de la curva, van detrás de Mejor en el HTML */
  assert.ok(html.includes('if (abajo) { if (a.previousElementSibling !== pab) pab.after(a); }'));
  /* y en la compu, sin bajar, adentro de la cabecera de la jugada (v1.8) */
  assert.ok(html.includes('else if (enPieza) { if (a.previousElementSibling !== met) met.after(a); }'));
  assert.ok(!/tabindex="[1-9]/.test(html));
});

test("el cuadrito Mejor no corta \"la jugada\": si no entra dice \"esta\" (v0.182.2)", () => {
  assert.ok(html.includes('if ($("mMejor").textContent === "la jugada" && $("mMejor").scrollWidth > $("mMejor").clientWidth)'));
  assert.ok(html.includes('$("mMejor").textContent = "esta";'));
});

test("la tipografía se mide en el navegador, no se escriben números fijos", () => {
  /* `system-ui` es Roboto en Android y otra cosa en cada aparato, así que un
     número fijo alinearía bien en uno y mal en el resto. Y la base del renglón
     se mide con una sonda, no se calcula: calcularla obliga a suponer cómo
     reparte el interlineado el navegador. */
  const cuerpo = html.slice(html.indexOf("function medirTira()"),
                            html.indexOf("function centrarTira()"));
  assert.ok(cuerpo.includes("actualBoundingBoxAscent"), "la altura de la mayúscula");
  assert.ok(cuerpo.includes('display:inline-block;width:0;height:0'), "la sonda de la base");
  assert.ok(cuerpo.includes("--galon") && cuerpo.includes("--jgArriba"),
    "deja las dos correcciones en variables CSS");
  /* PRIMERO el recuadro y DESPUÉS el galón: repartir el relleno corre la base */
  assert.ok(cuerpo.indexOf("--jgArriba") < cuerpo.indexOf("--galon"),
    "el orden importa y está al revés");
  assert.ok(cuerpo.includes("const b2 = base()"), "la base se vuelve a medir después");
  assert.ok(cuerpo.includes("if (!cap) { TIRA_MEDIDA = true; return; }"),
    "sin la métrica, se queda con el relleno parejo en vez de romperse");
});

test("el JSON del mes viaja hasta la revisión (v0.63.1)", () => {
  /* El PGN trae el resultado pero NO el motivo —abandono, tiempo, acuerdo—:
     eso solo está en el JSON del mes. Se elige en la lista y se necesita mucho
     después, en la revisión.

     Hay TRES caminos a la revisión y en la v0.63 el motivo solo salía en uno:
     el del mes, que pega `r.meta = g` por su cuenta. El camino común —elegir
     una partida y analizarla— perdía el JSON, así que el motivo no aparecía
     nunca. Lo reportó el usuario. */
  assert.ok(html.includes("let ELEGIDA_META = null;"), "falta la global");
  assert.ok(html.includes("ELEGIDA_META = g;"), "no se guarda al elegir de la lista");
  assert.ok(html.includes("R.meta = ELEGIDA_META;"), "no se engancha al analizar");
  /* y se limpia en los dos lugares donde deja de haber partida elegida, o una
     partida pegada heredaría el motivo de la anterior */
  assert.equal((html.match(/ELEGIDA_META = null;/g) || []).length, 4,
               "la global, el reset de la lista, el PGN pegado y lo jugado en Posiciones (v1.5)");
});


/* LO JUGADO EN POSICIONES VA AL ANÁLISIS (v1.5): el arranque viaja en la
   cabecera FEN, y el turno y el número salen del FEN, no de contar desde la
   jugada 1 con blancas. Sin esto, una partida que arranca con negras salía
   con los turnos cruzados: la precisión de cada lado era la del otro. */
test("una partida desde una posición se analiza desde esa posición (v1.5)", () => {
  const ini = "4k3/8/8/8/8/8/4P3/4K3 b - - 0 23";
  const pgn = `[White "Vos"]\n[Black "Motor, nivel 4"]\n[Result "*"]\n[SetUp "1"]\n[FEN "${ini}"]\n\n23... Kd7 24. e4 Kc6 *`;
  const { fens, jugadas } = A.prepararPartida(pgn);
  assert.equal(fens[0], ini);
  assert.equal(jugadas.length, 3);
  const evs = fens.map(() => ({ cp: 0, mejor: null }));
  const { filas } = A.derivarFilas(jugadas, fens, evs, { pos: new Set(), nombres: {} });
  assert.deepEqual(filas.map(f => f.turno + f.n), ["b23", "w24", "b24"]);
  assert.deepEqual(A.precisionesRapidas(fens, evs, { pos: new Set() }).map(f => f.turno), ["b", "w", "b"]);
  /* un FEN de afuera con enroques que el tablero no sostiene se limpia:
     "KQkq" sin torres cuelga a Stockfish (revisor de ajedrez, v1.5) */
  assert.equal(A.prepararPartida('[SetUp "1"]\n[FEN "4k3/8/8/8/8/8/4P3/4K3 w KQkq - 0 1"]\n\n1. e4 Kd7 *').fens[0],
               "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1");
  /* las comidas se cuentan contra el arranque, no contra el juego completo */
  assert.deepEqual(A.piezasComidas(fens[3], fens[0]), { w: {}, b: {}, dif: 1 });
  assert.deepEqual(A.piezasComidas("4k3/8/8/8/8/8/8/4K3 w - - 0 30", ini).w, { p: 1 });
  /* y una partida normal sigue contando igual */
  const n = A.prepararPartida("1. e4 e5 2. Nf3");
  assert.deepEqual(A.derivarFilas(n.jugadas, n.fens, n.fens.map(() => ({ cp: 0 })), { pos: new Set(), nombres: {} })
    .filas.map(f => f.turno + f.n), ["w1", "b1", "w2"]);
});


/* ================= la explicación de la jugada (v0.64) ================== */

/* Todas estas prueban FRASES, y las frases son lo que el usuario lee. Cada una
   arma una fila de verdad con derivarFilas —no un objeto a mano— para que si
   un campo cambia de nombre o de signo, la prueba se caiga acá y no en el celu.
   Las posiciones se verifican con chess.js, nunca de memoria (§10). */

const SIN_LIBRO_EXP = { pos: new Set(), nombres: {} };
const unaFila = (fenAntes, san, evs, desde = 0) => {
  const j = new Chess(fenAntes);
  const hecho = j.move(san);
  assert.ok(hecho, san + " tiene que ser legal en " + fenAntes);
  return A.derivarFilas([hecho], [fenAntes, j.fen()], evs, SIN_LIBRO_EXP,
                        desde, "critico", null).filas[0];
};

/* la dama blanca se para en d5, donde la come el peón de e6 y nadie recaptura */
const DAMA_COLGADA = "4k3/8/4p3/8/8/8/8/3QK3 w - - 0 1";
const EVS_DAMA = () => [
  { cp: 400, mate: null, mejor: "d1d4", segunda: { cp: 380, mate: null } },
  { cp: 900, mate: null, mejor: "e6d5", segunda: null }
];

test("la explicación nombra la pieza y la casilla, que es lo que la señal no dice", () => {
  const f = unaFila(DAMA_COLGADA, "Qd5", EVS_DAMA());
  assert.equal(f.colgada, true);
  assert.equal(A.explicarJugada(f, "Qd4", null),
    "La dama queda comible en d5. La posición pasa de ganando a perdiendo.");
});

test("con el lado del usuario sabido, la frase tutea la pieza", () => {
  const f = unaFila(DAMA_COLGADA, "Qd5", EVS_DAMA());
  assert.ok(A.explicarJugada(f, "Qd4", true).startsWith("Tu dama"));
  assert.ok(A.explicarJugada(f, "Qd4", false).startsWith("La dama"),
    "la del rival no es tuya");
  assert.ok(A.explicarJugada(f, "Qd4", null).startsWith("La dama"),
    "con un PGN pegado no se sabe, y ahí no se tutea");
});

test("nunca más de dos frases: es una tarjeta de celular", () => {
  const f = unaFila(DAMA_COLGADA, "Qd5", EVS_DAMA());
  for (const mio of [true, false, null])
    assert.ok(A.explicarJugada(f, "Qd4", mio).split(". ").length <= 2);
});

test("el material se cuenta en peones, y nunca dice qué pieza es", () => {
  /* Torre blanca en d1 y dama negra colgada en d8: en vez de Rxd8 se toma el
     peón de a7. El campo `gana` es un VALOR y con recaptura es una diferencia, así que
     traducirlo a "una dama" sería inventar. */
  const f = unaFila("3qk3/p6p/8/8/8/8/7P/R2RK3 w - - 0 1", "Rxa7",
    [{ cp: 300, mate: null, mejor: "d1d8", segunda: null },
     { cp: -100, mate: null, mejor: "d8d1", segunda: null }]);
  const dice = A.explicarJugada(f, "Rxd8", true);
  /* desde la v1.21 nombra las dos piezas cuando el saldo es exactamente lo
     comido menos la que come (revisor de ajedrez): no inventa nada */
  assert.ok(dice.includes("que ganaba la dama por una torre"), dice);
  assert.equal(A.enPeones(1), "un peón", "y en singular no dice 1 peones");
});

test("un mate soltado se explica con la jugada que lo daba", () => {
  const { jugadas, fens } = A.prepararPartida("1. e4 e5");
  const f = A.derivarFilas(jugadas, fens, [
    { cp: null, mate: 8, mejor: "d4d5", segunda: null },
    { cp: -980, mate: null, mejor: "a7a6", segunda: null },
    { cp: 980, mate: null, mejor: "a2a3", segunda: null }
  ], SIN_LIBRO_EXP, 0, "critico", null, 99).filas[0];
  assert.equal(A.explicarJugada(f, "Rd5", true), "Había mate forzado en 8, con Rd5.");
  assert.equal(A.explicarJugada(f, null, true), "Había mate forzado en 8.",
    "sin el SAN de la mejor la frase se corta sola, no inventa");
});

test("el mate en contra se dice, y calla el rumbo: la evaluación está saturada", () => {
  /* 1. f3 e5 2. g4?? Qh4#. La posición la verifica chess.js. */
  const { jugadas, fens } = A.prepararPartida("1. f3 e5 2. g4 Qh4#");
  const f = A.derivarFilas(jugadas, fens, [
    { cp: 20, mate: null, mejor: "e2e4", segunda: null },
    { cp: -30, mate: null, mejor: "e7e5", segunda: null },
    { cp: 10, mate: null, mejor: "d2d4", segunda: null },
    { cp: null, mate: 1, mejor: "d8h4", segunda: null },
    { cp: null, mate: 0, mejor: null, segunda: null }
  ], SIN_LIBRO_EXP, 0, "critico", null).filas;
  assert.equal(f[2].mateContra, 1, "la fila guarda el número, no solo la señal");
  assert.equal(A.explicarJugada(f[2], "d4", true),
    "Deja mate forzado en 1 en contra. La mejor era d4.");
  assert.ok(!A.explicarJugada(f[2], "d4", true).includes("pasa de"),
    "con mate forzado el número está topeado en 1000 y el rumbo mentiría");
});

test('"era la única" solo lo dice el Genial que entró por el hueco', () => {
  /* La misma jugada con dos evaluaciones: una donde le saca 220 a la segunda y
     otra donde entra por cruce de banda. La categoría es la misma y la frase
     NO puede serlo: solo una de las dos significa "no había otra". */
  const antes = "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4";
  const porHueco = unaFila(antes, "d3",
    [{ cp: 60, mate: null, mejor: "d2d3", segunda: { cp: -160, mate: null } },
     { cp: -60, mate: null, mejor: "d7d6", segunda: null }]);
  const porCruce = unaFila(antes, "d3",
    [{ cp: -250, mate: null, mejor: "d2d3", segunda: { cp: -290, mate: null } },
     { cp: 10, mate: null, mejor: "d7d6", segunda: null }]);
  assert.equal(porHueco.cat, "genial");
  assert.equal(porCruce.cat, "genial");
  assert.equal(porHueco.unicaBuena, true);
  assert.equal(porCruce.unicaBuena, false);
  assert.equal(A.explicarJugada(porHueco, null, true),
    "Era la única: la segunda del motor quedaba 2.20 atrás.");
  assert.equal(A.explicarJugada(porCruce, null, true),
    "La posición pasa de perdiendo a parejo.");
});

test("una forzada no se explica: no hubo nada que elegir", () => {
  /* rey blanco en h1 en jaque de la torre de a1, con g2 propio y h2 libre:
     Kh2 es la única legal, y chess.js lo confirma en la prueba de abajo */
  const f = unaFila("7k/8/8/8/8/8/6P1/r6K w - - 0 1", "Kh2",
    [{ cp: -900, mate: null, mejor: "h1g1", segunda: null },
     { cp: 900, mate: null, mejor: "a1a2", segunda: null }]);
  assert.equal(f.forzada, true, "tiene que ser la única legal");
  assert.equal(A.explicarJugada(f, null, true), "");
});

test("cuando no hay nada medido que decir, no se dice nada", () => {
  /* 2. Nf3, la mejor del motor, sin mecanismos y sin cambio de rumbo. Una
     frase de relleno en todas las jugadas enseña a no leer la tarjeta. */
  const { jugadas, fens } = A.prepararPartida("1. e4 e5 2. Nf3");
  const f = A.derivarFilas(jugadas, fens, [
    { cp: 20, mate: null, mejor: "e2e4", segunda: { cp: 10, mate: null } },
    { cp: -20, mate: null, mejor: "e7e5", segunda: null },
    { cp: 25, mate: null, mejor: "g1f3", segunda: { cp: 15, mate: null } },
    { cp: -25, mate: null, mejor: "b8c6", segunda: null }
  ], SIN_LIBRO_EXP, 0, "critico", null).filas[2];
  assert.equal(f.cat, "mejor");
  assert.equal(A.explicarJugada(f, null, true), "");
});

test("la explicación se deriva al pintar y no viaja en la caché", () => {
  /* Es lo que deja que una partida ya analizada estrene el texto sin volver a
     correr el motor: lo que se guarda son las evaluaciones, no las filas. */
  assert.ok(!html.includes("explicacion:"), "no hay campo guardado en la fila");
  assert.ok(html.includes("const partes = enInicio || pend ? [] : partesDeLaExplicacion("),
    "se arma en pintarRevision, en cada pintada");
  const campos = (html.match(/const CAMPOS_FLACOS = \[([^\]]+)\]/) || [])[1];
  for (const c of ["oportunidad", "cap", "mateContra", "unicaBuena"])
    assert.ok(!campos.includes('"' + c + '"'), c + " no tiene por qué viajar a las tablas");
});

test("la explicación y la frase fija nunca aparecen juntas", () => {
  /* El interruptor de las tres ubicaciones vivió de la v0.64 a la v0.72 y
     cumplió: el usuario eligió mirándolas. Quedó una sola forma, y la regla que
     la ordena es que donde va una no va la otra —el eco de la v0.44—. */
  assert.ok(!html.includes("DONDE_EXP"), "el interruptor se fue entero");
  assert.ok(!html.includes('id="dondeExp"'), "y su selector también");
  assert.ok(html.includes('$("vSub").classList.toggle("oculto", hayExp);'));
  assert.ok(html.includes('$("vExp").classList.toggle("oculto", !hayExp);'));
  assert.ok(html.includes('$("senales").classList.toggle("oculto", !abajo);'));
});

/* ================== probar una jugada (v0.65) ==================== */

/* Esto vive en el DOM y en el motor, así que lo que se puede probar acá es la
   ESTRUCTURA: que el camino sea el mismo que el de la partida y que no escriba
   donde no debe. Lo que hace falta mirar en la pantalla está en capturas/. */

test("la jugada probada se juzga por el MISMO camino que las de la partida", () => {
  /* Si se juzgara aparte, el día que cambie cómo se categoriza una jugada la
     variante diría otra cosa que la partida, sobre la misma posición. */
  const cuerpo = html.slice(html.indexOf("function probarJugada"),
                            html.indexOf("const jugadaReal"));
  assert.ok(cuerpo.includes("derivarFilas("), "arma la fila con derivarFilas");
  assert.ok(cuerpo.includes("[antes.ev, ev]"),
    "la evaluación de ANTES ya estaba: la de la partida, o la que dejó la jugada anterior");
  assert.ok(cuerpo.includes("MATE_VISTA()"), "y respeta el dial del usuario");
  assert.ok(cuerpo.includes("antes.previa"),
    "la jugada previa va, o una recaptura de la variante no se reconocería");
  assert.ok(cuerpo.includes("p.desde0 + k"),
    "el número de jugada y el turno siguen la cuenta de la partida");
});

test("encadenar N jugadas cuesta N evaluaciones, no 2N", () => {
  /* La posición de la que sale cada jugada ya está evaluada: la de arranque
     viene de la partida y el resto las dejó la jugada anterior. */
  const cuerpo = html.slice(html.indexOf("function probarJugada"),
                            html.indexOf("const jugadaReal"));
  assert.equal((cuerpo.match(/evaluarPosiciones\(/g) || []).length, 1);
  const vista = html.slice(html.indexOf("const posicionAntesDe"),
                           html.indexOf("function abrirPrueba"));
  assert.ok(vista.includes("R.evs[p.desde0]"), "la de arranque sale de la partida");
  assert.ok(vista.includes("p.linea[k - 1].ev"), "y el resto, de la jugada anterior");
});

test("jugar parado en el medio de la variante corta lo que venía después", () => {
  const cuerpo = html.slice(html.indexOf("function probarJugada"),
                            html.indexOf("const jugadaReal"));
  assert.ok(cuerpo.includes("p.linea = p.linea.slice(0, p.ver);"));
});

/* --- la cola de la v0.79 --- */

test("jugar una prueba NO espera al motor", () => {
  /* Es el pedido del usuario, y es lo único que hace que el tablero no demore:
     `probarJugada` mete la jugada, pinta y vuelve. Todo lo que espera está en
     la cola, que corre después. */
  const cuerpo = html.slice(html.indexOf("function probarJugada"),
                            html.indexOf("async function atenderCola"));
  assert.ok(!/\bawait\b/.test(cuerpo), "sin await: no espera nada");
  assert.ok(!/^async function probarJugada/m.test(html), "y no es async");
  assert.ok(cuerpo.indexOf("pintarRevision()") < cuerpo.indexOf("atenderCola()"),
    "primero dibuja, después encola");
  assert.ok(cuerpo.includes("fila: deLaPartida ? real : null, error: null"),
    "la jugada entra a la línea sin veredicto —salvo la de la partida, que ya lo tiene—, y por eso se puede dibujar ya");
});

test("la cola evalúa de a una y en orden", () => {
  /* De a una porque el grupo de motores es uno solo (§4.2), y EN ORDEN porque
     cada jugada se juzga con la evaluación de la anterior. */
  const cola = html.slice(html.indexOf("async function atenderCola"),
                          html.indexOf("const jugadaReal"));
  assert.ok(cola.includes("if (!p || p.corriendo) return;"), "una sola corriendo");
  assert.ok(cola.includes("p.linea.findIndex(x => !x.fila && !x.error)"),
    "siempre la primera sin veredicto");
  assert.ok(cola.includes("finally { p.corriendo = false; }"),
    "y la cola se libera aunque algo falle");
});

test("lo que vuelve tarde no pisa la pantalla: se mira por identidad", () => {
  /* Encadenando, el largo de la línea cambia todo el tiempo sin que la jugada
     que volvió deje de ser la misma, así que compararlo ya no sirve. Si se
     cortó la línea, la jugada que vuelve ya no está en su lugar. */
  const cola = html.slice(html.indexOf("async function atenderCola"),
                          html.indexOf("const jugadaReal"));
  assert.ok(cola.includes("if (PRUEBA !== p || p.linea[k] !== e) return;"));
  assert.ok(!cola.includes("p.linea.length !== k"), "y ya no por el largo");
});

test("ir y volver por la variante no vuelve a llamar al motor", () => {
  const cuerpo = html.slice(html.indexOf("function verDeLaVariante"),
                            html.indexOf("function tocarCasilla"));
  assert.ok(!cuerpo.includes("evaluarPosiciones"), "solo cambia qué se muestra");
  assert.ok(cuerpo.includes("PRUEBA.ver = k;"));
});

test("las dos puertas arrancan de posiciones distintas", () => {
  /* El botón pregunta "¿y si en vez de esto?" y arranca ANTES de la jugada;
     tocar una pieza pregunta "¿y ahora qué?" y arranca DESPUÉS, que es también
     lo que deja probar las del rival: ahí le toca a él. */
  /* Desde la v0.74 la ÚNICA puerta es tocar una pieza: el botón que abría una
     "en vez de esta jugada" se fue con la fila de botones grandes, que vivía
     donde no se ve el tablero. Para reemplazar una jugada propia se vuelve una
     con el galón y se toca ahí. */
  assert.ok(!html.includes("abrirPrueba(IDX);"), "la puerta del botón se fue");
  /* Desde la v0.152 tocar la pieza solo la marca; la variante se abre al
     JUGAR, y desde la posición de después. */
  assert.ok(html.includes("if (m) { abrirPrueba(IDX + 1); return void probarJugada(m); }"),
    "queda la de tocar una pieza, que arranca de la posición de después");
  assert.ok(html.includes('$("btnProbar").onclick = seguro("volver de la variante", salirDePrueba);'),
    "y el botón que queda solo sirve para salir");
});

test("la comparación contra la jugada real es solo para la primera", () => {
  /* De la segunda en adelante la posición ya no es la de la partida, así que no
     hay contra qué comparar. */
  assert.ok(html.includes('(p.ver === 1 ? (f === real ? " · es la de la partida" : contra) : "")'));
});

test("probar no escribe en el análisis ni en la caché", () => {
  const cuerpo = html.slice(html.indexOf("async function probarJugada"),
                            html.indexOf("function textoPrueba"));
  assert.ok(!cuerpo.includes("cache."), "la caché no se toca");
  assert.ok(!/R\.filas\[[^\]]*\]\s*=/.test(cuerpo), "R.filas tampoco");
  assert.ok(!cuerpo.includes("R.evs ="), "ni las evaluaciones de la partida");
});

test("la prueba se evalúa a la profundidad de la partida", () => {
  /* Números de distinta profundidad no se comparan (§5.3), y todo el sentido de
     esto es comparar contra lo que se jugó. */
  assert.ok(html.includes("const prof = R.profBase || +$(\"prof\").value || 16;"));
});

test("cambiar de jugada corta la prueba", () => {
  /* Una prueba pertenece a UNA posición. Va en irA, que es por donde pasan
     todos los caminos: los botones, la tira, la curva, las flechas y el
     deslizamiento. */
  const cuerpo = html.slice(html.indexOf("function irA(i) {"),
                            html.indexOf("let VER_AMBOS"));
  assert.ok(cuerpo.includes("PRUEBA = null;"), "irA la corta");
});

test("la flecha de la mejor tiene un interruptor, y el cuadrito juega (v0.117, v1.50)", () => {
  /* Había dos controles para la misma pregunta; quedó uno (v0.117). Desde la
     v1.50 el interruptor es su botón (al costado del tablero, en la barra de
     la compu o en la fila de Girar: el mismo manejador) y el cuadrito juega
     la mejor. Si vuelve el botón viejo o el vistazo de una jugada, son dos. */
  assert.ok(!html.includes('id="btnMejor"'), "el botón Siempre la mejor se fue");
  assert.ok(!/let MEJOR_EN|MEJOR_EN =/.test(html), "y el vistazo de una sola jugada");
  assert.ok(html.includes('for (const id of ["btnFlecha", "ctlFlecha", "btnFlechaFila"]) $(id).onclick = alternarMejor;'), "los tres botones alternan");
  assert.ok(html.includes('$("tileMejor").onclick = tocarMejor;'), "el cuadrito juega");
  const f = html.slice(html.indexOf("const alternarMejor"), html.indexOf("const tocarMejor"));
  assert.ok(f.includes('localStorage.setItem("siempreMejor"'), "y la preferencia se guarda");
});

test("'›' al final de la variante sigue la línea del motor (v1.50)", () => {
  /* la que sigue sale del `mejor` de la última posición de la variante, a la
     misma profundidad (no pide nada nuevo al motor); con la variante vacía
     (la de las alternativas) no, como las flechas y la rueda */
  const v = html.slice(html.indexOf("function laQueSigue()"), html.indexOf("function jugarLaMejor()"));
  assert.ok(v.includes("v.ev && v.ev.mejor"), "la siguiente es la mejor de lo que se ve");
  assert.ok(/PRUEBA\.linea\.length &&\s*PRUEBA\.ver === PRUEBA\.linea\.length/.test(v), "solo al final de una línea con jugadas");
  assert.ok(html.includes("PRUEBA.ver === PRUEBA.linea.length ? seguirLaLinea() : verDeLaVariante(PRUEBA.ver + 1)"), "› la usa");
  assert.ok(html.includes('$("sig").disabled = PRUEBA ? PRUEBA.ver === PRUEBA.linea.length && !hayLineaDelMotor()'), "› no se apaga si hay siguiente");
});

test("las zonas de toque de los galones se fueron, y los galones se quedaron", () => {
  /* El comentario de la v32 lo venía anunciando: las zonas se comen 10 px de
     las columnas a y h, "si alguna vez se puede tocar una casilla, hay que
     reducirlas". Se sacaron enteras: tocar una pieza gana sobre tocar para
     navegar, porque navegar tiene otros cuatro caminos y el toque sobre la
     pieza no tiene ninguno. El DIBUJO del galón se queda: es lo que avisa que
     el tablero se desliza. */
  assert.ok(!html.includes("data-nav"), "no queda ninguna zona de navegación");
  assert.ok(html.includes("s += galon(M / 2 - 1, 1)"), "el dibujo se queda");
  assert.ok(html.includes('data-sq="${sq}"'),
    "y las 64 casillas del tablero reciben el toque (no las marcas de la explicación, que también llevan data-sq)");
});

test("el tablero se toca siempre, no solo con una variante abierta", () => {
  /* Es lo que hace que tocar una pieza sea la puerta de entrada: si las
     casillas solo existieran adentro del modo, habría que entrar al modo antes
     de poder tocar, que es justo lo que se sacó. */
  const cuerpo = html.slice(html.indexOf("el tablero se toca SIEMPRE"),
                            html.indexOf('return s + "</svg>"'));
  assert.ok(!/if \(prueba\) \{[\s\S]*data-sq/.test(cuerpo),
    "las casillas no cuelgan de que haya prueba");
  assert.ok(cuerpo.includes("if (prueba && prueba.desde)"),
    "lo que sí depende de la prueba son las marcas");
});

test("deslizar recorre la variante cuando hay una abierta", () => {
  const cuerpo = html.slice(html.indexOf('$("tablero").addEventListener("touchend"'),
                            html.indexOf('$("tablero").addEventListener("click"'));
  assert.ok(cuerpo.includes("if (dx < 0) adelante(); else atras();"),
    "el mismo gesto para la misma promesa");
  assert.ok(html.includes("const atras = () => PRUEBA ? verDeLaVariante(PRUEBA.ver - 1) : irA(IDX - 1);"),
    "y adentro de la variante, anterior es la posición anterior DE LA VARIANTE");
});

test("no se puede probar mientras corre un análisis", () => {
  /* Los dos usan el mismo grupo de motores, y `pool.asegurar` puede cambiarle
     el MultiPV o el Hash a motores que están trabajando. */
  const cuerpo = html.slice(html.indexOf("function ocupado(si) {"),
                            html.indexOf("async function correrMes"));
  /* desde la v0.74 la variante se abre TOCANDO EL TABLERO y no con un botón,
     así que lo que se apaga es el toque y no un `disabled` */
  assert.ok(cuerpo.includes("TRABAJANDO = si;"));
  assert.ok(html.includes("if (TRABAJANDO) return;"), "y el tablero lo mira");
});

test("la coronación va a dama sin preguntar, y está dicho", () => {
  assert.ok(html.includes('(!x.promotion || x.promotion === "q")'));
});


/* --------- lo que la explicación aprendió a decir en la v0.67 --------- */

test("una captura sin recaptura nombra la pieza; con recaptura, el saldo", () => {
  /* Las dos frases dicen cosas distintas y las dos son ciertas. Nombrar la
     pieza cuando hay recaptura mentiría: cobrás una y entregás otra. */
  /* Dama negra colgada en a8 y el rey negro lejos: Qxa8 no se recaptura. En vez
     de eso las blancas mueven el rey. Las dos posiciones las verifica chess.js. */
  const sinRecaptura = unaFila("q6k/8/8/8/8/8/8/Q3K3 w - - 0 1", "Kf2",
    [{ cp: 300, mate: null, mejor: "a1a8", segunda: null },
     { cp: -100, mate: null, mejor: "h8g8", segunda: null }]);
  assert.equal(sinRecaptura.oportunidad.comida, "q", "se comía la dama");
  assert.equal(sinRecaptura.oportunidad.gana, 9, "y nadie recapturaba");
  assert.ok(A.explicarJugada(sinRecaptura, null, true).includes("se llevaba la dama"),
    A.explicarJugada(sinRecaptura, null, true));

  /* Torre d1 contra dama d8, pero el rey de e8 recaptura: ahí el saldo es 4 y
     nombrar la dama mentiría, porque entregás la torre. */
  const conRecaptura = unaFila("3qk3/p6p/8/8/8/8/7P/R2RK3 w - - 0 1", "Rxa7",
    [{ cp: 300, mate: null, mejor: "d1d8", segunda: null },
     { cp: -100, mate: null, mejor: "d8d1", segunda: null }]);
  assert.equal(conRecaptura.oportunidad.gana, 4, "9 de la dama menos 5 de la torre");
  const dice = A.explicarJugada(conRecaptura, null, true);
  assert.ok(dice.includes("ganaba la dama por una torre"), "dice lo que se paga: " + dice);
});

test("la respuesta del rival sale de una evaluación que ya estaba hecha", () => {
  /* Es la mejor de la posición SIGUIENTE, que el motor ya evaluó: la tarjeta la
     dice sin una sola llamada más. */
  const { jugadas, fens } = A.prepararPartida("1. e4 e5 2. Nf3");
  const filas = A.derivarFilas(jugadas, fens, [
    { cp: 20, mate: null, mejor: "e2e4", segunda: { cp: 10, mate: null } },
    { cp: -20, mate: null, mejor: "e7e5", segunda: null },
    { cp: 25, mate: null, mejor: "g1f3", segunda: { cp: 15, mate: null } },
    { cp: -25, mate: null, mejor: "b8c6", segunda: null }
  ], SIN_LIBRO_EXP, 0, "critico", null).filas;
  assert.equal(filas[2].mejorRival, "b8c6", "la mejor de la posición siguiente");
  assert.equal(A.explicarJugada(filas[2], null, true, "Nc6"), "El rival tiene Nc6.");
});

test("la respuesta del rival va última, y no tapa a lo que importa", () => {
  /* Casi siempre hay una, así que si fuera antes taparía a todo lo demás. */
  const f = unaFila(DAMA_COLGADA, "Qd5", EVS_DAMA());
  const dice = A.explicarJugada(f, "Qd4", true, "exd5");
  assert.ok(dice.startsWith("Tu dama queda comible"), dice);
  assert.ok(!dice.includes("El rival tiene"), "no entra: ya hay dos frases");
});

test("la alternativa no repite la jugada que la frase anterior ya nombró", () => {
  /* "Había mate forzado en 8, con Rd5. La mejor era Rd5." es el mismo eco que
     la v0.44 le sacó a las leyendas. */
  const { jugadas, fens } = A.prepararPartida("1. e4 e5");
  const f = A.derivarFilas(jugadas, fens, [
    { cp: null, mate: 8, mejor: "d4d5", segunda: null },
    { cp: -980, mate: null, mejor: "a7a6", segunda: null },
    { cp: 980, mate: null, mejor: "a2a3", segunda: null }
  ], SIN_LIBRO_EXP, 0, "critico", null, 99).filas[0];
  assert.equal(A.explicarJugada(f, "Rd5", true), "Había mate forzado en 8, con Rd5.");
});

test("una recaptura se dice, porque no es ni mérito ni descuido", () => {
  /* Es la misma distinción que le sacó los falsos positivos a "Genial": el
     material ya estaba perdido y solo lo estás recuperando. */
  const antes = "rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2";
  const j = new Chess(antes);
  const previa = { from: "d7", to: "d5", captured: undefined };
  const hecho = j.move("exd5");
  assert.ok(hecho, "exd5 tiene que ser legal");
  const f = A.derivarFilas([hecho], [antes, j.fen()], [
    { cp: 30, mate: null, mejor: "b1c3", segunda: { cp: 20, mate: null } },
    { cp: -30, mate: null, mejor: "d8d5", segunda: null }
  ], SIN_LIBRO_EXP, 2, "critico", null, 3,
     { from: "e4", to: "d5", captured: "p" }).filas[0];
  assert.equal(f.esRecaptura, true, "el rival comió en d5 y se recuperó ahí");
  assert.ok(A.explicarJugada(f, null, true).startsWith("Es una recaptura"),
    A.explicarJugada(f, null, true));
});

/* ---------- mirar la posición, no solo la fila (v0.68) ---------- */

test("observarJugada ve qué ataca la jugada, y solo lo que vale más", () => {
  /* d4 le pega al alfil de c5 con un peón. Un peón vale menos que un alfil, así
     que es una amenaza; atacar algo que vale igual o menos es una oferta de
     cambio y no cuenta. La posición la verifica chess.js. */
  const antes = "rnbqk1nr/pppp1ppp/8/2b1p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 4 3";
  const f = unaFila(antes, "d4",
    [{ cp: 30, mate: null, mejor: "d2d4", segunda: { cp: 10, mate: null } },
     { cp: -30, mate: null, mejor: "c5d4", segunda: null }], 4);
  const obs = A.observarJugada(f);
  assert.deepEqual(obs.amenazadas, [{ sq: "c5", pieza: "b" }]);
  assert.equal(A.explicarJugada(f, null, true, null, obs),
    "Ataca el alfil de c5 con un peón.");
});

test("una jugada que da jaque no dice que ataca al rey", () => {
  /* Con el turno dado vuelta, chess.js ofrece capturar al rey. Atacar al rey es
     dar jaque, y eso ya lo dice el propio SAN con su "+". */
  const antes = "rnbqkbnr/pppp1ppp/8/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq - 2 3";
  const f = unaFila(antes, "Bxf7+",
    [{ cp: 30, mate: null, mejor: "c4f7", segunda: { cp: 10, mate: null } },
     { cp: -30, mate: null, mejor: "e8f7", segunda: null }], 4);
  const obs = A.observarJugada(f);
  assert.ok(!obs.amenazadas.some(a => a.pieza === "k"),
    "el rey no está en la lista: " + JSON.stringify(obs.amenazadas));
});

test("observarJugada ve la pieza que ESTA jugada dejó sin defender", () => {
  /* Es el caso de la captura del usuario: "tu peón estaba defendido, pero ahora
     está indefenso". El peón de e4 lo defendía el de d3; al avanzar a d4, el
     defensor se fue y el caballo de f6 se lo lleva gratis. La jugada no toca la
     pieza que queda colgada, que es lo que hasta la v0.67 no se veía.
     Las dos posiciones las verifica chess.js. */
  const antes = "4k3/8/5n2/8/4P3/3P4/8/4K3 w - - 0 1";
  const f = unaFila(antes, "d4",
    [{ cp: 100, mate: null, mejor: "e1e2", segunda: { cp: 80, mate: null } },
     { cp: 100, mate: null, mejor: "f6e4", segunda: null }]);
  const obs = A.observarJugada(f, antes);
  assert.deepEqual(obs.nuevas, [{ sq: "e4", pieza: "p", motivo: "sinDefensa", por: "n" }]);
  assert.ok(A.explicarJugada(f, null, true, null, obs)
    .startsWith("Tu peón de e4 queda sin defender."),
    A.explicarJugada(f, null, true, null, obs));
  assert.deepEqual(A.observarJugada(f).nuevas, [],
    "sin la posición de antes no se puede saber, y no se inventa");
});

test("una pieza que YA venía colgada no se le echa a esta jugada", () => {
  /* Torre blanca en h5 que la torre de h8 ya miraba antes de mover el peón de
     a2: comparar antes contra después es lo que separa "esto pasa" de "esto lo
     causó la jugada". */
  const antes = "4k2r/8/8/7R/8/8/P7/4K3 w k - 0 1";
  const f = unaFila(antes, "a4",
    [{ cp: 100, mate: null, mejor: "h5h8", segunda: { cp: 80, mate: null } },
     { cp: 400, mate: null, mejor: "h8h5", segunda: null }]);
  const obs = A.observarJugada(f, antes);
  assert.deepEqual(obs.colgadas, [{ sq: "h5", pieza: "r", motivo: "sinDefensa", por: "r" }], "colgada sí está");
  assert.deepEqual(obs.nuevas, [], "pero no es nueva, y por eso no se dice");
});

test("lo que la jugada SALVA es el espejo, y es lo que faltaba para el rival", () => {
  /* La misma posición al revés: el peón de e4 está colgado —el caballo de f6 lo
     mira y nadie lo defiende— y las blancas lo defienden con d3. Es "tu rival
     defendió su peón amenazado", que es media revisión de chess.com. */
  const antes = "4k3/8/5n2/8/4P3/8/3P4/4K3 w - - 0 1";
  const f = unaFila(antes, "d3",
    [{ cp: 100, mate: null, mejor: "d2d3", segunda: { cp: 80, mate: null } },
     { cp: -100, mate: null, mejor: "f6d5", segunda: null }]);
  const obs = A.observarJugada(f, antes);
  assert.deepEqual(obs.salvadas, [{ sq: "e4", pieza: "p", motivo: "sinDefensa", por: "n", seFue: false,
                                     como: "defiende" }]);
  /* desde la v1.0.4 dice cómo: el peón de d3 lo cuida (Juan, "Salva" exageraba) */
  assert.equal(A.explicarJugada(f, null, true, null, obs),
    "Defiende tu peón de e4, que estaba solo.");
});

test("'Salva' no exagera: dice si la jugada defiende, tapa o saca (v1.0.4)", () => {
  /* Juan, 20-nov: Bh6 cuida la dama de g7, pero Qxg7 Bxg7 cambia damas;
     "Salva tu dama" prometía de más. Tres verbos según cómo. */
  const frase = (antes, uci) => {
    const j = new Chess(antes);
    const m = j.move({ from: uci.slice(0, 2), to: uci.slice(2, 4) });
    const f = { fen: j.fen(), uci, turno: m.color, pieza: m.piece, san: m.san, cat: "buena", mejor: uci };
    const obs = mirar(antes, uci);
    return { obs, txt: A.explicarJugada(f, null, true, null, obs) };
  };
  const bh6 = frase("r1b1k1nr/pppp1pQp/2n2q2/8/2B1P3/8/PPP2PPP/RNB1K2R w KQkq - 0 1", "c1h6");
  assert.equal(bh6.obs.salvadas[0].sq, "g7");
  assert.equal(bh6.obs.salvadas[0].como, "defiende");
  assert.ok(bh6.txt.includes("Defiende tu dama de g7, que estaba sola."), bh6.txt);
  assert.ok(!bh6.txt.includes("Salva"), bh6.txt);
  /* interponerse: el alfil de b5 corta la dama de d7 contra el peón de a4 */
  const tapa = frase("4k3/3q4/8/8/P7/8/8/4KB2 w - - 0 1", "f1b5");
  assert.equal(tapa.obs.salvadas[0].como, "tapa");
  assert.ok(tapa.txt.includes("Tapa el ataque a tu peón de a4."), tapa.txt);
  /* el peón va en masculino: "solo" */
  const solo = frase("4k3/8/5n2/8/4P3/8/3P4/4K3 w - - 0 1", "d2d3");
  assert.ok(solo.txt.includes("Defiende tu peón de e4, que estaba solo."), solo.txt);
  /* revisor de ajedrez, v1.0.4: comer al atacante es "Salva", aunque la
     pieza que come quede cuidándola (Bxd4 en la partida de prueba) */
  const bxd4 = frase("r1bqk1nr/pppp1ppp/8/2b1n3/2BPP3/8/PPP2PPP/RNBQK2R b KQkq d3 0 5", "c5d4");
  assert.ok(bxd4.txt.includes("Salva tu caballo de e5"), bxd4.txt);
  /* con "a tiro de" nunca "Defiende": cxd4 come al peón y la dama sigue
     mirando e5 (revisor, segunda vuelta) */
  const cxd4 = frase("4k3/8/3p4/2p1n3/3P4/8/7Q/4K3 b - - 0 1", "c5d4");
  assert.ok(cxd4.txt.includes("Salva el caballo de e5, que estaba a tiro de un peón.") ||
            cxd4.txt.includes("Salva tu caballo de e5, que estaba a tiro de un peón."), cxd4.txt);
  /* clavar al atacante, también */
  const rd5 = frase("3R4/8/8/k1p5/3N4/8/8/4K3 w - - 0 1", "d8d5");
  assert.ok(!rd5.txt.includes("Defiende"), rd5.txt);
  /* la defensa destapada con cambio parejo es "Defiende", como Bh6 */
  const nd3 = frase("3qk3/8/8/8/RN1Q4/8/8/4K3 w - - 0 1", "b4d3");
  assert.ok(nd3.txt.includes("Defiende tu dama de d4, que estaba sola."), nd3.txt);
  /* el enroque saca la torre: "Saca", y la marca va adonde fue */
  const ant = "b3k3/8/8/8/8/8/8/4K2R w K - 0 1";
  const oo = mirar(ant, "e1g1");
  assert.equal(oo.salvadas[0].como, "saca");
  assert.equal(oo.salvadas[0].hacia, "f1");
  const j = new Chess(ant); j.move("O-O");
  const txtOO = A.explicarJugada({ fen: j.fen(), uci: "e1g1", turno: "w", pieza: "k", san: "O-O",
                                   cat: "buena", mejor: "e1g1" }, null, true, null, oo);
  assert.ok(txtOO.includes("Saca tu torre de h1, que estaba a tiro de un alfil."), txtOO);
  /* y la que se va sigue siendo "Saca" */
  const saca = frase("4k3/8/5n2/8/4P3/8/8/4K3 w - - 0 1", "e4e5");
  assert.ok(saca.txt.startsWith("Saca tu peón de e4"), saca.txt);
});

test("sacar la pieza colgada no es lo mismo que defenderla", () => {
  /* Si la pieza que estaba colgada es la que se movió, no la defendiste: la
     sacaste. Son dos frases porque son dos cosas. */
  const antes = "4k3/8/5n2/8/4P3/8/8/4K3 w - - 0 1";
  const f = unaFila(antes, "e5",
    [{ cp: 100, mate: null, mejor: "e4e5", segunda: { cp: 80, mate: null } },
     { cp: -100, mate: null, mejor: "f6d5", segunda: null }]);
  const obs = A.observarJugada(f, antes);
  assert.equal(obs.salvadas.length, 1);
  assert.equal(obs.salvadas[0].seFue, true, "la casilla de la que salió la jugada");
  assert.ok(A.explicarJugada(f, null, true, null, obs).startsWith("Saca tu peón de e4"),
    A.explicarJugada(f, null, true, null, obs));
});

test("la explicación en partes dice qué señala cada frase", () => {
  /* Es lo que deja que tocar la frase encienda el tablero: no te lo explica, te
     lo muestra. La cadena se sigue armando igual, que es el join de las partes. */
  const antes = "4k3/8/5n2/8/4P3/3P4/8/4K3 w - - 0 1";
  const f = unaFila(antes, "d4",
    [{ cp: 100, mate: null, mejor: "e1e2", segunda: { cp: 80, mate: null } },
     { cp: 100, mate: null, mejor: "f6e4", segunda: null }]);
  const partes = A.partesDeLaExplicacion(f, "Ke2", true, null, A.observarJugada(f, antes));
  assert.equal(partes[0].sq, "e4", "la frase del peón señala e4");
  assert.equal(partes[1].uci, "e1e2", "la de la alternativa señala la jugada");
  assert.equal(A.explicarJugada(f, "Ke2", true, null, A.observarJugada(f, antes)),
    partes.map(p => p.txt).join(" "), "la cadena es el join de las partes");
});

test("el turno dado vuelta limpia el paso al vuelo", () => {
  /* Un FEN con un al paso que ya no significa nada es un FEN inválido, y
     chess.js lo rechaza sin decir por qué. */
  assert.ok(html.includes('p[3] = "-";'));
  assert.ok(html.includes("const conElTurnoDadoVuelta"));
});

test("lo que mira la posición NO vive en derivarFilas", () => {
  /* Es lo que lo hace posible: derivarFilas corre en el bucle de un año de
     partidas y esto se calcula al pintar UNA tarjeta. */
  const cuerpo = html.slice(html.indexOf("function derivarFilas"),
                            html.indexOf("function mediana"));
  assert.ok(!cuerpo.includes("observarJugada"), "el barrido no lo paga");
  assert.ok(html.includes("observarJugada(f, fenDeLaJugada(IDX))"),
    "la pantalla sí lo pide, y con la posición de antes para poder comparar");
});

test("la fila de botones grandes se fue entera", () => {
  /* Vivía abajo de todo, o sea donde no se ve el tablero, y el usuario lo
     resumió así: "cualquier navegación que se haga sin ver lo que se navega no
     sirve de nada". Con ella se fue el botón que cambiaba de color según el
     veredicto, que era lo único que usaba CATS_PARA_REINTENTAR. */
  assert.ok(!html.includes("CATS_PARA_REINTENTAR"), "y su criterio, que no usa nadie más");
  assert.ok(!html.includes("button.primario"), "ni el estilo del botón grande");
  assert.ok(!html.includes('class="nav"'), "ni la fila");
  assert.ok(html.includes("const esMala = f => f.perdida >= 3;"),
    "el criterio de las TABLAS no se toca: ese mueve números");
});

test("hay una partida de prueba donde el ataque doble se dispara", () => {
  /* "Se puede forzar?" — sí, y de la única forma honesta: con una partida donde
     pasa de verdad. En la jugada 5 el peón de d4 ataca al alfil de c5 y al
     caballo de e5, los dos valen más que un peón, y la posición la verifica
     chess.js acá mismo. */
  const pgn = fs.readFileSync(new URL("./partida-doble.pgn", import.meta.url), "utf8");
  const j = new Chess();
  assert.ok(j.load_pgn(pgn), "el PGN de prueba tiene que ser legal");
  const { jugadas, fens } = A.prepararPartida(pgn);
  const i = 8;  /* 5. d4, la novena media jugada */
  assert.equal(jugadas[i].san, "d4");
  const f = A.derivarFilas([jugadas[i]], [fens[i], fens[i + 1]],
    [{ cp: 40, mate: null, mejor: "c4b5", segunda: { cp: 20, mate: null } },
     { cp: -40, mate: null, mejor: "c5d4", segunda: null }],
    SIN_LIBRO_EXP, i, "critico", null).filas[0];
  const obs = A.observarJugada(f, fens[i]);
  assert.deepEqual(obs.amenazadas.map(a => a.sq).sort(), ["c5", "e5"]);
  const partes = A.partesDeLaExplicacion(f, "Bb5", true, null, obs);
  assert.equal(partes[0].txt, "Es un ataque doble: el alfil de c5 y el caballo de e5.");
  assert.equal(partes[0].marca, "ataque doble", "el concepto es lo que se toca");
  assert.deepEqual(partes[0].sq, ["c5", "e5"], "y enciende las dos casillas");
});


test("cada frase que señala algo trae el nombre de su concepto, y está en la frase", () => {
  /* La marca es el pedacito que se toca. Si dejara de aparecer en el texto —un
     cambio de redacción que se olvida de actualizarla— la frase saldría entera
     y sin resaltar, que es feo y silencioso. Esta prueba lo agarra.
     Se barren todas las jugadas de las cuatro partidas de prueba. */
  const partidas = ["de-prueba", "mate", "ahogado", "doble"];
  let miradas = 0, conMarca = 0;
  for (const nombre of partidas) {
    const pgn = fs.readFileSync(new URL(`./partida-${nombre}.pgn`, import.meta.url), "utf8");
    const { jugadas, fens } = A.prepararPartida(pgn);
    for (let i = 0; i < jugadas.length; i++) {
      /* evaluaciones inventadas pero VARIADAS, para que caigan categorías
         distintas y se recorran todas las ramas de la redacción */
      const evs = [
        { cp: (i * 137) % 700 - 350, mate: null, mejor: fens[i + 1] ? null : null,
          segunda: { cp: (i * 91) % 500 - 250, mate: null } },
        { cp: (i * 211) % 700 - 350, mate: null, mejor: null, segunda: null }
      ];
      const j = new Chess(fens[i]);
      const legales = j.moves({ verbose: true });
      evs[0].mejor = legales.length
        ? legales[i % legales.length].from + legales[i % legales.length].to : null;
      const f = A.derivarFilas([jugadas[i]], [fens[i], fens[i + 1]], evs,
        { pos: new Set(), nombres: {} }, i, "critico", null, 3,
        jugadas[i - 1] || null).filas[0];
      const obs = A.observarJugada(f, fens[i]);
      for (const p of A.partesDeLaExplicacion(f, "Nf3", true, "Nc6", obs)) {
        miradas++;
        if (!p.sq && !p.uci) continue;   /* sin referencia no hace falta marca */
        conMarca++;
        assert.ok(p.marca, "frase sin concepto: " + p.txt);
        assert.ok(p.txt.includes(p.marca),
          `el concepto "${p.marca}" no está en la frase "${p.txt}"`);
      }
    }
  }
  assert.ok(miradas > 100, "se miraron pocas frases: " + miradas);
  assert.ok(conMarca > 20, "se miraron pocas frases con referencia: " + conMarca);
});

test("sacar la línea de señales no pierde nada: la tarjeta ya lo dice todo", () => {
  /* La línea de señales se fue en la v0.73 porque aparecía y desaparecía entre
     los cuadritos y la curva, y la pantalla saltaba al pasar de jugada. Antes
     de sacarla se midió, y esta prueba es esa medición: para cada señal que
     sale, la explicación de la tarjeta tiene que decir lo mismo.
     Se barren las cuatro partidas de prueba con CINCO juegos de evaluaciones
     inventadas cada una, para caer en muchas categorías y no en las que da una
     sola tabla. */
  const EQUIVALE = [
    [/^permite mate forzado/,          /Deja mate forzado/],
    [/^la pieza movida queda comible/, /queda comible en|[Pp]ierde material en el cambio/],
    [/^había mate forzado/,            /Había mate forzado/],
    [/^había .*, que /,                /Había /],
    [/^la tomaste con otra pieza/,     /La captura iba con otra pieza/],
  ];
  let conSenal = 0, sinDecir = 0, ejemplo = "";
  for (const nombre of ["de-prueba", "mate", "ahogado", "doble"]) {
    const pgn = fs.readFileSync(new URL(`./partida-${nombre}.pgn`, import.meta.url), "utf8");
    const { jugadas, fens } = A.prepararPartida(pgn);
    for (let semilla = 0; semilla < 5; semilla++) {
      for (let i = 0; i < jugadas.length; i++) {
        const leg = new Chess(fens[i]).moves({ verbose: true });
        if (!leg.length) continue;
        const m = leg[(i * 7 + semilla * 3) % leg.length];
        const f = A.derivarFilas([jugadas[i]], [fens[i], fens[i + 1]], [
          { cp: ((i * 137 + semilla * 311) % 1400) - 700, mate: null,
            mejor: m.from + m.to,
            segunda: { cp: ((i * 91 + semilla * 53) % 900) - 450, mate: null } },
          { cp: ((i * 211 + semilla * 97) % 1400) - 700, mate: null,
            mejor: null, segunda: null }
        ], { pos: new Set(), nombres: {} }, i, "critico", null, 3,
           jugadas[i - 1] || null).filas[0];
        if (!f.senales.length) continue;
        conSenal++;
        const txt = A.explicarJugada(f, "Nf3", true, "Nc6", A.observarJugada(f, fens[i]));
        for (const s of f.senales) {
          /* desde la tanda de la tarjeta (2-dic) la mejor del motor y la
             Excelente no llevan mecanismo: la pérdida ahí es ruido, y
             "Excelente. Tu caballo queda comible" se contradice */
          if (["brillante", "genial", "mejor", "excelente"].includes(f.cat) &&
              /^(la pieza movida|permite mate)/.test(s)) continue;
          const par = EQUIVALE.find(([re]) => re.test(s));
          if (!par || !par[1].test(txt)) {
            sinDecir++;
            if (!ejemplo) ejemplo = `señal "${s}" contra texto "${txt}"`;
          }
        }
      }
    }
  }
  assert.ok(conSenal > 20, "se miraron pocas jugadas con señales: " + conSenal);
  assert.equal(sinDecir, 0, "la tarjeta se come una señal: " + ejemplo);
  /* y el renglón queda SOLO para la segunda opinión, que no es una señal */
  assert.ok(html.includes("const abajo = f.rev"), "el renglón vive solo para el rev");
  assert.ok(!html.includes("const notas = f.senales.slice();"), "la lista se fue");
});

/* ============== la vista Partida, rehecha (v0.74) ============== */

test("el orden de la vista es el que se eligió mirando las seis maquetas", () => {
  /* cabecera · barra · TARJETA · tablero · tira · curva · cuadritos · controles.
     La tarjeta va ARRIBA del tablero: se lee primero. */
  const z = html.slice(html.indexOf('<div id="zonaRevision"'),
                       html.indexOf('<div id="zonaResumen"'));
  const orden = ['class="cabTit"', 'id="evalh"', 'id="veredicto"', '"revtab"', 'id="tira"',
                 'id="curva"', '"metricas"'];
  let antes = -1;
  for (const q of orden) {
    const i = z.indexOf(q);
    assert.ok(i > antes, "fuera de orden: " + q);
    antes = i;
  }
  /* y la tarjeta de la variante va pegada arriba de la del veredicto */
  assert.ok(z.indexOf('id="prueba"') < z.indexOf('id="veredicto"'));
});

test("la barra y la tarjeta no quedan pegadas", () => {
  /* Pasó al reordenar: la barra no tiene margen abajo y la tarjeta no tenía
     arriba, y hasta la v0.73 no hacía falta porque entre las dos estaba el
     tablero. Mover un elemento le cambia los márgenes a sus DOS vecinos. */
  assert.ok(/\.veredicto \{[^}]*margin-top: (10px|var\(--e-2\))/.test(html));
});

test("la tira lleva la partida entera, no una ventana", () => {
  /* De ahí sale que siempre se vea que hay más para los dos lados cuando lo
     hay: no hay ningún N que elegir.

     Desde la v0.76 la tira se corta en UN solo caso —con las jugadas probadas
     dibujadas abajo, y corta justo donde se abrió la prueba—, y eso NO es una
     ventana: el corte sale de la variante y no de un largo elegido. Lo que esta
     prueba fija es eso: o la partida entera, o hasta donde arrancó la prueba. */
  /* (desde la v0.171 corta solo si la variante va en la tira: en la compu
     va en la planilla y la tira lleva la partida entera) */
  assert.ok(html.includes("const hasta = varEnTira ? PRUEBA.desde0 : conPend.length;"),
    "o entera, o hasta donde se abrió la prueba");
  /* (desde la v1.17, a medias, con las pendientes después de las filas) */
  assert.ok(html.includes("const conPend = R.parcial ? R.filas.concat(pendientes()) : R.filas;"));
  assert.ok(html.includes("$(\"tiraSc\").innerHTML = conPend.slice(0, hasta).map((x, i) =>"),
    "se dibujan TODAS las filas hasta ahí");
  /* LA LISTA VERTICAL VOLVIÓ EN LA v0.80, pero no acá: vive en la columna de al
     lado, que SOLO existe de 1000 px para arriba. Lo que la v0.74 decidió —en
     el celular, la tira y nada más— sigue en pie, y es lo que esta prueba fija
     ahora: que la lista esté en la lateral y que la lateral no se vea sin
     pantalla ancha. Antes decía `!html.includes('id="jugadas"')`, que era la
     misma idea escrita cuando la lista no existía en ningún lado. */
  assert.ok(html.includes('<aside class="lateral" id="lateral">'),
    "la lista vertical vive en la columna de al lado");
  /* Desde la v0.95 lo que se esconde de la lista es su ENVASE y no la lista:
     el envase es el hijo de la grilla y es lo que sujeta al `sticky`
     (§4octovicies). El dial de `.soloAncho` se fue en la v0.160. */
  assert.ok(html.includes(".colLista { display: none; }"),
    "y sin pantalla ancha no se ve: en el celular sigue estando solo la tira");
  assert.ok(html.includes('<div class="colLista">'),
    "la lista va adentro de su envase, o el sticky se mete abajo de la curva");
  assert.ok(html.includes("mask-image: linear-gradient(to right, transparent 0, #000 24px"),
    "y las puntas se desvanecen en vez de cortarse");
});

/* LO REPORTADO DESDE UNA COMPU (v0.80). Tres cosas distintas que salieron de la
   misma causa: el archivo entero tenía UNA media query y era la de claro contra
   oscuro, así que nadie había mirado la app en una pantalla ancha. */

test("el menú de un select no queda blanco sobre blanco", () => {
  /* Chrome en Windows dibuja el desplegable con el fondo del propio select, y
     el nuestro es transparente: el menú salía blanco y el texto de las opciones
     —heredado del papel oscuro— también. Se veía UNA sola opción, la resaltada.
     Desde la v0.96 la app es siempre oscura: los colores son los de la paleta
     (--elevada y --texto), no los de sistema, que ya no hace falta que sigan
     ningún esquema. */
  assert.ok(/option\s*{[^}]*background-color:\s*var\(--elevada\)/.test(html),
    "el option lleva fondo propio");
  assert.ok(/option\s*{[^}]*color:\s*var\(--texto\)/.test(html),
    "y color propio, los dos de la paleta");
});

test("la tira se puede arrastrar y ruedear con el mouse", () => {
  /* Con el dedo la tira se scrollea sola; con mouse, arrastrar un overflow-x
     selecciona el texto y la rueda vertical no la mueve. */
  assert.ok(html.includes('sc.addEventListener("pointerdown"'), "se arrastra");
  assert.ok(html.includes('if (e.pointerType !== "mouse") return;'),
    "y el dedo sigue por el camino de siempre, sin tocar");
  assert.ok(html.includes("if (sc.scrollWidth <= sc.clientWidth) return;"),
    "la rueda solo se roba el gesto cuando hay para dónde ir");
  assert.ok(html.includes("if (!arrastro && Math.abs(d) < 4) return;"),
    "y un clic sigue siendo un clic: el temblor de la mano no cuenta");
});

test("el menú de ajustes se lleva los select y tiene por dónde salir", () => {
  /* v0.91. Lo que fija esta prueba es lo que se decidió mirando, y sobre todo
     lo que NO se puede romper sin que se note: que los <select> de preferencias
     estén ADENTRO de la hoja y no sueltos en la fila del pie —si vuelven, la
     fila crece de 37 px a 156 y el tablero deja de entrar—, y que la hoja tenga
     las tres salidas. Una hoja que tapa media pantalla sin forma de cerrarse es
     el peor modo de falla de este cambio. */
  const hoja = html.slice(html.indexOf('<div id="hojaAjustes"'),
                          html.indexOf('<p class="pie"'));
  for (const id of ["tema", "verEval", "largoExp", "nombreAp", "formaPrueba"])
    assert.ok(hoja.includes(`<select id="${id}"`), `${id} vive adentro de la hoja`);
  const pie = html.slice(html.indexOf('<div class="principal pabajo">'),
                         html.indexOf('<div id="zonaResumen"'));
  assert.ok(!pie.includes("<select"),
    "y ninguno quedó suelto en la fila del pie, que es de lo que se trataba");
  assert.ok(html.includes('<button id="btnAjustes"'), "la puerta es la tuerca del encabezado");
  assert.ok(html.includes('$("cerrarAjustes").onclick') &&
            html.includes('$("fondoAjustes").onclick') &&
            /if \(tecla === "Escape"[^\n]*\{ ev\.preventDefault\(\); verAjustes\(false\); \}/.test(html),
    "tres salidas: el botón Listo, tocar afuera y Escape");
  /* Los <select> son los MISMOS de antes: si alguien los duplicara, habría dos
     fuentes de verdad y una de las dos quedaría muda. */
  for (const id of ["tema", "verEval", "largoExp", "nombreAp", "formaPrueba"])
    assert.equal((html.match(new RegExp(`<select id="${id}"`, "g")) || []).length, 1,
      `${id} está una sola vez en todo el archivo`);
});

test("el pie es solo la versión y la atribución vive en la hoja de ajustes", () => {
  /* v0.143. Juan: la versión "se pierde con todo el texto de los créditos". Lo
     que esta prueba fija son las dos mitades del cambio, y la segunda es la que
     no se puede romper en silencio: la atribución de Cburnett es OBLIGATORIA
     (§4bis), así que si alguien limpia el pie y se la lleva puesta, el archivo
     queda sin licencia y nada lo grita. Tiene que estar, y adentro de la hoja,
     que es lo que la deja a un toque. */
  const licencia = 'href="https://creativecommons.org/licenses/by-sa/3.0/"';
  assert.equal(html.split(licencia).length - 1, 1, "la licencia se enlaza una sola vez");
  const hoja = html.slice(html.indexOf('<div id="hojaAjustes"'),
                          html.indexOf('<p class="pie"'));
  assert.ok(hoja.includes('<p class="ajCredito">') &&
            hoja.includes("Cburnett</a> de Colin M.L. Burnett"),
    "la atribución de las piezas está adentro de la hoja");
  assert.ok(hoja.includes(licencia), "y el enlace a la licencia con ella");
  assert.ok(hoja.includes('id="verAjustes"'), "pegada a la versión completa, que ya vivía ahí");
  assert.ok(hoja.includes('style="white-space:nowrap"'),
    'y "CC BY-SA 3.0" sigue sin cortarse en dos renglones (v0.126)');

  /* El pie: la versión sola, sin el separador que la pegaba a los créditos. */
  assert.ok(html.includes('<p class="pie" id="verPie"></p>'),
    "el pie es un párrafo vacío que llena el script temprano");
  assert.ok(html.includes('pie.textContent = window.VERSION.split(" ")[0];'),
    'sin el " · " del final, que era contra los créditos');
  assert.ok(!html.includes('class="credito"'),
    "y .credito no quedó dando vueltas: el pie ya no son créditos");
});

test("la lista lateral no le saca lugar al celular", () => {
  /* La regla base tiene que ir ANTES de la media query: a igual especificidad
     gana la última, y puesta después le ganaba al display de adentro y la lista
     no se veía NUNCA. Se rompió así al escribirla. */
  const base = html.indexOf(".colLista { display: none; }");
  /* el bloque grande de la compu, el que abre renglón: desde la v0.126.1 hay
     una regla de una línea (`.cabInicio > .campo`) más arriba con el mismo
     media, y la búsqueda a secas caía en esa y la prueba se ponía roja */
  const ancha = html.indexOf("@media (min-width: 1000px) {\n");
  assert.ok(base > 0 && ancha > 0, "están las dos reglas");
  assert.ok(base < ancha,
    "la regla base va antes de la media query, o la lista no se ve nunca");
  /* DESDE LA v0.125 la Partida de la compu es el tablero abrazado a su barra
     y sus comidas (`max-content`) y un panel a la derecha, y la página mide lo
     que mide ese conjunto, centrada. */
  assert.ok(html.includes("grid-template-columns: max-content var(--panel)"),
    "el tablero y su panel, sin una columna estirada");
  assert.ok(html.includes("body.enVista:has(#zonaRevision:not(.oculto)) { max-width: none; }"),
    "en la Partida el cuerpo no tiene tope fijo");
  assert.ok(html.includes("--panel: clamp(340px, calc(340px + (100vw - 1000px) * .364), 480px)"),
    "desde 1000 el panel crece de a poco (hasta 480 desde la v1.7): el tablero no se achica cuando la ventana crece");
  assert.ok(!html.includes("@media (min-width: 1500px)"), "las tres columnas de 1500 se fueron");
});

test("el tiempo pensado sale en la lista, y null no es cero", () => {
  /* Pedido con la palabra "fundamental": ver que un error grave salió en dos
     segundos explica el error mejor que su evaluación. El dato ya existía
     (`fila.seg`), solo que no se mostraba en ningún lado. */
  assert.ok(html.includes('` title="segundos pensados">${tiempoCorto(x.seg)}</span>`'),
    "la lista muestra los segundos");
  /* EN LAS DOS FORMAS. En la v0.82 quedaron solo en "una por renglón" y el
     usuario lo reportó: la planilla es la que viene puesta de fábrica. */
  assert.ok(html.includes("celda(par.w && par.w.x, par.w && par.w.i, selTira) + segundos(par.w && par.w.x)"),
    "también en la planilla, y pegados a su jugada");
  assert.ok(html.includes("const segundos = x => !x ? `<span class=\"se\"></span>`"),
    "la celda va aunque no haya jugada, o la grilla se corre de columna");
  assert.ok(html.includes('if (seg == null) return "\\u00b7";'),
    "y sin reloj dice una raya, no un cero, que sería mentira");
  /* (la forma "una por renglón" se fue en la v0.160; en la planilla cada
     jugada lleva su columna de reloj) */
  assert.ok(html.includes(".jugadas.planilla > div { grid-template-columns: 28px 1fr auto 1fr auto; }"),
    "con su propia columna, no pegado a la pérdida");
});

test("con mouse: previa, rueda y salto al error", () => {
  /* Las tres se miden de verdad en el arnés; acá se fija lo que no puede
     cambiar sin querer. */
  assert.ok(html.includes("function previsualizar(i)") && html.includes("function volverDeLaPrevia()"),
    "la previa guarda y devuelve el tablero");
  assert.ok(html.includes("const f = R && !PRUEBA && filaVista(i);\n  if (!f) return;"),
    "y no pisa el tablero mientras hay una variante abierta");
  assert.ok(html.includes('const MQ_MOUSE = window.matchMedia("(hover: hover)");'),
    "en una pantalla táctil no se arma: el toque dispara mouseenter");
  assert.ok(html.includes("if (!MQ_MOUSE.matches) return;"),
    "y se lee viva, no una vez al cargar: con teclado enchufado la respuesta cambia");
  assert.ok(html.includes("if (Math.abs(junta) >= 40) {") && !html.includes("while (Math.abs(junta)"),
    "la rueda acumula, y un evento pasa UNA jugada: un clic de mouse manda 100 o 120, no 40");
  assert.ok(html.includes("PREVIA_T = setTimeout(() => previsualizar(i), DEMORA_PREVIA);"),
    "la previa espera antes de aparecer: cruzar la lista no la dispara");
  assert.ok(html.includes("if (TABLERO_PREVIO !== null) previsualizar(i);"),
    "pero con una ya abierta el renglón de al lado no vuelve a esperar");
  assert.ok(html.includes('const cont = sp.closest(".jugadas, .tira");') &&
    html.includes("if (TABLERO_PREVIO !== null) PREVIA_T = setTimeout(volverDeLaPrevia, DEMORA_PREVIA);"),
    "y salir de la jugada no la cierra al toque: entre dos jugadas del renglón están los segundos");
  assert.ok(html.includes('const MALAS = new Set(["imprecision", "error", "omision", "grave"]);'),
    "y `n` salta entre las categorías malas");
});

test("las tres mejores son las que había EN LUGAR de la jugada", () => {
  /* v0.139, reportado por Juan: salían de la posición que se ve, o sea las
     respuestas del otro. Tienen que salir de la de antes de la jugada. */
  const f = html.slice(html.indexOf("function baseDeAlternativas()"), html.indexOf("async function pedirAlternativas()"));
  assert.ok(f.includes("fenDeLaJugada(i)"), "en la partida, de la posición de antes de la jugada");
  assert.ok(f.includes("posicionAntesDe(p.ver - 1)"), "y en la variante, de antes de la última probada");
  const g = html.slice(html.indexOf("function jugarAlternativa(uci)"), html.indexOf("/* LA TIRA DE PIEZAS COMIDAS"));
  assert.ok(g.includes("abrirPrueba(Math.max(IDX, 0))"), "tocar una la prueba desde esa misma posición");
  assert.ok(!html.slice(html.indexOf("async function pedirAlternativas()"), html.indexOf("function jugarAlternativa(uci)"))
    .includes("FEN_VISTO"), "y nada del panel lee la posición dibujada");
});

test("tocar una pieza la marca y no abre la variante (v0.152)", () => {
  /* Hasta la v0.151 un toque suelto ya era un modo: tarjeta "Elegiste f6",
     "‹ ›" grisados y el tablero saltando 21 px. Ahora la marca vive afuera de
     PRUEBA y la variante arranca recién con la primera jugada. */
  const f = html.slice(html.indexOf("function tocarCasilla(sq"), html.indexOf("JUGAR NO ESPERA AL MOTOR"));
  const sin = f.slice(f.indexOf("if (!PRUEBA) {"), f.indexOf("return void pintarRevision();"));
  assert.ok(sin.includes("MARCADA ="), "sin variante, tocar marca");
  assert.equal((sin.match(/abrirPrueba\(/g) || []).length, 1, "y abre la variante una sola vez: al jugar");
  assert.ok(sin.indexOf("abrirPrueba(") < sin.indexOf("probarJugada(m)"), "justo antes de la jugada");
  assert.ok(html.includes("MARCADA.fen === fenDeLaJugada(IDX + 1)"),
    "la marca vale solo en la posición donde se eligió");
  assert.ok(html.includes("desde: PRUEBA ? PRUEBA.desde : marcada() ? marcada().desde : null,"),
    "y el tablero la dibuja igual que la de la variante");
  const irA = html.slice(html.indexOf("function irA(i)"), html.indexOf("probar jugadas: la variante (v0.65"));
  assert.ok(irA.includes("MARCADA = null;"), "pasar de jugada la borra");
});

test("arrastrar la pieza no es un camino nuevo para mover", () => {
  /* Apretar hace lo que hacía tocar y soltar lo que hacía el segundo toque, así
     que todo lo decidido sobre qué se puede probar y desde dónde vale igual.
     Desde la v1.70 el arrastre es uno solo para todo tablero (`arrastrarEn`)
     y cada pantalla dice sus reglas. */
  assert.ok(html.includes("function arrastrarEn(cont, op) {"), "existe el arrastre");
  const par = html.slice(html.indexOf('arrastrarEn($("tablero"), {'));
  assert.ok(par.includes("alLevantar: sq => tocarCasilla(sq, true),") &&
            par.includes("alSoltar: (de, a) => { if (!a || a === de) pintarRevision(); else tocarCasilla(a); },"),
    "en la Partida pasa por tocarCasilla, no por un camino paralelo");
  assert.ok(par.includes("puede: () => !TRABAJANDO,"), "con el motor ocupado no existe");
  /* desde la v0.169 también con el dedo, pero solo desde una pieza que puede
     mover: desde otra casilla el dedo desliza y scrollea */
  assert.ok(par.includes('agarra: (sq, ev) => ev.pointerType === "mouse" || !!(ev.target.closest && ev.target.closest("[data-mueve]")),'),
    "con el dedo, solo desde una casilla con data-mueve");
  const arr = html.slice(html.indexOf("function arrastrarEn(cont, op) {"));
  assert.ok(arr.includes("if (ev.cancelable && hayPieza(sq) && op.puede() && op.agarra(sq, ev)) ev.preventDefault();"),
    "y desde esa casilla el touchstart le saca el gesto al navegador");
  assert.ok(arr.includes('if (ev.pointerType !== "mouse") { toque = { t: Date.now(), sq: origen }; op.alTocar(origen); }'),
    "sin click, el toque quieto lo atiende el arrastre");
  assert.ok(arr.includes("if (arrastro || (sqDe(ev.target) === toque.sq && Date.now() - toque.t < 500)) { ev.stopPropagation(); ev.preventDefault(); }"),
    "y no se cuenta dos veces si el click llega igual, pero el destino tocado enseguida sí llega");
  assert.ok(html.includes("if (Date.now() - recienArrastrado < 400) return;"),
    "y arrastrar no cuenta como deslizar");
  /* el halo debajo del dedo (revisor, v0.169): se suelta sabiendo dónde cae */
  assert.ok(arr.includes('if (ev.pointerType !== "mouse") { halo = nuevoHalo(svg); haloEn(svg, halo, desde); }'),
    "con el dedo hay halo, con mouse no");
  assert.ok(html.includes('svg.insertBefore(halo, svg.querySelector("[data-pz]"));'),
    "debajo de las piezas");
  /* LA TRAMPA: tocarCasilla repinta el SVG entero, así que la pieza que se
     agarró deja de existir y hay que volver a buscarla. */
  assert.ok(arr.includes("pieza = cont.querySelector(`[data-pz=\"${desde}\"]`);"),
    "la pieza se vuelve a buscar después de encender los destinos");
  /* y vuela una suelta, fija a la ventana: el <svg> recortaba la del
     tablero en su borde (revisor de UX, v1.70) */
  assert.ok(arr.includes('aire = piezaEnElAire(pieza.getAttribute("href").slice(4), rc.width);') &&
            arr.includes('pieza.style.visibility = "hidden";'), "la pieza en el aire es la suelta");
  assert.ok(html.includes('data-pz="${"abcdefgh"[f]}${8 - r}"'),
    "y cada pieza sabe en qué casilla está, que es lo que deja agarrarla");
  assert.ok(arr.includes('if (Math.abs(dx) + Math.abs(dy) < (ev.pointerType === "mouse" ? 4 : 8)) return;'),
    "el umbral de 4 px evita repintar el tablero en cada clic");
  /* v1.70: Posiciones y Armar usan el mismo, no una copia */
  assert.ok(html.includes('arrastrarEn($("posTablero"), {') && html.includes('arrastrarEn($("armTablero"), {'),
    "Posiciones y Armar arrastran con el mismo");
  assert.equal((html.match(/setPointerCapture\(ev\.pointerId\)/g) || []).length, 2,
    "un solo arrastre de tablero (y el de la paleta de Armar) capturan el puntero");
});

test("las reglas de hover no existen para el dedo", () => {
  /* En una pantalla táctil el estado de hover queda PEGADO después de tocar:
     la última jugada tocada se vería iluminada como si estuviera elegida. */
  /* TODAS, no la primera (v1.20): siete reglas sueltas —el riel, el "‹",
     los menús de la compu, el camino— vivían fuera, porque la prueba miraba
     solo el primer bloque. Se recorre el CSS entero con la pila de llaves y
     cada regla con `:hover` tiene que tener arriba un @media que diga
     `hover: hover` o `pointer: fine`. Atrapa toda regla nueva, en cualquier
     archivo de estilos. */
  const css = html.slice(html.indexOf("<style"), html.lastIndexOf("</style>"))
    .replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, " "));
  const pila = [], sueltas = [], conHover = [];
  let buf = "";
  for (const ch of css) {
    if (ch === "{") {
      const sel = buf.trim(); pila.push(sel); buf = "";
      if (/:hover/.test(sel) && !sel.startsWith("@")) {
        const medias = pila.slice(0, -1).filter(p => p.startsWith("@media"));
        if (!medias.some(m => /hover:\s*hover|pointer:\s*fine/.test(m))) sueltas.push(sel.slice(0, 70));
        else conHover.push(sel);
      }
    } else if (ch === "}") { pila.pop(); buf = ""; }
    else if (ch === ";") buf = "";
    else buf += ch;
  }
  assert.deepEqual(sueltas, [], "toda regla :hover vive adentro de @media (hover: hover)");
  /* EL MOUSE SUBRAYA, NO RELLENA: rellenando más suave que la elegida, las dos
     se veían iguales en la captura y quedaban dos "estás acá". */
  assert.ok(/\.tira \.jg:hover \{\s*box-shadow: inset 0 -2px 0/.test(html) && conHover.some(s => s.includes(".tira .jg:hover")),
    "la jugada bajo el mouse se subraya, no se rellena");
  /* en la planilla, desde la v1.22, el subrayado es de la elegida: el mouse
     enciende el texto (revisor de UX) */
  assert.ok(/\.jugadas \.jg:not\(\.pend\):hover, \.jugadas \.jg\.inv:hover \{ color: var\(--texto\) !important; \}/.test(html),
    "en la planilla el mouse enciende el texto, no subraya como la elegida");
  assert.ok(!/\.jugadas > div:hover \{ background/.test(html),
    "y el renglón no se tiñe: ese tono ya significa 'acá'");
});

test("las piezas comidas salen del FEN", () => {
  /* la posición inicial: no falta nada y están parejos */
  const a = A.piezasComidas(new Chess().fen());
  assert.deepEqual(a, { w: {}, b: {}, dif: 0 });
  /* una dama negra de menos: la comió el blanco, y son 9 de diferencia */
  const b = A.piezasComidas("rnb1kbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
  assert.deepEqual(b.b, { q: 1 }, "falta la dama negra");
  assert.deepEqual(b.w, {}, "y al blanco no le falta nada");
  assert.equal(b.dif, 9, "nueve de ventaja para el blanco");
  /* de los dos lados a la vez, y el signo del que va perdiendo */
  const c = A.piezasComidas("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPP1/RNBQKBN1 w Qkq - 0 1");
  assert.deepEqual(c.w, { r: 1, p: 1 }, "al blanco le falta torre y peón");
  assert.equal(c.dif, -6, "y va perdiendo por seis");
});

test("las comidas mienten con una coronación, y se sabe", () => {
  /* Un peón blanco coronado en dama: el blanco queda con 7 peones y 2 damas.
     La RESTA dice "el negro le comió un peón" y no ve la dama de más, porque
     mirando una sola posición no hay forma de distinguirlo. Es la misma
     aproximación de lichess. La DIFERENCIA, en cambio, sale del tablero y da
     bien: por eso los dos números salen de lugares distintos. */
  const fen = "Qnbqkbnr/pppppppp/8/8/8/8/1PPPPPPP/RNBQKBNR b KQk - 0 1";
  const c = A.piezasComidas(fen);
  assert.deepEqual(c.w, { p: 1 }, "la resta dice que le falta un peón");
  assert.ok(!c.w.q, "y no ve la dama de más");
  /* dos damas y siete peones contra una dama, ocho peones y una torre de menos */
  /* el blanco tiene una dama de más (+9) y un peón de menos (-1), y al negro le
     falta la torre de a8 (+5) */
  assert.deepEqual(c.b, { r: 1 }, "al negro le falta la torre");
  assert.equal(c.dif, 9 - 1 + 5, "la diferencia sí sale del tablero");
});

test("la columna está centrada y no clavada a la izquierda", () => {
  /* Con `margin: 0` la columna queda pegada al borde izquierdo en cuanto la
     pantalla es más ancha que ella: en un monitor de 1900 son 850 px de vacío a
     la derecha. En un celular no se nota —sin ancho de sobra, `auto` es cero—
     y por eso vivió desde antes de que la app tuviera una segunda columna. */
  assert.ok(html.includes("margin: 0 auto; padding: 16px 14px 60px;"),
    "el cuerpo se centra solo");
  assert.ok(!/body \{ font:[^}]*margin: 0;/.test(html),
    "y no quedó el margin: 0 de antes");
});

test("en la compu el tablero crece, pero lo limita el alto", () => {
  /* Si el tablero se lleva todo el ancho disponible, la tira y la curva —que
     son la navegación— se van abajo del pliegue. Lo que manda es el alto. */
  /* desde la v0.123.1 lo de arriba del tablero sale de --altoCab */
  assert.ok(html.includes("#zonaRevision { --altoCab: 48px; }"), "el alto de la cabecera, en una variable");
  assert.ok(html.includes("--ladoTab: clamp(360px, min(calc(100vh - var(--altoCab) - 76px), calc(100vw - var(--panel) - 120px)), 1000px)"),
    "el tablero se queda con lo que sobra de alto, o de ancho si la ventana es angosta (techo de 1000 desde la v1.7; v0.125; v0.132 sin la columna de las comidas y con su renglón abajo; v0.151, la barra en el renglón de las comidas: 10 menos; v1.22, 6 menos: sin la versión abajo, con 70 había que bajar 2 a 768)");
  /* Y CON LA BARRA VERTICAL SOBRAN 26 px MÁS (v0.86): la horizontal se suma al
     alto —16 de barra y 10 de margen— y la vertical lo comparte. Medido en el
     arnés a 1280x800: el lado pasa de 470 a 496. */
  assert.ok(html.includes("#zonaRevision.sinEvalH { --ladoTab: clamp(360px, min(calc(100vh - var(--altoCab) - 64px),"),
    "sin la barra horizontal el presupuesto baja (16 desde la v0.132: con la horizontal la fila 8 se aparta 36 de la barra para las comidas del de arriba)");
  assert.ok(html.includes('classList.toggle("sinEvalH"'),
    "y alguien prende la clase según la forma que esté puesta");
  /* LA BARRA TIENE QUE QUEDAR PEGADA AL TABLERO. Con `flex: 1` la caja se
     estiraba a los 700 de la columna, el SVG se centraba adentro y la barra
     quedaba contra el borde, a 170 px de lo que mide. Y TIENE QUE SER AFUERA
     DEL `@media` (v0.107): de 413 a 1109 el tablero mide 360 y la columna más,
     y ahí la barra quedaba a 140 px. */
  assert.ok(html.includes(".revtab > #tablero { flex: 0 1 var(--ladoTab, 360px); min-width: 0; }"),
    "la caja del tablero mide lo que mide el tablero");
  const antesDelMedia = html.slice(0, html.indexOf("@media (min-width: 1000px) {\n"));
  assert.ok(antesDelMedia.includes("var(--ladoTab, 360px)") &&
            /\.revtab \{[^}]*justify-content: center/.test(antesDelMedia),
    "en cualquier ancho, no solo en la compu");
  /* Y EL NÚMERO TIENE QUE ENTRAR: con 30 px, "+0.26" salía cortado por el
     `overflow: hidden` de las esquinas redondeadas. Y con 36, a 11, "Tablas"
     (35,4) no entraba en los 34 que quedan adentro del borde (v0.105). */
  assert.ok(html.includes(".evalbar.ancha { width: 40px; }"),
    "la barra ancha da para el número entero");
  /* en la compu la barra va a 32 y de borde a borde de las casillas (v0.125) */
  assert.ok(html.includes(".evalbar.ancha { width: 32px; margin-block: var(--mTab); }"),
    "la barra de la compu, angosta y alineada a las casillas");
  /* EL PISO NO ES OPCIONAL: en una ventana baja y ancha la cuenta da menos de
     360 y el tablero quedaría más chico que en el celular. */
  const regla = html.indexOf("--ladoTab: clamp(360px");
  const media = html.indexOf("@media (min-width: 1000px)");
  assert.ok(media > 0 && regla > media,
    "y la regla vive adentro de la media query: en el celular el tablero no cambia");
  assert.ok(html.includes("svg.tab { width: 100%; max-width: 360px;"),
    "la regla del celular sigue intacta");
});

test("el dial de las jugadas tiene las dos formas y el apagado", () => {
  /* Es un dial temporal, como el de la v0.76: se va cuando el usuario elija. */
  /* desde la v0.160 queda solo la planilla, sin ajuste */
  assert.ok(html.includes("planilla:") && !html.includes("renglon:"), "queda la planilla sola");
  assert.ok(!html.includes('<select id="formaJugadas"'), "y el selector se fue");
  assert.ok(html.includes("grid-template-columns: 28px 1fr auto 1fr auto"),
    "la planilla es nº | blancas | reloj | negras | reloj, como la de papel");
  assert.ok(html.includes('#zonaRevision.solaTira .colLista { display: none; }') &&
            html.includes("window.matchMedia(CORTE_ANCHO).matches && !!formaJugadas().clase"),
    "sin lista, el panel no deja un hueco y la tira vuelve abajo del tablero");
});

/* EL DIAL DE LA v0.76 ES TEMPORAL y estas dos pruebas también: cuando el
   usuario elija una forma, se queda esa y se van el dial, las otras tres y
   estas pruebas con ellas. Mientras exista, lo que no puede pasar en silencio
   es que se pierda una forma o que cambie sola la de por defecto. */
test("el dial de la prueba: dos formas desde la v0.160", () => {
  const cuerpo = html.match(/const FORMAS_PRUEBA = (\{[\s\S]*?\n\});/);
  assert.ok(cuerpo, "está FORMAS_PRUEBA");
  const F = new Function("return " + cuerpo[1])();
  assert.deepEqual(Object.keys(F), ["sinLista", "abajo"], "Juan descartó adentro y dos");
  assert.deepEqual(Object.values(F).map(f => f.lista), ["no", "abajo"], "sin lista, o la lista abajo");
  assert.ok(/let FORMA_PRUEBA = "sinLista";/.test(html), "por defecto, sin la lista");
  assert.ok(html.includes('<select id="formaPrueba"'), "y el dial existe en la pantalla");
});

test("con una prueba abierta la tarjeta real se esconde", () => {
  /* El pedido del usuario: una tarjeta, no dos. Desde la v0.160 vale en las
     dos formas del dial, así que no depende de la forma (v1.0.1). Y la tira
     adentro de la tarjeta, que fue una forma, no vuelve en silencio. */
  assert.ok(html.includes('$("veredicto").classList.toggle("oculto", !!PRUEBA);'),
    "se esconde la real, y solo con una prueba abierta");
  assert.ok(!html.includes('id="pLinea"') && !html.includes("function tiraDeLaVariante"),
    "y la tarjeta de la variante no tiene lista adentro");
});

test("el chevron de la tira se dibuja, no se escribe", () => {
  /* `‹` y `›` son comillas angulares y se apoyan a la altura de la minúscula:
     la caja mide centrada y el dibujo se ve arriba. */
  const t = html.slice(html.indexOf('<div class="tira" id="tira">'),
                       html.indexOf('<div class="curva"'))
    /* sin los comentarios: el de ahí adentro NOMBRA las comillas para explicar
       por qué no se usan, y sin sacarlo la prueba se agarra de su propia
       explicación */
    .replace(/<!--[\s\S]*?-->/g, "");
  assert.ok(t.includes("<svg"), "el galón es un dibujo");
  assert.ok(!t.includes("&lsaquo;") && !t.includes("&rsaquo;"), "y no una comilla");
  assert.ok(t.includes('id="ant"') && t.includes('id="sig"'), "los dos siguen ahí");
});

/* ---------- los conceptos de la posición (v0.75) ---------- */

test("la clavada se contesta sacando la pieza del tablero", () => {
  /* Alfil en b5, caballo en d7, rey en e8 y c6 VACÍA: si al sacar el caballo el
     rey queda en jaque, el caballo estaba tapando. chess.js confirma además que
     el caballo no tiene ni una jugada legal. */
  const conClavada = "r1bqkbnr/pppn1ppp/8/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 0 1";
  assert.deepEqual(new Chess(conClavada).moves({ square: "d7" }), [],
    "el caballo no se puede mover, que es lo que significa clavado");
  assert.equal(A.estaClavada(conClavada, "d7", "e8"), true);
  assert.equal(A.estaClavada(conClavada, "c7", "e8"), false, "esa no está en la línea");
  /* la misma sin el alfil: no hay quien clave */
  const sin = "r1bqkbnr/pppn1ppp/8/4p3/1B2P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 0 1";
  assert.equal(A.estaClavada(sin, "d7", "e8"), false);
  /* y el filtro geométrico no se come una clavada de verdad */
  assert.equal(A.estaClavada(conClavada, "d7", "h8"), false, "sin el rey en la línea, no");
});

test("el bloqueo de la clavada NO se afirma cuando ya estaba", () => {
  /* Es la misma regla que las colgadas: lo que ya estaba no lo causó esta
     jugada. Acá se comprueba en el detector, comparando dos posiciones. */
  const conClavada = "r1bqkbnr/pppn1ppp/8/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 0 1";
  const cuerpo = html.slice(html.indexOf("function observarJugada"),
                            html.indexOf("fin del bloque de análisis"));
  assert.ok(cuerpo.includes("if (fenAntes && estaClavada(fenAntes, sq, reyRival)) continue;"));
  assert.equal(A.estaClavada(conClavada, "d7", "e8"), true, "y el detector anda");
});

test("«queda pasado» no se dice de un peón que el rival se come enseguida", () => {
  /* Arreglos (revisor de ajedrez, 6-dic): 17.bxc4 Rxc4 y 36.f4 gxf3. Acá,
     otras posiciones y otros mecanismos (verificadas con chess.js): cxb5
     queda pasado y el caballo de a7 lo retoma; b4 pasa al lado del peón de
     a4, que lo come al paso. Y el control: sin el caballo, sí se dice. */
  const conCaballo = "4k3/n7/8/1p6/2P5/8/8/4K3 w - - 0 1";
  const f1 = unaFila(conCaballo, "cxb5",
    [{ cp: 50, mate: null, mejor: "e1d2", segunda: { cp: 40, mate: null } },
     { cp: 0, mate: null, mejor: "a7b5", segunda: null }]);
  const o1 = A.observarJugada(f1, conCaballo);
  assert.ok(o1.pasado, "el peón de b5 es pasado en el tablero");
  assert.ok(!A.explicarJugada(f1, null, true, null, o1).includes("Tu peón de b5 queda pasado"), A.explicarJugada(f1, null, true, null, o1));
  const sinCaballo = "4k3/8/8/1p6/2P5/8/8/4K3 w - - 0 1";
  const f2 = unaFila(sinCaballo, "cxb5",
    [{ cp: 300, mate: null, mejor: "c4b5", segunda: { cp: 200, mate: null } },
     { cp: -600, mate: null, mejor: "e8d7", segunda: null }]);
  const o2 = A.observarJugada(f2, sinCaballo);
  assert.ok(A.explicarJugada(f2, null, true, null, o2).includes("Tu peón de b5 queda pasado."), A.explicarJugada(f2, null, true, null, o2));
  const alPaso = "4k3/8/8/8/p7/8/1P6/4K3 w - - 0 1";
  const f3 = unaFila(alPaso, "b4",
    [{ cp: 0, mate: null, mejor: "e1d2", segunda: { cp: -10, mate: null } },
     { cp: 0, mate: null, mejor: "a4b3", segunda: null }]);
  const o3 = A.observarJugada(f3, alPaso);
  assert.ok(!o3.pasado, "con el al paso a mano no es pasado");
  /* EL CASO QUE SEPARA EL ARREGLO DE `cuelga` (revisor de ajedrez,
     v1.70.1): un peón DEFENDIDO que la mejor del rival igual come. 12...dxe5
     deja doblados en la e, y Qxe5 Qxe5 (e5 lo defiende la dama de c7): con
     la mejor que come, callado; con otra mejor, dicho. */
  const def = "r3k1nr/1bq1bppp/p2pp3/1p2P3/8/2NBQN1P/PPP2PP1/R1B2RK1 b kq - 0 12";
  const ev = mejor => [{ cp: -20, mate: null, mejor: "d6e5", segunda: { cp: -40, mate: null } },
                       { cp: 20, mate: null, mejor, segunda: null }];
  const f4 = unaFila(def, "dxe5", ev("e3e5")), o4 = A.observarJugada(f4, def);
  assert.equal(o4.doblados, "e", "doblados en la e, en el tablero");
  assert.ok(!A.explicarJugada(f4, null, true, null, o4).includes("doblados"), A.explicarJugada(f4, null, true, null, o4));
  const f5 = unaFila(def, "dxe5", ev("a1b1")), o5 = A.observarJugada(f5, def);
  assert.ok(A.explicarJugada(f5, null, true, null, o5).includes("peones doblados en la e"), A.explicarJugada(f5, null, true, null, o5));
  /* y si el que jugó retoma con un peón, la estructura se rehace y se dice:
     17.bxc4 dxc4 dxc4 deja c2 y c4 doblados */
  const ret = "6k1/5ppp/8/3p4/2n5/1P1P4/2P2PPP/6K1 w - - 0 1";
  const f6 = unaFila(ret, "bxc4", [{ cp: 300, mate: null, mejor: "b3c4", segunda: { cp: 200, mate: null } },
                                   { cp: -200, mate: null, mejor: "d5c4", segunda: null }]);
  const o6 = A.observarJugada(f6, ret);
  assert.ok(A.explicarJugada(f6, null, true, null, o6).includes("peones doblados en la c"), A.explicarJugada(f6, null, true, null, o6));
  /* un caso por renglón que usa el predicado (revisor de ajedrez, segunda
     vuelta: con uno solo sobrevivían los mutantes del pasado y del
     aislado). El pasado DEFENDIDO por la torre que la dama igual come:
     callado con Qxb5, dicho con otra mejor; y con el peón de a4, axb5 lo
     rehace y se dice */
  const pd = "4k3/3q4/8/1p6/2P5/8/8/1R2K3 w - - 0 1";
  const evP = (cp, mejor) => [{ cp: 300, mate: null, mejor: "c4b5", segunda: { cp: 200, mate: null } },
                              { cp, mate: null, mejor, segunda: null }];
  const dice = (fen, san, evs) => { const f = unaFila(fen, san, evs); return A.explicarJugada(f, null, true, null, A.observarJugada(f, fen)); };
  assert.ok(!dice(pd, "cxb5", evP(-100, "d7b5")).includes("Tu peón de b5 queda pasado"), dice(pd, "cxb5", evP(-100, "d7b5")));
  assert.ok(dice(pd, "cxb5", evP(-300, "e8e7")).includes("Tu peón de b5 queda pasado"), dice(pd, "cxb5", evP(-300, "e8e7")));
  assert.ok(dice("4k3/3q4/8/1p6/P1P5/8/8/4K3 w - - 0 1", "cxb5", evP(-100, "d7b5")).includes("Tu peón de b5 queda pasado"));
  /* el aislado del peón que movió, con la mejor que lo come (12...exd4
     Qxd4); sobre todas las partes, porque con la mejor a4a5 la ranura la
     ocupa "Ataca el alfil de e3" */
  const ai = "rnbqkb1r/3p1p1p/p5p1/3Pp3/P2N4/4B3/1PP2PPP/R2QKBR1 b Qkq - 0 12";
  const evA = mejor => [{ cp: 0, mate: null, mejor: "e5d4", segunda: { cp: -20, mate: null } },
                        { cp: 0, mate: null, mejor, segunda: null }];
  const partes = mejor => { const f = unaFila(ai, "exd4", evA(mejor)); return JSON.stringify(A.partesDeLaExplicacion(f, null, true, null, A.observarJugada(f, ai), { ranuras: 5 })); };
  assert.ok(!partes("d1d4").includes("El peón de d4 queda aislado"), partes("d1d4"));
  assert.ok(partes("a4a5").includes("El peón de d4 queda aislado"), partes("a4a5"));
  /* (sí dice el del rival: "Queda un peón pasado en contra en a4", cierto) */
  assert.ok(!A.explicarJugada(f3, null, true, null, o3).includes("Tu peón de b4 queda pasado"));
});

test("el peón pasado mira su columna y las dos de al lado, para adelante", () => {
  assert.equal(A.esPasado(new Chess("4k3/8/8/3P4/8/8/8/4K3 w - - 0 1").board(), "d5", "w"), true);
  assert.equal(A.esPasado(new Chess("4k3/8/4p3/3P4/8/8/8/4K3 w - - 0 1").board(), "d5", "w"), false,
    "un peón en la columna de al lado lo frena");
  assert.equal(A.esPasado(new Chess("4k3/8/3p4/3P4/8/8/8/4K3 w - - 0 1").board(), "d5", "w"), false,
    "y uno en la suya, también");
  assert.equal(A.esPasado(new Chess("4k3/8/8/3P4/4p3/8/8/4K3 w - - 0 1").board(), "d5", "w"), true,
    "el que quedó ATRÁS no lo frena: solo cuenta lo que tiene por delante");
});

test("la columna abierta no tiene peones de NADIE", () => {
  /* Con un peón del rival está semiabierta, que es otra cosa y no la decimos. */
  const t = new Chess("3rk3/pp1p2pp/8/8/8/8/PP3PPP/3RK3 w - - 0 1").board();
  assert.equal(A.columnaAbierta(t, "a1"), false, "peones de los dos");
  assert.equal(A.columnaAbierta(t, "d1"), false, "un peón negro en d7: semiabierta");
  assert.equal(A.columnaAbierta(t, "c1"), true, "sin peones de nadie");
});

test("los conceptos compiten por una ranura, no tienen una cada uno", () => {
  /* Como mucho entran dos frases en la tarjeta: si cada concepto tuviera su
     turno, entre todos taparían al mecanismo y a la alternativa, que importan
     más. Desde la v0.77 son muchos más que tres y van en DOS pesos, pero la
     regla de fondo no cambió: de la posición sale UNA sola frase. */
  const cuerpo = html.slice(html.indexOf("const fuertes = [], menores = [];"),
                            html.indexOf("/* 6. EL RUMBO"));
  assert.ok(cuerpo.includes("o.clavadas") && cuerpo.includes("o.pasado") &&
            cuerpo.includes("o.columna"), "los tres de la v0.75 siguen ahí");
  assert.equal((cuerpo.match(/const posicional = /g) || []).length, 1,
    "una sola frase sale de la posición");
  assert.equal((cuerpo.match(/const menor = /g) || []).length, 1,
    "y una sola de las menores");
});

test("una frase menor no le puede ganar el lugar a una oportunidad perdida", () => {
  /* Lo destapó una prueba de verdad: puesto arriba, "Pierde el enroque corto"
     tapaba a "había Bxd7, que ganaba 9 peones". El peso menor no es solo entre
     los conceptos: es en TODO el orden de la tarjeta. */
  /* desde la tanda de la tarjeta (2-dic) hay dos órdenes: el de las malas y
     el de las demás; en los dos la menor va después de lo que había */
  const todo = html.slice(html.indexOf("  const partes = (ordenMala"),
                          html.indexOf(".filter(Boolean).slice(0, ranuras >= 3 ? 3 : 2);"));
  const [malas, demas] = todo.split("\n    : [");
  for (const orden of [malas, demas]) {
    assert.ok(orden.indexOf("menor") > orden.indexOf("habia"), "después de la oportunidad");
    assert.ok(orden.indexOf("menor") > orden.indexOf("alternativa"), "y de la alternativa");
  }
  assert.ok(demas.indexOf("logros") < demas.indexOf("habia"),
    "en las demás, la fuerte sigue yendo antes");
  assert.ok(malas.indexOf("logros") > malas.indexOf("alternativa"),
    "en las malas, lo que había y la mejor van antes que lo que la jugada logra");
});

/* --- los conceptos de la v0.77, uno por uno y con la posición verificada --- */

const tabl = f => new Chess(f).board();

test("aislado: ningún peón propio en las columnas de al lado", () => {
  /* mira las dos columnas ENTERAS y no solo adelante, al revés que el pasado:
     un peón de atrás también podría venir a defenderlo */
  assert.equal(A.esAislado(tabl("4k3/8/8/8/3P4/8/8/4K3 w - - 0 1"), "d4", "w"), true);
  assert.equal(A.esAislado(tabl("4k3/8/8/8/3P4/2P5/8/4K3 w - - 0 1"), "d4", "w"), false);
});

test("semiabierta y abierta no se pisan", () => {
  /* la d tiene un peón NEGRO: para las blancas es semiabierta, para las negras
     no es ninguna de las dos, y abierta no es para nadie */
  const t = tabl("3rk3/3p4/8/8/8/8/8/3RK3 w - - 0 1");
  assert.equal(A.columnaSemiabierta(t, "d1", "w"), true);
  assert.equal(A.columnaSemiabierta(t, "d8", "b"), false);
  assert.equal(A.columnaAbierta(t, "d1"), false);
});

test("plantado: ningún peón rival puede llegar a echarlo", () => {
  /* el peón negro de c4 ya pasó al caballo de d5 y no vuelve; el de c7 sí puede
     bajar a c6 y echarlo */
  assert.equal(A.estaPlantado(tabl("4k3/8/8/3N4/2p5/8/8/4K3 w - - 0 1"), "d5", "w"), true);
  assert.equal(A.estaPlantado(tabl("4k3/2p5/8/3N4/8/8/8/4K3 w - - 0 1"), "d5", "w"), false);
  /* y en la propia fila 3 no es un puesto avanzado, es un caballo en su casa */
  assert.equal(A.estaPlantado(tabl("4k3/8/8/8/8/3N4/8/4K3 w - - 0 1"), "d3", "w"), false);
});

test("el caballo no se planta a mitad de un cambio (v1.5.1)", () => {
  /* revisor de ajedrez, v1.0.6: Nxd7 decía "El caballo de d7 se planta" y
     sigue Nfxd7. Como la pareja, `seLaLlevan` */
  assert.equal(mirar("r4rk1/pppbbppp/q4n2/4N3/8/3B4/PP3PPP/RNB1K2R w KQ - 0 1", "e5d7").plantado, null);
  /* tranquila a un puesto donde el rival solo cambia parejo (Nxd5 exd5): sí */
  assert.equal(mirar("6k1/pp3ppp/3p1n2/8/4P3/2N5/PP3PPP/6K1 w - - 0 1", "c3d5").plantado, "d5");
  /* sin nadie que lo tome, sí */
  assert.equal(mirar("4k3/8/8/8/8/5N2/8/4K3 w - - 0 1", "f3e5").plantado, "e5");
});

test("la pareja de alfiles es tener dos cuando el rival ya no", () => {
  assert.equal(A.hayPareja(tabl("4k3/8/8/8/8/8/8/2B1KB2 w - - 0 1"), "w"), true);
  assert.equal(A.hayPareja(tabl("2b1kb2/8/8/8/8/8/8/2B1KB2 w - - 0 1"), "w"), false);
});

test("la pareja de alfiles no se dice a mitad de un cambio", () => {
  /* v1.0.6 (revisor de ajedrez, pasada del 22-nov): Bxg5 dejaba dos contra
     uno, pero sigue Nxg5 y quedan uno y uno. `mirar` está más abajo: se usa
     cuando el test corre, no cuando se define. */
  const antes = "r1bqk2r/ppp1nppp/3p1b2/3P2B1/2B1R3/5N2/PP3PPP/R2Q2K1 b kq - 1 12";
  assert.equal(mirar(antes, "f6g5").pareja, false);
  /* sin el caballo de f3 nadie recaptura y la pareja sí queda */
  assert.equal(mirar("r1bqk2r/ppp1nppp/3p1b2/3P2B1/2B1R3/8/PP3PPP/R2Q2K1 b kq - 1 12",
                     "f6g5").pareja, true);
  /* y si el alfil que come está defendido por un peón y solo lo puede tomar
     la dama, el rival pierde tomándolo (Qxc5 bxc5): la pareja queda */
  assert.equal(mirar("2b1k3/2q5/8/2b5/1P6/8/5B2/4KB2 w - - 0 1", "f2c5").pareja, true);
  /* y tampoco si el que se pierde es el OTRO alfil (revisor, segunda vuelta,
     partida-doble): Nxc4 y dxc5 se lleva el de c5 sin recaptura */
  assert.equal(mirar("r1bqk1nr/pppp1ppp/8/2b1n3/2BPP3/8/PPP2PPP/RNBQK2R b KQkq d3 0 5",
                     "e5c4").pareja, false);
  /* pero un cambio parejo del otro que ya se podía no la corta: tras Qxd4,
     Nxc4 Qxc4 era posible desde antes */
  assert.equal(mirar("r1bqk1nr/pppp1ppp/8/4n3/2BbP3/8/PPP2PPP/RNBQK2R w KQkq - 0 6",
                     "d1d4").pareja, true);
});

test("torres conectadas: devuelve las casillas, y nada en el medio", () => {
  /* devuelve las dos casillas y no un sí, porque la frase las señala */
  assert.deepEqual(A.torresConectadas(tabl("4k3/8/8/8/8/8/8/K2R3R w - - 0 1"), "w"),
                   ["d1", "h1"]);
  assert.equal(A.torresConectadas(tabl("4k3/8/8/8/8/8/8/K2R1N1R w - - 0 1"), "w"), null);
});

/* --- los tres caros de la v0.78, con la posición verificada con chess.js --- */

/* Juega `uci` sobre `antes` y devuelve lo que vio `observarJugada`. Es el mismo
   camino que la tarjeta: la fila se arma con lo que devuelve chess.js, así que
   ninguna posición se afirma de memoria (§10). */
const mirar = (antes, uci) => {
  const j = new Chess(antes);
  const m = j.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  assert.ok(m, `la jugada ${uci} tiene que ser legal en ${antes}`);
  return A.observarJugada({ fen: j.fen(), uci, turno: m.color, pieza: m.piece,
                            san: m.san }, antes);
};

test("el filtro geométrico no se come la captura que corona", () => {
  /* Desde la v0.78, `colgadasDe` pregunta primero con geometría si la casilla
     está atacada, y recién ahí carga FENs: era lo más caro de la tarjeta. El
     caso que hay que cuidar es la captura de peón que ADEMÁS corona, porque es
     una captura que no se parece a las otras. La torre de b8 se la lleva axb8,
     y nadie recaptura. */
  assert.deepEqual(A.colgadasDe("1r2k3/P7/8/8/8/8/8/4K3 w - - 0 1", "b"),
                   [{ sq: "b8", pieza: "r", motivo: "menor", por: "p" }]);
});

test("atrapada: está comible y no tiene adónde ir", () => {
  /* caballo negro en a8; el peón b7 se lo lleva y las dos salidas —b6 y c7—
     las cubren las torres. Con una sola torre, c7 es segura y no está atrapado. */
  assert.equal(A.estaAtrapada("n3k3/1P6/8/8/8/8/8/1RR1K3 b - - 0 1", "a8"), true);
  assert.equal(A.estaAtrapada("n3k3/1P6/8/8/8/8/8/1R2K3 b - - 0 1", "a8"), false);
});

test("atrapada: solo si la atrapó ESTA jugada", () => {
  /* Rhc1 le tapa la última salida: antes tenía c7 */
  assert.deepEqual(mirar("n3k3/1P6/8/8/8/6K1/8/1R5R w - - 0 1", "h1c1").atrapada,
                   { sq: "a8", pieza: "n", motivo: "menor", por: "p" });
  /* y una jugada cualquiera con el caballo ya atrapado no se lo atribuye */
  assert.equal(mirar("n3k3/1P6/8/8/8/8/8/1RR1K3 w - - 0 1", "e1f1").atrapada, null);
});

test("atrapar con una pieza que se comen no es atrapar (arreglo, v1.4.1)", () => {
  /* Bg5 Nxg5 (Nxg5): el cambio es parejo y la dama sale */
  const f1 = "r1bqk2r/pppp1ppp/2n5/8/2BPn3/2b2N2/PP3PPP/R1BQ1RK1 w kq - 0 9";
  assert.equal(mirar(f1, "c1g5").atrapada, null);
  /* Qxd8+ Kxd8: el rey se come a la dama que "atrapaba" el alfil */
  const f2 = "1nbqkbnr/1pQpppp1/7r/7p/8/4P3/PPPP1PPP/RNB1KBNR w KQk - 1 5";
  assert.equal(mirar(f2, "c7d8").atrapada, null);
  /* dos atacantes, cada uno comible por separado: comido uno, el otro se
     lo lleva igual, y la trampa sigue (revisor de ajedrez, v1.4.1) */
  const f3 = "8/7k/8/1p1n1p2/2P1P2B/P5P1/1P3P2/6K1 w - - 0 1";
  assert.equal(mirar(f3, "h4d8").atrapada.sq, "d5");
  /* y la que atrapa sin que la puedan comer sigue */
  assert.deepEqual(mirar("n3k3/1P6/8/8/8/6K1/8/1R5R w - - 0 1", "h1c1").atrapada,
                   { sq: "a8", pieza: "n", motivo: "menor", por: "p" });
});

test("una pieza CLAVADA no está atrapada, está clavada", () => {
  /* Lo vio la pantalla: "Atrapa el caballo de e4" cuando estaba clavado. Una
     clavada no tiene salidas legales, así que cumplía la definición por el
     motivo equivocado, y ya hay una frase que lo dice mejor. */
  const o = mirar("4k3/8/8/8/4n3/8/8/R6K w - - 0 1", "a1e1");
  assert.equal(o.atrapada, null);
  assert.deepEqual(o.clavadas, [{ sq: "e4", pieza: "n", contra: "k", por: "e1" }]);
});

test("jaque descubierto: el jaque no lo da la pieza que se movió", () => {
  /* el alfil se va de e4 a a8 y el jaque lo pasa a dar la torre de e1 */
  assert.deepEqual(mirar("4k3/8/8/8/4B3/8/8/4R2K w - - 0 1", "e4a8").descubierto,
                   { sq: "e1", pieza: "r" });
  /* y un jaque de la propia pieza que se movió NO es descubierto */
  assert.equal(mirar("4k3/8/8/8/8/8/8/R6K w - - 0 1", "a1a8").descubierto, null);
});

test("ataque a la descubierta: la casilla que se dejó estaba en el medio", () => {
  /* el caballo se va de d4 y deja a la torre de d1 mirando la dama de d8 */
  assert.deepEqual(mirar("3qk3/8/8/8/3N4/8/8/3RK3 w - - 0 1", "d4f5").descubierta,
                   { sq: "d1", pieza: "r", sobre: "d8", suya: "q" });
  /* la misma torre y la misma dama, pero el caballo NO estaba tapando esa
     línea: se movió de a4, así que no descubrió nada */
  assert.equal(mirar("3qk3/8/8/8/N7/8/8/3RK3 w - - 0 1", "a4b6").descubierta, null);
});

test("la mejor dice QUÉ HACÍA, y no se repite con el error del rival", () => {
  const base = { fen: "4k3/8/8/1n6/8/8/8/4KB2 b - - 0 1", uci: "e2e4", turno: "w",
                 pieza: "p", san: "e4", perdida: 0, evalBlancas: 0, franja: 0,
                 mejor: "f1b5" };
  const txt = (cap, ctx) => A.partesDeLaExplicacion({ ...base, cap }, "Bxb5", true,
                                                    null, null, ctx).map(p => p.txt).join(" ");
  /* sin recaptura se dice la pieza; con recaptura, la ganancia NETA */
  assert.equal(txt({ san: "Bxb5", gana: 3, comida: "n" }, { ranuras: 2 }),
               "La mejor era Bxb5, que se llevaba un caballo.");
  assert.equal(txt({ san: "Bxb5", gana: 2, comida: "r" }, { ranuras: 2 }),
               "La mejor era Bxb5, que ganaba la calidad.");
  assert.equal(txt({ san: "Bxb5", gana: 2, comida: "q" }, { ranuras: 2 }),
               "La mejor era Bxb5, que ganaba 2 peones en el cambio.");
  /* si la mejor no era una captura buena no se inventa nada */
  assert.equal(txt(null, { ranuras: 2 }), "La mejor era Bxb5.");
  /* y con el error del rival, la mejor se nombra UNA sola vez */
  const eco = txt({ san: "Bxb5", gana: 3, comida: "n" }, { ranuras: 2, rivalErro: true });
  assert.equal(eco, "El rival acababa de errar: Bxb5 lo cobraba.");
  assert.ok(!eco.includes("La mejor era"), "sin eco");
});

test("el error del rival solo se dice en las jugadas del usuario", () => {
  /* mirando una jugada del rival, el que erró antes es el usuario: "el rival
     acababa de errar" diría exactamente lo contrario de lo que pasó */
  const base = { fen: "4k3/8/8/1n6/8/8/8/4KB2 b - - 0 1", uci: "e2e4", turno: "w",
                 pieza: "p", san: "e4", perdida: 0, evalBlancas: 0, franja: 0,
                 mejor: "f1b5" };
  const conLado = mio => A.partesDeLaExplicacion(base, "Bxb5", mio, null, null,
                           { ranuras: 2, rivalErro: true }).map(p => p.txt).join(" ");
  assert.ok(conLado(true).includes("El rival acababa de errar"));
  assert.ok(!conLado(false).includes("acababa de errar"), "no en las del rival");
  assert.ok(!conLado(null).includes("acababa de errar"), "ni con el lado desconocido");
});

test("los enroques se leen del propio FEN", () => {
  assert.deepEqual(A.enroquesDe("4k3/8/8/8/8/8/8/4K3 w KQkq - 0 1", "w"),
                   { corto: true, largo: true });
  assert.deepEqual(A.enroquesDe("4k3/8/8/8/8/8/8/4K3 w Kq - 0 1", "w"),
                   { corto: true, largo: false });
});

test("tiempoCorto muestra la décima solo cuando el dato la trae", () => {
  /* La app no MIDE el tiempo pensado, lo RESTA de dos relojes del PGN, así que
     la décima existe solo si chess.com la escribió. Escribir un ".0" sería
     inventar una precisión que el dato no tiene, y ese fue el criterio que
     eligió el usuario mirando las cuatro formas dibujadas (v0.93). */
  assert.equal(T.tiempoCorto(12), "12s", "entero, sin decimal de relleno");
  assert.equal(T.tiempoCorto(12.4), "12.4s", "con décima si la trae");
  assert.equal(T.tiempoCorto(0), "0s");
  assert.equal(T.tiempoCorto(0.4), "0.4s");
  /* sin relojes —correspondencia, o un PGN pegado a mano— el cuadrito no
     desaparece: pone el punto, así la fila no cambia de forma entre partidas */
  assert.equal(T.tiempoCorto(null), "·");
  /* de un minuto para arriba, m:ss: los segundos sueltos dejan de leerse */
  assert.equal(T.tiempoCorto(60), "1:00");
  assert.equal(T.tiempoCorto(80), "1:20");
  assert.equal(T.tiempoCorto(605), "10:05", "los segundos van con cero adelante");
});

/* --- la cuarta falla, medida antes de arreglarla, v0.95.1 --- */

test("la medición cuenta la mejor del motor marcada mala, en los dos modos", () => {
  /* categorizar() pregunta por los cortes antes que por esMejor. Antes de
     moverlo hay que saber cuántas jugadas cambian de etiqueta, y eso sale de
     las filas del mes sin volver a correr el motor. */
  const med = html.slice(html.indexOf("function medicionGenial()"),
                         html.indexOf("function reDerivar"));
  assert.ok(med.includes("LA MEJOR DEL MOTOR, MARCADA MALA"), "falta la sección de la cuarta falla");
  assert.ok(med.includes("mejorMala.critico") && med.includes("mejorMala.amigable"),
            "tiene que contar los dos modos");
});

test("el Mes en dos columnas solo en la compu (v0.119)", () => {
  /* Las tablas se estiraban a todo el body (1082 a 1280). Desde 950 el resumen
     va a la izquierda en 400 y las secciones a la derecha, con tope de 640;
     abajo de 950 los envoltorios no tienen caja y el celu se apila como antes. */
  assert.ok(html.includes(".mesGrid, .mesIzq, .mesDer { display: contents; }"), "en el celu los envoltorios no tienen caja");
  const b = html.slice(html.indexOf("EL MES CON EL ANCHO DE LA COMPU"));
  assert.ok(/@media \(min-width: 1000px\) \{\s*(\/\*[^]*?\*\/\s*)?\.mesGrid \{ display: grid; grid-template-columns: clamp\(356px, calc\(100% - var\(--e-8\) - 520px\), 400px\) minmax\(0, 640px\)/.test(b),
    "la grilla del Mes arranca en 1000 (v0.128.2; era 950), con el tope de 640");
  assert.ok(/\(min-width: 1000px\) and \(min-height: 720px\) \{\s*\.mesIzq \{ position: sticky/.test(b),
    "el resumen solo queda fijo si entra en la ventana");
  const z = html.slice(html.indexOf('<div id="zonaMes"'), html.indexOf('<div id="zonaRevision"'));
  assert.ok(z.indexOf('class="mesIzq"') < z.indexOf('id="mesResumen"') &&
            z.indexOf('id="mesResumen"') < z.indexOf('class="mesDer"') &&
            z.indexOf('class="mesDer"') < z.indexOf('class="seccion"'), "resumen a la izquierda, secciones a la derecha");
});

/* --- el nombre de la apertura en castellano (v0.130) --- */

test("aperturaEs: familia y variante, y el respaldo de solo la familia", () => {
  assert.deepEqual(A.aperturaEs("C54 Italian Game: Giuoco Piano, Therkatz-Herzog Variation"),
    { largo: "Apertura italiana: Giuoco Piano", corto: "Apertura italiana" });
  assert.equal(A.aperturaEs("B90 Sicilian Defense: Najdorf Variation").largo, "Defensa siciliana: Najdorf");
  assert.equal(A.aperturaEs("C02 French Defense: Advance Variation").largo,
    "Defensa francesa: variante del avance");
  assert.equal(A.aperturaEs("C30 King's Gambit Declined").largo, "Gambito de rey rehusado");
  /* la familia comodín no dice nada: va la variante sola */
  assert.equal(A.aperturaEs("D00 Queen's Pawn Game: Accelerated London System").largo,
    "Sistema Londres acelerado");
  /* una variante con inglés que no sabemos decir no se muestra */
  assert.equal(A.aperturaEs("C57 Italian Game: Two Knights Defense, Fried Liver Attack").largo,
    "Apertura italiana: defensa de los dos caballos");
  /* solo adjetivos: una variante sin decirlo */
  assert.equal(A.aperturaEs("B27 Sicilian Defense: Accelerated Dragon").largo,
    "Defensa siciliana: variante del dragón acelerado");
  assert.equal(A.aperturaEs("C84 Ruy Lopez: Closed").largo, "Apertura española: variante cerrada");
  /* lo que pasaba por apellido (revisor, v0.130) */
  assert.equal(A.aperturaEs("A50 Indian Defense: Czech-Indian").largo, "Defensa india");
  assert.equal(A.aperturaEs("C00 French Defense: Mediterranean Defense").largo, "Defensa francesa");
  assert.equal(A.aperturaEs("E30 Nimzo-Indian Defense: St. Petersburg Variation").largo,
    "Defensa nimzoindia: San Petersburgo");
  assert.deepEqual(A.aperturaEs(""), { largo: "", corto: "" });
});

test("aperturaEs: ninguno de los nombres del libro sale con una palabra en inglés", () => {
  const libro = JSON.parse(fs.readFileSync(new URL("../aperturas.json", import.meta.url), "utf8"));
  const malas = [];
  for (const n of new Set(Object.values(libro.nombres))) {
    const r = A.aperturaEs(n);
    const palabras = (r.largo + " " + r.corto).split(/[\s:,]+/);
    if (!r.largo || palabras.some(w => A.AP_INGLES.has(w) || /^(Anti|Pseudo|Ultra)-|-(Indian|Polish|American|Dutch)$/.test(w) ||
                                      (/\d/.test(w) && !/^[KQRBN]?[a-h][1-8]\+?$/.test(w))))
      malas.push(n + " → " + r.largo);
  }
  assert.deepEqual(malas.slice(0, 5), []);
});

/* --- v0.133: el jaque no decide qué está clavado, salvado o atrapado ---
   Las seis posiciones son de una partida real de Juan (capturas del 14 y 15-nov),
   armadas desde la pantalla. `mirar` las pasa por chess.js, así que si un FEN
   estuviera mal la jugada no sería legal y la prueba lo diría. */
const ANTES_QXE5 = "rnbqkbnr/pppp1p1p/6p1/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR w KQkq - 0 3";

test("dar jaque no clava todo lo que está en línea con el rey (3. Qxe5+)", () => {
  /* Decía "Clava la torre de a8": con el rey ya en jaque, sacar cualquier pieza
     de la fila 8 dejaba "al rey en jaque" y salían diez clavadas. */
  const o = mirar(ANTES_QXE5, "h5e5");
  assert.deepEqual(o.clavadas, []);
  /* Lo que SÍ pasa, y antes lo tapaba la clavada falsa: la torre de h8 está a
     tiro de la dama por f6-g7, nadie la defiende y no tiene adónde ir —la
     encierran su caballo y su peón—. La jugada siguiente fue 4. Qxh8. */
  assert.deepEqual(o.atrapada, { sq: "h8", pieza: "r", motivo: "sinDefensa", por: "q" });
});

test("una clavada de verdad se sigue viendo aunque el rey esté en jaque", () => {
  /* el caballo de d7 tapa al rey del alfil de b5, y la torre de e1 da jaque */
  const f = "4k3/3n4/8/1B6/8/8/8/4R2K b - - 0 1";
  assert.equal(A.estaClavada(f, "d7", "e8"), true);
  assert.equal(A.estaClavada(ANTES_QXE5.replace("4p2Q", "4Q3").replace(" w ", " b "), "a8", "e8"), false);
});

test("4… Qxe4+: ni salva el caballo de g8 ni clava el peón de d2", () => {
  const c = new Chess();
  for (const m of ["e4", "e5", "Qh5", "g6", "Qxe5+", "Qe7", "Qxh8"]) c.move(m);
  const o = mirar(c.fen(), "e7e4");
  assert.deepEqual(o.salvadas, [], JSON.stringify(o.salvadas));
  assert.deepEqual(o.clavadas, [], JSON.stringify(o.clavadas));
});

test("9… f5: defender con un peón un alfil atacado por un peón no lo salva", () => {
  const o = mirar("rn2kbQ1/ppp2p1p/3p2p1/q7/6b1/2NP1P2/PPP1N1PP/R1B1KB1R b KQq - 0 9", "f7f5");
  assert.deepEqual(o.salvadas, [], JSON.stringify(o.salvadas));
});

test("salir del jaque no 'salva' lo que el jaque hacía parecer colgado (10… Be7, 11… Kd7)", () => {
  /* Con el rey en jaque la recaptura en g4 era ilegal, así que el alfil le
     aparecía colgado; al salir del jaque, "salvado". Y encima sigue a tiro del
     peón de f3: la propia tarjeta decía "El rival tiene fxg4". */
  const be7 = mirar("rn2kb2/ppp4p/3pQ1p1/q4p2/6b1/2NP1P2/PPP1N1PP/R1B1KB1R b KQq - 1 10", "f8e7");
  assert.deepEqual(be7.salvadas, [], JSON.stringify(be7.salvadas));
  const kd7 = mirar("rn2k1Q1/ppp1b2p/3p2p1/q4p2/6b1/2NP1P2/PPP1N1PP/R1B1KB1R b KQq - 3 11", "e8d7");
  assert.deepEqual(kd7.salvadas, [], JSON.stringify(kd7.salvadas));
});

test("17. Bxe2: comerse la dama no se cuenta como 'salvar el peón de c2'", () => {
  const o = mirar("rn6/pppkbQ1p/3p2p1/5p2/5B2/2NP1bP1/PPP1q2P/R3KB1R w - - 0 17", "f1e2");
  assert.deepEqual(o.salvadas, [], JSON.stringify(o.salvadas));
});

test("la dama que ya estaba colgada y sigue se nombra (v1.2.2)", () => {
  /* Revisor de ajedrez, 22-nov. h4 deja la dama de c7 donde estaba,
     comible por la de d8, y la tarjeta hablaba solo del caballo de b8. */
  const antes = "1nbqkbnr/1pQpppp1/7r/7p/8/4P3/PPPP1PPP/RNB1KBNR w KQk - 1 5";
  const f = unaFila(antes, "h4",
    [{ cp: 600, mate: null, mejor: "c7b8", segunda: { cp: 500, mate: null } },
     { cp: 440, mate: null, mejor: "d8c7", segunda: null }]);
  const obs = A.observarJugada(f, antes);
  assert.ok(obs.siguen.some(c => c.sq === "c7" && c.pieza === "q"), JSON.stringify(obs.siguen));
  const txt = A.explicarJugada(f, null, true, null, obs);
  assert.ok(txt.startsWith("Tu dama sigue comible en c7."), txt);
  /* si el motor no se la come, no se dice: la pérdida es otra cosa */
  const f2 = unaFila(antes, "h4",
    [{ cp: 600, mate: null, mejor: "c7b8", segunda: { cp: 500, mate: null } },
     { cp: 440, mate: null, mejor: "h6g6", segunda: null }]);
  assert.ok(!A.explicarJugada(f2, null, true, null, A.observarJugada(f2, antes)).includes("sigue comible"));
  /* y le gana a una pieza más chica que queda comible (revisor, v1.2.2):
     g4 decía "Tu peón queda comible en g4" con la dama colgada */
  const evs = [{ cp: 600, mate: null, mejor: "c7b8", segunda: { cp: 500, mate: null } },
               { cp: 600, mate: null, mejor: "d8c7", segunda: null }];
  for (const san of ["g4", "Ba6"]) {
    const g = unaFila(antes, san, evs);
    const t = A.explicarJugada(g, null, true, null, A.observarJugada(g, antes));
    assert.ok(t.startsWith("Tu dama sigue comible en c7."), san + ": " + t);
  }
  /* también a una que queda sin defender */
  const a3 = "r2qk3/2Q5/8/8/P7/8/8/R3K3 w - - 0 1";
  const g3 = unaFila(a3, "Rb1", [{ cp: 300, mate: null, mejor: "a1a2", segunda: { cp: 250, mate: null } },
                                 { cp: 600, mate: null, mejor: "d8c7", segunda: null }]);
  const t3 = A.explicarJugada(g3, null, true, null, A.observarJugada(g3, a3));
  assert.ok(t3.startsWith("Tu dama sigue comible en c7."), t3);
  /* defendida pero a tiro de un peón: "a tiro", no "comible" */
  const a4 = "4k3/8/8/4p3/3B4/8/2P5/4K3 w - - 0 1";
  const g4 = unaFila(a4, "c3", [{ cp: 300, mate: null, mejor: "d4e5", segunda: { cp: 250, mate: null } },
                                { cp: -80, mate: null, mejor: "e5d4", segunda: null }]);
  const t4 = A.explicarJugada(g4, null, true, null, A.observarJugada(g4, a4));
  assert.ok(/tu alfil de d4 sigue a tiro de un peón\./i.test(t4) && !t4.includes("comible"), t4);
});

test("la dama que la jugada deja a tiro le gana a la pieza chica que cuelga (v1.7.1)", () => {
  /* Revisor de ajedrez, v1.2.3 (Arreglos). Bxa7 deja el alfil comible, pero
     el motor juega Rxe2: la dama de e2 no tiene recaptura. */
  const antes = "r3r1k1/p4ppp/8/8/8/4B3/4Q1PP/6K1 w - - 0 1";
  const evs = m => [{ cp: 100, mate: null, mejor: "e2e4", segunda: { cp: 90, mate: null } },
                    { cp: 690, mate: null, mejor: m, segunda: null }];
  const f = unaFila(antes, "Bxa7", evs("e8e2"));
  const t = A.explicarJugada(f, null, true, null, A.observarJugada(f, antes));
  /* y desde la tanda de la tarjeta dice cómo: la torre de e8 ya la veía,
     pero por la columna e pasaba el alfil de e3 */
  assert.ok(t.startsWith("Destapa tu dama de e2: queda a tiro de una torre."), t);
  /* si el motor come el alfil, la frase sigue siendo la del alfil */
  const g = unaFila(antes, "Bxa7", evs("a8a7"));
  const u = A.explicarJugada(g, null, true, null, A.observarJugada(g, antes));
  assert.ok(u.startsWith("Tu alfil queda comible en a7."), u);
  /* con un cambio que tiene recaptura se compara contra lo que se lleva el
     rival en el cambio, no contra la pieza movida (revisor de ajedrez,
     v1.7.1): Rbxd5 exd5 Rxd5 le deja 4, y el motor prefiere la torre de b2.
     Una para `nuevas` y otra para `siguen`. */
  const ev2 = [{ cp: 550, mate: null, mejor: "h2h3", segunda: { cp: 500, mate: null } },
               { cp: 0, mate: null, mejor: "h8b2", segunda: null }];
  const n1 = "7q/5k2/4p3/1R1p4/8/8/1R5P/3R3K w - - 0 1";
  const h1 = unaFila(n1, "Rbxd5", ev2);
  const t1 = A.explicarJugada(h1, null, true, null, A.observarJugada(h1, n1));
  assert.ok(t1.startsWith("Tu torre de b2 queda sin defender."), t1);
  const n2 = "7q/5k2/4p3/2Rp4/8/8/1R5P/3R3K w - - 0 1";
  const h2 = unaFila(n2, "Rcxd5", ev2);
  const t2 = A.explicarJugada(h2, null, true, null, A.observarJugada(h2, n2));
  assert.ok(/^Tu torre (sigue comible en b2|de b2)/.test(t2), t2);
});

test("si nunca tuvo defensa no 'queda sin defender': la jugada la destapó", () => {
  /* Revisor de ajedrez, 22-nov. Nc6 saca el caballo de e5 de la diagonal
     d4–g7: el peón de g7 no tenía defensores antes ni después, y lo nuevo es
     que la dama le llega. Decir "queda sin defender" era falso. */
  const antes = "r1bqk1nr/pppp1ppp/8/4n3/2BQP3/8/PPP2PPP/RNB1K2R b KQkq - 0 6";
  const f = unaFila(antes, "Nc6",
    [{ cp: -100, mate: null, mejor: "e5g6", segunda: { cp: -150, mate: null } },
     { cp: 300, mate: null, mejor: "d4g7", segunda: null }], 1);
  const obs = A.observarJugada(f, antes);
  const g7 = obs.nuevas.find(c => c.sq === "g7");
  assert.ok(g7 && g7.destapada, JSON.stringify(obs.nuevas));
  const txt = A.explicarJugada(f, null, true, null, obs);
  assert.ok(txt.includes("Destapa tu peón de g7: queda a tiro de la dama."), txt);
  assert.ok(!txt.includes("queda sin defender"), txt);
  /* y el caso de siempre, con defensa antes, sigue diciendo "sin defender" */
  const a2 = "4k3/8/5n2/8/4P3/3P4/8/4K3 w - - 0 1";
  const f2 = unaFila(a2, "d4",
    [{ cp: 100, mate: null, mejor: "e1e2", segunda: { cp: 80, mate: null } },
     { cp: 100, mate: null, mejor: "f6e4", segunda: null }]);
  assert.ok(!A.observarJugada(f2, a2).nuevas[0].destapada);
  /* Revisor, v1.0.7: soltar una clavada no es destapar. Be2 deja de clavar
     el caballo de c6 contra el rey, y Nxd4 pasa a ser legal; ninguna línea
     se abrió. Se dice lo cierto sin nombrar el mecanismo. */
  const a3 = "4k3/8/2n5/1B6/3P4/8/8/6K1 w - - 0 1";
  const f3 = unaFila(a3, "Be2",
    [{ cp: 100, mate: null, mejor: "g1f2", segunda: { cp: 80, mate: null } },
     { cp: 200, mate: null, mejor: "c6d4", segunda: null }]);
  const o3 = A.observarJugada(f3, a3);
  const t3 = A.explicarJugada(f3, null, true, null, o3);
  assert.ok(!t3.includes("Destapa") && !t3.includes("queda sin defender"), t3);
  assert.ok(t3.includes("Tu peón de d4 queda a tiro de un caballo."), t3);
  /* y al paso sí destapa: exd6 saca el peón de d5 de la diagonal b7–g2 */
  const a4 = "k7/1b6/8/3pP3/8/8/6P1/K7 w - d6 0 1";
  const f4 = unaFila(a4, "exd6",
    [{ cp: 100, mate: null, mejor: "a1b1", segunda: { cp: 80, mate: null } },
     { cp: 200, mate: null, mejor: "b7g2", segunda: null }]);
  const o4 = A.observarJugada(f4, a4);
  assert.ok((o4.nuevas.find(c => c.sq === "g2") || {}).destapada, JSON.stringify(o4.nuevas));
  /* destapa la torre y suelta el caballo a la vez: se nombra la de la línea */
  const a5 = "4k3/8/2n5/rB2P3/8/8/8/7K w - - 0 1";
  const f5 = unaFila(a5, "Bd3",
    [{ cp: 100, mate: null, mejor: "h1g2", segunda: { cp: 80, mate: null } },
     { cp: 200, mate: null, mejor: "a5e5", segunda: null }]);
  const t5 = A.explicarJugada(f5, null, true, null, A.observarJugada(f5, a5));
  assert.ok(t5.includes("Destapa tu peón de e5: queda a tiro de una torre."), t5);
});

test("una pieza defendida pero a tiro de una menor se dice 'a tiro', no 'sin defender'", () => {
  /* el alfil de d4 lo defiende el peón de e3, pero lo ataca el peón de c5:
     al sacarlo de ahí, la tarjeta dice por qué estaba en peligro */
  const antes = "4k3/8/8/2p5/3B4/4P3/8/4K3 w - - 0 1";
  const o = mirar(antes, "d4f6");
  assert.deepEqual(o.salvadas, [{ sq: "d4", pieza: "b", motivo: "menor", por: "p", seFue: true, como: "saca", desde: ["c5"] }]);
});

test("sacar una pieza en peligro a otra casilla en peligro no es sacarla", () => {
  /* el alfil de d4, atacado por el peón de c5, se va a e5, donde lo come el peón de f6 */
  const o = mirar("4k3/8/5p2/2p5/3B4/8/8/4K3 w - - 0 1", "d4e5");
  assert.deepEqual(o.salvadas, []);
});

test("una pieza clavada no defiende: 7. Nc3 no salva el peón de e4", () => {
  /* el caballo de c3 queda clavado por el alfil de b4 contra el rey de e1 */
  const o = mirar("r1bqk2r/pppp1ppp/2n2n2/8/1bBPP3/5N2/PP3PPP/RNBQK2R w KQkq - 1 7", "b1c3");
  assert.deepEqual(o.salvadas, [], JSON.stringify(o.salvadas));
});

test("el rey no defiende una casilla que otra pieza rival también ataca", () => {
  /* el peón de d5 lo "defiende" el rey de d6, pero la torre de d1 también mira
     d5: Bxd5 y el rey no puede recapturar. O sea que ya estaba colgado, y al
     irse el rey no es "nuevo". */
  const o = mirar("4rr2/3n1p2/1p1kn1p1/p2p3p/7P/P4P2/BPK1N1P1/3R3R b - - 1 31", "d6e7");
  assert.deepEqual(o.nuevas, [], JSON.stringify(o.nuevas));
});

/* --- v0.133.1: tres frases chicas que mentían --- */
test("una captura que corona no es un ataque doble a la misma pieza", () => {
  /* axb2 ataca la dama de c1 y la torre de a1; cada captura que corona son
     cuatro jugadas, y salía "la dama de c1 y la dama de c1" */
  const o = mirar("rn1qk2r/1p3ppb/2p1p2p/3pN1PP/1b1PnB2/p1N1P3/PPP2P2/R1Q1KB1R b KQkq - 0 13", "a3b2");
  assert.deepEqual(o.amenazadas.map(a => a.sq).sort(), ["a1", "c1"]);
});

test("después de coronar, ataca la dama y no el peón", () => {
  const antes = "6r1/2pk4/7K/1p1n4/3P1RR1/8/2p5/8 b - - 0 48";
  const j = new Chess(antes);
  const m = j.move("c1=Q");
  const f = { fen: j.fen(), uci: "c2c1q", turno: "b", pieza: "p", san: m.san };
  const obs = A.observarJugada(f, antes);
  const txt = A.partesDeLaExplicacion(f, null, true, null, obs, { ranuras: 3 })
    .map(p => p.txt).join(" ");
  assert.ok(!/con un peón/.test(txt), txt);
});

test("sin eco: 'Había Rxd6' no se repite como 'Rxd6 lo cobraba'", () => {
  const antes = "q4rk1/1p3pp1/r2P3p/2N1p3/8/1P1P1N2/3BBP1P/5RQK b - - 0 29";
  const f = unaFila(antes, "Qc8",
    [{ cp: 0, mate: null, mejor: "a6d6", segunda: null },
     { cp: 250, mate: null, mejor: "d6d7", segunda: null }]);
  const partes = A.partesDeLaExplicacion(f, "Rxd6", true, null, A.observarJugada(f, antes),
                                         { ranuras: 3, rivalErro: true });
  const txt = partes.map(p => p.txt).join(" ");
  assert.ok(txt.includes("Había Rxd6"), txt);
  assert.ok(!txt.includes("lo cobraba") && !txt.includes("lo cobraste"), txt);
});

/* --- v0.134: tres categorías que decían algo falso --- */
test("la mejor del motor nunca es mala, aunque la pérdida medida no dé cero (17. Bxe2)", () => {
  /* el 17. Bxe2 de Juan salía Imprecisión con pérdida 0,67 */
  const d = { perdida: 0.67, caida: 1.3, esMejor: true, esLibro: false, entrega: false,
              unicaBuena: false, legales: 3, antesMio: 7.4, despuesMio: 6.7, esRecaptura: true };
  assert.equal(A.categorizar(d, "critico"), "mejor");
  assert.equal(A.categorizar({ ...d, perdida: 2.5, caida: 25 }, "amigable"), "mejor");
});

test("15… Bxd6 no es Brillante: si Rxd6, Qxd6", () => {
  /* el alfil come un peón; la torre lo puede comer, pero la dama recaptura */
  const antes = "r1b1r1k1/1pq1bppp/2pP4/p7/1nP4P/P1N1PNPB/1P2P3/2QRK2R b K - 0 15";
  const f = unaFila(antes, "Bxd6",
    [{ cp: 0, mate: null, mejor: "e7d6", segunda: { cp: -150, mate: null } },
     { cp: 0, mate: null, mejor: "a1a1", segunda: null }]);
  assert.notEqual(f.cat, "brillante");
});

test("un sacrificio de verdad sigue siendo Brillante", () => {
  /* el alfil va a h7 con jaque y el rey lo come: entregado de verdad */
  const antes = "r1bq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R2QK2R w KQ - 0 8";
  const f = unaFila(antes, "Bxh7+",
    [{ cp: 50, mate: null, mejor: "d3h7", segunda: { cp: 0, mate: null } },
     { cp: -80, mate: null, mejor: "g8h7", segunda: null }]);
  assert.equal(f.cat, "brillante");
});

/* --- v0.148: en una jugada de libro no habla el motor --- */
{
  const d = JSON.parse(fs.readFileSync(new URL("../aperturas.json", import.meta.url), "utf8"));
  const LIBRO = { pos: new Set(d.posiciones), nombres: d.nombres };
  /* un motor que NUNCA coincide con el libro y que se queja de cada jugada: la
     evaluación se cae 2 peones para el que mueve, así que sin la regla la
     tarjeta diría "la mejor era", el rumbo y lo que haya */
  const tarjetas = pgn => {
    const { jugadas, fens } = A.prepararPartida(pgn);
    const evs = fens.map((_, i) => ({ cp: i % 2 ? -200 : 0, mate: null, mejor: "a2a3", segunda: null }));
    const { filas } = A.derivarFilas(jugadas, fens, evs, LIBRO, 0, "critico");
    return filas.map((f, i) => ({
      san: f.san, cat: f.cat,
      partes: A.partesDeLaExplicacion(f, "a3", i % 2 === 0, "a6",
                                      A.observarJugada(f, fens[i]), { ranuras: 3, rivalErro: true }) }));
  };

  test("libro: la tarjeta no dice la mejor, ni la respuesta, ni el rumbo, y como mucho una frase", () => {
    for (const pgn of ["1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7",
                       "1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6",
                       "1. e4 e5 2. f4 exf4 3. Nf3 g5",
                       "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+"]) {
      const ts = tarjetas(pgn);
      assert.ok(ts.every(t => t.cat === "libro"), pgn);
      for (const t of ts) {
        const txt = t.partes.map(p => p.txt).join(" ");
        assert.ok(t.partes.length <= 1, `${t.san}: ${txt}`);
        for (const no of ["mejor era", "El rival", "La posición pasa", "Había", "comible",
                          "doblados", "aislado", "recaptura", "captura que había"])
          assert.ok(!txt.includes(no), `${t.san}: ${txt}`);
      }
    }
  });

  test("libro: lo que se ve en el tablero se sigue diciendo, y señala", () => {
    const ts = tarjetas("1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7");
    const de = san => ts.find(t => t.san === san).partes;
    assert.equal(de("a6")[0].txt, "Ataca el alfil de b5 con un peón.");
    assert.equal(de("a6")[0].sq, "b5");
    assert.equal(de("Ba4")[0].txt, "Saca tu alfil de b5, que estaba a tiro de un peón.");
    assert.equal(de("O-O")[0].txt, "Enrocás y el rey se pone a salvo.");
    assert.deepEqual(de("Bb5"), []);
  });

  test("fuera del libro la tarjeta sigue diciendo la mejor", () => {
    const { jugadas, fens } = A.prepararPartida("1. e4 e5 2. Nf3 Nc6 3. Bb5 a6");
    const evs = fens.map((_, i) => ({ cp: i % 2 ? -200 : 0, mate: null, mejor: "a2a3", segunda: null }));
    const { filas } = A.derivarFilas(jugadas, fens, evs, { pos: new Set(), nombres: {} }, 0, "critico");
    const txt = A.explicarJugada(filas[4], "a3", true, "a6", A.observarJugada(filas[4], fens[4]), { ranuras: 3 });
    assert.ok(txt.includes("La mejor era a3"), txt);
  });
}

test("el teclado fuera de la Partida (v0.153)", () => {
  /* Las filas de partidas son botones, Tab no se escapa de la hoja de ajustes
     y la lista de jugadas se recorre con ↑ ↓, Inicio y Fin cuando tiene foco. */
  assert.ok(html.includes('`<div data-i="${i}" tabindex="0" role="button"'), "la fila llega con Tab");
  assert.ok(html.includes('ev.target.matches(".lista > div[data-i]")'), "y Enter o Espacio la abren");
  assert.ok(html.includes('id="jugadas" tabindex="0"'), "la lista de jugadas es enfocable");
  assert.ok(html.includes('["ArrowUp", "ArrowDown", "Home", "End"].includes(tecla)'), "con ↑ ↓ Inicio Fin");
  const hoja = html.slice(html.indexOf('if (!$("hojaAjustes").classList.contains("oculto")) {'));
  assert.ok(hoja.slice(0, 1200).includes('if (tecla === "Tab")'), "Tab da la vuelta adentro de la hoja");
  const v = html.slice(html.indexOf("function volver()"), html.indexOf("function enfocarLaFila()"));
  assert.ok(v.includes("enfocarLaFila();"), "al volver, el foco va a la fila que se abrió");
});

test("el titular de una sección cerrada solo nombra lo que se aparta (v0.156, v0.157)", () => {
  /* f(nombre, malas, total, mejores, fueraDeLibro) con la forma de `tasa` */
  const f = (nombre, malas, total, mejores = 0, fuera = total) =>
    ({ nombre, malas, total, mejores, fueraDeLibro: fuera });
  const r = n => `Con la ${n.toLowerCase()}`;
  const tt = (...a) => T.titularTasas(...a).replace(/\u00a0/g, " ");
  /* pocas jugadas: no se compara nada (lo dice una vez el rótulo) */
  assert.equal(tt([f("Dama", 3, 10, 2)], f("", 5, 100, 30), r), "");
  /* lo bueno primero: 35 % de la mejor en general, la dama 60 de 100 */
  assert.equal(tt([f("Dama", 2, 100, 60), f("Torre", 4, 500, 150)], f("", 30, 600, 210), r),
    "Con la dama: 60 % la mejor, contra tu 35 %");
  /* sin nada bueno que se aparte, las malas: 20 de 60 contra 5 % */
  assert.equal(tt([f("Dama", 20, 60, 21), f("Torre", 10, 540, 189)], f("", 30, 600, 210), r),
    "Con la dama: 33 % de malas, contra tu 5 %");
  /* con pocas malas, las malas no se nombran */
  assert.equal(tt([f("Dama", 10, 30, 10), f("Torre", 0, 570, 200)], f("", 10, 600, 210), r),
    "Nada se aparta de tu promedio");
  /* las dos cosas: la buena y "y 1 más" */
  assert.equal(tt([f("Dama", 20, 60, 6), f("Caballo", 1, 100, 70), f("Torre", 9, 440, 134)], f("", 30, 600, 210), r),
    "Con la caballo: 70 % la mejor, contra tu 35 % (y 1 más)");
  /* Mecanismos: solo malas, y sus filas traen `con` */
  assert.equal(tt([{ nombre: "A", con: f("", 15, 50) }, { nombre: "B", con: f("", 20, 40) }],
    f("", 40, 800), n => n, true), "B: 50 % de malas, contra tu 5 % (y 1 más)");
  assert.equal(T.rotuloPieza("Torre"), "Con la torre");
  assert.equal(T.rotuloPieza("Caballo"), "Con el caballo");
});

test("un porcentaje se escribe de una sola forma (v0.158)", () => {
  const e = (...a) => T.enteroPct(...a).replace(/\u00a0/g, " ");
  assert.equal(e(25, 1, 4), "25 %");
  assert.equal(e(0, 0, 30), "0 %", "el 0 de verdad");
  assert.equal(e(100, 3, 3), "100 %", "el 100 de verdad");
  assert.equal(e(100 / 300, 1, 300), "<1 %", "pasó y redondea a 0");
  assert.equal(e(299 / 3, 299, 300), ">99 %", "no siempre y redondea a 100");
  assert.ok(!/toFixed\(1\)\s*\+\s*"%"/.test(html), "ningún porcentaje con decimal");
});

test("el nombre de la apertura hasta acá, en las dos formas (v0.159)", () => {
  const N = { a: "C50 Italian Game", c: "C50 Italian Game: Giuoco Piano" };
  /* claves de posiciones: a = 3. Bc4 (Italiana), b = sin nombre, c = 3… Bc5 (Giuoco Piano) */
  const ap1 = A.aperturaHastaAca(["x", "a"], N);
  assert.equal(ap1.cambia, true, "3. Bc4 le da nombre");
  const ap2 = A.aperturaHastaAca(["x", "a", "b"], N);
  assert.equal(ap2.cambia, false, "una sin nombre no cambia nada");
  assert.equal(ap2.nombre, ap1.nombre, "y sigue valiendo el de antes");
  const ap3 = A.aperturaHastaAca(["x", "a", "b", "c"], N);
  assert.equal(ap3.cambia, true, "3… Bc5 lo afina");
  assert.equal(A.aperturaHastaAca(["x", "y"], N), null, "sin nombre todavía, nada");
  assert.equal(A.fraseDeApertura(ap2, "cambia"), null, "cuando cambia: en las otras, nada");
  assert.match(A.fraseDeApertura(ap1, "cambia"), /^Es la apertura italiana\.$/, "la primera: sin 'Ahora', y en minúscula");
  assert.match(A.fraseDeApertura(ap2, "siempre"), /^Apertura italiana\.$/);
  assert.equal(A.conArticulo("Gambito de dama"), "el gambito de dama");
  assert.equal(A.conArticulo("Defensa siciliana"), "la defensa siciliana");
  assert.equal(A.conArticulo("Giuoco Piano"), "el Giuoco Piano", "lo propio queda");
  /* lo nuevo, si la familia es la misma: solo la variante */
  assert.match(A.fraseDeApertura(ap3, "cambia"), /^Ahora es el Giuoco Piano\.$/);
  /* "Variante normal" sola no es un nombre */
  const ap4 = A.aperturaHastaAca(["x", "a", "n"], { ...N, n: "C44 King's Knight Opening: Normal Variation" });
  assert.equal(ap4.cambia, false);
});

test("en una omisión, lo que había va primero (v0.161)", () => {
  /* 10… Bb4 de Juan: "Omisión" con "Ataca la dama. Clava la dama." y nada de
     lo que se dejó pasar, porque "Había" era la séptima del orden. */
  const { jugadas, fens } = A.prepararPartida("1. e4 e5");
  const f = A.derivarFilas(jugadas, fens, [
    { cp: null, mate: 8, mejor: "d4d5", segunda: null },
    { cp: -980, mate: null, mejor: "a7a6", segunda: null },
    { cp: 980, mate: null, mejor: "a2a3", segunda: null }
  ], SIN_LIBRO_EXP, 0, "critico", null, 99).filas[0];
  /* en una ranura sola; el orden con las que compiten lo fija el chequeo de abajo */
  const obs = A.observarJugada(f, fens[0]);
  const comoOmision = A.partesDeLaExplicacion({ ...f, cat: "omision" }, "Rd5", true, null, obs, { ranuras: 1 });
  assert.match(comoOmision[0].txt, /^Había mate forzado en 8/, "la primera frase dice qué se dejó pasar");
  assert.ok(html.includes('const primero = habia && (f.cat === "omision" || (ordenMala && !mecanismo)) ? [habia] : [];'));
  /* la imprecisión, con el orden de las malas (7-dic): sin pérdida armada,
     lo que había va primero, antes que cualquier logro */
  const comoImprecision = A.partesDeLaExplicacion({ ...f, cat: "imprecision" }, "Rd5", true, null, obs, { ranuras: 1 });
  assert.match(comoImprecision[0].txt, /^Había mate forzado en 8/, "en la imprecisión también");
  /* la tarjeta de Juan, con dos ranuras: la segunda dice de quién habla */
  const h = { txt: "Había exd4, que se llevaba el caballo de d4.", marca: "exd4" };
  const at = { txt: "Ataca la dama de d2 con un alfil.", marca: "Ataca" };
  const dos = A.enCambio([h, at]);
  assert.equal(dos.map(p => p.txt).join(" "),
    "Había exd4, que se llevaba el caballo de d4. En cambio, ataca la dama de d2 con un alfil.");
  assert.equal(dos[1].marca, "ataca", "la marca baja con la palabra");
  assert.equal(A.enCambio([h, { txt: "Bb4 clava la dama." }])[1].txt, "En cambio, Bb4 clava la dama.",
    "si arranca con una jugada, no baja");
  assert.equal(A.enCambio([h]).length, 1, "sola, queda sola");
});

test("la clavada dice contra qué, y también contra la dama (v0.162)", () => {
  /* contra la dama: la torre clava el caballo de e4, que tiene la dama detrás
     (no contra el rey: la dama está en el medio) */
  const rel = mirar("4k3/8/4q3/8/4n3/8/8/R6K w - - 0 1", "a1e1");
  assert.deepEqual(rel.clavadas, [{ sq: "e4", pieza: "n", contra: "q", por: "e1" }]);
  /* dama contra dama (v0.163): la de atrás SIN defensa, clavada; defendida
     (acá por el rey en e7), es solo una oferta de cambio */
  assert.deepEqual(mirar("7k/8/4q3/8/4n3/8/8/Q6K w - - 0 1", "a1e1").clavadas,
                   [{ sq: "e4", pieza: "n", contra: "q", por: "e1" }], "la dama de e6 no la defiende nadie");
  assert.deepEqual(mirar("8/4k3/4q3/8/4n3/8/8/Q6K w - - 0 1", "a1e1").clavadas, [],
                   "el rey de e7 defiende la dama: es un cambio");
  /* si ya estaba clavada, la jugada no se la atribuye */
  assert.deepEqual(mirar("4k3/8/4q3/8/4n3/8/8/4R2K w - - 0 1", "h1g1").clavadas, []);
});

test("clavar ya es atacar: una sola frase (v0.162)", () => {
  /* el 10… Bb4 de Juan, en chico: el alfil ataca la dama Y la clava contra el
     rey; la tarjeta dice la clavada, no las dos */
  /* con el peón de a4 defendiendo b5, como el de a5 en la de Juan: si el alfil
     quedara suelto, Qxb5 lo come gratis y no es clavada que valga decir */
  const ant = "4k3/3q4/8/8/P7/8/8/4KB2 w - - 0 1";
  const j = new Chess(ant); const m = j.move({ from: "f1", to: "b5" });
  const f = { fen: j.fen(), uci: "f1b5", turno: "w", pieza: "b", san: m.san, n: 1, cat: "bien", perdida: 0 };
  const obs = A.observarJugada(f, ant);
  assert.deepEqual(obs.clavadas, [{ sq: "d7", pieza: "q", contra: "k", por: "b5" }]);
  const txt = A.partesDeLaExplicacion(f, null, true, null, obs, { ranuras: 2 }).map(p => p.txt);
  assert.ok(txt.includes("Clava la dama de d7 contra el rey."), txt.join(" | "));
  assert.ok(!txt.some(t => t.startsWith("Ataca la dama")), "y no repite el ataque");
});

test("no hay clavada si la clavada puede comer al que clava, ni se elogia la que queda comible (v0.163)", () => {
  /* casos del revisor de ajedrez, verificados con chess.js */
  assert.deepEqual(mirar("7k/8/4q3/8/4r3/8/8/Q6K w - - 0 1", "a1e1").clavadas, [], "Rxe1 come a la dama que clava");
  assert.deepEqual(mirar("7k/8/4q3/8/4r3/8/8/R6K w - - 0 1", "a1e1").clavadas, [], "Rxe1 come a la torre que clava");
  assert.deepEqual(mirar("7k/8/5q2/4p3/8/8/8/6BK w - - 0 1", "g1d4").clavadas, [], "exd4 come al alfil que clava");
  /* la que clava queda comible: la clavada existe, pero la tarjeta no la dice */
  const ant = "7k/8/4q3/8/4n3/8/5p2/R6K w - - 0 1";
  const j = new Chess(ant); const m = j.move({ from: "a1", to: "e1" });
  const f = { fen: j.fen(), uci: "a1e1", turno: "w", pieza: "r", san: m.san, n: 1,
              cat: "error", perdida: 4, colgada: true };
  const obs = A.observarJugada(f, ant);
  assert.equal(obs.clavadas.length, 1, "la clavada existe");
  const txt = A.partesDeLaExplicacion(f, null, true, null, obs, { ranuras: 3 }).map(p => p.txt).join(" ");
  assert.ok(!/Clava/.test(txt), txt);
});

test("contra el rey, la clavada que se come gratis no se dice; y lo que cuelga no se elogia (v0.163)", () => {
  /* Qe1 Rxe1 Kxe1: se cambia dama por torre; no es "clava la torre" a secas.
     Desde la tanda de la tarjeta (Juan, 17-nov: "¿no es clavada igual?") va
     marcada `comeAlQue`, y la tarjeta lo dice con su matiz */
  const cl = mirar("4k3/8/8/8/4r3/8/5K2/Q7 w - - 0 1", "a1e1").clavadas;
  assert.ok(cl.length === 1 && cl[0].comeAlQue, JSON.stringify(cl));
  /* la de Juan, en chico, con la dama que come un alfil defendido: sí */
  assert.equal(mirar("4k3/8/8/8/4q3/8/5K2/R7 w - - 0 1", "a1e1").clavadas.length, 1);
  sinElogio("4k3/8/8/8/4q3/8/7K/R7 w - - 0 1", "a1e1", "r");
});
function sinElogio(ant, uci, pieza) {
  const j = new Chess(ant); const m = j.move({ from: uci.slice(0, 2), to: uci.slice(2, 4) });
  const f = { fen: j.fen(), uci, turno: "w", pieza, san: m.san, n: 1, cat: "grave", perdida: 5, colgada: true };
  const txt = A.partesDeLaExplicacion(f, null, true, null, A.observarJugada(f, ant), { ranuras: 3 })
    .map(p => p.txt).join(" ");
  assert.match(txt, /queda comible/, txt);
  assert.ok(!/Ataca|Clava|columna/.test(txt), "nada de lo que logra la pieza que se pierde: " + txt);
}

/* --- los cinco arreglos chicos de la variante, v0.168 --- */

test("jugar la jugada que ya está avanza, sin abrir ni cortar (v0.168)", () => {
  const tocar = html.slice(html.indexOf("function tocarCasilla"), html.indexOf("function probarJugada"));
  assert.ok(tocar.indexOf("return void irA(IDX + 1)") < tocar.indexOf("abrirPrueba(IDX + 1)"),
    "sin variante, la de la partida pasa a la jugada siguiente antes de abrir nada");
  const probar = html.slice(html.indexOf("function probarJugada"), html.indexOf("async function atenderCola"));
  assert.ok(probar.indexOf("return void verDeLaVariante(p.ver + 1)") < probar.indexOf("p.linea = p.linea.slice(0, p.ver)"),
    "adentro de la variante, la siguiente de la línea avanza antes de cortar");
});

test("con una variante abierta, n y p no hacen nada (v0.168)", () => {
  assert.ok(html.includes('if (salto) { if (!(PRUEBA && PRUEBA.linea.length)) saltarAMala(tecla === "n" ? 1 : -1); }'));
});

test("el atrás cierra la variante y cerrarla saca su entrada (v0.168)", () => {
  const pop = html.slice(html.indexOf('window.addEventListener("popstate"'));
  assert.ok(pop.indexOf("PRUEBA = null; return void pintarRevision();") < pop.indexOf("quieto();"),
    "con variante abierta, el popstate la cierra antes de cambiar de pantalla");
  assert.ok(html.includes("if (PRUEBA) soltarPrueba();"), "irA la suelta con su entrada");
  assert.ok(html.includes("function salirDePrueba() { if (PRUEBA) { soltarPrueba(); pintarRevision(); } }"));
});

test("con la lista abajo, el símbolo va en el color de su categoría (v0.168)", () => {
  const f = html.slice(html.indexOf("function laVarianteEnLaTira"));
  assert.ok(f.slice(0, 900).includes('` style="color:var(--c-${c.clave})"`'));
});

test("la jugada que da mate dice Jaque mate y el ahogado lo dice (v0.168)", () => {
  /* verificado con chess.js, no a ojo */
  const pegar = (pgn) => { const c = new Chess(); c.load_pgn(pgn); return c; };
  const mate = pegar("1. f3 e5 2. g4 Qh4#");
  assert.ok(mate.in_checkmate());
  const fm = { remate: "0-1", fen: mate.fen(), pieza: "q", uci: "d8h4", turno: "b", cat: "mejor",
               perdida: 0, mejor: "d8h4", senales: [] };
  const pm = A.partesDeLaExplicacion(fm, null, true, null, null, null);
  assert.deepEqual(pm.map(x => x.txt), ["Jaque mate."]);
  assert.equal(pm[0].sq, "e1", "señala al rey mateado");
  const ahog = "7k/5Q2/6K1/8/8/8/8/8 b - - 0 60";   /* después de Qf7 */
  const t = new Chess(ahog);
  assert.ok(t.in_stalemate());
  const fa = { remate: "tablas", fen: ahog, pieza: "q", uci: "e7f7", turno: "w", cat: "error",
               perdida: 9, mejor: "e7e8", senales: [] };
  const pa = A.partesDeLaExplicacion(fa, "Qe8#", true, null, null, null);
  assert.equal(pa[0].txt, "Ahogás al rey: tablas.", "con la jugada propia, Ahogás, como Coronás");
  assert.equal(pa[0].sq, "h8");
  assert.ok(pa[1].txt.startsWith("La mejor era Qe8#"), "y deja lugar a la mejor");
  /* revisor de ajedrez: una Omisión de mate que ahoga dice qué se omitió */
  const fo = { ...fa, cat: "omision", oportunidad: { tipo: "mate", n: 1 } };
  const po = A.partesDeLaExplicacion(fo, "Qe8#", false, null, null, null);
  assert.deepEqual(po.map(x => x.txt), ["Ahoga al rey: tablas.", "Había mate forzado en 1, con Qe8#."]);
  /* la forzada que ahoga lo dice igual: es el tablero, no una elección */
  const fz = "k7/p7/P7/4B3/8/8/8/1NKN4 b - - 0 1";   /* después de Kxc2 */
  assert.ok(new Chess(fz).in_stalemate());
  const pf = A.partesDeLaExplicacion({ remate: "tablas", fen: fz, forzada: true, pieza: "k",
    uci: "c1c2", turno: "w", cat: "forzada", perdida: 0, senales: [] }, null, true, null, null, null);
  assert.deepEqual(pf.map(x => x.txt), ["Ahogás al rey: tablas."]);
  /* material insuficiente y 50 jugadas */
  const ins = "8/8/8/8/4k3/8/8/K7 w - - 0 70";
  assert.ok(new Chess(ins).insufficient_material());
  assert.equal(A.partesDeLaExplicacion({ remate: "tablas", fen: ins, pieza: "k", uci: "e5e4",
    turno: "b", cat: "mejor", perdida: 0, senales: [] }, null, null, null, null, null)[0].txt,
    "Ya no queda material para dar mate: tablas.");
  const cin = "8/8/8/4k3/8/4R3/8/K7 b - - 100 120";
  const c50 = new Chess(cin);
  assert.ok(c50.in_draw() && !c50.insufficient_material() && !c50.in_stalemate());
  assert.ok(A.partesDeLaExplicacion({ remate: "tablas", fen: cin, pieza: "r", uci: "e2e3",
    turno: "w", cat: "error", perdida: 6, senales: [] }, null, null, null, null, null)[0].txt
    .startsWith("Se cumplen 50 jugadas"));
  for (const x of [...pm, ...pa, ...po, ...pf]) assert.ok(x.txt.includes(x.marca), x.marca);
});

test("el halo del dedo se desliza entre casillas (v0.170)", () => {
  /* Juan: en seco "se siente raro, medio rígido". Por style, no por atributo:
     el cambio de atributo no dispara la transición de forma confiable. */
  assert.ok(html.includes(".haloDedo { transition: cx 120ms cubic-bezier(.2, 0, 0, 1), cy 120ms cubic-bezier(.2, 0, 0, 1); }"));
  /* desde la v1.70 por el <rect> de la casilla (`haloEn`), para cualquier
     tablero y cualquier lado */
  assert.ok(html.includes('halo.style.cx = (+r.getAttribute("x") + TAB_S / 2) + "px";'));
  assert.ok(html.includes('if (volvia) halo.style.transition = "none";'),
    "volviendo al tablero aparece donde entra el dedo, sin deslizarse");
  assert.ok(html.includes("halo = nuevoHalo(svg); haloEn(svg, halo, desde);"),
    "arranca en la casilla de origen: el primer tramo también se desliza");
});

test("en la compu la variante va en la planilla y sale de la tira (v0.171)", () => {
  /* una sola marca de "estás acá": con la variante en la planilla, la tira no
     la repite; y la planilla la pone debajo del renglón de donde sale */
  assert.ok(html.includes("const varEnLista = varAbajo && alPanel && formaJugadas().clase === \"planilla\";"));
  assert.ok(html.includes("(varEnTira ? laVarianteEnLaTira() : varAbajo ? \"\" : cierre)"));
  assert.ok(html.includes("lista.querySelector(`span[data-i=\"${PRUEBA.desde0}\"]`)"));
  assert.ok(/function laVarianteEnLaPlanilla\(\)[\s\S]{0,400}fenDeLaJugada\(p\.desde0\)/.test(html),
    "el número sale del FEN de arranque");
});

test("en una jugada de libro la fila de cuadritos no cambia de forma (v0.173)", () => {
  /* Juan hizo volver la v0.172: la fila es la misma en libro y fuera de él */
  assert.ok(!html.includes("enLibro"));
});

test("la precisión no cuenta las jugadas de libro, en ningún lado (v0.174)", () => {
  const f = (cat, precision) => ({ cat, precision });
  /* dos de libro a 100 y dos propias a 80 y 60: 70, no 85 */
  assert.equal(A.precisionMedia([f("libro", 100), f("libro", 100), f("mejor", 80), f("error", 60)]), 70);
  /* sin salir del libro no hay número: ni 0 ni NaN */
  assert.equal(A.precisionMedia([f("libro", 100)]), null);
  assert.equal(A.precisionMedia([]), null);
  /* la mediana, sobre las mismas: sin las dos de libro (0) es la de 0.4 y 2, no 0 */
  const g = (cat, perdida) => ({ cat, perdida });
  assert.equal(A.medianaFuera([g("libro", 0), g("libro", 0), g("mejor", 0.4), g("error", 2)]), 1.2);
  assert.equal(A.medianaFuera([g("libro", 0)]), null);
  assert.equal((html.match(/mediana\((?:todas|fs|mias)\.map\(f => f\.perdida\)\)/g) || []).length, 0,
    "ninguna mediana de pérdida cuenta el libro");
  /* los cuatro lugares que promedian pasan por ella, y no queda otra cuenta suelta */
  assert.equal((html.match(/\.reduce\(\(a, x\) => a \+ x\.precision, 0\)/g) || []).length, 1,
    "la única suma de precisiones es la de precisionMedia");
  for (const uso of ["const p = precisionMedia(mias);", "precision: precisionMedia(mias),",
                     "const prec = precisionMedia(todas);", "const p = precisionMedia(fs);"])
    assert.ok(html.includes(uso), uso);
  assert.ok(html.includes('cuadro("Precisión", prec == null ? SOLO_LIBRO : Math.round(prec), prec == null ? " sinDato" : "")'),
    "el Mes dice 'solo libro' y no NaN");
});

test("la precision rapida del inicio da lo mismo que derivarFilas", () => {
  /* v0.175: la fila del inicio dejó de rehacer la partida entera para sacar
     el número. Si las dos cuentas se separan, la lista dice una precisión y
     la partida abierta otra. Va con libro (las primeras cuatro posiciones) y
     con un mate en el medio, que es donde `aBlancas` hace algo distinto. */
  const pgn = fs.readFileSync(new URL("./partida-de-prueba.pgn", import.meta.url), "utf8");
  const { jugadas, fens } = A.prepararPartida(pgn);
  const evs = fens.map((f, i) => ({ cp: i === 20 ? null : Math.round(300 * Math.sin(i * 1.7)),
                                    mate: i === 20 ? 3 : null, mejor: "a1a2", segunda: null }));
  const libro = { pos: new Set(fens.slice(1, 5).map(A.claveLibro)), nombres: {} };
  const { filas } = A.derivarFilas(jugadas, fens, evs, libro);
  const rapidas = A.precisionesRapidas(fens, evs, libro);
  assert.equal(rapidas.length, filas.length);
  for (const lado of ["w", "b"]) {
    const de = fs2 => A.precisionMedia(fs2.filter(f => f.turno === lado));
    assert.equal(de(rapidas), de(filas), "lado " + lado);
  }
  assert.equal(rapidas.filter(f => f.cat === "libro").length, 4);
});

test("la partida a medias, armada de a tramos, da lo mismo que de una vez (v1.17)", () => {
  /* Mientras se analiza, la Partida se arma con `derivarTramo` a medida que
     las jugadas tienen sus dos evaluaciones. Si un tramo diera distinto que
     `derivarFilas` entera, la tarjeta diría una cosa a medias y otra al
     terminar. Con las cinco partidas de prueba (reloj, mate, ahogado, desde
     una posición), con libro y nombres, mates, segundas, la mejor jugada a
     veces la jugada (Mejor, sacrificios, recapturas) y cortes de todo largo. */
  let semilla = 7;
  const azar = () => (semilla = (semilla * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (const nom of ["de-prueba", "reloj", "mate", "ahogado", "doble"]) {
    const pgn = fs.readFileSync(new URL(`./partida-${nom}.pgn`, import.meta.url), "utf8");
    const { jugadas, fens, tiempos } = A.prepararPartida(pgn);
    const evs = fens.map((f, i) => {
      const j = jugadas[i];
      const uci = j ? j.from + j.to + (j.promotion || "") : null;
      const mate = i % 11 === 5 ? (i % 2 ? 2 : -3) : null;
      return { cp: mate ? null : Math.round(400 * Math.sin(i * 1.3)), mate,
               mejor: uci && i % 3 === 0 ? uci : "a1a2",
               segunda: i % 4 ? { cp: Math.round(300 * Math.cos(i)), mate: null } : null };
    });
    const libro = { pos: new Set(fens.slice(1, 6).map(A.claveLibro)),
                    nombres: { [A.claveLibro(fens[2])]: "Una", [A.claveLibro(fens[4])]: "Otra" } };
    for (const modo of ["critico", "amigable"]) {
      const entera = A.derivarFilas(jugadas, fens, evs, libro, 0, modo, tiempos, 5);
      for (let vuelta = 0; vuelta < 2; vuelta++) {
        const filas = [];
        let ap = "", a = 0;
        while (a < jugadas.length) {
          const b = Math.min(jugadas.length, a + 1 + Math.floor(azar() * (vuelta === 0 ? 1 : 9)));
          const d = A.derivarTramo(jugadas, fens, evs, libro, a, b, modo, tiempos, 5);
          filas.push(...d.filas);
          if (d.apertura) ap = d.apertura;
          a = b;
        }
        assert.equal(JSON.stringify(filas), JSON.stringify(entera.filas), `${nom}, ${modo}, vuelta ${vuelta}`);
        assert.equal(ap, entera.apertura, `${nom}: la apertura`);
      }
    }
  }
});

/* --- v0.177: dos frases y un veredicto (revisor de ajedrez) --- */

test("con dos mates en 1, el que no elegía el motor también es Mejor (v0.177)", () => {
  const antes = "6k1/5ppp/8/8/8/8/5PPP/R2R2K1 w - - 0 1";
  const j = new Chess(antes);
  const m = j.move("Ra8");
  assert.ok(j.in_checkmate(), "Ra8 tiene que ser mate");
  const evs = [{ cp: null, mate: 1, mejor: "d1d8" }, { cp: null, mate: 0, mejor: null }];
  const f = A.derivarFilas([m], [antes, j.fen()], evs, { pos: new Set(), nombres: {} }).filas[0];
  assert.deepEqual(f.cats, { critico: "mejor", amigable: "mejor" });
  /* y una jugada que no da mate, con el mate en 1 a la vista, no se cuela */
  const j2 = new Chess(antes);
  const m2 = j2.move("Rd7");
  const f2 = A.derivarFilas([m2], [antes, j2.fen()], [evs[0], { cp: -500, mate: null, mejor: "g8f8" }],
                            { pos: new Set(), nombres: {} }).filas[0];
  assert.notEqual(f2.cat, "mejor");
});

test("la clavada de la dama va antes que salvar un peón (v0.177)", () => {
  const antes = "4k3/3q4/8/8/P7/8/8/4KB2 w - - 0 1";
  const obs = mirar(antes, "f1b5");
  assert.equal(obs.clavadas[0].pieza, "q");
  assert.equal(obs.salvadas[0].pieza, "p");
  const j = new Chess(antes); j.move({ from: "f1", to: "b5" });
  const f = { fen: j.fen(), uci: "f1b5", turno: "w", pieza: "b", cat: "mejor", mejor: "f1b5" };
  assert.equal(A.explicarJugada(f, null, true, null, obs),
               "Clava la dama de d7 contra el rey. Tapa el ataque a tu peón de a4.");
});

test("juntar lo analizado no suelta un análisis que ya corría (v0.177.1)", () => {
  const j = html.slice(html.indexOf("async function juntarTodo"), html.indexOf("const NOMBRES_MES"));
  assert.ok(j.includes("if (!ajeno) ocupado(true);"));
  assert.ok(j.includes("if (!ajeno) { ocupado(false); estado(\"\"); }"));
  assert.ok(!/\n  ocupado\((true|false)\);/.test(j), "ningún ocupado() sin la guarda");
  const ocu = html.slice(html.indexOf("function ocupado(si)"), html.indexOf("$(\"detener\").onclick"));
  assert.ok(ocu.includes("meses.disabled = si"), "los meses se apagan mientras se trabaja");
  const fuente = html.slice(html.indexOf("$(\"fuente\").onchange"), html.indexOf("let CARGA = 0;"));
  assert.ok(fuente.includes("if (v !== \"todo\" && OCUPADO) { pintarFuente(); return; }"));
});

test("dar jaque no ciega la tarjeta: Bxf6+ calla la clavada porque ya estaba (20-nov)", () => {
  /* Con el rey en h8, ANTES de Bxf6+ la torre de f6 ya estaba clavada por el
     alfil de d4, así que no defendía a la dama: Nf2 Qxe6 y no hay recaptura.
     El caballo de e4 ya estaba clavado contra la dama. Con el rey en g8 la
     torre sí defendía (Nf2 Qxe6+ Rxe6) y la clavada es nueva. */
  assert.deepEqual(mirar("7k/8/4qr2/8/3Bn3/8/8/4Q1K1 w - - 0 1", "d4f6").clavadas, []);
  assert.deepEqual(mirar("6k1/8/4qr2/8/3Bn3/8/8/4Q1K1 w - - 0 1", "d4f6").clavadas,
                   [{ sq: "e4", pieza: "n", contra: "q", por: "e1" }]);
  /* y un jaque que SÍ crea la clavada la ve igual que sin jaque */
  for (const rey of ["7k", "6k1"])
    assert.deepEqual(mirar(rey + "/5p2/4q3/6N1/4n3/8/8/4Q1K1 w - - 0 1", "g5f7").clavadas,
                     [{ sq: "e4", pieza: "n", contra: "q", por: "e1" }], rey);
});

test("lo que se pierde en el cambio es el mecanismo, aunque haya recaptura (20-nov)", () => {
  /* Qe1 Rxe1 Kxe1: la dama no "queda comible" porque el rey recaptura, pero se
     cambia por una torre. La tarjeta decía "Toma la columna abierta e." */
  const evs = cp => [{ cp: 0, mate: null, mejor: "f2g2", segunda: { cp: -10, mate: null } },
                     { cp, mate: null, mejor: "e4e1", segunda: null }];
  const qe1 = "4k3/8/8/8/4r3/8/5K2/Q7 w - - 0 1";
  const f = unaFila(qe1, "Qe1", evs(400));
  assert.equal(f.colgada, false);
  const obs = mirar(qe1, "a1e1");
  assert.deepEqual(obs.cambio, { pierde: 4, neto: 4, mias: ["q"], suyas: ["r"] });
  assert.equal(A.explicarJugada(f, null, true, null, obs),
    "Pierde material en el cambio: tu dama por una torre. La posición pasa de parejo a perdiendo.");
  /* la calidad: Rd3 Bxd3 cxd3, torre por alfil */
  const rd3 = "4k3/8/8/1b6/8/8/2P5/3RK3 w - - 0 1";
  assert.deepEqual(mirar(rd3, "d1d3").cambio, { pierde: 2, neto: 2, mias: ["r"], suyas: ["b"] });
  assert.ok(A.explicarJugada(unaFila(rd3, "Rd3", evs(200)), null, false, null, mirar(rd3, "d1d3"))
    .startsWith("Pierde material en el cambio: la torre por un alfil."));
  /* un caballo que el peón come y nadie recaptura no cambia: sigue "queda comible" */
  assert.equal(mirar("4k3/8/2p5/8/8/2N5/8/4K3 w - - 0 1", "c3d5").cambio.suyas.length, 0);
  /* un cambio parejo no es un hallazgo, y comer lo que había tampoco */
  assert.equal(mirar("4k3/8/2p5/3p4/8/5N2/8/4K3 w - - 0 1", "f3e5").cambio, null);
  assert.equal(mirar("r3k3/8/8/8/8/8/8/R3K3 w - - 0 1", "a1a8").cambio, null);
});

test("con el rival en jaque, la clavada que se come al que clava tampoco se dice (20-nov)", () => {
  /* En jaque, comerse al que clava no es legal AHORA, y el filtro de la v0.163
     miraba las legales: salía "Clava el alfil de e6" con Ne7+, y el alfil come
     al de b3, que vale lo mismo. Contra la dama, la torre de e5 come la de e1. */
  for (const [fen, uci] of [["6k1/8/4b3/3N4/8/1B6/8/6K1 w - - 0 1", "d5e7"],
                            ["6k1/8/4b3/3N4/8/1B6/8/6K1 w - - 0 1", "d5f6"],
                            ["4q1k1/7p/8/4r3/4N3/8/8/4R1K1 w - - 0 1", "e4f6"],
                            ["4q1k1/8/8/4r3/4B3/8/8/4R1K1 w - - 0 1", "e4d5"]])
    /* contra el rey, desde la tanda de la tarjeta, con su matiz; contra la
       dama no hay clavada */
    assert.ok(mirar(fen, uci).clavadas.every(c => c.comeAlQue && c.contra === "k"), uci);
});

test("la clavada que se come a la que clava se dice con su matiz (Juan, 17-nov)", () => {
  /* la que clava, defendida por el peón de c2: sin defensa se la comen gratis
     y no hay clavada que contar (revisor de ajedrez, v1.21) */
  const antes = "6k1/8/4b3/3N4/8/1B6/2P5/6K1 w - - 0 1";
  const j = new Chess(antes); const m = j.move("Nf4");
  const f = { fen: j.fen(), uci: "d5f4", turno: "w", pieza: "n", san: m.san, n: 1, cat: "bien", perdida: 0 };
  const txt = A.explicarJugada(f, null, true, null, A.observarJugada(f, antes), { ranuras: 3 });
  assert.match(txt, /Clava el alfil de e6 contra el rey, pero puede comerse a la que clava\./, txt);
  const sin = new Chess("6k1/8/4b3/3N4/8/1B6/8/6K1 w - - 0 1"); const m2 = sin.move("Nf4");
  const g = { ...f, fen: sin.fen(), san: m2.san };
  assert.ok(!/Clava/.test(A.explicarJugada(g, null, true, null,
    A.observarJugada(g, "6k1/8/4b3/3N4/8/1B6/8/6K1 w - - 0 1"), { ranuras: 3 })), "la que clava, sin defensa");
});

test("lo que logra la pieza movida no se dice si la respuesta del rival se la come (v1.21)", () => {
  /* 8.Qxf6 Nxf6: "Ataca la torre de h8" era un cambio de damas */
  const antes = "r1b1k1nr/pppp1pQp/2n2q2/8/2B1P3/8/PPP2PPP/RNB1K2R w KQkq - 1 8";
  const j = new Chess(antes); const m = j.move("Qxf6");
  const f = { fen: j.fen(), uci: "g7f6", turno: "w", pieza: "q", san: m.san, n: 8, cat: "mejor",
              perdida: 0, mejorRival: "g8f6" };
  const txt = A.explicarJugada(f, null, true, "Nxf6", A.observarJugada(f, antes), { ranuras: 3 });
  assert.ok(!/Ataca/.test(txt), txt);
  /* y si comerla le cuesta (la que come vale más y está defendida), sí */
  const a2 = "rnbqk1nr/pppp1ppp/8/2b1p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 4 3";
  const j2 = new Chess(a2); const m2 = j2.move("d4");
  const g = { fen: j2.fen(), uci: "d2d4", turno: "w", pieza: "p", san: m2.san, n: 3, cat: "mejor",
              perdida: 0, mejorRival: "c5d4" };
  assert.match(A.explicarJugada(g, null, true, null, A.observarJugada(g, a2)), /Ataca el alfil de c5/);
});

test("coronar y perder la dama en el cambio no es perder material (20-nov)", () => {
  /* d8=Q+ Rxd8 Rxd8+: se dio un peón y se ganó una torre */
  const antes = "2r4k/3P4/8/8/8/8/8/3R2K1 w - - 0 1";
  const j = new Chess(antes); const m = j.move({ from: "d7", to: "d8", promotion: "q" });
  const obs = A.observarJugada({ fen: j.fen(), uci: "d7d8q", turno: "w", pieza: "p", san: m.san }, antes);
  assert.equal(obs.cambio, null);
});

test("la dama recién coronada que se pierde es 'tu peón coronado', sin festejo (Juan, 20-nov)", () => {
  /* c8=Q Rxc8 y no hay recaptura: en c8 hay una dama, no un peón, y la
     coronación se pierde en la jugada siguiente. */
  const antes = "3r3k/2P5/8/8/8/8/8/6K1 w - - 0 1";
  const evs = [{ cp: 0, mate: null, mejor: "g1f2", segunda: { cp: -20, mate: null } },
               { cp: 500, mate: null, mejor: "d8c8", segunda: null }];
  const f = unaFila(antes, "c8=Q+", evs);
  assert.equal(f.colgada, true);
  const t = A.explicarJugada(f, "Kf2", true, "Rxc8", mirar(antes, "c7c8q"));
  assert.ok(t.startsWith("Tu peón coronado queda comible en c8."), t);
  assert.ok(!t.includes("Coronás"), t);
  /* del rival: "el peón coronado" */
  const t2 = A.explicarJugada(f, "Kf2", false, "Rxc8", mirar(antes, "c7c8q"));
  assert.ok(t2.startsWith("El peón coronado queda comible en c8."), t2);
  /* y la coronación que se queda sí se festeja */
  const libre = "7k/2P5/8/8/8/8/8/6K1 w - - 0 1";
  const fl = unaFila(libre, "c8=Q+", [{ cp: 800, mate: null, mejor: "c7c8q", segunda: { cp: 700, mate: null } },
                                       { cp: -800, mate: null, mejor: "h8h7", segunda: null }]);
  assert.ok(A.explicarJugada(fl, null, true, null, mirar(libre, "c7c8q")).includes("Coronás"));
  /* la subcoronación vuelve como lo que se eligió (revisor de ajedrez) */
  const libreN = "7k/2P5/8/8/8/8/P7/6K1 w - - 0 1";
  const fn = unaFila(libreN, "c8=N", [{ cp: 800, mate: null, mejor: "c7c8q", segunda: { cp: 700, mate: null } },
                                      { cp: -300, mate: null, mejor: "h8h7", segunda: null }]);
  const tn = A.explicarJugada(fn, null, true, null, mirar(libreN, "c7c8n"));
  assert.ok(tn.includes("el peón vuelve como caballo"), tn);
  /* la defendida que igual se pierde: Rbxc8 Qxc8 Rxc8 */
  const def = "1r1r3k/2P5/8/8/8/8/2Q5/6K1 w - - 0 1";
  const od = mirar(def, "c7c8q");
  assert.equal(od.coronaPerdida, true);
  const fd = unaFila(def, "c8=Q", [{ cp: 0, mate: null, mejor: "g1f2", segunda: { cp: -20, mate: null } },
                                    { cp: 100, mate: null, mejor: "b8c8", segunda: null }]);
  assert.ok(!A.explicarJugada(fd, "Kf2", true, "Rbxc8", od).includes("Coronás"));
  /* y la que gana en el cambio (d8=Q+ Rxd8 Rxd8+) sigue festejándose */
  assert.equal(mirar("2r4k/3P4/8/8/8/8/8/3R2K1 w - - 0 1", "d7d8q").coronaPerdida, false);
});

test("si en el cambio el rival no entrega nada, la tarjeta no lo dice (v0.178.1)", () => {
  /* Bh6 Nxh6 Qxh8+: la cuenta ve el alfil perdido, pero el caballo cuidaba
     la torre. "Tu alfil queda comible en h6" era engañoso. */
  const antes = "r1b1k1nr/pppp1pQp/2n2q2/8/2B1P3/8/PPP2PPP/RNB1K2R w KQkq - 1 8";
  const f = unaFila(antes, "Bh6", [{ cp: 600, mate: null, mejor: "c4f7", segunda: { cp: 500, mate: null } },
                                    { cp: -505, mate: null, mejor: "g8h6", segunda: null }]);
  const t = A.explicarJugada(f, "Bxf7+", true, "Nxh6", mirar(antes, "c1h6"));
  assert.ok(!t.includes("comible") && !t.includes("en el cambio"), t);
});

test("el toque de antes de que arranque el módulo se guarda y se corre al arrancar (v1.0.10)", () => {
  /* Con mala señal el inicio se ve listo ~10 s antes que el módulo, que es
     quien engancha los botones: Buscar no hacía nada. La regla 6bis del mono
     lo mira andando; esto, que las dos puntas sigan conectadas. */
  const c = html.slice(html.indexOf("/* EL TOQUE DE ANTES DE QUE ARRANQUE EL MÓDULO"), html.indexOf("/* A LOS 6 S SIN MÓDULO"));
  assert.ok(c.includes('document.addEventListener("click"') && c.includes("if (window.MODULO_OK) return;"), "escucha solo antes del módulo");
  assert.ok(c.includes('window.TOQUE_PENDIENTE = busca && !fallo ? "buscar" : null;'), "guarda solo Buscar con nombre");
  assert.ok(c.includes('b.closest("#panelLog")'), "los botones del registro ya andan: no se tocan");
  assert.ok(!/Cargando…/.test(c.replace(/\/\*[\s\S]*?\*\//g, "")), "sin \"Cargando…\", que el mono vigila");
  const roto = html.slice(html.indexOf("var roto = function"), html.indexOf("var roto = function") + 500);
  assert.ok(roto.includes("window.TOQUE_PENDIENTE = null;") && roto.includes("NO_ARRANCO"), "con un error de verdad no promete buscar");
  const m = html.slice(html.indexOf("con usuario guardado se arranca plegado"));
  const i = m.indexOf("const pend = window.TOQUE_PENDIENTE;");
  assert.ok(i > 0 && i < m.indexOf("const atras ="), "el módulo lo corre después del usuario guardado");
  assert.ok(m.slice(0, i).includes("if (u && !escrito)"), "el nombre escrito antes de arrancar le gana al guardado");
  assert.ok(m.slice(i, i + 400).includes('pend === "buscar" && !$("buscar").disabled'), "solo Buscar, y si la búsqueda ya arrancó no se repite");
});

test("a los 6 s sin módulo no hay cartel rojo si los archivos responden bien (v1.0.9)", () => {
  /* Con mala señal el módulo arranca después de los 6 s del temporizador, y
     el cartel salía con los tres archivos respondiendo 200 y no se iba. La
     regla 11 del mono lo mira andando; esto, que el código siga así. */
  const t = html.slice(html.indexOf("A LOS 6 S SIN MÓDULO"), html.indexOf("}, 6000);"));
  assert.ok(t.includes('fetch(f, { method: "HEAD" })'), "pide con HEAD, sin bajar aperturas.json entero");
  assert.ok(t.includes('" · el módulo tarda…"'), "la línea dice que tarda");
  assert.ok(/else LOG\.add\("!", f \+ " responde "/.test(t), "lo que responde bien va al registro, no al cartel");
  assert.ok(!/window\.mostrarError\(f, r\.ok/.test(t), "no hay cartel con r.ok");
  assert.ok(t.includes("if (window.MODULO_OK) return;"), "con el módulo ya andando, un HEAD que falla no saca el cartel");
});

/* POSICIONES (v1.1). Las funciones puras de src/posicion.js, sacadas del
   pedazo con un POS de mentira. Las pidió el revisor de ajedrez: los FEN
   imposibles de contenido (que cuelgan a Stockfish), la triple repetición
   (que necesita la historia) y Deshacer con Juan del color que no mueve. */
/* quién es el rival (v1.58): `rival.js` hasta la conexión con Maia, que
   necesita el navegador */
const RIVAL = (() => { const s = fs.readFileSync(new URL("../src/rival.js", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  return s.slice(0, s.indexOf("/* MAIA EN EL CELU.")) + "\n"; })();
const posicion = (() => {
  /* limpiarFen se mudó al bloque de análisis en la v1.5 */
  const src = fs.readFileSync(new URL("../src/posicion.js", import.meta.url), "utf8") +
    fs.readFileSync(new URL("../src/analisis-evaluacion.js", import.meta.url), "utf8") +
    fs.readFileSync(new URL("../src/motor.js", import.meta.url), "utf8") +
    fs.readFileSync(new URL("../src/analisis-posicion.js", import.meta.url), "utf8") +
    fs.readFileSync(new URL("../src/tablas.js", import.meta.url), "utf8");
  const tomar = n => { const i = src.indexOf(`function ${n}(`); return src.slice(i, src.indexOf("\n}\n", i) + 2); };
  return new Function("Chess", RIVAL + "const esperaMaiaTxt = () => null; let POS = null, NIVEL_POS = 4, VARIEDAD_POS = 'poca';\nconst FEN_INICIAL = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';\nconst fenPos = () => POS.fens[POS.fens.length - 1];\nconst BANDA_ARRANQUE = new Map();\n" +
    src.match(/^const paramDelLink = .*$/m)[0] + "\n" + src.match(/^const banda = .*$/m)[0] + "\n" + src.match(/^const MARGEN_APERTURA = .*$/m)[0] + "\n" + src.match(/^const MARGEN_LIBRO = .*$/m)[0] + "\n" + src.match(/^const MARGEN_VARIEDAD = .*$/m)[0] + "\n" + src.match(/^const mpvDelTurno = .*$/m)[0] + "\n" + src.match(/^const GENTE_MINIMO = .*$/m)[0] + "\n" + src.match(/^const LETRAS_GENTE = .*$/m)[0] + "\n" + src.match(/^const limpiarNota = .*$/m)[0] + "\n" + src.slice(src.indexOf("const CATEGORIAS = {"), src.indexOf("\n};\n", src.indexOf("const CATEGORIAS = {")) + 4) + "\n" +
    ["fenDelLink", "nivelDelLink", "variedadDelLink", "criticoDelLink", "textoVariedad", "objetivoDelLink", "veredictoObjetivo", "bandaArranqueMia", "colorAjeno", "objetivoAjeno", "problemaDelFen", "limpiarFen", "juegoPos", "hayJugadaMia", "estadoPos",
     "casillasDe", "colocacionDe", "problemaArmado", "finPos", "comentarioDePos", "motorDeLaFila", "textoEval", "sanDeUci", "pgnDePos", "textoProfe", "textoPistasProfe", "pistaDe", "textoPista", "anotarCambio", "guardarAlFin", "rivalJugado", "variedadJugada", "textoProfePartida", "segProfe", "relojProfe", "textoProfundidad",
     "aperturaDelLink", "lineaDelLink", "normApertura", "coincideApertura", "mapaApertura", "nodoDelArranque", "planApertura", "elegirDeLibro", "elegirConVariedad", "notaVariedad", "sanConNumero", "textoApertura",
     "genteDelLink", "planGente", "elegirDeGente", "cuantaGente", "textoGente", "claveGente", "gentePara", "enteroPct", "puedeDarMate"].map(tomar).join("\n") +
    "\n" + src.match(/^const textoCadencia = .*$/m)[0] + "\nconst fenArmado = (cas, turno) => limpiarFen(colocacionDe(cas) + \" \" + turno + \" KQkq - 0 1\");" +
    "\nreturn { finPos, maiaDelLink, rivalValido, rivalQueCuenta, nombreRival, guardarAlFin, textoProfePartida, relojProfe, textoProfundidad, motorDeLaFila, pistaDe, textoPista, textoPistasProfe, pgnDePos, nivelDelLink, variedadDelLink, criticoDelLink, variedad: v => { VARIEDAD_POS = v; }, colorAjeno, objetivoAjeno, objetivoDelLink, veredictoObjetivo, bandaArranqueMia, medido: (f, b) => BANDA_ARRANQUE.set(f, b), olvidar: f => BANDA_ARRANQUE.delete(f), anotarCambio, nivel: n => { NIVEL_POS = n; }, posActual: () => POS, textoProfe, fenDelLink, problemaDelFen, limpiarFen, juegoPos, hayJugadaMia, estadoPos, casillasDe, colocacionDe, problemaArmado, fenArmado, poner: p => { POS = p; }, aperturaDelLink, lineaDelLink, coincideApertura, mapaApertura, planApertura, elegirDeLibro, elegirConVariedad, notaVariedad, mpvDelTurno, textoApertura, genteDelLink, planGente, elegirDeGente, cuantaGente, textoGente, enteroPct };")(Chess);
})();

/* LA PISTA (etapa 4, 8-dic; criterio y casos del revisor de ajedrez,
   verificados con chess.js y el motor a profundidad 18): la pieza de la
   mejor, el mate solo si es de Juan y en tres o menos, la única legal sin
   motor, la coronación que no es dama en palabras; lo que se le cuenta al
   profe y el comentario del PGN solo en la jugada que quedó. */
test("la Pista: qué marca y qué dice (etapa 4)", () => {
  const P = posicion;
  /* mate en una: la torre */
  let p = P.pistaDe("6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", { mejor: "a1a8", mate: 1, cp: null });
  assert.deepEqual(p, { desde: "a1", uci: "a1a8", mate: 1, unica: false });
  assert.equal(P.textoPista(p, 1), "Pista: esa pieza · mate en uno");
  assert.equal(P.textoPista(p, 2), "Pista: esa jugada · mate en uno");
  /* varias buenas de piezas distintas (Nxd5 y Bxd5 se llevan la dama): la de la mejor, sin texto de más */
  p = P.pistaDe("rnb1kbnr/pppp1ppp/8/3q4/2B5/2N5/PPPP1PPP/R1BQK1NR w KQkq - 0 1", { mejor: "c3d5", mate: null, cp: 703 });
  assert.equal(p.desde, "c3"); assert.equal(P.textoPista(p, 1), "Pista: esa pieza");
  /* el mate del rival, o largo, no se dice */
  assert.equal(P.pistaDe("8/8/8/3k4/8/8/2Q5/4K3 b - - 0 1", { mejor: "d5d6", mate: -10 }).mate, null);
  assert.equal(P.pistaDe("6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", { mejor: "a1a8", mate: 4 }).mate, null);
  /* una sola legal: sin motor, la pieza y la jugada juntas */
  p = P.pistaDe("k7/8/1K6/8/8/8/8/R7 b - - 0 1", null);
  assert.deepEqual(p, { desde: "a8", uci: "a8b8", mate: null, unica: true });
  assert.equal(P.textoPista(p, 2), "Es la única jugada legal");
  /* objetivo tablas, la única que salva (PROFE.md): el rey a e7 */
  assert.equal(P.pistaDe("4k3/8/8/4K3/4P3/8/8/8 b - - 0 1", { mejor: "e8e7", cp: -18 }).desde, "e8");
  /* sin respuesta del motor y más de una legal: nada */
  assert.equal(P.pistaDe("4k3/8/8/4K3/4P3/8/8/8 b - - 0 1", null), null);
  /* LO QUE JUAN PUEDE JUGAR (v1.68): desde que Juan elige la pieza, la
     pista busca entre todas, y si la mejor corona a otra cosa lo dice. En el
     estudio de Saavedra la mejor del motor es c8=R (c8=Q Rc4+ Qxc4 es
     ahogado) */
  const sa = "8/2P5/8/8/3r4/8/2K5/k7 w - - 0 1";
  const ps = P.pistaDe(sa, { cp: 500, mate: null, mejor: "c7c8r" });
  assert.equal(P.textoPista(ps, 2), "Pista: esa jugada, coronando torre");
  assert.equal(P.textoPista(ps, 1), "Pista: esa pieza", "en el primer escalón, solo la pieza");
  assert.equal(P.textoPista(P.pistaDe(sa, { cp: 500, mate: null, mejor: "c7c8q" }), 2), "Pista: esa jugada", "a dama no lo dice");
  /* para el profe */
  assert.equal(P.textoPistasProfe([]), "");
  assert.equal(P.textoPistasProfe([{ ply: 0, num: 12, paso: 1 }]), "Pedí la pista una vez (jugada 12).\n");
  assert.equal(P.textoPistasProfe([{ ply: 0, num: 12, paso: 2 }]), "Pedí la pista una vez (jugada 12, la jugada entera).\n");
  assert.equal(P.textoPistasProfe([{ ply: 0, num: 12, paso: 1 }, { ply: 6, num: 15, paso: 2 }]), "Pedí la pista 2 veces (jugadas 12 y 15; en la 15, la jugada entera).\n");
  assert.equal(P.textoPistasProfe([{ ply: 0, num: 3, paso: 2 }, { ply: 2, num: 4, paso: 2 }, { ply: 4, num: 5, paso: 1 }]), "Pedí la pista 3 veces (jugadas 3, 4 y 5; en la 3 y la 4, la jugada entera).\n");
  /* el PGN: "con pista" en la jugada hecha después de pedirla, por la
     posición y no por el número: 1.e4 e5, pista, 2.Nf3; deshacer hasta el
     arranque y 1.d4 d5 2.c4 no lleva nada (revisor de ajedrez, v1.38) */
  const I = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const pistas = [{ clave: I + " moves e2e4 e7e5", num: 2, paso: 1 }];
  P.poner({ inicial: I, fens: ["x"], sans: ["e4", "e5", "Nf3"], ucis: ["e2e4", "e7e5", "g1f3"], yo: "w", cambios: [], pistas });
  assert.match(P.pgnDePos(), /1\. e4 e5 2\. Nf3 \{con pista\} \*$/);
  P.poner({ inicial: I, fens: ["x"], sans: ["d4", "d5", "c4"], ucis: ["d2d4", "d7d5", "c2c4"], yo: "w", cambios: [], pistas });
  assert.doesNotMatch(P.pgnDePos(), /con pista/, "la pista de otra línea, en el mismo número, no cae acá");
  /* una pista en la jugada 1 de la posición de mate */
  P.poner({ inicial: "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", fens: ["x"], sans: ["Ra8#"], ucis: ["a1a8"], yo: "w", cambios: [],
            pistas: [{ clave: "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1 moves ", num: 1, paso: 1 }] });
  assert.match(P.pgnDePos(), /1\. Ra8# \{con pista\} 1-0$/);
});
/* LAS NOTAS PARA EL PROFE (12-dic): la nota de cada jugada en el PGN, y con
   el análisis, lo que dijo el motor en las que tienen nota y en los errores
   de Juan (momentos críticos). Con negras, desde una posición que no es la
   inicial, con la nota en la última jugada de Juan, una nota con llaves y
   corchetes, una jugada que era la mejor y el mate al final. */
test("las notas y lo que dijo el motor van en el PGN para el profe", () => {
  const P = posicion;
  const I = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";
  const sans = ["f6", "d4", "g5", "Qh5#"], c = new Chess(I), fens = [I], ucis = [];
  for (const m of sans) { const x = c.move(m); ucis.push(x.from + x.to); fens.push(c.fen()); }
  const notas = ["quiero {el} centro [%clk 1:00]", "", "ataco con   el peón", ""];
  P.poner({ inicial: I, fens, sans, ucis, yo: "b", cambios: [], pistas: [], notas });
  /* sin análisis (Analizar): solo las notas, limpias */
  assert.equal(P.pgnDePos().split("\n\n").pop(),
    "1. ... f6 {Pensé: quiero (el) centro (%clk 1:00)} 2. d4 g5 {Pensé: ataco con el peón} 3. Qh5# 1-0");
  const evs = [{ cp: -40, mate: null, mejor: "d7d5" }, { cp: 90, mate: null, mejor: "d2d4" }, { cp: -110, mate: null, mejor: "d7d5" },
               { cp: null, mate: 1, mejor: "d1h5" }, { cp: null, mate: 0, mejor: null }];
  const filas = [{ cat: "imprecision", uci: "f7f6", mejor: "d7d5", evalTexto: "+0.90" }, { cat: "mejor", uci: "d2d4", mejor: "d2d4", evalTexto: "+1.10" },
                 { cat: "grave", uci: "g7g5", mejor: "d7d5", evalTexto: "M1" }, { cat: "mejor", uci: "d1h5", mejor: "d1h5", evalTexto: "mate" }];
  const pgn = P.pgnDePos("Yo", { filas, evs, fens });
  assert.equal(pgn.split("\n\n").pop(),
    "1. ... f6 {Pensé: quiero (el) centro (%clk 1:00). Motor: imprecisión; la mejor era d5 (+0.40), quedó en +0.90.} 2. d4 " +
    "g5 {Pensé: ataco con el peón. Momento crítico: error grave; la mejor era d5 (+1.10), quedó en M1.} 3. Qh5# 1-0");
  /* el error sin nota también sale, como momento crítico; la jugada del motor, nunca */
  P.poner({ inicial: I, fens, sans, ucis, yo: "b", cambios: [], pistas: [], notas: [] });
  const sin = P.pgnDePos("Yo", { filas, evs, fens }).split("\n\n").pop();
  assert.equal(sin, "1. ... f6 2. d4 g5 {Momento crítico: error grave; la mejor era d5 (+1.10), quedó en M1.} 3. Qh5# 1-0");
  /* la mejor, dicha como tal; y con el color cambiado a mitad no se sabe de quién es cada jugada: solo las notas */
  const filas2 = filas.map((f, i) => i === 0 ? { ...f, cat: "mejor", mejor: "f7f6" } : f);
  P.poner({ inicial: I, fens, sans, ucis, yo: "b", cambios: [], pistas: [], notas: ["algo"] });
  assert.match(P.pgnDePos("Yo", { filas: filas2, evs, fens }), /1\. \.\.\. f6 \{Pensé: algo\. Motor: era la mejor \(\+0\.40\)\.\}/);
  P.poner({ inicial: I, fens, sans, ucis, yo: "b", cambios: ["en la jugada 2 pasé a blancas"], pistas: [], notas: [] });
  assert.doesNotMatch(P.pgnDePos("Yo", { filas, evs, fens }), /Momento crítico/);
  /* el texto para el profe dice cuando va sin el motor */
  P.poner({ inicial: I, fens, sans, ucis, yo: "b", cambios: [], pistas: [], notas: [] });
  assert.match(P.textoProfe("u", null, "la app estaba analizando el mes"), /\n\(Sin lo del motor: la app estaba analizando el mes\.\)\n/);
  assert.doesNotMatch(P.textoProfe("u", { filas, evs, fens }), /Sin lo del motor/);
});
/* COPIAR PARA EL PROFE DESDE LA PARTIDA (13-dic, pregunta del profe): una
   partida de chess.com ya analizada, con Juan de negras. Los momentos
   críticos son solo los suyos (el error de las blancas no), con lo que
   tardó si el reloj lo dice; la cabecera del PGN sin lo de más; sin saber
   el color, los de los dos lados y se avisa. */
test("Copiar para el profe desde la Partida: los momentos críticos de una partida importada", () => {
  const P = posicion;
  const c = new Chess(), fens = [c.fen()];
  for (const m of ["e4", "e5", "Qh5", "Nc6", "Bc4", "Nf6", "Qxf7#"]) { c.move(m); fens.push(c.fen()); }
  const jugadas = c.history({ verbose: true });
  const evs = [{ cp: 30 }, { cp: 30 }, { cp: 30 }, { cp: -20 }, { cp: 30 }, { cp: 30 }, { mate: 1 }, { mate: 0 }];
  const filas = [{ cat: "libro", uci: "e2e4", evalTexto: "+0.30" }, { cat: "libro", uci: "e7e5", evalTexto: "+0.30" },
    { cat: "error", uci: "d1h5", mejor: "g1f3", evalTexto: "-0.20" }, { cat: "mejor", uci: "b8c6", mejor: "b8c6", evalTexto: "+0.30" },
    { cat: "mejor", uci: "f1c4", mejor: "f1c4", evalTexto: "+0.30" }, { cat: "grave", uci: "g8f6", mejor: "g7g6", evalTexto: "M1" },
    { cat: "mejor", uci: "h5f7", mejor: "h5f7", evalTexto: "mate", remate: "mate" }];
  const cab = { Event: "Live Chess", Site: "Chess.com", Date: "2026.12.10", White: "Rival", Black: "Juan", Result: "1-0",
    WhiteElo: "640", BlackElo: "610", TimeControl: "600", Termination: "Rival won by checkmate", Timezone: "UTC", CurrentPosition: "x" };
  const r = { cab, jugadas, fens, filas, evs, tiempos: [null, null, 4, 7.5, 2, 3.25, 1], cadencia: { nombre: "10 min" },
    meta: { url: "https://www.chess.com/game/live/1" } };
  const t = P.textoProfePartida(r, "b", "https://app/", { resultado: "Perdí por mate", apertura: "Apertura de peón de rey" });
  const [l1, l2, l3, l4, l5, l6] = t.split("\n");
  assert.equal(l1, "Partida: https://www.chess.com/game/live/1");
  assert.equal(l2, "Jugué con negras contra Rival (640), 10 min.");
  assert.equal(l3, "Apertura: Apertura de peón de rey.");
  assert.equal(l4, "Resultado: Perdí por mate.");
  assert.equal(l5, "Donde más pensé: 2…Nc6 (7,5 s) y 3…Nf6 (3,25 s).");
  assert.equal(l6, "Momentos críticos: 1 (3…Nf6).");
  assert.equal(t.split("\n")[6], "Antes de 3…Nf6: https://app/#fen=" + fens[5].replace(/ /g, "_") + "&color=b");
  assert.equal(t.split("\n")[7], "Cómo quedó: https://app/#fen=" + fens[7].replace(/ /g, "_") + "&color=b");
  assert.ok(t.includes('[Termination "Rival won by checkmate"]') && !t.includes("Timezone") && !t.includes("CurrentPosition"), "la cabecera, sin lo de más");
  assert.ok(t.trimEnd().endsWith("3. Bc4 Nf6 {Momento crítico: error grave; la mejor era g6 (-0.30), quedó en M1. Tardé 3,25 s.} 4. Qxf7# 1-0"), t.split("\n").pop() || t.trimEnd().split("\n").pop());
  assert.ok(!/Qh5 \{/.test(t), "el error del rival no es momento crítico de Juan");
  /* sin saber el color, los de los dos lados */
  const t2 = P.textoProfePartida({ ...r, meta: null, tiempos: null }, null, "u/", {});
  assert.match(t2, /^Blancas: Rival \(640\)\. Negras: Juan \(610\), 10 min\. No sé con qué color jugué: los momentos críticos son de los dos\.\n/);
  assert.match(t2, /Momentos críticos: 2 \(2\.Qh5 y 3…Nf6\)\.\nAntes de 2\.Qh5: u\/#fen=\S+_w_\S+&color=w\nAntes de 3…Nf6: u\/#fen=\S+_b_\S+&color=b\n/);
  assert.match(t2, /2\. Qh5 \{Momento crítico: error; la mejor era Nf3 \(\+0\.30\), quedó en -0\.20\.\}/);
  /* ninguno */
  const limpias = filas.map(f => ({ ...f, cat: "mejor" }));
  assert.match(P.textoProfePartida({ ...r, filas: limpias }, "b", "u/"), /Momentos críticos: ninguno \(ni un error, omisión o error grave mío\)\./);
  /* revisor de ajedrez, v1.47. Sin color y con reloj, nadie habla en
     primera persona: "Pensó", nunca "Tardé" (causa A: la prueba sin color
     iba sin tiempos) */
  const t3 = P.textoProfePartida({ ...r, meta: null }, null, "u/", {});
  assert.ok(!t3.includes("Tardé") && /Qh5 \{[^}]*Pensó 4 s\.\}/.test(t3) && /Nf6 \{[^}]*Pensó 3,25 s\.\}/.test(t3), t3);
  /* CUÁNTO LE QUEDABA Y A QUÉ PROFUNDIDAD (v1.48, dudas del profe): el
     reloj de después de la jugada, "4:10" desde el minuto y en segundos
     antes; la profundidad la del análisis (`profBase`), no la del menú; el
     barrido dice la de las dudosas. Y donde más pensó, con horas y sin color */
  const quedan = [600, 600, 590, 585.5, 588, 8.7, 587];
  const tq = P.textoProfePartida({ ...r, quedan, tiempos: r.tiempos.map((x, i) => i === 3 ? 185 : x), profBase: 16 }, "b", "u/", { resultado: "Perdí por mate" });
  assert.match(tq, /\nResultado: Perdí por mate\.\nAnálisis: Stockfish a profundidad 16\.\nDonde más pensé: 2…Nc6 \(3:05\) y 3…Nf6 \(3,25 s\)\.\nMomentos críticos/);
  assert.match(tq, /Nf6 \{[^}]*Tardé 3,25 s, me quedaban 8,7 s\.\}/);
  assert.match(P.textoProfePartida({ ...r, quedan: quedan.map((x, i) => i === 5 ? 0.4 : x) }, "b", "u/"), /Tardé 3,25 s, me quedaba menos de 1 s\./);
  assert.match(P.textoProfePartida({ ...r, quedan: quedan.map((x, i) => i === 5 ? 250 : x) }, "b", "u/"), /Tardé 3,25 s, me quedaban 4:10\./);
  assert.match(P.textoProfePartida({ ...r, quedan }, null, "u/"), /Pensó 4 s, le quedaban 9:50\./);
  assert.doesNotMatch(P.textoProfePartida({ ...r, quedan }, null, "u/"), /Donde más pensé/);
  assert.equal(P.relojProfe(3725), "1:02:05");
  assert.equal(P.relojProfe(60), "1:00");
  /* con el barrido, la de las cifras (13), no la de la revisión: el texto no la usa */
  assert.equal(P.textoProfundidad({ profBase: 13, filas: [{}, { rev: { prof: 18 } }] }), "Análisis: Stockfish a profundidad 13.\n");
  assert.equal(P.relojProfe(59.7), "1:00");
  assert.equal(P.textoProfundidad(null), "");
  /* el reloj redondeado: 0 es "menos de 1" */
  assert.match(P.textoProfePartida({ ...r, tiempos: r.tiempos.map((x, i) => i === 5 ? 0 : x) }, "b", "u/"), /Tardé menos de 1 s\./);
  /* lo que salió bien, solo de Juan y con color */
  const filasB = filas.map((f, i) => i === 3 ? { ...f, cat: "genial" } : i === 4 ? { ...f, cat: "brillante" } : f);
  assert.match(P.textoProfePartida({ ...r, filas: filasB }, "b", "u/"), /\nLo que salió bien: 2…Nc6 \(genial\)\.\n/);
  assert.doesNotMatch(P.textoProfePartida({ ...r, filas: filasB }, null, "u/"), /Lo que salió bien/);
  /* de Posiciones con el color cambiado a mitad: sin colores, como pgnDePos */
  const tm = P.textoProfePartida({ ...r, cab: { ...cab, White: "Vos y el motor", Black: "Vos y el motor" } }, "b", "u/");
  assert.match(tm, /^Partida: \S+\nJugué contra el motor y cambié de color a mitad: los momentos críticos son de los dos colores\.\n/);
  assert.ok(!tm.includes("Tardé"), "cambiado a mitad no habla en primera persona del tiempo");
  /* un PGN de la app pegado suelto: "Yo" da el color aunque no llegue el lado */
  const ty = P.textoProfePartida({ ...r, meta: null, cab: { ...cab, White: "Motor, nivel 4", Black: "Yo" } }, null, "u/");
  assert.match(ty, /^Jugué con negras contra Motor, nivel 4 \(640\), 10 min\.\n/);
  /* EL PGN DEL TEXTO SE VUELVE A LEER IGUAL (causa B: la cabecera FEN se
     copiaba cruda): desde un FEN con enroques que el tablero no sostiene,
     ya limpio en fens[0], la cabecera lleva el limpio y chess.js rejuega
     las mismas jugadas desde ahí */
  const F0 = "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1", cf = new Chess(F0), ff = [F0];
  for (const m of ["e4", "Kd7", "e5"]) { cf.move(m); ff.push(cf.fen()); }
  const jf = cf.history({ verbose: true });
  const rf = { cab: { White: "Juan", Black: "X", Result: "*", SetUp: "1", FEN: "4k3/8/8/8/8/8/4P3/4K3 w KQkq - 0 1" }, jugadas: jf, fens: ff,
    filas: [{ cat: "mejor" }, { cat: "error", uci: "e8d7", mejor: "e8e7", evalTexto: "+9.00" }, { cat: "mejor" }],
    evs: [{ cp: 900 }, { cp: -100 }, { cp: 900 }, { cp: 900 }] };
  const pf = P.textoProfePartida(rf, "b", "u/").split("\n\n").slice(1).join("\n\n");
  assert.ok(pf.includes(`[FEN "${F0}"]`) && !pf.includes("KQkq"), pf);
  const vuelta = new Chess(); assert.ok(vuelta.load_pgn(pf), "el PGN del texto se lee");
  assert.deepEqual(vuelta.history(), ["e4", "Kd7", "e5"]);
  while (vuelta.undo()); assert.equal(vuelta.fen(), F0);
});
/* MIS POSICIONES (etapa 4, 7-dic): cada link abierto se guarda, arriba el
   último, sin duplicarse por nivel; lo logrado queda logrado; las fechas
   y los dos renglones de la fila. */
const mis = (() => {
  const src = fs.readFileSync(new URL("../src/posicion.js", import.meta.url), "utf8");
  const tomar = n => { const i = src.indexOf(`function ${n}(`); return src.slice(i, src.indexOf("\n}\n", i) + 2); };
  return new Function(RIVAL + "const TOPE_MIS = 60;\nconst MESES_CORTOS = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];\n" +
    src.match(/^const claveMis = .*$/m)[0] + "\n" + src.match(/^const cumplioObjetivo = .*$/m)[0] + "\n" +
    ["anotarAbierta", "anotarTerminada", "anotacionMis", "fechaMis", "renglonesMis", "renglonesDeFila", "guardarEnFila", "sacarDeMis", "devolverAMis"].map(tomar).join("\n") +
    "\nreturn { claveMis, anotarAbierta, anotarTerminada, anotacionMis, fechaMis, renglonesMis, renglonesDeFila, guardarEnFila, sacarDeMis, devolverAMis };")();
})();
test("Mis posiciones: guardar, terminar y lo logrado (etapa 4)", () => {
  const F = "8/8/8/4k3/8/8/3K4/7R w - - 0 1", G = "8/8/8/8/8/5k2/8/4K2R w - - 0 1";
  const ap = { link: "&apertura=Sicilian_Defense" };
  /* la clave no lleva nivel ni variedad, y sí objetivo, color y apertura */
  assert.equal(mis.claveMis(F, "ganar", "w", null), "8/8/8/4k3/8/8/3K4/7R w - -|ganar|w|");
  /* sin los contadores: el mismo ejercicio de chess.com y tipeado (v1.36.1) */
  assert.equal(mis.claveMis(F, null, "w", null), mis.claveMis(F.replace("0 1", "3 40"), null, "w", null));
  assert.notEqual(mis.claveMis(F, "ganar", "w", null), mis.claveMis(F, "ganar", "b", null));
  assert.notEqual(mis.claveMis(F, null, "w", ap), mis.claveMis(F, null, "w", null));
  const d1 = new Date(2026, 11, 5, 20).getTime(), d2 = new Date(2026, 11, 7, 10).getTime();
  const a = { clave: mis.claveMis(F, "ganar", "w", null), link: "#fen=a&nivel=3&objetivo=ganar", fen: F, yo: "w", obj: "ganar", ap: null };
  const b = { clave: mis.claveMis(G, null, "w", null), link: "#fen=b", fen: G, yo: "w", obj: null, ap: null };
  let l = mis.anotarAbierta([], a, d1);
  l = mis.anotarAbierta(l, b, d1 + 1);
  assert.deepEqual(l.map(e => e.link), ["#fen=b", "#fen=a&nivel=3&objetivo=ganar"], "la última, arriba");
  /* terminarla sin lograr, logrando, y perder después: queda lograda */
  l = mis.anotarTerminada(l, a.clave, "Tablas", false, d1 + 2);
  assert.equal(l[1].intentos, 1); assert.equal(l[1].lograda, null);
  l = mis.anotarTerminada(l, a.clave, "Ganaste", true, d1 + 3);
  l = mis.anotarTerminada(l, a.clave, "Perdiste", false, d1 + 4);
  assert.equal(l[1].intentos, 3); assert.equal(l[1].lograda, d1 + 3, "lo logrado queda");
  /* reabrir con otro nivel: la misma, arriba, con el link nuevo y lo que sabía */
  l = mis.anotarAbierta(l, Object.assign({}, a, { link: "#fen=a&nivel=6&objetivo=ganar" }), d2);
  assert.equal(l.length, 2);
  assert.equal(l[0].link, "#fen=a&nivel=6&objetivo=ganar");
  assert.equal(l[0].intentos, 3); assert.equal(l[0].lograda, d1 + 3); assert.equal(l[0].primera, d1); assert.equal(l[0].ultima, d2);
  /* hasta 60: se va la más vieja */
  let m = [];
  for (let i = 0; i < 61; i++) m = mis.anotarAbierta(m, Object.assign({}, b, { clave: "k" + i }), i);
  assert.equal(m.length, 60); assert.equal(m[0].clave, "k60"); assert.ok(!m.some(e => e.clave === "k0"));
  /* las fechas */
  assert.equal(mis.fechaMis(d2 - 3600e3, d2), "hoy");
  assert.equal(mis.fechaMis(new Date(2026, 11, 6, 23, 59).getTime(), d2), "ayer");
  assert.equal(mis.fechaMis(d1, d2), "5 dic");
  assert.equal(mis.fechaMis(new Date(2025, 11, 30).getTime(), new Date(2026, 0, 2).getTime(), ), "30 dic 2025");
  /* los renglones: lo logrado, lo pendiente, sin objetivo, sin terminar */
  assert.deepEqual(mis.renglonesMis(l[0], d2), { tit: "Ganar con blancas", est: "Lograda · 5 dic", ok: true });
  assert.deepEqual(mis.renglonesMis(Object.assign({}, l[0], { lograda: null }), d2), { tit: "Ganar con blancas", est: "Sin lograr · hoy", ok: false });
  assert.deepEqual(mis.renglonesMis(Object.assign({}, b, { yo: "b", obj: "tablas", intentos: 0, ultima: d1 }), d2),
                   { tit: "Sacar tablas con negras", est: "Sin empezar · 5 dic", ok: false });
  assert.equal(mis.renglonesMis(Object.assign({}, b, { intentos: 2, res: "Perdiste", ultima: d2, ap: "Defensa siciliana" }), d2).est, "Perdiste · hoy");
  assert.equal(mis.renglonesMis(Object.assign({}, b, { ap: "Defensa siciliana", intentos: 0, ultima: d2 }), d2).tit, "Con blancas · Defensa siciliana");
  /* sin objetivo no hay "Lograda" aunque se haya ganado */
  assert.equal(mis.renglonesMis(Object.assign({}, b, { intentos: 1, res: "Ganaste", lograda: null, ultima: d2 }), d2).ok, false);
});
/* QUÉ SE ANOTA DE UN FINAL (revisor de ajedrez, v1.36.1): la prueba de
   antes buscaba texto en el código y daba verde con la guarda del color mal
   puesta ("Con blancas · Ganaste" de un mate con negras). El producto de
   estados, contra literales: con y sin objetivo, color igual o ajeno (otro
   color, o cambiado a mitad, como lo da `colorAjeno`), ya anotado, sin
   jugada de Juan, sin guardar, sin final. */
test("Mis posiciones: qué se anota de un final (v1.36.1)", () => {
  const gano = { gano: true, titulo: "Ganaste" }, tablas = { gano: false, titulo: "Tablas" }, perdio = { gano: false, titulo: "Perdiste" };
  const base = { clave: "k", anotado: false, mia: true, ajeno: null, nivel: 3 };
  for (const obj of [null, "ganar", "tablas"]) for (const fin of [gano, tablas, perdio]) {
    const an = mis.anotacionMis({ ...base, obj, fin });
    const logro = obj === "ganar" ? fin === gano : obj === "tablas" ? fin !== perdio : false;
    assert.deepEqual(an, { res: fin.titulo, logro, nivel: 3, conDeshacer: false, conPista: false }, obj + " " + fin.titulo);
    assert.equal(mis.anotacionMis({ ...base, obj, fin, pista: true }).conPista, true, "con Pista");
    assert.equal(mis.anotacionMis({ ...base, obj, fin, deshizo: true }).conDeshacer, true, "con Deshacer");
    for (const ajeno of ["blancas", "negras", "cambio"])
      assert.equal(mis.anotacionMis({ ...base, obj, fin, ajeno }), null, "con el color ajeno no se anota (" + ajeno + ", " + obj + ")");
    assert.equal(mis.anotacionMis({ ...base, obj, fin, anotado: true }), null, "una vez");
    assert.equal(mis.anotacionMis({ ...base, obj, fin, mia: false }), null, "sin jugada de Juan");
    assert.equal(mis.anotacionMis({ ...base, obj, fin, clave: null }), null, "sin guardar (Desde la inicial, Armar)");
  }
  assert.equal(mis.anotacionMis({ ...base, obj: "ganar", fin: null }), null, "sin final");
  /* el color ajeno, sin objetivo también: el POS de mentira de las otras pruebas */
  posicion.poner({ yo: "b", objYo: "w", cambios: [], objetivo: null });
  assert.equal(posicion.colorAjeno(), "blancas", "jugó con negras la de blancas");
  posicion.poner({ yo: "w", objYo: "w", cambios: ["en la jugada 3 pasé a negras", "en la jugada 5 pasé a blancas"], objetivo: null });
  assert.equal(posicion.colorAjeno(), "cambio", "cambió a mitad y volvió");
  assert.equal(posicion.objetivoAjeno(), null, "sin objetivo, objetivoAjeno no juzga");
  posicion.poner({ yo: "w", objYo: "w", cambios: ["en la jugada 3 puse al motor en el nivel 2"], objetivo: null });
  assert.equal(posicion.colorAjeno(), null);
  /* lo logrado dice a qué nivel, y el link que pide más todavía no está */
  let l = mis.anotarAbierta([], { clave: "k", link: "#a", fen: "x", yo: "w", obj: "ganar", ap: null, nivel: 2 }, 1);
  l = mis.anotarTerminada(l, "k", "Ganaste", true, 2, 2);
  l = mis.anotarTerminada(l, "k", "Ganaste", true, 3, 1);
  assert.equal(l[0].nivelLogro, 2, "el más alto"); assert.equal(l[0].lograda, 2, "con la fecha de ese");
  const hoy = new Date(2026, 11, 7, 12).getTime();
  assert.equal(mis.renglonesMis({ ...l[0], lograda: hoy, ultima: hoy }, hoy).est, "Lograda en nivel 2 · hoy");
  l = mis.anotarAbierta(l, { clave: "k", link: "#a6", fen: "x", yo: "w", obj: "ganar", ap: null, nivel: 6 }, hoy);
  assert.deepEqual(mis.renglonesMis(l[0], hoy), { tit: "Ganar con blancas", est: "Sin lograr en nivel 6 · hoy", ok: false });
  l = mis.anotarTerminada(l, "k", "Ganaste", true, hoy, 6);
  assert.equal(mis.renglonesMis(l[0], hoy).est, "Lograda en nivel 6 · hoy");
  /* CON DESHACER (Juan, 7-dic): se dice, y una limpia al mismo nivel la
     reemplaza; una con Deshacer no pisa a una limpia; más nivel gana igual */
  let d = mis.anotarAbierta([], { clave: "d", link: "#d", fen: "x", yo: "w", obj: "ganar", ap: null, nivel: null }, 1);
  d = mis.anotarTerminada(d, "d", "Ganaste", true, hoy, 4, true);
  assert.deepEqual(mis.renglonesMis(d[0], hoy), { tit: "Ganar con blancas", est: "Lograda en nivel 4 con Deshacer · hoy", ok: true });
  d = mis.anotarTerminada(d, "d", "Ganaste", true, hoy + 1, 4, false);
  assert.equal(mis.renglonesMis(d[0], hoy).est, "Lograda en nivel 4 · hoy", "la limpia reemplaza");
  d = mis.anotarTerminada(d, "d", "Ganaste", true, hoy + 2, 4, true);
  assert.equal(d[0].conDeshacer, false, "la de Deshacer no pisa a la limpia"); assert.equal(d[0].lograda, hoy + 1);
  d = mis.anotarTerminada(d, "d", "Ganaste", true, hoy + 3, 6, true);
  assert.equal(mis.renglonesMis(d[0], hoy).est, "Lograda en nivel 6 con Deshacer · hoy", "más nivel gana");
  /* CON PISTA (8-dic, revisor de ajedrez): se dice igual; al mismo nivel
     gana la de menos ayudas, sin poner una por encima de la otra */
  let q = mis.anotarAbierta([], { clave: "q", link: "#q", fen: "x", yo: "w", obj: "ganar", ap: null, nivel: null }, 1);
  q = mis.anotarTerminada(q, "q", "Ganaste", true, hoy, 4, true, true);
  assert.equal(mis.renglonesMis(q[0], hoy).est, "Lograda en nivel 4 con Deshacer y Pista · hoy");
  q = mis.anotarTerminada(q, "q", "Ganaste", true, hoy + 1, 4, false, true);
  assert.equal(mis.renglonesMis(q[0], hoy).est, "Lograda en nivel 4 con Pista · hoy", "una ayuda menos reemplaza");
  q = mis.anotarTerminada(q, "q", "Ganaste", true, hoy + 2, 4, true, false);
  assert.equal(q[0].lograda, hoy + 1, "con la misma cantidad queda la primera");
  q = mis.anotarTerminada(q, "q", "Ganaste", true, hoy + 3, 4, false, false);
  assert.equal(mis.renglonesMis(q[0], hoy).est, "Lograda en nivel 4 · hoy");
  q = mis.anotarTerminada(q, "q", "Ganaste", true, hoy + 4, 4, false, true);
  assert.equal(q[0].conPista, false, "la de Pista no pisa a la limpia");
  /* lo de antes de la v1.36.2 no tiene el dato: se lee como limpia */
  assert.equal(mis.renglonesMis({ ...d[0], conDeshacer: undefined }, hoy).est, "Lograda en nivel 6 · hoy");
});

/* CONTRA MAIA (v1.58): el rival es un número solo (1 a 8, el motor; 600 a
   2600, Maia), y todo lo que lo nombra tiene que decir cuál de los dos es:
   el link, el texto del profe, el PGN, cómo va, la apertura y lo logrado. */
test("Posiciones: el rival puede ser Maia, y se dice en todos lados (v1.58)", () => {
  const P = posicion, INI = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  for (const [v, esp] of [["1000", 1000], ["600", 600], ["2600", 2600], ["1049", 1000], ["1701", 1800], ["599", null], ["2601", null], ["mil", null], ["", null], ["1000.5", null]])
    assert.equal(P.maiaDelLink("#fen=x&maia=" + v), esp, "maia=" + v);
  assert.equal(P.maiaDelLink("#fen=x&nivel=4"), null);
  assert.equal(P.nivelDelLink("#fen=x&nivel=1000"), null, "un rating no es un nivel");
  assert.deepEqual([4, 8, 600, 1000].map(P.rivalValido), [true, true, true, true]);
  assert.deepEqual([0, 9, 599, 2601, 4.5, "4", null].map(P.rivalValido), [false, false, false, false, false, false, false]);
  const c = new Chess(); c.move("e4");
  const poner = (yo, extra) => P.poner({ inicial: INI, fens: [INI, c.fen()], sans: ["e4"], ucis: ["e2e4"], yo, yo0: yo, nivel0: 1000, variedad0: "poca",
    desde: null, error: null, cambios: [], ap: null, ...extra });
  P.nivel(1000); poner("w");
  assert.equal(P.estadoPos(), "Piensa Maia 1000…");
  let t = P.textoProfe("u").split("\n");
  assert.match(t[0], /&maia=1000&color=w&variedad=poca$/); assert.ok(!/nivel=/.test(t[0]));
  assert.equal(t[1], "Juego con blancas contra Maia 1000 (juega como una persona de ese rating de lichess).");
  assert.match(t.join("\n"), /Sin terminar, le toca a Maia \(negras\)/);
  assert.match(P.pgnDePos(), /\[White "Vos"\]\n\[Black "Maia 1000"\]/);
  /* cambiado a mitad: el que arrancó, "y otros", y el link del arranque con el suyo */
  P.nivel(4); P.anotarCambio("puse al motor en el nivel 4");
  t = P.textoProfe("u").split("\n");
  assert.match(t[0], /&maia=1000&/); assert.match(t[3], /&nivel=4&/);
  assert.match(t[1], /contra el motor, nivel 4\. En el medio: en la jugada 1 puse al motor en el nivel 4\.$/);
  assert.match(P.pgnDePos(), /\[Black "Maia 1000 y otros"\]/);
  /* con el color cambiado, los dos lados son de los dos, y la Partida lo reconoce */
  P.nivel(1000); poner("w", { cambios: ["en la jugada 3 pasé a blancas"] });
  assert.match(P.pgnDePos("Yo"), /\[White "Yo y Maia"\]\n\[Black "Yo y Maia"\]/);
  /* mate de Maia */
  const m = new Chess(); const mates = ["f3", "e5", "g4", "Qh4"].map(s => { const x = m.move(s); return x.from + x.to; });
  P.poner({ inicial: INI, fens: [INI, m.fen()], sans: ["f3", "e5", "g4", "Qh4#"], ucis: mates, yo: "w", error: null, cambios: [] });
  assert.equal(P.estadoPos(), "Jaque mate: ganó Maia");
  assert.equal(P.textoApertura({ nombres: ["Sicilian Defense"] }, null, { estado: "sigue" }, [], [], null, "Maia"), "Sicilian Defense. Maia la sigue.");
  P.nivel(4);
  /* LO LOGRADO: un nivel y un rating no se comparan */
  const hoy = new Date(2026, 11, 21, 12).getTime(), e = (nivel, k = "k") => ({ clave: k, link: "#a", fen: "x", yo: "w", obj: "ganar", ap: null, nivel });
  const est = l => mis.renglonesMis(l[0], hoy);
  let l = mis.anotarTerminada(mis.anotarAbierta([], e(6), hoy), "k", "Ganaste", true, hoy, 1000);
  assert.deepEqual(est(l), { tit: "Ganar con blancas", est: "Sin lograr en nivel 6 · hoy", ok: false }, "contra Maia no prueba el nivel 6");
  l = mis.anotarTerminada(l, "k", "Ganaste", true, hoy, 6); assert.equal(est(l).est, "Lograda en nivel 6 · hoy");
  l = mis.anotarTerminada(l, "k", "Ganaste", true, hoy, 2600); assert.equal(est(l).est, "Lograda en nivel 6 · hoy", "Maia no la pisa");
  l = mis.anotarTerminada(mis.anotarAbierta([], e(1200), hoy), "k", "Ganaste", true, hoy, 8);
  assert.equal(est(l).est, "Sin lograr contra Maia 1200 · hoy");
  l = mis.anotarTerminada(l, "k", "Ganaste", true, hoy, 1000); assert.equal(est(l).est, "Sin lograr contra Maia 1200 · hoy");
  l = mis.anotarTerminada(l, "k", "Ganaste", true, hoy, 1200); assert.equal(est(l).est, "Lograda contra Maia 1200 · hoy");
  l = mis.anotarTerminada(mis.anotarAbierta([], e(null), hoy), "k", "Ganaste", true, hoy, 900); assert.equal(est(l).est, "Lograda contra Maia 900 · hoy");
  /* TERMINADA, el rival se cambia para la próxima: de esta se dice con
     quién se jugó, y no se anota (revisor de ajedrez) */
  P.nivel(1000); P.variedad("poca");
  P.poner({ inicial: INI, fens: [INI, m.fen()], sans: ["f3", "e5", "g4", "Qh4#"], ucis: mates, yo: "w", yo0: "w", nivel0: 1000, variedad0: "poca", error: null, cambios: [], ap: null });
  assert.equal(P.guardarAlFin(), true);
  P.nivel(4);
  t = P.textoProfe("u");
  assert.match(t, /Juego con blancas contra Maia 1000 \(/); assert.match(t, /Cómo quedó: .*&maia=1000&/); assert.ok(!/nivel/.test(t));
  assert.match(P.pgnDePos(), /\[Black "Maia 1000"\]/);
  assert.equal(P.estadoPos(), "Jaque mate: ganó Maia");
  /* a mitad no: ahí el cambio sí cuenta */
  poner("w"); assert.equal(P.guardarAlFin(), false);
});
/* CONTRA QUIÉN SE LOGRÓ, el producto entero (revisor de ajedrez, v1.58): lo
   que pide el link × quién movió × lo ya logrado de cada uno. Se había
   pensado el link que pide motor y se juega con Maia, y no el cruce. */
test("lo logrado: lo que pide el link, quién movió y lo que ya había (v1.58)", () => {
  const hoy = new Date(2026, 11, 21, 12).getTime(), Q = posicion.rivalQueCuenta;
  /* quién cuenta: [movió el motor, movió Maia, el de ahora] */
  const movio = { motor: [2, null, 2], maia: [null, 900, 900], "los dos": [2, 900, 900], "Maia no abrió": [1, null, 1], "nadie (mate a la primera)": [null, null, 4] };
  const cuenta = { nada: { motor: 2, maia: 900, "los dos": 900, "Maia no abrió": 1, "nadie (mate a la primera)": 4 },
    2: { motor: 2, maia: 900, "los dos": 900, "Maia no abrió": 1, "nadie (mate a la primera)": 4 },
    900: { motor: 2, maia: 900, "los dos": 2, "Maia no abrió": 1, "nadie (mate a la primera)": 4 } };
  for (const pide of [null, 2, 900]) for (const [k, v] of Object.entries(movio))
    assert.equal(Q(v[0], v[1], pide, v[2]), cuenta[pide || "nada"][k], `pide ${pide}, movió ${k}`);
  /* cómo queda, con lo que ya había de cada uno: ninguno pisa al otro */
  const est = (pide, logros) => {
    let l = mis.anotarAbierta([], { clave: "k", link: "#a", fen: "x", yo: "w", obj: "ganar", ap: null, nivel: null }, hoy);
    for (const n of logros) l = mis.anotarTerminada(l, "k", "Ganaste", true, hoy, n);
    l = mis.anotarAbierta(l, { clave: "k", link: "#b", fen: "x", yo: "w", obj: "ganar", ap: null, nivel: pide }, hoy);
    return mis.renglonesMis(l[0], hoy).est.replace(" · hoy", "");
  };
  for (const [pide, logros, esp] of [
    [null, [], "Sin lograr"], [null, [8], "Lograda en nivel 8"], [null, [1000], "Lograda contra Maia 1000"], [null, [1000, 3], "Lograda en nivel 3"],
    [6, [8], "Lograda en nivel 8"], [6, [8, 1000], "Lograda en nivel 8"], [6, [1000, 8], "Lograda en nivel 8"], [6, [4], "Sin lograr en nivel 6"], [6, [2600], "Sin lograr en nivel 6"],
    [1000, [8], "Sin lograr contra Maia 1000"], [1000, [1000], "Lograda contra Maia 1000"], [1000, [8, 1200], "Lograda contra Maia 1200"], [1000, [1200, 8], "Lograda contra Maia 1200"], [1000, [900], "Sin lograr contra Maia 1000"],
  ]) assert.equal(est(pide, logros).replace("Sin empezar", "Sin lograr"), esp, `pide ${pide}, logró ${logros}`);
});
/* LA PARTIDA A MEDIAS EN SU FILA, Y BORRAR (v1.63, etapa 4: "La partida
   contra el motor sobrevive a salir", la C del revisor de UX) */
test("Mis posiciones: la partida a medias en su fila, borrar y Deshacer (v1.63)", () => {
  const hoy = new Date(2026, 11, 25, 10).getTime();
  const fila = (clave, ultima, extra = {}) => Object.assign({ clave, link: "#" + clave, fen: "8/8/8/4k3/8/8/3K4/7R w - - 0 1", yo: "w", obj: null, ap: null,
    primera: ultima, ultima, intentos: 0, res: null, lograda: null }, extra);
  let l = [fila("a", hoy - 3), fila("b", hoy - 2), fila("c", hoy - 1)];
  /* guardar la partida de "b": sube arriba, con la fecha de ahora */
  const p = { v: 1, yo: "w", nivel: 4, ucis: ["h1h7"] };
  l = mis.guardarEnFila(l, "b", p, "8/7R/8/4k3/8/8/3K4/8 b - - 1 1", hoy);
  assert.deepEqual(l.map(e => e.clave), ["b", "a", "c"]);
  assert.equal(l[0].ultima, hoy); assert.deepEqual(l[0].partida, p);
  /* la misma partida otra vez (tapar la app) no cambia la fecha */
  l = mis.guardarEnFila(l, "b", p, "8/7R/8/4k3/8/8/3K4/8 b - - 1 1", hoy + 5);
  assert.equal(l[0].ultima, hoy);
  /* una fila que no está no se inventa (la borrada, o la que llegó terminada) */
  assert.equal(mis.guardarEnFila(l, "zz", p, "x", hoy), l);
  /* el renglón es la partida: de quién es el turno, con el color de ahora */
  assert.equal(mis.renglonesDeFila(l[0], hoy).est, "Jugada 1 · le toca al motor");
  assert.equal(mis.renglonesDeFila(Object.assign({}, l[0], { partida: { ...p, nivel: 1100 } }), hoy).est, "Jugada 1 · le toca a Maia");
  assert.equal(mis.renglonesDeFila(Object.assign({}, l[0], { partida: { ...p, yo: "b" } }), hoy).est, "Jugada 1 · te toca");
  /* terminada, la fila vuelve a decir cómo salió */
  l = mis.guardarEnFila(l, "b", null, "x", hoy + 9);
  assert.equal(l[0].partida, null); assert.equal(l[0].fenAct, null);
  assert.equal(mis.renglonesDeFila(Object.assign({}, l[0], { intentos: 1, res: "Ganaste" }), hoy).est, "Ganaste · hoy");
  assert.equal(mis.renglonesDeFila(fila("d", hoy), hoy).est, "Sin empezar · hoy");
  /* borrar la del medio y devolverla con Deshacer: al mismo lugar, con su partida */
  l = mis.guardarEnFila(l, "a", p, "8/7R/8/4k3/8/8/3K4/8 b - - 1 1", hoy + 10);
  const r = mis.sacarDeMis(l, 0);
  assert.deepEqual(r.lista.map(e => e.clave), ["b", "c"]);
  const v = mis.devolverAMis(r.lista, r.sacada, r.donde);
  assert.deepEqual(v.map(e => e.clave), ["a", "b", "c"]); assert.deepEqual(v[0].partida, p);
  /* dos veces Deshacer no la duplica */
  assert.equal(mis.devolverAMis(v, r.sacada, r.donde).length, 3);
  /* si mientras tanto se abrió otra, vuelve a donde estaba igual */
  const r2 = mis.sacarDeMis(v, 2), otra = [fila("n", hoy)].concat(r2.lista);
  assert.deepEqual(mis.devolverAMis(otra, r2.sacada, r2.donde).map(e => e.clave), ["n", "a", "c", "b"]);
});
/* MAIA QUE FALLA, en cada paso (revisor de ajedrez, v1.58): al bajar, al
   pensar o caída, el estado termina en "fallo", que es lo que pinta los
   botones, y quien esperaba se entera. Con un Worker de mentira. */
test("Maia: falle donde falle, queda en \"fallo\" y la próxima arranca de cero (v1.58)", async () => {
  const src = fs.readFileSync(new URL("../src/rival.js", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  assert.ok(src.includes('import("./maia/maia.js")'));
  const armar = falla => {
    class Worker {
      postMessage(m) {
        const dar = d => queueMicrotask(() => this.onmessage && this.onmessage({ data: d }));
        if (m.tipo === falla.en) return falla.como === "cae" ? queueMicrotask(() => this.onerror({ message: "se cayó" })) : dar({ tipo: "error", id: m.id, de: m.tipo, texto: "sin memoria" });
        if (m.tipo === "cargar") return dar({ tipo: "listo", guardado: true, bajar: 1, arrancar: 1 });
        dar({ tipo: "jugada", id: m.id, logits: [] });
      }
      terminate() {}
    }
    const util = { reparto: (l, legales) => { if (falla.en === "leer") throw new Error("roto"); return [{ uci: legales[0], p: 1 }]; }, sortear: r => r[0] };
    return new Function("Worker", "window", "UTIL", "paramDelLink", src.replace('import("./maia/maia.js")', "Promise.resolve(UTIL)") + "\nreturn { MAIA, jugadaDeMaia };")(Worker, { LOG: { add() {} } }, util, null);
  };
  for (const falla of [{ en: "cargar" }, { en: "cargar", como: "cae" }, { en: "pensar" }, { en: "pensar", como: "cae" }, { en: "leer" }]) {
    const R = armar(falla), que = JSON.stringify(falla);
    await assert.rejects(R.jugadaDeMaia("8/8/8/8/8/8/8/8 w - - 0 1", 1000, ["e2e4"]), que);
    assert.equal(R.MAIA.estado, "fallo", que); assert.equal(R.MAIA.listo, null, que); assert.equal(R.MAIA.pedidos.size, 0, que);
    falla.en = null;
    assert.equal((await R.jugadaDeMaia("8/8/8/8/8/8/8/8 w - - 0 1", 1000, ["e2e4"])).uci, "e2e4", "reintentar: " + que);
    assert.equal(R.MAIA.estado, "lista", que);
  }
});
/* CÓMO SE LEE A MAIA (v1.58): la posición girada con negras, el índice de
   cada jugada (contra la tabla del modelo, medido el 21-dic: 4352 bien) y el
   sorteo, que nunca sale de las legales ni juega la cola rara. */
test("Maia: el índice de las jugadas, el reparto y el sorteo", async () => {
  const M = await import("../maia/maia.js");
  assert.equal(M.indiceMaia("e2e4", false), 12 * 64 + 28);
  assert.equal(M.indiceMaia("e7e5", true), 12 * 64 + 28, "con negras, girada");
  assert.equal(M.indiceMaia("a7a8q", false), 4096); assert.equal(M.indiceMaia("a2a1q", true), 4096);
  assert.equal(M.indiceMaia("b7a8n", false), 4096 + 8 * 4 + 3);
  const a = M.fichas("4k3/8/8/8/8/8/4P3/4K3 w - - 0 1"), b = M.fichas("4k3/4p3/8/8/8/8/8/4K3 b - - 0 1");
  assert.deepEqual([...a], [...b], "la misma posición vista por el que mueve");
  const logits = new Float32Array(M.JUGADAS_MAIA).fill(-20);
  logits[M.indiceMaia("e2e4", false)] = 2; logits[M.indiceMaia("d2d4", false)] = 1; logits[M.indiceMaia("a2a3", false)] = -3;
  const r = M.reparto(logits, ["a2a3", "d2d4", "e2e4"], false);
  assert.deepEqual(r.map(x => x.uci), ["e2e4", "d2d4", "a2a3"]);
  assert.ok(Math.abs(r.reduce((s, x) => s + x.p, 0) - 1) < 1e-6);
  const salen = new Set(); for (let i = 0; i <= 100; i++) salen.add(M.sortear(r, i / 100).uci);
  assert.deepEqual([...salen].sort(), ["d2d4", "e2e4"], "la cola no sale");
  assert.equal(M.sortear([{ uci: "e1e2", p: 1 }], 1).uci, "e1e2", "una sola");
});

/* EL OBJETIVO EN EL LINK (v1.32, etapa 4): ganar o tablas; lo cumplido lo
   dice el resultado, lo no cumplido se mide con el motor, y el motor visto
   del lado de Juan (la banda del arranque es del que mueve). */
test("Posiciones: el objetivo del link y si se cumplió (v1.32)", () => {
  assert.equal(posicion.objetivoDelLink("#fen=8/8/8/4k3/8/8/3K4/7R_w&objetivo=ganar"), "ganar");
  assert.equal(posicion.objetivoDelLink("#fen=x&nivel=3&objetivo=Tablas&color=b"), "tablas");
  assert.equal(posicion.objetivoDelLink("#fen=x&objetivo=mate"), null, "lo que no se entiende se ignora");
  /* el link con valores raros: lo que no es un entero de 1 a 8 se ignora
     (revisor de ajedrez, 6-dic: "2.5" dejaba al motor sin jugar) */
  for (const [v, esp] of [["2.5", null], ["0", null], ["9", null], ["abc", null], ["", null], ["08", 8], ["1", 1], ["8", 8], ["-3", null], ["1e0", null]])
    assert.equal(posicion.nivelDelLink("#fen=x&nivel=" + v), esp, "nivel=" + v);
  assert.equal(posicion.nivelDelLink("#fen=x"), null, "sin nivel");
  /* la variedad (7-dic): no, poca o mucha; lo raro se ignora */
  for (const [v, esp] of [["no", "no"], ["ninguna", "no"], ["Sin", "no"], ["poca", "poca"], ["MUCHA", "mucha"], ["", null], ["si", null], ["2", null], ["muchas", null]])
    assert.equal(posicion.variedadDelLink("#fen=x&variedad=" + v + "&nivel=3"), esp, "variedad=" + v);
  assert.equal(posicion.variedadDelLink("#fen=x"), null, "sin variedad");
  /* los momentos críticos (v1.54): solo `critico=si` (o sí, 1) los prende; sin eso, apagados */
  for (const [v, esp] of [["si", true], ["SI", true], ["sí", true], ["s%C3%AD", true], ["1", true], ["no", false], ["", false], ["siempre", false], ["0", false]])
    assert.equal(posicion.criticoDelLink("#fen=x&critico=" + v + "&nivel=3"), esp, "critico=" + v);
  assert.equal(posicion.criticoDelLink("#fen=x"), false, "sin critico");
  assert.equal(posicion.objetivoDelLink("#fen=x&objetivo=GANAR"), "ganar");
  assert.equal(posicion.objetivoDelLink("#fen=x&objetivo=empate"), "tablas");
  assert.equal(posicion.fenDelLink("#fen=4k3/8/8/8/8/8/8/4K3&nivel=3"), "4k3/8/8/8/8/8/8/4K3 w - - 0 1", "campos de menos");
  assert.equal(posicion.fenDelLink("#fen=4k3/8/8/8/8/8/8/4K3_b_-_-_0_1_extra"), "4k3/8/8/8/8/8/8/4K3 b - - 0 1", "campos de más");
  assert.equal(posicion.objetivoDelLink("#fen=x"), null);
  const v = posicion.veredictoObjetivo;
  const gane = { gano: true, titulo: "Ganaste" }, tablas = { gano: false, titulo: "Tablas" }, perdi = { gano: false, titulo: "Perdiste" };
  assert.equal(v(null, gane), null, "sin objetivo, nada");
  assert.equal(v("ganar", null), null, "sin terminar, nada");
  assert.equal(v("ganar", gane), null, "Ganaste ya lo dice");
  assert.equal(v("tablas", tablas), "Lo lograste.");
  assert.equal(v("ganar", gane, undefined, true), "Lo logré.", "el profe no ve el título");
  assert.equal(v("tablas", gane), "Lo lograste, y de más.");
  /* lo no cumplido, nunca sin la medida: mientras mide lo dice */
  assert.equal(v("ganar", tablas, undefined), "Midiendo con el motor…");
  assert.equal(v("ganar", tablas, null), "El objetivo era ganar.", "si no se pudo medir, no se afirma nada");
  assert.equal(v("ganar", tablas, "ganando"), "El motor la veía ganada.");
  assert.equal(v("tablas", perdi, "parejo"), "El motor la veía pareja.");
  assert.equal(v("ganar", tablas, "parejo"), "El motor la veía pareja.");
  assert.equal(v("tablas", perdi, "perdiendo"), "El motor la veía perdida.");
  /* con el otro color no se juzga (revisor de ajedrez, v1.32) */
  assert.equal(v("ganar", gane, "ganando", false, "blancas"), "Objetivo: ganar con blancas.");
  /* donde el título no nombra el objetivo, el renglón sí (revisor de UX, segunda vuelta; causa F) */
  for (const o of ["ganar", "tablas"]) for (const aj of ["blancas", "negras"])
    assert.match(v(o, perdi, null, false, aj), new RegExp(o));
  assert.equal(v("tablas", gane, null, false, "cambio"), "Cambiaste de color: no cuenta.");
  /* EN UN RENGLÓN A 386 (revisor de UX): ~213 px al lado de Otra vez, ~30 letras */
  for (const o of ["ganar", "tablas"]) for (const fin of [gane, tablas, perdi]) for (const a of [undefined, null, "ganando", "parejo", "perdiendo"])
    for (const aj of [null, "blancas", "cambio"]) { const t = v(o, fin, a, false, aj) || "";
      assert.ok(t.length <= 30, `${o}/${fin.titulo}/${a}/${aj}: "${t}" no entra en un renglón`); }
  /* del lado de Juan: medido con blancas a mover y Juan con negras, se da vuelta */
  const ini = "7k/8/6K1/8/8/8/8/5Q2 w - - 0 1";
  posicion.poner({ inicial: ini, fens: [ini], sans: [], ucis: [], yo: "b", desde: null, error: null, cambios: [] });
  assert.equal(posicion.bandaArranqueMia(), undefined, "sin medir");
  posicion.medido(ini, "ganando");
  assert.equal(posicion.bandaArranqueMia(), "perdiendo");
  posicion.posActual().yo = "w";
  assert.equal(posicion.bandaArranqueMia(), "ganando");
  posicion.medido(ini, null);
  assert.equal(posicion.bandaArranqueMia(), null);
  /* EL PRODUCTO DE ESTADOS (revisor de ajedrez, v1.32; causa B): el texto
     del profe y la tarjeta, con el color de antes, cambiado antes de jugar y
     a mitad, y la medida sin hacer, hecha y fallida. Ningún texto de
     "mientras" en el profe, y ningún "logré" con el color cambiado. La
     línea del revisor: dama contra torre, Juan juega Qb3 con blancas, pasa a
     negras y da Re1#. */
  const dq = "4r1k1/5ppp/8/8/Q7/8/5PPP/6K1 w - - 0 1";
  for (const cambio of ["ninguno", "antes", "a mitad"])
    for (const medida of [undefined, "ganando", "parejo", null]) {
      const c = new Chess(dq), ucis = [], fens = [dq], sans = [];
      for (const san of ["Qb3", "Re1#"]) { const m = c.move(san); ucis.push(m.from + m.to); sans.push(m.san); fens.push(c.fen()); }
      const yo = cambio === "ninguno" ? "w" : "b";
      posicion.poner({ inicial: dq, fens, sans, ucis, yo, yo0: cambio === "antes" ? "b" : "w", nivel0: 4, desde: null, error: null,
        cambios: cambio === "a mitad" ? ["en la jugada 1 pasé a negras"] : [], objetivo: "ganar", objYo: "w" });
      if (medida === undefined) posicion.olvidar(dq); else posicion.medido(dq, medida);
      const t = posicion.textoProfe("u");
      assert.doesNotMatch(t, /Lo mide|…\n/, `${cambio}/${medida}: nada de "mientras" en el texto del profe`);
      if (cambio !== "ninguno") {
        assert.doesNotMatch(t, /Lo logré/, `${cambio}: la victoria del otro lado no es del objetivo`);
        assert.match(t, /Objetivo: ganar con blancas\. (Cambié de color a mitad|Jugué con el otro color): no cuenta\./);
        assert.doesNotMatch(t.split("\n")[3], /objetivo/, "Cómo quedó no le pone el objetivo al otro color");
      }
    }
});

test("Posiciones: el link de lichess y el FEN sin campos (v1.1)", () => {
  assert.equal(posicion.fenDelLink("#fen=8/8/8/4k3/8/8/3K4/7R_w_-_-_0_1&nivel=2"), "8/8/8/4k3/8/8/3K4/7R w - - 0 1");
  assert.equal(posicion.fenDelLink("#fen=6k1/5ppp/8/8/8/8/8/R5K1%20b"), "6k1/5ppp/8/8/8/8/8/R5K1 b - - 0 1");
  assert.equal(posicion.fenDelLink("#otra=1"), null);
});

test("Posiciones: los FEN que no se pueden jugar se rechazan, y los enroques y el al paso imposibles se limpian (v1.1)", () => {
  assert.match(posicion.problemaDelFen("8/8/8/8/8/8/8/4K3 w - - 0 1"), /un rey de cada color/);
  assert.match(posicion.problemaDelFen("P3k3/8/8/8/8/8/8/4K3 w - - 0 1"), /primera o la octava/);
  assert.match(posicion.problemaDelFen("4k3/8/8/8/8/8/8/p3K3 b - - 0 1"), /primera o la octava/);
  assert.match(posicion.problemaDelFen("4k3/8/8/8/8/8/8/4R1K1 w - - 0 1"), /no mueve está en jaque/);
  assert.equal(posicion.problemaDelFen("4k3/8/8/8/8/8/4P3/4K3 w KQkq - 0 1"), null);
  /* el final de peones con los enroques por defecto de un editor: colgaba a Stockfish */
  assert.equal(posicion.limpiarFen("4k3/8/8/8/8/8/4P3/4K3 w KQkq - 0 1"), "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1");
  assert.equal(posicion.limpiarFen("r3k2r/8/8/8/8/8/8/R3K1R1 w KQkq - 0 1"), "r3k2r/8/8/8/8/8/8/R3K1R1 w Qkq - 0 1");
  assert.equal(posicion.limpiarFen("4k3/8/8/3P4/8/8/8/4K3 w - e6 0 1"), "4k3/8/8/3P4/8/8/8/4K3 w - - 0 1");
  assert.equal(posicion.limpiarFen("4k3/8/8/3Pp3/8/8/8/4K3 w - e6 0 1"), "4k3/8/8/3Pp3/8/8/8/4K3 w - e6 0 1");
  /* v1.8.1: con la casilla de origen ocupada, o sin un peón que pueda comer,
     Stockfish no lo cuenta (la condición de su `Position::set`) */
  assert.equal(posicion.limpiarFen("4k3/4p3/8/3Pp3/8/8/8/4K3 w - e6 0 1"), "4k3/4p3/8/3Pp3/8/8/8/4K3 w - - 0 1");
  assert.equal(posicion.limpiarFen("4k3/8/8/4p3/8/8/8/4K3 w - e6 0 1"), "4k3/8/8/4p3/8/8/8/4K3 w - - 0 1");
  assert.equal(posicion.limpiarFen("4k3/8/8/8/3pP3/8/4P3/4K3 b - e3 0 1"), "4k3/8/8/8/3pP3/8/4P3/4K3 b - - 0 1");
  assert.equal(posicion.limpiarFen("4k3/8/8/8/3pP3/8/8/4K3 b - e3 0 1"), "4k3/8/8/8/3pP3/8/8/4K3 b - e3 0 1");
});

test("Posiciones: armar a mano, el FEN de ida y vuelta y lo que falta (v1.4)", () => {
  const ini = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";
  assert.equal(posicion.colocacionDe(posicion.casillasDe(ini + " w KQkq - 0 1")), ini);
  assert.equal(posicion.fenArmado(posicion.casillasDe(ini), "w"), ini + " w KQkq - 0 1");
  /* los enroques salen del tablero: sin la torre de h1 no hay corto blanco */
  const cas = posicion.casillasDe("r3k2r/8/8/8/8/8/8/R3K3");
  assert.equal(posicion.fenArmado(cas, "b"), "r3k2r/8/8/8/8/8/8/R3K3 b Qkq - 0 1");
  assert.equal(posicion.problemaArmado({}, "w"), "Falta el rey blanco");
  assert.equal(posicion.problemaArmado({ e1: "wk" }, "w"), "Falta el rey negro");
  assert.equal(posicion.problemaArmado({ e1: "wk", e8: "bk", d8: "bk" }, "w"), "Hay más de un rey negro");
  assert.equal(posicion.problemaArmado({ e1: "wk", e8: "bk", a8: "wp" }, "w"), "Hay un peón en la octava fila");
  assert.equal(posicion.problemaArmado({ e1: "wk", e8: "bk", e2: "wr" }, "w"), "El rey negro está en jaque y mueven blancas");
  /* el que mueve sin jugadas: mate y ahogado, de cada color (Arreglos, 11-dic) */
  const casM = f => posicion.casillasDe(f + " w - - 0 1");
  assert.equal(posicion.problemaArmado(casM("7k/6Q1/6K1/8/8/8/8/8"), "b"), "Las negras están en jaque mate");
  assert.equal(posicion.problemaArmado(casM("7k/5Q2/6K1/8/8/8/8/8"), "b"), "Las negras están ahogadas");
  assert.equal(posicion.problemaArmado(casM("8/8/8/8/8/1k6/1q6/K7"), "w"), "Las blancas están en jaque mate");
  assert.equal(posicion.problemaArmado(casM("8/8/8/8/8/1k6/2q5/K7"), "w"), "Las blancas están ahogadas");
  assert.equal(posicion.problemaArmado(casM("7k/5Q2/6K1/8/8/8/8/8"), "w"), null, "con jugadas, se juega");
  assert.equal(posicion.problemaArmado({ e1: "wk", e8: "bk", e2: "wr" }, "b"), null);
  assert.equal(posicion.problemaArmado(posicion.casillasDe(ini), "w"), null);
});

test("Posiciones: la triple repetición se ve con la historia, y Deshacer pide una jugada de Juan (v1.1)", () => {
  const inicial = "4k3/8/8/8/8/8/8/R3K3 w - - 0 1";
  const ucis = ["a1a2", "e8f8", "a2a1", "f8e8", "a1a2", "e8f8", "a2a1", "f8e8"];
  const c = new Chess(inicial), fens = [inicial];
  for (const u of ucis) { c.move({ from: u.slice(0, 2), to: u.slice(2, 4) }); fens.push(c.fen()); }
  posicion.poner({ inicial, fens, ucis, sans: [], yo: "w" });
  assert.equal(posicion.estadoPos(), "Tablas: tres veces la misma posición");
  posicion.poner({ inicial, fens: [inicial, fens[1]], ucis: ["a1a2"], sans: [], yo: "b" });
  assert.equal(posicion.hayJugadaMia(), false, "con Juan de negras, la primera del motor no se deshace");
  posicion.poner({ inicial, fens: fens.slice(0, 3), ucis: ucis.slice(0, 2), sans: [], yo: "b" });
  assert.equal(posicion.hayJugadaMia(), true);
});

test("Posiciones: la repetición cuenta la posición, no la casilla de al paso que nadie puede usar (v1.9.1)", () => {
  const juega = (inicial, sans, yo) => {
    const c = new Chess(inicial), fens = [inicial], ucis = [];
    for (const s of sans) { const m = c.move(s); ucis.push(m.from + m.to); fens.push(c.fen()); }
    posicion.poner({ inicial, fens, ucis, sans, yo });
    return posicion.estadoPos();
  };
  /* el caso del revisor: e5 deja e6 sin nadie que coma */
  const ida = ["e5", "Nf3", "Kd8", "Ng1", "Ke8", "Nf3", "Kd8", "Ng1", "Ke8"];
  assert.equal(juega("4k3/4p3/8/8/8/8/8/4K1N1 b - - 0 1", ida, "w"), "Tablas: tres veces la misma posición");
  /* otra columna, otras piezas, y Juan del otro color */
  assert.equal(juega("4k3/3p4/8/8/8/8/8/4K1N1 b - - 0 1",
    ["d5", "Nf3", "Ke7", "Ng1", "Ke8", "Nf3", "Ke7", "Ng1", "Ke8"], "b"), "Tablas: tres veces la misma posición");
  /* y con un peón que SÍ puede comer al paso la primera es otra posición:
     dos veces no son tres */
  assert.notEqual(juega("4k3/3p4/8/4P3/8/8/8/4K1N1 b - - 0 1",
    ["d5", "Nf3", "Ke7", "Ng1", "Ke8", "Nf3", "Ke7", "Ng1", "Ke8"], "w"), "Tablas: tres veces la misma posición");
  /* el que puede comer pero no es legal (revisor de ajedrez, v1.9.1): la
     casilla no cuenta. Clavado en la fila, clavado en diagonal, y un jaque
     que la captura no saca */
  const vuelta = ["Nf3", "Kd8", "Ng1", "Ke8", "Nf3", "Kd8", "Ng1", "Ke8"];
  assert.equal(juega("4k3/2p5/8/KP5r/8/8/8/6N1 b - - 0 1", ["c5", ...vuelta], "w"), "Tablas: tres veces la misma posición");
  assert.equal(juega("4k3/3p2b1/8/4P3/8/2K5/8/6N1 b - - 0 1", ["d5", ...vuelta], "w"), "Tablas: tres veces la misma posición");
  assert.equal(juega("2b1k3/3p4/8/4P3/6K1/8/8/8 b - - 0 1",
    ["d5+", "Kh4", "Bb7", "Kg4", "Bc8+", "Kh4", "Bb7", "Kg4", "Bc8+"], "w"), "Tablas: tres veces la misma posición");
});

/* LA CUENTA CONTRA EL REGLAMENTO, no contra posiciones elegidas (revisor
   de ajedrez, v1.9.1: el primer arreglo calzó con los casos fáciles y no
   con la rama "puede comer pero es ilegal"; causa B). Partidas al azar
   desde posiciones con enroques, al paso y coronaciones: `juegoPos` tiene
   que decir repetición exactamente cuando una cuenta independiente por
   jugadas legales (tablero, turno, enroques posibles y capturas al paso
   legales) da tres. Atrapa cualquier diferencia futura con el reglamento. */
test("Posiciones: la repetición de juegoPos es la del reglamento, en partidas al azar (v1.9.1)", () => {
  let semilla = 7;
  const azar = n => { semilla = (semilla * 1103515245 + 12345) % 2147483648; return semilla % n; };
  const fide = c => {
    const p = c.fen().split(" ");
    const mov = c.moves({ verbose: true });
    const ap = mov.filter(m => m.flags.includes("e")).map(m => m.to)[0] || "-";
    return [p[0], p[1], posicion.limpiarFen(c.fen()).split(" ")[2], ap].join(" ");
  };
  const desde = ["4k3/2p5/8/KP5r/8/8/8/6N1 b - - 0 1", "4k3/3p2b1/8/4P3/8/2K5/8/6N1 b - - 0 1",
                 "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1", "4k3/3p4/8/4P3/8/8/8/4K1N1 b - - 0 1"];
  for (const inicial of desde) for (let k = 0; k < 5; k++) {
    const c = new Chess(inicial), ucis = [], vistas = [fide(c)];
    for (let i = 0; i < 30 && !c.game_over(); i++) {
      const ms = c.moves({ verbose: true }), m = ms[azar(ms.length)];
      c.move(m); ucis.push(m.from + m.to + (m.promotion || "")); vistas.push(fide(c));
      posicion.poner({ inicial, fens: [], ucis, sans: [], yo: "w" });
      const tres = vistas.filter(v => v === vistas[vistas.length - 1]).length >= 3;
      assert.equal(posicion.juegoPos().in_threefold_repetition(), tres || c.in_threefold_repetition(),
        `${inicial} ${ucis.join(" ")}`);
      if (tres) break;
    }
  }
});

/* revisor de ajedrez, 22-nov: Qxf6 Nxf6 es un cambio de damas, y decía "Tu
   dama queda comible en f6". `quedaComible` resta lo que la jugada comió. */
test("un cambio parejo no es 'queda comible' (arreglo, v1.2.3)", () => {
  const f = "r1b1k1nr/pppp1pQp/2n2q2/8/2B1P3/8/PPP2PPP/RNB1K2R w KQkq - 0 1";
  const evs = [{ cp: 300, mate: null, mejor: "g7h8", segunda: { cp: 250, mate: null } },
               { cp: -219, mate: null, mejor: "g8f6", segunda: null }];
  const fila = unaFila(f, "Qxf6", evs);
  assert.equal(fila.colgada, false);
  const dice = A.explicarJugada(fila, null, true, null, mirar(f, "g7f6"));
  assert.ok(!dice.includes("comible"), dice);
  /* lo que se lleva algo más chico sí: la torre que come un caballo y nadie
     recaptura (5 − 3 = 2) */
  assert.equal(A.quedaComible("4k3/8/4p3/3R4/8/8/8/4K3 b - - 0 1", "d5", 3), true);
  /* la misma pieza por la misma pieza, no; un alfil por un caballo, tampoco */
  assert.equal(A.quedaComible("4k3/8/4p3/3Q4/8/8/8/4K3 b - - 0 1", "d5", 9), false);
  assert.equal(A.quedaComible("4k3/8/4p3/3B4/8/8/8/4K3 b - - 0 1", "d5", 3), false);
  /* sin nada comido, como siempre */
  assert.equal(A.quedaComible("4k3/8/4p3/3Q4/8/8/8/4K3 b - - 0 1", "d5"), true);
});
test("la coronación con captura descuenta lo coronado, y la torre por un alfil es un cambio (revisor, v1.2.3)", () => {
  const f = "r1n4k/3P4/8/8/8/8/6PP/4R2K w - - 0 1";
  const evs = [{ cp: 900, mate: null, mejor: "d7d8q", segunda: { cp: 800, mate: null } },
               { cp: 300, mate: null, mejor: "a8c8", segunda: null }];
  for (const san of ["dxc8=Q", "dxc8=N"]) assert.equal(unaFila(f, san, evs).colgada, false, san);
  /* sin captura, coronar y que se la lleven sigue perdiendo un peón: 9 − 8 = 1 */
  assert.equal(A.quedaComible("2Qr3k/8/8/8/8/8/8/6K1 b - - 0 1", "c8", 8), true);
  /* Rxd5 exd5: "tu torre por un alfil", no "queda comible" */
  const r = "r3k3/p7/4p3/3b4/8/8/2Q3PP/3R3K w - - 0 1";
  const evr = [{ cp: 300, mate: null, mejor: "c2c3", segunda: { cp: 250, mate: null } },
               { cp: -100, mate: null, mejor: "e6d5", segunda: null }];
  const fila = unaFila(r, "Rxd5", evr);
  assert.equal(fila.colgada, true);
  const dice = A.explicarJugada(fila, null, true, null, mirar(r, "d1d5"));
  assert.ok(dice.startsWith("Pierde material en el cambio: tu torre por un alfil."), dice);
});
test("agarrar un peón y dejar la pieza es 'queda comible', no un cambio (revisor, v1.2.3)", () => {
  const f = "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4";
  const evs = [{ cp: 300, mate: null, mejor: "h5f7", segunda: { cp: 250, mate: null } },
               { cp: 600, mate: null, mejor: "f6h7", segunda: null }];
  const fila = unaFila(f, "Qxh7", evs);
  const dice = A.explicarJugada(fila, null, true, null, mirar(f, "h5h7"));
  assert.ok(dice.startsWith("Tu dama queda comible en h7."), dice);
});

/* LO QUE NO ES AJEDREZ NORMAL NO SE ANALIZA (v1.9.2): un solo predicado,
   recorrido con cada `rules` de chess.com y cada cabecera Variant; una
   partida normal (Standard, From Position, sin cabecera, o con "960" en
   otra cabecera) sigue igual */
test("variantes: varianteRara las nombra y prepararPartida las dice sin rejugar", () => {
  const V = A.varianteRara;
  for (const [r, n] of [["chess960", "Chess960"], ["threecheck", "3-Check"], ["kingofthehill", "King of the Hill"],
                        ["crazyhouse", "Crazyhouse"], ["bughouse", "Bughouse"]])
    assert.equal(V("1. e4 e5", r), n, r);
  assert.equal(V("1. e4 e5", "chess"), "");
  assert.equal(V("1. e4 e5", "oddschess"), "", "odds es ajedrez normal desde una posición");
  /* la entrada única ve `rules` aunque el PGN no traiga Variant */
  assert.throws(() => A.prepararPartida("1. e4 e5", "chess960"), e => e.aviso);
  /* y toda llamada de src/ se lo pasa: ningún camino ve menos que la fila */
  for (const f of fs.readdirSync(new URL("../src/", import.meta.url)).filter(f => f.endsWith(".js"))) {
    const t = fs.readFileSync(new URL("../src/" + f, import.meta.url), "utf8");
    for (const m of t.matchAll(/prepararPartida\(([^)]*)\)/g))
      if (!/^function/.test(t.slice(Math.max(0, m.index - 9), m.index)))
        assert.ok(m[1].includes(","), `${f}: prepararPartida(${m[1]}) sin rules`);
  }
  for (const [h, n] of [["Chess960", "Chess960"], ["chess960", "Chess960"], ["Fischerandom", "Chess960"],
                        ["Fischer Random", "Chess960"], ["Three-check", "3-Check"], ["King of the Hill", "King of the Hill"],
                        ["Crazyhouse", "Crazyhouse"], ["Atomic", "Atomic"]])
    assert.equal(V(`[Variant "${h}"]\n\n1. e4 *`), n, h);
  for (const pgn of ['[Variant "Standard"]\n\n1. e4 *', '[Variant "From Position"]\n\n1. e4 *', "1. e4 e5",
                     '[Event "Chess960 Champ"]\n[White "Fischer, R"]\n\n1. e4 *'])
    assert.equal(V(pgn), "", pgn);
  const p960 = '[Variant "Chess960"]\n[SetUp "1"]\n[FEN "bqnbrkrn/pppppppp/8/8/8/8/PPPPPPPP/BQNBRKRN w KQkq - 0 1"]\n\n1. O-O O-O *';
  assert.throws(() => A.prepararPartida(p960), e => e.aviso && /^Las partidas de Chess960 no se analizan todavía\.$/.test(e.message));
  assert.throws(() => A.prepararPartida('[Variant "Crazyhouse"]\n\n1. e4 e5 2. Nf3 Nc6 3. N@e5 *'), e => e.aviso);
  assert.equal(A.prepararPartida('[Variant "Standard"]\n\n1. e4 e5 *').jugadas.length, 2);
});

test("la nube guarda con la clave y la lectura del motor de la app (revisor de código, 2-dic)", async () => {
  /* la nube tenía su copia de la clave y de la lectura: el día que subiera
     `MOTOR_VER` habría guardado claves que la app no lee, sin aviso. Ahora
     las dos salen del bloque puro; esto ata cada lado a él. */
  const { claveDe, MOTOR_VER } = await import("../nube/analizar.mjs");
  assert.equal(MOTOR_VER, A.MOTOR_VER);
  assert.equal(claveDe("url:abc"), A.claveCache("url:abc", 16, "limpio"));
  assert.equal(claveDe("url:abc"), `url:abc|d16|limpio|${A.MOTOR_VER}`);
  const motor = fs.readFileSync(new URL("../src/motor.js", import.meta.url), "utf8");
  assert.match(motor, /^  clave: claveCache,$/m, "cache.clave de la app tiene que ser claveCache");
  assert.equal((motor.match(/lectorDelMotor\(\)/g) || []).length, 1, "Motor.analizar lee con lectorDelMotor");
  const nube = fs.readFileSync(new URL("../nube/analizar.mjs", import.meta.url), "utf8");
  assert.ok(!/score \(cp\|mate\)/.test(nube) && !/score \(cp\|mate\)/.test(motor), "nadie lee las líneas por su cuenta");
  /* la lectura: la última línea de cada MultiPV pisa, la jugada se arrastra
     si un renglón no trae pv, y `(none)` es null */
  const l = A.lectorDelMotor();
  ["info depth 1 multipv 1 score cp 20 pv e2e4 e7e5", "info depth 2 multipv 2 score cp 5 pv d2d4",
   "info depth 2 multipv 1 score mate 3", "info string NNUE", "info depth 3 currmove e2e4",
   "info depth 3 multipv 2 score cp 7"].forEach(s => l.info(s));
  /* la segunda, sin pv en su último renglón: la jugada viene del anterior
     (en la primera la tapa el bestmove; revisor de código, v1.32.1) */
  assert.deepEqual(l.fin("bestmove e2e4 ponder e7e5"),
    { cp: null, mate: 3, mejor: "e2e4", segunda: { cp: 7, mate: null, mov: "d2d4" }, tercera: null });
  const l2 = A.lectorDelMotor();
  l2.info("info depth 0 score mate 0");
  assert.deepEqual(l2.fin("bestmove (none)"), { cp: null, mate: 0, mejor: null, segunda: null, tercera: null });
  assert.deepEqual(A.lectorDelMotor().fin("bestmove a2a3"), { cp: 0, mate: null, mejor: "a2a3", segunda: null, tercera: null });
});

test("la nube: lo que cifra el script lo abre la app, y con otra frase no (v1.18)", async () => {
  /* `cifrarNube` vive en nube/analizar.mjs (la app nunca cifra) y
     `descifrarNube`, `claveNube` y `nombreNube` en el bloque puro: si los
     dos lados se separan, la app no puede leer lo que deja Actions */
  const { cifrarNube } = await import("../nube/analizar.mjs");
  const datos = { v: 1, partidas: { "url:abc|d16|limpio|sf18lite": { evs: [{ cp: 12, mate: null, mejor: "e2e4",
    segunda: { cp: 3, mate: null, mov: "d2d4" }, tercera: null }], n: 1, profBase: 16, revs: [] } } };
  const k = await A.claveNube("caballo azul de prueba");
  const c = await cifrarNube(datos, k);
  assert.deepEqual(await A.descifrarNube(c, k), datos);
  await assert.rejects(A.descifrarNube(c, await A.claveNube("otra frase")));
  assert.ok(!new TextDecoder().decode(c).includes("e2e4"), "lo de adentro no se lee");
  const n = await A.nombreNube("caballo azul de prueba");
  assert.match(n, /^[0-9a-f]{24}\.bin$/);
  assert.equal(n, await A.nombreNube("caballo azul de prueba"));
  assert.notEqual(n, await A.nombreNube("otra frase"));
});


/* --- tanda de la tarjeta (2-dic): Genial, la única, recapturas --- */

/* una jugada suelta con sus dos evaluaciones, por `derivarFilas` */
const filaDe = (fen, san, ev0, ev1, previa = null) => {
  const r = new Chess(fen), j = r.move(san);
  return A.derivarFilas([j], [fen, r.fen()], [ev0, ev1], { pos: new Set(), nombres: {} },
                        0, "critico", null, A.MATE_A_LA_VISTA, previa).filas[0];
};

test("«Saca» solo si el que la amenazaba ya no llega; si llega, «Lleva… donde queda defendida» (v1.32)", () => {
  /* Arreglos (revisor de ajedrez, v1.23.2): 1.Ra4 contra la dama de d4
     decía "Saca tu torre de a1" y la dama sigue mirando a4. Y otra pieza,
     otra línea: el alfil que sigue por la diagonal de la dama hasta una
     casilla cuidada por un peón. Las que de verdad salen, siguen en "Saca". */
  const ev = { cp: 0, mate: null, mejor: null, segunda: null }, sig = { cp: 0, mate: null, mejor: null };
  const primera = (fen, san) => { const f = filaDe(fen, san, ev, sig);
    return A.partesDeLaExplicacion(f, san, true, null, A.observarJugada(f, fen), { ranuras: 2 })[0].txt; };
  const torre = "6k1/8/8/8/3q4/1P6/8/R6K w - - 0 1", alfil = "6k1/8/7q/8/8/8/5P2/2B3K1 w - - 0 1";
  assert.equal(primera(torre, "Ra4"), "Lleva tu torre de a1 a a4, donde queda defendida.");
  assert.equal(primera(torre, "Rb1"), "Saca tu torre de a1, que estaba sin defender.");
  assert.equal(primera(alfil, "Be3"), "Lleva tu alfil de c1 a e3, donde queda defendido.");
  assert.equal(primera(alfil, "Bb2"), "Saca tu alfil de c1, que estaba sin defender.");
  /* el rey no defiende si la captura destapa a otra pieza en línea
     (revisor de ajedrez, v1.32.1: Qxc2+ y Kxc2 es ilegal por la torre de c7) */
  const todas = (fen, san) => { const f = filaDe(fen, san, ev, sig);
    return A.partesDeLaExplicacion(f, san, true, null, A.observarJugada(f, fen), { ranuras: 2 }).map(p => p.txt).join(" "); };
  assert.doesNotMatch(todas("6k1/2r5/2q5/8/8/1K6/8/2R5 w - - 0 1", "Rc2"), /defendida/);
  /* lo que se va a perder no "se salva" (Qxf7+: la defensa es el cambio que pierde) */
  const qf7 = "r1b1k1nr/pppp1pQp/2n2q2/8/2B1P3/8/PPP2PPP/RNB1K2R w KQkq - 1 8";
  const fq = filaDe(qf7, "Qxf7+", { cp: 314, mate: null, mejor: "c4f7", segunda: null }, { cp: 125, mate: null, mejor: null });
  const tq = A.partesDeLaExplicacion(fq, "Qxf7+", true, null, A.observarJugada(fq, qf7), { ranuras: 2 }).map(p => p.txt).join(" ");
  assert.doesNotMatch(tq, /Lleva|Saca/, tq);
  /* el peón avanza, no se lleva: el de f7 de la misma partida, con la dama de g7 mirando f6 */
  assert.match(todas("r1bqk1nr/pppp1pQp/2n5/8/2B1P3/8/PPP2PPP/RNB1K2R b KQkq - 0 7", "f6"), /^Avanza tu peón de f7 a f6, donde queda defendido\./);
});

test("Genial por cruce solo hacia una banda mejor", () => {
  /* 24.Rf1 de la pasada del domingo 29-nov: de ganando a parejo salía Genial
     con "La posición pasa de ganando a parejo". Los seis pasos entre bandas. */
  const base = { perdida: 0, caida: 0, esMejor: true, esLibro: false, entrega: false,
                 unicaBuena: false, oportunidad: null, legales: 20, esRecaptura: false };
  const pasos = [[-3, 0, true], [-3, 3, true], [0, 3, true],
                 [3, 0, false], [3, -3, false], [0, -3, false]];
  for (const [a, b, sale] of pasos)
    assert.equal(A.esGenial({ ...base, antesMio: a, despuesMio: b }), sale, `${a} → ${b}`);
});

test("'la única' se mide en probabilidad: mate contra +7 no lo es (H3)", () => {
  const fen = "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1";
  const otra = { cp: -700, mate: null };
  const f = filaDe(fen, "Ra8#", { cp: null, mate: 1, mejor: "a1a8", segunda: { cp: 700, mate: null, mov: "a1a7" } },
                   { cp: null, mate: 0, mejor: null });
  assert.equal(f.unicaBuena, false, "con +7 se gana igual");
  assert.notEqual(f.cat, "genial");
  /* y en la pareja, el corte de siempre: 150 desde cero sí, 140 no */
  const g = filaDe("4k3/8/8/8/8/8/4P3/4K3 w - - 0 1", "e4",
                   { cp: 0, mate: null, mejor: "e2e4", segunda: { cp: -150, mate: null, mov: "e2e3" } }, otra);
  assert.equal(g.unicaBuena, true);
  const h = filaDe("4k3/8/8/8/8/8/4P3/4K3 w - - 0 1", "e4",
                   { cp: 0, mate: null, mejor: "e2e4", segunda: { cp: -140, mate: null, mov: "e2e3" } }, otra);
  assert.equal(h.unicaBuena, false);
});

test("retomar lo mismo en otra casilla es una recaptura; si vale otra cosa, no", () => {
  /* 22.Nxa5 Bxd3: cambio de damas en dos casillas (pasada del 29-nov) */
  const fen = "2rr2k1/p3bpp1/5n1p/Nb2p3/PP1P1B2/3Q1N1P/2B2PP1/R5K1 b - - 0 22";
  const ev = { cp: 0, mate: null, mejor: "b5d3", segunda: { cp: -900, mate: null, mov: "b5c4" } };
  const sig = { cp: 0, mate: null, mejor: "c2d3" };
  const f = filaDe(fen, "Bxd3", ev, sig, { captured: "q", to: "a5" });
  assert.equal(f.esRecaptura, true, "dama por dama");
  assert.notEqual(f.cat, "genial");
  assert.equal(filaDe(fen, "Bxd3", ev, sig, { captured: "n", to: "a5" }).esRecaptura, false, "comieron un caballo");
  assert.equal(filaDe(fen, "Bxd3", ev, sig, { captured: "p", to: "d3" }).esRecaptura, true, "la misma casilla, como antes");
  assert.equal(filaDe(fen, "Bxd3", ev, sig, null).esRecaptura, false, "sin captura antes");
  /* y "el rival erró y lo cobraste" no se dice de una recaptura */
  const t = A.explicarJugada(f, null, true, null, null, { ranuras: 2, rivalErro: true });
  assert.ok(!t.includes("lo cobraste"), t);
});

test("comer algo que vale igual o más no es dejar pasar la captura del motor", () => {
  /* neto contra neto (revisor de ajedrez, v1.21): con el caballo de d4
     gratis para Rxd4, Bxd5 gratis es comer igual; Bxd5 exd5 es un cambio y
     deja pasar el caballo */
  const ev = { cp: 300, mate: null, mejor: "d1d4", segunda: null };
  const sig = { cp: 0, mate: null, mejor: null };
  const gratis = filaDe("2r2rk1/p4ppp/8/3b4/3n4/1B6/P4PPP/3R1RK1 w - - 0 1", "Bxd5", ev, sig);
  assert.equal(gratis.capBuena, true, "Rxd4 era una captura buena");
  assert.equal(gratis.comioIgual, true, "un alfil gratis contra un caballo gratis");
  assert.equal(gratis.oportunidad, null);
  assert.ok(!A.explicarJugada(gratis, "Rxd4", true, null, null, { ranuras: 2 }).includes("Había"));
  const cambio = filaDe("2r2rk1/p4ppp/4p3/3b4/3n4/1B6/P4PPP/3R1RK1 w - - 0 1", "Bxd5", ev, sig);
  assert.equal(cambio.comioIgual, false, "exd5 lo recupera");
  assert.equal(cambio.oportunidad && cambio.oportunidad.san, "Rxd4");
  /* 21...Bxe2 Qxe2 también es un cambio: el peón de cxd5 era extra */
  const fen2 = "rn2r1k1/p4qbp/bppn2p1/3Ppp2/1P1P4/2P4P/P1BNNPP1/1RBQR1K1 b - - 0 21";
  const f = filaDe(fen2, "Bxe2", { cp: 0, mate: null, mejor: "c6d5", segunda: null }, { cp: 0, mate: null, mejor: "d1e2" });
  assert.equal(f.comioIgual, false);
  /* si lo que comió vale menos que lo que ganaba la mejor, tampoco */
  const g = filaDe("4k3/8/8/3q4/8/p1N5/1P6/4K3 w - - 0 1", "bxa3",
                   { cp: 900, mate: null, mejor: "c3d5", segunda: null }, { cp: 0, mate: null, mejor: null });
  assert.equal(g.comioIgual, false, "un peón contra la dama");
  assert.equal(g.oportunidad && g.oportunidad.san, "Nxd5");
});

test("el rumbo no contradice a la categoría", () => {
  /* la mejor del motor con la banda para abajo es ruido entre dos búsquedas
     (lo atrapó `frases` con motor, tanda de la tarjeta) */
  const f = { cat: "mejor", turno: "w", franja: 2.5, evalBlancas: 150, mateDe: null, uci: "e2e4", pieza: "p" };
  assert.ok(!A.explicarJugada(f, null, true, null, null, { ranuras: 3 }).includes("pasa de"));
  assert.ok(A.explicarJugada({ ...f, evalBlancas: 250, franja: 1 }, null, true, null, null, { ranuras: 3 })
    .includes("La posición pasa de parejo a ganando"));
  assert.ok(A.explicarJugada({ ...f, cat: "error" }, null, true, null, null, { ranuras: 3 })
    .includes("La posición pasa de ganando a parejo"));
  assert.ok(!A.explicarJugada({ ...f, cat: "error", evalBlancas: 250, franja: 1 }, null, true, null, null, { ranuras: 3 })
    .includes("pasa de"));
});

test("un peón por otro en otra casilla no es recaptura", () => {
  const ev = { cp: 0, mate: null, mejor: "h2h4", segunda: null };
  const f = filaDe("4k3/7p/8/8/8/1p6/P6P/4K3 w - - 0 1", "axb3", ev, ev, { captured: "p", to: "a2" });
  assert.equal(f.esRecaptura, false, "el rival comió en a2 y vos en b3, peón por peón");
});

/* --- la tarjeta con el motor de verdad (tanda de la tarjeta, 2-dic) --- */

/* LO QUE DICE EL MOTOR AL PROFE, SOBRE FILAS DE VERDAD (revisor de
   ajedrez, v1.46; causa B: la primera prueba armaba las filas a mano, donde
   la categoría y `f.mejor` siempre coinciden, y daba verde sobre una rama
   que la app nunca produce). Cada fila de las partidas de prueba, las
   armadas y los casos de la hoja, con `derivarFilas`, el libro de verdad y
   las evaluaciones guardadas, pasa por `motorDeLaFila`: lo que la categoría
   dice que fue la mejor nunca sale como "la mejor era", tampoco la de
   libro, y el final nunca dice "quedó en 1-0". Atrapa todo desacuerdo
   entre la categoría y la frase. */
test("lo que el motor le dice al profe no contradice la categoría (frases-motor.json)", async () => {
  const FM = await import("./frases-motor.mjs");
  const { evs } = JSON.parse(fs.readFileSync(new URL("./frases-motor.json", import.meta.url), "utf8"));
  const ap = JSON.parse(fs.readFileSync(new URL("../aperturas.json", import.meta.url), "utf8"));
  const libro = { pos: new Set(ap.posiciones), nombres: ap.nombres };
  const dir = new URL("./", import.meta.url);
  const pgns = fs.readdirSync(dir).filter(n => n.endsWith(".pgn")).map(n => [n, fs.readFileSync(new URL(n, dir), "utf8")]);
  const armadas = fs.readFileSync(new URL("./frases/armadas.pgn", import.meta.url), "utf8")
    .split("\n\n\n").filter(x => x.trim()).map((x, i) => [`armada ${i + 1}`, x]);
  const malas = [], vistas = new Set();
  for (const p of FM.partidasDe(A, [...pgns, ...armadas]).filter(p => p.fens.every(f => evs[f]))) {
    const e = p.fens.map(f => evs[f]);
    const { filas } = A.derivarFilas(p.jugadas, p.fens, e, libro, 0, "critico", null, A.MATE_A_LA_VISTA, p.previa);
    filas.forEach((f, i) => {
      const t = posicion.motorDeLaFila(f, e[i], p.fens[i], false);
      vistas.add(f.cat); if (f.remate) vistas.add("final");
      if (/^(brillante|genial|mejor|libro)$/.test(f.cat) && /la mejor era/.test(t)) malas.push(`${p.de} ${f.san} (${f.cat}): ${t}`);
      if (f.remate && /quedó en/.test(t)) malas.push(`${p.de} ${f.san} (final): ${t}`);
    });
  }
  assert.ok(["libro", "mejor", "grave", "final"].every(c => vistas.has(c)), "faltan casos: " + [...vistas]);
  assert.deepEqual(malas, []);
});
test("con el motor de verdad, ninguna tarjeta se contradice (frases-motor.json)", async () => {
  /* Las mismas reglas que `npm run frases` (pruebas/frases-motor.mjs), sobre
     las evaluaciones guardadas: las partidas de prueba, las doce armadas y los
     casos de la hoja de ruta. Lo que no está en la caché se saltea (se suma
     corriendo `npm run frases`). */
  const FM = await import("./frases-motor.mjs");
  const { evs } = JSON.parse(fs.readFileSync(new URL("./frases-motor.json", import.meta.url), "utf8"));
  const dir = new URL("./", import.meta.url);
  const pgns = fs.readdirSync(dir).filter(n => n.endsWith(".pgn"))
    .map(n => [n, fs.readFileSync(new URL(n, dir), "utf8")]);
  const armadas = fs.readFileSync(new URL("./frases/armadas.pgn", import.meta.url), "utf8")
    .split("\n\n\n").filter(s => s.trim()).map((p, i) => [`armada ${i + 1}`, p]);
  const partidas = FM.partidasDe(A, [...pgns, ...armadas]).filter(p => p.fens.every(f => evs[f]));
  let n = 0;
  const malas = [], deCaso = {};
  for (const p of partidas)
    for (const t of FM.tarjetas(A, p, evs)) {
      n++;
      for (const c of FM.contradicciones(t)) malas.push(`${c}: ${p.de} ${t.f.san}: ${t.txt}`);
      if (p.caso) deCaso[p.de] = t.txt;
    }
  assert.ok(n > 900, "se miraron pocas tarjetas: " + n);
  assert.deepEqual(malas, []);
  /* y los casos de la hoja, uno por uno */
  const caso = k => deCaso[Object.keys(deCaso).find(x => x.includes(k))] || "";
  assert.match(caso("4...Rah6"), /Había Qxc7, que se llevaba la dama/);
  assert.match(caso("40...Bxf3"), /torre/, "el jaque del motor y después la torre");
  assert.doesNotMatch(caso("Kg8"), /Kg8/, "la única legal del rival no se dice");
  assert.match(caso("la calidad"), /ganaba la calidad/);
  assert.doesNotMatch(caso("Bxd5 gratis"), /Había/, "comió un alfil gratis");
  assert.match(caso("Bxd5 que se recupera"), /Había Rxd4/);
  assert.doesNotMatch(caso("24.Rf1"), /pasa de ganando a parejo/);
});

test("la clavada vale lo que gana: menos la que clava si está defendida (v0.177, tanda de la tarjeta)", () => {
  /* Bb5 contra el caballo de c6 defendido por el peón de b7: no gana nada, y
     "Defiende tu peón de a4" va primero */
  const antes = "r3k3/1p6/2n5/8/P7/8/8/4KB2 w - - 0 1";
  const j = new Chess(antes); const m = j.move("Bb5");
  const f = { fen: j.fen(), uci: "f1b5", turno: "w", pieza: "b", san: m.san, n: 1, cat: "mejor", perdida: 0 };
  const txt = A.explicarJugada(f, null, true, null, A.observarJugada(f, antes), { ranuras: 2 });
  assert.match(txt, /^Defiende tu peón de a4.*Clava el caballo de c6/, txt);
});

test("atacar una pieza sin defensa se dice aunque valga igual (revisor de ajedrez, 22-nov)", () => {
  const antes = "r1b1k2r/ppp2p1p/2np1n2/8/2B1P3/2N5/PPP2PPP/R1B1K2R w KQkq - 0 10";
  const j = new Chess(antes); const m = j.move("Bg5");
  const f = { fen: j.fen(), uci: "c1g5", turno: "w", pieza: "b", san: m.san, n: 1, cat: "mejor", perdida: 0 };
  const obs = A.observarJugada(f, antes);
  assert.deepEqual(obs.amenazadas, [{ sq: "f6", pieza: "n", sinDefensa: true }]);
  assert.match(A.explicarJugada(f, null, true, "Nd7", obs, { ranuras: 2 }),
               /^Ataca el caballo de f6, que está sin defender\./);
  /* un peón sin defensa no: es lo de todas las jugadas */
  const a2 = "4k3/8/8/3p4/8/8/8/4KB2 w - - 0 1";
  assert.deepEqual(mirar(a2, "f1c4").amenazadas, []);
});

test("la clavada de un peón solo si le saca una captura (pasada del 29-nov)", () => {
  /* Bb5 clava el peón de d7 contra el rey; sin nada que comer, no se dice */
  assert.deepEqual(mirar("4k3/3p4/8/8/8/8/8/4KB2 w - - 0 1", "f1b5").clavadas, []);
  /* con un caballo mío en e6 que el peón comería, sí */
  assert.equal(mirar("4k3/3p4/4N3/8/8/8/8/4KB2 w - - 0 1", "f1b5").clavadas.length, 1);
});

test("las piezas iguales de un cambio van juntas (revisor de UX, v1.21)", () => {
  assert.equal(A.nombrarPiezas(["p", "p"], "un"), "dos peones");
  assert.equal(A.nombrarPiezas(["r", "p", "p"], "tu"), "tu torre y tus dos peones");
  assert.equal(A.nombrarPiezas(["r", "r"], "el"), "las dos torres");
  assert.equal(A.nombrarPiezas(["n"], "un"), "un caballo");
});

test("el contraataque va en una frase, y lo que ya se ganaba no es un ataque (Juan, 3-dic)", () => {
  const sig = { cp: 0, mate: null, mejor: null };
  const tarjeta = (fen, san, cp = 0) => {
    const f = filaDe(fen, san, { cp, mate: null, mejor: null, segunda: null }, sig);
    return A.explicarJugada(f, san, true, null, A.observarJugada(f, fen), { ranuras: 2 });
  };
  /* 21.Rab1 (armada 6): el alfil de b2 atacaba la torre de a1, y Rb1 lo
     ataca sin que nadie lo defienda */
  const rab1 = tarjeta("r1r3k1/1b3p1p/pp3p2/3p4/7N/1P2P3/Pb1N1PPP/R2R2K1 w - - 8 21", "Rab1");
  assert.match(rab1, /^Saca tu torre de a1 del alcance del alfil de b2 y, de paso, lo ataca: está sin defender\./);
  assert.doesNotMatch(rab1, /Ataca el alfil/, "no lo dice dos veces");
  /* 17...Rb8 (la variante de `mirar`): el alfil de b7 ya se lo podía comer
     el de c8, así que la torre no lo ataca: sigue colgado */
  const rb8 = tarjeta("r1bq1r2/pBp1nppk/3p4/3P4/4R3/8/PP3PPP/R2Q2K1 b - - 0 17", "Rb8");
  assert.match(rb8, /^Saca tu torre de a8 del alcance del alfil de b7, que sigue colgado\./);
  assert.doesNotMatch(rb8, /Ataca/);
  /* y la dama, en femenino */
  const nc6 = tarjeta("r1bqk1nr/pppp1ppp/8/4n3/2BQP3/8/PPP2PPP/RNB1K2R b KQkq - 0 6", "Nc6");
  assert.match(nc6, /Saca tu caballo de e5 del alcance de la dama de d4 y, de paso, la ataca\./);
  /* los tres del revisor de ajedrez (v1.23.2). Ra4: la dama de d4 sigue
     mirando a4 (la torre quedó defendida, no fuera de alcance) */
  assert.doesNotMatch(tarjeta("6k1/8/8/8/3q4/1P6/8/R6K w - - 0 1", "Ra4"), /alcance/);
  /* Ne4: el peligro era el peón de b4, no la dama de f6 */
  const ne4 = tarjeta("6k1/8/5q2/8/1p6/2N5/3B4/6K1 w - - 0 1", "Ne4");
  assert.doesNotMatch(ne4, /alcance de la dama/);
  assert.match(ne4, /a tiro de un peón/);
  /* Nb3: la torre de d4 la defiende el peón de c5, no está colgada */
  const nb3 = tarjeta("6k1/pp6/8/2p5/3r4/4P3/3N4/6K1 w - - 0 1", "Nb3");
  assert.doesNotMatch(nb3, /colgad/);
  assert.match(nb3, /que sigue a tiro de tu peón de e3\./);
});

test("lo que la tarjeta afirma de una pieza se cumple en el tablero (al azar, chess.js)", () => {
  /* La prevención del revisor de ajedrez (v1.23.2; causas B y C): las tres
     frases falsas del contraataque salían en posiciones que ninguna prueba
     tenía (ataque mutuo, varios atacantes, colgada pero defendida). Contra la
     causa y no contra el caso: en partidas al azar, cada jugada legal, y lo
     que afirma cada parte se mide aparte, con chess.js:
     - "del alcance de X" (`desde` de la salvada): X ya no puede comer en la
       casilla nueva, y con motivo "menor" vale menos que la pieza;
     - "colgado/a" y "está sin defender" de una pieza del rival: hay una
       captura después de la cual nadie retoma. */
  let semilla = 20261203;
  const azar = n => { semilla = (semilla * 1103515245 + 12345) % 2147483648; return semilla % n; };
  const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  /* las del revisor, para que los chequeos prueben que atrapan algo */
  const posiciones = ["6k1/8/8/8/3q4/1P6/8/R6K w - - 0 1", "6k1/8/5q2/8/1p6/2N5/3B4/6K1 w - - 0 1",
                      "6k1/pp6/8/2p5/3r4/4P3/3N4/6K1 w - - 0 1",
                      "rnb1k1nr/1p1p1ppp/1bp1p3/p7/3N4/4q1PP/PP1PP3/1RBQKB1R w Kkq - 2 11"];
  for (let g = 0; g < 3; g++) {
    const r = new Chess();
    for (let k = 0; k < 44 && r.moves().length; k++) {
      if (k >= 8 && k % 2 === g % 2) posiciones.push(r.fen());
      const ms = r.moves(); r.move(ms[azar(ms.length)]);
    }
  }
  const dar = fen => { const p = fen.split(" "); p[1] = p[1] === "w" ? "b" : "w"; p[3] = "-"; return p.join(" "); };
  const cuelga = (fen, sq) => {
    const yo = new Chess(dar(fen));
    return yo.moves({ verbose: true }).some(m => {
      if (m.to !== sq || !m.captured) return false;
      const r = new Chess(dar(fen)); r.move(m);
      return !r.moves({ verbose: true }).some(x => x.to === sq);
    });
  };
  const ev = { cp: 0, mate: null, mejor: null, segunda: null }, sig = { cp: 0, mate: null, mejor: null };
  const malas = [];
  let alcance = 0, colgadas = 0, sacas = 0, llevas = 0;
  for (const fen of posiciones)
    for (const m of new Chess(fen).moves({ verbose: true })) {
      const f = filaDe(fen, m.san, ev, sig), obs = A.observarJugada(f, fen);
      const partes = A.partesDeLaExplicacion(f, m.san, true, null, obs, { ranuras: 2 });
      const s = obs.salvadas[0], donde = m.to, antes = new Chess(fen);
      if (s && s.desde) for (const d of s.desde) {
        alcance++;
        if (new Chess(f.fen).moves({ verbose: true }).some(x => x.from === d && x.to === donde))
          malas.push(`${fen} ${m.san}: ${d} sigue llegando a ${donde}`);
        if (s.motivo === "menor" && VAL[antes.get(d).type] >= VAL[s.pieza])
          malas.push(`${fen} ${m.san}: ${d} no era el peligro`);
      }
      /* "Saca X, que estaba…" (Arreglos, v1.32): ninguno de los que la
         ponían en peligro llega a la casilla nueva; si llegan, es "Lleva",
         y ahí tiene que estar defendida */
      if (s && s.seFue && !s.hacia && partes.some(p => /^Saca /.test(p.txt))) {
        sacas++;
        for (const a of new Chess(dar(fen)).moves({ verbose: true }).filter(x => x.to === s.sq && x.captured)) {
          if (s.motivo === "menor" && VAL[a.piece] >= VAL[s.pieza]) continue;
          if (new Chess(dar(f.fen)).moves({ verbose: true }).some(x => x.from === a.from && x.to === donde))
            malas.push(`${fen} ${m.san}: "Saca" y ${a.from} sigue llegando a ${donde}`);
        }
      }
      if (s && partes.some(p => /^Lleva /.test(p.txt))) {
        llevas++;
        /* defendida: toda captura del rival en esa casilla se retoma */
        for (const x of new Chess(f.fen).moves({ verbose: true }).filter(x => x.to === donde && x.captured)) {
          const r = new Chess(f.fen); r.move(x);
          if (!r.moves({ verbose: true }).some(y => y.to === donde))
            malas.push(`${fen} ${m.san}: "Lleva" y ${x.san} no se retoma`);
        }
      }
      for (const p of partes) {
        const sqs = /colgad/.test(p.txt) ? [p.sq]
                  : /está sin defender/.test(p.txt) ? [[].concat(p.sq).at(-1)] : [];
        for (const sq of sqs) {
          colgadas++;
          if (!cuelga(f.fen, sq)) malas.push(`${fen} ${m.san}: "${p.txt}" y ${sq} se retoma`);
        }
      }
    }
  assert.ok(alcance > 10 && colgadas > 10, `pocos casos: ${alcance} alcances, ${colgadas} colgadas`);
  assert.ok(sacas > 10 && llevas >= 1, `pocos casos: ${sacas} sacas, ${llevas} llevas`);
  console.log(`  al azar: ${posiciones.length} posiciones, ${alcance} alcances, ${colgadas} colgadas, ${sacas} sacas, ${llevas} llevas`);
  assert.deepEqual(malas.slice(0, 8), []);
});

/* --- pedidos encimados al mismo motor (v1.26, prevención del 2-dic) ---
   `Motor.analizar` tomaba el primer "bestmove" que llegaba: tras Parar el
   motor seguía con su posición y el pedido siguiente se quedaba con esa
   respuesta, corrida un lugar. Y el Stockfish del repo ejecuta "position"
   en el acto y solo encola "go" y "setoption": con dos pedidos adentro, el
   primero piensa la posición del último, y un "go" con el motor pensando
   lo puede colgar. Acá un motor de mentira que hace eso mismo (un "go"
   encimado lo cuelga) y, abajo, el de verdad. */
function claseMotor() {
  const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const cod = html.slice(html.indexOf("function plazoActivo"), html.indexOf("const pool = {"));
  const window = { LOG: { add() {} }, mostrarError() {} };
  /* la lectura de las líneas vive en el bloque puro desde el 5-dic */
  return new Function("window", "lectorDelMotor", cod + "\nreturn { Motor };")(window, A.lectorDelMotor).Motor;
}
function motorDePrueba() {
  const m = new (claseMotor())(1);
  const cifra = {}; let pos = null, pensando = null, colgado = false; const cola = [];
  const contestar = cortado => {
    m.recibir(`info depth ${cortado ? 1 : 16} multipv 1 score cp ${cifra[pos] - (cortado ? 1 : 0)} pv e2e4`);
    m.recibir("bestmove e2e4");
  };
  m.w = { postMessage(s) {
    if (colgado) return;
    if (s === "stop") { if (pensando) { clearTimeout(pensando); pensando = null; contestar(true); while (!pensando && cola.length) cola.shift(); } return; }
    if (s.startsWith("position fen ")) { pos = s.slice(13); return; }
    if (s.startsWith("go ")) {
      if (pensando) { colgado = true; clearTimeout(pensando); return; }
      pensando = setTimeout(() => { pensando = null; contestar(false); }, 20);
    }
  } };
  return { m, cifra };
}
/* un cuelgue falla a los 2 s, no a los 120 del plazo del motor */
const aTiempo = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("el motor se colgó")), 2000).unref())]);

test("motor: un pedido cortado no le pasa su respuesta al siguiente", async () => {
  const { m, cifra } = motorDePrueba();
  Object.assign(cifra, { A: 111, B: 222, C: 333, D: 444 });
  const a = m.analizar("A", 16);
  m.cortar();
  await assert.rejects(a, /cancelado/);
  const [b, c, d] = await aTiempo(Promise.all(["B", "C", "D"].map(f => m.analizar(f, 16))));
  assert.deepEqual([b.cp, c.cp, d.cp], [222, 333, 444]);
});

test("motor: tres pedidos encimados, cada uno con la cifra de su posición", async () => {
  const { m, cifra } = motorDePrueba();
  Object.assign(cifra, { A: 111, B: 222, C: 333 });
  const [a, b, c] = await aTiempo(Promise.all(["A", "B", "C"].map(f => m.analizar(f, 16))));
  assert.deepEqual([a.cp, b.cp, c.cp], [111, 222, 333]);
});

test("motor: Parar con pedidos encimados no le deja a ninguno una cifra cortada", async () => {
  const { m, cifra } = motorDePrueba();
  Object.assign(cifra, { A: 111, B: 222, C: 333 });
  const a = m.analizar("A", 16), b = m.analizar("B", 16);
  m.cortar();
  await assert.rejects(a, /cancelado/);
  await assert.rejects(b, /cancelado/);
  const c = await aTiempo(m.analizar("C", 16));
  assert.equal(c.cp, 333);
});

/* EL DE VERDAD (revisor de ajedrez, v1.26; causas B y C: el falso se
   escribió desde un modelo del protocolo que nadie contrastó con el wasm).
   El Stockfish del repo en node, como la nube, con `Motor` encima: lo
   encimado tiene que dar lo mismo que de a uno, y lo pedido en el mismo
   instante que Parar, también. Profundidad 10 y memoria limpia: con un
   hilo, la misma posición da siempre lo mismo. */
test("motor de verdad: encimado y tras Parar da lo mismo que de a uno", async () => {
  const { prepararMotor } = await import("../nube/analizar.mjs");
  const { spawn } = await import("node:child_process");
  const readline = await import("node:readline");
  const p = spawn(process.execPath, [prepararMotor()], { stdio: ["pipe", "pipe", "ignore"] });
  try {
    const m = new (claseMotor())(1);
    m.w = { postMessage: s => p.stdin.write(s + "\n") };
    readline.createInterface({ input: p.stdout }).on("line", s => m.recibir(s));
    await new Promise(ok => { const fn = s => { if (s.startsWith("uciok")) { m.oyentes.splice(m.oyentes.indexOf(fn), 1); ok(); } }; m.oyentes.push(fn); m.w.postMessage("uci"); });
    const F = ["r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
               "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
               "4k3/8/8/8/8/8/8/3QK3 w - - 0 1"];
    const corto = r => `${r.mejor} ${r.cp} ${r.mate}`;
    const solos = [];
    for (const f of F) solos.push(corto(await m.analizar(f, 10, true)));
    const juntos = await Promise.all(F.map(f => m.analizar(f, 10, true)));
    assert.deepEqual(juntos.map(corto), solos);
    const largo = m.analizar(F[0], 30, true);
    await new Promise(r => setTimeout(r, 100));
    m.cortar();
    await assert.rejects(largo, /cancelado/);
    assert.equal(corto(await m.analizar(F[1], 10, true)), solos[1]);
  } finally { p.kill(); }
});

test("Posiciones: lo que se copia para el profe, en primera persona y en todo desenlace (v1.28)", () => {
  const ponerJugadas = (inicial, yo, ucis, cambios = []) => {
    const c = new Chess(inicial), fens = [inicial], sans = [];
    for (const u of ucis) { sans.push(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san); fens.push(c.fen()); }
    posicion.poner({ inicial, fens, sans, ucis, yo, desde: null, error: null, cambios });
    return c;
  };
  /* terminada: el mate de la partida de prueba de Posiciones */
  const mate = "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4";
  const fin = ponerJugadas(mate, "w", ["h5f7"]).fen();
  const t = posicion.textoProfe("https://x.github.io/app/");
  const [l1, l2, l3, l4, , ...pgn] = t.split("\n");
  assert.equal(l1, "Posición: https://x.github.io/app/#fen=r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR_w_KQkq_-_4_4&nivel=4&color=w&variedad=poca");
  assert.equal(l2, "Juego con blancas contra el motor, nivel 4.", "en el nivel 4 sin apertura la variedad no actúa: no se nombra");
  assert.equal(l3, "Resultado: Gané (jaque mate en la jugada 4).");
  /* los dos links reabren su posición, y el PGN se lee, termina en mate y cierra con el resultado */
  assert.equal(posicion.fenDelLink(l1.slice(l1.indexOf("#"))), mate);
  assert.equal(posicion.fenDelLink(l4.slice(l4.indexOf("#"))), fin);
  const c = new Chess();
  assert.ok(c.load_pgn(pgn.join("\n")), "el PGN se lee");
  assert.ok(c.in_checkmate());
  assert.match(pgn.join("\n"), /\[White "Yo"\]/);
  assert.match(pgn.join("\n"), /Qxf7# 1-0\n?$/);
  /* con objetivo, los dos links lo llevan y el resultado dice si se cumplió (v1.32) */
  posicion.posActual().objetivo = "ganar"; posicion.posActual().objYo = "w";
  const [o1, o2, o3, o4] = posicion.textoProfe("u").split("\n");
  assert.match(o1, /&objetivo=ganar$/);
  assert.match(o4, /&objetivo=ganar$/);
  assert.equal(o3, "Resultado: Gané (jaque mate en la jugada 4). Objetivo: ganar con blancas. Lo logré.");
  assert.doesNotMatch(o2, /objetivo/i);
  posicion.posActual().objetivo = null;
  /* TODO DESENLACE, EN PRIMERA PERSONA (revisor de ajedrez, v1.28; causa B:
     la frase de la tarjeta le habla a Juan, y esto lo lee el profe): ni
     "Ganaste", ni "Perdiste", ni "Vos", y cada uno con su resultado */
  const ini = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const casos = [
    [mate, "w", ["h5f7"], "Gané (jaque mate en la jugada 4)"],
    [ini, "w", ["f2f3", "e7e5", "g2g4", "d8h4"], "Perdí (jaque mate en la jugada 2)"],
    ["r5k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 30", "b", ["a8a1"], "Gané (jaque mate en la jugada 30)"],
    ["7k/8/6K1/8/8/8/8/5Q2 w - - 0 1", "w", ["f1f7"], "Tablas (por ahogado)"],
    ["4k3/8/8/8/3b4/8/8/2B1K3 w - - 0 1", "w", ["c1e3", "d4e3"], "Tablas (no queda con qué dar mate)"],
    /* la repetición con el al paso fantasma, que chess.js no ve y el reglamento sí */
    [ini, "w", ["e2e4", "g8f6", "g1f3", "f6g8", "f3g1", "g8f6", "g1f3", "f6g8", "f3g1"], "Tablas (tres veces la misma posición)"],
    [ini, "b", ["e2e4", "e7e5"], "Sin terminar, le toca al motor (blancas)"],
    [ini, "w", ["e2e4", "e7e5"], "Sin terminar, me toca a mí (blancas)"],
  ];
  for (const [f, yo, ucis, res] of casos) {
    ponerJugadas(f, yo, ucis);
    const x = posicion.textoProfe("u");
    assert.equal(x.split("\n")[2], "Resultado: " + res + ".", ucis.join(" "));
    assert.doesNotMatch(x, /Ganaste|Perdiste|"Vos"/, ucis.join(" "));
    const p = new Chess();
    assert.ok(p.load_pgn(x.split("\n\n").slice(1).join("\n\n")), "el PGN se lee: " + ucis.join(" "));
  }
  ponerJugadas(ini, "b", ["e2e4", "e7e5"]);
  assert.doesNotMatch(posicion.textoProfe("u"), /\[FEN/, "desde la inicial no lleva FEN");
  assert.match(posicion.textoProfe("u"), /\[Result "\*"\]/);
  /* EL COLOR CAMBIADO A MITAD (revisor de ajedrez, v1.28): no se afirma uno
     solo de toda la partida, ni se ponen las jugadas a nombre del de ahora */
  /* con anotarCambio de verdad: arranca con blancas y nivel 4, 1.e4 e5, pasa
     a negras, 2.Nf3 Nc6, el motor al nivel 6 (revisor de ajedrez, v1.28: el
     link del arranque iba con el color y el nivel del final) */
  ponerJugadas(ini, "w", ["e2e4", "e7e5"]);
  const P = posicion.posActual(); P.yo0 = "w"; P.nivel0 = 4;
  P.yo = "b"; posicion.anotarCambio("pasé a negras");
  for (const u of ["g1f3", "b8c6"]) { const c2 = new Chess(P.fens[P.fens.length - 1]); P.sans.push(c2.move({ from: u.slice(0, 2), to: u.slice(2, 4) }).san); P.ucis.push(u); P.fens.push(c2.fen()); }
  posicion.nivel(6); posicion.anotarCambio("puse al motor en el nivel 6");
  const z = posicion.textoProfe("u");
  assert.equal(z.split("\n")[0], "Posición: u#fen=rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR_w_KQkq_-_0_1&nivel=4&color=w&variedad=poca");
  assert.equal(z.split("\n")[1], "Juego con negras contra el motor, nivel 6. En el medio: en la jugada 2 pasé a negras; en la jugada 3 puse al motor en el nivel 6.");
  assert.match(z.split("\n")[3], /&nivel=6&color=b&variedad=poca$/);
  assert.match(z, /Motor, nivel 4 y otros|Yo y el motor/);
  posicion.nivel(4);
  assert.match(z, /\[White "Yo y el motor"\]/);
  assert.match(z, /\[Black "Yo y el motor"\]/);
});

/* LA APERTURA QUE JUEGA EL MOTOR (etapa 4, 7-dic). Con el libro y el árbol
   de verdad, y los casos que verificó el revisor de ajedrez con chess.js. */
test("Posiciones: la apertura del link, qué juega el motor y cuándo deja de seguirla", () => {
  const P = posicion;
  const libro = JSON.parse(fs.readFileSync(new URL("../aperturas.json", import.meta.url), "utf8"));
  const arbol = JSON.parse(fs.readFileSync(new URL("../aperturas-arbol.json", import.meta.url), "utf8"));
  const mapa = n => P.mapaApertura(libro.posiciones, libro.nombres, arbol.hijos, n);
  const INI = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const uci = sans => { const c = new Chess(INI); return sans.map(s => { const m = c.move(s); return m.from + m.to + (m.promotion || ""); }); };
  const plan = (nombres, sans, linea = null, ini = INI) => { const ap = { nombres, linea }; return P.planApertura(ap, nombres ? mapa(nombres) : null, ini, uci(sans)); };
  /* el link */
  assert.deepEqual(P.aperturaDelLink("#apertura=Sicilian_Defense"), ["Sicilian Defense"]);
  assert.deepEqual(P.aperturaDelLink("#fen=x&apertura=London_System|Indian_Defense:_London_System"), ["London System", "Indian Defense: London System"]);
  assert.deepEqual(P.lineaDelLink("#linea=1.e4_c5_2.Nf3"), ["e4", "c5", "Nf3"]);
  assert.equal(P.aperturaDelLink("#fen=x"), null);
  /* el nombre: prefijo por palabra entera, sin mayúsculas ni apóstrofos */
  assert.ok(P.coincideApertura("B90 Sicilian Defense: Najdorf Variation", ["sicilian defense"]));
  assert.ok(P.coincideApertura("D06 Queen's Gambit", ["queens_gambit".replace(/_/g, " ")]));
  assert.ok(!P.coincideApertura("A09 Zukertort Opening: Queen's Gambit Invitation", ["Queen's Gambit"]), "no por el medio");
  assert.ok(!P.coincideApertura("C40 King's Knight Opening", ["King"]), "palabra entera");
  assert.equal(mapa(["Najdorf"]), null, "lo que no coincide con nada");
  /* 1. la Siciliana con Juan de negras: 1.e4, y 1...e5 es salir */
  assert.deepEqual(plan(["Sicilian Defense"], []).candidatas, ["e2e4"]);
  assert.deepEqual(plan(["Sicilian Defense"], ["e4", "e5"]), { estado: "salio", k: 1 });
  const s = plan(["Sicilian Defense"], ["e4", "c5"]);
  assert.equal(s.estado, "sigue"); assert.equal(s.candidatas.length, 20); assert.ok(s.candidatas.includes("g1f3"));
  /* 2. la Najdorf: c5, después d6 o Nf6, y a6 después de 5.Nc3; 2.Nc3 no */
  assert.deepEqual(plan(["Sicilian Defense: Najdorf Variation"], ["e4"]).candidatas, ["c7c5"]);
  assert.deepEqual(plan(["Sicilian Defense: Najdorf Variation"], ["e4", "c5", "Nf3"]).candidatas.sort(), ["d7d6", "g8f6"]);
  assert.deepEqual(plan(["Sicilian Defense: Najdorf Variation"], ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3"]).candidatas, ["a7a6"]);
  assert.equal(plan(["Sicilian Defense: Najdorf Variation"], ["e4", "c5", "Nc3"]).estado, "salio");
  /* 3. la Italiana: 2...d6 no la aleja */
  assert.deepEqual(plan(["Italian Game"], ["e4", "e5", "Nf3", "d6"]).candidatas, ["f1c4"]);
  /* 4. el Gambito de Dama: 2...c6 es la Eslava, otra familia */
  assert.deepEqual(plan(["Queen's Gambit"], ["d4", "d5"]).candidatas, ["c2c4"]);
  assert.equal(plan(["Queen's Gambit"], ["d4", "d5", "c4", "e6"]).estado, "sigue");
  assert.deepEqual(plan(["Queen's Gambit"], ["d4", "d5", "c4", "c6"]), { estado: "salio", k: 3 });
  /* 6. un arranque desde el que no se llega, y una línea que no se puede jugar */
  assert.equal(plan(["Sicilian Defense"], [], null, "rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2").estado, "noLlega");
  assert.deepEqual(plan(null, [], ["e4", "Nf5"]), { estado: "lineaMal", jugada: "Nf5" });
  /* la línea: jugada a jugada mientras Juan la repite; al terminar, la apertura */
  assert.deepEqual(plan(null, ["e4"], ["e4", "c5", "Nf3"]).candidatas, ["c7c5"]);
  assert.deepEqual(plan(null, ["e4", "e5"], ["e4", "c5", "Nf3"]), { estado: "salio", k: 1, fuente: "linea" });
  assert.deepEqual(plan(null, ["e4", "c5", "Nf3"], ["e4", "c5", "Nf3"]), { estado: "fin", k: 2, fuente: "linea" });
  assert.deepEqual(plan(["Sicilian Defense: Najdorf Variation"], ["e4", "c5", "Nf3"], ["e4", "c5", "Nf3"]).candidatas.sort(), ["d7d6", "g8f6"]);
  /* el fin del libro: lo que venga después ya no es "salir" */
  const fin = ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6"];
  let k = fin.length, p;
  for (;;) { p = plan(["Sicilian Defense: Najdorf Variation"], fin); if (p.estado !== "sigue") break;
    const c = new Chess(INI); fin.forEach(x => c.move(x)); const u = p.candidatas[0];
    fin.push(c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san); if (fin.length > 40) break; }
  assert.equal(p.estado, "fin", "el libro de la Najdorf se termina");
  const c = new Chess(INI); fin.forEach(x => c.move(x));
  fin.push(c.moves()[0]);
  assert.equal(plan(["Sicilian Defense: Najdorf Variation"], fin).estado, "fin", "y sigue terminado después");
  /* elegir: a 30 de la mejor, al azar; lo que el motor no contestó no cuenta */
  const ls = [{ cp: 38, mov: "g1f3" }, { cp: 20, mov: "b1c3" }, { cp: -75, mov: "e1e2" }, { cp: 90, mov: "a2a3" }];
  const cs = ["g1f3", "b1c3", "e1e2"];
  assert.deepEqual([0, 0.49, 0.5, 0.99].map(a => P.elegirDeLibro(ls, cs, a)), ["g1f3", "g1f3", "b1c3", "b1c3"]);
  assert.equal(P.elegirDeLibro([], cs, 0.99), "e1e2", "sin líneas, cualquiera");
  assert.equal(P.elegirDeLibro([{ mate: 3, mov: "b1c3" }, { cp: 500, mov: "g1f3" }], cs, 0.99), "b1c3", "el mate gana");
  /* con la variedad (7-dic): no, la mejor con cualquier azar; poca, 30; mucha, 60, con los bordes */
  assert.deepEqual([0, 0.5, 0.99].map(a => P.elegirDeLibro(ls, cs, a, "no")), ["g1f3", "g1f3", "g1f3"]);
  assert.equal(P.elegirDeLibro([{ cp: 10, mov: "b1c3" }, { cp: 40, mov: "g1f3" }], cs, 0, "no"), "g1f3", "no: la mejor aunque no conteste primero");
  assert.equal(P.elegirDeLibro([], cs, 0.99, "no"), "g1f3", "no y sin líneas: la primera candidata");
  const borde = (d, v) => P.elegirDeLibro([{ cp: 50, mov: "g1f3" }, { cp: 50 - d, mov: "b1c3" }], cs, 0.99, v);
  assert.deepEqual([borde(30, "poca"), borde(31, "poca"), borde(60, "mucha"), borde(61, "mucha")], ["b1c3", "g1f3", "b1c3", "g1f3"]);
  /* el renglón */
  const ap = { nombres: ["Sicilian Defense"], linea: null };
  const fens = [INI, "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1"];
  const es = n => A.aperturaEs(n).largo;
  assert.equal(P.textoApertura(ap, mapa(ap.nombres), { estado: "sigue" }, fens, [], es), "Defensa siciliana. El motor la sigue.");
  /* impersonal: cierto aunque Juan haya cambiado de color (revisor, 7-dic) */
  assert.equal(P.textoApertura(ap, mapa(ap.nombres), { estado: "salio", k: 1 }, fens, ["e4", "e5"], es),
    "Defensa siciliana. La partida dejó la apertura con 1…e5; el motor juega por su cuenta.");
  assert.equal(P.textoApertura({ nombres: ["Najdorf"] }, null, { estado: "sinNombre" }, fens, [], es),
    "No encontré la apertura «Najdorf»: el motor juega por su cuenta.");
  assert.equal(P.textoApertura(ap, { falta: true }, P.planApertura(ap, { falta: true }, INI, []), fens, [], es),
    "No pude bajar el libro de aperturas: el motor juega por su cuenta.", "sin libro no es «no encontré»");
  assert.deepEqual(P.lineaDelLink("#linea=1.e4_1…c5_2.Nf3_Nc6_3.Bb5_a6_0-0"), ["e4", "c5", "Nf3", "Nc6", "Bb5", "a6", "O-O"]);
  /* LÍNEA × APERTURA (revisor, 7-dic: la línea que transpone dejaba la
     apertura): al terminar la línea, la apertura se mira desde ahí */
  const N = ["Sicilian Defense: Najdorf Variation"];
  const trans = ["Nf3", "c5", "e4", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3"];
  assert.deepEqual(plan(N, trans, trans).candidatas, ["a7a6"], "la línea transpone a la Najdorf: sigue con a6");
  assert.equal(plan(N, ["Nf3"], trans).candidatas[0], "c7c5", "mientras dura, la línea");
  assert.deepEqual(plan(N, ["e4", "c5", "a3"], ["e4", "c5", "a3"]), { estado: "fin", k: 2, fuente: "linea" }, "la línea termina fuera del libro");
  assert.equal(plan(N, ["e4", "c5", "Nf3", "Nc6"], ["e4", "c5", "Nf3", "d6"]).estado, "salio", "Juan se aparta de la línea y de la apertura");
  assert.equal(plan(N, ["e4", "c5", "Nf3", "Nf6"], ["e4", "c5", "Nf3", "d6"]).estado, "sigue", "se aparta de la línea y sigue en la apertura");
  assert.deepEqual(plan(["Sicilian Defense"], ["Nf3", "c5", "e4"], ["Nf3", "c5", "e4"]).estado, "sigue");
});

/* TODO AL PASO DEL LIBRO CONTRA LAS LEGALES (revisor de ajedrez, 7-dic;
   causa B: el FEN con "-" donde el libro tiene un al paso que se puede
   comer dejaba al motor queriendo comer al paso sin derecho, colgado).
   Cada posición del libro con casilla al paso, escrita con la casilla y
   con "-": toda candidata es legal en la posición de verdad (chess.js).
   Atrapa cualquier diferencia entre el libro y el FEN (enroques, al paso). */
/* LA VARIEDAD DEL MOTOR (etapa 4, 7-dic): los casos del revisor de ajedrez,
   con lo esperado escrito literal. */
test("Posiciones: la variedad del motor elige entre las parecidas, y solo en el nivel 8", () => {
  const P = posicion, e = P.elegirConVariedad;
  const L = (...x) => x.map((v, i) => typeof v === "string" ? { mate: +v.slice(1), cp: null, mov: "m" + (i + 1) } : { cp: v, mate: null, mov: "m" + (i + 1) });
  /* no: la mejor (bestmove) con cualquier azar */
  for (const a of [0, 0.5, 0.999]) assert.equal(e(L(30, 29, 28), "m1", "no", a), "m1", "no, azar " + a);
  /* los bordes del margen: 15 entra y 16 no en poca; 30 y 31 en mucha; en mucha cuenta la tercera */
  assert.equal(e(L(40, 25), "m1", "poca", 0.999), "m2", "poca: 15 entra");
  assert.equal(e(L(40, 24), "m1", "poca", 0.999), "m1", "poca: 16 no");
  assert.equal(e(L(40, 30, 10), "m1", "mucha", 0.999), "m3", "mucha: 30 entra, y la tercera");
  assert.equal(e(L(40, 30, 9), "m1", "mucha", 0.999), "m2", "mucha: 31 no");
  /* azar 0 y 0,999: el primero y el último del grupo */
  assert.deepEqual([0, 0.34, 0.67, 0.999].map(a => e(L(40, 35, 30), "m1", "mucha", a)), ["m1", "m2", "m3", "m3"]);
  /* mates: solo el mismo número; con cp arriba, nunca un mate */
  assert.deepEqual([0, 0.999].map(a => e(L("#3", "#3", "#5"), "m1", "mucha", a)), ["m1", "m2"], "[#3, #3, #5]: los dos #3");
  assert.equal(e(L("#3", "#5"), "m1", "poca", 0.999), "m1", "el mate más corto, sin variedad");
  assert.deepEqual([0, 0.999].map(a => e(L("#-5", "#-5", "#-3"), "m1", "mucha", a)), ["m1", "m2"], "[#-5, #-5, #-3]: los dos #-5");
  assert.equal(e(L(-900, "#-4"), "m1", "mucha", 0.999), "m1", "cp -900 y un mate en contra: nunca el mate");
  assert.equal(e(L(900, "#4"), "m1", "mucha", 0.999), "m1", "ni uno a favor si la primera no lo ve");
  /* la banda (±2 peones del lado del motor): no se cruza; dentro de "parejo", el 0 sí */
  assert.equal(e(L(205, 195), "m1", "poca", 0.999), "m1", "[205, 195]");
  assert.equal(e(L(-195, -205), "m1", "poca", 0.999), "m1", "[-195, -205]");
  assert.equal(e(L(5, -8), "m1", "poca", 0.999), "m2", "[5, -8]: las dos");
  /* una sola línea, líneas sin jugada o vacías: la línea 1 o bestmove */
  assert.equal(e(L(40), "m1", "mucha", 0.999), "m1");
  assert.equal(e([{ cp: 40, mate: null, mov: "m1" }, { cp: 39, mate: null, mov: null }, null], "m1", "mucha", 0.999), "m1", "sin mov no cuenta");
  assert.equal(e([], "e2e4", "poca", 0.5), "e2e4", "sin líneas, bestmove");
  assert.equal(e([null, null], null, "poca", 0.5), null);
  /* del 1 al 7, poca y mucha le piden al motor lo mismo que no (MultiPV 1): el Skill Level ya sortea */
  for (let n = 1; n <= 7; n++) for (const v of ["no", "poca", "mucha"]) assert.equal(P.mpvDelTurno(n, v), 1, "nivel " + n + " " + v);
  assert.deepEqual(["no", "poca", "mucha"].map(v => P.mpvDelTurno(8, v)), [1, 2, 3]);
  /* la nota de la hoja dice dónde actúa */
  assert.equal(P.notaVariedad(8, "no", false), "Siempre la misma jugada");
  assert.equal(P.notaVariedad(8, "poca", true), "Entre jugadas parejas");
  assert.equal(P.notaVariedad(4, "mucha", false), "Solo en el nivel 8");
  assert.equal(P.notaVariedad(4, "no", true), "Solo en la apertura");
});

/* CADA BÚSQUEDA DEL MOTOR DE POSICIONES CON LA MEMORIA LIMPIA (revisor de
   ajedrez, 7-dic: sin `ucinewgame` el nivel 8 cambiaba de jugada por lo que
   quedaba de la búsqueda anterior, desde la v1.1). Mira toda llamada, así
   atrapa también la que se sume después (la Pista). */
test("Posiciones: toda búsqueda del motor de la pantalla limpia la memoria", () => {
  const src = fs.readFileSync(new URL("../src/posicion.js", import.meta.url), "utf8");
  const llamadas = [...src.matchAll(/MOTOR_POS\.analizar\(([^;]*)\)/g)].map(m => m[1]);
  assert.ok(llamadas.length >= 3, "turno, apertura y arranque");
  for (const a of llamadas) assert.equal(a.split(",")[2].trim(), "true", "sin memoria limpia: " + a);
});

/* EL TEXTO PARA EL PROFE NOMBRA LA VARIEDAD SOLO DONDE ACTÚA (revisor de ajedrez, 7-dic) */
test("Posiciones: la variedad en Copiar para el profe", () => {
  const P = posicion, ini = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const poner = (nivel, v, ap) => {
    const c = new Chess(ini); c.move("e4"); c.move("e5");
    P.poner({ inicial: ini, fens: [ini, c.fen()], sans: ["e4", "e5"], ucis: ["e2e4", "e7e5"], yo: "w", yo0: "w", nivel0: nivel, variedad0: v,
              desde: null, error: null, cambios: [], ap: ap ? { nombres: ["Italian Game"], linea: null, link: "&apertura=Italian_Game" } : null });
    P.nivel(nivel); P.variedad(v);
  };
  const l2 = () => P.textoProfe("u").split("\n")[1];
  poner(8, "no"); assert.equal(l2(), "Juego con blancas contra el motor, nivel 8, sin variedad.");
  poner(8, "poca"); assert.equal(l2(), "Juego con blancas contra el motor, nivel 8, con poca variedad.");
  poner(8, "mucha"); assert.equal(l2(), "Juego con blancas contra el motor, nivel 8, con mucha variedad.");
  poner(4, "poca", true); assert.equal(l2(), "Juego con blancas contra el motor, nivel 4; en la apertura, con poca variedad.");
  poner(4, "mucha"); assert.equal(l2(), "Juego con blancas contra el motor, nivel 4.");
  /* cambiada a mitad: el arranque con la del arranque, Cómo quedó con la de ahora, y los dos reabren */
  poner(8, "no"); P.variedad("mucha"); P.anotarCambio("le puse mucha variedad al motor");
  const t = P.textoProfe("u").split("\n");
  assert.equal(t[1], "Juego con blancas contra el motor, nivel 8, con mucha variedad. En el medio: en la jugada 2 le puse mucha variedad al motor.");
  assert.equal(P.variedadDelLink(t[0].slice(t[0].indexOf("#"))), "no");
  assert.match(t[3], /^Cómo quedó: /);
  assert.equal(P.variedadDelLink(t[3].slice(t[3].indexOf("#"))), "mucha");
  /* el nivel bajado de 8 a 4 sin apertura: deja de nombrarla, el link la sigue llevando */
  poner(8, "poca"); P.nivel(4); P.anotarCambio("puse al motor en el nivel 4");
  const z = P.textoProfe("u").split("\n");
  assert.equal(z[1], "Juego con blancas contra el motor, nivel 4. En el medio: en la jugada 2 puse al motor en el nivel 4.");
  assert.match(z[0], /&nivel=8&color=w&variedad=poca/);
  P.nivel(4); P.variedad("poca");
});

test("Posiciones: las jugadas de libro de la apertura son legales en la posición de verdad", () => {
  const P = posicion;
  const libro = JSON.parse(fs.readFileSync(new URL("../aperturas.json", import.meta.url), "utf8"));
  const arbol = JSON.parse(fs.readFileSync(new URL("../aperturas-arbol.json", import.meta.url), "utf8"));
  const familias = [...new Set(Object.values(libro.nombres).map(n => n.replace(/^[A-E]\d\d /, "").split(":")[0]))];
  const mapa = P.mapaApertura(libro.posiciones, libro.nombres, arbol.hijos, familias);
  let probadas = 0, conAlPaso = 0;
  const malas = [];
  for (const p of libro.posiciones.filter(p => p.split(" ")[3] !== "-")) {
    for (const fen of [p + " 0 1", p.replace(/ \S+$/, " -") + " 0 1"]) {
      const pl = P.planApertura({ nombres: familias, linea: null }, mapa, fen, []);
      const leg = new Set(new Chess(fen).moves({ verbose: true }).map(m => m.from + m.to + (m.promotion || "")));
      for (const u of pl.candidatas || []) if (!leg.has(u)) malas.push(fen + " " + u);
      probadas++;
    }
    if (new Chess(p + " 0 1").moves({ verbose: true }).some(m => m.flags.includes("e"))) conAlPaso++;
  }
  assert.deepEqual(malas.slice(0, 5), [], "candidatas ilegales");
  assert.ok(probadas > 2000 && conAlPaso >= 20, `probadas ${probadas}, con al paso que se come ${conAlPaso}`);
});

/* LO QUE PROFE.md DICE DE LA APERTURA, CONTRA EL LIBRO (revisor de ajedrez,
   7-dic: la Londres "en tres" eran cinco, y "Lo que todavía no se puede"
   seguía nombrando la apertura). Todo nombre entre comillas invertidas con
   "_" del texto es del libro; toda lista con "|" cubre todos los nombres del
   libro que contienen su primer nombre; y lo que no se puede no nombra
   ningún parámetro que la app lee. */
test("PROFE.md: los nombres de apertura existen y las listas están completas", () => {
  const P = posicion;
  const profe = fs.readFileSync(new URL("../PROFE.md", import.meta.url), "utf8");
  const libro = JSON.parse(fs.readFileSync(new URL("../aperturas.json", import.meta.url), "utf8"));
  const nombres = Object.values(libro.nombres).map(n => n.replace(/^[A-E]\d\d /, ""));
  const grupos = [...profe.matchAll(/`([A-Z][\w':|-]*_[\w':|_-]*)`/g)].map(m => m[1].replace(/_/g, " ").split("|"));
  assert.ok(grupos.length >= 4, "no encontré los nombres de PROFE.md");
  for (const g of grupos) {
    for (const n of g) assert.ok(nombres.some(x => P.coincideApertura(x, [n])), `«${n}» no es un nombre del libro`);
    if (g.length > 1) for (const x of nombres.filter(x => x.includes(g[0].split(": ").pop())))
      assert.ok(P.coincideApertura(x, g), `la lista de «${g[0]}» deja afuera «${x}»`);
  }
  const noSe = (profe.split("## Lo que todavía no se puede")[1] || "").split("\n## ")[0];
  const pos = fs.readFileSync(new URL("../src/posicion.js", import.meta.url), "utf8");
  for (const p of [...pos.matchAll(/paramDelLink\([^,()]+,\s*"(\w+)"\)/g)].map(m => m[1]))
    assert.ok(!new RegExp("\\b" + p + "\\b", "i").test(noSe), `"Lo que todavía no se puede" nombra ${p}`);
});

/* v1.39, "Abrir desde el Compartir de chess.com": lo que manda chess.com y
   sus otras formas, contra literales */
test("lo compartido de chess.com: el número, los nombres y lo que no se reconoce", () => {
  const c = s => A.partidaCompartida(s);
  const t = x => "?text=" + encodeURIComponent(x);
  assert.equal(c(""), null, "sin nada compartido");
  assert.equal(c("?dev=1"), null, "otros parámetros no son compartir");
  assert.equal(c("?text=%20&url="), null, "vacío");
  const a = c(t("Observa esta partida de #chess: MewoneX vs pepe_99 - https://www.chess.com/live/game/123456789"));
  assert.deepEqual(a, { id: "123456789", nombres: ["MewoneX", "pepe_99"],
    texto: "Observa esta partida de #chess: MewoneX vs pepe_99 - https://www.ches…" });
  for (const [u, id] of [["https://www.chess.com/game/live/42", "42"], ["https://www.chess.com/game/daily/777", "777"],
                         ["https://www.chess.com/daily/game/888", "888"], ["https://www.chess.com/es/game/live/99?move=3", "99"],
                         ["chess.com/game/555", "555"], ["https://www.chess.com/analysis/game/live/31", "31"]])
    assert.equal(c("?url=" + encodeURIComponent(u)).id, id, u);
  assert.equal(c(t("https://www.chess.com/member/mewonex")).id, null, "un perfil no es una partida");
  assert.equal(c(t("mirá https://lichess.org/abc")).id, null);
  assert.deepEqual(c(t("mirá https://lichess.org/abc")).nombres, []);
  assert.equal(A.numeroDePartida("https://www.chess.com/game/live/123456789"), "123456789");
  assert.equal(A.numeroDePartida("https://www.chess.com/game/daily/5/"), "5");
});

/* v1.39 (revisor de UX): lo que se muestra según el entorno se prueba con
   la tabla entera, no condición por condición */
test("ofrecer instalar: la tabla entera de dedo, como app y la marca", () => {
  for (const dedo of [false, true]) for (const comoApp of [false, true]) for (const marca of [false, true])
    assert.equal(A.ofreceInstalar({ dedo, comoApp, marca }), dedo && !comoApp && !marca,
      JSON.stringify({ dedo, comoApp, marca }));
});

/* --- el sonido de una jugada (v1.40): Posiciones y la Partida eligen igual --- */
test("tipoDeSon: fin gana a jaque, jaque gana a comer", () => {
  /* mate del pastor: Qxf7# come y termina */
  const mate = new Chess();
  ["e4", "e5", "Bc4", "Nc6", "Qh5", "Nf6"].forEach(s => mate.move(s));
  const m = mate.move("Qxf7#");
  assert.equal(A.tipoDeSon(mate.fen(), !!m.captured), "fin");
  /* Bxf7+ come y da jaque: suena el jaque */
  const j = new Chess("r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 1");
  const b = j.move("Bxf7+");
  assert.equal(A.tipoDeSon(j.fen(), !!b.captured), "jaque");
  /* ahogado: termina sin mate */
  assert.equal(A.tipoDeSon("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1", false), "fin");
  assert.equal(A.tipoDeSon(new Chess().fen(), true), "comer");
  assert.equal(A.tipoDeSon(new Chess().fen(), false), "mover");
});

/* --- la barra en vivo (v1.41) --- */
test("lectorDelMotor: lo provisional sale con su profundidad, sin tanteos ni la segunda línea", () => {
  const l = A.lectorDelMotor();
  assert.deepEqual(l.info("info depth 9 seldepth 14 multipv 1 score cp 31 nodes 900 pv e2e4 e7e5"), { cp: 31, mate: null, prof: 9 });
  assert.equal(l.info("info depth 9 seldepth 14 multipv 2 score cp 12 pv d2d4"), undefined, "la segunda línea no es la cifra");
  assert.equal(l.info("info depth 10 seldepth 15 multipv 1 score cp 60 lowerbound pv e2e4"), undefined, "un tanteo no es la cifra");
  assert.equal(l.info("info depth 10 currmove e2e4 currmovenumber 1"), undefined);
  assert.deepEqual(l.info("info depth 10 seldepth 15 score mate -4 pv e2e4"), { cp: null, mate: -4, prof: 10 });
  /* lo que se guarda no cambia: la última línea manda, como siempre */
  assert.deepEqual(l.fin("bestmove e2e4"), { cp: null, mate: -4, mejor: "e2e4", segunda: { cp: 12, mate: null, mov: "d2d4" }, tercera: null });
});

test("barraProvisional: con la cifra final, la barra es la de la fila firme", () => {
  const pgn = '[White "a"]\n[Black "b"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7';
  const { jugadas, fens } = A.prepararPartida(pgn);
  const cifras = [{ cp: 30 }, { cp: -25 }, { cp: 41 }, { mate: 3 }, { mate: -2 }, { cp: -1200 },
                  { cp: 0 }, { mate: 7 }, { cp: 980 }, { mate: -1 }, { cp: 15 }];
  const evs = fens.map((_, i) => ({ cp: null, mate: null, ...cifras[i], mejor: "a2a3", segunda: null }));
  const { filas } = A.derivarFilas(jugadas, fens, evs, { pos: new Set(), nombres: {} }, 0, "critico");
  filas.forEach((f, i) => {
    const b = A.barraProvisional({ ...evs[i + 1], prof: 16 }, fens[i + 1]);
    assert.deepEqual([b.evalBlancas, b.mateDe, b.evalTexto], [f.evalBlancas, f.mateDe, f.evalTexto], f.san);
    assert.equal(A.llenadoBarra(b), A.llenadoBarra(f), f.san);
  });
});

test("motor: las cifras provisionales le llegan solo a quien las pidió", async () => {
  const { m, cifra } = motorDePrueba();
  Object.assign(cifra, { A: 111, B: 222 });
  const vistas = [];
  const [a, b] = await aTiempo(Promise.all([m.analizar("A", 16, false, undefined, undefined, q => vistas.push(q)),
                                            m.analizar("B", 16)]));
  assert.deepEqual([a.cp, b.cp], [111, 222]);
  assert.deepEqual(vistas, [{ cp: 111, mate: null, prof: 16 }]);
});

test("ladoVivo: en vivo el número no cruza la barra dentro de la franja 40-60", () => {
  assert.equal(A.ladoVivo(55, null), true, "la primera elige como siempre");
  assert.equal(A.ladoVivo(45, null), false);
  /* una posición pareja que cruza el cero: se queda */
  let lado = A.ladoVivo(A.winPct(12), null);
  for (const cp of [-5, 8, -30, 20, -60]) lado = A.ladoVivo(A.winPct(cp), lado);
  assert.equal(lado, true);
  /* sale de la franja: cambia */
  assert.equal(A.ladoVivo(A.winPct(-150), true), false);
  assert.equal(A.ladoVivo(A.winPct(150), false), true);
  assert.equal(A.ladoVivo(60, false), false, "el borde todavía es de la franja");
});

/* v1.44, "La última partida, sin pedirla": la tabla entera de cuándo se
   analiza sola, contra literales. Solo la más nueva del mes (por
   `end_time`, no por el orden del arreglo), tuya, de hace menos de 6 h, sin
   analizar y no de una variante rara; si la más nueva no corresponde, no se
   cae a una más vieja. */
test("la última partida que se analiza sola: cuál, y cuándo ninguna", () => {
  const AHORA = 1_800_000_000;
  const p = (id, hace, extra = {}) => ({ url: "https://www.chess.com/game/live/" + id, end_time: AHORA - hace,
    pgn: '[Event "x"]\n\n1. e4 e5 *', rules: "chess", white: { username: "yo" }, black: { username: "otro" }, ...extra });
  const elegir = (ps, o = {}) => {
    const g = A.ultimaParaAnalizar(ps, { esMia: x => x.white.username === "yo" || x.black.username === "yo",
      yaEsta: x => (o.hechas || []).includes(x.url), ahora: AHORA });
    return g && g.url.split("/").pop();
  };
  assert.equal(A.PLAZO_SOLA, 6 * 3600);
  assert.equal(elegir([p(1, 9000), p(2, 600)]), "2", "la más nueva, aunque venga primera la otra");
  assert.equal(elegir([p(2, 600), p(1, 9000)]), "2");
  assert.equal(elegir([p(1, 6 * 3600)]), "1", "justo en el plazo");
  assert.equal(elegir([p(1, 6 * 3600 + 1)]), null, "pasado el plazo");
  assert.equal(elegir([p(1, -60)]), null, "un end_time en el futuro (reloj corrido): no");
  assert.equal(elegir([p(1, 9000), p(2, 600)], { hechas: ["https://www.chess.com/game/live/2"] }), null,
    "la más nueva ya analizada: ninguna, no la de antes");
  assert.equal(elegir([p(1, 600, { white: { username: "a" }, black: { username: "b" } })]), null, "ajena");
  assert.equal(elegir([p(1, 600, { white: { username: "otro" }, black: { username: "yo" } })]), "1", "con negras");
  assert.equal(elegir([p(1, 600, { rules: "chess960" })]), null, "variante rara");
  assert.equal(elegir([p(1, 600, { end_time: undefined })]), null, "sin end_time");
  assert.equal(elegir([]), null);
  assert.equal(elegir(null), null);
});
/* LA NOTA DE CADA JUGADA (11-dic): se pega a la jugada de Juan con lo
   parcial del dictado, Deshacer la devuelve a la caja (también jugando con
   negras, donde Deshacer saca dos), y la planilla la pone en un renglón
   después de cerrar la fila, también si la partida arranca con negras. */
const notas = (() => {
  const src = fs.readFileSync(new URL("../src/posicion.js", import.meta.url), "utf8");
  const tomar = n => { const i = src.indexOf(`function ${n}(`); return src.slice(i, src.indexOf("\n}\n", i) + 2); };
  const motor = fs.readFileSync(new URL("../src/motor.js", import.meta.url), "utf8");
  return new Function("ctx", "let POS = null;\n" + motor.match(/^const sinHtml = .*$/m)[0] + "\n" +
    src.match(/^const DICT = .*$/m)[0] + "\n" + src.match(/^const juntarNota = .*$/m)[0] + "\n" +
    ["pararDictado", "pegarNota", "devolverNota", "vistaPos", "jugadasPos", "sanConNumero", "textoMirando"].map(tomar).join("\n") +
    "\nreturn { DICT, pegarNota, devolverNota, jugadasPos, vistaPos, textoMirando, poner: p => { POS = p; } };")();
})();
/* NAVEGAR LAS JUGADAS (etapa 4): la que se ve lleva `aca` y una sola;
   `mira` fuera de rango o en la última es la última; en el arranque,
   ninguna */
test("navegar las jugadas de Posiciones: qué se ve y qué se marca", () => {
  const ini = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const P = { inicial: ini, fens: [ini, "a", "b", "c"], sans: ["e4", "e5", "Nf3"], notas: [], notaAbierta: null, yo: "w", mira: null };
  notas.poner(P);
  const marcada = () => (notas.jugadasPos().match(/class="j aca"[^>]*>([^<]+)/) || [])[1] || null;
  assert.equal(marcada(), "Nf3", "en la última, la última");
  P.mira = 1; assert.equal(marcada(), "e4");
  assert.equal((notas.jugadasPos().match(/ aca/g) || []).length, 1, "una sola marcada");
  P.mira = 0; assert.equal(marcada(), null, "en el arranque, ninguna");
  P.mira = 3; assert.equal(marcada(), "Nf3", "mira en la última es la última");
  P.mira = 9; assert.equal(marcada(), "Nf3", "fuera de rango, la última");
  /* el subtítulo: la jugada que lleva a la vista, con su número y turno */
  const f = ["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
             "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2", "x"];
  const sa = ["e4", "e5", "Nf3"];
  assert.equal(notas.textoMirando(f, sa, 0), "La posición de arranque");
  assert.equal(notas.textoMirando(f, sa, 1), "Después de 1.e4");
  assert.equal(notas.textoMirando(f, sa, 2), "Después de 1…e5");
  assert.equal(notas.textoMirando(f, sa, 3), "", "en la última, nada");
  /* un link que arranca con negras en la 37 */
  assert.equal(notas.textoMirando(["8/8/8/4k3/8/8/4K3/8 b - - 0 37", "y", "z"], ["Kd5", "Kd3"], 1), "Después de 37…Kd5");
});
test("la nota de cada jugada: pegar, deshacer y la planilla", () => {
  const P = { inicial: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", fens: [], sans: [], notas: [], notaPend: "", notaEditando: true, notaAbierta: null, yo: "w" };
  notas.poner(P);
  P.notaPend = "salgo con el peón"; notas.DICT.parcial = "del rey";
  P.sans.push("e4"); notas.pegarNota(0);
  assert.equal(P.notas[0], "salgo con el peón del rey");
  assert.equal(P.notaPend, ""); assert.equal(P.notaEditando, false); assert.equal(notas.DICT.parcial, "");
  P.sans.push("e5", "Nf3"); P.notaPend = "  "; notas.pegarNota(2);
  assert.equal(P.notas[2], undefined, "sin texto no se pega nada");
  P.sans.push("Nc6", "Bc4"); P.notaPend = "a <f7>"; notas.pegarNota(4);
  const h = notas.jugadasPos();
  /* el renglón de la nota de e4 va después de e5 (cierra la fila), y el de Bc4 al final */
  assert.ok(h.indexOf("notaPlan\">salgo") > h.indexOf(">e5<"), h);
  assert.ok(h.endsWith('<span class="notaPlan">a &lt;f7&gt;</span>'), h);
  assert.equal((h.match(/class="glob"/g) || []).length, 2);
  /* Deshacer dejó 4 jugadas: la de Bc4 vuelve a la caja */
  P.sans.length = 4; notas.devolverNota(4);
  assert.equal(P.notaPend, "a <f7>"); assert.equal(P.notaEditando, true); assert.deepEqual(Object.keys(P.notas), ["0"]);
  /* con negras: arranca con negras, la nota de 1…e5 y su renglón al final */
  const N = { inicial: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1", fens: [], sans: ["e5"], notas: ["contesto simétrico"], notaPend: "", notaAbierta: null, yo: "b" };
  notas.poner(N);
  const hn = notas.jugadasPos();
  assert.match(hn, /1…<\/span><span class="j vacio"><\/span><span class="j" data-i="0" data-nota="1">e5/);
  assert.ok(hn.endsWith('<span class="notaPlan">contesto simétrico</span>'), hn);
  /* Deshacer con negras saca la de Juan y la del motor: vuelve la de Juan */
  N.sans.push("Nf3", "Nc6", "Bc4"); N.notas[2] = "desarrollo"; N.sans.length = 2; notas.devolverNota(2);
  assert.equal(N.notaPend, "desarrollo"); assert.equal(N.notas.length, 2);
});
/* LA PARTIDA EN CURSO SOBREVIVE A SALIR (15-dic): lo guardado vuelve a ser
   la misma partida (rejugada desde el arranque, como `moverPos`), con
   negras, la nota de la última jugada, la pendiente, el nivel y las marcas
   de Deshacer y Pista; lo roto no levanta nada. */
const sigue = (() => {
  const src = fs.readFileSync(new URL("../src/posicion.js", import.meta.url), "utf8");
  const tomar = n => { const i = src.indexOf(`function ${n}(`); return src.slice(i, src.indexOf("\n}\n", i) + 2); };
  return new Function("Chess", RIVAL + ["problemaDelFen", "datosSigue", "posDeDatos", "relojDeDatos"].map(tomar).join("\n") +
    "\nreturn { datosSigue, posDeDatos };")(Chess);
})();
/* ABANDONAR (etapa 4, 26-dic): perdida con la jugada en que se dejó, el
   tablero cerrado (no se mueve, el motor no contesta), el PGN con el
   resultado del rival según el color, el texto del profe en primera
   persona y el objetivo juzgado como perdido. Con negras y a mitad de un
   ejercicio con objetivo, que es donde pesa. */
test("Posiciones: abandonar termina la partida como perdida (26-dic)", () => {
  const F = "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 5 4";
  for (const yo of ["w", "b"]) {
    const c = new Chess(F), ucis = [], fens = [F], sans = [];
    for (const san of ["Bc5", "d3", "d6"]) { const m = c.move(san); ucis.push(m.from + m.to); sans.push(m.san); fens.push(c.fen()); }
    posicion.poner({ inicial: F, fens, sans, ucis, yo, yo0: yo, nivel0: 4, desde: null, error: null, cambios: [], objetivo: "tablas", objYo: yo, abandono: 6 });
    const fin = posicion.finPos();
    assert.deepEqual([fin.gano, fin.titulo, fin.sub], [false, "Perdiste", "Abandonaste en la jugada 6"], yo);
    assert.equal(posicion.juegoPos().game_over(), true, "el tablero queda cerrado");
    assert.match(posicion.pgnDePos("Yo"), new RegExp(`\\[Result "${yo === "w" ? "0-1" : "1-0"}"\\]`), yo);
    posicion.medido(F, "parejo");
    const t = posicion.textoProfe("u");
    assert.match(t, /Resultado: Perdí \(abandoné en la jugada 6\)\. Objetivo: tablas/, yo);
    assert.doesNotMatch(t, /abandonaste/i, "para el profe, en primera persona");
    assert.equal(posicion.veredictoObjetivo("tablas", fin, "parejo"), "El motor la veía pareja.");
    /* sin abandono, la misma partida sigue */
    posicion.posActual().abandono = null;
    assert.equal(posicion.finPos(), null);
    assert.equal(posicion.juegoPos().game_over(), false);
    assert.match(posicion.pgnDePos("Yo"), /\[Result "\*"\]/);
  }
  /* se guarda y se levanta (recargar con la partida abandonada la deja así) */
  const d = sigue.datosSigue({ inicial: F, fens: [F], sans: [], ucis: [], yo: "w", abandono: 6 }, 4, "poca");
  assert.equal(sigue.posDeDatos(JSON.parse(JSON.stringify(d))).pos.abandono, 6);
  assert.equal(sigue.posDeDatos({ ...d, abandono: "x" }).pos.abandono, null);
});
test("la partida en curso se guarda y se levanta igual (15-dic)", () => {
  /* con negras, desde una posición del profe con objetivo y apertura */
  const F = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";
  const P = { inicial: F, fens: [F], sans: [], ucis: [], yo: "b", yo0: "w", objYo: "b", nivel0: 3, nivelMin: 2, maiaMin: 900, alFin: { rival: 900, variedad: "no" }, variedad0: "mucha",
    objetivo: "tablas", ap: { nombres: ["Sicilian Defense"], linea: null, link: "&apertura=Sicilian_Defense" }, clave: "k|tablas|b|x",
    anotado: false, deshizo: true, conPista: true, conCritico: true, pistas: [{ clave: "c", num: 2, paso: 1 }], cambios: ["en la jugada 2 pasé a negras"],
    notas: [], notaPend: "  quiero el centro", url: "/analizador-ajedrez/#fen=x" };
  const c = new Chess(F);
  for (const san of ["c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6"]) {
    const m = c.move(san);
    P.fens.push(c.fen()); P.sans.push(m.san); P.ucis.push(m.from + m.to + (m.promotion || ""));
  }
  P.notas[0] = "la siciliana"; P.notas[8] = "la Najdorf, que el profe pidió";
  /* por JSON, como pasa por localStorage (las notas salteadas quedan null) */
  const d = JSON.parse(JSON.stringify(sigue.datosSigue(P, 2, "poca")));
  const r = sigue.posDeDatos(d);
  assert.ok(r, "se levanta");
  assert.equal(r.nivel, 2); assert.equal(r.variedad, "poca");
  const L = r.pos;
  assert.deepEqual(L.fens, P.fens); assert.deepEqual(L.sans, P.sans); assert.deepEqual(L.ucis, P.ucis);
  assert.equal(L.inicial, F);
  for (const k of ["yo", "yo0", "objYo", "nivel0", "nivelMin", "maiaMin", "alFin", "variedad0", "objetivo", "clave", "anotado", "deshizo", "conPista", "conCritico", "url", "notaPend"])
    assert.deepEqual(L[k], P[k], k);
  assert.deepEqual(L.ap, P.ap); assert.deepEqual(L.pistas, P.pistas); assert.deepEqual(L.cambios, P.cambios);
  /* la nota de la última jugada de Juan y la que no tiene: como antes */
  assert.equal(L.notas[8], "la Najdorf, que el profe pidió"); assert.equal(L.notas[0], "la siciliana");
  assert.ok(!L.notas[1] && !L.notas[4]);
  /* la pendiente vuelve con la caja abierta; lo de la pantalla, cerrado */
  assert.equal(L.notaEditando, true); assert.equal(L.desde, null); assert.equal(L.pista, null); assert.equal(L.notaAbierta, null);
  /* la coronación vuelve a la misma pieza (la que no es dama también) */
  const G = "8/1P6/8/8/8/8/6k1/K7 w - - 0 1";
  const pc = sigue.posDeDatos({ ...d, inicial: G, ucis: ["b7b8n"], yo: "w", notas: [], notaPend: "" });
  assert.equal(pc.pos.sans[0], "b8=N"); assert.equal(pc.pos.notaEditando, false);
  /* lo roto no levanta nada: ni una partida a medias */
  assert.equal(sigue.posDeDatos({ ...d, ucis: [...d.ucis, "a1a8"] }), null, "una jugada que no entra");
  assert.equal(sigue.posDeDatos({ ...d, inicial: "8/8/8/8/8/8/8/8 w - - 0 1" }), null, "sin reyes");
  assert.equal(sigue.posDeDatos({ ...d, yo: "x" }), null);
  assert.equal(sigue.posDeDatos({ ...d, v: 2 }), null);
  assert.equal(sigue.posDeDatos(null), null);
  /* un nivel fuera de rango no se usa: queda el de la app */
  assert.equal(sigue.posDeDatos({ ...d, nivel: 9 }).nivel, null);
  /* contra Maia (v1.58): el rival vuelve entero, y uno que no existe no */
  const pm = sigue.posDeDatos({ ...d, nivel: 1000, nivel0: 800, nivelMin: null, maiaMin: 800, alFin: { rival: 9, variedad: "no" } });
  assert.deepEqual([pm.nivel, pm.pos.nivel0, pm.pos.nivelMin, pm.pos.maiaMin, pm.pos.alFin], [1000, 800, null, 800, null]);
  assert.equal(sigue.posDeDatos({ ...d, nivel: 300 }).nivel, null);
  /* el momento crítico apagado vuelve apagado (v1.54: es de cada partida) */
  assert.equal(sigue.posDeDatos({ ...d, conCritico: false }).pos.conCritico, false);
  assert.equal(sigue.posDeDatos({ ...d, conCritico: undefined }).pos.conCritico, false, "lo guardado antes de la v1.54");
  /* sin jugadas: se levanta (su fila no la muestra a medias hasta la primera) */
  assert.equal(sigue.posDeDatos({ ...d, ucis: [], notas: [] }).pos.fens.length, 1);
});

/* --- "acá se te fue" (v1.51, criterio del revisor de ajedrez, 17-dic) ---
   Curvas escritas a mano, en peones desde las blancas, una por patrón. Cada
   fila: turno, evalBlancas (centipeones, después de la jugada), caida (puntos
   de victoria del que movió) y cat. La caída se calcula con `caidaDe`. */
function curva(evs, { arranca = "w", franja = 0.2, cats = {} } = {}) {
  const filas = [];
  let antes = (arranca === "w" ? franja : -franja) * 100, turno = arranca;
  evs.forEach((p, i) => {
    const despues = p * 100;
    filas.push({ turno, evalBlancas: despues, caida: A.caidaDe(antes, despues, turno),
                 cat: cats[i] || "mejor", franja: i === 0 ? franja : 0 });
    antes = despues; turno = turno === "w" ? "b" : "w";
  });
  return filas;
}
test("seTeFue: la mayor caída entre la última vez bien y la perdida, no la que cruza el -1", () => {
  /* Juan con blancas: ruido alrededor de -1 (como la partida 8) y después el error grave */
  const f = curva([0.1, -0.99, -1.04, -1.0, -1.2, -1.1, -10, -10], { cats: { 6: "grave" } });
  assert.equal(A.seTeFue(f, "w", true), 6);
});
test("seTeFue: la jugada de Juan que cruza el -1 siendo la mejor no es la marca", () => {
  /* la 2 cruza el -1 (de -0,5 a -1,1) y es la mejor; el golpe es la 6 */
  const f = curva([0.1, -0.5, -1.1, -1.1, -1.4, -1.4, -5.5, -5.5], { cats: { 2: "mejor", 6: "grave" } });
  assert.equal(A.seTeFue(f, "w", true), 6);
});
/* Cada regla del criterio, donde su atajo da otra cosa (revisor de ajedrez,
   v1.51: con el código mutado, estas cinco seguían en verde) */
test("seTeFue: cada regla, probada donde su atajo difiere", () => {
  assert.equal(A.seTeFue(curva([0.1, -0.5, -1.5, -1.5], { cats: { 2: "grave" } }), "w", true), -1,
    "termina entre -2 y -1: no se perdió en el tablero");
  const caida = curva([3, 3, -1.5, -1.5, -8, -8], { cats: { 2: "grave", 4: "grave" } });
  caida[2].perdida = 4.5; caida[4].perdida = 6.5;
  assert.equal(A.seTeFue(caida, "w", true), 2, "la mayor caída en puntos de victoria, no la mayor pérdida en peones");
  assert.equal(A.seTeFue(curva([-0.9, -6, -6, -1.5, -4, -4], { cats: { 3: "grave", 4: "error" } }), "w", true), 4,
    "solo las jugadas de Juan: el error del rival adentro de la ventana no cuenta");
  assert.equal(A.seTeFue(curva([-0.5, -2.2, -2.9, -2.9, -9, -9], { cats: { 2: "error", 4: "grave" } }), "w", true), 4,
    "entre -2 y -3 la ventana sigue: corta en -3");
  const empate = curva([0.1, -0.5, -2, -2, -6, -6], { cats: { 2: "error", 4: "grave" } });
  empate[2].caida = 20; empate[4].caida = 20;
  assert.equal(A.seTeFue(empate, "w", true), 2, "si empatan, la primera");
});
test("seTeFue: si se recupera y se vuelve a ir, cuenta la última caída", () => {
  /* Juan con negras (evalBlancas positivas = mal para Juan) */
  const f = curva([0.2, 2.5, 0.3, 0.7, 0.7, 2.2, 1.9, 3.1, 3.1, 6], { cats: { 1: "grave", 5: "error", 7: "imprecision" } });
  assert.equal(A.seTeFue(f, "b", true), 5, "la caída de la jugada 1 se recuperó");
});
test("seTeFue: un rebote del rival por encima de -2 no corta la ventana", () => {
  /* -1 → -3,2 (error), el rival devuelve → -1,5, y Juan suelta un mate */
  const f = curva([-0.2, -0.9, -3.2, -1.5, -10, -10], { cats: { 2: "error", 4: "grave" } });
  assert.equal(A.seTeFue(f, "w", true), 4);
});
test("seTeFue: una partida desde FEN donde empiezan las negras", () => {
  const f = curva([0.3, 0.3, 4, 4, 6], { arranca: "b", franja: 0.3, cats: { 2: "grave" } });
  assert.equal(f[2].turno, "b");
  assert.equal(A.seTeFue(f, "b", true), 2);
});
test("seTeFue: sin marca cuando no corresponde", () => {
  const perdida = curva([0.1, -0.5, -6, -6], { cats: { 2: "grave" } });
  assert.equal(A.seTeFue(perdida, "w", true), 2, "la base: se marca");
  assert.equal(A.seTeFue(perdida, "w", false), -1, "si no la perdió");
  assert.equal(A.seTeFue(perdida, null, true), -1, "sin lado");
  assert.equal(A.seTeFue(perdida, "b", true), -1, "del otro lado la ganó");
  const tiempo = curva([0.1, -0.5, -1, -1], { cats: { 2: "imprecision" } });
  assert.equal(A.seTeFue(tiempo, "w", true), -1, "perdida por tiempo en -1: no se perdió en el tablero");
  const poco = curva([-0.6, -0.6, -1.4, -1.4, -2.1, -2.1, -3.1, -3.1], { cats: { 0: "imprecision", 2: "imprecision", 4: "imprecision", 6: "imprecision" } });
  assert.equal(A.seTeFue(poco, "w", true), -1, "se fue de a poco: sin una jugada a quien culpar");
  const nunca = curva([-2, -2.5, -3, -6], { franja: -1.5, cats: { 2: "grave" } });
  assert.equal(A.seTeFue(nunca, "w", true), -1, "nunca estuvo bien");
  const falta = perdida.map((x, i) => i === 1 ? { ...x, evalBlancas: undefined } : x);
  assert.equal(A.seTeFue(falta, "w", true), -1, "con una evaluación faltante, nada");
  assert.equal(A.seTeFue([], "w", true), -1);
});

/* --- el momento crítico de Posiciones (v1.52; criterio del revisor de ajedrez) --- */
const ctxC = (o = {}) => ({ legales: 20, deLibro: false, esRecaptura: false, k: 10, momentos: [], yaVisto: false, pistaPedida: false, ...o });
test("momentoCritico: frena con la única y con el mate a la vista", () => {
  /* 38.Qd7+ mate en 3; la segunda, Qh3, +554 a profundidad 18: solo la regla del mate */
  assert.equal(A.momentoCritico({ mate: 3, segunda: { cp: 554 } }, ctxC()), true);
  /* 28...exf3+ la intermedia (+289) contra la recaptura fxe6 (-133) */
  assert.equal(A.momentoCritico({ cp: 289, segunda: { cp: -133 } }, ctxC()), true);
  /* 19.Nd2, la única que no pierde (+56 contra Bxf7+ -361) */
  assert.equal(A.momentoCritico({ cp: 56, segunda: { cp: -361 } }, ctxC()), true);
});
test("momentoCritico: no frena en la recaptura, perdida, ganada de dos maneras, libro ni con una sola legal", () => {
  assert.equal(A.momentoCritico({ cp: 50, segunda: { cp: -314 } }, ctxC({ esRecaptura: true })), false);
  assert.equal(A.momentoCritico({ cp: -387, segunda: { cp: -893 } }, ctxC()), false);
  assert.equal(A.momentoCritico({ cp: 279, segunda: { cp: -180 } }, ctxC({ deLibro: true })), false);
  /* el hueco en probabilidad y no en centipeones: 170 cp son 12,99 puntos acá */
  assert.equal(A.momentoCritico({ cp: -150, segunda: { cp: -320 } }, ctxC()), false);
  /* mate en 5 no está a la vista, y la segunda ya gana */
  assert.equal(A.momentoCritico({ mate: 5, segunda: { cp: 250 } }, ctxC()), false);
  assert.equal(A.momentoCritico({ mate: 2, segunda: { mate: 4 } }, ctxC()), false);
  assert.equal(A.momentoCritico({ mate: 2, segunda: { cp: 0 } }, ctxC({ legales: 1 })), false);
  assert.equal(A.momentoCritico({ cp: 56 }, ctxC()), false);
  assert.equal(A.momentoCritico({ cp: 56, segunda: { cp: -361 } }, ctxC({ yaVisto: true })), false);
  assert.equal(A.momentoCritico({ cp: 56, segunda: { cp: -361 } }, ctxC({ pistaPedida: true })), false);
});
test("momentoCritico: como mucho dos por línea, separados por tres jugadas", () => {
  const r = { cp: 56, segunda: { cp: -361 } };
  assert.equal(A.momentoCritico(r, ctxC({ k: 10, momentos: [8] })), false);
  assert.equal(A.momentoCritico(r, ctxC({ k: 10, momentos: [7] })), true);
  assert.equal(A.momentoCritico(r, ctxC({ k: 10, momentos: [1, 5] })), false);
  /* el mate en 3, 2, 1 frena una sola vez */
  assert.equal(A.momentoCritico({ mate: 2, segunda: { cp: 300 } }, ctxC({ k: 11, momentos: [10] })), false);
});
test("esRecapturaDe: la misma de la tarjeta, mirada sobre la mejor del motor", () => {
  /* 28.Qxe6 comió la dama: exf3+ no retoma, fxe6 sí */
  const f = "2r1nrk1/1p1n1pp1/1bp1Q2p/p3p3/P2Pp2P/N1P1BBP1/1P3PK1/3R3R b - - 0 28";
  const ant = { to: "e6", captured: "q" };
  assert.equal(A.esRecapturaDe(ant, new Chess(f).move("exf3+")), false);
  assert.equal(A.esRecapturaDe(ant, new Chess(f).move("fxe6")), true);
  /* ...Nxd4 comió un caballo: Qxd4 retoma */
  const g = "r1bqk1nr/ppp1bppp/3p4/8/P2nP3/2N5/1PP2PPP/R1BQKB1R w KQkq - 0 7";
  assert.equal(A.esRecapturaDe({ to: "d4", captured: "n" }, new Chess(g).move("Qxd4")), true);
  assert.equal(A.esRecapturaDe(null, new Chess(g).move("Qxd4")), false);
});
test("momentoCritico: el orden entre reglas, el signo del mate y cada corte con su vecino (revisor de ajedrez, v1.52)", () => {
  /* a Juan le dan mate: no frena */
  assert.equal(A.momentoCritico({ mate: -2, segunda: { cp: -50 } }, ctxC()), false);
  /* Rxe8# retomando después de ...Qxe8 (4B2k/6pp/8/4q3/8/8/5PPP/4R1K1 b, e5e8): el mate va antes que la recaptura */
  assert.equal(A.momentoCritico({ mate: 1, segunda: { cp: -80 } }, ctxC({ esRecaptura: true })), true);
  /* la segunda es un mate EN CONTRA: la mejor sigue siendo la única */
  assert.equal(A.momentoCritico({ mate: 2, segunda: { mate: -3 } }, ctxC()), true);
  /* la partida decidida, en el corte exacto y al lado */
  assert.equal(A.momentoCritico({ cp: -300, segunda: { cp: -650 } }, ctxC()), false);
  assert.equal(A.momentoCritico({ cp: -299, segunda: { cp: -650 } }, ctxC()), true);
  assert.equal(A.momentoCritico({ cp: 600, segunda: { cp: 200 } }, ctxC()), false);
  assert.equal(A.momentoCritico({ cp: 600, segunda: { cp: 199 } }, ctxC()), true);
});

/* "TRAE X" CONTRA EL TEXTO DEL PGN, EN UNA TABLA (prevención del revisor de
   ajedrez, v1.23.1; va con el arreglo de la daily, v1.53): el estado de
   "Pensó" de cada PGN se compara con una cuenta independiente sobre el
   texto crudo, no con el mismo código. */
test("Pensó, sin reloj para restar: lo que dice sale del texto del PGN (v1.53)", () => {
  const cuenta = pgn => {
    const clk = /\[%clk\s+\d/.test(pgn);
    const tc = (/\[TimeControl "([^"]*)"\]/.exec(pgn) || [])[1];
    const legible = tc != null && tc !== "-" && !tc.includes("/") && /^\d+(\+\d+)?$/.test(tc) && +tc.split("+")[0] > 0;
    if (clk && legible) return "reloj";
    if (!clk) return "sin reloj";
    return /^1\/\d+$/.test(tc || "") ? "diaria" : "sin medir";
  };
  const estado = p => A.tieneReloj(p) ? "reloj" : A.sinRelojDice(p);
  const armar = (tc, clk) => '[White "a"]\n[Black "b"]\n' + (tc == null ? "" : `[TimeControl "${tc}"]\n`) + "\n1. e4 " +
    (clk ? "{[%clk 0:02:59]} " : "") + "e5 " + (clk ? "{[%clk 0:02:58]} " : "") + "2. Nf3 " + (clk ? "{[%clk 0:02:50]}" : "");
  const casos = [
    [armar("1/259200", true), "diaria"], [armar("-", true), "sin medir"], [armar(null, true), "sin medir"],
    [armar("40/7200:3600", true), "sin medir"], [armar("0+1", true), "sin medir"], [armar("180", true), "reloj"],
    [armar("180+2", false), "sin reloj"], [armar("1/86400", false), "sin reloj"],
    ['[White "a"]\n[Black "b"]\n[TimeControl "180"]\n\n1. e4 {[%clk ::]} e5 {[%clk ::]}', "sin reloj"],
  ];
  for (const f of fs.readdirSync(new URL(".", import.meta.url)).filter(f => f.endsWith(".pgn")))
    casos.push([fs.readFileSync(new URL(f, import.meta.url), "utf8"), null]);
  for (const [pgn, esperado] of casos) {
    const e = estado(A.prepararPartida(pgn));
    assert.equal(e, cuenta(pgn), pgn.slice(0, 80));
    if (esperado) assert.equal(e, esperado, pgn.slice(0, 80));
  }
});

/* EL EXPLORADOR CON TUS PARTIDAS (v1.55): las jugadas que lee de un PGN
   son las mismas que las de chess.js, en cada PGN de prueba (comentarios,
   reloj, coronación, enroque); y el árbol suma bien las tablas como ½ */
test("sansDelPgn lee las mismas jugadas que chess.js, cortadas en el tope", () => {
  for (const f of fs.readdirSync(new URL(".", import.meta.url)).filter(f => f.endsWith(".pgn"))) {
    const pgn = fs.readFileSync(new URL(f, import.meta.url), "utf8");
    const c = new Chess(); c.load_pgn(pgn, { sloppy: true });
    const todas = c.history();
    assert.deepEqual(A.sansDelPgn(pgn, 999), todas, f);
    assert.deepEqual(A.sansDelPgn(pgn), todas.slice(0, A.PLIES_EXPLORADOR), f);
  }
  assert.deepEqual(A.sansDelPgn('[Event "x"]\n\n1. e4 {[%clk 0:03:00]} 1... e5 2. Nf3?! (2. f4 exf4) 2... Nc6 $1 3. O-O-O+ 1-0'),
    ["e4", "e5", "Nf3", "Nc6", "O-O-O+"]);
  assert.deepEqual(A.sansDelPgn("1. e4 e5 2. Qh5 cualquiera 3. Bc4"), ["e4", "e5", "Qh5"]);
  assert.deepEqual(A.sansDelPgn("1. e8=Q+ exd8=N#"), ["e8=Q+", "exd8=N#"]);
});
test("arbolMio: una fila por jugada, la más jugada arriba, tablas como ½", () => {
  const p = (s, puntos) => ({ sans: s.split(" "), puntos });
  const ps = [p("e4 c5 Nf3", 1), p("e4 c5 Nc3", 0.5), p("e4 e5 Nf3", 0), p("e4 c5", 1), p("d4 d5", 1)];
  const r0 = A.arbolMio(ps, []);
  assert.deepEqual(r0.filas.map(f => [f.san, f.n, f.puntos]), [["e4", 4, 2.5], ["d4", 1, 1]]);
  assert.equal(r0.total, 5);
  /* a mano y con una de cada (revisor de ajedrez, v1.59: el mutante que
     contaba la perdida como tablas pasaba, porque en ["e4","c5"] no hay
     ninguna perdida) */
  assert.deepEqual({ gane: r0.gane, empate: r0.empate, perdi: r0.perdi }, { gane: 3, empate: 1, perdi: 1 });
  const r = A.arbolMio(ps, ["e4", "c5"]);
  assert.deepEqual({ total: r.total, puntos: r.puntos, terminaron: r.terminaron }, { total: 3, puntos: 2.5, terminaron: 1 });
  assert.deepEqual(r.filas.map(f => [f.san, f.n, f.gane, f.empate, f.perdi]), [["Nf3", 1, 1, 0, 0], ["Nc3", 1, 0, 1, 0]]);
  assert.equal(A.arbolMio(ps, ["c4"]).total, 0);
  assert.equal(A.finExpl(r, true, "blancas"), "1 partida terminó acá.", "con filas, la que terminó ahí se nombra");
  assert.equal(A.finExpl(A.arbolMio(ps, ["e4", "c5", "Nf3"]), true, "blancas"), "Ninguna partida tuya siguió desde acá.");
  assert.equal(A.finExpl(r0, false, "negras"), "Todavía no hay partidas tuyas con negras.");
  assert.equal(A.finExpl(r0, true, "blancas"), "");
  assert.equal(A.finExpl(A.arbolMio(ps, ["c4"]), true, "blancas"), "", "por una de la gente: lo dice el subtítulo, no se repite");
  assert.deepEqual({ gane: r.gane, empate: r.empate, perdi: r.perdi }, { gane: 2, empate: 1, perdi: 0 }, "los totales cuentan también la que terminó ahí");
  assert.deepEqual([[0, 1], [8.5, 14], [1, 1], [0.5, 1], [2, 3], [0, 0]].map(([p, n]) => T.pctPuntos(p, n)),
    ["0\u00a0%", "61\u00a0%", "100\u00a0%", "50\u00a0%", "67\u00a0%", ""]);
  assert.equal(T.pctPuntos(199.5, 200), ">99\u00a0%", "como todo porcentaje: no dice 100 si no las ganó todas");
});

/* LO QUE VIO EL REVISOR DE AJEDREZ EN LA v1.55, con las partidas reales
   de MewoneX: qué partida entra y con cuántos puntos (una sola función,
   valores escritos a mano), el tope que no es un final, y el título que
   nunca es "Variante normal" solo */
test("partidaExpl: qué partida entra al explorador y con cuántos puntos", () => {
  const pgn = '[Event "x"]\n\n1. e4 e5 2. Nf3 Nc6 1-0';
  const g = (w, b, extra = {}) => Object.assign({ rules: "chess", pgn,
    white: { username: "MewoneX", result: w }, black: { username: "otro", result: b } }, extra);
  const casos = [
    [g("win", "checkmated"), 1], [g("win", "timeout"), 1], [g("win", "resigned"), 1], [g("win", "abandoned"), 1],
    [g("checkmated", "win"), 0], [g("timeout", "win"), 0], [g("resigned", "win"), 0], [g("abandoned", "win"), 0],
    [g("timevsinsufficient", "timevsinsufficient"), 0.5], [g("stalemate", "stalemate"), 0.5],
    [g("repetition", "repetition"), 0.5], [g("insufficient", "insufficient"), 0.5], [g("agreed", "agreed"), 0.5],
  ];
  for (const [p, puntos] of casos) assert.equal(T.partidaExpl(p, "mewonex").puntos, puntos, p.white.result);
  assert.equal(T.partidaExpl(g("win", "resigned"), "MEWONEX").lado, "w");
  assert.equal(T.partidaExpl(g("win", "resigned"), "nadie"), null, "ajena");
  assert.equal(T.partidaExpl(g("win", "resigned", { rules: "chess960" }), "mewonex"), null, "960");
  assert.equal(T.partidaExpl(g("win", "resigned", { initial_setup: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/2BQKBNR w Kkq -" }), "mewonex"), null, "con ventaja");
  assert.ok(T.partidaExpl(g("win", "resigned", { initial_setup: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -" }), "mewonex"), "desde la inicial");
  assert.equal(T.partidaExpl(g("win", "resigned", { pgn: '[SetUp "1"]\n[FEN "8/8/8/8/8/8/8/K6k w - - 0 1"]\n\n1. Kb1 1-0' }), "mewonex"), null, "SetUp");
  assert.equal(T.partidaExpl(g("win", "resigned", { pgn: '[Event "x"]\n\n1-0' }), "mewonex"), null, "sin jugadas");
  assert.deepEqual(A.sansDelPgn("1. e4 e5 2. Nf3 (2. f4 (2. d4 exd4) exf4) 2... Nc6"), ["e4", "e5", "Nf3", "Nc6"]);
});
test("el explorador: el tope no es un final, y en ningún nodo total ≠ filas + terminaron + cortadas", () => {
  const lote = [];
  for (const f of fs.readdirSync(new URL(".", import.meta.url)).filter(f => f.endsWith(".pgn"))) {
    const pgn = fs.readFileSync(new URL(f, import.meta.url), "utf8");
    /* resultados mezclados (revisor de ajedrez, v1.59): con todas ganadas,
       un mutante que cambia perdidas por tablas no se ve en ningún nodo */
    const k = lote.length % 3, res = [["win", "resigned"], ["agreed", "agreed"], ["resigned", "win"]][k];
    const p = T.partidaExpl({ rules: "chess", pgn, white: { username: "yo", result: res[0] }, black: { username: "el", result: res[1] } }, "yo");
    if (p) lote.push(Object.assign(p, { largo: A.sansDelPgn(pgn, 999).length }));
  }
  assert.ok(lote.some(p => p.sigue), "ninguna partida de prueba pasa del tope");
  assert.ok(new Set(lote.map(p => p.puntos)).size === 3, "el lote no mezcla ganadas, tablas y perdidas");
  const recorrer = camino => {
    const a = A.arbolMio(lote, camino);
    assert.equal(a.total, a.filas.reduce((x, f) => x + f.n, 0) + a.terminaron + a.cortadas, camino.join(" "));
    const ahi = lote.filter(p => p.sans.length === camino.length && camino.every((s, i) => p.sans[i] === s));
    assert.equal(a.terminaron, ahi.filter(p => p.largo === camino.length).length, "terminaron de verdad en " + camino.join(" "));
    /* el resumen de arriba (v1.59) sale de las mismas cuentas */
    assert.equal(a.gane + a.empate + a.perdi, a.total, "ganadas + tablas + perdidas en " + camino.join(" "));
    assert.equal(a.puntos, a.gane + a.empate / 2, "puntos en " + camino.join(" "));
    /* lo que el resumen cuenta y la tabla no, lo dice el renglón de abajo
       (revisor de ajedrez, v1.59: 3.Qxe5+ y el rival abandonó) */
    if (a.terminaron && a.filas.length) assert.match(A.finExpl(a, true, "blancas"), new RegExp(`^${a.terminaron} partidas? termin(ó|aron) acá`), camino.join(" "));
    for (const f of a.filas) recorrer(camino.concat(f.san));
  };
  recorrer([]);
});
test("el título del explorador nunca es «Variante normal» ni «Línea principal» solo", () => {
  const d = JSON.parse(fs.readFileSync(new URL("../aperturas.json", import.meta.url), "utf8"));
  let malos = 0;
  for (const k of Object.keys(d.nombres)) {
    const ap = A.aperturaHastaAca([k], d.nombres);
    if (ap && /^(variante normal|línea principal)$/i.test(ap.nombre)) malos++;
  }
  assert.equal(malos, 0);
});

/* --- los colores de la jugada escrita, contra sus vecinos (v1.56) --- */
test("las jugadas escritas pasan 4,5 y no se juntan con sus vecinas", () => {
  /* Revisor de UX, v1.56 (causa B): el arreglo de contraste aclaró cada
     color midiéndolo contra su fondo y no contra sus vecinos, y el grave
     quedó del salmón de la omisión y la forzada del gris del rival. Lee los
     tokens de `estilos.css` (con `color-mix` en srgb) y exige, para la
     tira (`--fondo`) y la planilla (`--superficie`): cada color de jugada
     (`--ct-X`, o `--c-X` si no tiene) a 4,5 o más de su fondo, y entre dos
     categorías, o una contra el rival, una distancia ΔE76 de al menos la
     menor entre 12 y la que tenían los `--c-` con el rival viejo
     (`--tenue` a .55). Atrapa todo aclarado futuro, el tema claro y un
     `--rival` que suba. */
  const css = fs.readFileSync(new URL("../src/estilos.css", import.meta.url), "utf8");
  const raiz = css.slice(css.indexOf(":root {"), css.indexOf("\n  }", css.indexOf(":root {")));
  const tok = {};
  for (const m of raiz.matchAll(/(--[\w-]+):\s*([^;]+);/g)) tok[m[1]] = m[2].trim();
  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const val = s => {
    s = s.trim();
    if (s.startsWith("#")) return hex(s);
    let m = s.match(/^var\((--[\w-]+)\)$/); if (m) return val(tok[m[1]]);
    m = s.match(/^color-mix\(in srgb, (.+) (\d+)%, (.+)\)$/);
    if (m) { const a = val(m[1]), b = val(m[3]), p = +m[2] / 100; return a.map((v, i) => v * p + b[i] * (1 - p)); }
    throw new Error("no sé leer " + s);
  };
  const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  const lum = c => { const [r, g, b] = c.map(lin); return .2126 * r + .7152 * g + .0722 * b; };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const lab = c => {
    const [r, g, b] = c.map(lin);
    const f = t => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116;
    const X = f((.4124 * r + .3576 * g + .1805 * b) / .95047), Y = f(.2126 * r + .7152 * g + .0722 * b), Z = f((.0193 * r + .1192 * g + .9505 * b) / 1.08883);
    return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
  };
  const dE = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
  const cats = Object.keys(tok).filter(k => k.startsWith("--c-")).map(k => k.slice(4));
  assert.ok(cats.length >= 11, "encontré las categorías");
  const fondos = { tira: [val("var(--fondo)"), 80], planilla: [val("var(--superficie)"), 88] };
  const reglas = css.match(/\.tira \{ --rival: color-mix\(in srgb, var\(--tenue\) (\d+)%, var\(--fondo\)\); \}/);
  const reglasP = css.match(/\.jugadas \{ --rival: color-mix\(in srgb, var\(--tenue\) (\d+)%, var\(--superficie\)\); \}/);
  assert.ok(reglas && reglasP, "encontré el --rival de la tira y de la planilla");
  fondos.tira[1] = +reglas[1]; fondos.planilla[1] = +reglasP[1];
  const malas = [];
  for (const [donde, [bg, pr]] of Object.entries(fondos)) {
    const mix = (c, p) => c.map((v, i) => v * p + bg[i] * (1 - p));
    const tenue = val("var(--tenue)");
    const color = { rival: mix(tenue, pr / 100) }, viejo = { rival: mix(tenue, .55) };
    for (const k of cats) { color[k] = val(tok["--ct-" + k] || tok["--c-" + k]); viejo[k] = val(tok["--c-" + k]); }
    for (const k of [...cats, "rival"]) if (cr(color[k], bg) < 4.5) malas.push(`${donde}: ${k} ${cr(color[k], bg).toFixed(2)} contra su fondo`);
    const todos = [...cats, "rival"];
    for (let i = 0; i < todos.length; i++) for (let j = i + 1; j < todos.length; j++) {
      const a = todos[i], b = todos[j];
      const pide = Math.min(12, dE(viejo[a], viejo[b])) - .5;
      const d = dE(color[a], color[b]);
      if (d < pide) malas.push(`${donde}: ${a} y ${b} a ΔE ${d.toFixed(1)} (pide ${pide.toFixed(1)})`);
    }
    /* LA ELEGIDA (v1.57, revisor de UX; causa A: las variantes se midieron
       con tres categorías de once). Su fondo es su color al N % sobre el de
       la caja: la jugada, en `--texto`, a 4,5; el símbolo, en su color, a 3,
       porque es un ícono, como en `textoSinContraste` (con el 10 % las once
       categorías dan 4,6 o más en la tira; el rival, 4,0). Atrapa un tinte que suba y un token que cambie,
       en las once y el rival. */
    const t = css.match(new RegExp((donde === "tira" ? "\\.tira" : "\\.jugadas") + " \\.jg\\.sel \\{ background: color-mix\\(in srgb, currentColor (\\d+)%"));
    assert.ok(t, "encontré el fondo de la elegida en " + donde);
    for (const k of [...cats, "rival"]) {
      const tinte = mix(color[k], +t[1] / 100);
      if (cr(val("var(--texto)"), tinte) < 4.5) malas.push(`${donde}: la elegida ${k}, la jugada a ${cr(val("var(--texto)"), tinte).toFixed(2)}`);
      const pide = 3;
      if (cr(color[k], tinte) < pide) malas.push(`${donde}: la elegida ${k}, el símbolo a ${cr(color[k], tinte).toFixed(2)} (pide ${pide})`);
    }
  }
  assert.deepEqual(malas, []);
});

/* LO QUE JUEGA LA GENTE (gente.json, etapa del Explorador): lo arma un
   programa en Rust y lo lee la app, así que las dos puntas tienen que
   calcular igual la clave. Las primeras seis medias jugadas; entero, con
   node gente/revisar.mjs. */
test("gente.json: todo lo que dice se puede jugar, y las cuentas cierran", async () => {
  const { revisarGente } = await import("../gente/revisar.mjs");
  const r = revisarGente(JSON.parse(fs.readFileSync(new URL("../gente.json", import.meta.url), "utf8")), 6);
  assert.deepEqual(r.malas, []);
  assert.ok(r.alcanzadas > 500, "alcanzó " + r.alcanzadas);
});
test("claveGente: la casilla al paso cuenta solo si hay un peón que come", async () => {
  const { claveGente } = await import("../gente/clave.mjs");
  const tras = (...sans) => { const c = new Chess(); for (const s of sans) assert.ok(c.move(s), s); return c.fen(); };
  const sinPaso = fen => fen.split(" ").map((x, i) => i === 3 ? "-" : x).join(" ");
  const cuenta = fen => claveGente(fen) !== claveGente(sinPaso(fen));
  assert.equal(cuenta(tras("e4")), false);
  assert.equal(cuenta(tras("e4", "d5")), false, "el peón de e4 no come en d6");
  assert.equal(cuenta(tras("e4", "a6", "e5", "d5")), true);
  assert.equal(cuenta(tras("e4", "a6", "e5", "f5")), true);
  assert.equal(cuenta(tras("Nf3", "d5", "a3", "d4", "e4")), true, "con negras");
  assert.equal(cuenta(tras("a4", "h5", "a5", "h4", "g4")), true, "en el borde");
  assert.equal(cuenta(tras("a4", "Nf6", "a5", "h5")), false, "la columna a no toca la h");
  /* misma posición por dos caminos, una clave */
  assert.equal(claveGente(tras("d4", "Nf6", "c4", "e6")), claveGente(tras("c4", "e6", "d4", "Nf6")));
});
/* TUS PARTIDAS AL LADO DE LA GENTE (v1.60): la gente desde tu lado, y las
   filas juntas sin perder ninguna tuya. Con el archivo de verdad: 1.e4 c5
   2.Nf3 está, y la Qb6 de la Siciliana con 9.Nb3 no (menos de 20). */
test("gentePara: lo de la gente desde tu lado, y null donde el archivo no llega", () => {
  const m = A.leerGente(JSON.parse(fs.readFileSync(new URL("../gente.json", import.meta.url), "utf8")));
  const tras = (...sans) => { const c = new Chess(); for (const s of sans) assert.ok(c.move(s), s); return c.fen(); };
  const b = A.gentePara(m, tras("e4", "c5", "Nf3"), "w"), n = A.gentePara(m, tras("e4", "c5", "Nf3"), "b");
  assert.ok(b && b.n > 1000);
  const crudo = m.get(A.claveGente(tras("e4", "c5", "Nf3"))).filas[0];
  assert.equal(b.filas[0].san, crudo.san);
  assert.equal(b.filas[0].saca, crudo.blancas + crudo.tablas / 2, "con blancas, lo de blancas más medio de tablas");
  assert.equal(n.filas[0].saca, crudo.negras + crudo.tablas / 2, "con negras, lo de negras");
  assert.ok(Math.abs(b.filas[0].juega - 100 * crudo.n / b.n) < 1e-9);
  assert.ok(b.filas.reduce((x, f) => x + f.juega, 0) <= 100 + 1e-9, "las filas no pasan del total");
  assert.equal(A.gentePara(m, tras("e4", "c5", "Nf3", "Nc6", "d4", "cxd4", "Nxd4", "Qb6", "Nb3"), "w"), null);
  assert.equal(A.gentePara(null, tras("e4"), "w"), null, "mientras baja");
});
test("filasJuntas: las tuyas primero y enteras, después las de la gente que no jugaste", () => {
  const a = { filas: [{ san: "d6", n: 3 }, { san: "Nc6", n: 1 }, { san: "h5", n: 1 }] };
  const g = { n: 100, filas: [{ san: "Nc6", juega: 40 }, { san: "d6", juega: 30 }, { san: "e6", juega: 20 }, { san: "a6", juega: 2 }] };
  const f = A.filasJuntas(a, g);
  assert.deepEqual(f.map(x => x.san), ["d6", "Nc6", "h5", "e6"], "a6 (2 %) no entra, h5 (tuya, rara) sí");
  assert.equal(f[2].gente, null);
  assert.equal(f[3].mia, null);
  assert.equal(f[1].gente.juega, 40);
  assert.deepEqual(A.filasJuntas(a, null).map(x => x.san), ["d6", "Nc6", "h5"], "sin la gente, solo las tuyas");
  assert.deepEqual(A.filasJuntas({ filas: [] }, g).map(x => x.san), ["Nc6", "d6", "e6"], "sin tuyas, las de la gente");
});
/* LA TRANSPOSICIÓN (revisor de ajedrez, v1.60): lo tuyo se cuenta por
   posición, como la gente. Por los dos órdenes del gambito de dama y del
   London, la misma fila y el mismo final. */
test("arbolMio: dos órdenes que llegan a la misma posición son la misma fila", () => {
  const p = (s, puntos) => ({ sans: s.split(" "), puntos });
  const ps = [p("d4 Nf6 c4 e6 Nc3", 1), p("c4 e6 d4 Nf6 Nf3", 0), p("c4 e6 d4 Nf6 Nf3", 0.5),
              p("d4 d5 Bf4 Nf6 e3", 1), p("d4 Nf6 Bf4 d5 e3", 0), p("d4 Nf6 Bf4 d5", 1)];
  const a = A.arbolMio(ps, ["d4", "Nf6", "c4", "e6"]), b = A.arbolMio(ps, ["c4", "e6", "d4", "Nf6"]);
  assert.deepEqual(a, b);
  assert.deepEqual(a.filas.map(f => [f.san, f.n, f.puntos]), [["Nf3", 2, 0.5], ["Nc3", 1, 1]]);
  const l1 = A.arbolMio(ps, ["d4", "d5", "Bf4", "Nf6"]), l2 = A.arbolMio(ps, ["d4", "Nf6", "Bf4", "d5"]);
  assert.deepEqual(l1, l2);
  assert.equal(l1.total, 3); assert.equal(l1.terminaron, 1);
  assert.equal(A.finExpl(l1, true, "blancas"), A.finExpl(l2, true, "blancas"));
  /* y con la gente al lado, Nf3 no sale como "nunca la jugaste" */
  const g = { n: 100, filas: [{ san: "Nf3", juega: 40 }, { san: "Nc3", juega: 30 }] };
  assert.ok(A.filasJuntas(a, g).every(f => f.mia), "las dos son tuyas");
});

/* DÓNDE TE EQUIVOCÁS (segunda mitad de "Tus partidas al lado de la
   gente"): la primera mala desde la posición, por número de jugada,
   contada a mano; una partida sin analizar no entra; por posición, como
   `arbolMio` (la misma mala por dos órdenes cae en la misma jugada) */
test("seVaMio: la primera mala desde acá, por jugada, solo de las analizadas", () => {
  const p = (s, malas, extra = {}) => ({ sans: s.split(" "), puntos: 1, lado: "w", malas, ...extra });
  const ps = [
    p("e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6", [6]),      // 4.Nxd4: ply 6, jugada 4
    p("e4 c5 Nf3 d6 d4 cxd4 Qxd4 Nc6", [6]),      // 4.Qxd4
    p("e4 c5 Nf3 Nc6 Bb5 g6 Bxc6 dxc6", [2, 8]),  // malas en 2.Nf3 y 5.Bxc6
    p("e4 c5 Nf3 Nc6 d4 cxd4", []),               // analizada, sin mala
    p("e4 c5 Nf3 e6 d4", undefined),               // sin analizar
    p("e4 c5 Nf3 e6 d3", undefined, { otraProf: true }), // analizada a otra profundidad
  ];
  const r = A.seVaMio(ps, ["e4", "c5"]);
  assert.deepEqual([r.analizadas, r.conMala, r.otras], [4, 3, 1]);
  assert.deepEqual(r.jugadas.map(j => [j.n, j.veces, j.sans.map(s => s.san + ":" + s.veces).join(",")]),
    [[2, 1, "Nf3:1"], [4, 2, "Nxd4:1,Qxd4:1"]]);
  /* desde la jugada 3 la mala del ply 2 ya quedó atrás: cuenta la del ply 8 */
  const r3 = A.seVaMio(ps, ["e4", "c5", "Nf3"]);
  assert.deepEqual(r3.jugadas.map(j => [j.n, j.veces]), [[4, 2], [5, 1]]);
  /* por posición: 1.Nf3 c5 2.e4 llega a la misma posición que 1.e4 c5 2.Nf3 */
  const t = A.seVaMio([p("Nf3 c5 e4 d6 d4 cxd4 Nxd4", [6])], ["e4", "c5", "Nf3"]);
  assert.deepEqual(t.jugadas.map(j => [j.n, j.sans[0].san]), [[4, "Nxd4"]]);
  /* una transposición que llega dos plies después (revisor de ajedrez): el
     número es el de la línea que mira Juan, no el de esa partida */
  const t2 = A.seVaMio([p("Nf3 Nc6 Ng1 Nb8 e4 e5 Nf3 Nc6 Bc4 Bc5 Ng5", [10])], ["e4", "e5", "Nf3", "Nc6"]);
  assert.deepEqual(t2.jugadas.map(j => [j.n, j.sans[0].san]), [[4, "Ng5"]]);
  /* una que llega a la posición en el ply 24 no tiene en qué equivocarse */
  const vueltas = "Nf3 Nf6 Ng1 Ng8 ".repeat(4) + "Nc3 Nc6"; // 18 plies: el camino llega en el 22
  assert.equal(A.seVaMio([p(vueltas + " d4 d5 Qd2 Qd7 Qd3 Qd6", [])], (vueltas + " d4 d5 Qd3 Qd6").split(" ")).analizadas, 0);
  assert.equal(A.seVaMio([p(vueltas + " d4 d5 Qd3 Qd6", [])], (vueltas + " d4 d5 Qd3 Qd6").split(" ")).analizadas, 1);
  /* y una que llega ANTES que el camino: la mala pasada la 12 de la línea
     del camino no cuenta (revisor de ajedrez, segunda vuelta) */
  const larga = (vueltas + " d4 d5 Qd2 Qd7").split(" "), corta = "Nc3 Nc6 d4 d5 Qd2 Qd7 e3 e6 Qe2 Qe7 a3 a6";
  assert.deepEqual(A.seVaMio([p(corta, [9], { lado: "b" })], larga).jugadas.map(j => j.n), [], "llega en el 6 y el camino en el 22: la mala del ply 9 sería la 13");
  assert.equal(A.seVaMio([p(corta, [9], { lado: "b" })], larga).analizadas, 1);
  assert.match(A.fraseSeVa(A.seVaMio([p(corta, [7], { lado: "b" })], larga), "b", 22), /^Desde acá hasta la jugada 12 te equivocaste en la única analizada: <b>en la 12<\/b>, con 12\.\.\.e6\.$/);
  assert.equal(A.seVaMio(ps, ["d4"]).analizadas, 0);
  /* malasDeFilas: solo las del lado, solo las tres que culpan, hasta el tope */
  const f = (turno, cat) => ({ turno, cat });
  const filas = [f("w", "libro"), f("b", "error"), f("w", "imprecision"), f("b", "mejor"), f("w", "error"), f("b", "grave"), f("w", "omision"), f("b", "x"), f("w", "grave")];
  assert.deepEqual(A.malasDeFilas(filas, "w"), [4, 6, 8]);
  assert.deepEqual(A.malasDeFilas(filas, "b"), [1, 5]);
  assert.deepEqual(A.malasDeFilas(filas, "w", 8), [4, 6], "más allá del tope ya no es la apertura");
  /* la frase del hijo de la jugada mala (revisor de ajedrez): no niega lo
     que acabás de tocar, porque dice "desde acá" */
  const q = [p("e4 e5 Qh5 Nc6", [2])];
  assert.match(A.fraseSeVa(A.seVaMio(q, ["e4", "e5"]), "w", 2), /<b>en la 2<\/b>, con 2\.Qh5/);
  assert.match(A.fraseSeVa(A.seVaMio(q, ["e4", "e5", "Qh5"]), "w", 3), /^Desde acá hasta la jugada 12 no te equivocaste/);
});
/* la frase, contra cada rama (revisores de UX y de ajedrez: "6 veces, Be2"
   atribuía las seis a Be2, "antes de la 12" no era el criterio, y con tres
   empatadas nombraba dos) */
test("fraseSeVa: cada rama de la frase de dónde te equivocás", () => {
  const J = (n, ...sans) => ({ n, veces: sans.reduce((a, [, v]) => a + v, 0), sans: sans.map(([san, veces]) => ({ san, veces })) });
  const R = (analizadas, ...jugadas) => ({ analizadas, otras: 0, conMala: jugadas.reduce((a, j) => a + j.veces, 0), jugadas });
  const f = (r, lado = "w", k = 3) => A.fraseSeVa(r, lado, k);
  assert.equal(f(R(17, J(4, ["Nxd4", 1]), J(6, ["Be2", 3], ["Nf5", 2], ["O-O", 1]), J(7, ["Nb3", 2]))),
    "Desde acá hasta la jugada 12 te equivocaste en 9 de las 17 analizadas; el primer error cayó más seguido <b>en la 6</b>: 6 veces, 3 con 6.Be2.");
  assert.equal(f(R(17, J(6, ["Be2", 1]))), "Desde acá hasta la jugada 12 te equivocaste en 1 de las 17 analizadas: <b>en la 6</b>, con 6.Be2.");
  assert.match(f(R(9, J(6, ["Be2", 4]), J(7, ["Nb3", 1]))), /<b>en la 6<\/b>: 4 veces, siempre con 6\.Be2\.$/);
  assert.match(f(R(9, J(6, ["Be2", 2], ["Nf5", 2]))), /: 4 veces, con jugadas distintas\.$/);
  assert.match(f(R(9, J(6, ["Be2", 1], ["Nf5", 1], ["h3", 1]))), /: 3 veces, con jugadas distintas\.$/);
  assert.equal(f(R(2, J(3, ["Bc4", 1]), J(6, ["Be2", 1]))), "Desde acá hasta la jugada 12 te equivocaste en las 2 analizadas, cada vez en una jugada distinta (de la 3 a la 6).");
  assert.match(f(R(9, J(5, ["Bd3", 2]), J(7, ["Nb3", 2]))), /más seguido <b>en la 5 y la 7<\/b>, 2 veces cada una\.$/);
  assert.equal(f(R(6, J(2, ["Nf3", 2]), J(3, ["Bc4", 2]), J(4, ["d4", 2]))),
    "Desde acá hasta la jugada 12 te equivocaste en las 6 analizadas; el primer error cayó repartido entre la 2, la 3 y la 4, 2 veces cada una.");
  assert.equal(f(R(1, J(12, ["Qh5", 1]))), "Desde acá hasta la jugada 12 te equivocaste en la única analizada: <b>en la 12</b>, con 12.Qh5.", "la mala justo en la 12 entra");
  assert.match(f(R(3, J(5, ["O-O", 2]), J(6, ["h6", 1])), "b", 2), /en las 3 analizadas; .*<b>en la 5<\/b>: 2 veces, siempre con 5\.\.\.O-O\.$/);
  assert.equal(f(R(17), "w", 0), "Hasta la jugada 12 no te equivocaste en ninguna de las 17 analizadas.", "en el inicio, sin «desde acá»");
  assert.equal(f(R(1)), "Desde acá hasta la jugada 12 no te equivocaste en la única analizada.");
  assert.equal(f(R(0)), "Ninguna de estas partidas está analizada; en qué jugada te equivocás sale de las analizadas.");
  assert.equal(f({ ...R(0), otras: 3 }), "Ninguna está analizada con la profundidad y la variante de ahora; hay 3 con otras.");
  assert.equal(f({ ...R(4), otras: 1 }), "Desde acá hasta la jugada 12 no te equivocaste en ninguna de las 4 analizadas. Hay 1 más analizada con otra profundidad o variante.");
  /* pasada la jugada 12 no queda ninguna tuya: no va (lo dice finExpl) */
  assert.equal(f(R(5), "w", 23), ""); assert.equal(f(R(5), "w", 24), "");
  assert.notEqual(f(R(5), "b", 23), "", "con negras, la 12... todavía es tuya");
  assert.notEqual(f(R(5), "w", 22), "");
});

/* todo texto que `src/` le pasa a `avisar(` tiene su botón en la tabla de
   `tira.mjs` (prevención del 23-dic): sin eso, la medida de "el aviso no
   tapa lo tocado" no lo dispararía nunca. Lo legal, al lado: un aviso
   armado (el de la variante, sin texto fijo en el renglón) no grita; va en
   la tabla con su peor caso. */
test("todo aviso de src/ tiene su botón en AVISOS_DE_BOTON", async () => {
  const { AVISOS_DE_BOTON } = await import("./tira.mjs");
  const conocidos = new Set(AVISOS_DE_BOTON.flatMap(f => f.textos));
  const faltan = [];
  for (const f of fs.readdirSync("src").filter(n => n.endsWith(".js"))) {
    for (const r of fs.readFileSync("src/" + f, "utf8").split("\n")) {
      if (!/avisar(Ocupado)?\b\s*(=|\()|avisar\s*&&/.test(r) || /window\.avisar = function|const avisar(Ocupado)? =/.test(r)) continue;
      /* desde el llamado, y sin el botón de adentro (`{ texto: "Parar" … }`) */
      const desde = r.slice(r.search(/avisar(Ocupado)?\b/)).split(/\{\s*texto:/)[0];
      for (const [, t] of desde.matchAll(/"((?:[^"\\]|\\.)*)"/g)) if (t.length >= 8 && !conocidos.has(t)) faltan.push(`${f}: «${t}»`);
    }
  }
  assert.deepEqual(faltan, []);
});

/* EL RIVAL JUEGA LO QUE JUEGA LA GENTE (v1.62): con el archivo de verdad */
test("la gente en Posiciones: hasta dónde, qué elige y qué dice el renglón", () => {
  const P = posicion, mapa = A.leerGente(JSON.parse(fs.readFileSync(new URL("../gente.json", import.meta.url), "utf8")));
  const INI = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const jugar = sans => { const c = new Chess(INI), fens = [INI]; for (const s of sans) { c.move(s); fens.push(c.fen()); } return fens; };
  assert.equal(P.genteDelLink("#fen=x&gente=si"), true); assert.equal(P.genteDelLink("#gente=1"), true);
  assert.equal(P.genteDelLink("#fen=x&gente=no"), false); assert.equal(P.genteDelLink("#fen=x"), false);
  /* hasta dónde */
  assert.deepEqual(P.planGente(mapa, jugar(["e4", "e5", "Nf3"])), { estado: "sigue" });
  assert.deepEqual(P.planGente(null, jugar([])), { estado: "sinGente" });
  assert.deepEqual(P.planGente(mapa, ["8/8/8/4k3/8/8/4P3/4K3 w - - 0 1"]), { estado: "noEsta" });
  const sr = ["e4", "a5", "d4", "Ra6", "Bxa6"], raro = jugar(sr);
  assert.deepEqual(P.planGente(mapa, raro), { estado: "fin", k: 4 }, "3.Bxa6 deja el archivo");
  /* qué elige: el peso de cuántas la jugaron, solo las del 3 % o más */
  const g = A.gentePara(mapa, INI, "w"), validas = g.filas.filter(f => f.juega >= 3);
  const total = validas.reduce((a, f) => a + f.n, 0);
  const sortear = (fen, v) => { const c = {}; for (let i = 0; i < 1000; i++) { const u = P.elegirDeGente(mapa, fen, null, (i + 0.5) / 1000, v); c[u] = (c[u] || 0) + 1; } return c; };
  const cuenta = sortear(INI);
  assert.ok(Math.abs(cuenta.e2e4 / 1000 - validas[0].n / total) < 0.01, "e4 sale lo que la juega la gente");
  assert.ok(g.filas.some(f => f.juega < 3), "en la inicial hay alguna de menos del 3 %");
  assert.equal(Object.keys(cuenta).length, validas.length, "las de menos del 3 % no salen nunca");
  assert.equal(P.elegirDeGente(mapa, INI, null, 0.99, "no"), "e2e4", "sin variedad, la más jugada");
  /* con mucha, también las del archivo de menos del 3 % (2.f4, el gambito de rey) */
  const tras = jugar(["e4", "e5"])[2];
  assert.ok(!sortear(tras).f2f4 && sortear(tras, "mucha").f2f4 > 0, "2.f4 solo con mucha");
  /* lo que dice PROFE.md: tras 1.e4 e5, 2.Nf3 (61 % de la gente) sale el 66 % */
  const nf3 = sortear(tras).g1f3 / 1000;
  assert.ok(Math.abs(nf3 - 0.66) < 0.01, "2.Nf3 sale " + nf3);
  assert.equal(Math.round(A.gentePara(mapa, tras, "w").filas.find(f => f.san === "Nf3").juega), 61);
  /* con apertura, solo entre las de libro; si no hay ninguna de la gente, null */
  assert.equal(P.elegirDeGente(mapa, INI, ["d2d4"], 0.3), "d2d4");
  assert.equal(P.elegirDeGente(mapa, INI, ["b1a3"], 0.3), null);
  assert.equal(P.elegirDeGente(mapa, "8/8/8/4k3/8/8/4P3/4K3 w - - 0 1", null, 0.3), null);
  assert.equal(P.elegirDeGente(mapa, jugar(["e4"])[1], null, 0, "no"), "e7e5");
  /* cuánta gente: toda (n de n), casi toda (redondea a 100), null bajo el 3 % */
  const toda = jugar(["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4", "b5"]);
  assert.equal(P.cuantaGente(mapa, toda[8], "Bb3").t, "toda la gente");
  assert.equal(P.cuantaGente(mapa, INI, "e4").t, "el 66\u00a0%");
  assert.equal(P.cuantaGente(mapa, INI, "Nf3").t, "el 3\u00a0%", "bajo el corte de elegir, igual se cuenta");
  assert.equal(P.cuantaGente(mapa, INI, "a3"), null);
  /* el renglón */
  const pg = f => Object.assign(P.planGente(mapa, f), { mapa });
  const ap = { nombres: null, linea: null, gente: true, link: "&gente=si" };
  const fens = jugar(["e4", "e5"]), sans = ["e4", "e5"];
  assert.equal(P.textoGente(ap, "", {}, pg(fens), fens, sans), "El motor juega como la gente de 800 a 1400: 1…e5 la juega el 56\u00a0%.");
  assert.equal(P.textoGente(ap, "", {}, pg([INI]), [INI], []), "El motor juega como la gente de 800 a 1400.");
  assert.equal(P.textoGente(ap, "", {}, pg(toda), toda, ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4", "b5"], "Maia"),
    "Maia juega como la gente de 800 a 1400: 4…b5 la juega el 2\u00a0%.".replace("el 2\u00a0%", (P.cuantaGente(mapa, toda[7], "b5") || {}).t));
  const fa = jugar(["e4", "a5"]);
  assert.equal(P.textoGente(ap, "", {}, pg(fa), fa, ["e4", "a5"]), "El motor juega como la gente de 800 a 1400; la gente casi no juega 1…a5.");
  assert.equal(P.textoGente(ap, "", {}, pg(raro), raro, sr), "Después de 3.Bxa6 la gente casi no llega: el motor juega por su cuenta.");
  assert.equal(P.textoGente(ap, "", {}, { estado: "noEsta", mapa }, ["8/8/8/4k3/8/8/4P3/4K3 w - - 0 1"], []),
    "La gente de 800 a 1400 casi no llega a esta posición: el motor juega por su cuenta.");
  assert.equal(P.textoGente(ap, "", {}, { estado: "sinGente", mapa: null }, [INI], []), "No pude bajar lo que juega la gente: el motor juega por su cuenta.");
  /* ninguna frase nombra al autor de una jugada pasada (revisor de ajedrez,
     v1.62: "El motor jugó 2.Nf3" después de que Juan cambió de color) */
  const linea = ["e4", "c5", "Nf3", "d6", "d4", "cxd4"], fl = jugar(linea);
  for (let k = 0; k <= linea.length; k++) {
    const t = P.textoGente(ap, "", {}, pg(fl.slice(0, k + 1)), fl.slice(0, k + 1), linea.slice(0, k));
    assert.doesNotMatch(t, /\b(jugó|jugaste|movió)\b/, t);
  }
  /* con apertura: cambia solo el "la sigue" */
  const apN = { nombres: ["Italian Game"], linea: null, gente: true, link: "" };
  const base = "Apertura italiana. El motor la sigue.", S = { estado: "sigue", fuente: "apertura" };
  assert.equal(P.textoGente(apN, base, S, pg(fens), fens, sans), "Apertura italiana. El motor la sigue como la gente: 1…e5 la juega el 56\u00a0%.");
  assert.equal(P.textoGente(apN, base, S, pg([INI]), [INI], []), "Apertura italiana. El motor la sigue como la gente de 800 a 1400.");
  /* la jugada salió del libro y la gente casi no la juega: no dice "como la gente" */
  const be7 = ["e4", "e5", "Nf3", "Nc6", "Bc4", "Be7"], fb = jugar(be7);
  assert.equal(P.textoGente(apN, base, S, pg(fb), fb, be7), "Apertura italiana. El motor la sigue; 3…Be7 la juega el 1\u00a0% de la gente.");
  assert.equal(P.textoGente(apN, base, S, pg(raro), raro, sr), "Apertura italiana. El motor la sigue con el libro: después de 3.Bxa6 la gente casi no llega.");
  /* LOS ESTADOS DE UN MISMO UMBRAL, CON EL MISMO VERBO (revisor de UX,
     v1.62; causa B: "se terminó" y "casi no llega" nombraban el mismo corte
     de 20 partidas de `planGente`). Por cada predicado, todas las ramas de
     los renglones de estado que salen de él comparten su verbo, con y sin
     apertura. Lo legal, al lado: ramas de predicados distintos pueden decir
     cosas distintas ("dejó la apertura" y "Se terminó el libro" son dos
     cortes del libro, y "casi no juega" una jugada es el corte del 1 %). */
  const umbrales = [
    { predicado: "planGente: menos de 20 partidas (noEsta y fin)", verbo: /casi no llega/, ramas: [
      P.textoGente(ap, "", {}, { estado: "noEsta", mapa }, ["8/8/8/4k3/8/8/4P3/4K3 w - - 0 1"], []),
      P.textoGente(ap, "", {}, pg(raro), raro, sr),
      P.textoGente(apN, base, S, pg(raro), raro, sr)] },
    { predicado: "no bajó el archivo (sinGente y sinLibro)", verbo: /No pude bajar/, ramas: [
      P.textoGente(ap, "", {}, { estado: "sinGente", mapa: null }, [INI], []),
      P.textoApertura(apN, null, { estado: "sinLibro" }, [INI], [], null)] },
  ];
  for (const u of umbrales) for (const t of u.ramas) assert.match(t, u.verbo, u.predicado + ": " + t);
  /* lo legal: dos cortes distintos del libro no tienen que compartir verbo */
  assert.doesNotMatch(P.textoApertura(apN, null, { estado: "salio", k: 1 }, jugar(["e4", "e5"]), ["e4", "e5"], null), /Se terminó/);
  const salio = "Apertura italiana. La partida dejó la apertura con 2.Nc3; el motor juega por su cuenta.";
  assert.equal(P.textoGente(apN, salio, { estado: "salio", k: 2 }, pg(fens), fens, sans), salio, "fuera de la apertura, el del libro");
  assert.equal(P.textoGente({ ...apN, gente: false }, base, S, pg(fens), fens, sans), base, "sin gente, el de siempre");
  const lin = "La línea del link. El motor la sigue.";
  assert.equal(P.textoGente({ nombres: null, linea: ["e4"], gente: true }, lin, { estado: "sigue", fuente: "linea" }, pg(fens), fens, sans), lin, "la línea manda");
  /* lo que el rival puede elegir, el renglón no lo niega (revisor de
     ajedrez, v1.62: con mucha jugaba 2.f4 y decía "casi no"): en cada
     variedad, toda jugada que puede salir, en varias posiciones */
  for (const pos of [[], ["e4"], ["e4", "e5"], ["d4"], ["e4", "c5"], ["e4", "e5", "Nf3", "Nc6"]]) {
    const ff = jugar(pos);
    for (const v of ["no", "poca", "mucha"]) for (let i = 0; i < 200; i++) {
      const u = P.elegirDeGente(mapa, ff[ff.length - 1], null, (i + 0.5) / 200, v);
      const c = new Chess(ff[ff.length - 1]), m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
      const f2 = [...ff, c.fen()], s2 = [...pos, m.san];
      const t = P.textoGente(ap, "", {}, pg(f2), f2, s2);
      assert.doesNotMatch(t, /casi no/, `${v}: ${t}`);
    }
  }
});

/* EL MES VACÍO DICE POR QUÉ (Arreglos, v1.62.1): la rama de vacío suponía
   una sola causa ("ninguna es de ese usuario") y hay cuatro, que pueden
   venir juntas. La tabla de las cuatro, de a una y juntas, y lo de otra
   profundidad. */
test("porQueVacio: las cuatro causas del Mes vacío", () => {
  const V = (o, op) => T.porQueVacio(Object.assign({ deTodo: false, asistidas: 0, sinMias: 0, otraCadencia: 0 }, o), op);
  assert.equal(V({ asistidas: 3 }), "Ninguna de las 3 partidas analizadas entra en los números: 3 tienen asistencia en vivo, que no mide juego propio.");
  assert.equal(V({ asistidas: 1 }), "La partida analizada no entra en los números: tiene asistencia en vivo, que no mide juego propio.");
  assert.equal(V({ sinMias: 2 }), "Ninguna de las 2 partidas analizadas entra en los números: 2 no tienen jugadas tuyas.");
  assert.equal(V({ otraCadencia: 4 }), "Ninguna de las 4 partidas analizadas entra en los números: 4 son por correspondencia, que no tienen reloj comparable.");
  assert.equal(V({}), "Todavía no hay partidas analizadas de este mes.");
  assert.equal(V({ deTodo: true }), "Todavía no hay nada analizado a esta profundidad.");
  assert.equal(V({ deTodo: true }, 5), "Todavía no hay nada analizado a esta profundidad. Hay 5 analizadas a otra profundidad o con otra configuración, que no se comparan.");
  assert.equal(V({ asistidas: 1, sinMias: 1, otraCadencia: 2 }),
    "Ninguna de las 4 partidas analizadas entra en los números: 1 tiene asistencia en vivo, que no mide juego propio; 1 no tiene jugadas tuyas; 2 son por correspondencia, que no tienen reloj comparable.");
  /* las causas y lo de otra profundidad juntos: el total es el de esta
     (revisor de ajedrez, v1.62.1; causa B: se probó cada mitad sola) */
  assert.equal(V({ deTodo: true, asistidas: 3 }, 2),
    "Ninguna de las 3 partidas analizadas a esta profundidad entra en los números: 3 tienen asistencia en vivo, que no mide juego propio. Hay 2 analizadas a otra profundidad o con otra configuración, que no se comparan.");
  assert.equal(V({ deTodo: true, otraCadencia: 1 }, 1),
    "La única partida analizada a esta profundidad no entra en los números: es por correspondencia, que no tiene reloj comparable. Hay 1 analizada a otra profundidad o con otra configuración, que no se compara.");
  /* la suposición de "correspondencia": con la vista vacía, todo lo que no
     entró por cadencia es sin cadencia (`elegirCadencia` cae a la dominante) */
  const e = T.elegidasDeCadencia([{ clave: "600", nombre: "10 min" }, null], [[{}], [{}]], "180");
  assert.equal(e.idx.length, 1, "una cadencia pedida que no está cae a la que hay: no deja la vista vacía");
  /* ninguna rama dice la frase vieja, que era falsa en todas estas */
  for (const o of [{ asistidas: 2 }, { sinMias: 1 }, { otraCadencia: 1 }, {}, { deTodo: true }])
    assert.doesNotMatch(V(o), /es de ese usuario/);
});

/* JUGAR CON RELOJ (etapa 4, 28-dic): la cadencia del link, lo que muestra
   el reloj, cuánto piensa el motor y con qué se puede dar mate al ganar por
   tiempo (FIDE 6.9). */
test("Posiciones: el reloj (cadencia, texto, tiempo del motor, material)", () => {
  const src = fs.readFileSync(new URL("../src/posicion.js", import.meta.url), "utf8");
  const tomar = n => { const i = src.indexOf(`function ${n}(`); return src.slice(i, src.indexOf("\n}\n", i) + 2); };
  const linea = re => src.match(re)[0];
  const R = new Function(linea(/^const paramDelLink = .*$/m) + "\n" + tomar("cadenciaDe") + "\n" + linea(/^const relojDelLink = .*$/m) + "\n" +
    linea(/^const textoCadencia = .*$/m) + "\n" + tomar("textoReloj") + "\n" + linea(/^const tiempoDelMotor = .*$/m) + "\n" + tomar("puedeDarMate") +
    "\nreturn { cadenciaDe, relojDelLink, textoCadencia, textoReloj, tiempoDelMotor, puedeDarMate };")();
  assert.deepEqual(R.relojDelLink("#fen=x&reloj=5+3"), { base: 300000, inc: 3000 });
  assert.deepEqual(R.relojDelLink("#fen=x&reloj=5%2B3&nivel=2"), { base: 300000, inc: 3000 });
  assert.deepEqual(R.relojDelLink("#fen=x&reloj=10_5"), { base: 600000, inc: 5000 });
  assert.deepEqual(R.relojDelLink("#fen=x&reloj=15"), { base: 900000, inc: 0 }, "sin incremento");
  assert.equal(R.relojDelLink("#fen=x&reloj=no"), "no");
  for (const v of ["0+2", "abc", "5+", "181", "5+100", "", "-3"]) assert.equal(R.relojDelLink("#fen=x&reloj=" + v), null, "reloj=" + v);
  assert.equal(R.relojDelLink("#fen=x"), null, "sin reloj en el link");
  assert.equal(R.textoCadencia({ base: 300000, inc: 3000 }), "5+3");
  assert.equal(R.textoCadencia(null), "no");
  for (const [ms, t] of [[300000, "5:00"], [291000, "4:51"], [10000, "0:10"], [9999, "0:09.9"], [8420, "0:08.4"], [0, "0:00.0"], [-50, "0:00.0"], [3600000, "1:00:00"], [3725000, "1:02:05"], [59999, "0:59"]])
    assert.equal(R.textoReloj(ms), t, String(ms));
  /* el tope del motor: nunca más de un cuarto de lo que le queda */
  assert.equal(R.tiempoDelMotor(300000, 3000), 300000 / 30 + 2400);
  assert.equal(R.tiempoDelMotor(2000, 3000), 500, "apurado, un cuarto");
  assert.equal(R.tiempoDelMotor(200, 0), 100, "nunca menos de una décima");
  /* con qué se da mate: solo rey, o rey y un menor, no alcanza */
  assert.equal(R.puedeDarMate("4k3/8/8/8/8/8/8/4K3 w - - 0 1", "w"), false, "rey solo");
  assert.equal(R.puedeDarMate("4k3/8/8/8/8/8/8/2N1K3 w - - 0 1", "w"), false, "rey y caballo");
  assert.equal(R.puedeDarMate("4k3/8/8/8/8/8/8/2B1K3 w - - 0 1", "w"), false, "rey y alfil");
  assert.equal(R.puedeDarMate("4k3/8/8/8/8/8/P7/4K3 w - - 0 1", "w"), true, "con un peón, sí");
  assert.equal(R.puedeDarMate("4k3/8/8/8/8/8/8/1NN1K3 w - - 0 1", "w"), true, "dos caballos: no es mate forzado, pero se puede");
  assert.equal(R.puedeDarMate("4k3/4q3/8/8/8/8/8/4K3 w - - 0 1", "w"), false, "la dama es del otro");
  assert.equal(R.puedeDarMate("4k3/4q3/8/8/8/8/8/4K3 w - - 0 1", "b"), true);
  /* FIDE 6.9: con mate de ayuda posible no son tablas (revisor de ajedrez,
     v1.66, cada testigo con su mate verificado con chess.js) */
  for (const [fen, lado, esp, que] of [
    ["k1K5/p1N5/8/8/8/8/8/8 b - - 0 1", "w", true, "caballo contra peón"],
    ["k7/p1K5/8/8/8/8/8/7B b - - 0 1", "w", true, "alfil contra peón"],
    ["k1K5/b1N5/8/8/8/8/8/8 b - - 0 1", "w", true, "caballo contra alfil"],
    ["k7/n1K5/1N6/8/8/8/8/8 b - - 0 1", "w", true, "caballo contra caballo"],
    ["k1K5/r7/1N6/8/8/8/8/8 b - - 0 1", "w", true, "caballo contra torre"],
    ["8/8/8/8/8/8/nBK5/k7 b - - 0 1", "w", true, "alfil contra caballo"],
    ["k7/b1K5/8/8/8/8/8/7B b - - 0 1", "w", true, "alfil contra alfil del otro color"],
    ["k7/q1K5/1N6/8/8/8/8/8 b - - 0 1", "w", false, "caballo contra dama"],
    ["k7/r1K5/8/8/8/8/8/7B b - - 0 1", "w", false, "alfil contra torre"],
    ["k7/1b1K4/8/8/8/8/8/7B b - - 0 1", "w", false, "alfil contra alfil del mismo color"],
    ["k7/8/8/8/8/8/6B1/K6B w - - 0 1", "w", false, "dos alfiles del mismo color"],
    ["k7/8/8/8/8/8/7B/K6B w - - 0 1", "w", true, "dos alfiles de distinto color"],
    ["k7/8/8/8/8/8/8/K4BN1 w - - 0 1", "w", true, "caballo y alfil"]])
    assert.equal(R.puedeDarMate(fen, lado), esp, que);
});

/* SIN TIEMPO (etapa 4, "Jugar con reloj"): pierde el que se quedó sin
   reloj, tablas si al otro no le alcanza para mate; el texto del profe en
   primera persona, el PGN con su resultado y su TimeControl; nadie corre
   antes de la segunda jugada ni con la partida terminada; lo guardado
   vuelve igual y lo roto vuelve entero. */
test("Posiciones: se acaba el tiempo (28-dic)", () => {
  const src = fs.readFileSync(new URL("../src/posicion.js", import.meta.url), "utf8");
  const relojQueCorre = new Function(src.match(/^const relojQueCorre = [\s\S]*?;\n/m)[0] + "return relojQueCorre;")();
  const pocoReloj = new Function(src.match(/^const pocoReloj = .*$/m)[0] + "\nreturn pocoReloj;")();
  const F = "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 5 4";
  const c = new Chess(F), ucis = [], fens = [F], sans = [];
  for (const san of ["Bc5", "d3", "d6"]) { const m = c.move(san); ucis.push(m.from + m.to); sans.push(m.san); fens.push(c.fen()); }
  const reloj = { base: 300000, inc: 3000 };
  const P = { inicial: F, fens, sans, ucis, yo: "w", yo0: "w", nivel0: 4, desde: null, error: null, cambios: [], objetivo: "ganar", objYo: "w", reloj, porTiempo: "w" };
  posicion.poner(P);
  let fin = posicion.finPos();
  assert.deepEqual([fin.gano, fin.titulo, fin.sub], [false, "Perdiste", "Se te acabó el tiempo"]);
  assert.equal(posicion.juegoPos().game_over(), true, "el tablero queda cerrado");
  assert.match(posicion.pgnDePos("Yo"), /\[Result "0-1"\]/);
  assert.match(posicion.pgnDePos("Yo"), /\[TimeControl "300\+3"\]/);
  const t = posicion.textoProfe("u");
  assert.match(t, /Resultado: Perdí \(se me acabó el tiempo\)/);
  assert.match(t, /nivel 4[^\n]*, con reloj de 5\+3\./);
  assert.match(t, /&reloj=5\+3/);
  P.porTiempo = "b";
  fin = posicion.finPos();
  assert.deepEqual([fin.gano, fin.titulo, fin.sub], [true, "Ganaste", "Al motor se le acabó el tiempo"]);
  assert.match(posicion.pgnDePos("Yo"), /\[Result "1-0"\]/);
  assert.match(posicion.textoProfe("u"), /Resultado: Gané \(al motor se le acabó el tiempo\)/);
  /* el %clk de cada jugada: lo que le quedó al que movió, y el análisis lo
     lee como partida con reloj (no "sin reloj", revisor de ajedrez) */
  posicion.poner({ ...P, porTiempo: null, tiempos: [{ w: 3e5, b: 3e5 }, { w: 3e5, b: 3e5 }, { w: 3e5, b: 3e5 }, { w: 3e5, b: 291400 }] });
  const pgnR = posicion.pgnDePos("Yo");
  assert.match(pgnR, /Bc5 \{\[%clk 0:05:00\.0\]\}/);
  assert.match(pgnR, /d6 \{\[%clk 0:04:51\.4\]\}/);
  assert.deepEqual(A.prepararPartida(pgnR).tiempos.map(t => t === null ? null : Math.round(t)), [null, null, 12], "la primera de cada lado sin medir; la tercera, 300 − 291,4 más los 3 del incremento");
  posicion.poner(P);
  /* contra Maia */
  posicion.nivel(1500); P.porTiempo = "b";
  assert.equal(posicion.finPos().sub, "A Maia se le acabó el tiempo");
  posicion.nivel(4); P.porTiempo = "w";
  /* al que le queda tiempo no le alcanza para mate: tablas */
  const K = "4k3/8/8/8/8/8/8/Q3K3 w - - 0 1";
  posicion.poner({ ...P, inicial: K, fens: [K], sans: [], ucis: [], porTiempo: "w", yo: "b" });
  fin = posicion.finPos();
  assert.deepEqual([fin.gano, fin.titulo, fin.sub], [false, "Tablas", "Al motor se le acabó el tiempo, pero vos no podés dar mate"], "a las negras, solas con el rey, no les alcanza");
  assert.match(posicion.textoProfe("u"), /Resultado: Tablas \(al motor se le acabó el tiempo, pero yo no podía dar mate\)/);
  /* a Juan (negras, con dama) se le acaba, y al motor (rey solo) no le alcanza */
  posicion.posActual().porTiempo = "b"; posicion.posActual().yo = "b";
  posicion.posActual().inicial = posicion.posActual().fens[0] = "4k3/8/8/8/8/8/8/q3K3 w - - 0 1";
  assert.equal(posicion.finPos().sub, "Se te acabó el tiempo, pero el motor no puede dar mate");
  assert.match(posicion.textoProfe("u"), /Resultado: Tablas \(se me acabó el tiempo, pero el motor no podía dar mate\)/);
  assert.match(posicion.pgnDePos("Yo"), /\[Result "1\/2-1\/2"\]/);
  /* quién corre */
  assert.equal(relojQueCorre({ ...P, porTiempo: null }, false), "w");
  assert.equal(relojQueCorre({ ...P, porTiempo: null }, true), null, "terminada");
  assert.equal(relojQueCorre(P, false), null, "sin tiempo");
  assert.equal(relojQueCorre({ ...P, porTiempo: null, abandono: 6 }, false), null, "abandonada");
  assert.equal(relojQueCorre({ ...P, porTiempo: null, ucis: ucis.slice(0, 1) }, false), null, "antes de la segunda jugada");
  assert.equal(relojQueCorre({ ...P, porTiempo: null, reloj: null }, false), null, "sin reloj");
  assert.equal(pocoReloj(36000, 300000), true); assert.equal(pocoReloj(38000, 300000), false, "5+3: desde 37 s");
  assert.equal(pocoReloj(9000, 60000), true); assert.equal(pocoReloj(11000, 60000), false, "1+0: desde 10 s");
  assert.equal(pocoReloj(59000, 1800000), true); assert.equal(pocoReloj(61000, 1800000), false, "30+0: hasta 60 s");
  /* lo guardado */
  const d = sigue.datosSigue({ inicial: F, fens, sans, ucis, yo: "w", reloj, tiempos: [{ w: 3e5, b: 3e5 }, { w: 3e5, b: 3e5 }, { w: 3e5, b: 3e5 }, { w: 29e4, b: 3e5 }], gastado: 5000, relojDesde: null, porTiempo: null }, 4, "poca");
  const q = sigue.posDeDatos(JSON.parse(JSON.stringify(d))).pos;
  assert.deepEqual([q.reloj, q.tiempos.length, q.gastado, q.relojDesde], [reloj, 4, 5000, null]);
  const roto = sigue.posDeDatos({ ...d, tiempos: [{ w: 1 }] }).pos;
  assert.deepEqual(roto.tiempos, Array.from({ length: 4 }, () => ({ w: 3e5, b: 3e5 })), "el reloj que no cierra vuelve entero");
  assert.equal(sigue.posDeDatos({ ...d, cadencia: null }).pos.reloj, null);
});

/* LOS ESTADOS DE SIEMPRE (prevención del 26-dic, hecha el 30-dic): lo
   ilegal (una tanda con solo "a mitad") grita por cada uno que falta, y lo
   legal (una pantalla sin carga que lo excusa, con sus modos dibujados)
   no grita. Una excusa vacía no vale. */
test("pantallas(): los estados de siempre, que falte uno grita", async () => {
  const { estadosQueFaltan } = await import("./tira.mjs");
  assert.deepEqual(estadosQueFaltan([{ clave: "mitad" }]), ["vacío", "cargando", "falló", "lleno", "abierto"]);
  assert.deepEqual(estadosQueFaltan(null).length, 6, "sin estados grita por todos");
  const todos = [{ clave: "vacia" }, { clave: "mitad" }, { clave: "terminada" }, { clave: "menu", nombre: "con el menú abierto" }];
  assert.deepEqual(estadosQueFaltan(todos, { sin: { cargando: "no baja nada", falló: "no baja nada" } }), []);
  assert.deepEqual(estadosQueFaltan(todos, { sin: { cargando: "", falló: "no baja nada" } }), ["cargando"]);
  assert.deepEqual(estadosQueFaltan(todos, { sin: { cargando: "x", falló: "x" }, modos: ["Editar", "Nota"] }), ["modo «Editar»", "modo «Nota»"]);
  assert.deepEqual(estadosQueFaltan([...todos, { clave: "editar" }], { sin: { cargando: "x", falló: "x", Nota: "no está en esta pantalla" }, modos: ["Editar", "Nota"] }), []);
});

/* LA PIEZA QUE NOMBRA LA PÉRDIDA, SOLO SI EL RIVAL LA COME (Arreglos,
   30-dic): otra posición y otro mecanismo que los casos del revisor (allá
   "queda comible" de la que movió; acá "sin defender" de otra). Nb4 deja
   sin defensa el peón de e5: se dice solo si la primera o la segunda del
   motor comen en e5; sin la respuesta del motor, como antes. */
test("la frase de pérdida nombra la pieza solo si la primera o la segunda del rival comen ahí", () => {
  const fen = "4r2k/8/8/4P3/8/3N4/8/6K1 w - - 0 1";
  const obs = mirar(fen, "d3b4");
  const evs = (mejor, mov2) => [{ cp: 0, mate: null, mejor: "g1f2", segunda: { cp: -10, mate: null } },
                                { cp: 150, mate: null, mejor, segunda: mov2 ? { cp: 120, mate: null, mov: mov2 } : null }];
  const dice = (m, m2) => A.explicarJugada(unaFila(fen, "Nb4", evs(m, m2)), null, true, null, obs);
  assert.ok(dice("e8e5").includes("peón de e5"), dice("e8e5"));
  assert.ok(dice("h8g7", "e8e5").includes("peón de e5"), "la segunda come: se dice");
  assert.ok(!dice("h8g7", "h8h7").includes("e5"), dice("h8g7", "h8h7"));
  assert.ok(!dice("h8g7").includes("e5"), "sin segunda y la primera no come: se calla");
  /* las ramas (revisor de ajedrez, v1.68.1): una segunda que come pero le
     cuesta 1 peón o más no sostiene la frase; con jaque de entrada y sin
     respuesta del motor, como antes */
  const evs2 = (mejor, cp2) => [{ cp: 0, mate: null, mejor: "g1f2", segunda: { cp: -10, mate: null } },
                                { cp: 150, mate: null, mejor, segunda: { cp: cp2, mate: null, mov: "e8e5" } }];
  const dice2 = (m, cp2) => A.explicarJugada(unaFila(fen, "Nb4", evs2(m, cp2)), null, true, null, obs);
  assert.ok(!dice2("h8g7", 40).includes("e5"), "la segunda come pero cuesta 1,1: se calla");
  assert.ok(dice2("h8g7", 60).includes("peón de e5"), "la segunda come y cuesta 0,9: se dice");
  assert.ok(dice("e8g8", "h8h7").includes("peón de e5"), "jaque de entrada: no se toca");
  assert.ok(dice(null).includes("peón de e5"), "sin la respuesta del motor: como antes");
});

/* "ENTRA EN LA SÉPTIMA" SOLO SI ENTRA (revisor de ajedrez, v1.68.1): la
   torre que ya estaba en la séptima y se corre por ella no entra; contra
   una cuenta independiente en todas las jugadas de torre de las partidas
   de prueba (destino en la séptima y origen fuera de ella) */
test("entra en la séptima: solo la torre que llega desde afuera", () => {
  assert.equal(mirar("6k1/R7/8/8/8/8/8/6K1 w - - 0 1", "a7b7").septima, null);
  assert.equal(mirar("6k1/8/8/8/8/8/8/R5K1 w - - 0 1", "a1a7").septima, "a7");
  assert.equal(mirar("r5k1/8/8/8/8/8/8/6K1 b - - 0 1", "a8a2").septima, "a2");
  assert.equal(mirar("6k1/8/8/8/8/8/r7/6K1 b - - 0 1", "a2b2").septima, null);
  const sept = (sq, c) => sq[1] === (c === "w" ? "7" : "2");
  let malas = [];
  for (const pgn of fs.readdirSync("pruebas").filter(n => n.endsWith(".pgn"))) {
    const j = new Chess(); j.load_pgn(fs.readFileSync("pruebas/" + pgn, "utf8"));
    const h = j.history({ verbose: true }), c = new Chess();
    for (const m of h) {
      const fen = c.fen();
      for (const r of c.moves({ verbose: true }).filter(x => x.piece === "r")) {
        const o = mirar(fen, r.from + r.to + (r.promotion || ""));
        const espera = sept(r.to, r.color) && !sept(r.from, r.color) ? r.to : null;
        if ((o.septima || null) !== espera) malas.push(`${pgn} ${r.san}`);
      }
      c.move(m.san);
    }
  }
  assert.deepEqual(malas.slice(0, 5), []);
});

/* EL ALTO DE LAS FILAS REPETIDAS, IGUAL ENTRE ESTADOS (prevención del
   revisor de UX, variantes de la v1.63): la misma fila en dos estados con
   otro alto grita; lo legal, al lado: una fila de dos renglones en los dos,
   una que está en un solo estado o que cambia 1 px, no. */
test("pantallas(): una fila repetida que cambia de alto entre estados da OJO", async () => {
  const { filasQueCambianDeAlto } = await import("./tira.mjs");
  const normal = { "#mis > LI.fila «Peón y rey»": 18, "#mis > LI.fila «Lograda»": 36, "#mis > LI.fila «Saavedra»": 18 };
  const editar = { "#mis > LI.fila «Peón y rey»": 39, "#mis > LI.fila «Lograda»": 36, "#mis > LI.fila «Saavedra»": 19 };
  const o = filasQueCambianDeAlto({ normal: { A: { 1366: normal } }, editar: { A: { 1366: editar } } });
  assert.equal(o.length, 1, o.join("; "));
  assert.match(o[0], /variante A a 1366: .*«Peón y rey» mide 18 en «normal» y 39 en «editar»/);
  assert.deepEqual(filasQueCambianDeAlto({ normal: { A: { celu: normal } }, vacio: { A: { celu: { "#mis > LI.fila «Otra»": 50 } } } }), [], "filas distintas no se comparan");
  assert.deepEqual(filasQueCambianDeAlto({ normal: { A: { celu: normal } }, editar: { A: { 1366: editar } } }), [], "tamaños distintos no se comparan");
});

/* "ATRAPA" UNA PIEZA QUE SE SALVA CON OTRA (Arreglos, revisor de ajedrez,
   6 y 27-dic): tapar el ataque o defenderla también es salida. Los casos
   del ítem, y uno nuevo con otro mecanismo (defenderla con el rey no
   alcanza contra un atacante más barato; taparla con un peón sí). */
test("atrapada: no lo está si otra pieza la salva tapando", () => {
  const atrapa = (fen, uci) => { const o = mirar(fen, uci); return o.atrapada && o.atrapada.sq; };
  assert.equal(atrapa("r6k/pb1qbr1p/2p2p2/8/3N2pP/3PB1Q1/PPP2PP1/2KR3R b - - 1 19", "e7d6"), null, "19...Bd6: Bf4 tapa");
  assert.equal(atrapa("rn1qkbnr/pp2pppp/2p5/3p1b2/6P1/1P2P3/PBPP1P1P/RN1QKBNR b KQkq g3 0 4", "f5e4"), null, "4...Be4: f3, Nf3 o Bg2 tapan");
  /* lo legal, al lado: la que no se salva de ninguna manera sigue atrapada
     (el caballo de a8 entre el peón y las torres, sin nada que tape) */
  assert.equal(A.estaAtrapada("n3k3/1P6/8/8/8/8/8/1RR1K3 b - - 0 1", "a8"), true);
  assert.equal(A.seComeAlQueAtrapa("n3k3/1P6/8/8/8/8/8/1RR1K3 b - - 0 1", "a8"), false, "nada tapa un peón que come");
  /* nuevo: la torre de h8 atacada por el alfil de d4 por la diagonal;
     ...f6 tapa, pero Bxf6 vuelve a la línea y la trampa se renueva: no es
     salida (revisor de ajedrez, v1.69.1). Lo legal, al lado: si el peón que
     tapa queda defendido (por el de e7), Bxf6 exf6 pierde el alfil y sí es
     salida. Y tapar con algo que vale parecido y queda a tiro no lo es */
  assert.equal(A.seComeAlQueAtrapa("6kr/5p1p/8/8/3B4/8/8/6K1 b - - 0 1", "h8"), false, "...f6 Bxf6: la trampa se renueva");
  assert.equal(A.seComeAlQueAtrapa("r5k1/pp3ppp/8/8/4b3/8/PP3P1P/R5KR w - - 0 1", "h1"), false, "f3 Bxf3: la torre sigue atrapada");
  assert.equal(A.seComeAlQueAtrapa("6kr/4pp1p/8/8/3B4/8/8/6K1 b - - 0 1", "h8"), true, "...f6 defendido por e7: tapa");
  assert.equal(A.seComeAlQueAtrapa("6kr/3n3p/8/8/3B4/8/8/6K1 b - - 0 1", "h8"), false, "...Nf6 tapa pero el caballo queda a tiro: no es salida");
});

/* "ATRAPA", SOLO SI EL MOTOR GANA LO QUE SE GANA EN EL CAMBIO (revisor de
   ajedrez, v1.69.1): el signo del turno, el mate de cada lado, sin
   evaluación, y el corte justo en el umbral y una centésima abajo. */
test("elMotorGanaLaPieza: la evaluación menos el material contra el cambio", () => {
  const tras = (fen, san) => { const j = new Chess(fen); j.move(san); return j.fen(); };
  /* 18...Be7: el caballo de a8, sin defensa (neto 3); negras, material −1 */
  const be7 = { fen: tras("N4b1r/pp3kpp/3p4/3npp2/4n3/BP5P/P1P2PP1/R3R1K1 b - - 1 18", "Be7"), turno: "b" };
  assert.equal(A.elMotorGanaLaPieza({ ...be7, evalBlancas: -104 }, "a8"), false, "+1,04 con −1: 2,04 < 2,5");
  assert.equal(A.elMotorGanaLaPieza({ ...be7, evalBlancas: -150 }, "a8"), true, "justo en el umbral");
  assert.equal(A.elMotorGanaLaPieza({ ...be7, evalBlancas: -149 }, "a8"), false, "una centésima abajo");
  assert.equal(A.elMotorGanaLaPieza({ ...be7, evalBlancas: 150 }, "a8"), false, "el signo: es de negras");
  assert.equal(A.elMotorGanaLaPieza({ ...be7, evalBlancas: 0, mateDe: "b" }, "a8"), true, "mate a favor");
  assert.equal(A.elMotorGanaLaPieza({ ...be7, evalBlancas: -2000, mateDe: "w" }, "a8"), false, "mate en contra");
  assert.equal(A.elMotorGanaLaPieza({ ...be7 }, "a8"), true, "sin evaluación, como antes");
  /* la trampa de calidad: la torre de h1 defendida, atrapada por el alfil
     (neto 2); el motor da 0,00 con material −2, y se dice */
  const cal = { fen: tras("6k1/5ppp/8/8/8/3b4/PP5P/6KR b - - 0 1", "Be4"), turno: "b" };
  assert.equal(A.elMotorGanaLaPieza({ ...cal, evalBlancas: 0 }, "h1"), true, "gana la calidad: 2 ≥ 1,5");
});

/* EL ATAQUE DOBLE QUE YA NOMBRA A LA ATRAPADA (Arreglos, revisor de
   ajedrez, 6-dic): 14.g7+ decía el ataque doble y "Atrapa la torre de h8"
   (la misma torre, dos veces) y se callaba que el jaque lo da la dama de
   h5. Con el motor ganando, que es cuando "Atrapa" se dice (v1.69.1). Otro
   mecanismo: un caballo contra la torre encerrada y un alfil, sin jaque.
   "No tiene salida" entra adentro del ataque doble (revisor de ajedrez,
   v1.71.1). Lo legal, al lado: si el ataque no es doble, "Atrapa" se sigue
   diciendo. */
test("el ataque doble que ya nombra a la atrapada se queda solo, y entra el jaque descubierto", () => {
  const ev = { cp: 700, mate: null, mejor: null, segunda: null }, sig = { cp: -700, mate: null, mejor: null };
  const tarjeta = (fen, san) => { const f = filaDe(fen, san, ev, sig);
    return A.explicarJugada(f, san, true, null, A.observarJugada(f, fen), { ranuras: 2 }); };
  const g7 = tarjeta("1nrqkbnr/4p2p/pppp2P1/7Q/3P1B2/2N5/PPP2P1P/R3K1NB w Qk - 0 14", "g7+");
  assert.match(g7, /^Es un ataque doble: el alfil de f8 y la torre de h8, que no tiene salida\. Es un jaque descubierto: lo da la dama de h5\./);
  assert.doesNotMatch(g7, /Atrapa/);
  const nf7 = tarjeta("k5nr/7p/3b4/6N1/8/8/8/4K3 w - - 0 1", "Nf7");
  assert.match(nf7, /^Es un ataque doble: la torre de h8, que no tiene salida, y el alfil de d6\./);
  assert.doesNotMatch(nf7, /Atrapa/);
  assert.match(tarjeta("3k2nr/7p/8/6N1/8/8/8/4K3 w - - 0 1", "Nf7+"), /^Atrapa la torre de h8: no tiene salida\./);
});
