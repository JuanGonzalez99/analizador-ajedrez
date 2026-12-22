/* Cómo se lee gente.json (formato en gente/LEEME.md). Las dos funciones
   viven en el bloque de análisis de la app (`src/analisis-posicion.js`,
   que las usa el explorador de Aprender); acá se sacan de ahí para que
   haya una sola cuenta de la clave del lado de JavaScript. La misma la
   hace `clave` en gente/src/main.rs. Hace falta `npm run juntar` antes
   si se tocó src/ (las pruebas juntan solas). */
import A from "../pruebas/extraer.mjs";
export const { claveGente, leerGente } = A;
