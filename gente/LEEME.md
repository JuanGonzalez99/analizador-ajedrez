# gente.json: qué juega la gente en la apertura

Por cada posición, las jugadas que hizo la gente de 800 a 1400 de lichess
(promedio de los dos), en blitz, rápidas y clásicas. Es de la etapa
"Explorador de aperturas" de la hoja; por qué estos números, en el traspaso,
"El archivo de la gente, medido".

**De dónde sale**: la base pública de lichess, https://database.lichess.org,
con licencia CC0 (dominio público). De noviembre de 2026, desde el 1. Quedan
afuera la bala, la correspondencia, los bots, las abandonadas y las que
arrancan de otra posición.

**El formato**: `posiciones` es un texto con un renglón por posición, de la
más jugada a la menos:

    clave n san n blancas negras san n blancas negras …

`n` es cuántas partidas, y `blancas` y `negras` qué porcentaje ganó cada
uno (el resto son tablas). Una partida que repite una posición cuenta ahí
una sola vez. Entran las posiciones con 20 partidas o más, y
las jugadas con 3 o más y con el 1 % o más: por eso las filas no suman el
`n` de la posición. Se cuenta por posición, así que da igual por qué camino
se llegó. Llega hasta la jugada 12. La clave (7 letras) sale del FEN:
`claveGente` y `leerGente`, en el bloque de análisis de la app (`src/analisis-posicion.js`); `clave.mjs` las saca de ahí.

**Cómo se rehace** (hace falta Rust; baja ~1,6 GB, a 0,5 a 1 MB/s):

    cd gente
    cargo build --release
    curl -s https://database.lichess.org/standard/lichess_db_standard_rated_2026-11.pgn.zst | target/release/gente ../gente.json
    node revisar.mjs

Corta solo al juntar el millón (que `curl` se queje de la salida cerrada es
normal). Las perillas están arriba de `src/main.rs`.
