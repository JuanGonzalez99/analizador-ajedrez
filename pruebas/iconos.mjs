/* LOS ÍCONOS DE LA APP INSTALADA (v1.39, "Abrir desde el Compartir de
   chess.com"). Los arma desde el caballo blanco de Cburnett que ya usa el
   tablero (`src/tablero.js`, `cb-wn`), sobre el `--fondo` del sistema de
   diseño, con una barra en `--acento` abajo (la barra de evaluación). Todo
   adentro del 80 % del centro, así sirven también como "maskable" (Android
   los recorta en círculo o en gota). Se corre a mano si cambia el dibujo:
   `node pruebas/iconos.mjs`, y se commitean los PNG de `iconos/`. */
import fs from "node:fs";
import { chromium } from "playwright";
const src = fs.readFileSync(new URL("../src/tablero.js", import.meta.url), "utf8");
const i = src.indexOf('<g id="cb-wn">'), j = src.indexOf('<g id="cb-', i + 5);
const caballo = src.slice(i, j);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">
  <rect width="100" height="100" fill="#1d1f22"/>
  <g transform="translate(19 14) scale(1.4)">${caballo}</g>
  <rect x="28" y="75" width="44" height="6" rx="3" fill="#7cbf5a"/>
</svg>`;
const CH = ["/opt/pw-browsers/chromium", process.env.CHROMIUM_PATH].find(p => p && fs.existsSync(p));
const b = await chromium.launch(CH ? { executablePath: CH } : {});
for (const n of [192, 512]) {
  const pg = await b.newPage({ viewport: { width: n, height: n } });
  await pg.setContent(`<body style="margin:0">${svg}</body>`);
  await pg.screenshot({ path: new URL(`../iconos/icono-${n}.png`, import.meta.url).pathname });
  await pg.close();
}
await b.close();
console.log("iconos/icono-192.png e iconos/icono-512.png");
