/* Pruebas de mover en la hoja (10-dic): lo que el tablero (`tablero.html`)
   le hace a HOJA-DE-RUTA.md cuando Juan cambia una prioridad. Se prueba
   sobre la hoja de verdad y sobre una chica armada acá. Correr: npm test */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { tableroDeLaHoja, moverEnHoja, listaDe, textoDeFicha, MOVIBLES, norm } from "../leer-hoja.js";

const hoja = fs.readFileSync(new URL("../HOJA-DE-RUTA.md", import.meta.url), "utf8");
const abiertos = md => tableroDeLaHoja(md).tickets.filter(t => !t.hecho);
const sigueBien = md => {
  const tb = tableroDeLaHoja(md);
  const dice = (tb.estado.match(/sigue "([^"]+)"/) || [])[1];
  return dice && norm(dice) === tb.tickets.find(t => t.sigue)?.n;
};

/* una hoja chica con lo que complica: ítems pegados y separados por un
   blanco, un tachado en el medio, una etapa vacía y el `---` del final */
const CHICA = `# Hoja

**Estado (10-dic-2026).** La etapa en curso es Uno, y sigue "Primero de uno" con lo demás.

## Arreglos

- [ ] **Arreglo A** (Juan). Texto
      de dos renglones.

- [ ] **Arreglo B** (revisor de UX). Texto.
- [x] ~~**Arreglo hecho**~~ (hecho en la v1.2).
- [ ] **Arreglo C**. Texto.

## Uno (pedido de Juan) · etapa en curso

- [ ] **Primero de uno**. Texto.
- [ ] **Segundo de uno**. Texto.

## Dos

Para qué es la etapa dos.

- [ ] **Uno de dos**. Texto.

## Tres

Sin ítems todavía.

---

## Esperan a Juan

- [ ] ⏸ espera a Juan · **Algo que espera**. Texto.

## Relleno

### Retoques

- [ ] **Retoque X**. Texto.
- [ ] **Retoque Y**. Texto.
`;

test("subir y bajar cada ítem de la hoja de verdad la deja idéntica", () => {
  const tb = tableroDeLaHoja(hoja);
  let vueltas = 0;
  for (const t of tb.tickets.filter(t => MOVIBLES.includes(t.columna))) {
    const lista = listaDe(tb, t), k = lista.indexOf(t);
    if (k > 0) { assert.equal(moverEnHoja(moverEnHoja(hoja, { item: t.n, accion: "subir" }).md, { item: t.n, accion: "bajar" }).md, hoja, t.titulo); vueltas++; }
    if (k < lista.length - 1) { assert.equal(moverEnHoja(moverEnHoja(hoja, { item: t.n, accion: "bajar" }).md, { item: t.n, accion: "subir" }).md, hoja, t.titulo); vueltas++; }
  }
  assert.ok(vueltas > 50, `pocas vueltas: ${vueltas}`);
});

test("subir y bajar una etapa la deja idéntica, y no pierde renglones", () => {
  const { etapas } = tableroDeLaHoja(hoja);
  assert.ok(etapas.length >= 3);
  for (const [k, e] of etapas.entries()) {
    if (k > 0) assert.equal(moverEnHoja(moverEnHoja(hoja, { etapa: e.nombre, accion: "subir" }).md, { etapa: e.nombre, accion: "bajar" }).md, hoja, e.nombre);
  }
  const r = moverEnHoja(hoja, { etapa: etapas.at(-1).nombre, accion: "principio" });
  const orden = x => x.split("\n").sort().join("\n");
  assert.equal(orden(r.md), orden(hoja));
  assert.equal(tableroDeLaHoja(r.md).etapas[0].nombre, etapas.at(-1).nombre);
  /* el `---` que cierra Más adelante queda donde estaba */
  assert.match(r.md, /\n---\n\n## Esperan a Juan/);
});

test("al principio, subir y bajar dentro de su lista", () => {
  const c = moverEnHoja(CHICA, { item: norm("Arreglo C"), accion: "principio" });
  assert.deepEqual(abiertos(c.md).filter(t => t.columna === "arreglos").map(t => t.titulo), ["Arreglo C", "Arreglo A", "Arreglo B"]);
  assert.match(c.mensaje, /«Arreglo C» al principio de Arreglos/);
  /* el tachado y los blancos se quedan en su lugar: se mueven los ítems */
  assert.match(c.md, /Arreglo C\*\*\. Texto\.\n\n- \[ \] \*\*Arreglo A[^]*de dos renglones\.\n- \[x\] ~~\*\*Arreglo hecho/);
  assert.throws(() => moverEnHoja(CHICA, { item: norm("Arreglo A"), accion: "subir" }), /ya es el primero/);
  assert.throws(() => moverEnHoja(CHICA, { item: norm("Arreglo C"), accion: "bajar" }), /ya es el último/);
  const y = moverEnHoja(CHICA, { item: norm("Retoque Y"), accion: "subir" });
  assert.match(y.mensaje, /al principio de «Retoques»/);  /* subir al primer lugar se dice así */
});

test("mover a otra columna: llega, no se pierde nada y el Estado sigue al primero", () => {
  const n = abiertos(CHICA).length;
  const a = moverEnHoja(CHICA, { item: norm("Arreglo B"), accion: "a", destino: "curso" });
  const ta = abiertos(a.md);
  assert.equal(ta.length, n);
  assert.deepEqual(ta.filter(t => t.columna === "curso").map(t => t.titulo), ["Primero de uno", "Segundo de uno", "Arreglo B"]);
  /* lo que va primero en la etapa en curso cambia el "sigue" del Estado */
  const p = moverEnHoja(a.md, { item: norm("Arreglo B"), accion: "principio" });
  assert.ok(sigueBien(p.md));
  assert.match(p.md, /sigue "Arreglo B"/);
  /* a una etapa sin ítems: al final de su texto, separado por un blanco y
     antes del `---` */
  const t = moverEnHoja(CHICA, { item: norm("Retoque X"), accion: "a", destino: "etapa:Tres" });
  assert.match(t.md, /Sin ítems todavía\.\n\n- \[ \] \*\*Retoque X\*\*\. Texto\.\n\n---/);
  assert.equal(abiertos(t.md).find(x => x.titulo === "Retoque X").grupo, "Tres");
  /* a Relleno: al principio de su primer grupo */
  const r = moverEnHoja(CHICA, { item: norm("Arreglo A"), accion: "a", destino: "relleno" });
  assert.deepEqual(abiertos(r.md).filter(x => x.columna === "relleno").map(x => x.titulo), ["Arreglo A", "Retoque X", "Retoque Y"]);
  assert.match(r.mensaje, /al principio de Relleno \(«Retoques»\)/);
  /* Arreglo A tenía un blanco abajo: se va con él y no deja dos seguidos */
  assert.doesNotMatch(r.md, /## Arreglos\n\n\n/);
  assert.throws(() => moverEnHoja(CHICA, { item: norm("Arreglo A"), accion: "a", destino: "arreglos" }), /ya está ahí/);
  assert.throws(() => moverEnHoja(CHICA, { item: norm("Algo que espera"), accion: "principio" }), /espera a Juan/);
});

test("mover en la hoja de verdad deja el Estado bien y respeta los finales CRLF", () => {
  const tb = tableroDeLaHoja(hoja);
  const t = tb.tickets.find(x => x.columna === "arreglos");
  const r = moverEnHoja(moverEnHoja(hoja, { item: t.n, accion: "a", destino: "curso" }).md, { item: t.n, accion: "principio" });
  assert.ok(sigueBien(r.md));
  const crlf = CHICA.replace(/\n/g, "\r\n");
  const c = moverEnHoja(crlf, { item: norm("Arreglo C"), accion: "subir" });
  assert.ok(!/[^\r]\n/.test(c.md));
});

test("ninguna ficha del tablero empieza con un signo de puntuación", () => {
  /* el texto de la ficha arrastraba el ":" de "(Juan, 8-dic): …" o el "."
     que va después del título en negrita: se ve en la primera palabra */
  const malas = tableroDeLaHoja(hoja).tickets.map(t => [t.titulo, textoDeFicha(t).texto]).filter(([, x]) => /^[.:;,)]/.test(x));
  assert.deepEqual(malas, []);
});
