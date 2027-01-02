# Analizador de partidas — traspaso

Documento para retomar el proyecto. Vive en el repo: **se actualiza en el mismo
commit que el cambio que describe.** Escrito sobre la v17, al día en la **v1.71.1**.

**Hacia dónde va el proyecto ya no está acá: está en `NORTE.md`** (5-nov-2026),
con el orden en `HOJA-DE-RUTA.md`, el sistema de diseño y los gustos de Juan en
`DISENO.md`, y el trabajo de cada noche en `TAREA-NOCTURNA.md`. Este documento
sigue siendo el de **cómo está hecho** lo que hay.

Contiene lo necesario para trabajar sobre el código sin repetir mediciones ya
hechas. **No hace falta ningún otro documento del proyecto.** Las reglas de
método que aparecen acá están reescritas para que se entiendan solas.

---

## 1. Qué es

Una página estática que analiza partidas de chess.com con Stockfish corriendo
**dentro del navegador**. No hay servidor: lo único que sale del teléfono es el
pedido de las partidas a la API pública de chess.com.

Se usa casi siempre desde un celular Android, en Chrome. Eso condiciona todo:
pantalla angosta, memoria limitada, y la pestaña se suspende si el usuario
cambia de aplicación.

**Repo:** GitHub Pages, sirviendo `main`. **Los commits van derecho a `main`,
sin rama ni pull request** —decisión del usuario—: es el único que trabaja acá,
no revisa diffs y no puede probar nada hasta que esté publicado, así que la rama
solo agregaba un paso. **El costo hay que tenerlo presente: cada push es un
deploy en vivo**, así que las pruebas y el chequeo estático se corren ANTES de
pushear, siempre, y los cambios de pantalla se miran en un navegador.

**Archivos que la página pide:**

- `index.html` — la aplicación entera, un solo archivo
- `chess.js` — chess.js 0.13.4 como módulo ES
- `stockfish-18-lite-single.js` + su `.wasm` — el motor, ~7,3 MB, monohilo
- `aperturas.json` — libro de aperturas: `{ posiciones: [...], nombres: {...} }`

(`gente.json`, qué juega la gente en la apertura, está en la raíz desde el
22-dic pero la página todavía no lo pide.)

**Desde la v0.37 la aplicación es `index.html`**, o sea la raíz: la URL quedó
`…github.io/analizador-ajedrez/` en vez de terminar en `/analizador.html`.
`analizador.html` sobrevive como redirect a la raíz, al revés de como estaba,
porque la app vivió ahí muchas versiones y puede estar guardada así en el
teléfono de alguien.

**El redirect lleva un guardia, y no es paranoia.** Quien tenga en caché el
`index.html` **viejo** —el que redirigía a `analizador.html`— entra en un bucle:
ese index manda a `analizador.html` y el nuevo `analizador.html` manda a la
raíz. Pasó de verdad al probarlo. El redirect va en JavaScript y no en un `meta
refresh` para poder marcar el rebote en `sessionStorage`: así ocurre una sola
vez y después queda un mensaje con el enlace, en vez de una pantalla que
parpadea sola. GitHub Pages sirve el HTML con caché corta, así que el caso se
resuelve solo en minutos; el guardia es para esos minutos. En la v18 se borraron cuatro archivos muertos
(`analisis.js`, `motor.html`, `motor-1.html`, `motor-2.html`); están en el
historial. Antes de borrar cualquier otro, confirmar que `index.html` no
lo pide.

---

## 2. Por qué está todo en un archivo

Decisión deliberada, no descuido. La carga de módulos rompió cuatro veces en
este proyecto (extensión `.mjs`, CDN del motor, rutas, un import mal escrito), y
desde un celular no hay consola para diagnosticar. Un archivo elimina esa clase
de fallo entera.

### El balance de hoy (revisado en la v0.92)

El usuario preguntó si esto no había quedado obsoleto, con el argumento de que
el riesgo era de cuando **él subía los archivos a mano desde el celular** y hoy
trabaja con un agente. Vale revisarlo, y la respuesta es que **la decisión sigue
en pie pero por razones distintas de las de entonces**. Conviene tener los tres
grupos separados, porque el que cambie de opinión en el futuro va a necesitar
esto y no el párrafo de arriba solo:

**Lo que ya no es un riesgo:**

- **La subida manual.** Existió y desapareció. Pero mirando el párrafo de
  arriba: **ninguna de las cuatro roturas fue eso.** Fueron extensión, CDN,
  rutas y un import mal escrito. El recuerdo es real, el motivo escrito es otro.
- **Un import roto llegando mudo al celular.** Esto sí se desactivó, y es el
  cambio de fondo desde que se escribió la sección. El chequeo 6 de
  `estaticos.mjs` verifica que el `<script type="module">` entero parsea
  —existe exactamente por eso—, y desde la v0.58 `mirar.mjs` levanta la app en
  un navegador de verdad antes de pushear. Un módulo que no carga ya no se
  descubre en producción.

**Lo que sigue vivo:**

- **Desde el celular no hay consola.** Igual que el primer día. Si algo se rompe
  en vivo, el usuario ve una pantalla en blanco y no puede decir qué pasó; el
  diagnóstico depende de reproducirlo acá.
- **GitHub Pages cachea cada archivo por separado**, y esto no estaba escrito.
  Con varios archivos, un deploy puede quedarle a alguien con el `index.html`
  nuevo y un módulo viejo: los dos se sirvieron bien, y aun así la app está
  rota. Es la misma familia del bucle de redirección del §1, que pasó de verdad.
  **Un archivo único elimina esa clase entera por construcción**, y es hoy el
  argumento más fuerte a favor de no partirlo.

**El argumento NUEVO a favor de partirlo**, que no existía cuando se escribió
esto: el archivo son **368 KB, o sea unos 103.000 tokens**, y no se puede leer
entero. Cada sesión lo paga en greps, y en mantener al día el mapa del §3 para
no tener que leerlo. Partirlo abarataría todas las sesiones futuras. Esa es la
razón de peso hoy, y no la que motivó la pregunta.

**Partirlo es razonable**, pero conviene que sea el único cambio de esa tanda,
para que si rompe se sepa qué fue. No mezclarlo con cambios de lógica. Y está
anotado como **candidato a la v1.0** (§10), que la decide el usuario.

### Partido en `src/`, juntado en un solo `index.html` (25-nov, etapa 2)

**Las fuentes viven en `src/`, en 23 pedazos (`rival.js`, el último, nació con Maia en la v1.58); `index.html` se arma con
`npm run juntar` (`juntar.mjs`) y se sigue commiteando**, que es lo que sirve
GitHub Pages. Así las sesiones leen archivos chicos (desde el 5-dic el más grande es
`estilos-compu.css`) y el teléfono sigue recibiendo un solo
archivo, sin la trampa de la caché de módulos de versiones distintas.

- **Los pedazos no son módulos**: son tramos del mismo archivo cortados en
  renglones enteros, y `juntar` los pega uno atrás del otro sin agregar nada.
  Un pedazo de JS puede abrir un bloque que cierra otro (el `try {` del
  arranque abre en `motor.js` y cierra al final de `gestos.js`). El orden
  es la lista `ORDEN` de `juntar.mjs`; un pedazo nuevo se suma ahí, y `juntar`
  falla si en `src/` hay uno que no está en la lista.
- **Se edita `src/`, nunca `index.html`.** `juntar` no pisa un `index.html`
  editado a mano: lo pisa solo si es lo que escribió la última vez (un sello
  en `git rev-parse --git-path juntado`, que anda también en un worktree) o
  lo del último commit siempre que ese commit sea coherente (su `index.html`
  es juntar sus `src/`); si no, avisa y sale con error. Corre igual desde una
  ruta con espacios o un enlace simbólico. Las cuatro cosas las probó el
  revisor de código en clones (25-nov) y se corrigieron antes del push.
- **El chequeo 0bis cuida este mapa**: cada pedazo de `ORDEN` tiene su
  fila, y cada nombre entre comillas invertidas de una fila del §3 aparece en
  ese pedazo. Solo eso: el texto suelto no lo mira (el revisor encontró "el
  arrastre", escrito suelto, en la fila de `tablero.js`; vive en
  `gestos.js`), así que lo que importa ubicar va entre comillas invertidas.
- **`npm test`, `mirar`, `mono` y `frases` juntan antes de correr**, así que
  lo que se prueba es lo de `src/`. Y el chequeo estático 0 exige que
  `index.html` sea exactamente lo que sale de juntar.
- **La versión vive en `src/registro.js`** (primer renglón), y sigue la regla
  de siempre: sube si cambia `index.html`.
- **Los marcadores de los extractores no se movieron** (siguen en el
  `index.html` armado, que es lo que leen `extraer.mjs`, `extraer-tablas.mjs`
  y `frases.mjs`). El bloque de análisis quedó repartido en tres pedazos
  `analisis-*.js`.
- **Verificado al byte**: el `index.html` armado es idéntico al de la v1.0.8
  (`cmp`), `npm test` verde, y de las 55 capturas de `mirar`, 53 iguales al
  byte; las otras dos son el ruido conocido (`encadenadas`, a mitad del
  cálculo, y `mes-varias`, la barra de carga). Como el archivo servido no
  cambió, no hubo versión nueva: sigue la v1.0.8.

### Cómo se prueba sin navegador

```bash
npm test
```

Las pruebas viven en `pruebas/` y son archivos del repo desde la v18 (antes se
armaban a mano en cada sesión).

**El reporte es `dot` a propósito, y es una decisión medida.** El reporte TAP
que trae node por defecto imprime cuatro renglones por prueba —`ok N`,
`duration_ms`, `type` y el cierre—, o sea **44.338 bytes** con 243 pruebas. Con
`--test-reporter=dot` la misma corrida son **731 bytes**: 60 veces menos. Un
punto por prueba que anda, y **cuando una falla se imprime igual todo lo que
sirve** —el `AssertionError`, el mensaje, `actual` y `expected`, y el archivo
con la línea—; se calla solo la lista de las que anduvieron. Se verificó
inventando una prueba que falla, no suponiéndolo. Importa porque esa salida la
lee un agente con ventana de contexto finita, y 44 KB por corrida es un
presupuesto que se paga en cada `npm test`.

**`.claude/settings.json` se versiona, y es el único de esa carpeta.** Tiene una
sola cosa: denegar el servidor MCP de github, que este repo no usa porque pushea
derecho a `main`. Va commiteado porque la guarda tenía que valer **en las
sesiones nuevas**, y el contenedor clona limpio: un archivo ignorado no existiría
ahí. El `.gitignore` pasó de `.claude/` a `.claude/*` más `!.claude/settings.json`,
así que el resto de la carpeta —que es estado de la herramienta, no del
proyecto— sigue afuera.

Hay **dos bloques extraíbles**, cada uno delimitado por dos marcadores. Ninguno
toca el DOM ni el motor al cargarse, así que se sacan del HTML y corren en node:

| Extractor | Bloque | Qué tiene |
|---|---|---|
| `pruebas/extraer.mjs` | análisis | `derivarFilas`, `categorizar`, `quedaComible`, `capturaBuena`, `winPct`… |
| `pruebas/extraer-tablas.mjs` | tablas | `textoPct`, `rangoWilson`, `esMala`, `tasa`, `contraste`, `censoCadencias`, `desenlace`, `textoDesglose`… |

**Los cuatro marcadores son contrato: si se mueven, se rompe el arnés.** Los
extractores detectan solos qué exportar, así que agregar una función no obliga
a tocar nada. `extraer.mjs` además exporta `desde(html)`, que arma el bloque de
cualquier versión: lo usa **`npm run frases`** (`pruebas/frases.mjs`, v1.0.4)
para recorrer las 2.312 jugadas legales de las partidas de prueba y listar lo
que la tarjeta dice distinto del último commit, sin motor (cubre
`observarJugada`, no lo que depende de la evaluación). Con `--frase texto`
(v1.0.6) lista además todas las jugadas donde la tarjeta de ahora dice ese
texto, cambien o no. **Desde la v1.21 tiene una segunda pasada con el motor de
verdad** (`pruebas/frases-motor.mjs`): las partidas de prueba, doce armadas
por Stockfish con errores sembrados (`pruebas/frases/armadas.pgn`, las arma
`pruebas/frases-armar.mjs`) y los casos que citó la hoja de ruta, con las
evaluaciones guardadas en `pruebas/frases-motor.json` (el mismo motor y los
mismos comandos que la nube: dan igual en cualquier compu; solo se analiza lo
que falta). Arma ~950 tarjetas como `pintarRevision`, lista lo que cambió y
marca **OJO** lo que se contradice: una buena con el rumbo para abajo o con
una frase de pérdida, una mala sin su "Había" o sin su pérdida, una mala que
solo elogia, la misma marca dos veces. `npm test` corre las mismas reglas
sobre la caché y exige cero, más los casos de la hoja uno por uno.

`pruebas/tira.mjs` es la cuarta pieza y no se corre sola: son funciones que
usan las maquetas y `mirar.mjs` para comparar variantes de un pedazo de
pantalla, medir alineaciones y detectar cosas pegadas o encimadas
(§4untrigies).

Lo que no se puede probar así es el motor y el DOM. Para eso está
`pruebas/estaticos.mjs`, con ocho chequeos que ya agarraron errores reales:

1. Todo `id` referenciado en JS existe en el HTML.
2. Toda tabla tiene su elemento de leyenda.
3. Todo lugar que asigna la partida elegida rehabilita los botones.
4. No quedan tablas ni leyendas huérfanas — restos de una tabla borrada a medias.
5. Toda tabla vive dentro de un contenedor que scrollea.
6. El `<script type="module">` entero parsea. Los extractores solo miran dos
   pedazos, así que un error de sintaxis en la interfaz o en el motor no lo
   agarraba nada y aparecía como pantalla en blanco en el celu. Y (6bis,
   v1.0.8) toda función de nivel superior tiene quien la llame.
7. El traspaso dice en qué versión está al día, y coincide con el HTML.
8. **Ningún `/* … */` adentro de un `innerHTML = \`…\``.** Ahí no es un
   comentario, es texto, y se imprime en la pantalla. Rompió cinco tablas en la
   v0.50 (§4terdecies).

**Aun así, nada de esto ve la pantalla.** Los errores más caros del proyecto
—una columna recortada en el celu, una tabla que contestaba la pregunta
equivocada, un comentario impreso en el medio de cinco tablas— aparecieron
mirando el celular, no corriendo pruebas.

**Regla que salió de eso (v0.51): un cambio que toca lo que se dibuja se MIRA en
la pantalla, no solo se mide.** El comentario impreso se escapó porque se
verificó el cambio de forma estrecha —midiendo la alineación de una columna— y
no se miró la página.

### El tercer chequeo: mirar la pantalla (v0.58)

```bash
npm run mirar
```

De la v0.42 a la v0.57 esto se rearmaba a mano en cada sesión. Desde la v0.58
vive en el repo, en `pruebas/mirar.mjs`, por el mismo camino que hicieron las
pruebas en la v18. Levanta un servidor sobre el repo, abre `index.html` en un
Chromium headless **en modo simple**, analiza una partida y deja capturas en
`capturas/` (ignorado por git). **No toca `index.html`**: no viaja al sitio y no
cambia nada de lo que se ve en el celular.

**El Chromium lo busca `abrirApp()` en `tira.mjs`, primero en
`/opt/pw-browsers/chromium`** (5-nov-2026). Es un enlace que el contenedor
mantiene apuntando a la versión que trae; las rutas con número
(`chromium-1194`) envejecieron, y `mirar` explotaba pidiendo
`playwright install`, que no hay que correr. Si vuelve a pasar, la ruta está ahí.

**Saca también los monitores de verdad, 1366×768 y 1920×1080** (27-nov-2026,
Juan: *"es una app de celu adaptada a PC"*). Hasta ahí la compu se miraba solo a
1280×800 (y a 1000 en algunos chequeos), y por eso nadie vio que a 1920 la
página quedaba topada en 1110 ni que a 1366×768 la Partida no entraba. Al final
de `mirar.mjs` recorre inicio, Partida (en la 15, el ??), Ajustes, Mes y
Posiciones a los dos tamaños, **a escala CSS** (un monitor a 100 % es 1x; la de
1920 son ~2.800 tokens si se mira, ~1.400 la de 1366), en `ancho-1366-*` y
`ancho-1920-*` —el prefijo las saca de la comparación byte a byte del celu—, e
imprime `monitores:` con lo que hay que bajar para ver cada pantalla entera y
el lado del tablero. Un OJO si la Partida o Posiciones no entran, y otros
cuatro que miden lo que hace que una pantalla se sienta de celu
(`DISENO.md` §1.12): lo dibujado ocupa menos de 3/4 del ancho a 1920 (salvo
el Mes y donde el tablero ya toma el alto), el tablero mide menos que el alto
menos 130, Ajustes sube desde abajo, y los botones de pasar jugadas tienen 44
o más de alto. El 27-nov saltan nueve, uno o más por cada ítem de "La compu,
hecha para la compu" de la hoja de ruta: se apagan a medida que se hacen.
**Ese mismo día se generalizaron** (Juan: Posiciones no daba ningún OJO y se
seguía sintiendo de celu): en toda pantalla de compu, `dedo` (botones de 44
o más, sin el riel ni los campos), `icono` (solo ícono y no universal),
`listo` (un "Listo" a la vista) y `columna` (qué parte del alto del tablero
ocupa lo del costado; menos de la mitad es OJO). El recorrido suma el menú de
Nueva partida, que se abre de nuevo después de cada cambio de tamaño porque
el resize lo cierra, y Armar. Capturas `ancho-1366-posicion-menu`,
`ancho-1366-armar` y sus pares de 1920.

**Entra por la lista del mes, no pegando el PGN, y eso es una regla que costó un
bug.** Desde la v0.63.1 el arnés **falsea también la API de chess.com** —el
listado de meses y el JSON del mes, armados a partir del propio PGN de prueba— y
entra buscando el usuario, eligiendo la partida y tocando "Analizar", que es el
camino que usa el usuario. Antes pegaba el PGN, que era el más fácil de
programar y **el único donde el motivo del final no existe**: por ese atajo se
publicó una versión donde el motivo no se veía nunca. Ver §4terdecies.

**El motor va falseado, y es lo que lo hace usable.** El wasm real tarda minutos
por partida —medido: profundidad 13 sobre 25 jugadas no terminó en 10 minutos en
un contenedor—, así que se sirve un worker de mentira en lugar de
`stockfish-18-lite-single.js`. Habla el pedacito de UCI que usa la clase `Motor`
—`uci` → `uciok`, `position fen`, `go` → dos líneas `info` y un `bestmove`— y
contesta de una tabla FEN → evaluación armada de antemano con chess.js. La
partida corre entera en segundos.

**El mate NO se puede inventar con un número, y por eso el falso lo calcula.**
Devolviendo siempre centipeones, la última jugada de una partida que termina en
mate salía "Error grave, pierde 8.29" y la barra decía "+0.00": la pantalla
donde vivía el bug del `mate 0` era justo la que el arnés no sabía dibujar. Se
resuelve con chess.js, que es barato: posición mateada → `mate 0`, hay una
jugada que matea → `mate 1`. Con eso recorre el mismo camino que el motor real.

**Las capturas salen a 412 x 760, y el tamaño es una medición.** Sobre una
captura del celular del usuario, sacando la escala del tablero —que mide 360 CSS
de ancho—, su viewport es de ~420 x 810 con la barra de direcciones escondida y
~745 de alto cuando está visible. 412 x 760 es el caso apretado. Hasta la v0.64
el arnés dibujaba a 412 x 915, y con 155 px de más no se podía dimensionar
cuánto entra de verdad en la pantalla.

**Hay varias partidas y se elige cuál:** `npm run mirar <nombre>` lee
`pruebas/partida-<nombre>.pgn`. Están la larga de 36 jugadas (`de-prueba`, la de
por defecto), una que termina **en mate**, una que termina **ahogada** y
`doble`, donde en la jugada 5 un peón ataca al alfil y al caballo a la vez. Existen
porque *cómo termina la partida* es una pantalla propia y la larga no llega
nunca a ninguna de ellas.

**El motor falso TARDA a propósito en las jugadas probadas (v0.79).** Una
posición que no está en su tabla es, por definición, una jugada inventada: ahí
demora 400 ms —`MOTOR_LENTO` lo cambia— y en el resto contesta al toque. Sin esa
demora no se puede mirar si el tablero dibuja **antes** de que vuelva el motor,
que es lo único que la v0.79 cambió: contestando en el mismo tick, todo parece
instantáneo y la pantalla pasa la prueba sin haberla dado. El análisis de la
partida no paga nada, porque esas posiciones sí están en la tabla.

**Un artefacto del motor falso, para no perseguirlo:** puede mostrar "MEJOR: la
jugada" al lado de una pérdida grande, porque inventa la mejor y la evaluación
por separado. El motor de verdad no puede decir las dos cosas a la vez.

**Las evaluaciones son inventadas y hay que saberlo:** los veredictos que se ven
en esas capturas no significan nada. Lo que se verifica es la **disposición**.
La forma de la curva está elegida a mano —apertura pareja, desplome,
recuperación, definición— y hay cuatro desplomes de una sola jugada, porque sin
ellos ninguna categoría mala se dispara y la curva sale sin marcas, que es justo
lo que hay que mirar.

**Los estados que faltaban (22-nov-2026, `APRENDIZAJES.md`).** Nueve de
catorce lavados de la etapa 1 se escaparon porque la zona se miraba en el único
estado, ancho o pantalla que traía el arnés. Desde entonces `mirar` suma, con
capturas **nuevas** (las de antes quedaron iguales al byte):
`ancho-barra-horizontal`, `ancho-lista-abajo` (la lista de 1600×900 bajada
hasta el final), `ancho-mes-hover` (el título de una sección con el puntero
encima) y un Mes de **cinco partidas** al final (`ancho-inicio-varias`,
`ancho-mes-varias`, `mes-varias`), que es lo único que cambia la API falsa y
por eso va después de todas las demás. Y cuatro renglones que se leen sin
mirar: **"texto cortado"** (todo lo que sale con "…" salvo nombres y
aperturas, a 386, 1000 y 1280, en la Partida y el Mes: tiene que dar `[]`),
**"lista, 1600×900"** (cuánto asoma de una fila cortada arriba y abajo, con la
lista arriba y bajada), **"mes, hover"** y **"bordes en la compu"**, que pone
en una línea dónde abren y cierran la Partida, el Mes y el inicio a 1000 y a
1280. Medido la primera vez: la Partida abre 9 px más adentro que el Mes con
la barra horizontal (108 contra 99 a 1280) y 11 más afuera con la vertical
(88), que es la de fábrica; va a Relleno para que lo juzgue el revisor.

**La partida a medias (1-dic-2026, prevención de la v1.17).** Lo último de
`mirar` es `revisarAMedias()` (`pruebas/amedias.mjs`): levanta otra app con
el motor de mentira demorado (400 ms por posición, y la de después de la
primera jugada cuatro veces más, para leer la inicial sin ninguna fila),
corta el análisis a medias a 1366 y compara cada pieza de seis jugadas ya
analizadas —tarjeta, cuadritos, barra, celda de la tira y de la planilla
con el tiempo, la x de cada marca de la curva— y la inicial con lo mismo al
terminar, en `partida-reloj` y en `partida-negras` (desde un FEN, juegan
negras; el falso arranca desde el FEN desde la v1.17). El renglón
**"a medias"** tiene que dar `difiere` 0, `maxNoTocable` ≤ `minTocable` (el
contraste efectivo de lo que no se toca contra lo que sí) y `apagados` [].
`apagadosATeclado()` (tira.mjs: botones que se ven apagados y no toman el
mouse, sin `disabled`) corre además en el inicio y en la Partida. Probado
metiendo de vuelta cada error que vino a atajar. Desde la v1.43 (las
pendientes se tocan) además: `caminos` (tira, Fin, teclado y curva llegan
a la misma última jugada), el relleno que no se mueve encadenando entre
dos pendientes sin cifra, y la tarjeta de una pendiente igual a la de esa
jugada al terminar (título y Pensó).

**Las cuatro del revisor sobre la v1.22 (3-dic-2026, `APRENDIZAJES.md`).**
Antes de la de a medias corre `revisarLargos()` (`pruebas/largos.mjs`), otra
app con la partida de prueba y los dos jugadores de 25 letras
(`partidaFalsa({ nombres })`): el renglón **"nombres largos y en serie"**
tiene `cortado` (texto sin "…" o que deja ver menos de 110 px, en la Partida
con cada pestaña, el inicio y el Mes, a 386 y en cada `COMPU`) y `seSale`
(la tinta pasa el borde de su caja, o la página tiene scroll de costado),
que tienen que dar `{}`, y `encadenar`: `quietoAlEncadenar()` (tira.mjs)
toca en serie cada grupo de hermanos de la Partida (tres mejores, planilla,
tira, botones de pasar) a 412, 1000, 1366 y 1920, de fábrica y con cada
prendido, y avisa si el grupo o el tablero se mueven entre un toque y el
siguiente. Y en cada monitor de la pasada de la compu, dos más:
**"hover contra lo elegido"** (`hoverComoElegido()`, `:hover` forzado por
CDP: el hover no dibuja la misma marca que `.sel`/`aria-*`; dos fondos
cuentan si son de la misma familia de color) y `estirado` en "monitores"
(`estirados()`: un número a más de 240 px de su rótulo o su jugada en el
mismo renglón). Suma ~1,5 min.

**Posiciones y el toque (26-nov-2026, prevención de la v1.1).** Al final de
`mirar`, después del Mes de varias, se abre `#fen=<arranque de la partida>&color=w`,
se juegan las blancas tocando el tablero y el falso contesta las negras: un
tercer diccionario `R` en `falso.mjs` lleva cada `position fen X moves …` de
la partida a la jugada que sigue (el análisis nunca manda `moves`, así que no
cambia nada de antes). Capturas `posicion` (vacía), `posicion-jugadas` (con
la partida entera; con `mirar mate` o `ahogado`, la pantalla del final) y
`ancho-posicion`; el renglón **"posiciones"** tiene que dar
`deshacerSeMovio` 0 y 0. Y **"toque, …"** en la Partida, el Mes, el inicio y
Posiciones (412): los `button`/`select` a la vista con menos de 48 contando
`::before`/`::after` absolutos (DISENO §1.7) y los vecinos a menos de 12.
Medido la primera vez: Posiciones 44 de alto; Partida "‹ ›" 34×44 y Girar
33×48; Mes los selects y el "?" a 44–45; inicio el select de meses a 45.
Desde la v1.2 suma el final, que la partida de prueba no alcanza: un mate en
una y un ahogado en una jugados por Juan (`posicion-mate`, `posicion-tablas`,
renglones **"final, …"**: Deshacer y el tablero tienen que dar 0 contra la
pantalla vacía) y la hoja abierta (`posicion-hoja`). `mirar mate` y `mirar
ahogado` se caen antes de llegar (en la pasada de la compu; a Relleno). Y tres
renglones más, del revisor: **"llega terminada"** (un link ya en mate: la
tarjeta sí, "Otra vez" y Deshacer no), **"hoja sobre tablero"** (el aire entre
la hoja abierta y el tablero a 412×745, 386×745 y 412×760; OJO si es menos
de 8) y **"títulos, …"** (texto a la vista a 22 px con un peso que no sea
700, §1.4; en la Partida, el Mes, el inicio y los dos finales).

**Dos trampas que ya costaron tiempo, las dos anotadas en el archivo:**
- `load_pgn` devuelve `false` y **no tira**. Un PGN de prueba escrito a mano con
  una jugada 19 imposible entró como una partida de cero jugadas y el arnés se
  colgó diez minutos esperando una pantalla que nunca iba a llegar. Es el mismo
  error que la regla de §10: nunca afirmar de memoria una posición.
- Redirigir la salida por un pipe la bufferiza, así que "no imprime nada" no es
  lo mismo que "está colgado". Se pierde media hora ahí.
- **El worker falso se arma con una plantilla, así que una comilla invertida
  adentro la corta al medio.** Pasó escribiendo un comentario en el código del
  worker: el error que tira node es `SyntaxError` en una línea que se ve
  perfecta, y no dice nada de comillas.

### El cuarto chequeo: el mono (v0.178.3)

```bash
npm run mono                       # 12 recorridos, ~10 min
npm run mono -- --n 3              # una pasada corta, ~2-3 min
npm run mono -- --semilla 1234     # repetir uno que falló
npm run mono -- --regla "barra sin trabajo" --html viejo.html
```

`pruebas/mono.mjs` usa la app al azar —analizar el mes, Parar, tocar filas,
volver, cambiar de mes, recargar, esperar— con el motor y la red tardando
desparejo (el motor entre 0 y 25 ms, y uno de cada veinte hasta 400; los
meses entre 0 y 1,5 s, o sea que llegan fuera de orden), tres motores y la
mitad de las veces la caché llena, y el ancho al azar entre 386 y 412. Y
desde el 25-nov, uno de cada cuatro recorridos con `chess.js` tardando 7 s
(un celu con mala señal: el temporizador del script clásico es de 6).
Mientras tanto vigila **once principios que valen para cualquier pantalla**
(generalizados el 21-nov a pedido de Juan: la primera tanda nombraba la barra
y el botón del mes, y atajaba un error y su primo):

1. Sin trabajo, nada dice que trabaja (barra, "Analizando", "Cargando…" más de 4 s).
2. Lo que se repite, cuadra (y un "x de y" nunca se pasa).
3. Nada se contradice: empezar y Parar no se ofrecen juntos.
4. Sin trabajo, nada se mueve solo (`layout-shift` ≥ 0,05, en todas las pantallas).
5. Nada se sale del ancho.
6. Todo lo que se toca responde (algo cambia en 1,5 s).
   6bis. También antes de que arranque el módulo, y no se repite solo: en
   los recorridos con `chess.js` lento se toca un botón al azar de los que
   se ven antes de `MODULO_OK`; al arrancar no puede haber diálogo,
   descarga ni algo abierto (`aria-expanded`) sin un toque nuevo (v1.0.10;
   revisor de UX). Si toca Buscar, antes escribe "otro", y el pedido a
   chess.com tiene que ser de "otro" (el usuario guardado no le gana). Uno
   de cada tres recorridos lentos tiene `chess.js` en 404: a los 8 s el
   estado tiene que decir "no pudo arrancar" (regla "aviso falso sin
   módulo"). Nació en rojo con la v1.0.9 y quedó verde con el arreglo.
7. Ir y volver no cambia nada (sin las precisiones si en el medio corrió algo).
8. Recargar no pierde nada (con las precisiones).
9. Todo trabajo termina, y Parar para en 15 s.
10. Ningún error en la consola.
11. Sin error de verdad, no hay cartel de error (`#errores` oculta y sin
    `hubo-error` con el módulo arrancado; 25-nov, revisor de código). Nació
    en rojo (semilla 1) y quedó verde con el arreglo de la v1.0.9.
12. Sin trabajo, la pantalla no queda prendida ni suena; con trabajo, sí (v1.12, el sonido en la v1.13). El
    mono reemplaza `navigator.wakeLock` por uno falso que cuenta las pedidas.
    Validada contra dos versiones rotas a propósito (una que nunca la
    suelta, otra que nunca la pide): cada una la rompió en el primer
    recorrido.
13. Cada evaluación guardada es la de su posición (v1.26, revisor de
    código): cada segundo y medio se lee la caché (las partidas y las
    posiciones sueltas de `posGuardar`) y cada evaluación tiene que dar lo
    que el motor de mentira contesta para esa posición. Para que el cruce
    pueda pasar, el falso se porta como el envoltorio del Stockfish del repo:
    `position`, `ucinewgame` y `stop` en el acto, `setoption` espera, y `stop` lo corta en el acto
    con otra cifra (un centipeón menos), así que una respuesta cortada que
    se guarde como buena también salta, y un `go` con el motor pensando lo
    cuelga, como al de verdad. Para que el cruce tenga tiempo de
    pasar, uno de cada tres recorridos usa un falso lento (300 a 700 ms
    por posición, como el de verdad en el celu) y abre con la escena
    "analizar el Mes, parar, pedirlo de nuevo enseguida" (con
    `PARAR_Y_SEGUIR=1`, todos; con `REGISTRO=1`, cada falla trae el estado y
    las últimas líneas del registro de la app). Al cierre, si hay trabajo
    y Parar no se ve (en la Partida y el Mes no está, "a un ‹"), vuelve al
    inicio para pararlo. Validada contra la v1.25: saltó en los dos
    recorridos forzados; con el falso rápido no saltaba nunca.

Lo específico de la app queda en dos listas chicas de `mono.mjs`: `EN_CURSO`
(las palabras con que dice que trabaja) y `CUADRAN` (los números que se
repiten en dos lugares: faltan/sin analizar, el recuento y las filas,
ganadas + tablas + perdidas). Una pantalla nueva entra sola a casi todo; si
dice "Bajando…" o repite un número, se suma a la lista. Una regla rota
cuenta si sigue rota 300 ms (o su plazo). "Trabajo" es Parar a la vista, y se
cuenta con el valor viejo de cada cambio de clase: una partida de la caché lo
prende y apaga en el mismo instante y mirando el estado no se veía.

**Por qué**: los errores de la v0.175 (la lista empujada al cargar) y la
v0.178.2 (Parar dejaba la barra andando) vivían entre foto y foto, y el
arnés de capturas solo recorre el camino feliz. **Se validó contra las dos
versiones de antes de cada arreglo** y los encontró solo, sin decirle dónde
mirar: la barra y "Analizando" sin trabajo y "conteo vs botón" en la de antes
de la v0.178.2; "se mueve solo" (0,078, `zonaPartidas`) en la de antes de la
v0.175, en 8 de 10 recorridos con los principios generales. En la primera corrida sobre la
versión de hoy encontró uno nuevo, arreglado en la v0.178.3: al cambiar de mes
quedaba el botón del mes anterior mientras decía "Cargando…".

**La app es un módulo**, así que el mono no ve `OCUPADO` ni `PREC`: todo se
lee de la pantalla (ocupado ⇔ Parar sin `.oculto`; la vista, por las clases
del body). Es a propósito: lo que importa es lo que se ve.

**Cuánto cuesta**: en tokens, casi nada —imprime una línea si todo está bien
y tres por cada regla rota—; en tiempo, ~45 s por recorrido. No va en
`npm test` por eso: se corre una pasada corta después de tocar algo que corre
solo, y **los miércoles la tarea nocturna corre 30** (`TAREA-NOCTURNA.md`). La semilla repite el recorrido casi igual pero no byte a
byte: el reloj de verdad mete ruido.

**Una regla que salta "por el entorno" se investiga el mismo día** (1-dic,
v1.14.1), aunque salga igual con la versión vieja. En la compu de Juan
"error en la consola: Failed to fetch" salía en uno de cada tres recorridos
y se lo dio por ruido: era la app, que anotaba como error los pedidos que
corta su propia recarga, y abajo tapaba un error real (cambiar de mes con
el Mes corriendo, `APRENDIZAJES.md`). Un ruido que se acepta deja ciega a
la regla para todo lo que la rompa después.

**Cuando aparece un error que el mono no vio**, la pregunta es qué regla
rompió, y se suma a `REGLAS` en `mono.mjs` con su porqué. Si una regla salta
sin error de verdad, se ajusta la regla, no se la apaga: el pie que bajaba 19
px durante "Cargando…" (0,007) es por qué el corte de saltos está en 0,05.

**Lo que no pudo mirar, lo dice** (4-dic, prevención de la v1.27): una
regla que tira, la base que no se lee, el navegador sin `layout-shift`, un
"conteo vs botón" sin "Analizando" a la vista y toda fila de `CUADRAN` que
no se aplicó en ningún recorrido salen en un renglón final, `mono: se
salteó — …`. Algunos son normales en una tanda corta (con `--n 2` puede no
haber ningún conteo); lo que no puede pasar es que una regla tire siempre
sin que nadie lo sepa.

---

## 3. Mapa del archivo

Desde el 25-nov las fuentes viven en `src/` y `index.html` se arma con
`npm run juntar` (§2). **Se lee y se edita el pedazo, no `index.html`.** En
el orden en que se juntan:

| Pedazo | Qué hay |
|---|---|
| `cabeza.html` | doctype, `<head>`, abre `<style>` |
| `estilos.css` | el CSS del celu y lo común: tokens, campos, Ajustes, tablas, pantallas, la Partida, la tira, la lista |
| `estilos-compu.css` | [PC] desde "EN PANTALLA ANCHA, DOS COLUMNAS": las media queries de 950/1000/1500, el Mes y el inicio en la compu, el hover, `prefers-reduced-motion` |
| `cuerpo-arriba.html` | cierra `<style>`, arranca el `<body>`, abre el `<script>` clásico |
| `registro.js` | `<script>` clásico: **`window.VERSION`** (primer renglón), registro, captura de errores, `mostrarError`, el aviso de un toque (`avisar`/`borrarAviso`, el cartel de abajo, v1.27), el temporizador de 6 s, panel de diagnóstico |
| `cuerpo.html` | el HTML de las tres pantallas, Mis posiciones (`zonaMisPos`, la entrada del módulo desde la v1.37), Posiciones, Armar posición (`zonaArmar`, v1.4), la barra de los módulos (`navMod`, v1.3), las hojas, el aviso de un toque (`aviso`, v1.27) y el pie; el script clásico que pliega la cabecera con usuario guardado (v1.27); abre `<script type="module">` |
| `analisis-evaluacion.js` | bloque de análisis (desde su marcador): evaluación, geometría, "acá se te fue" (`seTeFue`, v1.51), el momento crítico (`momentoCritico`, `esRecapturaDe`, `CRITICO_TOPE`, `CRITICO_SEPARA`, v1.52), `quedaComible`, `cambioEn`, categorías, `categorizar`, `derivarFilas` (y `derivarTramo`, la partida a medias, v1.17), la nube al final (`claveNube`, `nombreNube`, `porElCano`, `descifrarNube`, v1.18), `limpiarFen` (desde la v1.5), qué golpe lleva una jugada (`tipoDeSon`, v1.40), la barra en vivo (`barraProvisional`, `ladoVivo`, v1.41), `partidaCompartida`, `numeroDePartida` y `ofreceInstalar` (v1.39), cuál se analiza sola (`ultimaParaAnalizar`, `PLAZO_SOLA`, v1.44), `prepararPartida`, `precisionesRapidas` (con `turnoDeFila`/`numeroDeFila`, v1.5), `repartir` (y `turnero`, v1.16), el reloj (`leerCadencia`, `relojesDe`: lo que pensó cada jugada y, desde la v1.48, cuánto quedaba, `quedan`; qué dice Pensó sin reloj para restar, `sinRelojDice`, v1.53), la curva |
| `analisis-explicacion.js` | la explicación de la jugada: `partesDeLaExplicacion` y sus frases |
| `analisis-posicion.js` | lo que se ve mirando la posición: `observarJugada`, `enPeligro`, `atacantesDe`, `estaAtrapada` y `seComeAlQueAtrapa` (v1.4.1; desde la v1.69.1 = `comeAlQueAtrapa` o `seSalvaConOtra`); y `aperturaEs`. El explorador con tus partidas (v1.55): `sansDelPgn`, `arbolMio`, `PLIES_EXPLORADOR`, `finExpl`; y la gente (v1.60): `claveGente`, `leerGente`, `gentePara`, `filasJuntas`; dónde te equivocás (v1.61): `malasDeFilas`, `seVaMio`, `fraseSeVa`. Cierra el bloque de análisis |
| `motor.js` | el arranque (`MODULO_OK`, abre el `try`), `pintarExplicacion` y `encajarExplicacion` (la explicación no pasa de lo que reserva la tarjeta: saca la última frase no `fija`, v1.30; `window.__pintarExplicacion` para `mirar`), `irAPantalla`, `mostrarVista` (con la barra de los módulos: `conBarra`, `conRiel`, `barraA`, el scroll que la corre), `pintarCamino` (el camino de la compu, v1.10), `estado` y `avisarOcupado` (el aviso con Parar adentro, v1.27), la barra, caché (IndexedDB, con `poner` para lo que llega de la nube, v1.18, y las posiciones sueltas para retomar: `cache.posLeer`/`posGuardar`/`posLimpiar`, v1.13), `plazoActivo` (v1.13), clase `Motor` (un pedido adentro del worker por vez: `cola`, `vuelo`, `despachar`, `recibir`, `enviar`; `cortar` saca los de la cola y le manda `stop` al que piensa, v1.26), `pool` (cada motor guarda su arranque en `listo`, v1.14; `cortar`, lo que hace Parar, v1.26), `prenderMotores` (v1.14), `evaluarPosiciones` (avisa cada posición con `alEvaluar`, v1.17; `analizar` con `buscar`, las jugadas de `searchmoves`, v1.34), aperturas, lo que juega la gente (`GENTE`, `cargarGente`; desde la v1.62, para Aprender y Posiciones), `analizarPartida` (con `alParcial`, la partida a medias, v1.17) |
| `tablero.js` | arrastrar la pieza en cualquier tablero (v1.70: `arrastrarEn`, `haloEn`, `nuevoHalo`, `casillaBajo`, `SOLTADA`, `recienArrastrado`); `dibujarCurva`, temas y modos de Ajustes, `verAjustes` (en la Partida del celu, debajo del tablero y sin velo, v1.27; y en la compu `pastillasAjustes` y `colgarAjustes`, v1.9; las pastillas de cualquier menú con selects, `pastillasDe`, v1.19), la previa, las tres mejores (`pintarAlternativas`), comidas, flechas y marcas (`svgMarcas`), `dibujar`, la pieza que se mueve (v1.33: `moverPiezas`, `jugadaEntre`, `deslizar`, `DURA_PIEZA`, `sinMovimiento`) |
| `interfaz.js` | el estado global (`PARTIDAS`, `R`, `IDX`…), la tira (`medirTira`, `centrarTira`; con movimiento desde la v1.33, `moverTira`, `curvaEntra`, `pararTira`), `irA` (hasta `ultimaJugada`, que a medias es la última de la partida, v1.43); la Partida en su entrada del historial (v1.66.2: `anotarPartida`, `window.__partida` para el arnés) |
| `variante.js` | probar jugadas: `abrirPrueba`, `probarJugada`, la tira y la planilla de la variante; la línea del motor y jugar la mejor (v1.50: `laQueSigue`, `hayLineaDelMotor`, `seguirLaLinea`, `jugarLaMejor`) |
| `inicio.js` | preferencias guardadas, lo que llega del Compartir de chess.com (`buscarCompartida`, `abrirCompartido`, v1.39) y ofrecer instalar (`ofrecerInstalar`, v1.39), cuántos motores, el usuario y "cambiar", `cargarMes`, el recuento, `filaDePartida` y `cabTabla` (la tabla de la compu, v1.15), `pintarFilas`, `buscarAperturas`, `pasarMes`/`pintarPasoMes`, `abrirPartida`, `ocupado` (y lo que evita que el celu corte el análisis: el sonido, `prenderSonido`/`apagarSonido`, v1.13, y la pantalla, `pedirPantalla`/`soltarPantalla`, v1.12), `analizarElegida` (con la partida a medias, `RP`, v1.17), la nube (`traerDeLaNube`, `URL_NUBE`, v1.18), la última partida sin pedirla al final (v1.44: `intentarSola`, `alVolver`, `soltarLaSola`, `callada`; las variables `SOLA`, `SOLA_PEDIDA`, `PROG_SOLA`, `SOLAS_PARADAS` viven arriba de todo) |
| `mes.js` | `correrMes` (con dos partidas a la vez desde la v1.16: `lanzar`, `proxima`), banco de pruebas (y `barridoDeMotores`, cuántos motores rinden, v1.17.1), todo lo analizado (`barrerCache`, `reDerivar`, `filasDelUsuario`) |
| `tablas.js` | bloque de tablas (entre sus marcadores): `textoPct`, `pctPuntos` (el explorador), `rangoWilson`, `tasa`, las que pintan tablas, `censoCadencias`, `desenlace`, `tiempoCorto` |
| `mes-pintar.js` | `pintarDetalle`, de dónde salen los números, `pintarMes`, `pintarLista` |
| `rival.js` | contra quién se juega en Posiciones (v1.58): el motor o Maia en un solo número (`esMaia`, `rivalValido`, `RATINGS_MAIA`), cómo se nombra (`nombreRival`, `quienRival`), contra quién cuenta lo logrado (`rivalQueCuenta`), el link (`maiaDelLink`, `rivalEnLink`), y Maia en el celu: `MAIA`, `traerMaia`, `soltarMaia`, `jugadaDeMaia`, `esperaDeMaia`. Lo que se ve y elegirlo está en el pedazo de Posiciones |
| `posicion.js` | Posiciones (v1.1): el link `#fen=` (`fenDelLink`, `nivelDelLink`, `mirarElLink`; lo que el profe sabe del link vive en el archivo del profe de la raíz, v1.33.1), `problemaDelFen`, `abrirPosicion`, `pintarPosicion`, tocar y mover (`moverPos`), el motor que contesta (`turnoDelMotor`, `NIVELES`; desde la v1.23 espera `ESPERA_POS`, la pieza se desliza (desde la v1.33 con `moverPiezas` del tablero, también la de Juan) y suena, `sonarPos`, `SONIDO_POS`; el de la Partida, `SONIDO_PARTIDA` y `famPartida`, v1.42; desde la v1.25 con grabaciones de verdad, `FAMILIAS_SON`, `archivosSon`, `cargarSonidos`, `tocarSon`, archivos en `sonidos/`), Deshacer y Empezar de nuevo, `finPos` (cómo terminó), la hoja (`verHojaPos`), Analizar lo jugado (v1.5: `pgnDePos`), Copiar para el profe (v1.28: `textoProfe`; desde la v1.46 con las notas y lo que dijo el motor: `comentarioDePos`, `limpiarNota`, `motorDeLaFila`, `copiarTexto`, `PROFE_LISTO`, `PROFE_CORRE`, `rotuloProfe`; el de la Partida, v1.47: `textoProfePartida`; el reloj y la profundidad en los dos, v1.48: `segProfe`, `relojProfe`, `textoProfundidad`), el objetivo del link (v1.32: `objetivoDelLink`, `veredictoObjetivo`, `medirArranque`, `BANDA_ARRANQUE`, `bandaArranqueMia`), la apertura que juega el motor (v1.34: `aperturaDelLink`, `lineaDelLink`, `coincideApertura`, `mapaApertura`, `nodoDelArranque`, `planApertura`, `elegirDeLibro`, `textoApertura`, `jugadaDeApertura`, `cargarArbol`, `mapaDelLink`, `renglonApertura`; el árbol lo arma `arbol-aperturas.mjs` de la raíz), el rival que juega lo que juega la gente (v1.62: `genteDelLink`, `GENTE_MINIMO`, `planGente`, `elegirDeGente`, `cuantaGente`, `textoGente`, `jugadaDeGente`; adentro de `POS.ap`), la variedad del motor (v1.35: `variedadDelLink`, `VARIEDAD_POS`, `MARGEN_VARIEDAD`, `mpvDelTurno`, `elegirConVariedad`, `MARGEN_LIBRO` en `elegirDeLibro`, `notaVariedad`, `textoVariedad`), Mis posiciones (v1.36: `MIS_POS`, `TOPE_MIS`, `claveMis`, `nombreApMis`, `anotarAbierta`, `anotarTerminada`, `cumplioObjetivo`, `anotacionMis`, `colorAjeno` (v1.36.1), `fechaMis`, `renglonesMis`, `miniTablero`, `pintarMis`; en `localStorage.misPosiciones`; desde la v1.37 es la entrada del módulo: `filaMis`, `irAMisPos`, `irAPos`, `CAMINO_POS` para el título corto; desde la v1.63 cada fila guarda su partida a medias y se borra con Editar: `guardarEnFila`, `seguirLaDeAntes`, `renglonesDeFila`, `EDITANDO_MIS`, `ICONO_BORRAR`, `sacarDeMis`, `devolverAMis`, `borrarDeMis`, sin "Seguís jugando"), las dos hojas (`verHojaPos(abrir, cual)`, `HOJA_POS`: nivel y color, y Nueva partida, v1.6; en la compu, menús colgados sin "Listo" y la tira como planilla, v1.19), armar una posición a mano (v1.4: `casillasDe`, `colocacionDe`, `fenArmado`, `problemaArmado`, `abrirArmar`, `pintarArmar`, `ARM`), los dos botones de la barra de los módulos (`FEN_INICIAL`); la nota de cada jugada (v1.45: `RECONOCER`, `DICT`, `juntarNota`, `pararDictado`, `empezarDictado`, `pegarNota`, `devolverNota`, `proximaDeJuan`, `pintarNota`, `repintarTiraPos`; `POS.notas`, `POS.notaPend`, `POS.notaEditando`, `POS.notaAbierta`); la partida en curso que sobrevive a salir (v1.49: `CLAVE_SIGUE`, `datosSigue`, `posDeDatos`, `guardarSigue` al final de `pintarPosicion`, `levantarSigue`, `abreLaGuardada`; en `localStorage.posEnCurso`); el momento crítico (v1.52: `PROF_CRITICO`, `mirarCritico`, `frenarCritico`, `criticoAca`; `POS.critico`, `POS.criticos`; por partida y apagado de entrada desde la v1.54: `criticoDelLink`, `POS.conCritico`, el select `posCritico` de "Cómo se juega"); la Pista (v1.38: `PROF_PISTA`, `PISTAS`, `clavePista`, `pistaDe`, `textoPista`, `sePuedePista`, `pedirPista`, `anotarPista`, `textoPistasProfe`; `POS.pista`, `POS.pidePista`, `POS.conPista`, `POS.pistas`); navegar las jugadas (v1.65: `POS.mira`, `vistaPos`, `mirandoAtras`, `irAVistaPos`, `textoMirando`, `centrarTiraPos`, `deslizarTiraPos`, `fundidoTiraPos`, `window.__navPos` para el arnés; los botones ‹ › `posAnt` y `posSig`); jugar con reloj (v1.66: `CADENCIAS`, `cadenciaDe`, `relojDelLink`, `textoCadencia`, `textoReloj`, `tiempoDelMotor`, `puedeDarMate`, `RELOJ_POS`, `arrancarReloj`, `quedaReloj`, `anotarReloj`, `relojDeDatos`, `RELOJ_FIN`, `relojCorre`, `relojQueCorre`, `pocoReloj`, `tictac`, `seAcaboElTiempo`, `pintarReloj`, `pintarCadencia`; `POS.reloj`, `POS.tiempos`, `POS.gastado`, `POS.relojDesde`, `POS.porTiempo`; `window.__relojPos` para el arnés; la fila de los relojes y el select de Nueva partida viven en el HTML); abrir desde el ícono (v1.66.1: `VUELVE_DEL_ICONO`, `volverDesdeElIcono`; lo anota `anotarUltima` de motor.js; la Partida y el Mes desde la v1.66.2); `cerrarNota` de `window.__navPos` para el arnés; elegir la pieza al coronar (v1.68: `CORONA`, `coronaVale`, `abrirCorona`, `cerrarCorona`, `elegirCorona`, `coronaAbierta`, `dibujarCorona`, `teclaCorona`, que llama `gestos.js`; `POS.corona`); el tablero con teclado (v1.69: `tocarCasillaPos`, el toque de dedo, mouse y Enter; `CURSOR_POS`, `dibujarCursorPos`, `cursorDeArranque`, `teclaTableroPos`, que llama `gestos.js`; `focoAlTableroPos`; arrastrar (v1.70: `sePuedeArrastrarPos`; en Armar `ponerArm`, `tocarCasillaArm`, `arrastrarDeLaPaleta`); `ayudaTableroPos`, el renglón de ayuda; los atajos al pie de "Cómo se juega" viven en el HTML) |
| `explorador.js` | Aprender, el tercer módulo de la barra (v1.55): el explorador de aperturas con tus partidas (`EXPL`, `entrarExpl`, `leerPartidasExpl` —todos los `MESES`, de a tres pedidos, sin 960—, `posicionExpl`, `pintarExpl`, `pintarCaminoExpl`, `irExpl`, `flechaExpl`, la gente (v1.60: `tablaExpl`, `finGente`; `GENTE` y `cargarGente` viven en `motor.js` desde la v1.62), dónde te equivocás (v1.61: `SEVA`, `leerMalasExpl`, `renglonSeVa`) y las teclas ← ↑ ↓ de la compu; `window.__expl` para el arnés). Las cuentas puras están en el bloque de análisis |
| `revision.js` | la revisión de una partida ("acá se te fue": `jugadaSeFue`, `pintarSeFue`, v1.51; y el sonido al pasar de jugada, `sonarAlPasar`, `FEN_SONADO`, v1.40; la barra de evaluación, `pintarBarra`, con la barra en vivo, `PROF_VIVO`, `LADO_VIVO`, `pedirBarra`, v1.41): `ubicarCurva` (que decide también la Partida en tres columnas a 1920, `.tresCol`, `--colPl` y `--colAn`, v1.24)/`altoCurva` (la curva que toma el alto que sobra en las tres columnas, `--altCurva`)/`ubicarAlts`/`ubicarGirar` (que ubica también la barra bajo el tablero de la compu, `barraCtl`, v1.11), la partida a medias (`pendientes`, `hayReloj`, `pintarParcial`, v1.17; las pendientes a la vista, `filaVista`, `parcialDe`, `pensandoJugada`, `evaluadaAntesDe`, `textoPendiente`, v1.43), `pintarRevision`, `pintarResumen`, las pestañas Jugadas | Resumen de la compu (`verPestana`, v1.7), Copiar para el profe de la Partida (v1.47: `copiarProfePartida`, `pintarProfePartida`, `rotuloRevProfe`, `resultadoParaProfe`, `RES_PROFE`, `RES_CAB`, `REV_PROFE_T`) |
| `gestos.js` | los gestos, el teclado y los botones de la Partida (salió de revision.js el 5-dic, tanda de Limpieza de código): deslizar, las reglas del arrastre de la pieza en la Partida (desde la v1.70 el arrastre es `arrastrarEn`, de tablero.js), dibujar marcas, `saltarAMala`, `tabAdentro`, el teclado (`seguro("teclas"`; desde la v1.11 también Inicio, Fin, `f` y `?`), `pasarConVariante`, el usuario guardado y `TOQUE_PENDIENTE` al final del arranque, arrastrar la tira con el mouse, `alternarMejor`, el observador que reubica Girar. Cierra el `try` del arranque; recargar en la Partida o el Mes (v1.66.2: `volverConDatos`, después de `volverADondeEstaba`) |
| `pie.html` | cierra el módulo y el `</html>` |

**Fuera de `index.html`, en la raíz** (7-dic): `tablero.html` es el
tablero de la hoja de ruta, tipo Jira, para que Juan vea solo cómo va; una
página aparte, con su propia identidad (no usa el sistema de diseño), que no
pasa por `juntar` ni por la versión. `leer-hoja.js` lee la hoja
(`leerHoja`, `menciones`, `tableroDeLaHoja`) y lo usan el tablero y
`estaticos`. El detalle, en §7, "El tablero de la hoja". Desde el 10-dic
el tablero también **escribe** la hoja: con la clave de GitHub de Juan
cargada, la ficha mueve ítems y etapas (`moverEnHoja`, `listaDe`,
`MOVIBLES` en `leer-hoja.js`; la parte de GitHub, `hojaRemota`,
`escribirHoja`, `mover`, `deshacer` y `conectar`, en el propio
`tablero.html`; pruebas en `pruebas/hoja.test.mjs`). §7, "La prioridad
desde el tablero".

**`maia/`** (21-dic; en la app desde la v1.58): Maia-3, el rival que juega
como una persona. La app la usa desde `src/rival.js`. `maia/maia.js` pasa la
posición y lee el reparto (`fichas`, `indiceMaia`, `reparto`, `sortear`; los
índices, cotejados con la tabla oficial: 4352 de 4352), `maia/worker.js`
baja, guarda (`caches`, "maia-1") y calcula en segundo plano, y
`maia/LEEME.md` dice de dónde sale cada archivo y su licencia. **Un solo
hilo**: GitHub Pages no manda las cabeceras que hacen falta para varios.
**Optimización "basic"**: con la de siempre, los autores vieron cifras
distintas. No pasa por `juntar`. La página de prueba (`prueba-maia.html`)
y la versión oficial de 46 MB se borraron con la v1.58; están en git, en
`158a68f`.

**`gente.json` y `gente/`** (22-dic): qué juega la gente de 800 a 1400 en
cada posición de la apertura, para el Explorador. Lo arma un programa en
Rust (`gente/src/main.rs`) desde la base de lichess; el formato y cómo se
rehace, en `gente/LEEME.md`. `gente/clave.mjs` lo lee (`claveGente`,
`leerGente`, que desde la v1.60 viven en el bloque de análisis y clave.mjs las saca de ahí) y `gente/revisar.mjs` lo recorre entero con chess.js (~10 s,
correrlo al rehacerlo; `npm test` mira las primeras seis medias jugadas).
**Es de 2,7 MB en pocos renglones largos**: se mira con `head -c`, nunca
con `cat` ni con un `grep` a secas.

El **menú de ajustes** (v0.91, §4untrigies) es la excepción a "todo cuelga de su
vista": la hoja vive al final del `<body>`, justo antes del pie, porque es
`position: fixed`. Ahí adentro están los seis `<select>` de preferencias, que
antes vivían sueltos en la fila del pie, y **desde la v0.143 la atribución de
las piezas**, que estaba en el pie. El pie (`.pie`, `.credito` hasta la v0.143)
es la versión sola.

**Desde la v0.145 la cabecera del inicio (`.cabInicio`) y el PGN (`#zonaPegar`)
viven adentro de `.iniIzq`**, la columna izquierda de `.iniGrid`, y no sueltos
arriba de la grilla (§7, v0.145). En el celu `.iniGrid` es `display: contents`.

**Desde la v0.125 la Partida de la compu es otra** (§7, v0.125): de **1000**
para arriba (el inicio y el Mes siguen partiéndose en 950), tablero a la izquierda y un panel a la derecha (tarjeta, cuadritos,
curva, alternativas, lista y "‹ ›"), sin tres columnas y con la tira mudada
por DOM al pie de la lista. Desde la v0.135, si sobra alto (ventanas angostas
y altas) la curva baja debajo del tablero: `.curvaAbajo`, que pone
`ubicarCurva()`. Desde la v0.150, si además entra entera, la caja de las tres
mejores (`#alts`) se muda por DOM debajo de la curva: `.altsAbajo`, que pone
`ubicarAlts()`; desde la v0.180 ahí va sin caja (sin fondo ni borde).
Desde la v1.8, si no bajan, van adentro de la cabecera de la jugada
(tarjeta, datos y las tres mejores en una pieza) y la planilla va en
columnas fijas (sin encabezado desde la v1.8.2); ver §7, v1.8.
Desde la v1.22 la versión va al pie del riel en toda pantalla con riel
(§7, v1.22). Desde la v1.24, si al costado del tablero entran planilla,
24 y 400 (1920), la Partida va en tres columnas: tablero, la planilla a
todo el alto y la jugada con la curva y el Resumen, sin pestañas
(`.tresCol`; §7, v1.24). Reemplaza al panel ancho de la v1.22.
Lo que sigue en este párrafo es la historia.
Desde la v0.80 la vista Partida se parte en **dos columnas** (§4duovicies),
**de 950 px para arriba desde la v0.118** (de 950 a 1109 la principal se achica
con `minmax`; de 700 a 949 es una columna con el tablero que crece; §7, v0.118): `.principal` es la de siempre, de 700, y `.lateral` es
la lista de jugadas, que en el celular no existe. Desde la v0.88 la principal
está partida, y desde la v0.90 son tres bloques —`.parriba` (encabezado),
`.tarjetas`, `.pmedio` (tablero y tira)— más `.curva` y `.pabajo`, todos hijos
directos de la grilla. De 1500 px para arriba la tarjeta se muda a una columna
propia a la izquierda (§4trigies). El Mes también se parte, desde 1000 (950 hasta la v0.128.2)
(v0.119, §7): `.mesGrid` con el resumen en `.mesIzq` y las secciones en
`.mesDer`, que en el celu son `display: contents`. Desde la v1.31, de 1700 para arriba en tres columnas: `.mesDer` pasa a `display: contents` y sus dos envoltorios, `.mesPartidas` (Cómo terminaron, Partida por partida) y `.mesJugadas` (Jugada por jugada), hacen caja; más angosto son `display: contents` también. Y el inicio, desde 1000 (950 hasta la v0.128.2)
(v0.122, §7): `.iniGrid` con el mes en `.iniIzq` (`#zonaMeses`, `#zonaAnalizar`,
`#zonaEstado`, `#tarjetaMes`) y la lista en `.iniDer`, también `display:
contents` en el celu y en Partida y Mes. Todo lo demás sigue siendo una sola
columna en cualquier pantalla.

**El registro está en un script clásico a propósito:** corre aunque el módulo
falle, y por eso puede avisar que el módulo falló. Vive en `localStorage` y no
en IndexedDB porque escribir es sincrónico y así sobrevive a un cierre abrupto.
Se abre tocando la línea de versión.

---

## 4. Decisiones medidas — no cambiar sin volver a medir

Cada una de estas salió de una medición, no de una preferencia. El archivo tiene
un banco de pruebas incorporado que las vuelve a medir en dos minutos.

### 4.1 Memoria limpia entre posiciones — la más importante

Antes de cada posición se manda `ucinewgame`. Sin eso el motor arrastra lo
calculado de una posición a la siguiente, y **como qué posición le toca a cada
motor varía entre corridas, el resultado deja de ser reproducible**.

Medido sobre la misma partida: dos corridas sucias dieron precisión 87.2 y 88.1,
mediana 0.39 y 0.35. Dos corridas limpias dieron **cifras idénticas al último
decimal**. Y limpiar además es más rápido: 12,5 s contra 32,4 s.

**Si alguien saca esta línea, los resultados dejan de ser repetibles.**

### 4.2 Cuatro motores, Hash 16 MB

Las posiciones de una partida son independientes, así que se reparten entre
varias copias del motor en Web Workers. No hace falta `SharedArrayBuffer` (que
GitHub Pages no habilita) porque no comparten memoria.

Barrido de 8 combinaciones sobre la misma partida:

| Motores | Hash 1 MB | Hash 16 MB |
|---|---|---|
| 2 | 19,6 s | 21,5 s |
| 4 | 13,4 s | 14,4 s |
| 6 | 12,8 s | 13,9 s |
| 8 | 13,3 s | 14,1 s |

Entre 4, 6 y 8 la diferencia es menor que el ruido del cronómetro (dos corridas
idénticas dieron 15,2 y 14,2 s). **Hash 1 es 5% más rápido pero cambia
veredictos**: con una tabla chica el motor busca peor, la diferencia entre la
mejor y la segunda mejor cae por debajo del corte, y la categoría "Genial" deja
de dispararse. No compensa.

**Control de corrección incorporado:** con memoria limpia, cambiar la cantidad
de motores **no puede** cambiar un veredicto. Las cuatro filas de un mismo Hash
tienen que dar precisión, mediana y graves idénticas. Si alguna vez difieren,
hay un problema de fondo y hay que resolverlo antes de mirar la velocidad.

### 4.3 MultiPV 2

Cuesta el doble que MultiPV 1 (14,4 s contra 6,7 s). Se mantiene porque MultiPV
1 no devuelve la segunda mejor jugada, y sin eso "la única jugada que sostiene
la posición" es **imposible** de detectar.

**Decisión cerrada (Juan, 1-dic-2026): se queda en MultiPV 2.** Se le
propuso pasar a MultiPV 1 por velocidad, perdiendo la mitad de los "Genial",
y lo descartó. Antes estaba abierta: era defendible pasar a MultiPV 1 y perder esa mitad de
"Genial". La única otra diferencia observada fue una jugada del rival cuya
pérdida caía a 4 centipeones del umbral. Un modo híbrido —MultiPV 1 en general y
MultiPV 2 solo donde puede haber Genial— se implementó y **no sirve**: como la
evaluación de base sale de la pasada con MultiPV 1, la categoría no aparece
igual. Está en el código y se puede borrar.

### 4.4 La caché guarda evaluaciones, no veredictos

En IndexedDB, con clave `partida | profundidad | variante | versión del motor`.
La identidad de la partida es el `uuid` de chess.com, y un hash del PGN si no
hay. **Nunca fecha más rival**: eso ya fusionó tres partidas distintas una vez.

Guardar evaluaciones y no veredictos es lo que permite que **cambiar de modo de
clasificación sea instantáneo** y que las tablas nuevas se calculen sobre
partidas viejas sin volver a correr el motor. Es la decisión de diseño de la que
cuelgan varias otras. La caché sobrevive a subir una versión nueva al repo.

### 4.5 Optimizaciones probadas y descartadas

No volver a proponerlas sin datos nuevos:

- **Reparto por bloques** (cada motor se lleva un tramo seguido en vez de
  saltear): más lento, 22,9 s contra 19,1 s. Los tramos no cuestan lo mismo y un
  motor queda con el medio juego mientras los otros esperan. El código está y
  hay una casilla para volver a medirlo.
- **Barrido a profundidad 13 con revisión profunda de lo sospechoso:** 1,40×,
  menos que otras opciones, y obliga a mezclar profundidades. El filtro marca
  más de la mitad de las jugadas por más que se apriete.
- **Saltear posiciones con una sola jugada legal:** imposible. La evaluación de
  cada posición la usan dos jugadas —como "después" de una y como "antes" de la
  siguiente—, así que saltear una rompe el cálculo de la anterior.
- **Saltear las aperturas:** ahorra un cuarto del trabajo pero esas jugadas
  dejarían de tener pérdida medida, y eso rompe la comparabilidad con las
  mediciones anteriores. Decisión del usuario: no hacerlo.
- **MultiPV 1 en vez de 2** (Juan, 1-dic-2026): tardaría la mitad, pero se
  pierde la mitad de los "Genial". Descartado (§4.3).
- **Bajar la profundidad por defecto de 16 a 14** (Juan, 1-dic-2026):
  calculado cerca del doble de rápido, pero cambia las cifras y el Mes no
  mezcla profundidades. Descartado.
- **Stockfish con varios hilos** (propuesto y no recomendado, 1-dic-2026):
  necesita `SharedArrayBuffer`, que GitHub Pages no habilita sin un service
  worker que agregue los encabezados COOP y COEP, y para analizar partidas
  no suma: cuatro motores con una posición cada uno ya usan los núcleos mejor
  que uno con cuatro hilos. Solo ayudaría a analizar una sola posición
  (variante, Posiciones).

Lo que sí se va a probar, sin cambiar ninguna cifra, está en
`HOJA-DE-RUTA.md`, "Velocidad del análisis" (1-dic): que el celu no corte el
análisis (v1.12 y v1.13), prender los motores al abrir la app (v1.14), una sola cola de
posiciones para el Mes (v1.16) y ver la partida mientras se analiza (v1.17).

---

## 4bis. El tablero — piezas y temas (v27)

### Las piezas son Cburnett, no glifos Unicode

Hasta la v26 las piezas eran los glifos `♔`-`♙` dibujados como
`<text>` con `font-family="serif"`. Dos problemas que no se arreglaban con CSS:
**dependían de la fuente del dispositivo** —en algunos Android salían
cuadraditos— y donde salían eran el set hueco pensado para texto corrido, con el
trazo demasiado fino para leerse a 42 px.

Desde la v27 son **Cburnett**, el mismo juego que usa lichess: doce `<g>` en un
`<defs>` al principio del SVG, y cada pieza es un `<use href="#cb-wn">` escalado
de su caja de 45×45 a la casilla. Pesan 11,4 KB en total, nada al lado del motor
de 7,3 MB.

**Atribución obligatoria, no es opcional:** Colin M.L. Burnett, CC BY-SA 3.0, vía
Wikimedia Commons. La share-alike alcanza a las imágenes, no a la aplicación
—son obras agregadas, no derivadas—. Si alguna vez se **modifican** los paths,
lo modificado sigue bajo CC BY-SA 3.0.

**Desde la v0.143 vive al pie de la hoja de Ajustes**, no al pie de la página
(§7, v0.143): a un toque, que es atribución razonable para el medio. Tiene una
prueba que la fija a propósito —es lo que una limpieza del pie se llevaría
puesto sin que nada avise—.

Esto reemplazó una regla de la v26 que decía *"misma silueta para los dos
bandos: el bando se distingue por el relleno"*. Esa regla existía solo porque los
glifos Unicode no daban para más; Cburnett trae la convención de siempre
—siluetas distintas, blancas huecas y negras rellenas— y el usuario la eligió a
propósito.

### Los temas de tablero salen gratis

Las casillas ya se pintaban con `var(--claro)` y `var(--oscuro)`, así que un tema
es **reescribir dos variables CSS**: no toca el dibujo. Hay cinco (`TEMAS`), el
elegido se guarda en `localStorage` y el selector vive al lado de "Girar
tablero". Toda lectura y escritura de `localStorage` va en `try/catch`: en modo
incógnito tira.

### Lo que falta acá

**Juegos de piezas configurables.** La costura está puesta —las piezas se buscan
por `#cb-<color><tipo>`, así que un segundo set es un `<defs>` más y una opción
en un `<select>`—, pero no se hizo, por dos razones: cada set nuevo hay que
buscarlo y **verificarle la licencia de a uno** (los de lichess no comparten
todos las mismas condiciones), y no existe una pantalla de ajustes donde meter el
selector. Hacerla ahora sería hacerla dos veces, porque la disposición se está
rehaciendo. Cuando la vista Partida esté firme, es una tanda corta.

## 4ter. La vista Partida — disposición densa (v28)

La disposición de `zonaRevision` se rehizo según la dirección elegida: **toda la
información de la jugada en una pantalla, sin scrollear**, salvo la lista de
jugadas, que scrollea sola para que el tablero no se mueva de lugar.

### Qué cambió, y por qué

- **La barra de evaluación va vertical, al costado del tablero.** Horizontal se
  comía un renglón entero para mostrar un número, y en un celular lo escaso es
  el alto. Se llena desde abajo, que es donde están las blancas; con el tablero
  girado se llena desde arriba (`.evalbar.girada`). El tablero trae margen
  superior propio para cuando va suelto: dentro de `.revtab` se anula, o las
  dos quedan desalineadas por 10 px.

- **La tira horizontal de jugadas pasó a una lista vertical en pares.** La tira
  mostraba tres jugadas por vez y obligaba a scrollear a ciegas. La lista se
  agrupa por número de jugada —no de a dos por posición, así un PGN que arranca
  con negras no se desfasa— y tiene `max-height: 27vh` con scroll propio.

- **Tres métricas nuevas debajo del veredicto:** mejor, pérdida y caída. La
  mejor jugada la devuelve el motor en UCI (`b8a5`), que no se lee: `sanDeLaMejor`
  la pasa a la notación de la partida. Para eso hace falta la posición
  **anterior**, y cada fila guarda el FEN de *después* — así que la de antes es
  la de la fila `i-1`, y para la primera es el arranque. Si algo no cuadra,
  muestra el UCI crudo antes que nada.

- **Las señales ya no reservan un renglón vacío.** Tenían `min-height: 18px`
  para que no saltara el layout; en una disposición densa un renglón que casi
  siempre está vacío cuesta más de lo que evita.

### Navegar entre jugadas (v29)

Pasar de una jugada a otra es lo que más se repite en esta pantalla, y era lo
más incómodo: `‹` y `›` medían unos 40 px, estaban separados por "Mostrar la
mejor" en el medio, y quedaban al final de la página, después de una lista que
scrollea. Tres cosas que se sumaban.

- **Se puede deslizar sobre el tablero.** Izquierda avanza, derecha retrocede.
  El gesto pide un desplazamiento claramente horizontal —40 px y al menos vez y
  media lo que se movió en vertical— porque si no, scrollear con el dedo apoyado
  en el tablero pasaría jugadas sin querer. **No se llama `preventDefault` en
  `touchmove` a propósito:** bloquearía el scroll vertical, que es como se llega
  al resto de la vista.
- **Los botones son uno solo, pegado y del ancho entero**, 48 px de alto, con
  texto: "‹ Anterior" y "Siguiente ›". El resto de los controles baja a la fila
  secundaria.
- **Las flechas del teclado**, para cuando se abre en la computadora. Se ignoran
  mientras se escribe en un campo.

**Decisión tomada a conciencia:** un gesto no tiene affordance, así que el
deslizamiento **no es descubrible** para quien no viene de chess.com o lichess.
Se dejó sin señalizar igual, porque los botones siguen ahí: el gesto es un
atajo, no el camino. Si al usarlo no resulta natural, lo acordado es agregar dos
galones `‹ ›` muy tenues en los bordes del tablero, no un texto explicativo.

### Ver la mejor jugada: dos maneras, a propósito (v30)

Son dos cosas distintas y por eso están separadas:

**Desde la v0.117 queda una sola** (ver §7, "v0.117"): el cuadrito Mejor
prende y apaga `VER_MEJOR`, y el botón y el vistazo de abajo se fueron. Lo que
sigue es la historia de cómo era.

- **`VER_MEJOR`** es la **preferencia**. La enciende el botón "Mostrar la mejor"
  y queda puesta de una jugada a la otra. Va a mudarse a un menú de ajustes
  cuando exista.
- **`MEJOR_EN`** es un **vistazo puntual**. Se toca el cuadrito "Mejor" de las
  métricas y muestra la flecha solo en esa jugada. Guarda *en qué* jugada se
  tocó, no un booleano, así que al cambiar de jugada se apaga solo.

Tocar el cuadrito con la preferencia ya encendida **no hace nada**: no habría
nada que mostrar, y apagarla desde ahí sería confuso.

**Toda la navegación pasa por `irA(i)`** —botones, deslizamiento, flechas del
teclado y clic en la lista—, que es el único lugar donde se apaga el vistazo.
Antes cada una movía `IDX` por su cuenta. Si alguien agrega otra forma de
navegar y no usa `irA`, el vistazo queda pegado de una jugada a la otra: es el
motivo de que haya una sola puerta. Los tres lugares que reposicionan al cargar
o rehacer una partida limpian `MEJOR_EN` aparte, porque guarda un número de
jugada que en otra partida apunta a cualquier cosa.

**Ojo con una confusión al probarlo:** cuando la jugada jugada *es* la mejor, no
aparece flecha nueva y el cuadrito no se enciende. No está roto — no hay nada
distinto que mostrar.

### La evaluación: tres formas, elegibles (v31)

Ninguna gana sola, así que se eligen y se guardan (`MODO_EVAL`, en
`localStorage`). Los números son medidos, no estimados:

| Modo | Ancho del tablero | Alto del bloque |
|---|---|---|
| `horizontal` — barra arriba, número adentro **(default)** | **347** | 373 |
| `tarjeta` — vertical fina, número en la tarjeta | 329 | 329 |
| `barra` — vertical ancha, número adentro | 309 | 309 |

**El tablero es cuadrado y lo limita el ancho, así que sacarle ancho le saca
también alto.** La barra vertical comparte los renglones del tablero; la
horizontal se suma. Por eso la vertical sale más barata en alto aunque achique
el tablero — y por eso la horizontal, que no tiene barra al costado, da el
tablero **más grande** de las tres.

**`horizontal` quedó de default**: elegido al probarlo en el celular, y es el que
deja el tablero más grande. El bloque del tablero lleva `margin-bottom` para que
la barra no termine pegada al borde de la tarjeta del veredicto.

Cuando el número viaja en la barra, la tarjeta del veredicto no lo repite: si no
quedaba dos veces en pantalla y en dos puntas opuestas, que es justo el problema
que se estaba resolviendo. El número va en la punta del que va ganando, con
tinta oscura sobre el relleno claro y clara sobre el fondo.

### Galones en el margen del tablero — y son botones (v32)

Avisan que el tablero se puede deslizar. Van dibujados **dentro del SVG, en el
margen de coordenadas** —el borde de 15 px donde viven las letras y los
números—, así que **no le sacan un píxel al tablero**. Quedan a media altura,
donde no hay ninguna etiqueta: las de las filas 4 y 5 pasan a 21 px de ahí. No
**se tocan.** No era el plan —nacieron como aviso— pero al probarlos el usuario
dijo que "parecen más botones", así que se hicieron botones: si la gente los lee
como control, que lo sean.

La zona que recibe el toque es mucho mayor que el dibujo: **toda la altura del
tablero y 10 unidades hacia adentro además del margen**, unos 24×347 px. Queda
por debajo de los 44 px de ancho recomendados —el margen no da para más sin tapar
casillas—, pero al ser tan alta y estar contra el borde de la pantalla se acierta
bien, y los botones grandes de abajo siguen estando. Dos detalles que hacen falta:
el rect va con `fill="transparent"` y no `"none"`, porque con `none` no recibe el
toque; y **se comen los 10 px exteriores de las columnas a y h** — hoy da igual
porque tocar el tablero no hace nada, pero si alguna vez se puede tocar una
casilla hay que achicarlas.

Escucha el contenedor, no cada galón: el SVG se redibuja entero en cada jugada y
habría que volver a atar el evento cada vez.

**Hay un guardia contra el doble salto:** al terminar un deslizamiento el
navegador dispara además un `click`, y si el dedo levantaba sobre un galón se
pasaban dos jugadas. El deslizamiento marca la hora y el galón ignora los clicks
de los 400 ms siguientes.

**Lo que sigue sin resolverse:** los galones avisan que hay algo ahí, pero no
enseñan que el tablero se desliza. Eso lo enseña una transición, no un dibujo
quieto, y las animaciones son una rama sin empezar.

Se descartó a propósito la variante que **sí** era un botón —un galón con fondo
circular sobre las casillas del borde—: resolvía mejor la navegación pero tapaba
piezas en el medio juego. Y quedó dicho que un galón estático avisa que *se
puede* deslizar, pero enseñar *cómo* es trabajo de una animación, que es otra
rama sin empezar.

### Trampa: `.oculto` necesitaba `!important`

`.oculto { display: none }` estaba declarada **antes** que `.evalbar { display:
flex }`. Misma especificidad, gana la última: la barra tenía la clase puesta y
seguía viéndose. **Las pruebas no lo agarran y una verificación por
`classList.contains` tampoco** —la clase está, no surte efecto—; se vio en una
captura. Ahora lleva `!important`, que es lo correcto para una utilidad de un
solo uso. Al verificar algo visual, mirar `getComputedStyle`, no la clase.

### Dos arreglos de la misma tanda

- **La jugada elegida se marca con fondo, no con contorno.** El contorno
  redondeado se leía como un campo de texto editable. El fondo sale del color de
  la propia categoría (`color-mix` sobre `currentColor`).
- **El selector de tema está vestido como los botones**: mismo borde, mismo
  alto, y la flechita dibujada acá en vez de la del navegador, que lo hacía ver
  de otra familia.

### Se sacó el aviso "al filo del umbral"

Avisaba cuando la pérdida de una jugada caía a menos de 0,15 de uno de los
cortes que deciden la categoría (0,5, 1 y 3), porque ahí el ruido del motor
puede cambiarle la etiqueta. **El razonamiento sigue siendo cierto** y por eso
queda escrito acá: una jugada pegada a un corte es una etiqueta poco firme. Lo
que se sacó es el aviso en pantalla —texto en mayúsculas más un color propio en
cada veredicto—, por decisión del usuario: costaba atención en todas las jugadas
para un caso que rara vez cambia lo que uno hace. Se borraron `UMBRALES` y
`alFilo`, que quedaban sin uso.

### Lo que falta de esta vista

La disposición está terminada. Lo que queda es la **paleta**, y está anotado
entre los pendientes de interfaz (§8).

*(La vista Mes en secciones se hizo en la v34 y la barra de progreso se escondió
en la v33; las dos figuraban acá como pendientes hasta la v0.41.)*

## 4quater. Los dos modos de la app (v33)

La app arranca en **modo simple** y ahí es donde vive cualquiera que no sea el
autor. El **modo dev** agrega las perillas de medición. Se marca con una clase
en `<html>` y el resto se resuelve por CSS (`html:not(.dev) .solo-dev`), así no
hay que esconder cada cosa a mano desde JS ni se ve un parpadeo al cargar.

### El modo simple no esconde la configuración: la congela

Es la diferencia que importa. `CONGELADO` fija profundidad 16, 4 motores, Hash
16 MB, MultiPV 2, memoria limpia, sin barrido y sin bloques — **los valores que
ya salieron de las mediciones** (§4.2 y §4.3): Hash 1 cambia veredictos, sin
MultiPV 2 no se puede detectar "Genial", y sin memoria limpia los resultados
dejan de ser repetibles.

Se fijan **en el DOM**, no en el código que analiza, para que haya una sola
fuente de verdad y el resto de la app no se entere de que existen modos.

**"Modo" (crítico/amigable) quedó del lado simple a propósito.** No es una
perilla técnica: decide qué tan duro te juzga la app, así que es del usuario.

### Cómo se entra y se sale

`?dev` en la URL lo prende, `?dev=0` o el botón "Salir del modo dev" lo apagan.
**La URL es cómo se prende; `localStorage` es cómo se queda prendido**: el link
guardado en el teléfono no lleva el parámetro, así que sin recordarlo habría que
escribirlo en cada visita.

### La versión, y dónde se ve cada cosa

Son **tres cosas distintas**, a propósito:

| Qué | Dónde | Cuándo |
|---|---|---|
| La versión sola | al pie, **sola** desde la v0.143 (la atribución se fue a Ajustes) | siempre, en los dos modos |
| La línea de diagnóstico | arriba, con la configuración y el registro a un toque | en modo dev |
| La misma línea | ídem | en modo simple, **solo si hubo un error** |

La versión al pie se escribe desde el **script temprano**, no desde el módulo:
si el módulo no arranca, la versión igual se ve, y es el primer dato que hace
falta para diagnosticar desde un teléfono. Va dentro de un `DOMContentLoaded`
porque ese script vive en la cabeza y el pie todavía no existe cuando corre.

**Se muestra como `v0.35` y no como `v35`.** Es el mismo contador de siempre —no
se reinició nada, v35 es v0.35—, solo que escrito como un número de versión de
verdad. El chequeo 7 acepta las dos formas, porque las secciones viejas de este
documento nombran commits reales que se llaman `v32`, `v33`, etc.

### La red de seguridad que NO se sacó

La línea de diagnóstico se esconde en modo simple, **pero reaparece sola ante
cualquier error** (`html.hubo-error #diag`). Se destapa por las dos puertas por
donde pasan los errores: `mostrarError` y `LOG.add("ERR", …)` — hay errores que
solo pasan por el registro. Sin esto, una pantalla en blanco en el celular no
deja ninguna pista, y no hay consola donde mirar: es el peor modo de falla del
proyecto.

### De la misma tanda

- **El listado de partidas scrollea** (`max-height: 34vh`), así el botón de
  analizar queda a la vista sin bajar por cuarenta partidas. **Provisorio:** la
  lista entera se va a rediseñar, esto es solo para que deje de estorbar.
- **La barra de progreso se esconde al terminar** —pendiente abierto desde la
  v26—. Se muestra con el primer `progreso()` y se esconde en `ocupado(false)`,
  que es el único lugar por donde pasan todos los finales, el bueno y los de
  error. **No** se esconde al llegar a cero: un barrido pasa por `progreso(0)`
  al arrancar cada partida.
- **Los desplegables dejaron de parecer botones.** Tienen relleno y borde tenue;
  los botones tienen borde lleno y fondo transparente. Y la flechita lleva
  **colores explícitos por esquema**: dentro de un `data:` URI el SVG se carga
  como una imagen aparte y **`currentColor` no hereda nada**, así que caía a
  negro y sobre el fondo oscuro no se veía.

### Lo que esto prepara

Es la versión barata de lo que se busca con la migración de infraestructura: si
el modo simple ya funciona con una configuración fija, cuando se migre solo hay
que borrar las perillas que sobraron, y de paso se deja de sostener el análisis
a distintas profundidades.

## 4quinquies. Las tablas: vista Mes y vista Partida (v34)

### La tabla de franjas salió del análisis por partida

Era una pregunta de mes mostrada a escala de partida. Con ~17 jugadas por
jugador, cada franja queda con dos o tres, y como entonces debajo de 30 no se
mostraba porcentaje, tres de las cuatro filas eran guiones. No estaba rota: no
podía contestar nada con esos denominadores. **Decisión del usuario.** La del
mes (`mesFranja`) sigue igual, que es donde la pregunta tiene sentido.

### Precisión y mediana salen de la tabla

En la vista Partida van arriba, como un marcador enfrentando a los dos
jugadores; en la del mes, como tres cuadritos (precisión, mediana, jugadas).
Eran las dos cifras que de verdad comparan y quedaban perdidas entre diez filas
de recuentos casi todas en cero. En el mes, además, esas tres filas traían un
"—" en la columna "Por partida" que no decía nada.

**Los recuentos por categoría se quedan completos, con los ceros incluidos.**
Se evaluó esconderlos y el usuario dijo que no: "Brillante: 0" también es un
dato.

### Los dos emoji, por símbolos

`👍` pasó a `☆` (que hace pareja con el `★` de Mejor) y `📖` pasó a `▤`. Los
emoji se dibujan distinto en cada teléfono y **no toman el color de la
categoría**: eran los dos únicos íconos que quedaban en negro mientras los demás
se pintaban. `▤` es menos literal que un libro; si molesta, se cambia.

### El mes, en secciones que se abren

Las cinco tablas de detalle son `<details class="seccion">`, cerradas por
defecto: así la vista Mes se lee como un índice de qué cortes hay, en vez de un
scroll largo. La leyenda de arriba se partió en dos —lo indispensable a la vista
y el resto plegado en "Cómo se leen estos números"—, porque encadenaba origen,
partidas asistidas, profundidad, modo, definición de mala y desglose en un
párrafo de seis renglones antes del primer número.

**Cuidado al tocar esto:** el chequeo 5 exige que cada `<table>` esté precedido
inmediatamente por `<div class="tw">`. Dentro del `<details>` esa adyacencia se
mantiene.

### La lista de jugadas usa el símbolo, no un punto de color (v35)

El punto de 7 px obligaba a distinguir tonos a ese tamaño, y **tres de las diez
categorías comparten un verde que solo cambia de luminosidad** —`#4a9d4a`,
`#6bb06b`, `#86b886`, los tres en 120° de matiz—, que es lo primero que se
pierde a ese tamaño. Hay una segunda colisión igual de fuerte: Omisión
`#d0453b` y Error grave `#c0392b` son casi el mismo rojo.

Ahora cada jugada lleva el símbolo de su categoría (`★` `☆` `✓` `?!` `??`…), con
ancho fijo de 16 px porque van de uno a dos caracteres y si no las jugadas
bailan de fila en fila. El color se queda como refuerzo.

**Por qué no se cambió la paleta.** Se evaluó una de seis colores, calculados a
la misma luminosidad percibida, agrupando Mejor/Excelente/Bien en un solo verde
—diez categorías no entran en diez colores distinguibles: el extremo bueno no se
puede abrir en más matices sin chocar con el ámbar de Imprecisión—. **El usuario
eligió el cambio mínimo:** los símbolos ya dejan la lista legible sin tocar un
solo hex.

**Lo que queda sin resolver, y sigue siendo cierto:** la paleta tiene
luminosidades desparejas, así que el ámbar de Imprecisión llama más la atención
que el verde de Bien sin que eso signifique nada. Los símbolos arreglan la
legibilidad, no el volumen. Si alguna vez se retoma, la propuesta medida está
acá: brillante `#2ac3bb`, genial `#65a7fa`, bueno `#61bd67`, libro `#ac9c87`,
imprecisión `#e3ae28`, error `#ef852e`, omisión `#ed5350`, grave `#c92e3b`.

### La columna "% resto" se fue (v0.36)

Era la referencia contra la que se leía cada mecanismo, y **mezclaba dos
denominadores distintos sin decirlo**:

- para "Dejé comible la pieza que moví", el resto eran *todas* las demás
  jugadas — o sea casi todas, prácticamente la tasa general;
- para "Jugada siguiente a una mala", era el `resto` de `paresDeErrores()`, que
  además **excluye la primera jugada de cada partida**.

Dos universos en la misma columna. Diagnóstico del usuario, que lo dijo así: la
tasa general "está buena, pero no va ahí".

**El contraste no se perdió**, que es lo que exige §5.7: ahora va **una sola
vez, en la leyenda**, sobre una base bien definida —todas las jugadas del
usuario— y declarada con su denominador, como manda la regla 1 de §5. Cada fila
se lee contra ese número.

Para volver atrás alcanza con devolver `sin: tasa(todas.filter(f => !test(f)))`
en `contraste` y la columna en `tablaContrastes`. Hay una prueba que falla si la
columna vuelve.

### El chequeo 2 estaba verde por casualidad

Pedía que `<table id="mesX">` tuviera un id `capX`. Esa convención **no describía
la realidad**: la leyenda de `mesFranja` se llama `capMesFranja` y la de
`mesResumen` se llama `capMes`. El chequeo pasaba porque existían `capFranja` y
`capResumen` — que eran las leyendas de **otras** tablas, las de la vista
Partida. Al borrar la tabla de franjas por partida quedó al descubierto.

Ahora mira la estructura y no el nombre: antes de cada tabla, dentro de una
ventana de 200 caracteres, tiene que haber un `class="cap"`. **Cubre todas las
tablas y no solo las del mes.** Se verificó que falla borrando una leyenda a
propósito, que es lo que el anterior no hacía.

## 4sexies. Partida y Mes son dos vistas, y se conmutan (v0.38)

> **Desde la v0.110 son TRES PANTALLAS** (inicio, Partida, Mes) y el
> conmutador se fue: ver "Tres pantallas" al final de esta sección. Lo de
> abajo es la historia; las tres trampas del scroll siguen valiendo.

Cierra la decisión tomada al empezar el refactor: **dos vistas equivalentes**, no
una apilada debajo de la otra. Se ve una por vez.

### Una sola puerta

`mostrarVista()` es el **único** lugar que prende o apaga `zonaRevision`,
`zonaResumen` y `zonaMes`. Antes cada final de análisis lo hacía por su cuenta;
con dos vistas eso se desincroniza al primer descuido —quedan las dos visibles,
o ninguna, o una pestaña que no corresponde—. **Hay una prueba que falla si
aparece un `ver()` de esas zonas fuera de esa función.**

`HAY.partida` y `HAY.mes` dicen qué vista tiene contenido. **El conmutador
aparece solo cuando hay las dos**: con una sola no hay nada que conmutar y dos
pestañas, una vacía, confunden. Y analizar una partida **ya no borra la vista
del mes**: sus datos siguen siendo válidos, y perderla sería perder una pestaña.

### Cómo se vuelve

El agujero del primer plan era este: en Android lo que uno hace es el gesto de
volver, y sin historial ese gesto **saca de la aplicación**. Peor que no tener
vuelta.

- **Solo el salto lista → partida empuja una entrada de historial**, sobre la
  misma URL (para que una recarga no dé 404 en Pages). Es el único que tiene un
  "de dónde venías"; conmutar con la pestaña es navegación deliberada.
- El gesto de Android, la flecha del navegador, el botón "‹ Volver al mes" y la
  pestaña Mes van **todos por el mismo camino**: si se llegó desde la lista,
  `history.back()`.
- El botón aparece **solo cuando hay a dónde volver**.

### Tres trampas del scroll, las tres medidas

1. **El anclaje de scroll del navegador.** Al esconder una zona grande, Chrome
   reajusta la posición por su cuenta y peleaba con la nuestra: el tablero
   terminaba **643 px por encima del borde** según desde dónde vinieras. El
   `body` lleva `overflow-anchor: none`.
2. **`requestAnimationFrame` no corre en una pestaña que no se está viendo**, así
   que el salto no pasaba nunca. Va con `setTimeout(…, 0)`.
3. **`history.scrollRestoration` por defecto es "auto"**: el navegador guarda su
   propia posición por entrada y la restaura pisando la nuestra. Sin ponerlo en
   `"manual"`, volver al mes devolvía a una posición vieja de otra navegación en
   vez de a donde estabas.

Verificado en el navegador: desde scroll 0, 600 y 1200, abrir una partida deja
el tablero **entero** en pantalla y volver restaura la posición exacta.

### Tres pantallas: inicio, Partida y Mes (v0.110)

El lavado de cara de la estructura (lo marcó el revisor en la v0.105). Hasta
la v0.109 la app era **una sola página apilada**: la entrada arriba y la vista
debajo, así que la revisión arrancaba en y=685 a 412×760 y volver a la lista
era subir 680 px.

**Se dibujaron tres** sobre la app de verdad (maqueta descartable): A, barra
de navegación fija abajo (Partidas / Partida / Mes); B, barra fija arriba con
el contexto (usuario · mes · cadencia) y pestañas; C, **inicio + volver**. El
revisor eligió la C, y los números lo decidieron: con A la fila de abajo de la
jugada quedaba 79 px tapada por la barra, y con B terminaba en 839 de 760.
Además "Partida" no es un destino hermano de la lista sino su detalle (Material
pone las pestañas para destinos de primer nivel, y esos van a ser los módulos
de `NORTE.md`). La pregunta de la v0.108 —¿una barra común para el contexto?—
quedó contestada con "no hace falta": el contexto vive en el inicio, en la
Partida el contexto es la partida, y en el Mes el título es el mes.

Cómo está hecho:

- **`VISTA` es "inicio", "partida" o "mes"**, y `mostrarVista()` sigue siendo la
  única puerta (la prueba ahora cubre también `zonaEstado` y `tarjetaMes`). Si
  la pantalla pedida no tiene contenido y no hay nada corriendo, se ve el
  inicio. Lo que es solo del inicio lleva `.soloInicio`, y `body.enVista` lo
  esconde.
- **`irAPantalla(v)` es el único que empuja historial** (`{ vista, de }` sobre la
  misma URL). `volver()` hace `history.back()` si hay entrada, y `popstate`
  restaura la pantalla y su scroll (`SCROLL.inicio`, `SCROLL.mes`). El "‹" dice
  a dónde lleva: "Partidas", o "Estadísticas" si se llegó desde la lista del
  Mes (`history.state.de`). Ojo con el nombre: `irA(i)` ya existía y es la de
  las jugadas.
- **El "‹ Partidas" ocupa el lugar del h2 "Revisión"** y mide lo mismo (34 la
  cabecera): el área de 48 la pone un `::before` invisible, que a propósito no
  llega a x<4, donde `mirar` estaciona el puntero (si no, sale con hover en
  todas las capturas). En pantalla propia la cabecera va sin el margen de 24 y
  el body con 8 arriba: medido, **la fila de abajo de la jugada termina en 743
  de 760**, igual que antes al llegar.
- **Cuándo se cambia sola de pantalla:** al terminar de analizar una partida
  (va a la Partida) y con el primer resultado del mes (va al Mes, una sola vez:
  si volviste al inicio a mitad de camino no te vuelve a llevar).
- **El estado del trabajo salió a `#zonaEstado`** (estado, barra, Detener): en el
  inicio se ve siempre, en Partida y Mes solo mientras algo corre
  (`OCUPADO`, que pone `ocupado()`). Si no, cambiar el mes desde la cabecera de
  Estadísticas analizaba sin mostrar ni progreso ni Detener. De paso, los
  errores de "Buscar" (que vivían adentro de `zonaAnalizar`, escondida en ese
  momento) ahora se ven.
  **En Partida y Mes esa zona mide cero** (corrección del revisor): en el flujo,
  analizar el mes con una partida abierta bajaba el tablero 79 px y al terminar
  todo subía de golpe. Ahí el texto va en la cabecera, entre el volver y la
  tuerca (12,5, tenue, una línea), la barra es una raya de 3 px en el borde de
  abajo de la cabecera, y "Detener" queda en el inicio. Medido: volver 11,
  tablero 172 y fila de abajo 743, iguales con y sin algo corriendo.
- **La partida que acabás de ver se abre de un toque** desde la lista (si `R.meta`
  es esa partida y no hay nada corriendo): si no, después de "‹ Partidas" había
  que bajar hasta "Analizar la partida". El h2 de la lista pasó a "Partidas",
  que es el nombre al que lleva el "‹".
- **La tarjeta "Estadísticas de Octubre 2026 ›"** está en el inicio, abajo del
  select del mes, y solo cuando el mes está analizado. El select del mes dice
  "Octubre 2026" y no "2026-10", para que la tarjeta y el select no parezcan
  dos meses distintos.
- **Fundido de 120 ms** al cambiar de pantalla (`body.fundido`, curva de entrada de §1.8), sin deslizar,
  para que el tablero no se mueva; con movimiento reducido lo apaga la regla
  general.
- **En la compu es igual.** Ahí también estaba apilado; la pantalla de la
  Partida solo ganó los 24+8 px de arriba (por eso `tres columnas` da más aire
  abajo).

Lo que quedó sin hacer, a propósito: el texto de Stockfish sigue siempre (la
app no guarda el usuario, así que "solo la primera vez" no tiene de dónde
salir); Modo y Mate a la vista siguen en el inicio, y tocar una partida no la
analiza sola: eso es una duda para Juan.
> **v0.120 dio vuelta las tres** (lavado del inicio, §7): el usuario se guarda
> y la entrada se pliega, Modo y Mate están en la hoja, y tocar la fila entra.

**v0.111, lo que dijo Juan al usarla.** El fundido de 120 ms *"no se sintió
bien… brusco, medio violento"*, y además la pantalla de origen "empezaba a
hacer algo" antes de irse y la nueva "seguía haciendo algo" al llegar. Las tres
cosas que lo hacían, y qué se hizo:
- el fundido: se fue. El paso es seco hasta que la etapa 3 diseñe uno bueno;
- la barra de la evaluación (y cualquier otra con `transition`) se animaba
  desde cero al aparecer: `quieto()` pone `body.quieto`, que apaga las
  transiciones 80 ms durante el cambio;
- el scroll iba en un `setTimeout`, así que se pintaba un cuadro de la pantalla
  nueva en el scroll de la vieja: ahora es en el acto;
- la barra de progreso parpadeaba en el inicio aunque la partida saliera de la
  caché: ahora espera 300 ms antes de aparecer (`BARRA_T`).

> **La apertura en la cabecera se sacó en la v0.112**: a Juan *"no me gustó
> para nada"*. Vuelve a vivir solo en el "Listo." del inicio hasta que el
> lavado de la cabecera de la Partida decida dónde va, con variantes. El
> párrafo de abajo queda como historia.

Y dos cosas que la v0.110 había dejado sin hacer y Juan preguntó por qué:
**la apertura** ("Listo. Apertura…" solo se veía en el inicio) ahora va en el
renglón del volver, entre "‹ Partidas" y la tuerca, tenue y cortada con "…"
(`#revApertura`, sin el código ECO, que queda en el `title`; se esconde
mientras algo corre, porque ese lugar es del estado). No suma alto: la cabecera sigue en 34 y la fila de abajo en 743. El
"no hay lugar" de la v0.110 era cierto para un renglón nuevo, pero el lugar
existía al costado; tendría que haberse devuelto al revisor en vez de
descartarse. Y **la versión** también se ve al pie de la hoja de ajustes
(`#verAjustes`), para no tener que salir de la partida a buscarla.

## 4septies. Ganadas, empatadas y perdidas (v0.39, y el listado en la v0.42)

Debajo de las tres cifras del mes, en palabras: *"7 ganadas · 1 empatada · 6
perdidas"*. **No como "7-1-6"**: esa abreviatura hay que decodificarla y encima
el orden cambia según el país.

### Las decisiones que hubo que tomar

**El historial excluye las partidas asistidas**, igual que los promedios. No es
prolijidad: en "todo lo analizado" esas partidas ni se guardan (`barrerCache`
las descarta antes de acumular), así que contarlas solo en un modo daría dos
totales distintos para lo mismo. Se cuenta sobre **exactamente** el mismo
conjunto que los promedios (`conMias`), y la leyenda ya avisa cuántas quedaron
afuera.

**No saber el resultado no es empatar.** `resultadoDeLado` devuelve `null`
cuando no se sabe de qué lado jugaba el usuario o la partida quedó sin terminar
(`Result "*"`), y esos casos se cuentan aparte como "sin resultado conocido".
Contarlos como tablas sería inventar un resultado.

**El resultado va por partida, no en cada fila flaca.** Son decenas de filas por
partida y el dato es uno solo: `barrerCache` lo guarda en un arreglo paralelo a
`porPartida`. Por eso `CAMPOS_FLACOS` quedó como estaba.

**Funciona con un PGN pegado a mano**, que no tiene el JSON de chess.com:
`resultadoDeLado` cae al encabezado `Result` del PGN.

### Verificado contra los datos crudos

Sobre el mes de 2026-09: la API cruda da 8 ganadas, 1 empatada y 6 perdidas en
15 partidas; la app muestra 7-1-6 en 14. La diferencia es **exactamente** la
partida contra `Coach-DrWolf`, que es asistida y está en `ENTRENADORES`.

### El mismo marcador arriba del listado, sin analizar nada (v0.42)

Pedido por el usuario. El listado del mes ahora abre, apenas se elige el mes,
con dos renglones:

```
15 partidas del mes            ← gris, 12,5 px
8 ganadas · 1 empatada · 6 perdidas
```

**El resultado ya viene en el JSON de chess.com**, así que no cuesta ni una
corrida del motor. Es el número que antes había que analizar el mes entero para
ver.

**Por qué en dos renglones y no en uno.** Se dibujaron cuatro variantes a ancho
de celular (412 px) con este mismo mes y se eligió mirándolas, no de memoria:

| | |
|---|---|
| `15 partidas del mes · 8 ganadas · …` | se parte en dos renglones y corta por donde le toque |
| `15 del mes · 8 ganadas · …` | entra en uno, **justo**: con tres cifras, o con el "· N sin resultado conocido", se vuelve a partir. Y sin la palabra *partidas* el denominador se apoya en el título de arriba |
| cantidad arriba, resultados abajo | nunca se parte, digan lo que digan los números |
| **la misma, con la cantidad tenue** | **elegida** |

La cantidad es el **denominador** y los resultados son la **respuesta**: el gris
`--tenue` y los 12,5 px los separan, y son los mismos que ya usan `p.cap` y los
datos de apoyo del listado, así que no se inventó ningún estilo. Cuesta un
renglón más que la variante corta; se aceptó porque no se parte nunca.

`.marcadorMes .deQue` tiene que seguir siendo `display: block`, o la frase
vuelve a partirse sola. Hay una prueba que lo mira.

**Los dos marcadores dan distinto a propósito, y ahora se ven juntos.** Es
exactamente la diferencia medida acá arriba: el del listado son las 15 del mes,
el de la vista Mes son las 14 analizadas y sin asistencia. Por eso el del
listado lleva su denominador escrito —"15 partidas del mes"— y el de la vista
Mes se apoya en la leyenda que ya tenía encima (§5.1). Sin eso, el mismo mes
mostraría 8-1-6 en una pantalla y 7-1-6 en la otra sin ninguna explicación.

**Las palabras se eligen en un solo lugar.** `textoMarcador()` arma la frase y
la usan los dos; el denominador NO va adentro, porque es lo único que difiere.
Si cada pantalla escribiera su texto, se irían separando con el tiempo.

**Hay una segunda función para el lado del usuario.** `ladoDelUsuario()` mira
las cabeceras del PGN ya parseado, y el listado todavía no parseó nada: tiene el
JSON y nada más. `ladoEnJuego(g, usuario)` lee `g.white.username` /
`g.black.username`, recibe el usuario por parámetro en vez de leer la global —
así es pura y tiene pruebas— y devuelve `null` si el usuario no juega esa
partida, que `resultadoDeLado` ya traduce a "no se sabe".

**Lo que quedó afuera a propósito:** el motivo del desenlace (`timeout`,
`checkmate`, `resigned`, que vienen en el mismo JSON y son gratis) y el
resultado desde el lado del usuario en cada fila del listado, que hoy sigue
mostrando el marcador neutro "1-0". Las dos se discutieron y el usuario las
quiere en otro lado, no acá.

## 4octies. Dos fallas reportadas desde el celular (v0.40)

### Un PGN válido que no se podía leer

Un PGN pegado a mano daba **"no pude leer ese PGN"** con las 77 jugadas
perfectamente legales. La causa: **chess.js exige una línea en blanco entre las
cabeceras y las jugadas**, y si falta no lee nada — devuelve `false` y no dice
por qué. El texto reportado tenía el `1. e4` pegado al último `[TimeControl]`.

Se comprobó aplicando las jugadas de a una: **77 de 77 entraban**. O sea que el
problema nunca fue el ajedrez, sino el parseo.

`normalizarPgn()` agrega la línea si falta. **Mira línea por línea y NO usa
`lastIndexOf("]")`**: los PGN de chess.com traen los relojes como
`{[%clk 0:05:00]}` dentro de las jugadas, así que el último `]` del texto
está en el medio de la partida, no al final de las cabeceras. Hay una prueba
con relojes justamente por eso.

**Límite conocido:** si el `1. e4` viene en la MISMA línea que la última
cabecera, esto no lo arregla.

De paso, el mensaje de error dejó de ser un callejón sin salida y ahora dice qué
mirar.

### El registro no se abría en modo simple

Cuando un error destapaba la línea de diagnóstico —la red de seguridad de la
v33— tocarla **no hacía nada**. `#panelLog` tenía la clase `solo-dev`, y esa
regla lleva `!important`: el toque quitaba `oculto` pero el panel seguía
escondido por la otra regla.

Se le sacó `solo-dev`. Sigue naciendo `oculto`, y en modo simple la única
forma de llegar a él es a través del diagnóstico, que solo aparece si hubo un
error — que es exactamente cuando hace falta.

**La lección se repite:** una clase puesta no es un efecto conseguido. Es el
mismo error que con `.evalbar` en la v31, y las dos veces se vio mirando la
pantalla, no el código.

## 4nonies. El reloj: dónde se va el tiempo (v0.43)

Primera de las tres formas de §7.8, y la que se eligió empezar porque **es la
única que no puede engañar**: no afirma que el tiempo cause nada, solo dice
dónde se va. Además su plomería es la que después necesitan las otras dos.

### Lo que se ve

Una columna **Seg.** en las tablas "por pieza" y "por tramo": la **mediana** de
segundos pensados en las jugadas de esa fila. No hay tabla nueva ni corte nuevo.

### El dato se verificó, no se supuso

Sobre un PGN real del usuario (5+0, 62 jugadas): chess.js devolvió los 62
comentarios y se leyeron los 62 relojes. Además ese PGN traía un segundo campo
que no estaba en §7.8, **`[%timestamp N]`**, que son las décimas de segundo
gastadas en la jugada —o sea la respuesta ya calculada—. Se usó como control
independiente: **la resta de relojes coincide con él en 60 de 62 jugadas**. Las
dos que no son `1. e4` y `1... Nf6`, donde chess.com escribe el reloj inicial
intacto y el timestamp dice 0,1 s: es el redondeo del arranque.

**Se usa `%clk` y no `%timestamp`**, aunque el segundo sea directo: `%clk` es el
único que además contesta *cuánto te quedaba* —la otra pregunta de §7.8— y ya
estaba verificado sobre 14 partidas; el `%timestamp` se vio en un solo archivo.

### La cadencia, que era el problema de fondo

Lo señaló el usuario por su cuenta, y es la advertencia que §7.8 ya tenía
escrita: **diez segundos en un 5+0 es muchísimo y en un 10+0 no tanto.** Si las
tablas mezclan cadencias, los segundos no significan nada.

**No alcanza con `time_class`.** "Blitz" mete 3+0 y 5+0 en la misma bolsa y son
casi el doble uno del otro. La unidad de comparación es el `TimeControl` exacto:
`leerCadencia()` lo lee y arma el nombre `5+0`, `3+2`. Las de correspondencia
(`"1/259200"`) devuelven `null` y quedan afuera de todo lo que hable de tiempo.

Se evaluaron tres salidas y se eligió mirando el volumen real del usuario:

| | |
|---|---|
| un selector de cadencia | lo propuso el usuario. Con ~15 partidas por mes, elegir deja grupos muy chicos *(entonces se veían guiones; desde la v0.50, márgenes anchos)*. Suma además un tercer `<select>` suelto a la fila de controles, que §8 ya marca como problema |
| **la cadencia dominante, y decirlo** | **elegida.** Cero controles nuevos. En 2026-09 el 80% de las partidas son de una sola cadencia: el selector serviría para elegir entre un grupo de 12 y uno de 2 |
| porcentaje del reloj en vez de segundos | no hay que separar nada y entran todas, pero "el 3% de tu reloj" se lee peor que "8,7 s", y con incremento el reloj inicial deja de ser un denominador claro |

El selector queda anotado para **cuando exista la pantalla de configuración**
(§8), y tiene más sentido en "todo lo analizado", que junta meses y ahí sí hay
muestra para varias cadencias.

### Las decisiones que hubo que tomar

**Las partidas de otra cadencia no se borran: pierden el `seg` y nada más.**
Siguen contando para las malas. Son dos denominadores distintos y por eso `tasa`
devuelve `conSeg` aparte de `total`.

**`unaSolaCadencia()` no muta las filas.** Son las mismas que usa la pantalla de
revisión: a la que hay que cambiarle el `seg` se le hace una copia. Hay una
prueba que lo mira.

**`null` no es cero.** Una jugada sin reloj no "se pensó al instante": no se
sabe. Las medianas saltean los `null` (§5.12).

**La columna aparece solo si hay de dónde sacarla.** Una columna entera de
guiones se lee como "no hay", no como "no se midió"; si no hay segundos, no hay
columna, y la leyenda lo explica.

**La mediana usaba el mismo mínimo de 30 que los porcentajes.** *(Duró hasta la
v0.48: era consistencia mal aplicada. Una mediana es mucho más robusta que una
tasa de casos raros. Hoy tiene su propio piso, `NMIN_MEDIANA = 5`, y los
porcentajes no tienen ninguno — §4terdecies.)*

**Un reloj que sube no da un gasto negativo.** chess.com redondea y el resto a
veces cae abajo de cero: se recorta en 0, igual que hace `perdida`.

**El segundo entró a `CAMPOS_FLACOS`**, o "todo lo analizado" perdería la
columna sin decir por qué. La **cadencia**, en cambio, es un dato por partida y
va en un arreglo paralelo a `porPartida`, igual que el resultado (§4septies).

### Lo que falta

**Cuánto pensaste ya está**, desde la v0.93 (§4duotrigies): el cuadrito "Pensó"
de la fila de la jugada, que salió de `f.seg` sin plomería nueva.

Falta la otra forma de §7.8: **el apuro** (cuánto quedaba en el reloj). El mismo
bucle que calcula el gasto ya tiene `restan`; no se emite hasta que haya algo
que lo use, porque cada campo pesa también en las filas flacas. En la v0.93 se
dibujaron ocho maneras de mostrarlo alrededor del tablero y el usuario las
rechazó todas: si se retoma, empezar por leer §4duotrigies antes de dibujar
nada, que ahí está por qué.

**Desde el 20-nov está en `HOJA-DE-RUTA.md`** ("Estadísticas del Mes"), como
tabla del Mes y no alrededor del tablero, junto con pasar "Por tramo" a etapas
(apertura, juego medio, final) medidas por el tablero.

## 4decies. Las leyendas se parten en dos (v0.44)

Pedido por el usuario: *"son mucho para leer, más de una línea no lo va a leer
nadie"*. La leyenda de "por tramo" eran **245 caracteres, cinco renglones** en
un celular.

### El criterio del corte, que no es el largo

- **Arriba queda lo que cambia CÓMO se lee el número**: qué cuenta como mala, de
  qué partidas sale, contra qué referencia se lee cada fila. Eso no se puede
  plegar sin dejar el número sin universo (§5.1, §5.7, §5.12).
- **Detrás del `?` va el porqué**: qué compara la tabla, para qué está cada
  control, cuál es el confundidor. Se lee una vez y no hace falta tenerlo
  delante en cada mirada.

Lo escribe `pintarLeyenda(idCap, corto, ayuda)`, que las tres funciones que
pintan tablas usan. Los dos textos van en el **mismo elemento** —un `.corto` y
un `.ayudaPanel` dentro del `<p class="cap">`— para no inventar un id por tabla,
y los dos se escriben con `textContent`: nada de lo que se interpola puede
entrar como HTML.

### Tres cambios que ganaron el renglón

1. **"Mala = pierde 3+ peones"** en vez de "pérdida de 3 peones o más". Idea del
   usuario. Ahorra 8 caracteres en las cuatro tablas.
2. **"mediana" pasó al encabezado de la columna** (`Seg.` con un subtítulo), que
   es donde no cuesta un renglón y queda al lado del número que califica.
3. **La cadencia pasó al título de la sección**, y solo cuando hay más de una.
   En el título se ve **con la sección plegada**: se sabe el alcance sin abrir.

Se dibujaron cuatro variantes a 412 px antes de elegir. Resultado sobre "por
tramo": **de 245 caracteres a 41**, de cinco renglones a uno.

### Los nombres de cadencia son los de chess.com

Decisión del usuario: *"5+0 no me parece amigable para aficionados"*. Se muestra
**"5 min"**, y **"3 | 2"** cuando hay incremento —"3 min" perdería el
incremento—, que es la convención de la aplicación de donde salen las partidas.

Eso obligó a separar dos cosas que antes eran una: `leerCadencia` devuelve
**`clave`** (`"300+0"`, exacta y normalizada, la unidad de comparación) y
**`nombre`** (lo que se muestra). `unaSolaCadencia` agrupa por `clave`, así
`"300"` y `"300+0"` no caen en dos grupos y `3 min` nunca se mezcla con `5 min`.

### Dos cosas que solo se vieron al probarlo en el navegador

- **El `?` plegaba la sección.** Vive dentro del `<summary>`: sin
  `preventDefault` cerraba justo lo que se quería leer. Y si la sección estaba
  cerrada, ahora se abre sola, porque si no el texto aparece donde no se ve.
- **El título prometía un alcance que la tabla no tenía.** "Por pieza movida ·
  5 min" con la tabla sin columna de segundos. El chip lo decide ahora
  `tablaTasas`, que es la que sabe si dibujó la columna, y no el que la llama.

Las dos tienen prueba.

### La cabecera del mes (v0.45)

`capMesDetalle` **nunca fue el problema**: ya vivía dentro del plegable "Cómo se
leen estos números", o sea que el patrón corto/largo ya existía ahí, hecho con
otra forma. El problema era `capMes`, que está siempre a la vista y **repetía lo
que la pantalla ya dice**: empezaba con "El mes seleccionado:", que es
exactamente lo que dice el `<select>` de arriba, y con "de USUARIO", que está en
el buscador. De sus 90 caracteres, la mitad era eco.

```
antes  El mes seleccionado: 14 partidas y 490 jugadas de santico26. Profundidad 16, modo crítico.
ahora  14 partidas · 490 jugadas · prof 16 · crítico
```

Lo largo se fue a `origenLargo()`, dentro del plegable que ya existía. Lo que
**no** se pliega es cuántas partidas quedaron afuera: va como `· N afuera` en la
línea corta, sumando las asistidas y las de otra configuración. Que algo no se
haya contado no se puede callar (§5.12); el desglose de por qué, sí.

**Se decidió NO unificar el `?` con el plegable.** Se dibujaron las dos
opciones. El argumento del usuario, que ganó: la explicación general está en
medio de números que un aficionado no sabe leer, y ahí una frase con nombre
—"Cómo se leen estos números"— se ve; un `?` chiquito en la esquina queda lejos
y apartado. El `?` se queda para las tablas, donde el título ya dice de qué se
trata y el ícono solo amplía.

### El mes es el título (v0.108)

Lavado de cara que marcó el revisor en la v0.105: la cabecera decía
"Estadísticas" y "El mes seleccionado", pero **no qué mes**, que estaba en
`#meses`, arriba en la entrada, fuera de la pantalla con el scroll; y la línea
corta repetía la cadencia del select de al lado. Se dibujaron cuatro variantes
con `pantallas()`: A el select dice el mes, B el mes como h2, C un solo selector
de mes que hace de título, D un renglón de alcance. **Eligió el revisor la C**,
con ajustes. Descartó A porque el select dice "Octubre 2026" y no deja elegir
otro mes (parece que sí); B y D por "Este mes", que se lee como el del
calendario; y D además repetía la cadencia.

```
antes  [Estadísticas]  [El mes seleccionado ▾] [10 min (1) ▾]  10 min · 1 partida · 18 jugadas · prof 16 · crítico
ahora  [Octubre 2026 ▾] [10 min (1) ▾]                         1 partida · 18 jugadas · prof 16 · crítico
```

Lo que hay que saber para tocarlo:
- **`#fuente` y `#meses` son el mismo estado.** `pintarFuente()` rearma las
  opciones desde `MESES` —"Todo lo analizado" primero, después un
  `<optgroup label="Un mes">` del más nuevo al más viejo— y el valor sale
  siempre de `#meses`. Se llama al principio de `pintarMes` (también sin datos)
  y donde antes se escribía `$("fuente").value = "mes"`. `FUENTE` sigue siendo
  `"mes"` o `"todo"`: el resto del código no se enteró.
- **Elegir otro mes desde acá lo carga y lo analiza**: `cargarMes` +
  `correrMes(true)`, lo mismo que elegirlo arriba y tocar "Analizar el mes". Lo
  que está en la caché sale al instante. Mientras baja, `capMes` dice
  "Cargando octubre 2026…".
- `nombreMes(url)` sale de la URL del archivo (`…/games/2026/10` → "Octubre
  2026").
- El selector va a 18/700 (la letra del h2) en el alto de 44 de todo campo, con
  ancho fijo de 12,5em para que entre "Septiembre 2026" y el de la cadencia no
  salte: medido, 225 + 12 + 109 ("10 min (12)") de 384 a 412.
- El h2 "Estadísticas" quedó `.soloLector` en la v0.108 (solo para lectores de
  pantalla) y **en la v0.109 volvió a la vista como rótulo chico** (`h2.rotulo`:
  la letra de `.metricas .et`, en mayúsculas y tenue). Juan dudaba entre rótulo
  o no; se le dibujaron tres —ese, uno chico en minúsculas y el h2 de 18 de
  antes— y eligió ese. El selector sigue con `aria-label`.
  Ojo con el margen de arriba: en la v0.108, sin el h2 visible, la fila quedó a
  0 de la zona de Análisis (lo agarró la medición, no la captura). Ahora lo
  pone el rótulo: 24 arriba, 8 hasta el selector (era 6 y el revisor lo
  pasó a la escala).
- Las capturas del celu, iguales byte a byte salvo `mes` y `mes-seccion`.
- **La partida falsa sirve el mes en `/api/mes/2026/10`** y no en `/api/mes`:
  con la ruta vieja el título salía "api/mes" en la captura que estrenaba el
  cambio (lo vio el revisor). Eso cambió además `revision-1.png`, y solo en la
  caja de `#meses` ("api-mes" → "2026-10"): verificado con la diferencia de
  píxeles, es el arnés y no la app.
- De paso, "Listo: 1 partidas" pasó a usar `cuantas()`.
- **v0.108.1: la franja gris suelta bajo "Listo"** (la vio Juan). `juntarTodo`
  terminaba con `ocupado(false)` —que esconde la barra de progreso— y después
  `progreso(0)`, que la volvía a mostrar vacía: 384 px de gris debajo de
  "Listo" cada vez que se elegía "Todo lo analizado". Es el error de la v26
  vuelto por otro camino. Medido: tras analizar la partida y el mes la barra ya
  quedaba escondida; tras "todo", no. Ahora sí, y hay prueba.

### Tres arreglos reportados desde el celular

- **Los `?` caían en columnas distintas.** `.seccion > summary` era
  `space-between`, y con el chip de cadencia eran cuatro elementos
  repartiéndose el ancho. Ahora el título se lleva el sobrante (`.tit` con
  `flex: 1`) y el `?` queda último: los cinco alinean en x. El `gap: 14px` lo
  despega del chevron, que si no se tocan por error.
- **El `?` seguía pintado con la sección plegada.** El panel vive adentro: al
  cerrar, el texto se escondía y el botón seguía diciendo que estaba abierto.
  Ahora plegar cierra también la ayuda (`toggle`, que no burbujea, así que se
  engancha por sección).
- **Decía "critico" sin tilde.** El `value` del `<select>` es ASCII a propósito.
  `nombreModo()` lo traduce, y se arreglaron de paso los otros tres lugares que
  lo escribían crudo.

### Lo que falta

**`capResumen` y `capBanco` siguen largas**, las dos del banco de pruebas, que
es modo dev. **La lista está escrita en la prueba "cada tabla con leyenda tiene
su ?"**, que además falla si aparece una tabla nueva sin `?`.

**La de mecanismos quedó en dos renglones** (91 caracteres): lleva la referencia
de §5.7 *y* el aviso de solapamiento de §5.11, y las dos son de las que no se
pueden plegar. Es el caso donde el criterio y el renglón chocan de verdad.

## 4undecies. La cadencia pasa a ser el alcance de toda la vista (v0.46)

Lo empezó el usuario mirando la pantalla: *"las leyendas «5 min» meten ruido en
la cabecera, porque dan a entender que toda la tabla analiza solo esas
partidas"*. Y tenía razón dos veces.

**Era un error real, introducido en la v0.43.** En "Por tramo · 5 min"
convivían dos denominadores: `Malas` y `Jugadas` eran de **todas** las partidas
y `Seg.` solo de las de 5 min. El título nombraba uno solo. Es el mismo bug que
se había arreglado en la v0.44 para "Por pieza", con otra cara.

**Y el argumento era más grande que el error.** El usuario siguió solo: si el
nivel de las jugadas depende del tiempo que hay para pensar, entonces *todas*
las estadísticas tendrían que estar bajo la misma cadencia, no solo los
segundos. Es correcto. La tasa de errores no es la misma variable en bullet que
en rapid, y "por tramo" menos todavía: el apuro final de un 3+0 no se parece al
de un 15+10.

### Lo que se hizo

**La cadencia dejó de ser un detalle de una columna y pasó a ser el alcance de
la vista Mes entera.** Hay un `<select id="cadencia">` al lado del que ya elige
"El mes seleccionado / Todo lo analizado", porque es el mismo tipo de control:
*qué universo estoy mirando*.

- **Por defecto manda la que más partidas tiene.** Decisión del usuario.
- **Con una sola cadencia el selector queda deshabilitado**, no escondido:
  se sigue leyendo como el alcance de la vista, pero no invita a tocar algo sin
  alternativas. También del usuario.
- **El chip de cadencia desapareció de los cinco títulos.** El alcance se dice
  una vez, en la cabecera: `10 min · 1 partida · 31 jugadas · prof 13 · crítico
  · 2 afuera`.
- **Cambiar de cadencia no toca el motor.** Las filas ya están; lo único que
  cambia es cuáles entran. Es instantáneo, igual que cambiar de modo.

### La decisión de fondo: se filtra UNA vez

El error de la v0.43 fue filtrar cada cosa por su lado. Ahora `datosDeTablas`
arma el conjunto crudo, elige los **índices** de las partidas de la cadencia, y
de esos índices salen las filas, el historial y todos los denominadores. Si algo
nuevo se agrega a la vista, tiene que salir de `idx` o vuelve el problema.

`barrerCache` ahora devuelve `resultados` además del `marcador`, porque el
historial se recalcula sobre el subconjunto y ya no puede venir precontado.

### Lo que esto le cuesta a lo ya medido

**Varias mediciones de §8 se tomaron con las cadencias mezcladas** —la franja de
ventaja, "por pieza", "Genial se dispara ~2 veces por partida"—. Con el filtro
puesto, esos números **ya no corresponden con lo anotado**: hay que volver a
medirlos por cadencia antes de sacar conclusiones de ellos. No es motivo para no
hacerlo; es motivo para no leer §8 como si siguiera vigente tal cual.

**Filtrar achica todo.** Un mes repartido 6/5/3 deja muy pocas jugadas por fila.
El selector muestra la cantidad de partidas de cada cadencia justamente para que
eso se vea venir. *(Cuando se escribió esto, el costo eran guiones; desde la
v0.50 no hay corte y el costo son márgenes anchísimos, que dicen lo mismo pero
mejor.)*

### Lo que no se hizo

**No hay opción "todas las cadencias".** Se descartó porque es exactamente lo
que se está arreglando: mezclar. Si alguna vez hace falta —por muestra chica—,
tendría que venir con la columna de segundos escondida, porque ahí sí no se
puede calcular.

## 4duodecies. Cómo terminaron: el desglose de desenlaces (v0.47)

Esto empezó como "derrotas por tiempo", una de las cuatro ideas de tiempo. El
usuario la reubicó: *"la dejaría dentro de una mejora en la que se vea el
desglose de motivos de victoria - empate - derrota"*. Tiene razón — el "perdí
por tiempo" solo dice algo al lado de "perdí por mate".

**No cuesta motor ni relojes.** El motivo ya viene en el JSON de chess.com.

```
Cómo terminaron                        ?
Sobre 5 partidas · muy pocas para porcentajes, van los casos
Desenlace              Veces    %
Gané por abandono          1    —
Gané por mate              1    —
Empaté por acuerdo         1    —
Perdí por abandono         1    —
Perdí por tiempo           1    —
```

### Lo que hay que saber para tocarlo

**El motivo lo escribe siempre el que NO ganó.** chess.com le pone `"win"` al
ganador y el detalle —`checkmated`, `resigned`, `timeout`— al otro. Así que para
una ganada hay que mirar el campo del **rival** y para una perdida el propio. En
las tablas los dos lados traen el mismo motivo. Es el error fácil de esta
función y tiene prueba.

**Un motivo que la API sume mañana no se descarta**: cae en "otro motivo" y se
anota en el registro. Descartarlo dejaría creyendo que se contó y dio cero
(§5.12).

**Las filas se agrupan por resultado y dentro por cantidad**, no todas por
cantidad: así se barre con el ojo "cómo gano" y "cómo pierdo" sin leer fila por
fila.

**El desglose y el marcador salen de los mismos índices.** Si no, la suma de las
filas no daría el "2 ganadas · 1 empatada · 2 perdidas" de arriba y no habría
forma de saber cuál está mal. Los dos cuelgan de `idx`, que es el filtro de
cadencia de la v0.46.

**`tablaReparto` ganó dos parámetros**, los dos por la misma razón: la tabla
reparte cosas distintas según quién la use.
- La columna **Malas** solo aparece si las filas la tienen: el desglose reparte
  PARTIDAS y ahí una columna vacía se leería como "cero malas", que sería falso.
- La **unidad** es un parámetro: decía "Sobre 5 situaciones" arriba de un
  desglose de partidas. Se vio al probarlo en el navegador.

### Un efecto no buscado, y que conviene dejar

"Riesgo por franja de ventaja" **también muestra ahora la columna Seg.**, porque
`tablaTasas` la dibuja sola cuando las filas la traen. Queda "cuánto pensás
según la ventaja que tenías", que es un corte legítimo y gratis. Es válido
porque desde la v0.46 toda la vista es una sola cadencia; **si alguna vez vuelve
a haber cadencias mezcladas en la misma vista, esta columna miente.**

## 4terdecies. El número flojo se marca, no se esconde (v0.48)

Lo abrió el usuario mirando el desglose de desenlaces: *"no le veo sentido a la
restricción de porcentaje a esa tabla. Por más que hayan sido 10 partidas, el
porcentaje es un dato, no una tendencia"*. Y de ahí a repensar el mínimo entero.

### La distinción que faltaba: dos clases de porcentaje

- **Composición de un conjunto cerrado.** "De mis 10 partidas, 3 las perdí por
  tiempo." El denominador **es** la población de la que se habla. No se estima
  nada: 30% es exactamente cierto de esas 10 partidas. Un mínimo ahí no protege
  de nada. → tablas de reparto: desenlaces, capturas.
- **Tasa como estimación de una propensión.** "De mis jugadas de dama, el 14%
  sale mal." Las 21 jugadas no son el tema: son la muestra con la que se quiere
  decir algo sobre cómo se juega. → tablas de tasas: pieza, tramo, mecanismos,
  franja.

El mínimo se escribió para la segunda y se estaba aplicando a la primera.

### Los tres cambios

1. **Las tablas de reparto perdieron el mínimo.** Siempre muestran el
   porcentaje, sin margen, y la ayuda dice por qué: "reparte estas mismas
   partidas, no estima nada, las cuenta".
2. **La mediana de segundos salió del mínimo de 30** y tiene el suyo,
   `NMIN_MEDIANA = 5`. El de 30 se lo había puesto yo en la v0.43 por
   consistencia, y la consistencia estaba mal elegida: una mediana es mucho más
   robusta que una tasa de casos raros. 2 malas de 21 es ruido; 12 tiempos
   ordenados, no.
3. **En las tablas de tasas el guion se fue.** El número se muestra siempre y
   debajo de `NMIN` va marcado. *(Dos versiones después se cayó también ese
   corte: hoy el margen va en todas las filas. Ver más abajo.)*

### Por qué el margen y no el guion

El guion **no escondía nada**: al lado están los casos y el total, y cualquiera
divide. Lo que hacía era cobrar una división y, peor, **tratar igual una fila de
21 jugadas y una de 29**, que no son igual de flojas.

```
antes   Dejé comible la pieza que moví   5   15    —
ahora   Dejé comible la pieza que moví   5   15   33.3% (15–58)
```

Ese `(15–58)` dice lo que el guion no podía: el número podría ser 15% o podría
ser 58%, así que no sirve para decidir nada. Y al lado, un `13.3%` sin
paréntesis se lee como firme.

### El cálculo

`rangoWilson(k, n)`. **Wilson y no el margen de manual** `p ± z·√(p(1-p)/n)`:
ese, con pocos casos, se va abajo de cero o arriba de cien —"una tasa de -3%" no
se puede mostrar— y se rompe del todo cuando no hubo ningún caso, que es
justamente la fila `0 de 15` que sí queremos poder mostrar como `0.0% (0–20)`.

`z = 1,96` es el 95%: repetido muchas veces, el rango contiene la tasa real unas
95 de cada 100. **Con pocas jugadas la etiqueta es aproximada** —una simulación
de 100.000 corridas sobre 21 jugadas dio 98 y no 95— porque no existe media
jugada mala y los rangos saltan de a escalones.

### El interruptor existió doce horas, y cumplió su función (v0.48 → v0.50)

Se dejó configurable —`margen` o `gris`— porque no estaba claro cuál ganaba, y
para decidirlo **con la app usada y no de memoria**. El usuario la usó y decidió:
gana el margen. El interruptor, el modo gris y `localStorage.marcaFlojo` se
fueron. Queda como método: cuando dos formas se defienden solas, ponerlas las
dos y mirar.

### Y después se cayó el corte entero (v0.50)

El usuario aplicó su propio argumento contra mi número: *"¿solo pone el rango
para métricas con menos de 30 muestras? ¿Eso lo hace confiable? ¿Cuánto umbral
tiene una métrica con 35 muestras?"*. Tiene razón:

```
 3 de  29  =  10.3%   (3.6 a 26.4)   ancho 22.8 pts   ← mostraba el margen
 3 de  30  =  10.0%   (3.5 a 25.6)   ancho 22.2 pts   ← lo escondía
 4 de  35  =  11.4%   (4.5 a 26.0)   ancho 21.4 pts   ← lo escondía
```

**Misma incertidumbre, tratamiento opuesto.** 30 no marca ninguna frontera: es
un número redondo. Y una tasa no se pone firme hasta los cientos de jugadas —20
de 200 todavía va de 6,6 a 14,9—, así que con los volúmenes de un jugador
aficionado **casi ninguna fila es firme** y el corte estaba avalando como firmes
un montón de números que no lo son.

**Se sacó el corte: el margen va siempre.** Sin umbral no hay arbitrariedad, y
el ancho del paréntesis pasa a ser el semáforo. `50.0% (24–76)` sobre 10 jugadas
y `50.0% (39–61)` sobre 74 son el mismo 50% y se ve cuál sirve.

El costo, asumido: **todas las filas pasan a dos renglones** y las tablas crecen
de alto. `NMIN` desapareció del código; el único piso que queda es
`NMIN_MEDIANA = 5`, que es de otra clase de número.

### La columna se llama "Tasa"

Un `%` solo, en una columna ancha, flota sin decir de qué es. `Tasa` nombra la
cantidad y de paso le da cuerpo al encabezado. **La tabla de reparto se queda
con `%` a propósito**: ahí el número no es una tasa sino qué parte del total es
cada fila.

Medido a 412 px con 1, 2 y 3 dígitos y con los tres mezclados: encabezado y
números alinean en todos los casos.

### El comentario que se imprimió en pantalla (v0.51)

Al hacer ese cambio metí el comentario que explica por qué dice "Tasa"
**adentro del template literal**. Ahí `/* … */` no es un comentario: es texto, y
se imprimió en el medio de la tabla. Había otro igual en `tablaReparto`, así que
**cinco tablas mostraban un párrafo de código en pantalla**. Lo vio el usuario.

**Ni las pruebas ni la verificación en el navegador lo agarraron**, y eso es lo
que hay que aprender: las pruebas miran cadenas del fuente, y la medición de
alineación miraba `thead th` y `tbody tr` —el texto suelto caía justo afuera de
las dos—. Además, en esa tanda verifiqué el cambio *estrechamente*, midiendo la
alineación, y no miré la pantalla.

Hay chequeo estático: **"sin comentarios adentro del HTML"**, que busca
`/* … */` dentro de cualquier `innerHTML = \`…\``. Se comprobó que falla
reintroduciendo el error a propósito: un chequeo que pasa con el código limpio
pero no atrapa el caso real no sirve de nada.

**Regla que sale de acá:** un cambio que toca lo que se dibuja se mira en la
pantalla, no solo se mide.

### El margen va abajo del número, y es por alineación (v0.49)

Lo reportó el usuario desde el celular: *"hay filas con números fijos y otras
con márgenes, y queda raro. Además, no queda alineado con la columna %"*.

Las dos cosas eran **el mismo problema**. Con el paréntesis al lado, lo que se
pega a la derecha de la celda es el paréntesis, así que el porcentaje de esa
fila queda corrido respecto de los demás; y el encabezado `%`, que también se
alinea a la derecha, termina alineado con el paréntesis en vez de con los
números.

**Se midió en el navegador antes de elegir**, sobre los números reales del
usuario:

| | encabezado `%` | los cuatro porcentajes |
|---|---|---|
| al lado (v0.48) | 334 | 334, 334, 334, **299** |
| centrado *(idea del usuario)* | **304** | 315, 315, 315, **299** |
| reservándole ancho al paréntesis | **334** | 291, 291, 291, 291 |
| **abajo (elegida)** | 334 | 334, 334, 334, 334 |

**Centrar no alcanzaba**: el problema no es de qué lado se alinea la celda sino
que las celdas tienen anchos distintos. Y **reservarle un ancho fijo al
paréntesis** alineaba los números pero dejaba el encabezado peor todavía — era
la alternativa que yo consideraba válida, y la medición la descartó.

Abajo, además, no gasta ancho —que es lo escaso en un celular—, deja el
paréntesis subordinado al número en vez de compitiendo al lado, y repite un
patrón que ya estaba en la app: el encabezado `Seg. / mediana`.

`.rango` tiene que seguir siendo `display: block` y **sin espacio antes del
`<span>`**, o el renglón del paréntesis abre con un hueco. Hay prueba de las dos.

### Un chequeo estático que se arregló de paso

"Cada tabla tiene leyenda" miraba una **ventana de 200 caracteres** antes de
cada tabla. Agregar el interruptor la corrió y el chequeo falló sin que hubiera
nada mal. Ahora mira el tramo **desde la tabla anterior hasta esta**: no tiene
número mágico y además es más fuerte, porque exige leyenda **propia** y no la de
la tabla de arriba.

## 4quaterdecies. La curva de quién va ganando (v0.58)

Era el primero de los tres pendientes de §8, y el enunciado decía qué faltaba:
*"el dato ya está en las filas y no cuesta una corrida más; falta decidir cómo
se dibuja —el eje comprimido, porque un +9 aplasta todo lo demás—, dónde va, y
si las categorías se marcan encima como puntos."* Las tres decisiones, y por qué.

### El eje vertical es `winPct`, no los centipeones

Era el problema declarado y se resuelve sin inventar nada: `winPct` **ya está en
la app**. Es la que llena la barra de evaluación y la que da la caída en puntos
de victoria, así que la curva y la barra dicen literalmente lo mismo y no hay
una escala nueva que aprender.

Comprime sola, que es lo que se pedía: con `TOPE` en 1000 centipeones los
extremos caen en 2,5% y 97,5%, o sea que **la línea nunca toca el borde** —ni
con mate— y siempre se ve. Con centipeones crudos, un +9 contra un +0,50 deja a
la segunda pegada a la mitad y a la primera contra el techo.

Se descartó inventar un eje propio —logarítmico, o por tramos—: sería una
tercera forma de expresar la misma cantidad, después de los centipeones y de los
puntos de victoria, y habría que explicar cuál mira cada pantalla. Es el mismo
problema que la regla 9 de §5 evita adentro de una tabla: dos jueces para lo
mismo dan filas que leídas en voz alta no cierran.

### Hay N+1 puntos, y el punto 0 no se supone

El punto 0 es la posición **antes de la primera jugada**, y sale de `franja`
—`antesMio`, en peones desde el que mueve—, no de dar por hecho que la partida
arranca igualada. Un PGN desde una posición cualquiera arranca donde arranca, y
uno que empieza con negras también. Hay prueba de las dos cosas.

### Dónde va: pegada arriba de la tira de jugadas

Todo lo que está arriba en `zonaRevision` habla de **una** jugada —el tablero, el
veredicto, las tres métricas, las señales—; la curva y la tira de jugadas
recorren la **partida entera**. Puestas juntas quedan las dos formas de moverse
por la partida una al lado de la otra, y el corte entre "esta jugada" y "toda la
partida" cae en un solo lugar.

Cuesta 46 px de alto y no le saca ninguno al tablero.

### Las blancas van siempre abajo, aunque el tablero esté girado

La barra se da vuelta con el tablero porque **está pegada a él** y tiene que
acompañarlo. La curva no está pegada a nada, y dar vuelta un eje de tiempo a
mitad de camino deja al usuario sin saber qué mitad está mirando. Cuál de las
dos jugadas es la tuya lo dicen las marcas, que es para lo que están.

### Sí se marcan las categorías, pero seis de diez

Marcar las diez alfombra la tira: "Mejor", "Excelente", "Bien", "Libro" y
"Forzada" son la enorme mayoría de las jugadas, así que marcarlas no distingue
nada. Quedan las seis que vale la pena buscar —Brillante, Genial, Imprecisión,
Error, Omisión y Error grave—, en `CATS_EN_LA_CURVA`.

La marca se filtra con la **misma regla de lado que la tira de jugadas**: solo
las jugadas propias, salvo que esté puesto "Pintar las dos" o que no se sepa de
qué lado jugaba el usuario. Si las dos reglas se separaran, la curva marcaría en
color jugadas que la tira pinta en gris. Hay una prueba que fija que comparten
`lado` y `VER_AMBOS`, calculados una sola vez.

**Cómo se dibuja la marca es elegible desde la v0.59**, y por qué está abajo.

La forzada tapa a la categoría, igual que en todos lados: pasa por `presentar`,
así que una jugada grave que además era la única legal **no** se marca. No hubo
nada que decidir.

### Se toca para ir a esa jugada

Un manejador solo en el contenedor y la cuenta a partir del ancho, en vez de N
zonas invisibles: con 100 jugadas serían 100 rectángulos redibujados en cada
paso, y cada uno mediría 3 px, o sea menos que un dedo. Así el dedo cae siempre
en algo y la jugada la decide el redondeo. `jugadaEnLaCurva` es la inversa de
`ejeX` y está aparte del manejador para poder probarla sin un DOM.

Con esto la curva pasa de ser un dibujo a ser un **índice**: se ve dónde se dio
vuelta la partida y se va ahí de un toque, sin recorrer la tira de jugadas.

### La trampa del SVG: `preserveAspectRatio="none"` deforma el eje x

La tira se estira al ancho que haya, así que el SVG no conserva la proporción y
**todo se deforma en el eje x**. Lo que va adentro del SVG y lleva trazo —la
línea, la mitad, el "estás acá" y la raya— se defiende con
`vector-effect="non-scaling-stroke"`, que deja el grosor en píxeles de pantalla:
se ve igual de fino con 20 jugadas que con 200. Hay un chequeo que lo fija.

**Lo que NO se puede defender así es un círculo**, que saldría óvalo y de un
ancho distinto en cada partida. Por eso los puntos de la v0.59 **no van adentro
del SVG**: son elementos HTML posicionados en porcentaje encima de él. El
porcentaje se mide contra el contenedor, que no está deformado, y un
`border-radius` de CSS es un círculo de verdad. Van después del SVG en el HTML,
así que quedan encima sin necesidad de `z-index`.

### Las marcas: tres formas, elegibles (v0.59)

**La raya sola no aguantó el uso.** Con 28 unidades de alto y una partida de 77
jugadas —19 marcas— la tira se leía como un código de barras y tapaba la curva.
Lo reportó el usuario desde el celular, con la captura al lado: es exactamente
el tipo de cosa que ni las pruebas ni el arnés cazan, porque las dos miran una
partida de prueba de 36 jugadas y pocas marcas.

Se dibujaron cuatro variantes sobre una partida de 77 jugadas con las 19 marcas
en su sitio y se eligió mirándolas. **Quedaron tres**, elegibles y guardadas
igual que el tema del tablero y el modo de eval:

| forma | qué es | qué le pasa |
|---|---|---|
| **punto** (por defecto) | punto de 7 px con aro claro | el aro lo despega del fondo oscuro y separa dos marcas pegadas |
| **punto chico** | punto de 6 px, sin aro | más limpio; las que caen sobre lo oscuro pierden contraste |
| **raya** | la de la v0.58, **a la mitad de alto** | sigue siendo un trazo vertical compitiendo con la línea |

**La diferencia entre el punto y la raya no es estética.** Una raya vertical dice
*"acá pasa algo en todo este momento"* y un punto dice *"acá, en esta jugada"*.
Lo segundo es lo que la marca significa. Y además deja la raya vertical para una
sola cosa —el "estás acá"—, que con 19 rayas de colores al lado no se distinguía.

**Las marcas se dibujan DESPUÉS del "estás acá", en las tres formas.** En la
v0.58 no era así y la marca de la jugada que se estaba mirando quedaba tapada
justo por la raya que dice que la estás mirando, que es la única que nunca puede
desaparecer. Lo pidió el usuario y hay prueba del orden.

**Va en el renglón de controles de la vista Partida**, al lado del tema y del
modo de eval. Es una preferencia de *cómo se ven* las cosas, así que por la
regla de §4ter va a configuración; como esa pantalla no existe todavía (§8),
vive donde viven las otras dos y las tres se mudan juntas cuando exista.

**`MARGEN_MARCA` no es un número mágico:** es cuánto hay que correr la marca
para adentro cuando la curva está pegada al borde, y sale de su medio tamaño
sobre los 46 px de la tira. Desde la v1.0.3 queda solo el punto chico, de 6 px:
el margen es 7%. Media marca cortada se leería como una marca más chica, y ahí el tamaño
dejaría de significar lo mismo en todas.

### Qué es puro y qué no

`curvaVentaja` y `jugadaEnLaCurva` viven en el **bloque de análisis** y no tocan
el DOM: devuelven puntos y marcas, no dibujo. `dibujarCurva` arma el SVG y vive
al lado del tablero. Es el mismo reparto de siempre y es lo que deja probar la
geometría en node.

## 4quindecies. La explicación por jugada (v0.64)

Hasta la v0.63 la tarjeta del veredicto decía la misma frase para las 400
jugadas de un mes: "Empeora la posición". El mecanismo lo contaba la línea de
señales, en telegrama y sin nombrar la jugada —"la pieza movida queda
comible"—. Lo que falta va en §8: chess.com escribe una frase por jugada.

`explicarJugada(f, mejorSan, mio)` la redacta. Es **pura**, vive en el bloque de
análisis y se prueba en node.

### Se deriva al pintar, y por eso no hay migración

La explicación **no se guarda en ningún lado**. Lo que está en la caché son las
evaluaciones, no las filas, así que una partida analizada hace un mes estrena el
texto sin volver a correr el motor y sin tocar el esquema. Es la misma razón por
la que "todo lo analizado" puede cambiar de modo sin rehacer el barrido (§4.4:
la caché guarda evaluaciones, no veredictos).

Lo que sí hubo que agregar a la fila son **cuatro campos que ya se calculaban y
se tiraban**: `oportunidad`, `cap`, `mateContra` y `unicaBuena`. Hasta la v0.63
lo único que salía de ahí eran las señales, que son texto ya armado y no se
puede volver a redactar. Ninguno entra a `CAMPOS_FLACOS`: la explicación vive en
la revisión, que trabaja sobre filas enteras.

`unicaBuena` en la fila es, de paso, **lo que §8 pedía** para estratificar por
dificultad: estaba calculado y no se emitía.

### La regla que la gobierna: no se afirma nada que no esté medido

Es §5 regla 1 aplicada a una frase en vez de a un número, y es lo que separa
esto de escribir lindo. "Debilita el enroque" o "gana espacio" **no se pueden
decir** por más que suenen a entrenador: no los medimos. Cada frase sale de un
campo que calculó chess.js o el motor.

De la misma regla sale que **devuelve `""` cuando no hay nada honesto que
decir**, en vez de rellenar. Una frase de relleno en todas las jugadas enseña a
no leer la tarjeta, y entonces la que sí importa tampoco se lee.

**Como mucho dos frases.** Es una tarjeta de celular y compite con el tablero
por la pantalla. El orden decide cuáles dos sobreviven: mérito, mecanismo, qué
había, rumbo.

### Las decisiones de redacción que hubo que tomar

| decisión | por qué |
|---|---|
| el saldo va en **peones**, no en "puntos" | la tarjeta ya dice "12,3 puntos de victoria" un renglón más arriba; dos "puntos" con significados distintos en la misma tarjeta es el error de denominadores de la columna "% resto" |
| la pieza se nombra **solo si no hay recaptura** (v0.67) | sin recaptura, chess.js dice exactamente qué cae y decirlo es más claro que cualquier número; con recaptura lo que queda es un saldo, y nombrar la pieza mentiría porque cobrás una y entregás otra |
| el rumbo usa **`banda`**, la que ya decide "Genial" por cruce | inventar una segunda escala de "cómo va la partida" sería tener dos respuestas para la misma pregunta en la misma pantalla |
| **solo se tutea la pieza** ("tu caballo"), el resto queda impersonal | con un PGN pegado no se sabe de qué lado jugaba el usuario, y una frase que tutea a medias se lee peor que una que no tutea nunca |
| una **forzada** no se explica | no hubo decisión; cualquier cosa que se agregue juzga algo que no se eligió |

**Y la que evita mentir:** "Genial" se dispara por dos motivos distintos
—`unicaBuena` o el cruce de banda— y **solo uno de los dos significa "no había
otra"**. La frase "Era la única" sale únicamente cuando entró por el hueco;
cuando entró por el cruce, el mérito lo cuenta el rumbo. Sin esa distinción, la
mitad de los Geniales afirmaría algo falso, y hay prueba que lo fija.

### El mate en contra y la evaluación saturada

Con mate forzado —a favor o en contra— el rumbo **se calla**. La evaluación está
topeada en 1000, así que "pasa de ganando a ganando" sería falso de puro
saturado. Es el mismo tope que ya obligó a tratar el mate aparte en la barra
(v0.62) y en la categoría (v0.53).

### Dónde va: decidido en la v0.72, y los números se fueron

El interruptor de tres posiciones vivió de la v0.64 a la v0.72 y cumplió su
función, igual que el de margen contra gris de la v0.48: estaban las tres
puestas, el usuario las miró en el celu y eligió.

**Quedó una sola forma: la explicación OCUPA EL LUGAR de la frase fija de la
categoría, pero con el aspecto que tenía cuando iba aparte** —tinta de texto
normal, renglón propio, concepto tocable—. Las dos nunca aparecen juntas: cuando
hay explicación va ella, y cuando no, la frase fija en gris. Repetirlas sería el
eco que la v0.44 le sacó a las leyendas.

**Y de la misma mirada salieron los números.** La tarjeta decía "pierde 0.00 (0
cp) · 0.0 puntos de victoria" mientras los cuadritos de abajo decían PÉRDIDA
`0.00` y CAÍDA `0 pt`: **el mismo número dos veces a un dedo de distancia**, y
uno de los dos era la única cosa de la tarjeta que no cambiaba de jugada a
jugada. Lo vio el usuario.

Con ellos se fue **el caso especial de la forzada** de la v0.54: existía para
que una jugada sin elección no mostrara números que invitaran a juzgar algo que
no se decidió, y ahora no los muestra ninguna. La regla sigue viva en
`explicarJugada`, que en una forzada devuelve vacío.

**No se perdió nada de la pérdida**: 166 cp son 1,66 peones, que es lo que el
cuadrito PÉRDIDA dice con sus dos decimales. Lo pensé al revés al escribirlo y
lo corrigió el usuario.

**Lo que sí se perdía era un decimal de la caída**, y se arregló en la v0.72.1:
el cuadrito redondeaba a entero —"21 pt"— mientras la tarjeta decía "20,9". No
es adorno: la caída es la medida en la que se apoyan el modo amigable y la
precisión, así que redondearla borra la diferencia justo en el rango donde una
imprecisión y una jugada buena más se parecen.

### Cuánto habla, y qué se hizo cuando hablaba poco (v0.67)

En la v0.64 hablaba en **5 de 36 jugadas** del arnés. El usuario lo marcó como
un problema de uso, y tenía razón: una tarjeta que casi siempre calla es una
tarjeta que no se lee. **La respuesta NO fue aflojar la regla** —seguir sin
afirmar nada que no esté medido— sino **medir más cosas de las que ya estaban
calculadas y se tiraban**. En la v0.67 habla en **34 de 36**.

Las cuatro que se agregaron, todas de datos que ya existían:

| frase | de dónde sale | por qué recién ahora |
|---|---|---|
| "se llevaba el caballo" | `hecho.captured` de chess.js | estaba en `capturaBuena` y no se devolvía; la app decía "ganaba 3 peones", que es cierto y no se entiende |
| "ganaba 4 peones en el cambio" | `gana` distinto del bruto | cuando hay recaptura, nombrar la pieza **mentiría**: cobrás la dama y entregás la torre |
| "Es una recaptura: el material ya estaba perdido" | `esRecaptura` | ya se usaba para sacarle falsos positivos a "Genial" (§8) y nunca se le había dicho al usuario |
| "El rival tiene Nc6" | `evs[i + 1].mejor` | **la mejor de la posición siguiente ya estaba evaluada** y no se emitía |

La última es la que más cambia el uso, y no cuesta una sola llamada más al
motor: es la mejor jugada de la posición que quedó, que el motor calculó igual.
Además **es la puerta a la variante**: la tarjeta te nombra la jugada que vas a
querer probar, y el tablero ya se toca.

**El orden importa y está elegido:** mérito, mecanismo, qué había, rumbo,
la alternativa, la respuesta del rival. Las dos últimas van al final porque casi
siempre existen: adelante taparían a todo lo demás. Y la alternativa **no se
dice si la frase anterior ya nombró esa jugada** — "Había mate forzado en 8, con
Rd5. La mejor era Rd5." es el mismo eco que la v0.44 le sacó a las leyendas.

**Sigue devolviendo vacío cuando no hay nada honesto que decir.** Son 2 de 36, y
son las jugadas donde la partida ya terminó.

### Mirar la posición, y no solo la fila (v0.68)

El usuario pasó cinco capturas de la revisión de chess.com. Lo que dicen ahí es
de otra clase que lo nuestro: *"Echas al alfil rival con un peón"*, *"Parece que
dejaste un peón sin defender"*, *"ganar un caballo a través de un ataque
doble"*. **No son números de la jugada: son cosas que se ven en la posición.**

`observarJugada(f)` las mira, y **NO vive en `derivarFilas`**. Esa es la decisión
de fondo y es lo que la hace posible:

> `derivarFilas` corre en el bucle que recorre un año de partidas, así que todo
> lo que se meta ahí se paga cientos de miles de veces. **La explicación se
> arma al pintar UNA tarjeta**, así que ahí se puede gastar: dar vuelta el turno
> del FEN, pedirle jugadas a chess.js quince veces, recorrer el tablero entero.
> Es la misma división que la app ya tenía —`derivarFilas` calcula lo que las
> TABLAS miden— dicha de nuevo para lo que se describe.

Lo que mira hoy:

| observación | cómo se calcula | por qué así |
|---|---|---|
| **qué ataca la jugada** | se da vuelta el turno del FEN y se le piden a chess.js las jugadas de la pieza que se movió | después de mover es el turno del rival, y las jugadas de mi pieza no se pueden pedir de otra forma |
| **qué pieza mía queda colgada, que no es la que moví** | `quedaComible` sobre cada pieza propia | es el error más común de todos, y hasta la v0.67 la app **solo miraba la pieza movida**: te podías dejar la dama en otro lado y la tarjeta hablaba del peón que empujaste |

**Dos trampas del turno dado vuelta**, las dos anotadas en el código:
- **el paso al vuelo hay que limpiarlo**, o el FEN es inválido;
- **si la jugada da jaque, chess.js ofrece capturar al rey.** Se saca de la
  lista: atacar al rey es dar jaque y eso ya lo dice el propio SAN con su "+".

**Solo cuenta atacar algo que vale MÁS que la pieza que movés.** Atacar algo que
vale igual o menos es una oferta de cambio, no una amenaza: el rival no está
obligado a nada. Es lo que hace que la frase no se dispare en cada jugada.

### No te lo explica, te lo muestra (v0.69)

Otra captura del usuario, y es la que más cambia el diseño: cuando chess.com
resalta una palabra —"indefenso"— **no te la explica, te la MUESTRA**: la
posición de la que habla queda encendida en el tablero. No es un glosario.

Así que **la explicación dejó de ser una cadena y pasó a ser una lista de
partes**, cada una con su referencia: `{ txt, sq }` para una pieza y
`{ txt, uci }` para una jugada. `explicarJugada` sigue existiendo y es el join
de las partes, así que todo lo que la probaba sigue valiendo.

**La frase entera es el botón, no una palabra suelta.** En un celular una
palabra de seis letras es un objetivo de 40 px y la frase entera es de 300. El
subrayado punteado dice "esto se toca" sin convertir el texto en un bloque de
color; el fondo ámbar aparece recién al tocarla, y es el mismo ámbar que se
enciende en el tablero.

**El ámbar es el cuarto color y no pisa a ninguno**: azul es lo que se jugó,
verde lo que decía el motor, violeta lo inventado, ámbar lo que la frase está
señalando. El resaltado de casillas va **debajo de las piezas** —es un fondo, no
una marca— o taparía justo la pieza de la que habla.

### Comparar antes contra después (v0.69)

`observarJugada` ahora recibe también la posición de ANTES, y eso es lo que
separa **"esto pasa"** de **"esto lo causó la jugada"**. Es la frase de la
captura: *"tu peón estaba defendido, pero ahora está indefenso"*. Sin la
comparación, una pieza que venía colgada de tres jugadas atrás se le echaría a
esta.

De ahí salen dos frases nuevas, y son espejo una de la otra:

| frase | cuándo |
|---|---|
| "Tu peón de e4 queda sin defender." | estaba defendido y **esta jugada** lo dejó solo |
| "Destapa tu peón de g7: queda a tiro de la dama." | no tenía defensa ni antes ni después, y la jugada le abrió una línea al rival (`destapada`, v1.0.7) |
| "Tu peón de d4 queda a tiro de un caballo." | no tenía defensa y el ataque apareció sin línea abierta, p. ej. soltando una clavada (`sinDefensaAntes`, v1.0.7) |
| "Defiende tu peón de e4, que estaba solo." | estaba colgado y la pieza movida **ahora lo cuida** (v1.0.4; antes decía "Salva") |
| "Tapa el ataque a tu peón de a4." | estaba colgado y la pieza movida **se interpuso** (v1.0.4) |
| "Salva tu peón de e4, que estaba sin defender." | estaba colgado y dejó de estarlo por otra cosa (se comió al atacante, se destapó una defensa) |
| "Saca tu peón de e4, que estaba sin defender." | estaba colgado y la jugada **lo movió**, que no es lo mismo que defenderlo |

La segunda es la que faltaba para poder decir algo de **las jugadas del rival**:
*"tu rival defendió su peón amenazado"* es media revisión de chess.com.

**Sin la posición de antes, `nuevas` y `salvadas` quedan vacías en vez de
adivinar**, y hay una prueba que lo fija.

### La línea de señales se fue (v0.73)

Era un renglón entre los cuadritos y la curva que **aparecía y desaparecía**
según la jugada, así que la curva y la lista de jugadas **saltaban unos píxeles**
al pasar de una a otra. Una pantalla que se mueve sola se lee peor que una que
dice menos. Lo marcó el usuario.

**Y no dice menos, y eso se midió antes de sacarlo**: 405 jugadas de las cuatro
partidas de prueba, con cinco juegos de evaluaciones inventadas cada una para
caer en muchas categorías; de las 29 que traían señales, **ninguna decía algo
que la tarjeta no dijera** —y la tarjeta lo dice mejor, porque nombra la pieza y
la casilla—. La prueba que lo fija corre ese mismo barrido, así que si alguna
vez una señal deja de estar cubierta, se cae ahí y no en el celu.

Lo único que la explicación no dice es la **segunda opinión a más profundidad**,
que no es una señal sino un dato del análisis. El renglón sigue existiendo solo
para eso, y como el barrido está apagado en modo simple, **en la app del usuario
no aparece nunca**: la disposición no se mueve.

### El botón dice qué hacer ahora (v0.68)

Lo primero que se ve en las capturas de chess.com no es el texto: es que **el
botón grande cambia con el veredicto**. Jugada buena, verde y dice "Siguiente";
jugada mala, rojo y dice "Reintentar".

Acá es el mismo mecanismo con los tres botones grandes —`‹`, "Probar otra",
"Siguiente ›"— y **el color no decora: dice cuál de los dos es**. Rellenos y no
solo con borde, porque en una fila de botones iguales el que importa tiene que
ganar por peso y no por matiz.

Esto es lo que la variante necesitaba: hasta la v0.67 "Probar" era un botón
chico entre las perillas, o sea una función escondida. **La jugada mala es
justo la que da ganas de probar otra cosa**, así que ahí la app la propone.

**El criterio es `CATS_PARA_REINTENTAR` y NO `esMala`**, y la diferencia importa:

- `esMala` (`perdida >= 3`) contesta *"¿esto cuenta como jugada mala en la
  estadística?"* y **mueve los números de todas las tablas**;
- `CATS_PARA_REINTENTAR` contesta *"¿le ofrezco al usuario volver a jugar esta
  posición?"*, y ahí una imprecisión también cuenta —es lo que hace chess.com—.

Tocar ese conjunto no toca ningún número: solo cuál botón es el grande.

**Y el botón NO nombra la jugada.** "En vez de Qh5+" se probó, se miró la
captura y se partía en dos renglones, saliéndose de los 48 px. Además era
redundante: el título de la tarjeta, dos dedos más abajo, ya dice "15. Qh5+ —
Error grave". El botón dice qué **hace**; qué jugada reemplaza lo dice la
pantalla.

### La tarjeta cuenta ideas: el criterio (4-dic-2026, con el profe)

Es el paso 1 de "La tarjeta cuenta ideas" (`HOJA-DE-RUTA.md`): el criterio
antes del código. Salió de un aporte del proyecto del profe (otro Claude, que
trabaja con Juan del lado de las clases): cinco tipos de explicación que le
funcionan con Juan, con casos de su partida del 3-dic (chess.com live
188656803970, blancas). Todo se verificó con chess.js y con el Stockfish de
la app (`stockfish-18-lite-single`, profundidad 20, MultiPV 4), más las
funciones de la tarjeta corridas sobre cada posición vía `pruebas/extraer.mjs`.
El script fue andamio y no se commitea. **El revisor de ajedrez no lo firmó**:
se lo lanzó con el borrador y a los 26 minutos seguía corriendo el motor;
Juan eligió cortarlo y seguir con la verificación propia. El profe revisó el
criterio, corrigió dos frases (ya están abajo) y Juan decidió lo demás.
Cada paso de código que sale de acá va con el revisor de ajedrez y
`npm run frases`, como dice la hoja.

**Lo que la tarjeta ya decía** (`partesDeLaExplicacion`, v1.29):

- La recaptura con otra pieza, sin el porqué: `tomoConOtra` da *"La captura
  iba con otra pieza: Nxh3."*.
- El ataque descubierto: `observarJugada` arma `descubierta` y la tarjeta
  dice *"Descubre el alfil de h3 sobre la dama de d7."*; también el jaque
  descubierto y, del lado malo, *"Destapa tu X: queda a tiro"*.
- La defensa desde atrás entra en la cuenta (`cambioEn` juega las capturas
  una por una, así que la pieza de atrás recaptura), pero no se nombra nunca.
- La amenaza del rival, no: lo más cerca es *"El rival tiene X."*, la mejor
  respuesta a tu jugada, sin decir qué hace. En la tarjeta de la jugada del
  rival, nada.
- La casilla que no cubre nadie, no.
- Qué logra la mejor, solo si era una captura (`queHacia`: "que se llevaba
  el caballo", "ganaba 2 peones en el cambio").

**Los casos, verificados** (y lo que se le corrigió al aporte):

- Tras 8...Nf5, `rnb1k2r/1ppq1ppp/p3p3/3pPn2/3P1P2/P1B5/1PP3PP/R2QKBNR w KQkq - 1 9`:
  con las blancas por jugar, +1,00 (Qd2; Bd3 y Qf3, 0,97). Con jugada nula
  (`conElTurnoDadoVuelta`), lo mejor de las negras es Ne3 y queda +0,32: la
  amenaza cuesta ~0,7. **No gana material**: `cambioEn` en e3 da 0 y la
  línea es Ne3 Qd3 Nxf1 Qxf1, el caballo por el alfil de f1. Ninguna pieza
  blanca cubre e3. Con Qd2, el enroque largo pasa a ser legal (probado
  después de h5, Nc6 y Qd8; no después de Ne3, que ataca d1 y pierde el
  caballo). Antes de Qd2 no lo era.
- Tras 19...Qxh3, `r1b1k2r/1pp2p2/pnn2P2/3pP1Np/1B6/PP1Q3q/2P4P/R3K2R w KQkq - 0 20`:
  Nxh3 da +4,59 y Qxh3, −0,09 (sigue Bxh3 Nxh3). Qxh3 **no deja la dama**:
  es un cambio de damas, y lo que se pierde es el alfil de h3 que no se
  recupera. Para la app no queda comible (`quedaComible` falso, `cambio`
  nulo), así que gana `tomoConOtra`.
- Tras 18...Nc6, `r1b1k2r/1ppq1p2/pnn5/3pPPNp/1B6/PP1Q3B/2P4P/R3K2R w KQkq - 2 19`:
  f6 es la segunda del motor (+4,53); la primera es e6 (+5,83). La
  descubierta de f6 la tarjeta ya la dice.
- Antes de 24.Qe7#, `r1bk3r/1ppn1p2/p4P2/3p2Np/1B4n1/PP2Q3/2P4P/2KRR3 w - - 6 24`:
  Qe7# es uno de dos mates en 1 (el otro, Nxf7#, es el primero del motor).
  Después de Qe7 cuidan e7 el peón de f6, el alfil de b4 y la torre de e1.
  **Sin el peón de f6 también es mate**, que es lo que Juan no vio. Ojo al
  medirlo: `atacantesDe` sobre el tablero de ANTES cuenta a la dama misma y
  no ve la torre de atrás; los defensores se leen en el tablero de DESPUÉS,
  y "desde atrás" es el que está en la misma línea, del otro lado de la
  casilla de donde salió la pieza.

**Las reglas de siempre siguen**: como mucho dos frases (tres con "Cuánto
habla" en larga), nada que no esté medido, una sola idea por tarjeta, y lo
que salió mal va primero. **Para que no suene a elogio**, la idea se dice
como lo que hace una pieza en una casilla, sin "buena idea" ni "fuerte": el
juicio ya lo da la categoría.

**Con más de una idea, gana la que aparece en la línea del motor**: lo que
el rival juega de verdad después, o lo que la mejor hace en la jugada
siguiente. Si aparecen las dos, la que vale más material. Se había propuesto
desempatar por lo que más se le pasa a Juan (las piezas de lejos, el caballo
que ataca dos cosas) y Juan lo rechazó: *"queda muy centrada en mí, y en mis
errores actuales. En 3 semanas capaz que ya no me pasan"*. Priorizar según
el usuario queda como idea para más adelante (Relleno).

**Cuándo se nombra una amenaza**: se mide con jugada nula (el que acaba de
mover juega otra vez) y se dice si cuesta 0,5 o más (eval antes − eval
después de la nula, el corte de siempre) y si es nueva, o sea que no estaba
antes de la jugada del rival. Nunca con jaque (la nula no es legal), nunca en
jugadas de libro, y no con solo reyes y peones, donde no poder pasar el turno
(zugzwang) cambia todo. La amenaza de mate se dice siempre. Si la amenaza no
gana material, la frase no puede sugerir que sí. Cuesta una evaluación más
del motor por jugada del rival: medirlo en el paso de código, y ver si la
nube también la guarda.

**Los tipos, en el orden en que entran:**

- **El porqué de la recaptura con otra pieza** (lo más barato, ya está casi
  todo): *"La captura iba con el caballo de g5: con la dama, el alfil de c8
  te la cambia y te quedás sin el alfil de h3."* Dice qué se pierde, no
  solo con qué se comía (corrección del profe).
- **Qué amenaza el rival.** En la tarjeta de la jugada del rival: *"Amenaza
  Ne3, que cambia el caballo por tu alfil de f1."* (el profe marcó que
  "ataca tu dama y tu alfil" suena a horquilla que gana pieza). En la tuya,
  si no la atendiste y la mejor respuesta del rival es justo esa, la frase
  que ya existe suma qué hace: *"El rival tiene Ne3, que cambia el caballo
  por tu alfil de f1."* **La casilla que nadie cubre, y por qué, solo en
  "Cuánto habla" larga**, como tercera frase: *"Nadie cubre e3: los peones de
  d2 y f2 ya avanzaron."* Juan: en la de siempre *"se me hace medio largo"*.
  El porqué del peón sale de la historia de la partida (qué jugada lo sacó
  de la casilla), no se adivina por dónde está.
- **Qué logra la mejor**, con `observarJugada` corrido sobre la mejor y solo
  hechos duros: cubre la casilla de la amenaza, deja legal un enroque, ataca
  una pieza sin defensa, descubre una línea. *"La mejor era Qd2: cubre e3 y
  deja libre el enroque largo."* (Juan: *"me parece bien"*.)
- **Las piezas que cuidan desde lejos o desde atrás**, como agregado de "La
  mejor era…" o de "Había mate en 1…", cuando la jugada cae en una casilla
  que el rival ataca: se nombran los defensores, primero los de lejos y los
  de atrás. *"Había mate en 1, con Qe7: la cubren el alfil de b4 y la torre
  de e1, desde atrás de la dama."* Solo en mate en 1; en mate en más, el
  porqué es una línea entera.
- **Por qué funciona el mate** (Juan: *"me copa"*). La regla de la v0.168
  —el mate se dice y nada más— prohíbe hablar como si la partida siguiera
  ("ataca la dama", "pasa a ganada"); explicar por qué el rey no tiene
  salida habla de la posición final y sí entra. Después de "Jaque mate.",
  una sola frase con lo que no se ve a simple vista:
  - si la pieza que da mate está pegada al rey, quién la cuida, primero los
    de lejos y los de atrás: *"El rey no puede comerse la dama: la cuidan el
    peón de f6, el alfil de b4 y la torre de e1, desde atrás."*;
  - si está lejos, qué le tapa la salida. Si son sus propias piezas, eso:
    *"Sus propios peones le tapan la salida."* (en
    `6k1/5ppp/8/8/8/8/5PPP/R2R2K1 w`, Rd8#). Si una salida la cubre una
    pieza del rival desde lejos, esa pieza (plantilla, sin posición
    verificada: *"El alfil de b2 le cubre h8."*).
    Las casillas que cubre la misma pieza que da jaque no se nombran;
  - si haría falta más de una frase, gana la pieza de lejos.
- **El ataque descubierto**: sin cambios, ya está.

**Ojo con el recorte de la v1.30** (`encajarExplicacion`, `src/motor.js`):
la explicación se recorta hasta que entre en los renglones que reserva la
tarjeta, sacando la última frase que no sea `fija`. En una mala o una
imprecisión son fijas el mecanismo y "Había…", y esas no se sacan aunque
la tarjeta crezca. De ahí salen dos cosas para cada paso de código:

- Lo que se le suma a una frase fija la alarga sin red: el porqué de la
  recaptura va dentro del mecanismo, y los defensores de "Había mate en
  1…" dentro de "Había". Esas frases tienen que entrar a 386 de ancho;
  se miden con `pruebas/largos.mjs` y, si no entran, se acortan (por
  ejemplo, nombrar solo la pieza de lejos o la de atrás).
- Lo que no es fijo se va primero cuando no entra: la amenaza en "El rival
  tiene X, que…", "La mejor era…, que…" y la segunda frase del mate. Si una
  de esas ideas tiene que quedar siempre, se decide en su paso, con el
  revisor de ajedrez, y se marca `fija`; si no, se acepta que en las
  tarjetas apretadas se calle.

**Lo que no se mide queda afuera**: "en esta estructura el plan es empujar
el peón f" es interpretación, y eso le toca al profe.

## 4sexdecies. Probar jugadas: la variante (v0.65, rehecha en la v0.66)

El "Reintentar" de chess.com, pero navegable. En la v0.65 se probaba **una**
jugada y ahí terminaba. El usuario pidió tres cosas que son la misma: encadenar,
poder jugar también las del rival, e ir y volver por lo inventado. Y dio el
criterio de fondo, que ordena todo lo de abajo: **la experiencia de uso primero**.

### Las tres reglas de fondo, que no cambiaron

**1. No toca nada guardado.** No escribe en `R.filas` ni en la caché. Cada
jugada inventada se juzga con `derivarFilas` —el mismo llamado de una jugada
suelta que ya hacía la segunda opinión del barrido— así que trae categoría,
señales y explicación **sin una línea de código paralela**: el día que cambie
cómo se juzga una jugada, cambia también acá. La variante se tira al salir.

**2. Se evalúa a `R.profBase`**, la profundidad de la partida. Números de
distinta profundidad no se comparan (§5.3).

**3. Una evaluación por jugada, no dos.** La posición de la que sale cada jugada
**ya está evaluada**: es la de arranque para la primera —que viene de la
partida— y la que dejó la anterior para el resto. Encadenar diez jugadas cuesta
diez llamadas al motor, no veinte, y eso es lo que hace que encadenar sea usable
en un celular. Ir y volver por la variante no llama al motor ni una vez.

### Dos puertas, porque son dos preguntas

| pregunta | puerta | arranca en |
|---|---|---|
| *"¿y si en vez de esto jugaba otra cosa?"* | el botón, que **nombra la jugada**: "Probar en vez de Re1" | la posición **antes** de la jugada |
| *"¿y ahora qué?"* | **tocar una pieza**, sin abrir nada | la posición **después**, o sea la del rival |

La segunda es también la que contesta "probar las del rival", que era el pedido:
en la posición de después le toca a él. Y el botón **nombra la jugada que
reemplaza** porque sin eso no se sabe desde qué posición arranca, y el tablero
saltando una jugada atrás al tocarlo se lee como un error.

### Las zonas de toque de los galones se fueron

El comentario de la v32 lo venía anunciando: *"se comen los 10 px exteriores de
las columnas a y h… si alguna vez se puede tocar una casilla, hay que
reducirlas"*. Llegó ese día y **no se redujeron: se sacaron**.

El criterio, que es del usuario y sirve para más cosas que esta: **tocar una
pieza gana sobre tocar para navegar, porque navegar tiene otros cuatro caminos
—el deslizamiento, los botones, la tira de jugadas y la curva— y el toque sobre
la pieza no tiene ninguno.**

**El dibujo del galón se queda.** Es lo que avisa que el tablero se desliza, que
es para lo que la v32 lo puso; lo que se fue es el rectángulo invisible que
recibía el toque. Sacar también el dibujo dejaría el deslizamiento sin nada que
lo anuncie, y eso es lo que la v32 ya había resuelto.

### Anterior y siguiente recorren la variante

Adentro de una variante, los botones y el deslizamiento se mueven **por la
variante**. Es la misma promesa de siempre —la posición anterior y la
siguiente— y no dos botones que significan una cosa u otra según dónde estés: lo
que cambia es qué línea se está recorriendo. De la variante se sale por el
botón, que es lo único que dice "volver".

La **tira de la variante** vive adentro de su tarjeta y lleva el símbolo y el
color de cada categoría, igual que la tira de jugadas de la partida. Envuelve en
vez de scrollear: un carrusel horizontal adentro de una tarjeta que ya vive
adentro de una página que scrollea son tres scrolls encimados.

Jugar estando parado en el medio de la variante **corta lo que venía después**,
que es lo que hace cualquier tablero: la continuación que había ya no sale de
esa posición.

### Los colores no se mezclan

**Azul es una jugada de la partida y violeta una inventada**, y nunca hay las
dos a la vez: parado en el arranque de la variante hay azul —lo que se jugó de
verdad desde ahí, que es contra lo que se compara— y no hay violeta; una jugada
adentro, al revés, porque la partida ya no pasa por esa posición.

Por el mismo motivo **la comparación contra la jugada real es solo para la
primera** de la variante: de la segunda en adelante la posición ya no es la de
la partida, así que no hay contra qué comparar.

### Lo demás

- No se puede probar mientras corre un análisis: los dos usan el mismo grupo de
  motores y `pool.asegurar` puede cambiarle el MultiPV o el Hash a motores que
  están trabajando, que es justo lo que §4.2 midió. El botón se apaga desde
  `ocupado()`.
- La coronación va a **dama** y no pregunta. Es el caso más raro de todos y
  preguntar es una pantalla entera; si alguna vez hace falta subascender, se
  agrega ahí.
- Salir de la jugada por cualquiera de los caminos de la partida —la tira, la
  curva— cierra la variante, y eso vive en `irA` porque ahí pasan todos.

### Dos cosas que se decidieron mirándolas (v0.71)

- **El borde de la tarjeta se queda con el color de la categoría.** Se dibujaron
  las dos —esa y el violeta siempre— y el usuario eligió la primera. El violeta
  queda solo para el estado en que todavía no hay categoría, o sea mientras el
  motor piensa. Que el borde y la flecha del tablero dejen de hacer juego es el
  precio, y se aceptó: la categoría dice más.
- **La tira de la variante no tiene eslabón para la posición de arranque.** Lo
  tuvo, decía "◂ desde acá", y lo sacó el usuario: para volver al arranque ya
  están el botón `‹` y el deslizamiento, así que era un tercer camino para lo
  mismo ocupando el lugar más visible de la tira. Parado en el arranque no hay
  ningún eslabón marcado, y eso se lee solo.

### Una tarjeta y no dos, y el dial de las cuatro formas (v0.76)

Reportado por el usuario mirando el celu: **con una prueba abierta había dos
tarjetas apiladas** —la punteada de la prueba arriba y la de la jugada real
abajo— y pidió que la punteada **reemplace** a la real en vez de sumarse.

Eso está hecho y no es un dial: con una prueba abierta la tarjeta real se
esconde. **Cuesta poco y por eso se pudo hacer entero**: la comparación contra
lo que se jugó de verdad ya viaja en la punteada —`pierde 0.00 · en la partida
exd4 pierde 1.66`— y de la segunda jugada de la variante en adelante no hay
contra qué comparar, así que ahí la tarjeta real no estaba diciendo nada.

**Lo que no se pudo decidir mirando capturas es dónde van las jugadas
probadas.** Hoy son una tira que envuelve en dos renglones adentro de la
tarjeta. Se dibujaron cuatro formas a 412 × 760 y el usuario no eligió: *"no me
decido, y creo que esta va a ser mejor probando la app"*. Así que van las
cuatro, en un dial, y se decide usando la app — la regla de §10, la misma que
resolvió margen contra gris en la v0.48 con un interruptor que duró dos
versiones.

**Lo que ocupa cada cosa, medido con el arnés** sobre una pantalla de 760: la
tarjeta real son **92 px** y la tira de jugadas probadas otros **58**.

| forma del dial | la real | las probadas | recupera |
|---|---|---|---|
| **Prueba: sin la lista** *(por defecto)* | se esconde | no se ven | 150 px |
| **Prueba: la lista adentro** | se esconde | adentro de la tarjeta | 92 px |
| **Prueba: la lista abajo** | se esconde | en la tira, en violeta | 150 px |
| **Prueba: las dos tarjetas** | se queda | en la tira, en violeta | 58 px |

Son **dos ejes** —¿reemplaza o conviven? y ¿dónde van las probadas?— y de ahí
salen las cuatro. El por defecto es "sin la lista", que es la más limpia.

**La forma "abajo" mueve una decisión ya tomada, y por eso es la que hay que
mirar con más cuidado.** Este mismo documento dice que la tira de la variante
vive adentro de su tarjeta "y no al lado de la otra": esa forma la pone
justamente ahí. La tira **corta la partida en el punto donde se abrió la
prueba** y sigue con lo inventado, en violeta —el color que ya significa
"inventada" en la flecha del tablero—, con un corte punteado igual al borde de
su tarjeta. Lo jugado de verdad queda a la izquierda del corte y se llega
scrolleando, igual que a todo el resto de la tira.

Dos cosas que hubo que resolver ahí, y las dos por el mismo motivo —**no puede
haber dos "estás acá" en el mismo renglón**—:
- adentro de la variante **ninguna jugada de la partida queda marcada**: la
  elegida es una inventada. Parado en el arranque, al revés: no hay ninguna
  inventada marcada y la elegida vuelve a ser la de la partida.
- **el cierre de la tira no va mientras se prueba.** Dice cómo terminó la
  partida, y la partida inventada no termina así.

El centrado automático sale gratis: `centrarTira` centra la elegida, sea de la
partida o inventada.

**El dial se va cuando el usuario elija.** Con él se van las otras tres formas,
las dos pruebas que lo fijan y el bucle de capturas del arnés. Queda anotado
acá para que el que lo saque sepa qué sacar.

### Lo que quedó abierto

- **Dónde van las jugadas probadas.** Es lo que el dial de la v0.76 está
  preguntando: adentro de la tarjeta, abajo en la tira, o no mostrarlas. Se
  decide usando la app en el celular.
- **La variante no se guarda.** Al salir se tira. Guardarla —para volver a una
  línea que encontraste— es otra tanda y toca la caché.

## 4septdecies. La vista Partida, rehecha (v0.74)

Se dibujaron **seis distribuciones completas** a 412 × 760 antes de tocar una
línea de `index.html`, moviendo el DOM de la página abierta desde el arnés. El
usuario las miró en el celular y eligió. Es la misma regla de §10 que ya había
ganado dos veces, aplicada esta vez a la pantalla entera.

### El orden, y por qué

```
cabecera · barra · TARJETA · tablero · tira · curva · cuadritos · controles
```

**La tarjeta va ARRIBA del tablero**, y es lo que ninguna de las otras cinco
distribuciones probaba. Se lee primero: bajás la vista, encontrás el veredicto y
recién entonces mirás la posición, que es el orden en el que uno mira —"¿qué
pasó?" y después "a ver…"—. Con la tarjeta abajo llegás a ella después de haber
mirado el tablero sin saber qué buscar.

Y entra todo en una pantalla, sin scrollear.

### La lista vertical volvió a ser una tira horizontal

De la v28 a la v0.73 fue una lista vertical en pares. La tira horizontal que
había ANTES de la v28 se había ido por un motivo anotado: *"mostraba tres
jugadas por vez y obligaba a scrollear a ciegas"*. Esta no es aquella, y la
diferencia está en dos cosas que aquella no tenía:

1. **lleva la partida entera y se centra sola en la jugada actual**, así que
   nunca hay que buscar dónde estás;
2. **los galones dan el paso fino sin arrastrar**, y el dedo el paso grueso.

De la primera sale, sin ninguna regla extra, lo que pidió el usuario: **siempre
se ve que hay más para los dos lados cuando lo hay**, y en el arranque y el
final no se ve, que es la información correcta.

**El panorama de la partida pasa a ser la curva.** En la tira entran cuatro
jugadas, así que no puede ser el lugar donde se busca dónde se rompió la
partida; la curva lo hace mejor porque es un dibujo. Cada una hace lo que sabe:
la curva es para mirar, la tira para moverse.

### El desvanecido de las puntas

Sin recuadro alrededor de cada jugada, las de las puntas se cortaban en seco.
Una **máscara de degradado** de 24 px las disuelve contra el papel al acercarse
al galón, y eso dice "hay más para allá" sin dibujar nada. Es una máscara y no
opacidad sobre el elemento: no depende del color de fondo y anda igual con
cualquier tema de tablero.

### La tipografía se MIDE, no se estima

Tres veces seguidas la tira se vio corrida mientras las cuentas decían que
estaba centrada, y las tres el problema fue **el mismo**: se estaba midiendo la
caja del renglón, que incluye el espacio de las colas y las tildes, cuando lo
que el ojo alinea es **la mayúscula**.

Lo que quedó, en `medirTira()`:

- **el chevron se DIBUJA, no se escribe.** `‹` y `›` son comillas angulares: en
  casi toda tipografía se apoyan a la altura de la minúscula, así que la caja
  mide centrada y el dibujo se ve arriba. Dibujado es además la misma forma que
  los galones del tablero, que son el mismo gesto.
- **el vértice del chevron va al centro de la mayúscula**, y la altura de la
  mayúscula sale de `actualBoundingBoxAscent` de canvas.
- **la base del renglón se mide con una sonda** —un `inline-block` de alto cero
  apoya su borde inferior exactamente en la base— y no se calcula: calcularla
  obliga a suponer cómo reparte el interlineado el navegador.
- **el relleno del recuadro de la jugada actual se reparte** para que no
  sobresalga por abajo, que es lo que pasa al alinear por la base.

**No hay números fijos y no puede haberlos**: `system-ui` es Roboto en Android y
otra cosa en cada aparato, así que un número escrito a mano alinearía bien en
uno y mal en el resto.

**Y el orden importa**: primero el recuadro, después el galón. Repartir el
relleno **corre la base de todo el renglón** —con la alineación por base, la fija
el elemento que más sube por encima de ella—, así que el galón hay que
calcularlo contra la base nueva. Se ve en la medición: la corrección del
recuadro baja el renglón 0.8 px, y el usuario lo notó en una captura.

**Sin layout no hay medición.** La primera pintada pasa con `zonaRevision`
todavía oculta y todos los rectángulos dan cero: ahí se sale **sin** marcar la
medición como hecha, para que la próxima —ya visible— la haga de verdad. Sin esa
guarda la corrección quedaba congelada en un disparate.

### Lo que se fue, y lo que eso se llevó puesto

**La fila de botones grandes.** Vivía abajo de todo, o sea donde no se ve el
tablero, y el usuario lo resumió así: *"cualquier navegación que se haga sin ver
lo que se navega no sirve de nada"*. Con ella se fueron:

- el botón que **abría una variante "en vez de esta jugada"**. Ahora la única
  puerta es **tocar una pieza**, que arranca de la posición de después; para
  reemplazar una jugada propia se vuelve una con el galón y se toca ahí, que es
  lo mismo que hace el "Reintentar" de chess.com;
- el botón que **cambiaba de color según el veredicto** (v0.68) y con él
  `CATS_PARA_REINTENTAR`, que no usaba nadie más;
- el `disabled` que impedía probar durante un análisis: ahora es una bandera,
  `TRABAJANDO`, que mira el tablero. Lo que se apaga es el toque, no un botón.

**La salida de la variante vive en la tarjeta de la variante**, que es la única
pantalla que la necesita.

### El error que la regla de §10 agarró en el acto

Al reordenar, la barra de evaluación y la tarjeta quedaron **pegadas**: la barra
no tenía margen abajo y la tarjeta no tenía margen arriba, y hasta la v0.73 no
hacía falta porque entre las dos estaba el tablero. Es exactamente lo que dice
la regla: **mover un elemento le cambia los márgenes a sus DOS vecinos**.

## 4octodecies. Tres conceptos de ajedrez en la explicación (v0.75)

La v0.64 dejó la explicación hablando de **material y amenazas**: qué se comía,
qué quedaba colgado, qué se salvaba. Todo eso sale de contar piezas. Lo que
faltaba era lo que se ve **en la posición** y no en el conteo, y de la lluvia de
ideas del usuario salieron tres que se pueden **medir**:

- **la clavada** — `estaClavada(fen, sq, rey)`;
- **el peón pasado** — `esPasado(tablero, sq, color)`;
- **la columna abierta** — `columnaAbierta(tablero, sq)`.

Los tres viven en `observarJugada`, o sea **a la hora de pintar la tarjeta y no
en `derivarFilas`**. Es la misma división de la v0.64 y es lo que permite que
sean caros: el barrido de un año no los paga, y una partida vieja de la caché
estrena el texto sin migrar nada.

### Cómo se contesta cada uno

**La clavada se contesta sacando la pieza del tablero.** Si al sacarla el rey
queda en jaque, estaba tapando: eso es la clavada absoluta, y no hay que
enumerar líneas ni direcciones. El detalle que hace falta es que después de
sacarla hay que **poner el turno del color de la pieza** —`in_check()` mira al
que juega— y **borrar el al paso**, que con el tablero cambiado deja el FEN
inválido. Es la misma trampa del FEN dado vuelta de la v0.64, anotada de nuevo
acá porque volvió a aparecer.

Cargar un FEN por casilla es caro, así que antes va un **filtro geométrico**:
solo puede estar clavada una pieza que comparta fila, columna o diagonal con su
rey. De quince piezas quedan tres o cuatro.

**El peón pasado** mira su columna y las dos de al lado, **solo hacia adelante**.
Un peón rival que quedó atrás no lo frena, y hay una prueba para eso.

**La columna abierta no tiene peones de nadie.** Con un peón del rival está
*semiabierta*, que es otra cosa; decirle abierta sería afirmar algo que no es, o
sea §5 regla 1. Y la toman **la torre y la dama**: un caballo en una columna sin
peones no significa nada.

### Los tres se comparan contra ANTES

Igual que las colgadas de la v0.64: **lo que ya estaba no lo causó esta jugada**.
Si el caballo ya estaba clavado, la jugada no clavó nada; si el peón ya era
pasado antes de avanzar, tampoco. Sin esa comparación la tarjeta le atribuye a
la jugada la posición entera, que es la forma más fácil de mentir sin decir
ninguna falsedad.

### Un solo renglón para los tres, y por qué

En la tarjeta entran **como mucho dos frases**. Si cada concepto tuviera su
lugar en el orden, entre los tres taparían al mecanismo y a la alternativa, que
son las que dicen qué pasó y qué había que jugar. Así que hay **una sola ranura
`posicional`**, con un `if/else` que elige, y esa ranura entra al orden después
del ataque y antes del rumbo.

El orden adentro de la ranura es **cuánto cambia la partida**: la clavada obliga
al rival ya mismo, el peón pasado decide finales, la columna abierta es una
mejora.

### Lo que se dejó afuera a propósito

De la lluvia de ideas quedaron **sin hacer** —no descartados—: pieza atrapada,
jaque descubierto, ataque a la descubierta, columna semiabierta, peón pasado del
rival, la pareja de alfiles y el rey sin enrocar. **Pieza atrapada es la que más
dice y la que más fácil se equivoca** —hay que probar que todas las casillas de
escape están atacadas, y una casilla defendida no es lo mismo que una atacada—,
así que va aparte y con su medición.

Y quedaron **rechazados por no medibles**, que es distinto: "debilita el
enroque", "gana espacio", "iniciativa", "controlás el centro", "mejorás la peor
pieza". Suenan a libro y no hay número atrás; §5 regla 1 los deja afuera.

### La lluvia de la v0.77: qué entró, qué no, y por qué

Se hizo una lluvia de frases nuevas y el usuario las marcó una por una. Esto es
el resultado, y vale sobre todo por lo que dice que **NO** hay que volver a
proponer.

**Entran, y ninguna necesita datos nuevos:**

| frase | con qué se contesta |
|---|---|
| salir del libro | `aperturas.json`, que ya viaja en la fila |
| se corona | el SAN trae `=Q` |
| enrocaste | el SAN trae `O-O` |
| peón aislado | ningún peón mío en las columnas de al lado |
| peones doblados | dos míos en la misma columna |
| pieza atrapada | `quedaComible` en cada casilla adonde puede ir |
| jaque descubierto y ataque a la descubierta | la línea que abrió la casilla que dejé |
| la mejor era X **y qué hacía** | `mejor`, que ya está evaluada |

**Entran con condición**, y la condición es la parte importante:

- **"El rival acababa de errar"** solo si además dice **cómo se cobraba**. Decir
  que erró y no decir con qué no le sirve a nadie.
- **"Casi no había opción"** solo si las pocas jugadas legales eran **parecidas
  entre sí**. Y ahí hay un techo real: con MultiPV 2 el motor devuelve la mejor
  y la segunda, así que se puede afirmar que **las dos mejores** estaban
  parejas, nunca que "las tres eran lo mismo".

**Quedan para mirar, sin decidir:** caballo plantado (*outpost*), torre en la
séptima, se van las damas, torres conectadas, al rival le quedan pocas legales
(el aviso de ahogado), y los cuatro de la tanda corta —columna semiabierta, peón
pasado del rival, la pareja de alfiles, pierde el enroque—.

**No entran, y esto es lo que no hay que volver a proponer:**

- **"El rey rival se quedó en el centro."** Descartada por el usuario: *"suena
  raro"*. Es medible —perdió los dos enroques y sigue en la columna e— así que
  no se cayó por §5 regla 1 sino por cómo se lee.
- **Cuánto tardaste en jugarla.** El dato está (`seg`, desde la v0.43) y la
  frase salía sola, pero **no va a la tarjeta**: es del usuario la decisión, y
  lo que pidió en su lugar es **ver el reloj en el tablero**, que está anotado
  entre los pendientes de interfaz (§8).
- **Una palabra sola es muy seca.** Vale para toda frase de una palabra:
  "Coronás." tiene que decir algo más. Es criterio de redacción, no de medición.
  La forma elegida es `Coronás: el peón vuelve como dama.` — dice el mecanismo,
  que es lo que se puede aprender de una tarjeta.

### La jerga, que apareció explicando un concepto y quedó pendiente

Explicándole al usuario qué era "torre en la séptima" salió, de paso, **"los
chanchos en la séptima"** —las dos torres ahí—, y le gustó cómo suena: *"me gusta
la jerga. Quizás podamos apuntar nuestras frases a ese lado"*.

**Queda como pendiente y NO se rehace lo escrito.** Es su condición, y es la
correcta: las frases de la v0.64 a la v0.77 se redactaron y se miraron una por
una, así que reescribirlas todas para cambiarles el tono es una tanda propia y
con su propia mirada en el celu, no un arreglo al pasar.

Cuando se haga, la pregunta que hay que contestar primero es **hasta dónde**: la
jerga nombra conceptos que el jugador después reconoce en otros lados ("los
chanchos", "la clavada", "peón pasado"), y eso enseña; pero un texto que se
pasa de coloquial deja de poder decir un número. Es la misma tensión que §5
regla 1 resuelve para los datos, ahora sobre el tono.

## 4novodecies. Catorce conceptos más, y el dial de cuánto habla (v0.77)

La v0.75 dejó tres conceptos entrando por **una sola ranura**. La lluvia sumó
catorce más, y con eso la pregunta dejó de ser cuáles se pueden medir y pasó a
ser **cuáles caben**.

### Los catorce, y con qué se contesta cada uno

Ninguno necesita un dato nuevo ni una llamada más al motor: todos son barrer el
tablero o leer el SAN y el FEN, y viven en `observarJugada`, o sea a la hora de
pintar la tarjeta.

| frase | cómo se contesta |
|---|---|
| `Acá se terminó la teoría.` | la fila anterior es "Libro" y esta no |
| `Coronás: el peón vuelve como dama.` | el SAN trae `=` |
| `Enrocás y el rey se pone a salvo.` | el SAN trae `O-O` |
| `Pierde el enroque corto.` | el campo 3 del FEN, contra el de antes |
| `El peón de d4 queda aislado.` | ningún peón propio en las columnas de al lado |
| `Te quedan peones doblados en la c.` | dos propios en la columna adonde fue |
| `El caballo de d5 se planta: ningún peón lo puede echar.` | ningún peón rival puede llegar a atacarla |
| `La torre entra en la séptima.` | la fila de destino: 7 en blancas, 2 en negras |
| `Se van las damas del tablero.` | había damas antes y ya no |
| `Las torres quedan conectadas.` | se ven, sin nada en el medio |
| `Toma la columna semiabierta d.` | sin peones míos, con peones del rival |
| `Queda un peón pasado en contra en b5.` | `esPasado` mirando los del rival |
| `Te quedás con la pareja de alfiles.` | dos míos y el rival ya sin los dos; no si uno de mis alfiles se pierde en la jugada siguiente (`seLaLlevan`, v1.0.6) |
| `Al rival le quedan 2 jugadas: ojo con el ahogado.` | jugadas legales del rival, sin jaque |

Tres decisiones adentro de esa tabla, que no son obvias:

- **`esAislado` mira las columnas ENTERAS y `esPasado` solo hacia adelante**, y
  es a propósito: un peón propio que quedó atrás igual puede venir a defender,
  pero un peón rival que ya te pasó no vuelve a frenarte.
- **El puesto avanzado pide estar del medio para adelante** —fila 5 o más en
  blancas—. Un caballo inechable en la propia fila 2 no es un puesto avanzado,
  es un caballo en su casa.
- **El aviso de ahogado solo sale si el que movió VA GANANDO.** Ahogar es un
  accidente del que gana; al que pierde, el ahogado lo salva, y avisarle sería
  avisarle de algo bueno.

### Los dos pesos, y la prueba que los destapó

El usuario los pidió: los conceptos que se agregaban "con un valor menor a la
hora de decidir cuál entra". Quedó así: **fuertes** —clava, peón pasado, corona,
aislado, doblados— y **menores**, que son los otros nueve.

**Y el peso no es solo entre ellos: es en todo el orden de la tarjeta.** Puestos
arriba, los menores ganaban lugares que no les tocaban, y eso lo agarró una
prueba que ya existía: `Pierde el enroque corto.` le tapó a `había Bxd7, que
ganaba 9 peones`. O sea que un concepto menor estaba tapando **una oportunidad
perdida**, que es de lo más caro que la tarjeta tiene para decir. Los menores
entran ahora **después de la alternativa**, y hay una prueba que lo fija.

### El dial: corta, media y larga

| posición | qué cambia |
|---|---|
| **corta** | una ranura: la posición y "cómo llegaste" compiten por el mismo lugar. Dos frases |
| **media** *(por defecto)* | dos ranuras, una para cada familia. Dos frases |
| **larga** | igual que media, y entra una tercera frase |

"Cómo llegaste" es la otra familia: no habla de la posición sino de cómo se
llegó a jugar eso. Hoy tiene **un solo miembro** —salir del libro— y en la v0.78
suma "el rival acababa de errar".

**Medido con el arnés sobre la partida de prueba entera (36 jugadas):**

| | jugadas que hablan | frases | la más larga |
|---|---|---|---|
| corta | 34 | 64 | 82 caracteres |
| media | 34 | 64 | 82 |
| larga | 34 | 80 | 119 |

**Corta y media dan IDÉNTICO, y el motivo importa:** la familia "cómo llegaste"
tiene hoy una sola frase y esa frase dispara **una vez por partida**. Así que
hasta la v0.78 el dial es en los hechos de dos posiciones, no de tres. Está
anotado para que nadie mida esto de nuevo esperando otra cosa.

### Lo que quedó afuera a propósito

- **"Acá se terminó la teoría" no nombra la apertura.** El nombre está —el libro
  trae 3810— pero viene con el código ECO y en inglés (`B01 Scandinavian
  Defense`), y la cabecera ya lo muestra. Meterlo en la frase la alarga y mezcla
  idiomas para repetir algo que está dos renglones más arriba.
- **La séptima no dice "los chanchos"** cuando están las dos torres. Es una
  línea, y no se hizo porque el tono es una tanda propia (la jerga, en
  §4octodecies).
- **Los doblados que le quedan AL RIVAL** no se dicen, solo los propios.

## 4vicies. Los cinco caros, y la tarjeta que salió más barata (v0.78)

Las cinco que faltaban de lo acordado con el usuario. Las tres primeras miran
la posición y cargan FENs; las dos últimas usan datos que ya viajaban en la fila.

### Atrapar una pieza

`estaAtrapada(fen, sq)` pide **las dos cosas**: que la pieza esté comible donde
está, y que **no tenga ninguna casilla adonde ir** donde deje de estarlo. Eso es
exactamente lo que dice la frase —"no tiene salida"— y ni una palabra más: no
promete que no haya otra forma de salvarla (defenderla, tapar, contraatacar).

Quién contesta si una casilla es segura es `quedaComible`, y es el que sabe la
distinción que el traspaso venía avisando: **una casilla defendida no es lo
mismo que una casilla atacada**.

**Y una pieza CLAVADA no está atrapada, está clavada.** Esto se vio en la
pantalla, no en una prueba: la jugada 10 de la partida de prueba decía "Atrapa
el caballo de e4" cuando lo que pasaba era que estaba clavado contra su rey. Una
clavada **no tiene salidas legales**, así que cumplía la definición por el
motivo equivocado, y encima ya hay una frase que lo dice mejor. Se descarta con
`estaClavada` —no con la lista `clavadas`, que solo trae las nuevas: una pieza
clavada desde hace tres jugadas sigue sin estar atrapada—.

### Las dos descubiertas, y por qué hizo falta geometría propia

**chess.js no puede contestar si una pieza ataca al rey**: `moves()` nunca
genera la captura del rey, que es justo el caso que hace falta para saber si el
jaque lo da la pieza que se movió o una que estaba tapada detrás. Y el truco de
`estaClavada` —sacar la pieza del tablero y ver si queda jaque— **acá no sirve**:
sacarla también podría abrir la línea de otra pieza mía, y eso daría un
descubierto que no existe.

Por eso `ataca(tablero, desde, hasta)`, que es geometría pura y camina la línea
mirando bloqueos. Con eso:

- **jaque descubierto** = hay jaque y `ataca(donde, reyRival)` es falso;
- **ataque a la descubierta** = una pieza mía que antes no atacaba y ahora sí,
  **con la casilla que se dejó justo en el medio** de esa línea (`enElMedio`).
  Sin la condición del medio, cualquier ataque nuevo se llamaría descubierta.
  Y solo cuenta contra algo que vale más, que es el mismo criterio de las
  amenazadas: atacar algo que vale igual o menos es una oferta de cambio.

### El error del rival, y la condición del usuario

`El rival acababa de errar: Bb5 lo cobraba.` La condición la puso él y es la que
hace la frase: **solo si dice cómo se cobraba**. Cuando la jugada que se hizo ya
era la mejor no hay nada que ofrecer y la frase cambia a `El rival erró y lo
cobraste.`

**Solo se dice en las jugadas del usuario.** La frase habla del "rival" del que
movió: mirando una jugada del rival, el que erró antes es el usuario, y "el
rival acababa de errar" diría exactamente lo contrario de lo que pasó. Con el
lado desconocido —un PGN pegado— tampoco se dice.

Y **la imprecisión no cuenta como error**: "el rival acababa de errar" por una
imprecisión de 0,3 es prometer más de lo que pasó. Solo error, error grave y
omisión.

### Qué hacía la mejor

`La mejor era Bb5, que se llevaba un caballo.` El dato ya viajaba: `f.cap` lo
llena `capturaBuena`, que trae la pieza que se comía **y** la ganancia neta, ya
restada la recaptura. Por eso son dos frases y no una: *"se llevaba el caballo"*
cuando nadie recapturaba y *"ganaba 2 peones en el cambio"* cuando sí. Si la
mejor no era una captura buena no se agrega nada: no hay dato que decir.

**Y no se repite con el error del rival**: si la llegada ya nombró la mejor,
decir después "La mejor era Bb5" es el eco que la v0.44 le sacó a las leyendas.

### La tarjeta salió MÁS BARATA que antes, y ese es el número que importa

Sumar tres conceptos que cargan FENs debería haberla encarecido. Midiendo, lo
caro no era ninguno de ellos: era `colgadasDe`, que llama a `quedaComible` por
**cada pieza del color** y se llamaba dos veces por tarjeta.

**Una pieza que no ataca nadie no puede ser comible**, y eso se contesta con
geometría (`atacadaPor`) antes de cargar un solo FEN. Medido sobre la partida de
prueba entera, con el mismo arnés:

| | por tarjeta | la peor |
|---|---|---|
| v0.77, en vivo | 52,8 ms | 95 ms |
| v0.78, con los tres conceptos nuevos | **21,6 ms** | **51 ms** |

**2,4 veces más rápida**, con más para decir. El filtro no cambia ni un
resultado y eso se verificó, no se supuso: `colgadasDe` de las dos versiones
sobre las cuatro partidas de prueba, **170 llamadas comparadas, 0 distintas**.

Por qué el filtro no se puede comer un caso: toda captura que chess.js genera
—incluida la de peón que corona— cumple `ataca`. Al revés sí sobra alguna (la
captura al paso apunta a otra casilla), y sobrar no importa, porque lo que pasa
el filtro lo decide igual `quedaComible`. Hay una prueba con la captura que
corona, que es la que menos se parece a las otras.

## 4unvicies. La prueba no espera al motor (v0.79)

Pedido del usuario, y son dos cosas que resultaron ser la misma: *"que la
evaluación cargue de fondo, así no demora el dibujo en el tablero, y además, si
quiere probar varias seguidas, puede hacerlo"*.

Antes, tocar el tablero para probar una jugada hacía esto: se pintaba
"Probando Xx" en la tarjeta y ahí se esperaba al motor. El **tablero no se
movía** —la jugada todavía no estaba en la línea, así que `posicionVista`
seguía devolviendo la posición anterior— y cualquier toque nuevo **volvía sin
hacer nada**, porque `tocarCasilla` cortaba con la variante pensando.

### El estado pasó a vivir en cada jugada

Era de la variante entera —`estado: "pensando" | "eligiendo" | "error"`— y ahora
es de cada jugada de la línea: **tiene fila** (veredicto), **tiene error**, o
está pensando. Ese cambio es el que deja encadenar: con la lista de estados
separada, una jugada puede estar lista mientras la siguiente todavía piensa.

`probarJugada` ya no espera nada: mete la jugada en la línea sin veredicto,
pinta —y ahí el tablero ya muestra la jugada— y encola. **No es `async`, y hay
una prueba que verifica que no tenga un solo `await`**: es lo único que
garantiza que el dibujo no dependa del motor.

### La cola: de a una y en orden

De a una porque **el grupo de motores es uno solo** y `pool.asegurar` le puede
cambiar el MultiPV o el Hash a un motor que está trabajando, que es justo lo que
§4.2 midió. Y en orden porque **la jugada k se juzga con la evaluación de la
k-1**: eso es lo que mantiene la regla 3 de §4sexdecies —una evaluación por
jugada, no dos— encadenando diez.

Si una jugada falla, las que venían atrás no se pueden juzgar: se les pone el
error en vez de dejarlas pensando para siempre.

**Lo que vuelve tarde se descarta por IDENTIDAD, no por el largo.** Antes
alcanzaba con comparar `p.linea.length !== k`, porque solo podía haber una
jugada en el aire. Encadenando, el largo cambia todo el tiempo sin que la jugada
que volvió deje de ser la misma, así que ahora se compara el objeto:
`p.linea[k] !== e`. Es lo que hace que cortar la línea —jugar parado en el
medio— descarte sola la evaluación que ya no sirve.

### Cómo se ve una jugada sin veredicto

En las dos tiras —la de la tarjeta y la de abajo— la jugada **se dibuja igual**,
en gris y con `…` en lugar del símbolo de la categoría. Se ve lo que jugaste
mientras el motor piensa, que es lo que hace usable encadenar.

### Medido contra la versión en vivo

El arnés hace lo mismo en las dos: juega una prueba, mira la pantalla sin
esperar, y encadena otra encima.

| | v0.78 | v0.79 |
|---|---|---|
| la casilla de origen quedó vacía al toque (o sea, **el tablero ya movió**) | no | **sí** |
| eslabones en la línea después de encadenar dos | 6 (ninguna entró) | **8** |
| jugadas dibujadas sin veredicto todavía | 0 | **2** |

**El arnés necesitó un motor falso que TARDE.** Contesta en el mismo tick, así
que sin demora todo parece instantáneo y no se puede mirar lo único que esta
versión cambia. Ahora demora 400 ms (`MOTOR_LENTO`) **solo en las posiciones que
no están en su tabla**, que son exactamente las jugadas inventadas: el análisis
de la partida no paga nada.

**Dos trampas que costaron una medición cada una**, anotadas para no repetirlas:

- **Mirar la casilla de DESTINO no sirve**: si la jugada es una captura, ahí hay
  una pieza en las dos versiones —la que se come— y el número da "sí" aunque el
  tablero no se haya movido. Se mira el **origen**, que o quedó vacío o no.
- **La tarjeta no es testigo del tablero.** La versión vieja también decía
  "Probando Xx" enseguida; lo que no hacía era mover el tablero. Medir la
  tarjeta habría dado "arreglado" sin arreglar nada.

## 4duovicies. La app en una compu (v0.80)

Hasta acá **el archivo entero tenía UNA media query y era la de claro contra
oscuro**. La app era la misma columna de 700 px en un celular y en un monitor de
27 pulgadas. Nadie la había mirado nunca en una compu, y eso no se notaba porque
el usuario usa el celular: las tres fallas de esta versión las reportó un amigo
suyo que la usa en PC, una de ellas con captura.

Las tres salen de lo mismo, y por eso van juntas.

**1. Los combos salían blancos sobre blanco.** Chrome en Windows dibuja el menú
desplegable de un `<select>` con el **fondo del propio select**, y el nuestro es
`background: transparent`. El menú salía blanco, y el texto de las opciones
—que hereda el color del papel oscuro— también. Se leía **una sola opción**: la
resaltada, que el sistema fuerza a contraste. En el celular nunca se vio porque
ahí el menú lo dibuja Android con sus propios colores.

El arreglo es un renglón, `option { background-color: Canvas; color: CanvasText; }`,
y los colores tienen que ser **de sistema y no fijos**: así siguen solos el
esquema claro/oscuro, que es lo que hace el resto de la pantalla. Poner un gris
a mano habría arreglado el esquema que se probó y roto el otro.

**Esto no se puede verificar con el arnés**, y conviene saberlo antes de
intentarlo: los desplegables nativos los dibuja el sistema operativo y **no
salen en las capturas de Chromium headless**. Lo que el arnés sí prueba es que
el combo cerrado no cambió. Que el menú abierto se arregló lo confirma quien lo
reportó.

**2. La tira no se podía arrastrar con el mouse.** Con el dedo se scrollea sola;
con mouse, arrastrar un `overflow-x` no la mueve, **selecciona el texto**. Y la
rueda vertical tampoco: sobre un contenedor horizontal el navegador no hace
nada y se va la página para abajo. Se agregaron las dos cosas, y ninguna toca lo
que pasa con el dedo —`pointerType` filtra el mouse—.

Dos detalles que no son opcionales:

- **Umbral de 4 px antes de contar como arrastre.** Sin eso el temblor de la
  mano al apretar contaba como arrastre, y tocar una jugada dejaba de llevarte a
  esa jugada. El clic se cancela en captura y **solo si hubo arrastre**.
- **La rueda solo se roba el gesto cuando hay para dónde ir.** En una partida de
  seis jugadas la tira entra entera, y ahí la rueda tiene que seguir scrolleando
  la página, que es lo que se espera de una rueda.

**3. La lista de jugadas vuelve, en una segunda columna.** Es la lista vertical
que vivió de la v28 a la v0.73 —y que ya era una planilla: `nº | blancas |
negras`—, traída de vuelta **solo donde el ancho sobra**. Lo que la v0.74
decidió sigue en pie: en el celular, la tira y nada más.

El corte va en **1050 px**, y es una suma y no un número redondo:

| | px |
|---|---|
| columna principal | 700 |
| separación | 22 |
| lista | 300 |
| márgenes del papel | 28 |
| **total** | **1050** |

**Estuvo en 1000 y estaba mal.** Se vio midiendo: ahí los tres no entraban, así
que la columna principal se achicaba a **650** y el tablero con ella. Los 700 no
se tocan —es la medida en la que están hechas todas las decisiones de la vista—
así que el corte tiene que ser el ancho donde las dos columnas entran **enteras**.
Los 300 de la lista son lo que necesita un `Qxg5+` para no cortarse.

El dial nuevo tiene dos formas y el apagado, y **la diferencia no es cosmética**:

- **planilla**: `nº | blancas | negras`, la de la v0.73 tal cual. Densa, la
  partida entera de un vistazo.
- **una por renglón**: gasta el doble de alto y a cambio entra **cuánto perdió
  cada jugada**, que en la planilla no cabe porque las dos columnas ya están
  ocupadas por los dos colores.
- **sin la lista**: una sola columna, como en el celular.

Va con las dos puestas por la misma razón que el margen contra gris de la v0.48:
son dos densidades y cuál sirve se sabe usándolas. **El dial se va cuando el
usuario elija.**

**Tres trampas de esta tanda**, anotadas porque las tres se rompieron al
escribirlas y ninguna la habrían agarrado las pruebas de unidad:

- **La regla base va ANTES de la media query.** `.lateral { display: none }`
  puesta *después* le gana al `display: block` de adentro —misma especificidad,
  gana la última— y la lista no se ve nunca. Lo agarró la medición, no la vista:
  la columna existía con ancho 0. Hay una prueba que fija el orden.
- **Devolverle el `display` a lo que se escondió.** Adentro de la media query
  estaba el `position: sticky` de la lateral pero no su `display`, y sin eso la
  regla base la seguía tapando.
- **Las dos columnas tienen que empezar a la misma altura.** La lista arrancaba
  24 px más arriba que el título "Revisión" de al lado, porque el `h2` trae su
  margen y la lista no. Se vio en la captura, no en los números.

**4. El tablero crece, y lo que manda es el alto.** Recién con las dos columnas
puestas se vio que el tablero seguía midiendo los 360 px del celular, centrado
en una columna de 700 y con aire a los dos lados. Crecerlo es fácil; lo que hay
que entender es **contra qué**.

No es contra el ancho. Si el tablero se lleva los 680 disponibles, **la tira y la
curva se van abajo del pliegue**, y son la navegación: para pasar de jugada
habría que scrollear. El presupuesto es vertical y está medido sobre la vista:

| | px |
|---|---|
| arriba del tablero (título, cabecera, tarjeta) | 185 |
| abajo, hasta que termina la curva | 110 |
| aire para que la curva no quede pegada al filo | 25 |
| **se descuenta del alto de la ventana** | **330** |

De ahí sale `max-width: clamp(360px, calc(100vh - 330px), 680px)`. Medido en
cuatro ventanas: a 800 de alto el tablero da 470, a 900 da 570, a 1080 llega al
techo de 680 —ahí ya lo limita el ancho— y en las tres quedan 24 px de aire
abajo de la curva.

**El piso de 360 no es adorno.** Con un `min` en vez de un `clamp`, en una
ventana baja y ancha —1280 × 600— la cuenta da menos de 360 y el tablero
terminaría **más chico que en el celular**, que es exactamente al revés de lo que
se quiso. Con el piso, a 600 de alto el tablero se queda en 360 y es la curva la
que no entra: no hay forma de que entren las dos cosas, y entre achicar el
tablero o scrollear un poco, se scrollea.

**5. Y estaba clavada a la izquierda (v0.81).** Con las dos columnas puestas y
el tablero grande, la primera captura desde la compu del amigo mostró lo que
faltaba: **todo el bloque pegado al borde izquierdo**, con 850 px de vacío a la
derecha en un monitor de 1900.

La causa es de una palabra: `body` tenía `margin: 0` en vez de `margin: 0 auto`.
**Venía de antes de la v0.80** —con la columna de 700 pasaba exactamente lo
mismo— y nadie lo había visto porque en un celular no se nota: sin ancho de
sobra, `auto` es cero. Es el mismo patrón que las otras tres de esta tanda, una
cosa que solo existe en una pantalla que nadie miraba.

Medido después del arreglo, a 1886 × 820 —el tamaño de su ventana, sacado de que
el tablero le da 490 y la cuenta del alto lo confirma—: 418 px de margen a cada
lado, y el cuerpo en sus 1050.

**El arnés ahora tiene una pasada ancha** (`npm run mirar`, al final): dibuja a
1280, y además a **1050 y 1049**, que son los dos lados del corte y donde se
rompe si alguien toca los anchos. Además maneja el mouse de verdad y mide que la
tira se arrastre, que **no** seleccione texto, que un clic siga navegando y que
la rueda no se lleve la página puesta.

---

## 4trevicies. La app empieza a responder al mouse (v0.82)

De trece ideas que se le ofrecieron al usuario de PC, eligió **todas**, y una con
nombre propio: *"ver cuánto tiempo pensaste cada jugada: fundamental"*. Esta
tanda es la mitad que **no mueve nada de lugar**; las de disposición van aparte,
porque una tanda invasiva va sola (§10).

**El tiempo por jugada.** El dato ya estaba: `fila.seg`, los segundos pensados,
que el reloj (§4nonies) calcula desde la v0.43 y que hasta acá solo se usaba
para la mediana de la vista Mes. Va en su **propia columna** de la lista lateral,
en la forma "una por renglón", y no pegado a la pérdida: son dos magnitudes
distintas y juntas se leen como una sola. Sin reloj dice **una raya y no un
cero**, porque `null` es "no se sabe" y un cero sería mentira (§5).

**En la v0.82 quedaron solo en la forma "una por renglón", y el usuario lo
reportó enseguida**: la planilla es la que viene puesta de fábrica, así que la
mitad de la gente no los veía. Desde la **v0.83** la planilla tiene cinco
columnas —`nº | blancas | reloj | negras | reloj`—, que es como está impresa una
planilla de papel. El reloj va **pegado a su jugada** y no los dos al final,
porque al final habría que contar cuál es de quién. La celda del reloj se dibuja
aunque no haya jugada: si no, en una partida que termina con blancas la última
fila se corre de columna.

Para poder mirarlo hubo que agregar una partida de prueba: ninguna de las cuatro
traía relojes, así que la columna salía toda rayas. Está en
`pruebas/partida-reloj.pgn` y se dibuja con **`npm run mirar reloj`**.

**Ver una jugada sin ir a ella.** Pasar el mouse por una jugada —en la lista o en
la tira— muestra esa posición en el tablero, y al salir vuelve todo. Deja
recorrer la partida con el ojo sin perder dónde estabas parado.

Se implementa **guardando el HTML del tablero y devolviéndolo**, no repintando la
vista al salir. Repintar era lo obvio y es peor: `pintarRevision` recentra la
tira y vuelve a scrollear la lista, así que el renglón se movía abajo del mouse y
disparaba el hover del de al lado. Guardar y devolver no puede desincronizarse,
porque lo que vuelve es exactamente lo que había. El arnés lo mide comparando el
tablero **entero** antes y después.

**La rueda sobre el tablero pasa jugadas.** Con acumulador: un trackpad manda
docenas de eventos chiquitos por gesto, y una jugada por evento hacía volar la
partida de un manotazo. Se pasa de jugada al juntar 40 de desplazamiento.
**Y un evento pasa UNA sola, por grande que sea (v0.139):** hasta la v0.138 era
una cada 40 guardando el resto, y un clic de rueda de mouse no manda 40 sino
100 o 120, así que pasaba 2 y 3 alternadas (reportado por Juan). Lo que sobra
del umbral ahora se tira, y cambiar de sentido arranca de cero. **El número que
manda un clic no es fijo** —depende del navegador, del sistema y de la escala
de la pantalla—, así que no se cuenta con él. **Trampa del arnés:** a escala 2
Chromium entrega la mitad de lo que se le pide a `mouse.wheel` (medido contra
una página a escala 1), y por eso la versión vieja ahí pasaba una sola con 120
y el error no se veía. Ahora mide los pasos de a uno: 100, 120, 100, -100, y
tres de 30 que son el trackpad.

**La previa espera 500 ms antes de aparecer (v0.139 con 120, v0.140 con 300,
v0.141 con 500: a Juan las dos primeras le parecieron cortas)**, y 60 antes de
irse. **Y desde la v0.141 la cierra salir de la LISTA, no de la jugada**: entre
las dos jugadas de un renglón están los segundos, y cruzarlos tardaba más que
los 60, así que para el costado la previa se iba (para arriba y abajo no, y por
eso pasó). **Desde la v0.142, salir de una jugada con la previa abierta le da
los mismos 500 ms**: alcanza para cruzar a la de al lado, y si el mouse se
queda sobre los segundos se cierra (en la v0.141 quedaba abierta y a Juan no le
copó). Salir de la lista entera sigue siendo 60. Lo que sigue describe la
v0.139.
Sin la espera se disparaba con solo cruzar la lista yendo a otro lado
(reportado por Juan). La de la salida es por otro motivo: entre un renglón y el
de al lado el mouse sale de uno antes de entrar al otro, y sin ese margen el
tablero volvía a la posición real en el medio. Con una previa ya abierta el
renglón vecino no vuelve a esperar. Un solo temporizador (`PREVIA_T`), que
`pintarRevision` corta: una previa que llega después de navegar pisaría el
tablero nuevo. No es una animación: es cuándo se dispara; el fundido, si va,
es de la Etapa 3.

**Desde la v0.144 la previa la pide el mouse al moverse**, no el `mouseenter`
que manda el navegador cuando la lista se mueve debajo del puntero quieto
(§7, v0.144); la jugada elegida no tiene previa; **la rueda con una variante
abierta la recorre**, y las flechas del teclado también.

**La tecla `n` salta al próximo error** (`p` al anterior), entre las jugadas
propias y usando las categorías que ya están calculadas. Una partida se revisa
por los errores, no jugada por jugada.

**Y el archivo pasa a tener reglas `:hover`, que no tenía ninguna.** Cero,
contadas. Reportado como *"no responde nada"*.

**Dos trampas de esta tanda**, las dos agarradas mirando y no midiendo:

- **El mouse SUBRAYA, no rellena.** Primero se hizo rellenando más suave que la
  elegida —10% contra 20%— y en la captura **las dos se veían iguales**: quedaban
  dos "estás acá" en la misma lista. El problema no era la intensidad sino que
  era la MISMA MARCA. Con un subrayado no hay confusión posible a ninguna
  intensidad, porque son dos cosas distintas. Por eso tampoco se tiñe el
  renglón: ese tono ya significa "acá".
- **Todo el hover va adentro de `@media (hover: hover)`.** En una pantalla táctil
  el navegador deja el estado pegado después de tocar, así que la última jugada
  tocada se quedaría iluminada como si estuviera elegida. Con la consulta puesta,
  el celular no ve una sola de esas reglas.

**Dos cosas que se rompieron en el arnés y eran del arnés, no de la app:**

- **Las capturas dependían de dónde hubiera quedado el mouse.** Al agregar el
  hover, seis capturas del celular cambiaron: el puntero seguía encima del último
  elemento clickeado y lo dejaba iluminado. En un celular eso no pasa nunca.
  Ahora `foto()` y `fotoDe()` **estacionan el puntero** en la esquina antes de
  disparar, lo que además hace la captura repetible — antes no lo era, y nadie
  se había dado cuenta porque no había una sola regla que dependiera del mouse.
- **`hasTouch` no sirve, aunque sea lo honesto.** Con él la página dice
  `hover: none` y `pointer: coarse`, que es la verdad de un celular; pero se fija
  al crear el contexto y no se puede revertir, así que la pasada ancha no podría
  probar nada de lo que solo existe con mouse. Probado y descartado: forzar la
  consulta de medios por CDP tampoco alcanza, porque en Chromium `hover` y
  `pointer` **salen** de la emulación táctil, y apagarla a mitad de camino no
  recalcula la consulta.

**Y una que sí era de la app, encontrada por ese camino.** La previa leía
`matchMedia("(hover: hover)").matches` **una sola vez al cargar** y guardaba el
booleano. Ahora se guarda la consulta y se lee `.matches` cada vez. No es un
detalle del arnés: a una tablet a la que le enchufan un teclado con trackpad le
cambia la respuesta sin recargar la página, y con el booleano congelado la previa
no aparecía nunca.

**El ancho de la lista y el corte están atados.** La lista pasó de 300 a 360 para
que entrara la columna del tiempo, y el corte se movió con ella: 700 + 22 + 360 +
28 = **1110**. Mover uno sin el otro deja una franja donde las columnas no entran
y la principal se achica de nuevo — pasó al escribirlo, y lo agarró la prueba.
Por eso ahora el corte **se calcula** en la prueba a partir del ancho de la
lista, en vez de estar escrito dos veces.

---

## 4quattuorvicies. Arrastrar la pieza (v0.84)

Con mouse, arrastrar es lo que la mano espera. El clic-clic de siempre no se
toca y sigue siendo el único camino con el dedo.

**NO ES UN CAMINO NUEVO PARA MOVER, y eso es la decisión de diseño.** Apretar
hace exactamente lo que hacía tocar —`tocarCasilla` con la casilla de origen, que
abre la variante y enciende los destinos— y soltar hace lo que hacía el segundo
toque. Así, todo lo que ya estaba decidido sobre qué se puede probar y desde
dónde (§4sexdecies, las dos puertas) vale igual sin repetirlo en ningún lado. Si
mañana cambia esa regla, el arrastre la sigue solo.

**La trampa, y costó encontrarla:** `tocarCasilla` llama a `pintarRevision`, que
redibuja el SVG entero. O sea que **la pieza que se agarró deja de existir en ese
mismo instante**. Hay que volver a buscarla después de encender los destinos, y
para poder buscarla cada pieza lleva ahora `data-pz` con su casilla. De paso,
esa es la razón de que el arrastre arranque recién al **cuarto píxel**: si
arrancara en el `pointerdown`, redibujaría el tablero en cada apretón, incluido
el que era solo un clic.

Tres detalles que no son opcionales:

- **La pieza en el aire va al final del SVG y sorda al mouse.** Al final para
  quedar arriba de las otras; sorda (`pointer-events: none`) porque las 64
  casillas transparentes que reciben el toque están por encima de las piezas, y
  una pieza que escucha le tapa el `pointerup` a la casilla de abajo.
- **El corrimiento se prepone al transform que la pieza ya tenía**, no lo pisa:
  las transformaciones de SVG se aplican de izquierda a derecha. Y va en
  **unidades del SVG**, no en píxeles: el tablero se dibuja en su propio sistema
  y se escala al ancho que haya, así que hay que dividir por esa escala. Medido a
  1280 de ancho: 14 px de mouse son 9.67 unidades.
- **El click que el navegador dispara al final del arrastre se cancela**, o
  soltar sobre una casilla la elegiría dos veces.

**Soltar en la misma casilla deja la pieza ELEGIDA**, no todo como estaba. No es
un descuido: agarrar ya fue un `tocarCasilla`, así que levantar la pieza y volver
a apoyarla termina igual que hacerle un clic, que es lo que pasa en cualquier
tablero de internet. Medido: la tarjeta queda diciendo "Elegiste a8".

**La manito abierta se dibuja solo donde hay una pieza.** Sobre una casilla vacía
prometería algo que no se puede hacer.

**Desde la v0.144 el arrastre captura el puntero** (§7, v0.144): soltar
afuera del tablero llega igual, y la casilla se busca por coordenadas.

El arnés arrastra con el mouse de verdad y mide las tres cosas: que la pieza se
corra mientras está en el aire, que quede sorda al mouse, y que al soltar la
jugada haya entrado en la variante.

---

## 4quinvicies. Dibujar sobre el tablero (v0.85)

Botón derecho: apretar y soltar en la misma casilla la pinta, apretar en una y
soltar en otra dibuja una flecha, repetir el mismo gesto lo borra, soltar afuera
del tablero cancela. Es la convención de lichess y de chess.com, o sea que **no
hay nada que aprender y no hay dónde explicarlo**: quien la conoce la prueba, y
quien no, no se topa con ella nunca.

**NO SON UNA JUGADA, y esa es la decisión.** No pasan por `tocarCasilla`, no
abren la variante y no tocan nada guardado. Son un lápiz sobre el tablero para
pensar —"esta pieza mira acá", "el problema son estas dos casillas"—, y por eso
tampoco hay nada que decidir sobre qué se puede marcar y desde dónde: se marca
cualquier casilla, incluso una vacía, porque no se está proponiendo nada.

**Se borran al cambiar de posición**, y no hubo que acordarse de hacerlo en cada
camino: las limpia `pintarRevision`, que es por donde pasan todos —navegar,
girar el tablero, entrar y salir de la variante, soltar una pieza arrastrada—.
Una flecha señala UNA posición; arrastrarla a la siguiente sería señalar en un
tablero que ya no es el que se dibujó. De ahí sale gratis lo otro que hace
lichess: **el clic izquierdo las borra todas**, porque cualquier clic en el
tablero termina en `tocarCasilla` y entonces en `pintarRevision`.

**Dos capas y no una.** Las casillas van DEBAJO de las piezas, igual que el
resaltado de la explicación (§4-la del resalte ámbar): son un fondo y no pueden
tapar la pieza de la que hablan. Las flechas van ARRIBA, porque una flecha que
pasa por debajo de una pieza se corta a la mitad. Los dos grupos —`#mBajo` y
`#mAlto`— se dibujan siempre, vacíos o no, y así `pintarMarcas` los encuentra
por id.

**`pintarMarcas` reescribe SOLO esos dos grupos y no repinta la vista.** No es
optimización: `pintarRevision` recentra la tira y vuelve a scrollear la lista
—es el mismo problema que ya había obligado a la previa a guardar y devolver el
HTML del tablero (§4trevicies)—, y dibujar una flecha no tiene por qué mover
nada de lugar abajo del mouse. Para poder dibujar afuera de `dibujar` hubo que
sacarle la geometría: `TAB_S`, `TAB_M`, `sqX`, `sqY`, `sqCx` y `sqCy` ahora
viven arriba y las usan las dos.

**LA PUNTA es lo que las distingue de las cuatro flechas de la app**, que son
una línea con una bolita en el extremo. Un color se puede confundir con otro
—los cuatro que significan algo ya están tomados: azul lo jugado, verde lo que
decía el motor, violeta lo probado, ámbar lo que señala la frase—; una forma
distinta, no. La cola arranca a 13 unidades del centro del origen y la punta
termina a 5 del centro del destino, así no tapa ni la pieza que sale ni la que
llega, que son justo las dos que se están mirando.

**El color se eligió mirando**, con las mismas cuatro marcas dibujadas en gris
pizarra, en el verde de lichess y en cian. Salió el **gris pizarra** (`--marca:
#3f5163`): es el único que no compite con ninguno de los cuatro que ya
significan algo, y se lee como "esto lo dibujaste vos, no lo dice la app". Vive
en una variable CSS, o sea que cambiarlo es una línea y vale para los cinco
tableros.

**La previa no muestra las marcas** (`sinMarcas` en la capa): son de otra
posición y pintarlas encima sería mentir. Y `volverDeLaPrevia` llama a
`pintarMarcas`, porque el HTML que devuelve es de ANTES de la previa y volvería
sin la marca que se dibujó mientras tanto.

**Es solo con mouse**, y no hace falta más: con el dedo no hay botón derecho, y
el gesto de dos dedos de lichess costaría inventar una forma de cancelar que
hoy no existe. En el celular la app no cambió en nada.

El arnés lo mide con el mouse de verdad: que las cuatro marcas aparezcan, que
repetir el gesto las borre, que soltar afuera no dibuje nada, que el clic
izquierdo limpie todo y que el menú del navegador quede cancelado.

---

## 4sexvicies. La evaluación, vertical en la compu (v0.86)

**La misma medición da dos respuestas distintas, y por eso el default depende del
ancho.** La barra horizontal se SUMA al alto —16 px de barra más 10 de margen—;
la vertical lo COMPARTE con el tablero. En el celular el tablero está limitado
por el ANCHO, así que sumar alto sale gratis y horizontal gana, que es lo que se
eligió mirando en su momento. En una compu el tablero está limitado por el ALTO
(§4duovicies), así que esos 26 px salen del tablero. **Medido a 1280 × 800: el
lado del tablero pasa de 470 a 496.**

**No se escribe el default al arrancar.** `aplicarModoEval` ahora recibe si tiene
que guardar, y desde el arranque va en falso: si el default se guardara solo,
quedaría congelado el ancho de la PRIMERA carga y la pantalla dejaría de mandar.
Se guarda cuando el usuario elige, que es cuando hay algo que recordar. La
preferencia guardada le sigue ganando al ancho, siempre.

**El presupuesto de alto sigue a la forma que está puesta, no a la de fábrica.**
Las tres formas se siguen pudiendo elegir a mano, así que `pintarRevision` prende
`.sinEvalH` en `#zonaRevision` y el CSS baja el presupuesto de 330 a 304. El lado
del tablero vive ahora en `--ladoTab` porque lo necesitan dos reglas —el tamaño
del SVG y el ancho de su caja—, y escrito dos veces se despegarían al primer
ajuste.

**Dos errores que solo se vieron en la captura**, y ninguno lo agarraba una
cuenta:

- **La barra quedaba a 170 px del tablero.** En el celular la columna mide lo
  mismo que el tablero y el problema no existe. En una compu la columna son 700 y
  el tablero 496: con `flex: 1`, la caja del tablero se estiraba a los 700, el
  SVG se centraba adentro y la barra se quedaba sola contra el borde izquierdo.
  Ahora la caja mide `var(--ladoTab)` y la fila se centra entera. Medido: 8 px
  entre la barra y el tablero, que es el `gap` y nada más.
- **"+0.26" salía CORTADO.** La barra ancha medía 30 px y el número no entraba;
  como la barra tiene `overflow: hidden` por las esquinas redondeadas del
  relleno, lo que no entra no se ve. **El error tenía tres versiones** y no lo
  vio nadie porque nadie usaba la vertical: se destapó al volverla el default.
  Son 36 px ahora, y no le cuestan tablero porque lo que manda es el alto.

**Y EL MISMO ERROR SEGUÍA EN LOS ANCHOS DEL MEDIO, hasta la v0.107.** El arreglo
de arriba vivía adentro del `@media (min-width: 1110px)`, así que de 413 a 1109 de
ancho —una ventana de compu chica, una tablet— la caja volvía a ser `flex: 1`: el
tablero ahí mide 360 y la columna hasta 700, y con la barra vertical elegida
quedaban **140 px** entre las dos (medido a 1000 × 700; lo vio el revisor en la
v0.105). Ahora la regla es global —`flex: 0 1 var(--ladoTab, 360px)` y la fila
centrada— y el `@media` solo pone `--ladoTab`. En el celular la columna es más
angosta que barra + hueco + 360 (384 contra 408 a 412 de ancho), así que la caja
se achica igual que antes: las capturas del celu quedaron idénticas byte a byte
(la única distinta, `mes-seccion`, es el número de versión, que se ve en ella:
con la versión vieja da idéntica). La línea "barra vertical:" del arnés mide
también `a1000x700`.

El arnés mide las tres formas y lo que cuesta cada una, que la barra quede pegada
y que el número entre entero. El default por ancho se mide aparte, con dos cargas
limpias: el valor se decide una sola vez, al arrancar, así que hay que recargar.

---

## 4septvicies. Las piezas comidas, al costado (v0.87)

Al lado de cada jugador va lo que comió **él** —por eso las piezas que se muestran
arriba son blancas: arriba juega el negro—, y el número es la diferencia de
material, que va **solo del lado del que va ganando**: "+3" en las dos puntas
sería el mismo dato dos veces con el signo cambiado.

**VA EN LA FILA DEL TABLERO Y NO ARRIBA NI ABAJO.** Lo que escasea en una compu
es el ALTO —es lo que limita el tablero, §4duovicies— y lo que sobra es el ancho.
Sumar una fila arriba le habría sacado tablero, que es lo contrario de lo que
viene haciendo esta tanda. Medido: con la tira puesta, el lado del tablero sigue
siendo 496. En una ventana de 1010 px de alto para arriba el tablero llega a los
680 y ahí sí le cede los 132 a la tira; es el único caso donde cuesta, y ahí el
tablero ya es enorme.

**Solo existe en la compu.** Es `display: none` afuera de la media query, y por
eso las 28 capturas del celular siguen idénticas byte a byte.

**Dos números que salen de dos lugares distintos, a propósito:**

- **Las piezas comidas salen de una RESTA** —lo que había al empezar menos lo que
  hay— y por eso **mienten con una coronación**: un peón blanco coronado en dama
  deja al blanco con 7 peones y 2 damas, así que la resta dice "el negro le comió
  un peón" y no ve la dama de más. Mirando una sola posición no hay forma de
  distinguirlo; la alternativa sería recorrer la partida entera para cada
  posición. Es la misma aproximación que hacen lichess y chess.com y se elige a
  sabiendas. Hay una prueba que la deja escrita.
- **La diferencia de material sale del TABLERO**, sumando lo que hay de cada
  lado, y esa sí es exacta con coronaciones. La fila de piezas cuenta la historia
  y el número dice el estado: por eso no se deriva uno del otro.

**La tira lee el MISMO FEN que el tablero**, guardado en una variable sola
(`fenVisto`, y `FEN_VISTO` para poder volver de la previa). Sin eso las dos se
podían desincronizar y la tira contaría las comidas de una posición que no es la
que se ve. La previa también la mueve, por lo mismo.

**El "+3" no entraba al lado de las piezas** y se caía a un renglón propio: la
tira medía 108 px y son 100 de las cinco piezas más el hueco más el número. Son
132. Se vio en la captura.

**Y apareció otra vez el recorte silencioso de la barra de evaluación**, dos
versiones seguidas: "+10.00" no entra en 36 px a 9,5 y la barra tiene
`overflow: hidden`, así que lo que sobra desaparece sin avisar. Ensancharla otra
vez no alcanzaba —"-100.00" son siete caracteres—, así que el número se achica a
8 px cuando pasa de cinco. El arnés ahora lo mide en dos jugadas, una con el
número corto y otra con el largo.

---

## 4octovicies. La curva cruza las dos columnas (v0.88)

**Es el único elemento que mejora siendo ancho**, y por eso es el único que se
movió: es una serie de tiempo de 40 a 100 puntos, y a 700 px cada jugada tiene 7
px contra 15 a 1082. El tablero es cuadrado y la tarjeta es texto: ninguno de los
dos gana nada con más ancho.

**EL PRECIO QUE PARECÍA TENER NO SE PAGÓ.** Estaba anotado que sacar la curva a
una fila propia de la grilla la dejaría DEBAJO de los cuadritos y los botones, o
sea cambiando el orden que se decidió mirando en la v0.74. No hizo falta: en vez
de mover la curva al final, se **partió la columna principal en dos** —`.parriba`
hasta la tira, `.pabajo` de los cuadritos para abajo— con la curva en el medio y
como hija directa de la grilla. El orden vertical queda igual que antes, y en el
celular, que es una sola columna, esto se apila exactamente como estaba: las 28
capturas siguen idénticas byte a byte.

**Las cuatro piezas van puestas a mano** (`grid-row`/`grid-column` explícitos) y
no por acomodo automático: con la curva de hija directa, el automático la habría
mandado a la columna de al lado de la primera mitad.

**Y salieron dos cosas que sí había que pagar, las dos medidas:**

- **La lista de al lado podía empujar la curva abajo del pliegue.** La curva
  arranca debajo de la MÁS ALTA de las dos columnas, y la lista, suelta, llega al
  tope de `100vh - 28` —una partida de 40 jugadas son 2000 px de renglones—.
  Ahí ganaba la lista y la curva se iba de pantalla, que es exactamente lo que la
  v0.80 no quería: la tira y la curva son la navegación. Ahora la lista **no
  puede ser más alta que la columna de al lado**: el tope sale de MEDIR la
  columna en `pintarRevision` y no de una cuenta, porque su alto depende del
  tablero, que depende del alto de la ventana y de qué barra de evaluación esté
  puesta. La lista ya scrolleaba sola: lo único que cambia es que empieza a
  scrollear un poco antes.
- **El hueco de 22 de la grilla se comía el aire de la curva.** Ese hueco es
  entre las COLUMNAS, no entre estas filas, que son la misma vista partida al
  medio. Sin corregirlo la curva bajaba 22 px y quedaba a 13 del filo, cuando la
  v0.74 le había reservado 25 a propósito —descuenta 330 y no los 305 que da la
  suma justamente para que no se lea como cortada—. Los márgenes de un hijo de
  grilla no se colapsan con nada, así que el negativo es exacto: `-12` en la
  curva (22 menos los 10 que ya traía) y `-22` en la mitad de abajo. **Medido a
  1280 × 800: 25 px de aire, en las dos formas de la evaluación.**

El arnés mide el ancho de la curva, el orden vertical leído de la pantalla —tira,
curva, cuadritos— y el aire de abajo en las dos formas de la evaluación.

### La lista se metía abajo de la curva (v0.95)

Reportado por el usuario: **en la compu la curva tapa la lista de jugadas.** Es
verdad y se reproduce scrolleando; el arnés no lo veía porque medía parado
arriba de todo, que es justo donde no pasa.

La lista es `position: sticky` para quedarse a la vista mientras se scrollea, y
**Chrome no la sujeta a su área de la grilla sino al fondo de `#zonaRevision`**.
Medido a 1280 × 800: el área de la lista termina en 1249 —el piso de `.pmedio`—
y la zona entera en 1403, así que le sobraban **154 px de deslizamiento libre**.
Con eso se metía en la fila de la curva, y la curva le gana: va después en el
DOM y es `position: relative`, o sea que la tapa. En la captura desaparecía la
jugada 15 entera.

**El arreglo es un envase**, `.colLista`, que ocupa exactamente las filas del
tablero y lleva la lista adentro: el bloque contenedor del `sticky` pasa a ser
ese y no le queda lugar para irse. Lo que se pierde es el deslizamiento, y no es
una pérdida: la lista ya mide lo mismo que la columna —su tope sale de
`--altoCol`— así que los 154 px que se movía eran exactamente los que no le
correspondían.

Lo que NO sirvió, para no volver a probarlo: darle a la lista `grid-row: 1 / -1`.
Sujeta el `sticky`, pero un hijo de grilla que cruza todas las filas las estira
con su alto y **la curva se iba 600 px para abajo**. Medido.

Verificado además con la comparación byte a byte: **ninguna de las 28 capturas
de celular cambia** con este arreglo, y las medidas de la vista ancha —columnas,
lado del tablero, ancho de la curva, tres columnas— dan idénticas.

---

## 4novovicies. Las tres mejores del motor (v0.89)

Es lo que más acerca esto a una app de análisis: hasta acá el motor decía UNA
jugada y por qué la tuya era peor, y ahora dice **qué otras cosas había**.

**EL DATO NO VIAJABA, aunque este documento decía que sí.** `evs[i].segunda`
existe solo donde el usuario jugó la primera del motor —es lo que la pasada
híbrida necesita para decidir "era la única"—, o sea en una minoría de las
posiciones, y de la tercera no había nada: el MultiPV del barrido es 2. Lo que sí
estaba era toda la plomería: `Motor.analizar` ya parseaba las líneas de MultiPV
y tiraba de la tercera para arriba. Ahora devuelve `tercera`, simétrica de
`segunda`, y viene en null salvo con MultiPV 3.

**NO SE CALCULAN SOLAS, y es la decisión de fondo.** Cada posición es una corrida
de motor a la profundidad de la partida: pedirlas al pasar de jugada sería una
corrida por flecha del teclado, peleando con la variante por el mismo grupo de
motores. Se piden con un botón y **se guardan por posición y profundidad**, así
que ir y volver por la partida no vuelve a pagar.

**SON LAS QUE HABÍA EN LUGAR DE LA JUGADA QUE SE MIRA (v0.139), y esto dio
vuelta la decisión original.** Hasta la v0.138 eran las de la posición que se
ve —la de DESPUÉS de la jugada, "¿y ahora qué?"— con el argumento de que el
panel no tenía que hablar de un tablero que no se está viendo. Juan lo usó y lo
reportó como un error: *"muestra las 3 mejores jugadas de respuesta, no las 3
mejores posibles de la jugada actual"*. Parado en una jugada, la pregunta es
qué había en vez de esa. Ahora salen de la posición ANTERIOR
(`baseDeAlternativas`), y con eso:

- **la primera coincide con el cuadrito "Mejor"**, que siempre habló de esa
  posición —antes eran dos "mejores" distintas en la misma pantalla—;
- **el título nombra la jugada** ("En lugar de Bc5"), para que no haya que
  adivinar de qué tablero habla; en la posición inicial, donde no hay jugada,
  queda "Las mejores de acá" y son las de la posición que se ve;
- **si la jugada que se jugó está entre las tres, va marcada** ("la jugada",
  tenue, sin color: el verde ya dice cuál era la mejor);
- **tocar una la prueba EN LUGAR de la jugada**: la variante se abre desde la
  posición de antes (`abrirPrueba(IDX)`, no `IDX + 1`), así que la tarjeta la
  compara contra la que se jugó de verdad, que es lo que uno quiere saber;
- **en la variante la regla es la misma**: las que había en lugar de la última
  jugada probada. Tocar otra la reemplaza (`PRUEBA.ver--` y `probarJugada`, que
  corta la línea), así que se pueden tocar las tres una atrás de la otra y la
  lista no cambia. Tocar la que ya está jugada no hace nada. **La primera de
  la variante sale de una posición de la partida, y ahí el título sigue
  nombrando la jugada de la PARTIDA** y la probada va marcada "probada", no "la
  jugada" (revisor: el título decía "En lugar de Qe7" con Qe7 en la lista, y
  la tarjeta ya llama "en la partida" a la otra).

**Lo que queda distinto, a propósito:** en la variante el cuadrito "Mejor" y la
flecha verde siguen siendo los de la posición QUE SE VE (v0.94, §4tretrigies) y
el panel habla de la anterior. No se tocó: la flecha verde sobre el tablero
tiene que ser legal en el tablero.

**La primera de las tres ES la mejor jugada de esa posición**, y se deja: sacarla
dejaría al panel diciendo "las otras dos", que no es una lista de las mejores. Va
marcada con el verde que ya significa eso.

**UNA SOLA FILA PARA TODO LO QUE LE PIDE AL MOTOR A DEMANDA.** Eran dos cosas
—la variante— y ahora son tres, y `pool.asegurar` le puede cambiar el MultiPV o
el Hash a un motor que está trabajando (§4.2). `COLA_MOTOR` encadena los pedidos;
el `then(fn, fn)` es para que un error no deje la fila trabada para siempre. El
barrido de la partida no pasa por ahí: se cubre con `TRABAJANDO`, que apaga hasta
el toque en el tablero.

**Dos detalles que costaron una vuelta cada uno:**

- **Sin repetidas.** Un motor que manda la misma jugada en dos líneas dejaría el
  panel diciendo dos veces lo mismo, y eso se lee como un error de la app. El
  motor falso del arnés lo hacía —mandaba `mejor` en las tres líneas—, así que
  ahora manda dos jugadas legales distintas, y la tercera **solo si se la
  pidieron**: la segunda se sigue mandando igual que siempre para no correr ni
  un veredicto de las capturas viejas.
- **El margen del panel también le come alto a la lista.** `offsetHeight` no
  cuenta el margen, así que la lista quedaba 10 px más alta que la columna de al
  lado, empujaba la curva y le comía el aire: los 25 px de la v0.88 pasaban a ser
  15. El margen se lee del CSS con `getComputedStyle` en vez de repetirlo en el
  código, que es lo que evita que se despeguen.

El arnés pide las tres, mide que antes de pedirlas el panel esté vacío, imprime
el título, la jugada que se mira y lo que dice el cuadrito "Mejor" —la primera
tiene que ser esa—, que el botón desaparezca al llegar la respuesta, y que tocar
la segunda abra la variante con esa jugada y la deje marcada
(`ancho-alternativas-probada`).

---

## 4trigies. Tres columnas: la tarjeta al costado (v0.90)

El cambio invasivo de la tanda, y el que más tablero compra. **De 1500 px para
arriba** la vista se parte en tres: la tarjeta a la izquierda, el tablero en el
medio, la lista a la derecha, y la curva cruzando las tres. Abajo de ese ancho
siguen valiendo las dos columnas de la v0.80, intactas.

**LA v0.74 PUSO LA TARJETA ARRIBA PORQUE "SE LEE PRIMERO", y eso no se
contradice:** en una pantalla ancha la izquierda también es primero. Lo que se
mueve es dónde está el "antes", no que esté antes.

**El corte es 1500 y no menos porque la cuenta no cierra:** 300 de tarjeta, 360
de lista, 44 de barra de evaluación, 132 de piezas comidas y dos huecos de 22 son
880 px sin una sola casilla de tablero.

**Lo que compra, medido: el lado del tablero pasa de 496 a 569 a 1500 × 800.**
Son **73 px, no los ~90** que decía la lista de pendientes, y la diferencia no es
redondeo: el presupuesto de alto se ajustó hasta que quedaran los mismos **25 px
de aire abajo de la curva** que en dos columnas, que es la reserva que la v0.74
puso a propósito para que la curva no se lea cortada. La primera estimación
—descontar "lo que mide la tarjeta"— erraba por 17 px. Los números salen de
medir, no de sumar el CSS.

**Las dos tarjetas viven ahora en un bloque propio** (`.tarjetas`, con el
veredicto y la de la variante), hijo directo de la grilla, que es lo que deja
mudarlas de columna. En el celular y en dos columnas es un div de más y nada
cambia: las 28 capturas siguen idénticas byte a byte.

**Y el hueco de la grilla pasó a ser solo entre COLUMNAS** (`column-gap: 22px;
row-gap: 0`). Las filas son la misma vista partida en pedazos, así que cada
bloque se separa con su propio margen, igual que cuando eran hermanos adentro de
un solo div. Esto reemplaza a los márgenes negativos de la v0.88, que eran la
misma corrección hecha a mano y que con cinco filas habría habido que repetir
cuatro veces.

**LA TRAMPA, y es la que costó la vuelta:** el tope de alto de la lista se mide
sobre la columna del tablero, y la lista **cruza las filas de la grilla**. O sea
que si la lista es más alta las estira, y medir la columna de punta a punta
estaría midiendo la lista misma: **la medida se define en función de sí misma**.
La primera pintada, cuando todavía no hay medida y vale el `100vh` de reserva, la
deja inflada, y de ahí no baja nunca —queda trabada arriba, no diverge, que es
peor porque parece estable—. Se vio en el aire de la curva: 25 px pasaron a -2.
Se corta sacando la lista de la pantalla un instante (`display: none`), midiendo,
y devolviéndola: el navegador pinta recién al terminar la función, así que no se
ve nada.

El arnés dibuja 1500 y 1499, que son los dos lados del corte, mide que la tarjeta
termine antes de donde empieza el tablero, el ancho de la curva y el aire de
abajo en las dos formas de la evaluación.

## 4untrigies. El menú de ajustes (v0.91)

La fila de controles al pie de la vista Partida tenía **cinco `<select>`** y
ocupaba **156 px de los 760** del celular: cuatro renglones. El pendiente de §8
lo venía marcando desde la v0.76 —*"no hay pantalla de configuración, y ya va
tocando"*, palabra del usuario— y cada dial nuevo lo empujaba. Ahora hay menú y
la fila mide **33 px**: los tres botones, en un renglón.

### Las cuatro decisiones, y qué las decidió

Todas se dibujaron y las eligió el usuario mirando, que es la regla de §10. Lo
que sigue es **por qué** ganó cada una, que es lo que no se puede recuperar de
una captura:

| decisión | por qué |
|---|---|
| **una hoja que sube desde abajo**, no un desplegable en línea ni una pantalla propia | la hoja mide 447 px de 760, o sea que **el tablero sigue a la vista arriba** mientras se toca el tema. El desplegable empujaba el tablero fuera de pantalla justo cuando se elige cómo se ve el tablero; la pantalla propia lo tapaba del todo y con cinco perillas quedaba medio vacía |
| **la puerta arriba**, en el renglón del título "Revisión" | gana los mismos píxeles que acortar los nombres de los tres botones —la otra forma dibujada de meter la puerta en un renglón— pero **sin tocar ninguna etiqueta**, y la deja siempre en el mismo lugar en vez de al final de todo lo que haya. Un botón flotante en la esquina se le monta encima a lo que haya abajo a la derecha, que en el dibujo era "Pintar las dos" |
| **la tuerca sola**, sin la palabra "Ajustes" | al lado del título eran dos textos peleándose el renglón |
| **el círculo de borde tenue** | de seis envases dibujados. El borde lleno —que es la gramática de los botones de la app (§4quater)— al lado de un título en negrita gana la pulseada; los rellenos se leen como campos y no como acciones; los cuadrados repiten la forma de las tarjetas de abajo y se pierden |

### Qué entró y qué no

Entró **lo que cambia cómo se ven las cosas**, que es la regla que salió en §8:
tema del tablero, dónde va la evaluación, marcas de la curva, los dos diales
temporales —cuánto habla la explicación (§4novodecies) y la forma de la prueba
(§4sexdecies)— y, **solo en pantalla ancha**, las jugadas de al lado.

**No entró** lo que cambia *qué* datos se miran ni lo que actúa sobre la partida
que se está mirando: "Mostrar la mejor", "Girar tablero" y "Pintar las dos" son
acciones y se quedan en la fila; "Modo" (crítico/amigable) y "Mate a la vista"
cambian lo que **significan** los números y se quedan en Análisis; la cadencia y
"el mes / todo lo analizado" son alcance de los datos y se quedan en la vista.

### Cómo está hecho

**Los `<select>` son los mismos de antes, mudados adentro de la hoja.** No hay
estado nuevo, ni una segunda fuente de verdad, y todo lo que ya escuchaba sus
`onchange` sigue igual: el cambio es de dónde viven, no de qué hacen. Lo único
que cambió de ellos es **el texto de las opciones**, que ya no se autonombran
—la etiqueta está al lado— y quedaron cortas: "sin la lista" en vez de "Prueba:
sin la lista". Una prueba fija que cada uno aparezca **una sola vez** en el
archivo, porque duplicarlos dejaría a uno de los dos mudo.

La hoja vive **al final del `<body>`** y no adentro de la vista: es
`position: fixed` y así no depende de en qué columna de la grilla haya caído
nada. En una compu no se estira: `max-width: 700px` y centrada, o sea del ancho
de la columna, como el resto de la app.

**Tres salidas**: el botón "Listo", tocar afuera y la tecla Escape. Una hoja que
tapa el 59% de la pantalla sin forma evidente de cerrarse es una trampa, y eso
es lo que fija la prueba. El foco va a "Listo" al abrir y vuelve a la tuerca al
cerrar; el anillo de foco **solo aparece con teclado** —medido con
`:focus-visible`—, así que el dedo no lo ve nunca.

### Las rayas y el renglón que sobraba (v0.91.1)

La primera versión ponía una raya entre cada dos perillas. Adentro de un grupo
eso separa lo que va junto: dos perillas del mismo grupo quedaban tan lejos una
de otra como del grupo de al lado, y los tres bloques dejaban de leerse. Ahora
**la única raya es la que cierra el título del grupo** y adentro separa el aire.
La hoja pasó de 447 px a 457.

Se fue también el renglón "Se guardan solos y quedan puestos para la próxima
vez": lo pidió el usuario y tiene razón, es lo que cualquiera espera de una
pantalla de ajustes, así que decirlo era ocupar un renglón para no informar
nada.

### La alineación de la tuerca, y una medición que mentía

La tuerca va **centrada contra la mayúscula del título**, no contra la caja del
renglón: la caja reserva lugar para colas y tildes que "Revisión" no tiene, y
centrar contra ella la deja alta. Es la misma lección del chevron contra la "N"
de la v0.74.

Lo que hay que anotar es el error, porque va a volver: la primera versión de la
medición **calculaba dónde caía el renglón a partir del relleno del elemento**, y
eso solo vale cuando el texto arranca arriba de todo. Adentro de un botón con
`place-items: center` el renglón ya está centrado, así que la cuenta se
equivocaba en la mitad del sobrante —**8 px**— y mandaba corregir lo que ya
estaba bien. **Con esa corrección de más se dibujó la tira de las seis formas que
eligió el usuario**: las seis tenían la tuerca 8 px baja, y la elección de la
forma no cambia por eso pero la captura mentía. La medición buena usa un `Range`
sobre el texto, que devuelve la caja del renglón **ya ubicada**, sin suponer
nada. Corregido, la tuerca queda a 0,2 px de la "R", con un `translateY(1px)`.

### La tuerca estaba flaca, y era un glifo del sistema (v0.92)

Lo reportó el usuario usando la app: *"se ve raro, muy flaco... me da la
impresión que es por ser un ícono nativo o similar"*. Y era eso: el botón decía
`&#9881;`, o sea el ⚙ de Unicode, **dibujado por la fuente del aparato**. Es el
mismo problema que tenían las piezas hasta la v27 (§4bis) y tiene el mismo
diagnóstico escrito ahí: un glifo depende del dispositivo, y donde sale es el
set hueco pensado para texto corrido, con el trazo demasiado fino. Vale la pena
anotarlo como patrón: **la app no puede pedirle un dibujo a la fuente**. Quedan
todavía dos emoji por símbolos en las tablas (§4quinquies) y ese camino ya se
eligió a propósito, pero cualquier ícono nuevo se dibuja.

Se dibujaron cinco variantes en el renglón real de "Revisión", a tamaño real y
ampliadas, y el usuario eligió la **C: engranaje lleno de seis dientes gordos**.
Le gustó también la D —perillas acostadas, tres rieles con su perilla— y la
dejó anotada para otra cosa más adelante, así que **no es una idea descartada
sino una guardada**.

| variante | qué era | qué pasó |
|---|---|---|
| A | el glifo de ahora | el punto de comparación |
| B | engranaje lleno, 8 dientes | a 20 px los ocho dientes se empastan |
| **C** | **engranaje lleno, 6 dientes gordos** | **elegida**: la que más cuerpo tiene sin que los dientes se junten |
| D | perillas acostadas | gustó, pero cambia el significado del botón; guardada para otra cosa |
| E | perillas paradas | la misma idea en vertical, y se lee peor |

El engranaje **se genera por geometría** —cuerpo, seis dientes redondeados
rotados de a 60°, y el agujero recortado con una `<mask>`— y no es un path
copiado: así se puede mover un diente o el agujero cambiando un número. La
máscara es lo que deja el resto en `currentColor`, o sea que **sigue el color
del texto en los dos temas** sin una regla aparte. Pesa **900 bytes**, va
adentro del HTML y no pide nada a la red.

**El `translateY` pasó de +1 px a -0,5 px, y eso es una consecuencia, no un
retoque.** El glifo vivía en una caja de texto que el `place-items: center` ya
centraba; un SVG de 20×20 centrado por la grilla cae **1,5 px más arriba**. Se
midió con el `Range` de acá arriba —la medición buena, la que no supone dónde
arranca el renglón— antes de dibujar las variantes, así que **la captura que
decidió no venía con el error adentro**, que es justo lo que había pasado en la
v0.91. El `font-size: 17px` del botón se fue con el glifo: sin texto adentro no
decía nada.

### El andamio de las tiras salió a `pruebas/tira.mjs` (v0.92)

**La regla de las maquetas no cambió: lo que se tira sigue siendo la decisión
temporal.** Lo que se descubrió es que el andamio era siempre el mismo, y que
ese andamio es el grueso del costo. Desglosado sobre la tanda de las tuercas:
escribir la maqueta fueron **~1.600 tokens**, mirar las capturas ~2.080,
aplicar el cambio y documentarlo ~1.500, y **el dibujo en sí ~100**. O sea que
lo caro no era decidir el ícono: era volver a escribir el mismo clonador por
tercera vez.

`pruebas/tira.mjs` es ese andamio, y **no es una maqueta**: se commitea, porque
sirve para todas las tandas y no para una. Tiene cuatro funciones:

| función | qué hace |
|---|---|
| `abrirApp()` | servidor sobre el repo + Chromium a 412 de ancho, con la app cargada. NO analiza ninguna partida: una decisión de forma no la necesita, y el motor de mentira de `mirar.mjs` son 150 líneas |
| `tira()` | clona un pedazo de la pantalla una vez por variante, le aplica el cambio a cada clon y fotografía todo junto, en las **dos escalas** |
| `alinear()` | el centro de una mayúscula contra el centro del vecino, con `Range` y métricas de fuente |
| `espacios()` | qué quedó encimado y qué quedó pegado adentro de un contenedor |

Con eso, la maqueta de las cinco tuercas se rehizo en **37 líneas**, de las
cuales 14 son el generador de engranajes —o sea contenido, no andamio—.

**Las dos escalas están en el ayudante a propósito, y no es simetría:** la de
escala CSS es para quien programa (26 tokens por variante) y la de 2x es para
mandarle al usuario, que la lee en un teléfono. Mandar no cuesta nada; mirar,
sí. Invertirlo sale caro: la misma tira a 2x son 627 tokens.

**Dos fallas que aparecieron probándolo, y las dos valen como lección:**

1. **El clon perdía el CSS de sus `id`.** Hay que sacarle el `id` —repetirlo
   rompe todo lo que lo busque— y esta app estila mucho por id: `#btnAjustes`
   trae el redondeado, el borde y el tamaño. La primera corrida mostró **el
   botón cuadrado cuando en la app es un círculo**. No es un detalle del
   andamio: es una decisión tomada mirando algo que no era la pantalla, que es
   justo lo que las tiras existen para evitar. Ahora `tira()` copia las reglas
   de `#x` a `.v-x` leyendo las hojas de estilo de verdad, entrando en los
   `@media` para no perder cuál gana. En la v0.91 y la v0.92 eso se había
   resuelto repitiendo el CSS a mano en la maqueta, o sea acordándose.
2. **`espacios()` se medía sobre la vitrina.** Reportaba dos "pegados" que eran
   los rótulos y las celdas de la tira contra sus clones. Se arregló midiendo
   sobre la tira a tamaño real, antes de rearmar la ampliada, y marcando lo que
   agrega el andamio con `data-tira`.

**`mirar.mjs` usa `alinear` y `espacios` en cada corrida**, y eso es a propósito:
las maquetas son desechables, así que sin un uso fijo el ayudante se rompería
sin que se entere nadie. Imprime `cabecera de la vista`, con la tuerca contra la
"R" —la medición que en la v0.91 salió mal y mandó corregir 8 px que ya estaban
bien—. Hoy da **-0,25 px**. `tira()` no queda cubierto por eso: si se rompe, se
rompe con una maqueta delante y se arregla ahí.

### El arnés tuvo que aprender a abrir el menú

`mirar.mjs` tocaba las perillas con `pg.selectOption("#largoExp", …)` en 21
lugares, y adentro de la hoja escondida eso ya no es visible. Ahora hay un
ayudante `elegir(sel, valor)` que **abre el menú, elige y cierra**, que es el
camino de verdad: no es un rodeo del arnés, es lo que hace el usuario. Devuelve
el scroll a donde estaba, porque abrir el menú obliga a llevar la tuerca a la
vista y eso mueve la página, y cierra siempre: si quedara abierto, la captura
siguiente saldría con la hoja tapando media pantalla.

### Lo que queda para adentro del menú

- **Los juegos de piezas** (§4bis). La costura está puesta desde la v27 y no se
  hacía porque no existía dónde poner el selector. Ya existe.
- **La preferencia de "mostrar la mejor"** (§4bis), que hoy es un botón de
  acción y podría tener además su valor por defecto acá adentro.
- **El selector de cadencia NO va acá** (§4undecies): es alcance de los datos.

---

## 4duotrigies. Cuánto pensó la jugada (v0.93)

Un cuarto cuadrito en la fila de la jugada: **Pensó**, al lado de Mejor,
Pérdida y Caída. Es la segunda de las tres formas del tiempo de §7.8 —la
primera fue la columna Seg. de la v0.43— y **no costó plomería nueva**: `f.seg`
viaja en la fila desde entonces y no lo usaba nadie más que las tablas.

### Empezó como "el reloj en el tablero" y terminó en otro lado

Lo pidió así el usuario, y el recorrido vale más que el resultado porque explica
por qué el cuadrito está donde está. **Se dibujaron ocho ubicaciones alrededor
del tablero y las rechazó todas**, con un criterio consistente que recién al
final quedó dicho:

| tanda | qué se probó | por qué no |
|---|---|---|
| 1 | arriba y abajo del tablero; los dos juntos arriba; encima del tablero; en el renglón del rival | las dos primeras le sacan alto al tablero; la tercera tapa piezas —*"hacerlo menos opaco no lo resolvería"*—; la cuarta está lejos y comparte renglón con texto variable, que puede taparlo |
| 2 | la misma de arriba pero flaca; parada al costado; en el renglón de "Revisión"; solo el que movió | la parada hay que leerla ladeando la cabeza y queda a 0,0 px del tablero; la del título sigue estando lejos |

De ahí salió la restricción entera, que ninguna cumplía a la vez: **cerca del
tablero, sin costar alto, sin tapar piezas y sin compartir renglón con texto
variable.** Alrededor del tablero no sobra alto, y lo único que no cuesta alto o
está encima del tablero o está lejos.

**Lo destrabó el usuario replanteando el dato**, no el lugar: *"podríamos
explorar la posibilidad de ver cuánto tiempo se pensó la jugada, que en el fondo
es lo que uno quiere ver"*. Y si el dato es **cuánto pensó**, entonces es un
dato **de la jugada**, igual que la pérdida y la caída, y su lugar es la fila
donde ya viven los datos de la jugada. Ahí no pelea con ninguna de las cuatro
objeciones: **cero px de empuje, cero superposición, y el renglón ya existía.**

Es además el dato más honesto de los dos: el reloj dice *cuánto le quedaba*, que
depende de toda la partida anterior; esto dice *qué pasó en esta jugada*, que es
lo que se está mirando cuando uno está parado en ella.

**El reloj de los dos jugadores queda pendiente, no descartado.** Si alguna vez
se retoma, las dos formas que sobrevivieron son la flaca arriba y abajo del
tablero (14 px de empuje, alineada al borde VISIBLE del tablero) y la del
renglón de "Revisión" (cero px, pero lejos).

### La alineación al borde visible, que no es el del contenedor

Anotado porque va a volver: el `<div id="tablero">` mide **384** y el `<svg>` de
adentro **360**, centrado. O sea que alinear algo "a la derecha del tablero" con
el borde del contenedor lo deja **12 px afuera** del tablero que se ve. El
usuario lo marcó mirando la captura —*"quizás mejor alineados"*— y la medición
lo confirmó: el número caía en 398 y el tablero termina en 386.

### El formato: la décima solo cuando el dato la trae

Se dibujaron cuatro formas y el usuario eligió **`12.4s` cuando el reloj trae la
décima y `12s` cuando no**, sin espacio antes de la `s`. Sin espacio porque
`tiempoCorto()` ya existía y ya escribe así en la tira de jugadas: con espacio,
el mismo dato se vería de dos maneras en la misma pantalla.

**Por qué no siempre una décima**, que era lo que el usuario iba a elegir: la app
no MIDE el tiempo pensado, lo **resta** de dos relojes del PGN, así que la
décima existe solo si chess.com la escribió. Medido sobre `partida-reloj.pgn`
(10+0): los 36 relojes vienen al segundo entero y los 36 gastos salen enteros,
o sea que un formato con décima fija mostraría `12.0s` y `0.0s` siempre.
`normalizarPgn` documenta que chess.com también escribe `{[%clk 0:04:58.4]}`
—blitz, presumiblemente—, y **eso no está verificado contra un PGN del
usuario**: queda como el único cabo suelto, y se cierra el día que mande una
partida de blitz.

**El grid pasó a `auto-fit`** en vez de `repeat(3, …)`. La clase `.metricas` la
usan dos filas —la de la jugada, ahora de cuatro, y la cabecera del mes, de
tres— y con `auto-fit` cada una arma tantas columnas como hijos tenga, sin una
clase aparte ni el número escrito dos veces. **El mínimo tiene que ser un ancho
de verdad y no `0`**: con `minmax(0, 1fr)` auto-fit no puede contar cuántas
entran. Medido en cinco anchos —360, 412, 700, 1280 y 1900—: **cuatro columnas
en una sola fila en todos**, y 78,5 px cada una en el caso más angosto.

### En la compu ya estaba, y por eso no se tocó

La **lista de jugadas lateral** (§4duovicies) muestra los segundos de cada
jugada desde la v0.90, con esta misma `tiempoCorto`. O sea que en una compu el
dato ya se veía, y el cuadrito lo repite para la jugada parada.

**Se decidió dejarlo igual en las dos pantallas**, que es la parte de PC de esta
tanda: sacar la columna en pantalla ancha haría que la fila cambie de forma
según el ancho, y la lista puede estar scrolleada lejos de la jugada actual. Se
verificó mirando la vista ancha: los cuatro cuadritos entran, y el número del
cuadrito coincide con el de la fila resaltada de la lista. De paso quedó a la
vista que el `m:ss` funciona —`1:01`, `1:33`, `2:17` en la lista—, que en el
celular no se ve nunca con una partida de 10+0.

### Lo que queda pendiente de esto

**El `0s` de la primera jugada de cada lado es un artefacto, no un dato.**
chess.com escribe el reloj inicial intacto, así que la resta da cero aunque se
haya pensado; está medido en §4nonies contra `%timestamp`, que coincidió en 60
de 62 jugadas y falló justo en `1. e4` y `1... Nf6`. Lo honesto sería mostrar
`·` ahí, igual que cuando no hay reloj. **Se le ofreció al usuario y prefirió no
mezclarlo con esta tanda**, así que queda para una propia. **Hecho en la v1.11.1** ("·" en la planilla, "sin
medir" en el cuadrito).

---

## 4tretrigies. Las dos flechas que mentían (v0.94)

Dos de las tres fallas medidas en la v0.84 (§8) y una tercera que reportó el
usuario en esta tanda. **Las tres son lo mismo: una flecha dibujada sobre una
posición que no es la suya.** Ninguna era una decisión de diseño, así que no se
dibujó nada: se midieron las flechas por color antes y después, que es como se
habían medido en la v0.84.

### 1. La flecha verde no seguía a la posición que se estaba viendo

`pintarRevision` dibujaba `f.mejor` —la mejor de la jugada de la partida— y la
apagaba adentro de la variante. Las dos mitades estaban mal, y tapaban dos cosas
distintas:

- **Adentro de la variante no aparecía nunca la mejor**, que es justo lo que uno
  quiere ver ahí. Se apagaba a propósito y con un motivo bueno —dibujar la mejor
  de la posición ORIGINAL sobre una posición inventada es mentira— pero **el
  dato bueno ya lo teníamos**: cada jugada de la variante guarda su evaluación,
  y ahí viene la mejor de esa posición nueva.
- **Abriendo la prueba TOCANDO UNA PIEZA la verde se quedaba pegada.** La
  variante arranca de la posición de DESPUÉS (`desde0` es `IDX + 1`) y la verde
  seguía siendo la de `IDX`. Medido, con el tablero ya mostrando otra posición:

```
antes (v0.93)                        ahora (v0.94)
fuera        VERDE 120,204→78,162    fuera        VERDE 120,204→78,162
tocada       VERDE 120,204→78,162    tocada       VERDE  36,36 →78,36
adentro      (ninguna verde)         adentro      VERDE + VIOLETA
```

El arreglo es una línea de concepto: **la verde es `posicionVista().ev.mejor`**,
la mejor de la posición que se está viendo, y el azul es la jugada de la partida
que sale de esa misma posición. Con eso los dos casos se caen solos y el código
queda con UNA llamada a `dibujar` en vez de dos ramas.

**El cuadrito "Mejor" se fue con ella**, y no es un extra: nombra lo que dibuja
la flecha, así que si dijera la mejor de la partida mientras la verde muestra la
de la variante serían dos jugadas distintas a un dedo de distancia en la misma
pantalla. Traduce con `sanDeUci` sobre la posición de la que sale la jugada, que
**fuera de la variante NO es la que se está dibujando**: el tablero muestra la de
después y la mejor es de la de antes. Traducirla contra el FEN del tablero da
`a2a3` crudo en lugar de `a3`, y eso apareció en la primera medición.

**Y destapó un tercer caso, que existía desde siempre**: el motor contesta
`bestmove (none)` cuando no hay jugada —mate o ahogado— y eso se guardaba como
texto crudo, o sea que `(none)` viajaba como si fuera un UCI. Fuera de la
variante no se notaba nunca, porque la posición de la que sale una jugada
siempre tiene alguna; adentro, la variante sí puede terminar en mate, y ahí se
habría dibujado una flecha de la casilla `(n` a la `on`. Ahora se guarda `null`.
El cuadrito distingue los dos silencios: `…` mientras el motor piensa y `—`
cuando no hay jugada.

### 2. La flecha naranja del concepto se quedaba pegada

Reportado por el usuario: tocás un concepto de la explicación, te movés de
jugada o abrís una variante, y la flecha naranja sigue ahí señalando un tablero
que ya no existe. `irA` apagaba `RESALTA` desde la v0.69, **pero era UNO de los
caminos**: tocar una pieza abre la variante sin pasar por ahí.

Se arregló igual que con las marcas del usuario (v0.85) y por el mismo motivo:
**en vez de acordarse de apagarlo en cada camino, se guarda de qué jugada es y
se tira en `pintarRevision`**, que es por donde pasan todos. Un señalado
pertenece a la posición real de `IDX`; con una variante abierta el tablero
muestra otra cosa, así que no sobrevive.

Y con la forma "las dos tarjetas" del dial —la única que deja la tarjeta real a
la vista mientras se prueba— **las frases dejan de tocarse**: si se pudieran
tocar serían un botón que no hace nada, que es lo que el resto de la pantalla
evita desde la v0.64.

```
                       antes (v0.93)          ahora (v0.94)
concepto tocado        AZUL NARANJA           AZUL NARANJA
abriendo la variante   AZUL NARANJA           AZUL VERDE
```

### El motor de mentira tuvo que aprender una jugada

El falso contestaba `bestmove (none)` para **toda** posición inventada, a
propósito: inventar un UCI podía dar una jugada ilegal (§`falso.mjs`). Con eso
el arnés no podía dibujar nunca la flecha que esta versión vino a arreglar.

La salida es no inventar nada: **se expande un ply desde cada posición de la
partida** —que es exactamente donde cae la primera jugada de cualquier
variante— y se guarda una jugada legal de verdad para cada una. Son 86 KB de
tabla y un ply alcanza; dos serían decenas de miles de posiciones.

**Va en una tabla APARTE de la de la partida**, y eso no es prolijidad: la tabla
de la partida es también lo que decide si el motor demora, y la demora de la
v0.79 es lo único con lo que se puede mirar el tablero dibujado antes de que
conteste el motor.

---

## 5. Reglas de método — valen para cualquier número que muestre la app

Estas no son opiniones de estilo. Cada una viene de un error que ya se cometió.

1. **Todo porcentaje va con su denominador.** "La mayoría de mis errores salen
   de X" no significa nada sin saber qué porcentaje del juego transcurre en X.
   Las tablas muestran siempre casos y total, no solo el porcentaje.
2. **Toda tasa va con su margen, siempre y sin corte** (v0.50). No hay mínimo
   de jugadas: `18.2% (10–30)`. El ancho del paréntesis es el semáforo —"(7–14)"
   se lee firme y "(3–31)" se lee "no sé nada"— y eso es más información que
   cualquier binario. Ver §4terdecies.
   **Y esta regla es solo para TASAS.** Un porcentaje de composición —"de mis
   10 partidas, 3 fueron por tiempo"— no estima nada: el denominador es la
   población, no una muestra. Ahí no hay margen ni mínimo.
3. **Números de distinta profundidad no se comparan.** Ni entre sí ni con los
   que muestra chess.com. La profundidad va escrita en el encabezado de cada
   tabla. Lo mismo el modo de clasificación.
4. **Antes de reportar un porcentaje, decir qué cuenta como acierto.** Hay un
   error abierto de esto ahora mismo: ver la sección 7.
5. **Cuidado con los confundidores.** Contra rivales flojos la pérdida baja
   sola, porque las posiciones son más fáciles. No comparar entre jugadores de
   distinta fuerza sin decirlo.
6. **Nunca afirmar de memoria que una casilla está atacada o defendida.** Se
   verifica con código. Ya se dio por colgada una dama que defendía un peón.
7. **Cada mecanismo va con su contraste.** Saber que un mecanismo aparece en el
   24% de las jugadas malas no dice nada si también aparece en el 20% de las
   buenas.
8. **Las partidas con asistencia en vivo no miden juego propio** y no entran a
   ningún promedio. El entrenador de chess.com muestra la evaluación todo el
   tiempo, avisa cuando hay mate y deja rehacer jugadas. Se separan pero **no se
   borran**: los episodios sirven, porque el aviso funciona como control.
9. **Un solo juez por tabla.** Si una columna dice "había una buena captura"
   según una heurística de material y la de al lado dice "fue mala" según el
   motor, cuando discrepan sale una fila que leída textual no tiene sentido.
   Pasó, y la fila decía "había captura ganadora, la tomé, y fue mala".
   Verificar leyendo cada fila en voz alta como una frase.
10. **Antes de mostrar una tasa, preguntarse si no es circular.** Si el grupo
    está definido por "no jugó la mejor jugada del motor", que pierda
    evaluación no es un hallazgo, es la definición.
11. **Cuando dos filas pueden darse en la misma jugada, decirlo.** Si no, el
    mismo efecto se muestra dos veces con nombres distintos y parece que hay
    dos hallazgos.
12. **Ausencia de aviso no es lo mismo que ausencia del problema.** Si algo no
    se pudo calcular, decir que no se calculó; callarse deja al lector creyendo
    que se midió y dio cero.

---

## 6. Estado actual

Configuración por defecto: profundidad 16, 4 motores, Hash 16 MB, memoria
limpia, MultiPV 2, modo crítico.

**Rendimiento:** ~15 s por partida de 50 jugadas la primera vez, instantáneo
después. 50 partidas tardaron 700 s en el celu y 288 s en la PC, con la misma
configuración. El rendimiento se mide siempre contra el celu, que es donde de
verdad se usa; los 4 motores y el Hash 16 están elegidos para ese aparato. La
caché es IndexedDB, o sea **por dispositivo**: analizar en la PC no le ahorra
nada al celu.

**Dos modos de clasificación**, que cambian **solo las etiquetas**: la pérdida y
la mediana son idénticas en los dos.

- **crítico** — corta por centipeones perdidos (0,5 / 1 / 3). Señala los
  desplomes desde posición ganada.
- **amigable** — corta por puntos de victoria perdidos, como chess.com. La curva
  es casi plana en los extremos, así que un desplome de +10 a +6 casi no se
  castiga.

Una jugada grave en crítico y buena en amigable **es**, por construcción, un
desplome desde posición ganada. Eso podría ser un filtro y no está aprovechado.

### Las tablas del mes, y qué pregunta contesta cada una

| Tabla | Tipo | Pregunta |
|---|---|---|
| Resumen | recuento | cuántas jugadas de cada categoría, y el desglose que concilia con "Malas" |
| Cómo terminaron | reparto | por dónde se van las partidas; **abierta de fábrica desde la v0.146**, y con "Partida por partida" es el grupo de arriba, el que habla de partidas. Las de abajo van bajo el rótulo "Las jugadas malas" |
| Franjas de ventaja | tasa | desde cada nivel de ventaja, qué parte salió mal |
| Capturas | **reparto** | de las veces que había material a la vista, cuántas se vio |
| Mecanismos | **contraste** | cada mecanismo contra la tasa del resto de las jugadas |
| Por pieza / Por tramo | tasa | qué parte salió mal en cada grupo |

Tres formas distintas, y no son intercambiables:

- **tasa** (`tablaTasas`): columna **Tasa**, "qué parte de estas jugadas salió
  mal", **siempre con su margen** (§4terdecies). Lleva pegada la definición de
  jugada mala.
- **contraste** (`tablaContrastes`): igual, más **una referencia en la leyenda**
  —cuántas de todas tus jugadas salieron mal, con su denominador— contra la que
  se lee cada fila. Sin esa referencia un mecanismo no dice nada (§5.7). Avisa
  si dos filas se solapan. Hasta la v0.35 la referencia era una columna
  "% resto"; ver abajo por qué se fue.
- **reparto** (`tablaReparto`): las filas parten un mismo total y los
  porcentajes suman 100. No lleva la definición de jugada mala, porque sus
  porcentajes no son de jugadas malas; sí declara su denominador.

**Toda tasa pasa por `textoPct()`**, que le pone su margen. Hay una prueba que
falla si alguna tabla vuelve a calcularla por su cuenta — que es justo lo que le
había pasado a la tabla de franjas. *(Hasta la v0.47 la función era `pct()` y lo
que aplicaba era el mínimo de 30.)*

### Qué cuenta como jugada mala

Una sola definición: **pérdida de 3 peones o más**, igual en los dos modos. No
es lo mismo que la categoría "Error grave", y el resumen del mes lleva un
desglose calculado que dice a dónde fue cada jugada mala:

| Destino | Cuándo |
|---|---|
| Error grave | el caso normal |
| Omisión | además dejó pasar mate o material (desde la v0.134, el material solo si la pérdida no llega a grave) |
| Libro | es jugada de apertura |
| otra etiqueta | solo en modo amigable, donde la categoría se decide por puntos de victoria |

Y al revés: "Omisión" se lleva jugadas de pérdida menor a 3, que no son malas.

### El interruptor: el mes, o todo lo analizado

Mueve **todo el panel menos la lista de partidas**, que es del mes elegido
siempre porque sirve para abrir una partida y revisarla. Si el resumen mirara
un mes y las tablas de abajo un año, el desglose que concilia "Malas" con las
categorías dejaría de cerrar.

"Todo lo analizado" lo arma `barrerCache()`, **sin tocar el motor**:

1. Bajar el JSON de cada mes del usuario; ahí viene el `uuid` y el PGN.
2. Preguntarle a la caché por el `uuid`. Sin acierto, se ignora.
3. Solo las que aciertan se parsean y se derivan.

El orden importa: el costo escala con lo que analizaste, no con tu historial.
Parsear un PGN cuesta ~5,8 ms en PC, o sea ~10 s para 700 partidas en el celu.

De cada fila se guardan **solo diez campos** (`CAMPOS_FLACOS`). Se tiran fens,
evaluaciones, jugadas y PGN, que son para la pantalla de revisión. Un año de
filas flacas pesa 9 MB de JSON contra 35 MB del objeto entero.

**Cada fila lleva sus dos etiquetas** (`cats.critico` y `cats.amigable`). El
modo se usa en un solo lugar de `derivarFilas` y `categorizar()` es aritmética
—20.000 llamadas en 3 ms—, así que calcular las dos sale gratis y cambiar de
modo en "todo lo analizado" es instantáneo sin haber guardado las evaluaciones.

**Lo juntado se descarta** cuando cambia la profundidad o la configuración —son
parte de la clave de la caché— y cuando se analizan partidas nuevas.

Las partidas analizadas a **otra profundidad** no se mezclan, pero se cuentan y
el encabezado avisa que existen: si no, parecería que se perdieron.

### Qué es una buena captura

La decide **el motor**, no una heurística de material: hay una buena captura
cuando la mejor jugada del motor es una captura **y además** gana material. Las
dos condiciones — solo con la primera se llena de recapturas e intercambios que
se ven sí o sí.

Lo mismo vale para la categoría "Omisión" desde la v23. Y la omisión se dispara
por **no haber jugado esa captura**, no por no haber capturado nada: antes,
capturar otra cosa la tapaba.

**Con una excepción, desde la v0.52: tomar el mismo material con otra pieza.**
El endurecimiento de la v23 se había pasado de largo. Pedía la jugada EXACTA del
motor, así que una recaptura hecha con la pieza equivocada contaba como material
dejado pasar, y eso es falso: el material se cobró.

El caso que lo destapó es real y está en las pruebas. Tras `6...Qxd1+` hay
**exactamente dos jugadas legales y las dos comen la dama**: `Kxd1`, que es la
del motor, y `Nxd1`, que es la que se jugó. Salía "Omisión" con el cartel
*"había Kxd1, que ganaba 9"* —nueve puntos que en realidad se cobraron—, cuando
lo que costó elegir la otra fue **1,36**: el caballo de c3 deja de defender e4 y
entra `Nxe4`. O sea que la jugada era un **Error**, y como Error se etiqueta
ahora.

Se mira la **casilla de destino**, que es donde estaba el material, y vive en una
variable aparte, `tomoConOtra`. Aparte y no un `tomoBuena` más flojo, por el
canario: "La vi y la tomé" tiene que dar **cero** jugadas malas, y tomar con la
pieza equivocada sí puede perder. Por eso la tabla de capturas pasó de tres
situaciones a **cuatro**:

| Situación | Qué es |
|---|---|
| La vi y la tomé | se jugó la del motor — canario, va en cero |
| La tomé con otra pieza | mismo material, otra unidad — **no** es omisión |
| Tomé otra | se capturó en otra casilla |
| No capturé | no se capturó nada |

Solo las dos últimas cuentan como oportunidad perdida.

### Forzada: cuando no hubo decisión (v0.54)

Una jugada con **una sola jugada legal** no es buena ni mala: no la elegiste, te
tocó. Desde la v0.54 la revisión la muestra como **Forzada**, con flecha y color
neutro, en vez de "Mejor".

**No es una categoría, y eso es la mitad del diseño.** `FORZADA` vive fuera de
`CATEGORIAS` y fuera de `ORDEN` a propósito, y `forzada` no está en
`CAMPOS_FLACOS`. Contarla mentiría en las dos direcciones: sumaría "Mejor" que
no son mérito, y el denominador de las tasas incluiría jugadas donde no había
ninguna decisión que tomar. Las tablas siguen viendo la categoría de siempre; lo
único que cambia es lo que se lee mirando la partida.

Los **dos** lugares que dibujan una jugada —la tarjeta del veredicto y la tira
de jugadas— pasan por `presentar(f)`, que devuelve nombre, ícono y clave de
color. Es una función y no dos ramas sueltas porque si uno se olvida, la misma
jugada sale Forzada en un lado y Mejor en el otro; hay una prueba que lo fija.

En la tarjeta, una forzada **no muestra los números**: "pierde 0,00" invita a
juzgar algo que no se decidió.

`legales` ya se calculaba para la regla de Genial, así que el dato no cuesta
nada nuevo. Nota para calibrar expectativas: **en la partida de referencia hay
cero jugadas forzadas** —103 jugadas—, así que es una etiqueta rara. La captura
de chess.com que la mostró venía de su modo "Reintentar", explorando una
variante, no de la partida.

### El mate soltado y el dial "mate a la vista" (v0.53)

La omisión tenía un segundo agujero, y del lado opuesto: **un mate forzado
soltado no se marcaba nunca.**

La causa es que `categorizar` exigía las dos cosas —oportunidad Y pérdida de 1
peón o más—, y **la pérdida está saturada justo donde la omisión más importa**.
La evaluación se topea en 1000 cuando hay mate (`TOPE`, §"aBlancas"), así que
soltar un mate en 8 para quedar en +9,80 mueve la pérdida **0,20**. Nunca
llegaba al corte. La app veía el mate y hasta lo escribía en la señal —"había
mate forzado en 8"— y la etiqueta decía "Bien".

Ahora la oportunidad de mate no pasa por el corte de pérdida:

```js
if (d.oportunidad && (d.oportunidad.tipo === "mate" || x >= c.error)) return "omision";
```

La de material sigue pasando, y a propósito: material disponible que no costó
nada no es una omisión.

**Qué mate cuenta lo decide el usuario**, con el dial `mateVista`, que arranca
en 3. No es una perilla de medición sino la misma pregunta que "Modo" —qué tan
duro te juzga la app—, y por eso es suya: *un mate en 8 marcado como omisión a
570 de Elo no enseña nada, porque nadie a ese nivel lo iba a encontrar; un mate
en 2 soltado sí*. Sube a medida que el jugador mejora, o sea que funciona como
un dial de entrenamiento. Es además lo que impide que toda partida ganada se
llene de omisiones por mates de quince jugadas.

El dial se lee del DOM **fuera** del bloque de análisis, con `MATE_VISTA()`, y
entra a `derivarFilas` por parámetro: el bloque sigue siendo puro y probable en
node. Los siete llamados tienen que pasarlo, y hay una prueba que los cuenta,
porque uno olvidado se queda con el valor por defecto en silencio.

**Cambiarlo obliga a rebarrer "todo lo analizado"**, al revés que cambiar de
Modo. Las filas flacas llevan las dos etiquetas de Modo precalculadas pero no
llevan las evaluaciones, así que con otro corte no se pueden reetiquetar. El
barrido no toca el motor —lee la caché de evaluaciones y nada más—, así que se
paga en milisegundos y **la caché no se toca**: no hay que reanalizar nada.

Desde la v0.55 se rebarre **en el lugar**: mover un dial no es pedir cambiar de
vista, y antes te devolvía a "el mes seleccionado" sin que lo hubieras pedido
—lo que además hacía parecer que había que volver a analizar—. El barrido salió
a `juntarTodo()`, que usan los dos caminos que lo necesitan: elegir la fuente y
mover el dial. Una función y no dos copias, porque dos copias se desincronizan.

**Dónde nos separamos de chess.com a propósito:** ellos marcan Miss cuando el
mate se ALARGA (jugada 40 de la partida de referencia, de mate en 8 a mate en
13); nosotros exigimos que se pierda. Alargar un mate no cuesta la partida.

### Dar el mate no es soltarlo: `mate 0` (v0.60)

Reportado desde el celular, con la captura al lado: un **`40. Qxg7#` salía
"Omisión — había mate o material y se dejó pasar"**, con pérdida 0,00 y con
"MEJOR: la jugada" en el cuadrito. Leído en voz alta no cerraba, que es
exactamente el chequeo de la regla 9 de §5.

La causa era una comparación. El mate que le queda al rival se mira así:

```js
const sig = evs[i + 1].mate;              // el mate visto por EL QUE MUEVE DESPUÉS
if (!(sig !== null && sig !== undefined && sig <= 0)) oportunidad = { tipo: "mate", n: eMate };
```

`sig` viene del rival, así que si el mate sigue siendo mío él lo ve negativo.
**Pero cuando el mate se EJECUTA el motor dice `mate 0`**, que en UCI significa
"el que mueve ya está mateado" — o sea que el mate no se soltó, se dio. Con
`< 0` el cero caía del lado equivocado.

Lo llamativo, y por eso el `<=` va con un cartel al lado en el código: **el
resto de la app ya leía bien el `mate 0`**. `aBlancas` lo manda a −10000 para el
que mueve, que es lo correcto. Esta comparación era la única excepción.

De la misma tanda, la barra dejó de decir **"M0"**: es como lo dice el motor y
no como lo diría una persona. Ahora dice `mate`. Quién ganó ya lo dice la barra,
que en esa posición está llena de una sola punta.

### El mate EN CONTRA no existía (v0.60)

Toda la lógica de mate miraba `evs[i].mate > 0`, o sea **el mate a favor del que
mueve**. El que te hacen a vos no estaba en ningún lado, así que una jugada que
regala mate en 1 mostraba *"Error · Empeora la posición · la pieza movida queda
comible"* mientras la barra, tres centímetros más arriba, decía `−M1`.

Falla por el **mismo motivo** que el mate soltado, y es su espejo: la evaluación
está topeada en 1000, así que caer de −8,16 a mate da **1,84** y no llega al
corte de 3 de "Error grave". El corte está saturado justo donde el aviso más
importa.

**Por ahora es SOLO una señal y no toca la categoría**, por decisión del
usuario: cambiar la etiqueta movería los conteos de todas las tablas y de lo
acumulado, y eso se decide con la app en la mano. La señal no mueve ningún
número; solo deja de callarse, que es la regla 12 de §5.

```js
if (teMatan && !yaTeMataban) senales.push(`permite mate forzado en ${mateDespues}`);
```

**"No lo había antes" es necesario**, y es la misma decisión que la del mate
estirado: si ya te estaban matando, permitirlo de nuevo no es un hallazgo. Como
la condición pide que el mate *aparezca*, la señal se dispara **una vez**, en la
jugada que lo crea, y no en todas las que siguen. Sin eso una partida perdida se
llenaría del mismo cartel repetido.

**No pasa por `MATE_A_LA_VISTA` a propósito:** ese dial dice qué tan duro te
juzga la app, y esto no juzga nada, describe.

*(La discusión de si además tiene que cambiar la categoría quedó abierta, y el
usuario la ve como parte de "los textos de las categorías son genéricos" (§8):
`senales` es justo la materia prima de esa tarea.)*

### Cómo termina la partida: el remate (v0.61)

Con la partida terminada la barra mostraba `mate` o `+0.00`, que es la
evaluación de una posición que ya no se juega. Ahora muestra **el resultado**
—`1-0`, `0-1` o `Tablas`— y se llena **entera** del color del que ganó, o
partida al medio en tablas.

**Se llama "Tablas" y no "½-½", y costó una versión.** El `½-½` de la v0.61 se
puso sin dibujarlo: el glifo `½` es diminuto a los **9,5 px** del número de la
barra y se leía apretado. Se dibujaron las seis formas al tamaño real —`½-½`,
`Tablas`, `Empate`, `=`, `½`, `½ – ½`— y el usuario eligió mirándolas. Rompe la
simetría con `1-0` y `0-1` a propósito: esos dos se leen y `½-½` no.

`remateEnTablero` devuelve una **clave** (`"1-0"`, `"0-1"`, `"tablas"`) y el
texto vive en `TEXTO_REMATE`. Eso es lo que hizo que cambiarlo fuera una línea
en vez de una cacería, y hay una prueba que lo fija.

**La línea que decide cuándo se pisa la evaluación es de fondo, no cosmética:
solo cuando la partida terminó EN EL TABLERO.** Ahí no hay evaluación que
perder — el `mate 0` del mate y el `cp 0` del ahogado no son la opinión del
motor sobre la posición, son la regla del juego, así que "1-0" no tapa nada. En
cambio un abandono o una perdida por tiempo terminan en una posición **viva**, y
ahí el −8,16 sí dice algo —qué tan perdido estabas— que "0-1" taparía. Esas no
se tocan.

**El tope de la barra se saltea a propósito.** El `Math.max(2, Math.min(98, …))`
existe para que la barra nunca se vea vacía: con la evaluación en su máximo
queda siempre una astilla del otro color, y esa astilla dice *"todavía se
juega"*. Con la partida terminada eso es mentira, así que el remate va derecho a
100, 0 o 50.

**`remateEnTablero` no es `desenlace`.** La segunda vive en el bloque de tablas,
sale de las cabeceras del PGN y contesta "cómo terminó" para el mes. Esta mira
el FEN y contesta si la posición está terminada, que es otra pregunta.

**Se calcula solo en la última fila**, y no en todas: una posición terminal corta
la partida, así que ninguna otra puede serlo. Evita duplicar el `new Chess()` por
fila que ya paga `legales`, que en el barrido de un año se cuenta por cientos de
miles.

**Qué caza y qué no.** Del FEN pelado salen el mate, el ahogado, el material
insuficiente y la regla de las 50 jugadas —el contador va en el propio FEN—.
**No sale la triple repetición**, que está en la historia de la partida y no en
la posición: chess.js la mira sobre las jugadas jugadas y acá se arranca de una
posición suelta. Unas tablas por repetición o por acuerdo siguen mostrando la
evaluación, igual que un abandono. Hay una prueba que fija la limitación, para
que sea una decisión escrita y no una sorpresa.

### El mate forzado también llena la barra (v0.62)

Lo propuso el usuario para *"que quede visual que la partida se le escapó al que
tenía el mate"*, y al dibujarlo apareció un argumento más fuerte que ese.

**Un mate en 5 y un +9,90 pintaban casi la misma barra: 97,5% contra 97,2%.**
La evaluación se topea en 1000 (`TOPE`), así que arriba de todo se aplasta. Es
**la misma saturación** que obligó a inventar "Omisión" en la v0.53 —soltar un
mate movía la pérdida 0,20 y nunca llegaba al corte—, solo que en la barra y sin
que nadie la hubiera mirado. Llenarla entera **desatura lo único que la escala
no puede expresar**, así que no es una decisión estética: es la misma corrección
aplicada en otro lugar.

Y hace visible lo que el usuario quería: la barra estaba llena, el mate se
soltó, y se despega.

**El argumento en contra, anotado para no rediscutirlo:** el tope de 2 y 98
existe justo para que quede la astilla que dice "todavía se juega", y con un
mate forzado la partida efectivamente sigue y se puede soltar. Pesa menos porque
el número sigue diciendo `M5`, y porque **ver que se escapó es más útil que que
te recuerden que se puede escapar**.

**LA CURVA NO SE TOCA, y es decisión y no olvido.** Tiene la misma saturación,
pero ahí el borde es donde la línea se hace invisible: se dibujaría pegada al
marco y se dejaría de ver la forma. El mismo criterio da distinto resultado
porque el dibujo es distinto.

Los tres llenados viven juntos en `llenadoBarra`, que es puro y por eso se
prueba en node sin un DOM. El orden importa: **el remate le gana al mate
forzado**, porque la última jugada de un mate tiene las dos cosas y lo que
corresponde mostrar es el resultado.

### Cómo terminó, también cuando NO terminó en el tablero (v0.63)

Un abandono o una perdida por tiempo terminan con la posición **viva**, así que
`remateEnTablero` no las ve y la barra muestra la evaluación —con razón, ese
−8,16 dice qué tan perdido estabas—. Pero **nada decía que la partida había
terminado**. Ese era el agujero.

Se llena en dos lugares, y contestan preguntas distintas:

| dónde | qué dice | cuándo se ve |
|---|---|---|
| **cabecera**, al lado del rival | `1-0`, `0-1` o `Tablas` | siempre, en cualquier jugada |
| **cierre de la tira de jugadas** | `1-0 · abandono · 40 jugadas` | al llegar al final |

**`comoTermino` no es `remateEnTablero` ni `desenlace`.** La primera mira el FEN
y solo sabe de mate, ahogado, material insuficiente y 50 jugadas. `desenlace`
contesta desde el lado del usuario para contar el mes ("Perdí por abandono").
Esta sale del encabezado `Result` y del JSON de chess.com, y devuelve el
resultado **en notación y sin lado**, porque se muestra al lado del nombre del
rival y no adentro de una frase.

**El motivo lo escribe siempre el que no ganó** —chess.com le pone "win" al
ganador y el detalle al otro—, y en tablas ninguno ganó y los dos lo traen, así
que mirar al blanco alcanza. Es la regla de `motivoDesenlace` pero **sin
necesitar de qué lado jugaba el usuario**: un PGN pegado no lo sabe, y aun así
el resultado se puede mostrar. Sin `meta` no hay motivo y el cierre queda en
`1-0 · 40 jugadas`; sin `Result` no aparece nada, porque callarse es mejor que
inventar.

**El cierre cuenta jugadas de ajedrez y no filas.** `filas.length` son medias
jugadas: en la partida de prueba da 36 cuando en ajedrez son 18. Sale del `n` de
la última fila, que es el mismo número que muestra la tarjeta.

**La lista baja hasta el fondo en la última jugada, y sin eso el cierre NO SE VE
NUNCA.** El scroll de siempre deja la jugada elegida pegada al fondo del
recuadro, y el cierre queda justo abajo, fuera de vista — o sea invisible
exactamente en la única jugada donde importa. Se descubrió mirándolo.

#### El contador "jugada N de M" se fue

Contaba **medias jugadas**, así que la misma posición tenía dos números en la
misma pantalla: la tarjeta decía `18… Kg8` y el contador `36 de 36`.

Y lo que hacía —ubicarte en la partida— lo hacen mejor las dos cosas que ya
están: la **tarjeta**, que da la jugada en el idioma del ajedrez, y la **raya
del "estás acá" de la curva**, que la da en proporción. Al sacarlo queda **un
solo sistema de numeración** en toda la vista.

Se probó acortarlo antes de sacarlo (`1/79`, `1 de 79`, apilado con la palabra
abajo) y ahí apareció el argumento que decidió: **`1-0  36/36` se lee como dos
resultados**, dos pares de números pegados del mismo peso. La palabra "jugada"
estaba haciendo de separador, así que el contador solo convivía con el resultado
siendo largo, que era justo lo que se quería evitar.

#### El nombre del rival cede, el resultado no

El nombre de chess.com puede tener 25 caracteres, así que la cabecera pasó a
tres celdas: el nombre se recorta con puntos suspensivos y el resultado nunca.
Medido sobre 30 combinaciones de nombre y resultado: **0 envuelven**. Sin eso,
un rival de nombre largo parte el renglón y empuja el tablero hacia abajo.

#### El motivo no aparecía, y por qué el arnés no lo vio (v0.63.1)

Reportado por el usuario apenas se publicó: **el motivo no se veía nunca**.

Hay **tres caminos** hasta la revisión y el motivo solo funcionaba en uno:

| camino | ¿llega el JSON del mes? |
|---|---|
| Analizar el mes → elegir de la lista del mes | **sí**, ese camino pega `r.meta = g` por su cuenta |
| Elegir una partida → "Analizar la partida" | **no** — y es el que se usa |
| PGN pegado | no, y no puede: el motivo no está en el PGN |

`analizarPartida` recibe un PGN suelto, así que no sabe ni tiene por qué saber
del JSON. El arreglo es una global, `ELEGIDA_META`, que se guarda al elegir de
la lista y se engancha al resultado; se limpia en los dos lugares donde deja de
haber partida elegida, o una partida pegada heredaría el motivo de la anterior.

**Por qué el arnés no lo agarró, que es la parte que importa.** Entraba
**pegando el PGN**, que es exactamente el único camino donde el motivo no existe
ni tiene que existir. O sea que probaba el caso donde la ausencia es correcta y
nunca tocaba el caso donde era un bug.

Desde la v0.63.1 el arnés **falsea la API de chess.com** —el listado de meses y
el JSON del mes, armados a partir del propio PGN de prueba— y entra **por la
lista**, como el usuario. Con eso recorre el camino de verdad. Además imprime en
texto lo que dicen la cabecera y el cierre:

```
cabecera: "vs MewoneX (601)" "1-0"
cierre:   "1-0 · abandono · 18 jugadas"
```

**Regla que sale de acá:** cuando hay más de un camino hasta la misma pantalla,
el arnés tiene que recorrer **el que usa el usuario**, no el más fácil de
programar. El PGN pegado se eligió porque ahorraba simular la API, y ese atajo
escondió el bug.

#### Dos pendientes que quedaron abiertos acá

- **Dónde tiene que vivir "cómo terminó".** El cierre de la tira solo se ve al
  llegar al final de la lista, y el largo que muestra —"40 jugadas"— repite el
  número que la propia lista tiene un renglón más arriba. Lo marcó el usuario:
  *"si el listado ya cierra con 40, y esto se ve recién al final del listado, no
  me cierra"*. Se publicó igual para no frenar, pero la ubicación está por
  decidirse.
- **`regla de 50 jugadas · 61 jugadas`.** Cuando el motivo es ese, la palabra
  "jugadas" aparece dos veces en el renglón **con dos significados distintos**:
  el largo de la regla y el largo de la partida. Se dibujaron cuatro salidas
  —callar el largo en ese caso, acortar el motivo, reescribirlo como "sin comer
  ni mover peón", o dejarlo— y se dejó como está por ahora. La de callar el
  largo es la que no fuerza nada: no toca el vocabulario que comparte la tabla
  del mes ni inventa un segundo nombre para lo mismo.

## 7. Trabajo acordado, en orden

### LO PRIMERO AL RETOMAR (cortado en la v0.84)

Quedó una tanda a medio hacer, y esto es la lista con la que se sigue. **El
usuario de PC eligió las trece ideas que se le ofrecieron**, y una con nombre
propio: *"ver cuánto tiempo pensaste cada jugada: fundamental"*, que ya está.

**Hechas: 13 de 13** (v0.80 a v0.90, §4duovicies a §4trigies)

| | |
|---|---|
| ✅ | Los combos ya no salen blancos sobre blanco |
| ✅ | La tira se arrastra con el mouse y se mueve con la rueda |
| ✅ | La lista de jugadas vuelve, en una segunda columna |
| ✅ | El tablero crece en PC, limitado por el alto |
| ✅ | El tiempo pensado, en las dos formas de la lista |
| ✅ | Previa al pasar el mouse, rueda sobre el tablero, tecla `n`, y las primeras reglas `:hover` |
| ✅ | Arrastrar la pieza |
| ✅ | Flechas y casillas con el botón derecho |
| ✅ | La barra de evaluación vertical por defecto en PC |
| ✅ | Las piezas comidas al costado del tablero |
| ✅ | El gráfico de la partida a lo ancho de las dos columnas |
| ✅ | La segunda y tercera mejor del motor, al lado del tablero |
| ✅ | Tablero más grande corriendo la tarjeta al costado (tres columnas) |

**La tanda está cerrada: las trece.** Lo de PC se hizo de corrido, sin dibujar y
mostrar antes, porque el usuario lo pidió así —*"no voy a revisar nada de lo que
sea solo PC"*—. **La regla de §10 sigue en pie para todo lo que se vea en el
celular**: eso se dibuja y se espera el ok, siempre. Lo que la reemplazó acá fue
la comparación byte a byte de las 28 capturas de celular en cada versión, que es
lo que prueba que nada de PC se filtró.

**Y las tres anotaciones del usuario**, ya medidas y diagnosticadas en la
sesión de la v0.84 (los números están en §8):

- ~~**En la variante no aparece la mejor jugada**, y de yapa la flecha verde que
  se dibuja al abrir la prueba tocando una pieza **es de la posición
  equivocada**.~~ **HECHAS las dos en la v0.94**, con el mismo arreglo, y está
  contado en §4tretrigies.
- **La tarjeta se achica al probar y el tablero salta 78 px**, justo mientras se
  intenta encadenar la jugada siguiente.
- ~~**La partida tarda en aparecer en el listado.**~~ **BORRADA por el usuario**
  en la v0.95: *"este olvidate, borralo"*. Nunca llegó a hacerse el test de 30
  segundos que decidía si era el CDN de chess.com o nuestro, y él prefirió sacar
  el pendiente antes que arrastrarlo. En su lugar dejó otro, más ambicioso, que
  está abajo en §8: **que la app sincronice y analice sola**.

**Cómo se trabajó esta tanda, que conviene repetir:** cada cambio con su
captura mirada de verdad, `npm run mirar` con la pasada ancha, y **la
comparación byte a byte de las 30 capturas de celular contra las de la v0.79**,
que es lo que prueba que nada de PC se filtró al celular.


### Hecho (v18 a v25)

Los cinco arreglos de la lista original están cerrados. Cada uno tiene su
commit y su prueba de regresión:

1. Sacar la tabla "Por color" — era ruido (v18).
2. Sacar el mecanismo "casilla atacada por un peón" — caso particular de "dejé
   comible la pieza que moví" (v19).
3. Las filas "no" de mecanismos pasan a columna (v19).
4. Decir en cada leyenda qué cuenta como jugada mala, y conciliar los totales
   con un desglose calculado (v20).
5. Franjas de ventaja respeta el mínimo de 30 — armaba su propio HTML (v20).

Y además, no previsto: el juez de las capturas (v22), el mismo juez para
"Omisión" (v23), la tabla de capturas de tasa a reparto (v24), el recorte de
columnas en el celu (v21) y el aviso de solapamiento (v25).

### Funcionalidad, lo que sigue

El interruptor "el mes seleccionado" / "todo lo analizado" está hecho (v26); se
describe en §6.

7. **Comparar dos jugadores.** Historial cara a cara y precisión de los dos,
   solo sobre las partidas entre ellos. Los datos ya están: las partidas se
   descargan enteras y la precisión se calcula para ambos lados.

8. **Estadísticas que tomen el tiempo en cuenta.** Pedido por el usuario.
   **HECHA la primera de las tres, en la v0.43** —"dónde se va el reloj", la
   columna Seg.— y con ella toda la plomería: `leerCadencia`,
   `segundosPensados`, el `seg` en la fila y en las filas flacas. Ver §4nonies.
   **Faltan las otras dos** (el apuro y cuánto pensaste) y, del mismo pedido,
   "la jugada larga que no sirvió". El bucle que calcula el gasto ya tiene
   `restan`, que es lo que necesita el apuro; no se emite hasta que haya algo
   que lo use. Lo que sigue vale como registro de por dónde se empezó:
   **Los datos están y se comprobó**: 14 de las 15 partidas del mes 2026-09 traen
   `[%clk 0:05:00]` en el PGN (la que no, es la única *daily*), y chess.js ya
   los parsea —`get_comments()` los devuelve por FEN—, así que **no hace falta
   escribir un lector**. El tiempo por jugada sale de restar relojes
   consecutivos y sumar el incremento del `TimeControl`.

   Son **tres formas distintas** y conviene no mezclarlas:
   - **Cuánto pensaste esa jugada**: tasas por tramo de segundos gastados.
   - **Cuánto te quedaba en el reloj**: la pregunta del apuro. Es otra cosa y
     probablemente más accionable.
   - **Como apoyo**: una columna de segundos medianos en las tablas que ya
     existen (por pieza, por tramo, por franja). Contesta "dónde se me va el
     reloj" sin inventar tablas ni cortes, y es la única de las tres que no
     tiene el problema de abajo.

   **Dos advertencias, cualquiera de las dos invalida el resultado:**
   - **No se pueden mezclar cadencias.** Diez segundos en un 5+0 es muchísimo y
     en un 10+0 no tanto. Ese mes tenía 12 blitz, 2 rapid y 1 daily sin reloj:
     un tramo "menos de 3 segundos" que las mezcle no significa nada. Es el
     mismo problema de denominadores que sacó la columna "% resto". Hay que
     declarar la cadencia o partir por ella.
   - **Hay confundidor**, el mismo de siempre: se piensa más en las posiciones
     difíciles. Si sale que "las jugadas que más pensé salen peor", puede ser
     que pensar de más haga mal, o que las difíciles sean difíciles. Se separa
     estratificando, igual que en §8.

9. **ELO estimado a partir de la precisión** contra el rating de los rivales.
   Cuidado: el rating de chess.com es inestable y contra rivales flojos la
   precisión sube sola. Mostrar siempre el rango y la cantidad de partidas,
   nunca un número solo.

### Estética

**Desde el 5-nov la estética la manda `DISENO.md` §1** (el sistema de diseño,
A · Noche) y el orden lo da `HOJA-DE-RUTA.md`, etapa 1. En la **v0.95.2** las
variables del sistema se cargaron en `:root` sin usar; la **v0.96** aplica la
primera pantalla, **entrada y listado**, y con ella lo global: la app va
**siempre en oscuro** (`color-scheme: dark`, se sacó la media query de claro),
la página lleva `--fondo`/`--texto`, y `--linea`, `--tenue`, `--c-grave` y
`--c-omision` pasaron a sus valores nuevos (se ve en toda la app). El `button`
global pasó a relleno `--elevada` sin borde y radio 10; `#analizar` es el único
principal (acento); campos y selects, `--elevada` con `--borde-campo`; foco con
contorno de acento; la lista, sobre `--superficie` con la fila elegida marcada
con una barra de acento. Revisión, mes y ajustes siguen pendientes de su
pantalla (etapa 1 de la hoja de ruta). La prueba del `option` ahora pide los
colores de la paleta y no los de sistema.

**v0.97, la vista de la jugada (Revisión), en el celu.** Lo que cambió y por qué:

- **El tablero de fábrica es "Noche"** (las casillas de A) y no madera, que
  sigue elegible. **La clave de `localStorage` pasó de `tema` a `tablero`**:
  hasta la v0.96 `aplicarTema` guardaba el tema en cada carga, elegido o no,
  así que todos los teléfonos tienen `madera` escrito y no se puede saber quién
  la eligió. Se hereda lo viejo solo si no era madera. El `:root` arranca con
  las casillas de A para que no haya parpadeo antes del JS.
- **Barra horizontal y curva** en `--eval-blancas` / `--eval-negras` (§1.9 de
  `DISENO.md`): se fueron `#f0ece2` y `#2b2b2b`, también del "estás acá", del
  halo de la raya y del aro del punto. El número de la barra horizontal sube a
  11 (el mínimo); el de la vertical, que es de la compu, sigue en 9,5/8 porque
  es lo que entra en 36 px (§4sexvicies).
- **La tarjeta** va sobre `--superficie`, radio 12, borde de categoría de 3 px
  (era 5), título 16 con interlineado 1,4 para que su renglón mida lo mismo.
- **Violeta de lo inventado: dos.** `#6a1b9a` sobre el fondo da 1,8:1 y en la
  tira no se leía; como texto y borde va `--inventada` `#b48ce0` (6,1). La
  flecha del tablero sigue con el viejo, que sobre las casillas se ve. El
  chequeo nuevo prohíbe `#6a1b9a` en el CSS. El ámbar de "señala" pasó a
  `--senal`, mismo valor.
- **Tira y variante** a 12,5 (leyenda), y la elegida suma el subrayado de 2 px
  de acento de §1.6 encima del fondo de su categoría: el fondo dice qué fue, el
  subrayado dice dónde estás. `medirTira()` reacomoda solo (lo midió `mirar`:
  el chevron sigue al centro de la N).
- **Cuadritos** sobre `--superficie`, radio 10, etiqueta 11/600; el encendido
  usa el acento. **Conmutador** Partida/Mes a 40 de alto, 14/600, el elegido
  subrayado de acento.
- **Medido** a 412×760, contra las capturas de la v0.96: la curva y los
  cuadritos quedan en el mismo renglón, la tira se corre un píxel; la pantalla
  no creció.
- **Coordenadas del tablero** en `--tenue` y a 11,2 unidades, que a 360 CSS
  son los 11 px del mínimo (lo pidió el revisor).
- **No se tocó**: las flechas del tablero (§1.10 de `DISENO.md`, pendiente).

**v0.97.1, lo mismo en la compu**, en su commit: lista lateral y panel de
alternativas sobre `--superficie` con radio 12 y la letra en la escala (14 la
lista, 12,5 lo tenue, 11 pérdida y reloj); la jugada elegida en la lista con
el mismo subrayado de acento. **Las piezas comidas van sobre una pastilla de
`--casilla-clara`** (§1.9): el negro de Cburnett daba 1,3:1 sobre el fondo; la
pastilla mide lo que las piezas y no el renglón de cinco. **El hover de los
botones** ahora aclara sobre `--elevada`: el de antes los rellenaba de
transparente y desde la v0.96 eso los oscurecía. Las capturas del celu quedaron
idénticas al byte contra la v0.97.

**v0.98, la vista del mes y sus tablas.** Todas las tablas (`.tw`, también la
del resumen de la partida y la del banco) van en tarjeta: `--superficie`, borde
`--linea`, radio 12, 12 de aire en las puntas de cada fila y sin raya en la
última. La letra de las tablas pasa de 13,5 a 14 y los subtítulos de columna a
11; con eso "Dejé comible la pieza que moví" corta en dos renglones, y ninguna
tabla desborda a 412 (lo midió la maqueta: `scrollWidth` contra `clientWidth`).
Los títulos de sección plegable bajan a 14/600 con el chevron en `--tenue`; el
marcador de precisión y mediana del resumen va como los cuadritos (superficie,
radio 10, número a 22). Los dos `select` del mes pasan a `.chico`, que era lo
que el revisor había marcado.

**Los `h2` pasan a 18 en toda la app** (§1.4), no solo en el mes: la entrada y
el resumen también. El de "Revisión" va con interlineado 1,25 para que su
renglón siga midiendo 22,5 y la vista de la jugada no baje, y **la tuerca pasó
de `translateY(-0.5px)` a `-2.25px`**: con el título más grande la mayúscula
quedó más arriba, y `mirar` (`tuercaContraLaR`) volvió a dar 0. **El mes no
tiene capturas en `mirar`**: se miró con una maqueta descartable que abre el
mes con la partida de prueba. Del revisor: las celdas de las tablas se
alinean **por la base** (con el rango abajo del porcentaje, los demás números
caían 7 px), los selects del mes a 36 de alto y 12 de separación, y el
marcador del resumen con radio 12 y relleno 8/12.

**v0.99, lo que contestó Juan.** Las **tablas vuelven a ir sueltas**, sin
tarjeta: le *"quedaron raras"* (`DISENO.md` §2). Se quedan la letra de 14, la
alineación por la base y los subtítulos de 11; se van el fondo, el borde, el
radio y el aire de 12 en las puntas. Y **las cuatro flechas de la app llevan un
aro de `--fondo`** (1,5 de cada lado, en un `<g>` con la opacidad ,8 para que
línea y bolita no se sumen donde se pisan): la verde de la mejor se perdía
sobre la casilla oscura de A. Lo eligió él entre aro y cambiar el color.

**v0.100: el aro duró una versión.** La bolita de la punta (radio 8,5) tapaba
la cabeza de la pieza de destino y a Juan *"no le copa"*; mandó capturas de
cómo dibuja chess.com. Ahora `poligonoFlecha()` (al lado de `svgMarcas`) dibuja
**un solo polígono** semitransparente (`FLECHA_OPACIDAD` ,7): cola de 9, punta
triangular de 2,2 veces la cola y 15 de largo que termina en el centro del
destino, cola que arranca a un cuarto de casilla del origen. Un solo polígono y
no línea más triángulo porque con transparencia lo que se pisa se suma y queda
una franja más oscura.

**v0.101, las tres respuestas de Juan.** La flecha de la mejor pasa a
`#43c94a` (variable `--f-mejor`, junto a `--f-jugada`): se eligió mirando
cuatro verdes sobre la flecha corta a8-b8, que es la que cae entera sobre
casillas oscuras. La del caballo queda recta. **Las marcas del botón derecho
usan `poligonoFlecha`** con `--marca` y la misma opacidad: hasta acá eran
línea más triángulo y su forma era lo que las distinguía (§4quinvicies); ahora
las distingue el color, como en chess.com.

**v0.102.** El verde de la v0.101 le resultó **chillón**: queda `#3a8f44`,
elegido entre cinco dibujados sobre la misma jugada (los claros no chillones
se funden con el oliva de A; se leen los oscuros). Y **la separación entre
tablas del mes**, que *"se sentía rara"*: eran dos rayas paralelas a 12 px, la
de la última fila y la de la sección siguiente. Ahora la tabla de una sección
termina sin raya y con 16 de aire, y la primera y la última columna van sin
relleno afuera (y el título de la sección sin sus 2 px), así la tabla, el
título y la leyenda arrancan en la misma vertical. **Lección para mostrar
tablas**: se muestran las de abajo del mes, que son las que comparten forma;
la del resumen tiene símbolos y es la excepción. Juan las aprobó así, igual
que el verde. **Las marcas del botón derecho siguen en `--marca`**: era una
duda de PC y desde el 6-nov las de PC las cierra el revisor (`DISENO.md` §2),
que ya las había medido legibles; el naranja de chess.com no sirve acá porque
el ámbar ya es `--senal`.

**v0.103, la hoja de ajustes** (la última pantalla de la etapa 1). Pasa de
`Canvas` —el color de sistema, casi igual al fondo— a `--superficie` con
`--texto`, radio 12 arriba, `--sombra-flota` y 16 a los costados. El velo de
atrás es la variable nueva `--velo` (negro al 55%, era 45). El tirador va en
`--borde-campo`, porque `--linea` sobre la superficie no se veía. Título al
`h2` de 18, grupos en leyenda con 16 de aire entre uno y otro, filas a 14, y
**los selects a 44** (son campos, §1.7; lo pidió el revisor), con 12 de select
a select. "Listo" es chico, 36. La hoja pasó de 456 a 476 px de 760. **`mirar`
saca ahora `ajustes.png`**, la hoja abierta en el celu, y mide sus espacios; las
otras 44 del celu quedaron idénticas al byte. Lo decidido está en `DISENO.md`
§1.10.

**v0.104, el repaso final del revisor** (cierra la etapa 1). Lo que quedaba
desparejo entre pantallas:
- **Todos los campos a 44** (`input` que no sea casilla y `select`), con la
  misma flecha dibujada: había 33, 40, 42 y 44 según la pantalla y `#meses`
  traía la del navegador. `.chico` en un select ya solo pone la letra en 14.
  La entrada crece unos píxeles; la vista de la jugada no tiene campos.
- **El botón chico a 36** (medía 33). Los 3 px los pagan los seis márgenes de
  10 de la vista de la jugada, que pasan a 8 (`.revcab`, `.evalh`,
  `.veredicto`, `svg.tab`, `.tira`, `.curva`): medido a 412×760, la fila
  Mejor/Girar/Pintar termina en 733 y antes en 739. La prueba de "la barra y
  la tarjeta no quedan pegadas" acepta `var(--e-2)`.
- **Letra**: `.revcab` y el pie a 12,5, el ícono de la tarjeta a 18 con
  interlineado 1.
- **Movimiento**: las cinco transiciones usan las duraciones y la curva del
  sistema, y hay `prefers-reduced-motion` que las pone en 0 (§1.8).
- **La raya y la línea de la curva** en `--tenue` y no `#8a8578` escrito en el
  JS.
- **No se aplicó**: sacarle el círculo a la tuerca (§1.7 dice "ícono sin
  relleno") porque ese círculo lo eligió Juan en la v0.91; ni pasar el violeta
  de la flecha de la prueba a `:root`, porque la prueba de la v0.97 prohíbe
  `#6a1b9a` en el CSS a propósito, para que nadie lo use como texto.

**v0.105 [PC], el número de la barra vertical** (lo dejó el repaso). Estaba
a 9,5 y el mínimo del sistema es 11 (§1.4); los números largos bajaban a 8.
Ahora va siempre a `--t-minimo`, y lo que no entra se **acorta en vez de
achicarse**: `textoBarra()`, al lado de `textoEval()`, deja un decimal de 10
para arriba ("+10.0") y ninguno de 100 para arriba ("-100"). Medido en
Chromium a 11 negrita: "+9.99" y "+10.0" ocupan 31,4 de los 36 de la barra,
"+10.00" 38,5 —no entra—, "-M12" 31,6 y "Tablas" 35,4. La horizontal y la
tarjeta siguen con dos decimales: tienen lugar. `mirar` informa la letra de
la barra (`letra: "11px"` en los dos casos). Las capturas del celu, idénticas
al byte; cambian `ancho-alternativas`, `ancho-comidas`, `ancho-eval-barra` y
`tres-barra`, que son las de la barra vertical.
**Y la barra ancha pasa de 36 a 40**: lo encontró el revisor. Tiene 1 de borde
por lado, así que adentro quedan 34, no 36, y "Tablas" (la partida que termina
en tablas) se cortaba 0,7 de cada lado sin avisar. Con 40 quedan 38 y "Tablas"
tiene el mismo aire que "+10.0". En compu el tablero no cambia (lo limita el
alto: 360, 496 y 569 a 1000, 1280 y 1500, igual con 36 que con 40); en el celu
solo si se elige la barra, y le saca 4 (340 → 336). Además `#capMes` pasa a 4
de "Cómo se leen estos números" (eran 2, fuera de la escala).

**`mirar` saca ahora el Mes** (`mes.png`, la cabecera, y `mes-seccion.png`,
la primera sección abierta), en el celu, e imprime alto y posición de sus dos
selects. Hasta acá ninguna captura lo mostraba —la v0.98 lo miró con una
maqueta descartable— y por eso los campos de 44 de la v0.104 llegaron ahí sin
que nadie los viera. Analiza el mes de la API falsa (una partida, ya en la
caché) y va al final, antes de las recargas: las capturas de antes quedan
iguales al byte. Medido: los dos selects a 44, en la misma fila.

**v0.106, la fila de abajo de la vista de la jugada** (lavado de cara, la
primera vez con variantes). Juan: los cuadritos y los botones *"medio raros…
no siento que sea cuestión de agrandar o ajustar"*. Eran dos filas sin
columnas en común: cuatro cuadritos de 90 y tres botones de 134, 108 y 115. Se
dibujaron cuatro con `tira()`: A tres columnas iguales, B barra segmentada, C
ícono y palabra corta, D la misma grilla de cuatro. **Eligió el revisor la D,
con ajustes**: `.acciones` es `repeat(4, 1fr)` con el mismo 8, "Siempre la
mejor" ocupa dos columnas (abajo de Mejor y Pérdida) y "Girar" y "Rival" una
cada uno; medido, los bordes caen al píxel sobre los de los cuadritos. Lo que
arrastró la forma:
- **El estado va por color, no por palabra**: "Pintar solo las mías" (~135)
  no entra en una columna de 90. Prendido es `.prendido` —borde de acento y
  fondo al 14%, lo mismo que el cuadrito encendido— más `aria-pressed`.
  "Girar" no se prende: es una acción y el tablero ya muestra cómo está.
- **"Mostrar la mejor" pasó a "Siempre la mejor"**: el revisor marcó que el
  cuadrito Mejor (vistazo de esta jugada, `verDeUnaVez`) y el botón
  (`VER_MEJOR`, sigue en todas) no hacen lo mismo, y con el botón justo abajo
  la palabra tiene que decir la diferencia.
- **"Pintar las dos" pasó a "Rival"**, con el texto entero en `title` y
  `aria-label`: "Las del rival" mide 79 y no entra; "Las dos" no dice las dos
  qué.
- **Sin íconos**: el botón chico de §1.7 es texto. *(Cambió en la v0.113,
  abajo.)*
- La fila pasa a 8 de los cuadritos (eran 6, fuera de la escala): a 412×760
  termina en 735 y no en 733.
B se descartó además porque un control segmentado dice "elegí uno de tres" y
son tres interruptores sueltos.

**v0.113, dónde viven las preferencias del tablero** (lavado de cara, con
variantes; revisor, v0.106). "Siempre la mejor", "Girar" y "Rival" son ajustes
de cómo se ve el tablero metidos entre los datos de la jugada. Se dibujaron con
`pantallas()`: **A** la misma fila con ícono y texto, **B** pastillas al pie del
tablero (empujaba tira, curva y cuadritos 43 px y los dejaba a 4 del borde),
**C** Girar como ícono solo en el canal derecho del tablero y los otros dos a la
hoja de ajustes (acortaba 44), **D** Girar como en C y la fila con dos. **Eligió
el revisor la A**: lo que Juan usa sigue a un toque (C lo manda a la hoja: dos
toques y un select); Juan pidió ícono y texto *"sobre todo en la de rotar"*
(`DISENO.md` §2) y en C y D Girar quedaba sin texto; y el canal entre el tablero
y el borde mide 25 px, o sea que ahí no entra un toque de 48 y además lo
comparte con el chevrón ›. Lo que quedó:
- **Íconos de 18** dibujados en línea: la flecha de la mejor en `--f-mejor`
  —el mismo verde de la flecha que pinta, así el botón dice qué hace—, dos
  flechas en círculo para girar y un círculo mitad lleno ("los dos bandos")
  para rival. Ícono y texto a 6, centrados.
- **La fila no crece**: el ícono lleva `margin: -2px 0`; sin eso sumaba 4 px.
  Medido, termina donde terminaba.
- **Por debajo de 360 de ancho el ícono se esconde**: a 320 "Siempre la mejor"
  con ícono no entra en 142 y el botón se partía en dos renglones (56 de alto).
- El estado prendido no cambia (borde de acento y fondo al 14%).

**v0.114, cada botón donde lo pide cuánto se usa** (Juan, al ver la v0.113).
La tanda de la v0.113 decidió por lugar y por toque, pero **nadie preguntó
cada cuánto se toca cada botón**, y eso era lo que decidía. Juan: Girar se usa
al arrancar la partida, para verla del lado que interesa, y después casi nunca;
"Siempre la mejor" la va cambiando; "Rival" no sabe cuánto le aporta. Se pidió
además un análisis de usabilidad a un agente aparte, sin contarle lo elegido
(llegó a lo mismo en lo de fondo, y propuso Girar en la tuerca; Juan lo frenó
por lo mismo: lo quiere a mano al arrancar). Quedó la idea de Juan:
- **Girar, al costado del tablero, solo al arrancar**: `#btnGirarTab`, 34×44,
  pegado a la fila 1 del lado de afuera de las casillas, a 2 de ellas. **El
  celu de Juan mide ~386 CSS de ancho**, y costó tres versiones saberlo: la
  v0.114 pedía 412 y la v0.115 pedía 400 (calculada mal, con 16 de margen), y en
  las dos Girar le caía en la fila. Medido en su captura de la v0.115 con los
  **14 de margen de la tarjeta** como regla, todo encaja: 386 de ancho, tablero
  de 360, ~28 de las casillas al borde. **v0.116**: si sobra lugar, 30 de ancho
  y 3 hasta el borde; si no, una **pestaña pegada al borde de la pantalla**,
  redondeada solo del lado del tablero, de lo que haya (mínimo 24: a 386 mide
  26). Entra desde 360; el toque se estira con un `::after` hasta el
  borde de la pantalla y a 48 de alto. Se ve mientras la jugada es de libro y como mínimo en las
  cuatro primeras (`JUGADAS_GIRAR`), y nunca adentro de una variante. La
  posición la calcula `ubicarGirar()` con la escala del SVG, y un
  `ResizeObserver` sobre `.revtab` (no sobre `#tablero`, que mide 360 en casi
  cualquier ancho y no avisaba al girar el celu) la rehace cuando el tablero
  aparece —la Partida se pinta escondida y ahí el SVG mide 0— o se mueve.
- **Cuando el canal no alcanza** —en el celu, por debajo de 412: a 320 el
  botón terminaba en 331, y de 400 a 411 se salía o tocaba el borde (lo midió
  el revisor; desde la v0.116, solo si no entra ni la pestaña de 24)—
  `ubicarGirar()` pone `body.girarEnFila`; ahí y **en la compu** (≥1110, donde al costado van las comidas)
  Girar sigue en la fila, `#btnGirar`. El bloque de la compu va escrito
  `@media (width >= 1110px)` para no ser "el primero de 1110" que buscan las
  pruebas.
- **Rival se mudó a la hoja**: "Jugadas del rival: atenuadas / pintadas"
  (`#verRival`), en "Cómo se ve la partida".
- **Rival y Siempre la mejor se guardan** (`verRival`, `siempreMejor` en
  `localStorage`); hasta acá se apagaban en cada carga.
- **"Siempre la mejor" queda sola, en dos columnas** (abajo de Mejor y
  Pérdida). A todo el ancho se llevaba demasiado protagonismo (Juan); revisarla
  quedó en la hoja de ruta.

**v0.117, el cuadrito Mejor es el interruptor** (lavado de cara, con
variantes; Juan, v0.114: "Siempre la mejor" sola en su fila era el botón más
grande de la pantalla para una preferencia). Se dibujaron cuatro sobre la app:
A, el botón a una columna bajo Mejor con "Siempre" (no ahorra la fila); B, una
chinche de 16 en la esquina del cuadrito (glifo a descifrar, y su toque de 48
pisa el del cuadrito); C, el cuadrito mismo como interruptor; D, la preferencia
a la hoja (dos toques para algo que Juan "va cambiando"). **El revisor eligió
la C**: eran dos controles para una sola pregunta, y el cuadrito encendido que
no respondía era un botón muerto que parecía vivo. Lo que quedó:
- `#btnMejor` y `MEJOR_EN` (el vistazo de una jugada, `verDeUnaVez`) se
  fueron. Tocar el cuadrito (`alternarMejor`) prende y apaga `VER_MEJOR`, que se
  sigue guardando en `siempreMejor`. **Se perdió el vistazo de una sola
  jugada**: la mejor igual está escrita en el cuadrito y en el veredicto. Va a
  Juan como duda; la vuelta atrás sería la D.
- `.activo` sigue a la **preferencia**, no a si hay flecha: en una jugada que ya
  era la mejor no hay flecha, pero el interruptor está puesto y se tiene que
  ver. Con `aria-pressed`. Y el cuadrito grisado (`.inerte`) **responde igual**:
  si no, con la preferencia puesta no se podía apagar parado ahí. Por eso el
  grisado va **solo en el valor** (`.inerte .va`, 50 %) y no en el cuadrito
  entero, con cursor de mano: un control que se ve apagado y responde miente
  (revisor, v0.117).
- Una flechita de 10 al lado de "MEJOR" dice que se toca; prendido, rótulo en
  `--acento` y flechita en `--f-mejor`; apagado, las dos tenues. El rótulo no
  va en el verde de la flecha porque a 11 px no llega a 4,5:1. Márgenes
  negativos para no agrandar el renglón; centrada en la mayúscula a 0,5 px
  (medido con `Range` y canvas). Entra a 386 y a 412.
- El cuadrito mide 51,5 de alto: el toque de 48 ya estaba.
- `.acciones` no se dibuja en el celu (quedaba vacía); vuelve con
  `body.girarEnFila` y en la compu, donde queda Girar solo, en la primera
  columna, bajo Mejor. La página del celu se acorta 44.

**v1.0.7, "queda sin defender" solo si antes tenía defensa** (revisor de
ajedrez, pasada del 22-nov; Arreglos). En
`r1bqk1nr/pppp1ppp/8/4n3/2BQP3/8/PPP2PPP/RNB1K2R b`, Nc6 decía "El peón de g7
queda sin defender": no tenía defensores antes ni después; lo nuevo era que
el caballo dejaba de tapar la diagonal de la dama. `observarJugada` mira
ahora, en las `nuevas` con motivo `sinDefensa`, si en la posición de antes
tenían algún defensor (con la misma regla del rey de `enPeligro`). Si no
tenían: `destapada` cuando la línea de algún atacante pasa por la casilla de
donde salió la pieza (o por el peón comido al paso), y la tarjeta dice
"Destapa tu peón de g7: queda a tiro de la dama."; si no, `sinDefensaAntes`,
y la frase neutra "Tu peón de d4 queda a tiro de un caballo." (el atacante
es el `por` de siempre, con `PIEZA_UN`). El revisor de ajedrez frenó la
primera vuelta, sin la línea: Be2 en `4k3/8/2n5/1B6/3P4/8/8/6K1 w` suelta la
clavada del caballo de c6 y decía "Destapa", cuando no se abrió ninguna
línea. Y en la segunda vuelta: con "Destapa" el atacante que se nombra es
el de la línea y no el más barato (Bd3 en `4k3/8/2n5/rB2P3/8/8/8/7K w`
destapa la torre de a5 y suelta el caballo de c6: "a tiro de una torre").
**`npm run frases` dice ahora cada jugada dos veces**, como buena y
como error con un peón de pérdida: hasta acá iba sin pérdida y ninguna frase
de la jugada mala podía salir (la primera versión de este párrafo lo leyó
como "no sale en las partidas"). Con la pasada nueva cambian 6 de 4.624:
Nc6, Ng6, Ng4 y Nxc4 en la posición del ítem y b3 y b4 en
`r1b1k1nr/pppp1pQp/2n2q2/8/2B1P3/8/PPP2PPP/RNB1K2R w` ("Destapa tu torre
de a1"), las seis verificadas con chess.js.

**Sin versión (25-nov), dos pruebas que no probaban lo que decían** (revisor
de código, 18-nov; último paso de la limpieza antes de partir). La de las tres
salidas de Ajustes buscaba `tecla === "Escape"`, que está en tres lugares
(Ajustes, la prueba y la marcada): ahora busca el renglón entero que cierra
Ajustes. La de las 64 casillas buscaba `data-sq="`, que también llevan las
marcas de la explicación: ahora busca el `data-sq="${sq}"` del tablero.
Comprobado al revés: borrando esos dos renglones de `index.html`, las dos
fallan (antes seguían en verde). Solo cambian las pruebas: la versión no sube.

**v1.0.8, fuera dos funciones que nadie llamaba** (revisor de código, 25-nov;
prevención de `APRENDIZAJES.md`, causa G). `entregaMaterial` (reemplazada por
`enPeligro` en la v0.134, la sostenía una prueba que solo pedía que
existiera) y `atacadaPor` (el uso pasó a `atacantesDe`). Y un chequeo
estático nuevo, el **6bis**: toda función de nivel superior de `index.html`
tiene que aparecer al menos una vez más fuera de los comentarios (llamada o
pasada como valor). Nació en rojo con las dos adentro y quedó verde sin
ellas. Interno: nada que se vea.

**v1.7.2, los ceros del Resumen de vuelta** (Juan, 28-nov: *"no me gusta
que se oculten los 0"*). La tabla de la pestaña Resumen muestra las diez
categorías otra vez; lo que no entra a 1366 lo dice el fundido. Y la v1.7
entera no le copó (*"se trató de amontonar todo"*): queda como está hasta
el ítem nuevo de la hoja, "La Partida de la compu, con componentes de
compu", que va primero en la etapa (`DISENO.md` §2 y §3).

**v1.8, la Partida de la compu con componentes de compu** (Juan, 28-nov,
sobre la v1.7; la A del revisor entre tres, solo compu). Variantes a 1000,
1280, 1366 y 1920: A "una pieza" (tarjeta y cuadritos fundidos), B "coach"
(como la revisión de chess.com, los datos en un renglón de texto) y C
"comentario" (como el análisis de lichess, la explicación adentro de la
planilla bajo la jugada). **C se descartó** porque al pasar jugadas con ← →
el comentario salta de fila y la planilla cambia de forma en cada jugada
(§2, v0.172), se pisa con la variante adentro de la planilla (v0.171) y con
la pestaña Resumen la explicación desaparece; B, porque un número en un
renglón de texto cuesta más encontrarlo que en su celda. Lo que quedó:
- **La cabecera de la jugada es una sola pieza**: `#veredicto`, la fila de
  `.metricas` (sin cajas, con divisores) y, si se piden, las tres mejores
  (`#alts`, que `ubicarAlts` muda adentro de `.pabajo` detrás de los datos;
  abajo de la curva, si bajan, sigue como antes). El borde de la categoría
  corre por todo con `--colCat`, que pone `pintarRevision`. "Tres mejores"
  es un botón de 32 en el renglón del título (área `alts` de la grilla de
  `#veredicto`). **Pedirlas es un modo** (`ALT_MODO`, `tablero.js`): el
  botón pasa a "Ocultar" (`aria-pressed`, fondo del acento), al pasar
  jugadas siguen abiertas y la que falta se pide sola, con las filas
  fantasma mientras tanto; la lista mide siempre tres filas (92.25 px: una
  jugada forzada trae una sola). Medido pasando seis jugadas: el pie no se
  mueve. Antes se cerraban solas en la jugada siguiente. Mismo alto en error, libro e inicial (en la inicial
  las cuatro celdas con "—"; los "—" y "sin reloj" en tenue, clase `vacio`).
  Con una variante abierta todo queda como antes (`:has(#prueba.oculto)`).
- **La planilla con encabezado** (`#cabPl`, afuera de la lista que
  scrollea, en la misma grilla): 32 | 96 | 56 | 16 de aire | 96 | 56, y lo
  que sobra a la derecha (§1.12). Sin reloj en toda la partida
  (`.lateral.sinReloj`), sin columnas de tiempo ni "·". Medido con `Range`:
  cada encabezado cae al píxel sobre su columna a 1366 y 1920.
- `mirar` pasa por el hueco entre las dos mitades del renglón cuando no hay
  columna de tiempo (la prueba de la previa sobre los segundos, v0.141).
- `mirar` suma tres medidas contra la causa, en toda pantalla de monitor:
  encabezados corridos de su columna (toda `<table>` con thead y toda
  grilla con `data-encabeza`), columnas de puro relleno ("·", "—") y una
  pieza partida (dos cajas vecinas con el mismo borde de color, con hueco
  o radio en la unión); y prende, fotografía y apaga todo `[aria-pressed]`
  a la vista, como ya hacía con las pestañas (capturas
  `ancho-<w>-partida-btnAlts` y `-tileMejor`). Las tres probadas al revés.
  El renglón "modo mejores" mide que el modo no cambie el alto.
- En las capturas, 15...Kg8 (forzada) muestra Pérdida 5.33: es el motor de
  mentira de las pruebas, que arma la curva jugada por jugada; con
  Stockfish una forzada no pierde.

**v1.8.1, el al paso que Stockfish no cuenta** (revisor de ajedrez, v1.1.2;
Arreglos). `limpiarFen` deja la casilla de al paso solo con la condición de
`Position::set` de Stockfish: la casilla y la de origen del doble paso
vacías, el peón que avanzó en su lugar y un peón del que mueve que pueda
comer. En `4k3/4p3/8/3Pp3/8/8/8/4K3 w - e6`, con e7 ocupada, chess.js
ofrecía dxe6 y Stockfish no. Verificado contra el `d` del Stockfish del repo
en cinco FEN (blancas y negras, con y sin comedor, con el origen ocupado):
dan lo mismo. Ojo: Stockfish 18 deja la casilla aunque comer al paso deje
al rey en jaque (`8/8/8/K2Pp2r/8/8/8/4k3 w - e6`), y `limpiarFen` también.

**v1.8.2, la planilla sin encabezados** (Juan, 28-nov: *"no me copan las
cabeceras en la lista de jugadas, creo que son redundantes"*). Se fue
`#cabPl`; las columnas fijas de la v1.8 quedan. La A le gustó, la C le
pareció espantosa, y la regla de "una variante sale de lichess o
chess.com" se aflojó en `TAREA-NOCTURNA.md` (paso 3): las copias literales
dejaron al revisor casi obligado a elegir la A. La medida de encabezados
de `mirar` sigue para toda tabla con thead y toda grilla con
`data-encabeza`. Anotados en Relleno, para más adelante: el tiempo por
jugada como gráfico y el reloj chiquito al lado de las comidas en la
compu (`DISENO.md` §2).

**v1.10 [PC], navegar como en una app de escritorio** (etapa "La compu,
hecha para la compu"; la C del revisor de UX entre tres, con ajustes). A,
el camino en un renglón chico arriba del título, sumaba alto en una Partida
que ya no entra a 1366×657 y en el Mes apilaba tres cabeceras (lo que Juan
sacó en la v0.109); B, una barra de 48 arriba con los módulos como pestañas
y sin riel, le sacaba ~48 al tablero y rearmaba el inicio y Posiciones.
Lo que quedó: **el riel está también en la Partida, Estadísticas y Armar**,
en el mismo lugar que en el inicio (`conRiel` en `mostrarVista`; desde 1000
con mouse), marcando el módulo de donde se vino (Posiciones si la Partida
viene de una posición), y **el "‹" pasa a camino** (`pintarCamino`): en la
Partida, los eslabones en tenue antes del título ("Análisis ›
MewoneX 601 · Ganada", "Análisis › Estadísticas › …", "Posiciones › …"); en
Armar, "Posiciones › Armar posición"; en el Mes, en el rótulo chico
("Análisis › ESTADÍSTICAS": en la fila del selector empujaba la cadencia a
otro renglón). El eslabón del padre toca el "‹" escondido de su pantalla
—hace exactamente lo mismo, con el scroll y el mes guardados, y en Armar
sigue "volviendo sin cambiar la posición"— y su globito dice "Volver a X
(Alt+←)", el atajo del navegador, que es el mismo `history.back`; los de
más arriba navegan como el riel. **El mes no es eslabón** (el ítem decía
"Análisis › Octubre › vs MewoneX"): es un filtro del inicio, no un nivel, y
"Análisis" y "Octubre" habrían llevado al mismo lugar. La Partida descuenta
los 104 del riel en `--ladoTab` (`--riel`) y en `ubicarCurva`; a 1366×768
el tablero queda del mismo tamaño (manda el alto) y a 1000 baja ~100. Armar
descuenta el riel en su `--ladoTab` (a 1000 se salía 72 de costado). El
título de la Partida y el de Armar quedan al ras de las casillas
(medido con un `Range` a 1000, 1366 y 1920, con la evaluación vertical y
horizontal): en la Partida se esconde también el `<h2>` vacío del "‹", que
sumaba el `gap` de 10, y en Armar el título corre los 15/366 del margen de
coordenadas del SVG. Los eslabones heredan mayúsculas y espaciado (en el
rótulo del Mes, "ANÁLISIS › ESTADÍSTICAS") y se subrayan al pasar el mouse.
`mirar`: la medida vieja "la Partida no tiene riel" pasa a "tiene riel,
camino y no ‹, con 24 o más de aire, en cada tamaño de compu", y vuelve con
el eslabón en la compu y con el "‹" en el celu (`atras`). El celu, idéntico
al byte salvo el renglón de la versión.

**v1.11 [PC], pasar jugadas con lo que tiene la compu** (etapa "La compu,
hecha para la compu"; la A del revisor de UX entre tres). B, las flechas a
la derecha de las pestañas Jugadas | Resumen, se leían como "pasar de
pestaña" con el Resumen elegido; C, al pie del panel con la jugada en el
medio y un "Atajos ?" a la vista, repetía el título de la tarjeta y dejaba
siempre a la vista algo de una vez. Lo que quedó: **una barra bajo el
tablero** (`#barraCtl`, en `.revtab`), en el renglón de las comidas,
con principio, ‹, ›, final, un separador y girar: botones de 36×32, solo
ícono, sin fondo hasta el hover, cada uno con su atajo en el título
("Anterior (←)", "Final (Fin)", "Girar el tablero (f)"). `ubicarGirar` la
ubica: el dibujo de girar termina en el borde de las casillas, como la
pastilla de las comidas arranca en el otro. Reemplaza en la compu a los ‹ ›
de 44 al pie de la planilla (`.lateral > .tira`, escondida salvo con la
variante en la tira) y al Girar suelto (`#btnGirarTab`), así la planilla
toma el alto entero. ‹ › se prenden y apagan como los de la tira;
principio y final, además, se apagan con una línea probada (saltan por la
partida y se la llevarían puesta sin aviso, como las flechas hasta la
v0.143). **Teclas**: Inicio y Fin pasan a andar desde cualquier lado de la
Partida, no solo con el foco en la planilla; `f` gira; `?` abre el menú de
la tuerca con **los atajos al pie** ("Atajos de teclado": la tecla en una
pastilla en la columna de las etiquetas y lo que hace en la de las
pastillas), y `?` otra vez, Esc o un clic afuera lo cierran. Solo con
la Partida a la vista y desde su tuerca (`.conAtajos`, que pone
`verAjustes`): desde la del inicio prometían teclas que ahí no hacen nada
(revisor). El revisor
proponía un panel propio colgado de la tuerca; quedó como grupo del mismo
menú, que ya cuelga de ahí, se cierra igual y deja los atajos a la vista
para quien busca opciones, sin una hoja más con su Tab y su Esc. En el celu
no se dibujan ni la barra ni los atajos. `mirar`: el botón de pasar que mide
es el que se ve; principio y final cuentan como íconos universales; foto
`ancho-*-atajos` con OJO si los atajos no entran o `?` no cierra, y OJO si
la barra no se apaga en las puntas. Y `atajosQueAndan`: con cualquier menú
abierto lee las teclas de toda ayuda `.atajos` a la vista, cierra y manda
cada una (desde donde está, el principio y el final): OJO si ninguna
cambia el tablero, el título o la vista. Probada con el error de vuelta. **Se acepta** que §1.12 diga "los
controles abajo" del panel: la A los pone bajo el tablero; el texto se
propone cambiar en el resumen, no de noche (es el sistema de diseño).

**Sin versión: el tablero de la hoja** (7-dic, día). Juan preguntó con qué
podía ver él solo el estado de la hoja de ruta: no había nada más que el
archivo en GitHub, el resumen de la mañana o preguntarle a una sesión. Se
armó **`tablero.html`**, en la raíz, servido por GitHub Pages al lado de la
app: lee `HOJA-DE-RUTA.md` y `HOJA-DE-RUTA-HECHO.md` en vivo (`fetch` sin
caché), así que se actualiza solo con cada push y no hay nada que mantener.
- **Una primera versión se tiró.** Copiaba la visual de la app (sus colores,
  listas que se despliegan, el renglón de Estado arriba) y Juan la frenó:
  *"esa pantalla es inmirable… se basa mucho en la visual de la app, y no
  tiene que hacerlo: es otra app distinta. es un visualizador de estados.
  algo así como un jira"*. Eligió la 1 de tres (tablero por columnas; las
  otras eran carriles por épica y una tabla tipo backlog), *"con identidad
  visual propia, no la del analizador"* (`DISENO.md`, §2).
- **Cómo es.** Columnas según dónde vive cada ítem: En curso (la etapa, con
  el primero marcado "Sigue"), Arreglos, Relleno, Espera a Juan, Más
  adelante (las etapas que siguen) y Hecho (las últimas 20 con versión, de
  la hoja y de lo hecho, de la más nueva a la más vieja). Las tandas no son
  tarjetas: son **épicas**, etiquetas en las tarjetas que nombran y chips de
  filtro arriba, junto con [PC]/[celu] (sacados del título), de dónde salió
  (el primer paréntesis: Juan, Rev. ajedrez, Rev. UX…) y una búsqueda. Tocar
  una tarjeta abre el detalle (panel al costado en la compu, hoja de abajo
  en el celu, un `<dialog>`); "Resumen" muestra el renglón de Estado. En el
  celu cada columna es una pestaña y se pasa deslizando (`scroll-snap`).
- **Identidad propia.** Oscuro azulado, denso, tarjetas con sombra corta;
  su paleta vive en su `:root`. Los cuatro colores de tipo (etapa
  `#4f8cff`, arreglo `#ec6a4f`, relleno `#1fa08a`, espera `#d064c8`)
  pasaron el validador de dataviz contra la tarjeta en todos los pares (luz,
  croma, daltonismo, visión normal, contraste); antes se descartaron tres
  juegos (violeta contra índigo, ámbar contra coral). Más adelante y Hecho,
  en neutro. Nada de esto es el sistema de la app y el revisor no lo juzga
  contra `DISENO.md` §1.
- **`leer-hoja.js`** lee la hoja en secciones, grupos, viñetas y párrafos;
  `menciones` y `nombra` son las del chequeo de ayer, y `estaticos` lee la
  hoja con esto, para que lo que el tablero muestra y lo que la prueba
  controla no se desfasen. Lee también los títulos sin negrita (hasta los
  dos puntos o el paréntesis), y con eso el chequeo de ayer encontró una
  mención más que se le escapaba: un ítem de Relleno decía que "Armar una
  posición a mano" era lo que seguía en la etapa 4, hecho en la v1.4.
- **Las pruebas.** `estaticos`: "el tablero encuentra en la hoja lo que
  muestra" (las cinco secciones, la fecha del Estado, alguna tanda abierta,
  algo hecho con versión), así que renombrar "## Arreglos" no lo deja vacío
  en silencio. `mirar`: el tablero a 386, 412 y 1366 (lee, la página no
  scrollea de costado, ninguna columna vacía, deslizar mueve la pestaña, no
  recorta ni aplasta, 40 de toque en el celu), con capturas `tablero`,
  `tablero-detalle`, `tablero-arreglos` y `ancho-1366-tablero`.
- **`aplastados()`, nueva en `tira.mjs`.** Los títulos de las tarjetas
  salieron con 0 de alto en la columna de Arreglos: la lista es una columna
  flexible y las tarjetas se achicaban cuando no entraban (`flex: none` lo
  arregla). Se vio en la captura y no en la medida, porque `recortados` solo
  mira lo que no entra de costado: `aplastados` es todo texto visible cuya
  caja mide menos que un renglón. Probada con el error de vuelta.
- **El revisor de UX** (veredicto: corregir; diez puntos, todos
  aplicados): la hoja del detalle se estiraba al 88 % del alto aunque el
  texto fuera corto (el `dialog` modal es fijo con `inset: 0`: ahora
  `inset: auto 0 0`); a 1366 no entraban las columnas (Hecho no se veía:
  `minmax(200px, 1fr)`) ni se alcanzaban los filtros con el mouse (fila
  con la barra escondida: en la compu se parte en renglones); la épica iba
  con el color de la columna (el mismo nombre en dos colores: ahora en
  neutro, y "Sueltos", que es "sin tanda", filtra pero no se pinta); "Hecho
  20" parecía el total (ahora "20+" y una nota al pie de la columna); el
  subtítulo del celu cortaba "estado al…" (dos renglones); al filtrar, si
  la columna a la vista queda vacía, se va a la primera con tarjetas, y la
  pestaña que da 0 se apaga; la nota ("a prueba con Juan") ya no lleva la
  caja de [PC]/[celu]; el origen "Juan" dice "pidió Juan", que se confundía
  con la columna Espera a Juan; las pestañas llevan el punto de color; y
  44 de toque en las pestañas y la ×. Las dos causas, con medida general en
  `tira.mjs`: `hojaDeMas()` (una hoja que sube desde abajo más alta que lo
  que tiene, causa A) y `trabados()` (una caja con la barra escondida que
  en la compu deja contenido fuera del alcance del mouse, causa C), las dos
  en el bloque del tablero de `mirar` y probadas con la versión anterior.

**Sin versión: la prioridad desde el tablero** (10-dic, día). Juan: *"¿hay
forma de cambiar fácilmente de prioridad las cosas, desde la página de
tablero?"*. La prioridad es el orden de la hoja (la noche toma el primer
ítem abierto de la etapa en curso y el primero de Arreglos), así que
cambiarla es reescribir `HOJA-DE-RUTA.md`, y el tablero solo leía.
- **Cómo escribe.** Con la API de contenidos de GitHub y una clave fina de
  Juan (solo este repositorio, Contents en lectura y escritura), guardada en
  `localStorage.tableroClave` de su navegador. Cada movimiento lee la hoja
  recién de GitHub (no de Pages, que tarda un minuto), la mueve con
  `moverEnHoja` y la escribe con el `sha` que leyó: si alguien pusheó en el
  medio, GitHub contesta 409 y se rehace, hasta tres veces. Es un commit a
  `main` con el autor de la clave, "Hoja: «…» sube un lugar de Arreglos
  (desde el tablero)". Deshacer escribe la hoja de antes con el `sha` del
  commit propio: si otro cambió algo después, no pisa y lo dice. Sin clave
  no hay ni un botón (la dirección es pública); la ficha ofrece "Conectá el
  tablero", que explica cómo sacar la clave y la prueba antes de guardarla
  (`permissions.push`).
- **Qué mueve.** Ítems de En curso, Arreglos, Relleno y Más adelante: al
  principio, subir y bajar **dentro de la lista que muestra el tablero**
  (`listaDe`: misma columna y mismo grupo), y "Mover a…" (plegado): En
  curso al final, Arreglos y Relleno al principio (se movió por algo), una
  etapa de Más adelante al final. Y las etapas de Más adelante: tocando su
  título en esa columna se abre su ficha con al principio, subir y bajar.
  **No mueve**: lo que espera a Juan (sacarlo es contestar), lo hecho, las
  tandas (nombran ítems dentro de un texto) ni **cuál es la etapa en
  curso** (es frenar lo que se está haciendo: por chat).
- **Mover es cortar y pegar renglones.** `leerHoja` ahora guarda `desde` y
  `fin` de cada ítem y de cada sección (`fin` sin los blancos ni el `---`
  del final). Dentro de una lista se mueven los ítems y **lo que hay entre
  ellos queda en su lugar** (los ítems a veces van separados por un blanco y
  a veces no, y en el medio puede haber un tachado): así subir y bajar
  dejan la hoja idéntica, y la prueba lo exige con cada ítem de la hoja de
  verdad (150 idas y vueltas). Entre columnas, se va con el blanco que lo
  separaba del vecino y llega con el aire que usa la lista de destino. Las
  etapas se rearman como un tramo, una detrás de otra con un blanco.
- **El renglón de Estado.** `estaticos` exige que su `sigue "…"` sea el
  primer ítem abierto de la etapa en curso; si un movimiento cambia ese
  primero, `moverEnHoja` lo cambia también ahí (las comillas del título
  pasan a «»). Si no, la próxima sesión arrancaría con `npm test` en rojo:
  los commits del tablero no pasan por el gancho de push.
- **Las etapas: el orden es el lugar.** Al mirar las etapas apareció que
  **Posiciones no salía en ningún lado del tablero**: en pausa desde el
  8-dic, quedó escrita arriba de la etapa en curso, y Más adelante era "lo
  de abajo". El orden de verdad vivía en los títulos ("· después de…"), una
  cadena que el archivo no seguía. Se ordenaron las secciones como van y se
  sacaron los "después de"; la regla está al principio de la hoja (la
  primera después de Arreglos es la etapa en curso, y cuando cierra pasa a
  serlo la de abajo) y en `estaticos` ("todo lo abierto está en el tablero,
  y las etapas van en el orden de la hoja", probado con la hoja vieja: da
  los seis avisos). Más adelante toma ahora toda etapa entre Arreglos y
  Esperan a Juan que no sea la en curso, esté arriba o abajo.
- **Las pruebas.** `pruebas/hoja.test.mjs` (en `npm test`): idas y vueltas
  de cada ítem y de cada etapa de la hoja de verdad, y una hoja chica con
  lo que complica (blancos mezclados, un tachado en el medio, una etapa sin
  ítems antes del `---`, CRLF). `mirar`: con GitHub de mentira (una copia de
  la hoja en memoria que contesta 409 si el `sha` no es el último), el
  puesto en la ficha, Subir con su commit, Deshacer idéntico, subir una
  etapa y nada sin clave; capturas `tablero-prioridad`, `tablero-mover` y
  `tablero-etapa`.
- **El revisor de UX** (corregir, cinco puntos, todos aplicados): con
  "Mover a…" abierto scrolleaba toda la sección y su propio botón quedaba
  fuera de la vista (ahora scrollea solo la lista, un destino por renglón,
  las etapas bajo "Al final de una etapa:"); después de guardar, la línea
  repetía el título y dos Subir seguidos decían lo mismo (ahora dice dónde
  quedó: "Guardado: ahora 2.º de 12 en Arreglos"; el qué se hizo va en el
  commit); Deshacer, "Conectá el tablero" y la × medían menos de 40 (los
  `.enlace` llevan 12 px de relleno con margen negativo, la × 40); conectar
  desde una ficha dejaba en "Conectado" y no en la ficha (ahora vuelve, y un
  401 trae "Conectar de nuevo" en la misma línea); y 67 fichas empezaban con
  ":" o "." (ya estaba desde el 7-dic: la regex del origen esperaba ")." y
  la hoja escribe "):"; ahora `textoDeFicha` en `leer-hoja.js`, con su
  prueba). Decidió además "Prioridad" también en la ficha de la etapa (una
  medida, una palabra) y 12 px entre el párrafo y los pasos de Conectar.
  Segunda vuelta: aprobado, con la × corrida hacia arriba y a la derecha
  (al llevarla a 40 quedaba más baja que un título de un renglón).
  Las prevenciones, en `APRENDIZAJES.md`.
- **Decisiones**: de tres maneras dibujadas (botones en la ficha, un modo
  Ordenar con flechas en cada tarjeta, arrastrar en la compu) Juan eligió
  la ficha sola. Antes se descartó pasar a Jira, Trello o GitHub Projects:
  la hoja es lo que leen la noche, las sesiones y `npm test`, y Projects
  solo se lee por GraphQL, que las sesiones tienen cerrado. También se
  descartó que el tablero arme un issue para la noche (llega al día
  siguiente) y que copie un pedido para el chat. Cada cuánto: unas veces
  por semana, cuando Juan quiere que algo vaya antes; por eso "Mover a"
  va plegado y los tres botones quedan a la vista. En duda: que en
  Relleno "al principio" sea del primer grupo (Retoques) y no de uno a
  elegir; y que el autor de esos commits sea Juan y no una sesión.

**Sin versión: la hoja no nombra lo hecho** (6-dic, día; Juan preguntó cómo
estaba la hoja). Dos menciones viejas: la tanda "La tarjeta, segunda
vuelta" seguía nombrando "«Saca» a una casilla…", tachado en Arreglos por la
v1.32, y "Sueltos" nombraba "«Sin reloj» en una partida…", hecho en la
v1.23.1 y ya mudado a lo hecho (el rumbo del 5-dic editó ese mismo renglón
y no lo vio). La causa es una sola (F): desde las tandas del 2-dic un ítem
vive en su lugar y además se lo nombra por su título en otro, y se tachaba
solo donde vive. **`estaticos` ahora lo mide** ("lo que la hoja nombra en
otro lugar sigue abierto"): toda mención entre comillas, en lo abierto de la
hoja, que sea el título de un ítem tachado (acá o en
`HOJA-DE-RUTA-HECHO.md`) falla, salvo que diga al lado que se hizo ("se
hizo", "hecha", "(v1.32)"); en las listas que nombran ítems (Tandas y los
ítems abiertos que marcan "(Arreglos)" o "(Relleno)") falla también la que
no es ningún ítem abierto ni título de sección (un ítem renombrado). Un
título se reconoce entero, o por su principio si la mención tiene 20 letras
o más: una frase corta de la tarjeta citada en un ítem no cuenta. Y el
"sigue «…»" del renglón de Estado tiene que ser el primer ítem abierto de la
etapa en curso. Probado con los dos casos de vuelta, con un ítem renombrado
y con un Estado que nombra otro.

**El archivo de la gente, armado** (22-dic, de madrugada; sin versión: la app
todavía no lo usa). `gente.json`: un millón de partidas de lichess del 1 y
el 2 de noviembre de 2026, 42.665 posiciones y 177.042 jugadas, 2,7 MB y
**987 KB comprimido**; leerlo son 115 ms en la nube (en el A54, sin medir).
**La cobertura real** con las 273 partidas de Juan, al llegar a la jugada 4,
5, 6, 7 y 8: 80, 56, 30, 10 y 3 %, casi lo estimado abajo.

- **Decisiones**: **se busca por posición y no por camino**, con una clave de
  7 letras: suma ~45 % de peso, pero deja entrar desde una posición suelta
  ("El motor juega lo que juega la gente") y encuentra a Juan aunque llegue
  por otro orden (56 % contra 52 en la jugada 5). Entran también las
  posiciones a las que se llega por una jugada rara, si tienen 20 partidas.
  Los porcentajes van enteros y los `n` exactos. Un solo archivo, sin
  partir. Se usa cada vez que se entra a Aprender.
- **Cómo se controló**: `revisar.mjs`, 0 errores en las 160.805 jugadas a las
  que se llega desde la inicial; y contra el contador de la medición, otro
  programa: todas las posiciones que los dos tienen, con las mismas cuentas,
  antes de sacar las repeticiones.
- **Dos errores que agarró el control entero y no la prueba chica**: con una
  clave de 5 letras, posiciones que no están en el archivo caían en la de
  otra y mostraban jugadas imposibles (con 40.000 claves y ~130.000
  consultas, 30 bits no alcanzan); y una partida que repite una posición
  contaba dos veces (la inicial tenía 1.000.004).
- **La bajada** es lenta por conexión (0,5 a 1 MB/s): con tres a la vez los
  1,6 GB tardaron unos 11 minutos.

**El archivo de la gente, medido** (21-dic, de día; sin versión: no toca
la app). Para "De dónde salen los números" (hoja, Explorador de aperturas).
**Los sitios**, con pedidos reales desde el entorno "Analizador ajedrez":
`database.lichess.org` y `lichess.org` contestan; `explorer.lichess.ovh`
también, pero `/lichess` y `/player` dan **401 sin cuenta** y solo
`/masters` contesta. Por eso, archivo propio.

**Cómo se midió**: los primeros 173 MB de noviembre de 2026 (540.861
partidas, todas del 1-nov), sin ultrabala, bala, correspondencia, bots,
abandonadas ni desde posición: 341.771. Contadas **por posición**, así que
las transposiciones se juntan; el rating es el promedio de los dos. Quedan
las posiciones con 20 partidas o más, y de cada una las jugadas con 3 o más
y con el 1 % o más. La prueba son las **273 partidas de Juan**: en cuántas la
posición sigue en el archivo al llegar a la jugada N. Se contó con un
programa aparte en Rust (`shakmaty` y `pgn-reader`, 3 s la muestra entera),
que no quedó en el repo.

| 800 a 1400, mínimo 20 | Posiciones | Comprimido | Jugada 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|
| 100.000 partidas (medido) | 3.825 | 64 KB | 59 % | 28 % | 10 % | 1 % | 0 % |
| 500.000 (estimado) | ~20.000 | ~340 KB | 73 % | 47 % | 26 % | 7 % | 1 % |
| **1 millón** (estimado) | ~39.000 | ~700 KB | 78 % | 53 % | 31 % | 12 % | 4 % |
| 3 millones (estimado) | ~150.000 | ~2,6 MB | 80 % | 60 % | 37 % | 16 % | 5 % |

Lo estimado sale de achicar el mínimo en la misma proporción (mínimo 2 con
100.000 equivale a 20 con un millón). La cobertura no se mueve al hacerlo
(probado de 28.000 a 222.000 partidas); las posiciones sí se inflan (1,84
veces con mínimo 2, 1,25 con 4) y están corregidas. La fila de 3 millones
sale de todos los ratings juntos, así que es la más floja. Para comparar,
`aperturas.json` comprimido son 115 KB e `index.html` 320.

- **El tope de 10 a 12 jugadas no pesa**: cortar en 8, 10 o 12 da casi el
  mismo archivo, porque ahí ya no queda ninguna posición con 20 partidas.
- **Una sola franja alcanza**: 800-1200 y 1000-1400 reparten las jugadas
  casi igual (6 % distinto; dos mitades de la misma franja dan 5 %). Contra
  1400-1800 es 13 % y cambia la más jugada en el 15 % de los casos. Que
  800-1400 sea la de Juan (682 en rápidas y 544 en blitz de chess.com) es
  por la equivalencia aproximada entre los dos sitios, no está medido.
- **Mínimo 20** deja el porcentaje de victorias con ±11 puntos en la
  posición más floja; con 50 son ±7, a cambio de cobertura (un millón: 20 %
  en la jugada 6 en vez de 31).
- **Con clave por posición** (6 letras, para buscar una posición suelta sin
  venir desde el inicio) pesa entre 36 y 45 % más.
- **Bajar es lo lento**: 0,55 MB/s, y el mes entero son 30,9 GB. Un millón de
  la franja son ~5,1 millones de partidas, ~1,6 GB, ~50 minutos.

**v1.71.1, el ataque doble que ya nombra a la atrapada** (2-ene-2027,
noche; segundo ítem, de Arreglos: "Ataque doble y «Atrapa» sobre la misma
torre, y el jaque descubierto afuera", revisor de ajedrez, 6-dic). 14.g7+
(`1nrqkbnr/4p2p/pppp2P1/7Q/3P1B2/2N5/PPP2P1P/R3K1NB w Qk - 0 14`) decía
"Es un ataque doble: el alfil de f8 y la torre de h8. Atrapa la torre de
h8: no tiene salida." y se callaba que el jaque lo da la dama de h5. La
suposición rota era que cada frase fuerte nombra algo distinto: con dos
ranuras, la misma torre se comía la segunda. En `partesDeLaExplicacion`
(`src/analisis-explicacion.js`), la fusión de "atrapar también es
atacar" (que era solo para el ataque simple) se extiende al doble: si el
ataque doble ya nombra la casilla de la atrapada y "Atrapa" entró a las
fuertes, sale de ahí y "que no tiene salida" va adentro del ataque doble
("Es un ataque doble: el alfil de f8 y la torre de h8, que no tiene
salida."), que toma el valor de la atrapada (`conValor`: va antes de lo
salvado); la ranura queda para "Es un jaque descubierto: lo da la dama de
h5.". La fusión corre después de `if (cuelga) ataque = null`. Desde la
v1.69.1 "Atrapa" sale solo con el motor ganando la pieza, que es el caso
del ítem. El caso, a `CASOS` de `frases-motor`. `npm run frases`: 0 de
6190 cambian en las partidas de prueba; con el motor, 1 de 962 (el caso),
0 se contradicen. Prueba de unidad: el caso con +7, un caballo contra la
torre encerrada y un alfil sin jaque ("la torre de h8, que no tiene
salida, y el alfil de d6"), y lo legal (un ataque simple a la torre
encerrada sigue diciendo "Atrapa").
- **Decisiones**: la primera versión callaba "Atrapa" y listo, como pedía
  el ítem; el revisor de ajedrez decidió que el "no tiene salida" es lo que
  define la jugada (en la del caballo, por eso se salva el alfil y se
  pierde la torre) y que entre adentro de la frase del ataque doble, sin
  ocupar ranura. Vio además la misma suposición en la clavada y en
  "Descubre" junto al ataque doble (a Arreglos) y propuso la prevención
  "ninguna casilla sale en dos frases de la tarjeta" (a pendientes).

**v1.71, el final de Posiciones toma la fila de jugar** (2-ene-2027,
noche; etapa 4, "Lo que ya estaba de Posiciones y Armar": la versión del
celu de "Lavado de cara: la partida de Posiciones después de las sumas",
que resuelve "[celu] La tarjeta del final de Posiciones vive de 40 px").
En el celu, con la partida terminada (mate, tablas, tiempo o abandono) la
fila Deshacer · Pista · Nota se va y `#posFin` cae en su lugar, con el
mismo borde de arriba (medido: 512 y 512 a 412, 510 y 510 a 386); Deshacer
sigue como un ↶ chico solo ícono (`#posDeshacerFin`, 36 a la vista y 48 de
toque) primero en la fila de Analizar · Copiar para el profe, y solo si
hay algo que deshacer. `#posFin` pasó en `cuerpo.html` arriba de
`.posAcciones`; la clase `terminada` de `#zonaPosicion` la pone
`pintarPosicion` (`src/posicion.js`). En la compu no cambia nada: la grilla
ubica cada pieza por su `grid-row`, la fila sigue y el ↶ no existe
(`estilos-compu.css`). Con reloj quedan 125 px libres abajo a 412×760
(antes ~20). `mirar` mide el final con `seMovioAlTerminar`: el tablero, la
tira y lo de arriba no se mueven, la tarjeta cae donde estaba la fila, y lo
legal escrito al lado (la fila de abajo baja ~30 px solo al terminar); y
después de deshacer un abandono, un segundo toque en el lugar del ↶ no cae
en ningún botón (encadenar dos Deshacer, v1.61).
- **Decisiones**: 4 variantes sobre la pantalla entera en seis estados
  (vacío, a mitad, mate, con objetivo y reloj, abandonada, hoja abierta),
  solo celu (el corte del rumbo del 2-ene parte el lavado en celu y compu):
  A hoy, B esta, C la tarjeta en un renglón (recortaba "Jaque mate en la
  juga…" y no le entraba el renglón del objetivo), D la tarjeta debajo del
  tablero escondiendo el reloj (el reloj es el dato que explica una derrota
  por tiempo, y dejaba Pista y Nota apagadas a la vista). Eligió el revisor
  de UX la B con ajustes: el ↶ igual que los secundarios de su fila, solo si
  Deshacer está prendido, la tarjeta quieta. Se usa una vez por partida.
  El ↶ va sin texto porque con texto la fila no entra (~100 + 105 + 185 + 24
  contra 384 útiles a 412); el solo ícono en el celu lo permite §1.12. Se
  cambió a sabiendas la regla de la v1.1 "la fila no cambia ni al
  terminar" (de quien programó, no de Juan). Queda abierta la otra mitad del
  corte: la hoja de Nueva partida a 760, que sale igual en las cuatro.

**v1.70.1, «queda pasado» de un peón que se pierde enseguida** (1-ene-2027,
noche; segundo ítem, de Arreglos: "«Tu peón queda pasado» sobre un peón que
se pierde enseguida", revisor de ajedrez, 6-dic). La suposición rota era
que lo que se dice del peón que movió vale aunque el rival se lo coma en la
jugada siguiente: el "pasado" era el único logro sin la guarda `!cuelga`
(17.bxc4 Rxc4), y `esPasado` no mira el al paso (36.f4 gxf3). Ahora, en
`partesDeLaExplicacion` (`src/analisis-explicacion.js`), un solo predicado,
`sePierde`: `cuelga` o `laComeLaMejor` (la mejor del rival come la pieza que
movió en su casilla), y no `seRehace`. El al paso lo corta `observarJugada`. Calla "queda pasado" (también con `cuelga`), y "queda aislado" y
"peones doblados" cuando son de ese peón o de su columna, salvo que el que
jugó retome ahí con un peón (`seRehace`: 17.bxc4 dxc4 dxc4 deja c2 y c4
doblados, y se dice; revisor de ajedrez, primera vuelta): al callar el
pasado asomaban ellos sobre el mismo peón (22.axb7 Qxb7 pasaba a "queda
aislado", y de ahí a "doblados en la b"). En `observarJugada`
(`src/analisis-posicion.js`) el peón no es pasado si el rival lo puede
comer al paso (`alPaso`). La frase del pasado lleva `de`, como los otros
logros. En `npm run frases` cambian 21 tarjetas, todas del peón que se
comen en la jugada siguiente (3 pasados, 2 aislados, 16 doblados; donde
hacía falta entra "El rival tiene X", que dice lo que pasa); 0 se
contradicen con el motor. Prueba de unidad en otras posiciones y con otros
mecanismos: la recaptura de un caballo (cxb5 Nxb5), el al paso (b4 axb3),
el control donde sí se dice, el peón **defendido** que la dama igual come
(12...dxe5 Qxe5: el caso que separa el arreglo de `cuelga`; la primera
prueba no lo separaba, lo vio el revisor con mutantes) y la retoma de peón
que rehace los doblados.
- **Decisiones**: el criterio es la mejor del rival y no una cuenta
  estática de si el peón cuelga: la del motor ya dice si comerlo conviene,
  y sin motor queda `cuelga`, como en los otros logros. Aislado y doblados
  entraron al mismo predicado porque son la misma suposición (se dice del
  peón que movió) y porque el arreglo, solo, los destapaba; los otros de la
  pieza que movió (columna, séptima, plantado, coronación) ya tenían la
  guarda. Se usa en cada tarjeta de un peón que cambia de columna o avanza
  comiendo. Sigue primero en Arreglos "La frase de pérdida", salteado otra
  vez por lo mismo que la noche anterior: lo que falta cambia lo que se
  analiza y conviene de día. El revisor de ajedrez aceptó que el al paso corte el
  pasado aunque el motor no coma al paso (36.f4: Stockfish juega Bf3), y
  mandó a Relleno que "queda aislado" nunca nombra a los peones que la
  captura deja atrás. Aprobó en la segunda vuelta.

**v1.70, arrastrar piezas en Posiciones y en Armar** (1-ene-2027, noche;
etapa 4, "Lo que ya estaba de Posiciones y Armar": "Arrastrar piezas en
Posiciones y en Armar", v1.1 y revisor de UX, v1.4). El arrastre de la
Partida (§4quattuorvicies, v0.84; con el dedo desde la v0.169) vivía atado a
`#tablero` adentro de `gestos.js`. Ahora es uno solo para todo tablero,
`arrastrarEn(cont, op)` en `src/tablero.js`, y cada pantalla dice sus
reglas: `puede`, `agarra`, `alLevantar`, `alSoltar`, `alTocar` y
`alCancelar`. El cuarto píxel (el octavo con el dedo), la pieza en el aire
sorda al puntero, el halo del dedo, la captura del puntero y el click que no
cuenta dos veces son los de siempre. El halo se ubica ahora por el `<rect>`
de la casilla y no por `sqCx`, así vale con cualquier tablero dado vuelta. Y
el toque del dedo que ya se atendió pasó de `tocadoConElDedo` (de la
Partida) a adentro del arrastre. `recienArrastrado` se mudó a `tablero.js`.
**La pieza en el aire es una suelta** (revisor de UX, primera vuelta): un
`<div>` fijo a la ventana, del tamaño de una casilla y arriba de todo
(`piezaEnElAire`, `.piezaEnElAire`), y la del tablero queda escondida
mientras dura. Hasta acá volaba el `<use>` del tablero, y el `<svg>` lo
recortaba en su borde (desde la v0.84): en Armar, la pieza que sacabas
soltándola afuera desaparecía a mitad de camino. La misma sirve para la
paleta. Con mouse, mientras dura, el cursor es la mano que agarra
(`body.agarrando`).
`moverPiezas` ya no se queda quieto 400 ms después de cualquier arrastre:
se queda quieta solo la jugada que se soltó (`SOLTADA`, por tablero), y la
del rival que contesta enseguida se desliza igual.
- **Posiciones**: se arrastran solo las piezas de Juan que pueden mover, en
  su turno, mirando la última y sin la columna de coronación abierta
  (`sePuedeArrastrarPos`). Agarrar es elegirla y soltar es tocar la casilla
  (`tocarCasillaPos`), así que coronar abre la columna igual que con dos
  toques, y soltar afuera o en la misma casilla la deja elegida, como en la
  Partida.
- **Armar**: una pieza del tablero se arrastra a otra casilla (la que había
  ahí sale), y soltarla afuera del tablero la saca. De la paleta se arrastra
  al tablero (`arrastrarDeLaPaleta`): la pieza en el aire es un dibujo
  suelto, fijo a la ventana y del tamaño de una casilla
  (`.piezaEnElAire`), con el halo en el tablero si es con el dedo. La goma
  no se arrastra. Los botones de la paleta llevan `touch-action: none`, así
  el dedo que arranca en una pieza no scrollea la página. Tocar sigue igual
  (`tocarCasillaArm`, y `ponerArm` con la regla del rey que muda al otro).
- **La prueba**: `pruebas/arrastre.mjs` (lo corre `mirar`) arrastra con el
  mouse y con el dedo de verdad, en un contexto con `hasTouch` y toques por
  CDP. En Posiciones: e2→e4 se juega, la pieza en el aire se corre y es
  sorda, el halo sale solo con el dedo, una del rival no se mueve y tocar
  quieto elige. En Armar: mudar, sacar soltando afuera, y de la paleta al
  tablero sin dejar nada elegido. Lo legal, al lado: con el dedo desde una
  casilla vacía la página scrollea.
- **Decisiones**: sin variantes, porque es comportamiento. No suma lugar ni
  control: es el gesto de la Partida (v0.84 y v0.169) en dos tableros más, y
  la pieza en el aire de la paleta es la misma pieza del tablero. En
  Posiciones solo se agarran las piezas propias, y no cualquiera como en la
  Partida: allá agarrar una del rival abre la variante, acá no hay nada que
  hacer con ella. En Armar agarrar no elige la pieza en la paleta: se mueve
  la que está, y el "elegida" de la paleta es para poner muchas iguales. Se
  usa en cada partida de Posiciones con el mouse, y en cada posición que se
  arma. El revisor de UX frenó la primera vuelta por la pieza recortada
  en el borde del tablero (causas A y C: se miró cómo termina "soltar
  afuera" y no el gesto, y la prueba leía el `transform`, no si se veía), y
  pidió el cursor de agarrar; las dos se corrigieron, con la medida
  `cuantoSeVe` en `arrastre.mjs`. Decidió: sin halo con el mouse en Armar
  (el puntero se ve), sin aviso de que soltar afuera saca y sin Deshacer
  en Armar (poner una pieza de nuevo cuesta un toque). El `grab` sobre
  cada pieza agarrable queda para cuando se toque la Partida. La columna
  de Armar en la compu, a Relleno. En la segunda vuelta aprobó. **Se acepta**: si algo
  repinta el tablero en medio del arrastre (el reloj que llega a cero), la
  pieza se ve dos veces hasta soltar, en su casilla y en el aire; al soltar
  se acomoda sola. Es raro, y arreglarlo pide que todo repintado sepa del
  arrastre.

**v1.69.1, «Atrapa» una pieza que se salva tapando** (31-dic, noche;
segundo ítem, de Arreglos: "«Atrapa» una pieza que se salva tapando el
ataque", revisor de ajedrez, 6, 20 y 27-dic). La suposición rota era que una
pieza atrapada solo se salva moviéndose o comiendo al que la ataca:
19...Bd6 "atrapaba" la dama de g3 y Bf4 tapa; 4...Be4 "atrapaba" la torre
de h1 y f3, Nf3 o Bg2 tapan. Ahora `seComeAlQueAtrapa`
(`src/analisis-posicion.js`) es `comeAlQueAtrapa` (lo de antes) o
`seSalvaConOtra`: alguna jugada legal del dueño que mueve otra pieza deja a
la atrapada fuera de `enPeligro`, sin entregar la dama, y la que movió no
queda a tiro (salvo que valga 3 o más menos y que, jugada cada captura del
rival sobre ella, la atrapada no vuelva a quedar sin salida: ...f6 Bxf6
renueva la trampa). Y el contraataque no lo ve ninguna cuenta estática
(18...Be7 "atrapaba" el caballo de a8 y c4 ataca al de d5): "Atrapa X" se
dice solo si la evaluación después de la jugada menos el material llega a lo
que se gana en el cambio sobre esa casilla, `cambioEn` con el turno del que
atrapa, con medio peón de margen (`elMotorGanaLaPieza`,
`src/analisis-explicacion.js`; con mate a favor siempre, sin evaluación como
antes). Medido con el Stockfish de la nube (prof 16): 18...Be7 da 2,04 sobre
el material contra un neto de 3 (se calla); 14.g7+ 10,88 contra 5 (se dice);
una torre defendida atrapada por un alfil gana la calidad, 2 contra 2 (se
dice). En `npm run frases` cambian 5 tarjetas, todas ciertas en el tablero
(8...Qxc2: Na3, Nc3 o Ne2 defienden el alfil de c1, ahora "Ataca el alfil de
c1, que está sin defender"; 9.Bd3: ...f5, ...Bf5 o ...g6 tapan; 32.Bh6: con
Ke7 se gana la calidad, no la torre); 0 se contradicen.
- **Decisiones**: se tomó este ítem de segundo y no el primero de Arreglos
  ("La frase de pérdida nombra una pieza que al rival no le conviene comer"),
  porque lo que le falta es lo de fondo (analizar una posición más), que
  cambia lo que se analiza, pasa por la nube y por `frases-motor.json`, y la
  v1.68.1 dejó escrito que lo que queda callado le cuesta al rival 1,78 o
  más: vale poco para un cambio invasivo de noche; sigue primero. El umbral
  del motor es el cambio y no el valor de la pieza (revisor de ajedrez,
  primera vuelta: con el valor se callaba la trampa de calidad). La regla de
  `frases-motor` que pedía el ítem repetiría la cuenta de la guarda y daría
  verde siempre: en su lugar, una independiente (después de la mejor del
  rival, la pieza ya no está en peligro) y los casos a `CASOS`, a
  pendientes.

**v1.69, Posiciones con teclado** (31-dic, noche; etapa 4, "Lo que ya
estaba de Posiciones y Armar": "[PC] Posiciones con teclado", revisor de UX,
v1.1 y v1.38). Tab se salteaba el tablero y Posiciones no tenía atajo para
la Pista ni una ayuda con `?`. Ahora `#posTablero` lleva `tabindex="0"`: con
el foco ahí, las flechas mueven un cursor de casilla en casilla (en la
dirección de la pantalla, también con negras) y Enter o Espacio tocan la
casilla, que es el mismo toque del dedo (`tocarCasillaPos`: elegir la pieza,
adónde, abrir la coronación); Escape suelta la pieza elegida. El cursor
arranca en la pieza elegida o en el rey de Juan, es el aro de foco de §1.7
(2 px de `--acento` pegado al borde de la casilla, sin escalar) con 1 px de
`--fondo` adentro (el acento solo da 1,5:1 contra las casillas; con la raya,
5:1 y 12,6:1), y se ve solo con foco de teclado (`.conCursor`). El clic no
enfoca el tablero (`mousedown` con `preventDefault`), para que ← → sigan
pasando jugadas al jugar con el mouse, y suelta lo que tenía el foco (la caja
de la Nota). Con el cursor sobre la pieza elegida, el marco violeta se corre
4 px adentro para no pegarse. Al cerrar o elegir la coronación el foco vuelve
a `#posTablero` con el cursor en la casilla de llegada (`focoAlTableroPos`;
antes iba al svg o a `<body>`). P pide la Pista (`title`, `aria-keyshortcuts`).
`?` abre "Cómo se juega" bajado hasta sus atajos, al pie del menú y solo en
la compu (`#posAtajos`; el menú scrollea en vez de achicar sus filas,
`#hojaPos > * { flex-shrink: 0 }`), y mientras el tablero tiene el foco de
teclado, un renglón en tenue bajo las letras dice cómo se juega con teclado
(`ayudaTableroPos`; si en ese alto no entra en la ventana, no sale; tampoco
con la partida terminada ni mirando atrás, donde Enter no toca nada; se
reubica al cambiar la ventana). La fila
"n: en Posiciones, la nota…" se fue de los atajos de la Partida.
- **Decisiones**: cuatro variantes de dónde se ve la ayuda (A al pie de
  "Cómo se juega", como la Partida; B un renglón fijo al pie del panel; C una
  hoja propia en el medio; D un renglón bajo el tablero al enfocarlo), en
  cinco estados y los cuatro tamaños de compu; el revisor de UX eligió la A
  con la D sumada: `?` dice lo mismo en las dos pantallas, el menú cuelga y no
  tapa el tablero, y el renglón dice el cambio de modo (con el foco en el
  tablero las flechas dejan de pasar jugadas), que es lo único que no se
  adivina. B pesa siempre por algo que se lee una o dos veces; C tapa el
  tablero. P para la Pista aunque en la Partida "p" sea "previo error": es
  otra pantalla y N ya hizo lo mismo. "Otra vez" sin atajo: se usa una vez
  por partida y está a un Enter. La ayuda se usa una o dos veces; el teclado,
  cada partida en la compu. En la primera vuelta el revisor frenó por el foco
  perdido al coronar (causas G y A), el contraste del cursor (D) y el marco
  violeta pegado (F); las prevenciones de código, a pendientes. En la
  segunda aprobó; de sus dudas se aplicaron el renglón en los finales y el
  `resize`, y el scroll de `?` que corta "Variedad" fue a Relleno (se
  acepta: la lista de atajos entra entera).

**v1.68.1, la frase de pérdida nombra la pieza solo si el rival la come**
(30-dic, noche; segundo ítem, de Arreglos: "La frase de pérdida nombra una
pieza que al rival no le conviene comer", revisor de ajedrez, 6 y 27-dic;
la parte "mientras" del ítem). "Queda comible", "sin defender", "a tiro" y
"Destapa" salen de la cuenta estática, y a veces comer ahí le cuesta al
rival (8.Nb5 y cxb5 pierde por Qh5+; 39...Rxg2 y lo que pasa es que c7
corona). En `partesDeLaExplicacion` (`src/analisis-explicacion.js`), justo
antes de `mecanismoVisto`, el mecanismo con esas marcas se calla si ni la
primera ni la segunda del motor comen en su casilla, y la segunda cuenta
solo si no le cuesta al rival 1 peón o más contra la primera
(`segundaQueNoCuesta`, `src/analisis-evaluacion.js`: 26...Rab8 tiene Rxa7
de segunda, a −0,02 contra +3,11). La segunda del rival es nueva en la fila
(`segundaRival`, `derivarFilas`), pero ya venía en la evaluación de la
posición siguiente: no es otra llamada al motor, no entra a
`CAMPOS_FLACOS` y no cambia lo que se guarda (`nube/comparar.mjs` no hace
falta: `Motor` no se tocó). Sin la respuesta del motor se dice como antes,
y con un jaque de entrada no se toca (el intermedio de manual de la tanda
del 2-dic, que nombra lo que cae después). Y de yapa, porque 39...Rxg2
pasaba a decir "En cambio, la torre entra en la séptima" desde a2: `septima`
de `observarJugada` (`src/analisis-posicion.js`) tiene ahora la guarda de
"ya estaba" que tenían la columna y la semiabierta (pasaba en 119 de 239
jugadas de torre de las partidas de prueba). En `npm run frases`, 15
tarjetas cambian (12 callan la pérdida, 3 la séptima); 0 se contradicen; los
cinco casos del ítem, sumados a `CASOS`. Pruebas de unidad en otra posición
y con otro mecanismo (Nb4 deja sin defensa el peón de e5: la primera, la
segunda, la segunda que cuesta, el jaque de entrada y sin motor) y la
séptima contra una cuenta independiente en todas las jugadas de torre de
`pruebas/*.pgn`.
- **Decisiones**: se aplicó lo que el ítem llama "mientras"; lo de fondo
  (analizar la posición de comer lo nombrado) cambia lo que se analiza y
  queda abierto en el ítem. En la primera vuelta había una excepción ("si
  el motor come antes algo que vale 5 menos, se dice", por 7...Qd3): el
  revisor de ajedrez mostró que la dama de d3 no caía igual (después de
  Qxc8 va Qd6) y que comerla era un cambio de damas que le costaba al
  rival 2,3 a 2,9: se fue. Se acepta que una pieza que de verdad cuelga y
  el motor no come entre sus dos primeras quede sin nombrar: en las diez
  calladas, comer lo nombrado le costaba al rival 1,78 o más.

**v1.68, elegir la pieza al coronar en Posiciones** (30-dic, noche; etapa
4, "Lo que ya estaba de Posiciones y Armar": "Posiciones: elegir la pieza
al coronar", v1.1). Hasta acá el peón coronaba siempre a dama. Ahora, al
tocar la casilla de coronación, sobre ella baja una columna de cuatro
círculos hacia el centro (dama, caballo, torre, alfil), con `--velo` sobre
el resto del tablero; tocar una juega, y tocar cualquier otra cosa (el
tablero, la tira, Pista, Deshacer) solo cancela: el toque se consume en
captura (`document`, `click`), para que nada corra con una jugada a medias.
Vive dentro del SVG del tablero (`dibujarCorona`), así que escala con él en
todo ancho; se redibuja en cada `pintarPosicion` mientras `coronaVale()`
(la última, le toca a Juan, la coronación sigue legal, la partida no
terminó), y por eso lo que llega async —la Pista, el reloj en cero, el
momento crítico— la cierra o la conserva con la misma guarda, leída al
pintar. Con la columna abierta se apagan los puntos de destino y el marco
de la elegida. Círculos en `--casilla-clara` con borde de 1 en
`--superficie`, la pieza al 84 %; con el mouse el círculo pasa a cuadrado
(`--r-chico`, `--m-corta`), el foco es un aro de 2 en `--acento` pegado al
borde. Cada pieza recibe el toque en toda su casilla (`.coronaToque`, un
`rect` transparente): con solo el círculo, la esquina caía en el velo y
cancelaba (revisor de UX, primera vuelta). Teclado (`teclaCorona`, desde el `keydown` de `gestos.js`): Escape
cancela y deja el foco en el tablero, ↑ ↓ y Tab recorren, Enter o Espacio
eligen; ← →, Inicio, Fin y Ctrl+Z no corren con la columna abierta. El
foco va a la dama solo si se llegó con teclado. La planilla dice la SAN de
chess.js (`axb8=N`). La Pista y el momento crítico buscan ahora entre todas
las jugadas (se fue `jugadasDeJuan`, que filtraba a dama por la v1.38), y
si la mejor corona a otra cosa el renglón dice "Pista: esa jugada,
coronando torre" (Saavedra).
- **Decisiones**: cuatro variantes sobre la pantalla (`pantallas()`, tres
  estados: con blancas, con negras girado, coronando al comer; excusados
  vacío, cargando, falló y lleno, con su porqué): A la columna sobre la
  casilla, B una fila "Coronás en a8:" en lugar de la tira, C una hoja
  desde abajo con nombres, D coronar a dama y un aviso para cambiarla.
  Eligió el revisor de UX la A: la decisión es de la jugada y va donde está
  el dedo, es la convención de lichess y chess.com y la única que nació
  igual en la compu. B cambiaba la forma de la tira, quedaba a 0 del
  tablero, llevaba el dedo lejos y "Coronás" ya es una marca de la tarjeta;
  C se cortaba a 1366 (el tablero toma el alto) y §1.12 no quiere hojas
  desde abajo en la compu; D reescribía una jugada que el motor ya
  contestó. **Se acepta** que la A tape el tablero contra el gusto "el
  tablero no se tapa": dura un toque, lo dispara Juan, es la jugada misma
  y el velo es semitransparente (B era lo que no tapaba). El toque mide la
  casilla (~41 a 412, menos de 48): se acepta, como toda jugada en el
  tablero. Se usa muy poco: unas pocas veces cada tantas partidas. Queda
  para Relleno la variante de la Partida, que todavía corona a dama
  (`variante.js`), y la medida del arnés del estado "columna abierta".

**v1.67.1 [PC], "Mueven" de Armar con la forma de Aprender en la compu**
(29-dic, noche; la otra mitad del ítem de la v1.67). Las pastillas de la
v1.19 (`#zonaArmar .armSeg`, 32 de alto, radio 16) se fueron: queda la
forma de `.explSeg` en la compu, dos botones de 36 (`estilos-compu.css`).
A 1366: 113 × 36 cada uno, en el panel, con 11 entre los dos.
- **Decisiones**: lo pidió el revisor de UX al elegir la C (una sola forma
  en los dos anchos, que era el pedido de la v1.19). Hover y foco, los de
  todo botón. Las capturas del celu, iguales al byte contra la v1.67.

**v1.67, "Mueven" de Armar con la forma de "Jugaste con"** (29-dic,
noche; etapa 4, "Lo que ya estaba de Posiciones y Armar": "[celu] «Mueven»
de Armar con pastillas", revisor de UX, v1.19). En el celu "Mueven blancas
/ negras" era un segmentado (`.armSeg`), la única vez que la app lo usaba;
ahora son dos botones como los de "Jugaste con" de Aprender (`.explSeg`):
flex 1, 44 de alto, `--elevada`, el elegido con borde de `--acento` y el
tinte al 14 %. A 412: 154 × 44 cada uno, con 12 entre los dos; nada salta
(el segmentado medía 46) y Armar sigue entrando sin scroll a 386 × 760.
- **Decisiones**: cuatro variantes (A el segmentado de hoy, B las pastillas
  de la compu, C los dos botones de Aprender, D dos pastillas de 44 con
  "Mueven" adentro alineadas a las columnas de la paleta). Eligió el revisor
  de UX la C: la misma elección de color tenía tres caras en el celu (el
  select de "Jugás con", los botones de Aprender y el segmentado), y la C
  deja dos. B no servía en el celu: 32 de alto, 4 px entre las dos (con el
  toque extendido a 48 se pisaban) y el elegido marcado solo con el tinte
  (1,7:1). D calzaba con la paleta pero repetía "Mueven" en las dos y
  estrenaba un radio de 22 fuera de §1.6. El ítem decía "con pastillas"
  porque en la v1.19 la compu era la referencia; el pedido de fondo era una
  sola forma, y por eso la compu también cambia (v1.67.1, commit aparte). Se usa cada vez
  que se arma una posición, una vez por armado. Queda abierta la hoja de
  Posiciones, donde "Jugás con" es un select entre selects (a Relleno).

**v1.66.2, recargar en la Partida o en el Mes deja ahí** (29-dic, noche;
segundo ítem, de Arreglos: "Actualizar lleva siempre al inicio", Juan
9-dic, la parte que faltaba). La Partida anota en su entrada del historial
de qué mes es, cuál es, en qué jugada está y si está girada
(`anotarPartida`, interfaz.js, desde `irA`, girar y el final de
`analizarElegida`; solo las de la lista, con `meta`), y el Mes, su mes
(`mostrarVista`, motor.js; solo con la fuente "mes": lo juntado de todos
los meses no se rearma solo). Al arrancar con usuario guardado, cuando
llega la lista, `volverConDatos` (gestos.js) carga el mes anotado si no es
el que está y abre: el Mes con `correrMes(true, true)` (solo la caché) y
la Partida, si ya estaba analizada (`PREC`), por `analizarElegida({ volver
})`, que la deja en esa jugada y ese lado. Las guardas se leen después de
cada espera (sigue en el inicio, la misma entrada, nada corriendo). Como
la entrada ya es de esa pantalla, `irAPantalla` no empuja otra (si no, "‹"
volvía a la misma Partida). Desde el ícono de la app instalada vuelven
igual (`VUELVE_DEL_ICONO` suma las dos). `pruebas/recargar.mjs` suma
`revisarRecargarPartida`, con la partida de prueba: la Partida en la jugada
4 y girada vuelve así, "‹" lleva al inicio, y el Mes vuelve al Mes; lo
corre `mirar`. Probada con el error metido (sin la llamada: dos OJO) y sin
él (cero). El mono saltó "queda tomado sin trabajo" (semilla 659066,
no con la v1.66.1): el Mes que se rearma solo después de recargar pide el
sonido sin un toque antes, el navegador no lo deja sonar y el sonido de
mentira del mono lo contaba igual; ahora lo descuenta si `play` falla y
queda en pausa (`mono.mjs`). En la app de verdad no queda nada sonando.
`mirar` recargaba en el Mes para medir el arranque en el inicio: ahora
recarga desde una entrada sin pantalla.
- **Decisiones**: sin variantes (comportamiento). Una partida que no
  estaba analizada (recargada a medias) no se larga a analizar sola: queda
  el inicio, con su fila, que es lo de antes; analizar cuesta motor y
  batería y Juan no lo pidió. Una partida abierta desde un PGN pegado o
  desde Posiciones tampoco vuelve: no tiene de dónde salir. Lo compartido
  desde chess.com de otro mes u otro usuario no se encuentra en la lista y
  queda en el inicio (se acepta: es raro recargar ahí). Con esto el ítem
  queda entero; su prueba en `mono` sigue en Prevenciones pendientes. Se
  usa cada vez que se recarga o Android mata la app con Juan en la Partida,
  que es donde más tiempo pasa.

**v1.66.1, la app instalada vuelve a la última pantalla desde el ícono**
(28-dic, noche; segundo ítem, de Arreglos: "Actualizar lleva siempre al
inicio", Juan 9-dic, la parte del ícono). Con la app instalada, abrirla
desde el ícono después de que Android la mató no trae entrada del
historial y abría el inicio. Ahora `mostrarVista` y `anotarEnLaEntrada`
dejan la entrada de la pantalla (con lo anotado) en
`localStorage.ultimaPantalla` (`anotarUltima`, motor.js), y al arrancar
sin entrada, sin link y como app (`display-mode: standalone`, o
`window.__comoApp` para el arnés), `volverDesdeElIcono` (posicion.js, antes
de `mirarElLink`) arma las entradas de esa pantalla con las de abajo
(`VUELVE_DEL_ICONO`: Armar y la partida, con Mis posiciones debajo) y la
abren los que ya saben volver a su entrada (`abreLaGuardada`,
`volverADondeEstaba`). `pruebas/recargar.mjs` suma "icono": Aprender, la
partida de Posiciones con su jugada, "‹" que vuelve a Mis posiciones, y lo
legal al lado: lo anotado hace más de 12 horas abre el inicio, y en el
navegador la dirección a secas también. Probada con el error metido (sin
la llamada, tres OJO) y sin él (cero).
- **Decisiones**: sin variantes (comportamiento). Solo como app: en el
  navegador, abrir la dirección a secas es empezar, y el inicio es lo que
  se espera. 12 horas de tope: abrirla al otro día es empezar de nuevo. La
  Partida y el Mes no vuelven todavía (necesitan bajar el mes y leer la
  caché antes de mostrarse): siguen en el ítem. Se usa cada vez que Android
  mata la app con Juan adentro, que en el celu es seguido.

**v1.66, jugar con reloj** (28-dic, noche; etapa 4, "Jugar con reloj",
Juan 7-dic: *"me parece algo lógico, hasta obvio"*). La partida de
Posiciones puede jugarse con tiempo para los dos, como en lichess. La
cadencia se elige en Nueva partida (una fila "Reloj", `posReloj`: Sin reloj
—de fábrica—, 3+2, 5+3, 10+0, 10+5, 15+10, 30+0; "Desde esta partida" si
todavía no se jugó nada, si no "Desde la próxima partida") y también llega
en el link (`reloj=5+3`, `5_3`, `reloj=no`; `cadenciaDe`, `relojDelLink`).
En el celu, una fila de 28 debajo del tablero, al ras de las casillas: el
rival a la izquierda ("Motor" o "Maia 1100", sin el nivel, que ya dice la
cabecera) y Juan a la derecha ("Vos"); en la compu, el del rival al pie de
la cabecera del panel y el de Juan arriba de Deshacer, a 22 px (la grilla
del panel pasó de 7 a 9 filas). El que corre va en `--texto`, el que espera
en tenue, los dos 600 y tabulares; con poco tiempo (`pocoReloj`: desde
max(10 s, min(60 s, base/8)), 37 s en 5+3) en `--poco` (el valor de
`--ct-grave`, con nombre propio en `.posRel`), y la décima debajo de 10 s
(`textoReloj`). Si a uno se le acaba, pierde ("Perdiste · Se te acabó el
tiempo", "Ganaste · Al motor se le acabó el tiempo"), salvo que al otro no
le alcance para mate (`puedeDarMate`, FIDE 6.9 por material: rey solo; rey
y un caballo contra rey solo o rey y damas; alfiles de un solo color contra
lo que no sea peón, caballo o alfil del otro color): tablas, con quién se
quedó sin tiempo en el subtítulo. Deshacer vuelve el reloj a esa posición;
si a Juan se le acabó, como con Abandonar, no saca jugadas y le devuelve el
reloj con que llegó. Con el momento crítico abierto el reloj de Juan se
frena. Los dos "Otra vez" arrancan con la cadencia elegida (un link con
`reloj=` la elige). El PGN lleva `%clk` en cada jugada, así Analizar dice
cuánto pensó cada una. El texto para el profe dice la cadencia, el link la
lleva y el PGN suma `TimeControl` y el resultado por tiempo (`PROFE.md`).
Mecánica: `tiempos[i]` es lo de cada uno al llegar a `fens[i]` (Deshacer
corta las dos listas), el que mueve lleva `gastado` y corre desde
`relojDesde`; `tictac` cada 100 ms y al cambiar la visibilidad;
`relojQueCorre`; `seAcaboElTiempo`; `anotarReloj` en `moverPos`, que además
da por perdido al que mueve con el reloj en cero; `relojDeDatos` valida lo
guardado (`cadencia` en `datosSigue`, para no chocar con el `reloj` de las
partidas de chess.com que vigila el chequeo 7quater). `mirar` suma
"reloj:" y las capturas `posicion-reloj` y `posicion-reloj-fin`.
- **Decisiones**: las tres preguntas del ítem, antes de dibujar.
  (1) **La fuerza no cambia**: el nivel sigue siendo Skill Level más su
  profundidad tope, y el reloj es un tope más (`go depth N movetime T`,
  `tope` de `Motor.analizar`): `tiempoDelMotor` le da un treintavo de lo que
  le queda más el 80 % del incremento, nunca más de un cuarto ni menos de
  una décima. Con tiempo de sobra juega igual que sin reloj; apurado, más
  rápido y más flojo, como una persona. La espera de "parece que piensa"
  tampoco pasa ese tope y cuenta en su reloj. (2) **La memoria se sigue
  limpiando en cada búsqueda** (v1.35): conservarla lo haría más fuerte
  por tiempo y la variedad "ninguna" dejaría de ser fija con Deshacer; con
  la profundidad como tope, no hace falta. (3) **Dónde**: la cadencia, en
  Nueva partida, porque es de la partida que se arranca ("Cómo se juega"
  es la partida en curso y está al tope a 745; la entrada del módulo es
  adónde se va: las dos se descartaron por alcance antes de dibujar). Los
  relojes, con cuatro variantes sobre la pantalla en ocho estados y cinco
  tamaños (A arriba y abajo del tablero, como lichess; B los dos en una
  fila debajo; C en el renglón de la cabecera, cero px; D solo el que
  corre, grande). El revisor eligió **B en el celu y A en la compu**: B
  cuesta 36 px contra 64, no baja el tablero y con el final y el objetivo
  la tarjeta entra entera (A la dejaba a 12 px del borde); A en la compu
  es lo de §1.12 (quién juega arriba y abajo, la planilla en el medio) y
  llena la columna vacía. C pone lo urgente en 12,5 px lejos del tablero y
  le saca a la cabecera el "Te toca"; D esconde el reloj del motor. Es lo
  que se rechazó ocho veces en la v0.93 (§4duotrigies) y lo que cambió: el
  reloj de acá es en vivo y se mira para decidir. Sin pastilla para el que
  corre: `--elevada` es lo tocable. La primera jugada de cada lado no gasta
  (lichess). El reloj se frena al salir de Posiciones, al cambiar de
  pestaña o bloquear el celu (es contra una máquina; recargar lo sigue), y
  no se frena con una hoja abierta ni mirando atrás. Un link sin `reloj`
  usa lo elegido en Nueva partida, como el nivel usa el último. Ganar por
  tiempo cuenta para el objetivo `ganar`. Se usa cada vez que Juan elija
  jugar con tiempo; de fábrica, nunca. **En duda**: con la Nota abierta el
  celu ya scrolleaba 37 px y con reloj son 77 (la fila suma 40); el
  revisor dejó de reserva una "B flaca" (20 px, 14 de letra) si eso pesa;
  en la segunda vuelta lo midió y no hace falta: la caja de la Nota entra
  entera y lo que se scrollea lleva solo hasta Abandonar. **En la compu la
  planilla tiene piso de tres renglones** (`minmax(136px, 1fr)` y el panel
  con `height: auto` y el alto del tablero como mínimo): a 1000 con reloj y
  la Nota abierta quedaba en 24 px; ahí el panel crece hacia abajo y el
  reloj de Juan baja al abrir la Nota (en ese tramo la planilla ya está en
  el piso con la Nota cerrada). `--poco` queda local de `.posRel`: sumarlo
  como token de §1 es cambiar el sistema de diseño, y de noche se propone.
  El tope del motor descuenta lo que ya pasó desde que le tocó (la
  apertura, el libro). La regla de material no busca el mate de ayuda:
  aproxima 6.9 con testigos verificados con chess.js; no se verificó qué
  hace chess.com en esos casos.

**v1.65.1, todo desenlace tiene salida, medido** (28-dic, noche; la
primera de las Prevenciones pendientes, "Todo desenlace tiene salida", del
revisor de UX en la v1.64). No cambia nada que se vea: `#posFin` lleva
`data-desenlace` (vacío, o "llegó terminada" cuando no hay jugada de Juan y
"Otra vez" no se muestra), y `#posMaia` lo lleva solo cuando falló la bajada
(con Reintentar). La medida `desenlacesSinSalida` de `tira.mjs`, en
`MEDIDAS_POR_CAPTURA` ("sin salida"), da OJO por todo `[data-desenlace]` a la
vista sin motivo escrito y sin ningún botón a la vista y prendido adentro.
Probada con el error metido (`posOtraVez` oculto en un mate: grita) y con lo
legal (la posición que llega terminada y el mate con "Otra vez": cero); en
`mirar`, cero.
- **Decisiones**: un atributo que pone el código en lugar de una lista de
  ids en el arnés, para que lo nuevo (un ejercicio resuelto de Práctica, una
  carga que falla) lo lleve al nacer: queda en el comentario de la medida.
  Cuenta cualquier botón prendido, no solo el principal: la caja de Maia que
  falló ofrece Reintentar en chico y es una salida. No se ve; se usa en cada
  captura de `mirar` y de toda maqueta.

**v1.65, navegar las jugadas de la partida** (27-dic, noche; etapa 4,
"Navegar las jugadas de la partida", Juan 9-dic: *"si quiero ver qué pasó
antes tengo que deshacer"*). En la partida de Posiciones, tocar una jugada
de la tira (en la compu, de la planilla) o ‹ › muestra la posición de
después de esa jugada sin deshacer nada; la partida sigue en la última.
`POS.mira` es el índice de `POS.fens` que se ve (null en la última; no se
guarda con la partida), `vistaPos` lo lee con su tope y `irAVistaPos` lo
cambia y repinta. Mirando atrás: el tablero dibuja `POS.fens[k]` con la
flecha de `POS.ucis[k - 1]`, sin pieza elegida ni Pista; la jugada vista
lleva `.aca` (en el celu, subrayado de acento solo mirando atrás, §1.10;
en la compu, el fondo de acento al 14 % que antes llevaba siempre la
última, `:last-child`); el subtítulo dice "Después de 3.Bc4" o "La
posición de arranque" (`textoMirando`, pura, con su prueba). **Tocar el
tablero mirando atrás vuelve a la última**, quieto, sin elegir pieza;
**Deshacer mirando atrás, el primer toque, solo vuelve** (deshacer una
jugada que no se veía hacía saltar el tablero); Pista y Nota vuelven y
actúan; Abandonar y Otra vez vuelven; el momento crítico, si salta
mirando atrás, vuelve y repinta entero. La jugada del motor que llega
mientras se mira atrás no arrastra la vista. Teclado (compu): ← → de a una,
Inicio y Fin a las puntas, como en la Partida; **← ya no deshace** (lo
hacía desde la v1.2.1): deshace Ctrl/Cmd+Z, que ahora dice el `title` de
Deshacer. El fundido de la izquierda de la tira va solo con jugadas
escondidas de ese lado (`fundidoTiraPos`, `scrollLeft > 0`; revisor de UX,
v1.1.2), y la vista se recentra si la tira cambia de ancho
(`ResizeObserver`). Prueba de unidad (qué se marca, el tope, el
subtítulo con negras y desde la 37) y `mirar` ("navegar:", captura
`posicion-atras`). Segunda vuelta del revisor de UX: la tira se desliza
al pasar de jugada (`deslizarTiraPos`, 180 ms con `curvaEntra`, como
`moverTira` de la Partida, solo desde `irAVistaPos`; abrir, una jugada
nueva y el cambio de ancho van en seco; tocarla o la rueda la sueltan);
fundido también a la derecha cuando hay jugadas escondidas de ese lado
(`cortaDer`); la vista lleva `aria-current` y sin manito ni hover (salvo
con nota); en la compu la planilla se centra de a renglones enteros (28);
‹ › del celu en `--tenue`, como los de la tira de la Partida.
- **Decisiones**: 4 variantes sobre la pantalla (`pantallas()` en vacía,
  última, atrás, arranque, con negras y abandonada, en el celu, 386 y los
  cuatro de compu), eligió el revisor de UX la A con ajustes: ‹ › de 40
  (toque de 48 con `::before`) a los lados de la tira, como el pie de la
  Partida; en la compu, ‹ › al pie de la planilla con su raya, como lo
  que Juan aprobó de la Partida (v0.171). La tira pasa de 24 a 40 de alto
  y empuja 16 px todo lo de abajo, fijo en todo estado. Perdieron: B,
  ‹ › en la fila de Deshacer (la parte en dos renglones en todo ancho); C,
  sin flechas y "Volver a la última" al mirar atrás (en el celu no se pasa
  de a una con un toque de 48, y el botón corría las acciones 40 px cada
  vez); D, otra fila de acciones mirando atrás (una zona de toda la
  partida que cambia de forma, y "Jugada 3 de 7" no cerraba). Con el
  revisor de ajedrez: mirando atrás no se mueve ni se arma variante (lo
  que se juzga cuenta una sola línea; para explorar está Analizar). Cada
  cuánto: varias veces por partida, sobre todo al terminar o después de un
  error. Queda en duda (va al resumen): que Deshacer mirando atrás solo
  vuelva; "Seguir desde acá" (recortar hasta la vista) no se hizo: cambia
  para qué sirve el botón.

**v1.64.1, recargar deja en Mis posiciones, Armar y Aprender** (26-dic,
noche; segundo ítem, de Arreglos: "Actualizar lleva siempre al inicio",
Juan 9-dic). La pantalla ya se anotaba en `history.state` sobre la misma
dirección (`irAPantalla`, para que recargar no dé 404 en GitHub Pages), y la
entrada sobrevive a recargar, pero al arrancar nada la leía salvo la
partida de Posiciones (`abreLaGuardada`, v1.49). Ahora
`volverADondeEstaba` (al final del `try` del arranque, en `gestos.js`, para
que `ARM` y `EXPL` ya existan; la primera vuelta quedó después del `catch`
y fuera del alcance de `VISTA`) vuelve a Mis posiciones, a Armar con su
tablero y su turno, y a Aprender con su camino y su lado. Lo que cada
pantalla necesita lo anota ella en su propia entrada con
`anotarEnLaEntrada` (`motor.js`), desde `pintarArmar` y `pintarExpl`.
`pruebas/recargar.mjs`, que corre `mirar` ("recargar:"), entra a cada una,
le cambia algo propio, recarga y mira que siga igual; lo legal al lado: la
app abierta a secas va al inicio. Probada con el error metido (sin la
llamada, tres OJO) y sin él (cero). `window.__expl.estado()` suma el
camino y el lado para el arnés.
- **Decisiones**: sin variantes (comportamiento). Se lee `history.state` y
  no se anota la pantalla en el `#` ni en `?`: el `#` ya es el link de
  Posiciones y del profe, y `history.state` es lo que ya había. Mis
  posiciones vuelve sin el modo Editar (es un modo de un momento). **Queda
  sin hacer** (sigue el ítem abierto): la Partida en su jugada y el Mes con
  su mes, que necesitan volver a leer sus datos de la caché y del usuario
  (esperan lo que arranca solo); y abrir la app instalada desde el ícono
  después de que Android la mató, que no tiene entrada del historial:
  hace falta guardar la última pantalla en `localStorage`. Se usa cada vez
  que Juan recarga o Chrome recarga una pestaña vieja.

**v1.64, Abandonar** (26-dic, noche; etapa 4, "Abandonar", Juan 9-dic: *"no
hay botón de abandonar"*). En la partida de Posiciones, un renglón tenue
"Abandonar" con una bandera, al pie, en el lugar donde cae la tarjeta del
final (`#posAbandonarFila`, después de `#posFin` en `cuerpo.html` para que
`.posProfeFila + #posFin` siga valiendo, y también después de la nota y de
Maia: la primera vuelta lo puso antes y empujaba la caja del momento
crítico 68 px, casi al borde de abajo a 760). Tocarlo termina la partida como
perdida: `POS.abandono` guarda el número de jugada del FEN de ese momento,
`finPos` devuelve "Perdiste · Abandonaste en la jugada N" (con
`abandono: true`), y `juegoPos` da `game_over` para que el tablero no deje
mover y el motor no conteste, en un solo lugar (la respuesta en curso se
corta con `cancelarMotorPos`). La tarjeta aparece donde estaba el renglón,
sin fundido, y el renglón desaparece. **Deshacer saca el abandono**, no una
jugada, y queda prendido aunque no haya jugada de Juan. El resto sale de
`finPos` como cualquier final: la anotación en Mis posiciones (si hubo
jugada de Juan, `anotacionMis`), el objetivo (perdido: "El motor la veía
…"), el PGN (`pgnDePos`: 0-1 o 1-0 según el color de Juan) y el texto del
profe en primera persona ("Perdí (abandoné en la jugada N)", `textoProfe`,
y `PROFE.md`). `datosSigue`/`posDeDatos` lo guardan: recargar con la
partida abandonada la deja abandonada; en su fila de Mis posiciones no
queda partida (está terminada). En la compu va adentro del panel, en una
fila propia de la grilla (la 5, arriba de Deshacer; la 4 es de la nota
mientras se juega y del final al terminar, y `mirar` vio el renglón encima
del título de la nota en la primera vuelta), pastilla de 32 con el hover de
las otras; al terminar la 5 queda vacía y el final toma el hueco. Prueba de unidad (los dos colores, con objetivo) y `mirar`
("abandonar:", captura `posicion-abandonada`): la tarjeta cae donde estaba
el renglón, nada se mueve y Deshacer lo devuelve.
- **Decisiones**: 4 variantes sobre la pantalla (`pantallas()`, a mitad,
  abandonada y con la hoja de "+" abierta), eligió el revisor la B con
  ajustes. Perdieron: A, adentro de la hoja de "+" (otro alcance, "+"
  promete una partida nueva, lo que se le pasó a Juan en la v1.6, y alarga
  una hoja que a 760 ya se baja adentro); C, bandera en la cabecera (el peso
  del "+" para algo de pocas veces al mes, muerta con la partida terminada,
  y en la compu la fila de pastillas se salía del panel); D, tercera en la
  fila de Analizar y Copiar (la parte en dos renglones en todo ancho y es
  otro alcance). Cada cuánto: pocas veces al mes. Sin confirmación: Deshacer
  la devuelve (Juan, 10-dic). El toque de 48 solo a lo ancho del texto más
  12 por lado, no todo el pie, para que un toque perdido no abandone.
  Abandonar aparece recién con la primera jugada de Juan (revisor de UX,
  segunda vuelta: sin jugar, el final quedaba sin "Otra vez" ni nada que
  analizar, y en ajedrez eso no es abandonar); en la compu guarda su lugar
  con `visibility: hidden` (`.sinJugada`) para que la nota abierta no salte
  49 px con la primera jugada. **Se acepta** que con el momento crítico
  abierto el renglón baje 106 px al abrirse la caja arriba suyo (`mirar`,
  "quieto"): es el último renglón de la pantalla y un control de pocas veces
  al mes, y ponerlo arriba corría la caja del crítico, que es lo que importa
  mientras se juega. **Se acepta** también que el aviso de prueba de abajo
  lo tape con el crítico abierto: el aviso dura unos segundos y Abandonar no
  se toca en serie. "[celu] La tarjeta
  del final de Posiciones vive de 40 px" no se resuelve: se patea, sin
  empeorar (la tarjeta ocupa el alto que ya tenía el renglón); sigue en el
  lavado de la partida. Queda en duda: Pista y Nota siguen viéndose
  prendidas con la partida terminada (va a esa misma pregunta). "Ofrecer
  tablas", la otra mitad de "Terminar" de lo básico de `NORTE.md`, no entra:
  contra el motor no hay a quién ofrecérselas con sentido (el motor no
  "acepta" como una persona); se anota en la hoja. **Por qué este módulo no
  lo necesita** (rumbo, 2-ene, al archivar el ítem): contra el motor y contra
  Maia no hay una persona que acepte, lichess no ofrece tablas contra la
  máquina y Abandonar ya cubre "Terminar" de lo básico (`NORTE.md`).

**v1.63.3, los modos de una pantalla también se miran en la compu** (26-dic,
noche; prevención pendiente de la v1.63, primera parte, no cuenta como
ítem). La pasada de compu de `mirar` prendía y fotografiaba solo los
`[aria-pressed][id]`; "Editar" de Mis posiciones no lo lleva porque su
rótulo pasa a "Listo", y por eso la ✕ salió de 48 en la compu. Ahora
recorre también `[data-modo][id]`: lo llevan `misEditar` y `btnGirar`, y
`btnAlts` lleva su `aria-pressed="false"` desde el HTML (lo ponía solo el
JS al pintar). `npm test` ("todo botón de modo lo recorre la compu",
`estaticos.mjs`) exige uno de los dos en todo botón cuyo `onclick` da vuelta
una variable (`X = !X`). En la app no cambia nada que se vea.
- **Decisiones**: sin variantes (no se ve). Un atributo propio en vez de
  `aria-pressed` en Editar, porque un botón con `aria-pressed` no debe
  cambiar de rótulo. Se descartó detectar los modos haciendo clic en todo
  botón de la zona: navega, borra o empieza partidas y cambiaría las
  capturas que siguen. Quedan para otra noche el hover sin aire y el aviso
  de PNG de maquetas viejos (Prevenciones pendientes).

**v1.63.2, la fila marcada de la tabla del inicio ya no se corre** (25-dic,
noche; segundo ítem, de compu: "[PC] La fila marcada se corre 3 px en la
tabla del inicio", revisor de UX, v1.44). `.lista > div.sel` pone un borde
de 3 y descuenta el relleno en el celu (12 − 3 = 9), pero en la tabla de la
compu (inicio y "Partida por partida" del Mes) el relleno de la fila lo
pisaba una regla más específica y el rival de la marcada quedaba en 124
contra 121. En `estilos-compu.css`, la marcada lleva `padding-left:
calc(var(--e-4) - 3px)` con la misma especificidad, después. Medido a 1000,
1366 y 1920: 121 en las tres filas; el celu, igual (27). La medida
`marcadaCorrida` (`tira.mjs`, en `MEDIDAS_POR_CAPTURA`) lo vigila en toda
captura.
- **Decisiones**: sin variantes (ajuste de un valor). Se descuenta del
  relleno, como en el celu, en vez de pasar el borde a un `box-shadow`
  interior: es la misma regla en los dos anchos. Se ve siempre que hay una
  partida marcada (desde la v1.44, la última analizada).

**v1.63.1, el link sigue la partida solo si es el mismo** (25-dic, noche;
error de la v1.63, lo vio la OJO del momento crítico de `mirar`). La v1.63
seguía la partida guardada de una posición con cualquier link a esa
posición, también con otro nivel o con `critico=si`; la v1.49 la seguía
solo con el mismo `#…`. En `abrirPosicion`, un link la sigue si
`POS.url` de la guardada termina en ese link (`mismoLink`); si no, empieza
de cero con "Recuperarla". Tocar la fila (`seguir: true`) la sigue siempre.
- **Decisiones**: sin variantes (comportamiento). Lo que manda el profe
  ahora (otro nivel, el momento crítico) le gana a la partida vieja, que
  vuelve con Recuperarla. Probado en Chromium: la fila sigue, Posición
  inicial empieza de cero y Recuperarla la devuelve, recargar la conserva;
  `mirar` abre el momento crítico en la jugada 14.

**v1.63, cada posición guarda su partida a medias, y se borra** (25-dic,
noche; ítem de la etapa 4 "La partida contra el motor sobrevive a salir").
Hasta acá se guardaba una sola partida, la de "Seguís jugando"
(`localStorage.posEnCurso`, v1.49), y empezar otra la pisaba sin
preguntar; y nada de Mis posiciones se podía sacar a mano. Ahora:
- **La partida a medias vive en la fila de su posición** (`partida` y
  `fenAct` de cada entrada de `misPosiciones`). `guardarSigue` la escribe
  también ahí (`guardarEnFila`, pura): terminada o sin jugadas, la fila
  queda sin partida; y la fila sube arriba (la lista va por la última vez
  que se tocó; la fecha cambia solo si la partida cambió). El renglón de
  la fila es la partida: "Jugada 14 · le toca al motor" (`renglonesDeFila`,
  con el color y el rival de la partida). "Seguís jugando" se fue.
- **La inicial y las armadas son una fila más**, con su link de `#fen=` y
  "Desde la inicial" o "Armada" donde las otras dicen la apertura. Para eso
  `abrirPosicion` les pone clave a todas las jugables (antes solo a las de
  un link).
- **Seguir y empezar otra.** Tocar la fila, o el mismo link del profe (el
  mismo `#…` con que se empezó, como en la v1.49: otro nivel o
  `critico=si` es lo que pide ahora, y empieza de cero con "Recuperarla";
  arreglado en la v1.63.1, lo vio la OJO del momento crítico de `mirar`),
  sigue la partida de esa posición (`abrirPosicion` la levanta con `posDeDatos`;
  la que está en el tablero se abre tal cual, `irAPos`). Posición inicial y
  Jugar de Armar (`seguir: false`) empiezan otra, y si la de esa posición
  tenía jugadas, el aviso "Empezaste de cero" (corto: "…desde la inicial"
  no entraba en un renglón a 386) trae "Recuperarla" (no "Deshacer", que en la partida es volver una jugada;
  revisor de UX), que la devuelve al tablero (`seguirLaDeAntes`). El aviso va al final de
  `abrirPosicion`: cambiar de pantalla lo borraba.
- **Editar.** A la derecha del rótulo "Mis posiciones" (texto en
  `--acento`, tocable en 48 × 48; con mouse, subrayado al pasar, como
  `.enlace` y `.avisoAccion`, y no la pastilla del hover genérico). Pone una ✕ tenue en cada fila (48 en el celu, 32
  en la compu, §1.12);
  editando, la fila no abre nada (`aria-disabled`, fuera del Tab, sin mano
  ni hover). La ✕ saca la fila (`sacarDeMis`) y avisa "Borraste «…»" con
  Deshacer (`devolverAMis`: vuelve a su lugar con su partida y sus notas,
  y dos Deshacer no la duplican). Si era la del tablero, deja de guardarse
  (`POS.borrada`) y se va `posEnCurso`, para que la próxima jugada o tapar
  la app no la vuelvan a poner.
- **"Sin terminar" pasa a "Sin empezar"**: con la partida en la fila, ese
  renglón queda solo para un link abierto sin jugar (revisor de UX).
- **Lo guardado antes**: al levantar `posEnCurso`, si era de la inicial o
  armada sin fila, o de un link sin partida en su fila, se le arma
  (`levantarSigue`).
- En la compu la grilla va a `minmax(340px, 1fr)`: con la ✕ el título sigue
  en un renglón y a 1366 son tres columnas. Medido el alto de cada fila
  con Editar y sin él: 58 a 386 y 412, 78 de 1000 a 1920, igual en los dos.
- **Decisiones**: cuatro variantes (pruebas/maqueta-borrar.mjs, tirada):
  A una sola guardada y un "⋯" con Borrar en cada fila; B varias a medias
  (hasta 3) en "Seguís jugando" y deslizar para borrar; C la partida en la
  fila de su posición, una sola lista y "Editar"; D una pantalla "Elegir
  posiciones" con casillas. El revisor de UX eligió **C con ajustes**: es la
  única con una fila por cosa (en B la misma posición salía dos veces), el
  control aparece solo cuando se lo pide (borrar es un par de veces al mes);
  A perdía por seis "⋯" a la vista para una acción rara y porque "⋯" ya es
  "cómo se juega"; B, porque el gesto no se ve y no tiene par con el mouse;
  D, por pesada. **Varias a medias, una por posición**, sin tope aparte
  (manda `TOPE_MIS`): abrir otro link del profe no pisa nada, que era el
  caso. El rótulo sigue "Mis posiciones" (la maqueta decía "Mis partidas",
  que chocaba con "5 posiciones" del título). La ✕ en tenue y no en rojo:
  se deshace, y el rojo es de categoría. Sin ✕ al pasar el mouse fuera de
  Editar: la misma mecánica en los dos anchos. Empezar de nuevo encima de una a
  medias avisa con "Recuperarla" en vez de preguntar (Juan, 10-dic: "me parece
  bien" que no pida confirmación). Una fila con partida a medias muestra la
  partida y no "Lograda": lo logrado vuelve al terminarla (se acepta: es lo
  que está pasando ahora en esa posición). Cada cuánto: la entrada, varias
  veces por semana; borrar, un par de veces al mes. **Queda**: con la app
  instalada, abrir desde el ícono después de que Android la mató va al
  inicio (la partida queda arriba en su fila); si Juan prefiere que abra
  derecho en la partida, es un cambio chico. Y el aviso en la compu sigue
  el ítem abierto de dónde va.

**v1.62.2, la gente que se termina, con el mismo verbo** (25-dic, noche;
prevención pendiente "Los estados de un mismo umbral, dichos con el mismo
verbo", de la v1.62). Con apertura y gente, cuando la gente dejaba de
llegar el renglón decía "El motor la sigue con el libro: la gente se
terminó en 3.Bxa6.", y sin apertura el mismo corte (menos de 20 partidas,
`planGente`) dice "casi no llega". Ahora: "…la sigue con el libro: después
de 3.Bxa6 la gente casi no llega." (`textoGente`, `src/posicion.js`). La
prueba `umbrales` de `analisis.test.mjs` agrupa las ramas por predicado y
exige el verbo común.
- **Decisiones**: sin variantes (texto en el mismo lugar). Se tomó el verbo
  de la rama sin apertura porque es el que eligió el revisor de UX en la
  v1.62 ("se terminaron las partidas" se leía como partidas terminadas de
  jugar). "Se terminó el libro" del renglón de la apertura queda: es otro
  corte. Se ve poco (una práctica con apertura y gente que llega lejos).

**v1.62.1, el Mes vacío dice por qué** (24-dic, noche; segundo ítem, de
Arreglos: "«Ninguna de estas partidas es de ese usuario.» cuando todas son
asistidas"). La rama de vacío de `pintarMes` (`src/mes-pintar.js`) decía
esa frase siempre que no quedaba ninguna jugada, y era falsa en cuatro
casos: todas con asistencia, sin jugadas tuyas, por correspondencia (sin
cadencia comparable: `elegidasDeCadencia` devuelve el censo vacío; pasa
también a mitad del análisis si las primeras son de correspondencia), y
nada a esta profundidad. `porQueVacio(d, otraProf)` (`src/tablas.js`,
pura, junto a `elegidasDeCadencia`) arma la frase con las palabras de
`origenLargo` y del detalle de "afuera", juntando las causas que haya:
"Ninguna de las 4 partidas analizadas entra en los números: 1 tiene
asistencia en vivo, que no mide juego propio; 1 no tiene jugadas tuyas; 2
son por correspondencia, que no tienen reloj comparable."; con una, "La
partida analizada no entra en los números: es por correspondencia, que no
tiene reloj comparable." (sin el "1", revisor de UX); con partidas a otra
profundidad en "Todo lo analizado", "Ninguna de las 3 partidas analizadas a
esta profundidad entra…" y "Hay 2 analizadas a otra profundidad…" (revisor
de ajedrez: sin "a esta profundidad" el total no era el de todas; causa B,
cada mitad de la frase se había probado sola); "Todavía no hay partidas analizadas de este mes." y, en
"Todo lo analizado", "Todavía no hay nada analizado a esta profundidad."
más las que hay a otra profundidad. Y la rama vacía pinta el selector de
cadencia con lo que hay (nada: se esconde); antes quedaba el del mes
anterior. Prueba de unidad con la tabla de las cuatro, de a una y juntas.
Visto en la app con la partida de prueba pasada a correspondencia
(`TimeControl "1/259200"`): dos renglones a 412 y 386.
- **Decisiones**: sin variantes (texto en el mismo lugar, `#capMes`). Una
  frase que nombra todas las causas y no solo la primera: pueden venir
  juntas, y "afuera" ya las cuenta por separado. Se usa poco (un mes
  vacío). `porQueVacio` llama "correspondencia" a todo lo que quedó afuera
  por cadencia: vale porque con la vista vacía la cadencia elegida es null
  (`elegirCadencia` cae a la que hay; lo verificó el revisor en 20.000 casos
  y una prueba lo fija). **Quedan**: el lavado del Mes vacío (Relleno: las
  secciones y "Cómo se leen estos números" se abren a nada, y la lista dice
  "85 de precisión" debajo de "no entra en los números"), y que
  `juntarTodo` (`src/mes.js`) descarta en silencio las partidas cuyo
  análisis no coincide o que fallan al leerse (Arreglos).

**v1.62, el rival juega lo que juega la gente** (24-dic, noche; ítem "El
motor juega lo que juega la gente" de la etapa del Explorador). Con
`gente=si` en el link de Posiciones, el rival (el motor o Maia) elige sus
jugadas de apertura como la gente de 800 a 1400 de `gente.json`, el
archivo de Aprender. Vive en `posicion.js`, junto a la apertura del link:
`genteDelLink`, `GENTE_MINIMO`, `planGente` (hasta dónde llega la gente en
lo jugado: "sigue", "fin" en la jugada k, "noEsta", "sinGente"),
`elegirDeGente` (la jugada, con el peso de cuántas la jugaron),
`cuantaGente` y `textoGente` (el renglón), puras y con su prueba
contra el archivo de verdad; y `jugadaDeGente`, que llama
`jugadaDeApertura` (el motor) y el camino de Maia en `turnoDelMotor`.
`gente` va adentro de `POS.ap` (`{ nombres, linea, gente, link }`, con
`&gente=si` en el `link`): así pasa sola por la partida guardada
(`datosSigue`), Mis posiciones (`claveMis`; el nombre, "Como la gente",
en `nombreApMis`) y Copiar para el profe. `GENTE` y `cargarGente` se
mudaron de `explorador.js` a `motor.js`: el link se abre al arrancar,
cuando `explorador.js` todavía no corrió; al bajar repinta Aprender o
Posiciones. Se baja solo con un link que la pide; si falló, se vuelve a
probar con el próximo link que la pida.
- **El criterio**: al azar, con el peso de las partidas; solo las que juega
  al menos el 3 %, el corte de la tabla de Aprender (lo que juega el rival
  se encuentra ahí). `variedad=no`, la más jugada; `mucha`, todas las del
  archivo (1 % o más) con su peso, para que salgan 2.f4 o 1.Nf3, que a este
  nivel se cruzan (revisor de ajedrez; antes era la raíz); contra Maia,
  siempre `poca`. El corte infla la principal: tras 1.e4 e5, 2.Nf3 la juega
  el 61 % y sale el 66 %. El nivel no rige,
  como en el libro. Termina en la primera posición de lo jugado que no está
  en el archivo (20 partidas en el millón, hasta la jugada 12), sin vuelta;
  Deshacer la recupera porque se recalcula de lo jugado. Gente contra gente
  (3.000 partidas sorteadas) se termina en la jugada 4 a 7 en el 88 %; con
  las de Juan, a la 6 llega el 30 % ("El archivo de la gente, medido").
  Con `apertura`, la gente elige solo entre las de libro que la siguen
  (`candidatas` de `planApertura`); si ninguna de las de la gente está ahí,
  o la gente se terminó, el libro como siempre; con `linea`, la línea
  manda. Fuera de la apertura, la gente no juega.
- **El renglón** (`#posApertura`, el de la apertura), **impersonal**: dice
  cuánta gente juega la última jugada, no quién la hizo. Sin apertura, "El
  motor juega como la gente de 800 a 1400: 1.e4 la juega el 66 %."
  (antes de la primera, sin los dos puntos; "toda la gente" si la hizo
  cada partida de ahí, "casi toda" si redondea a 100; "…; la gente casi no
  juega 1…a5." si no está en el archivo; el 3 % es para elegir, no para
  contar: con `mucha` sale 2.f4, el 2,9 %, y el renglón lo dice), "Después de 3.Bxa6 la gente casi no llega:
  el motor juega por su cuenta.", "La gente de 800 a 1400 casi no llega a
  esta posición: …" y "No pude bajar lo que juega la gente: …". Con
  apertura cambia solo el "la sigue": "Defensa siciliana. El motor la sigue
  como la gente: 2.Nf3 la juega el 43 %.", "…; 3…Be7 la juega el 1 % de
  la gente." (bajo el 3 %: la eligió el libro o Juan, y no se dice "como la
  gente"), "…; la gente casi no juega …" o "… la sigue con el libro: la gente se
  terminó en 7.f3.". En `mirar`: `posicion-gente`, `posicion-gente-fin` y
  `ancho-1366-posicion-gente`, con `variedad=no` para que la captura no
  dependa del sorteo.
- **Lo que corrigió el revisor de ajedrez antes de subir**: el renglón
  decía "El motor jugó 2.Nf3, como el 43 %…", y después de cambiar de
  color o de rival a mitad le adjudicaba al rival una jugada de Juan
  (causa B: `textoApertura` ya había elegido "La partida dejó" por eso; la
  prueba ahora recorre una línea y exige que ninguna frase diga "jugó");
  "la sigue como la gente" cuando la jugada la eligió el libro porque la
  gente casi no la juega; ">99 %" en jugadas que hizo cada partida de ahí
  (`enteroPct` llamado con k y n inventados; ahora con los de verdad, y
  "toda la gente"); y en `PROFE.md` "1.e4 sale dos de cada tres veces"
  (sale tres de cuatro: el reparto es entre las del 3 % o más) y "con
  `linea`, la línea va primero", que se leía como que después jugaba la
  gente. En la segunda vuelta, el `mucha` nuevo hacía jugar 2.f4 y el
  renglón decía "casi no la juega" (causa B: el corte de elegir se usó para
  contar); la prueba ahora sortea en cada variedad y exige que el renglón
  de después no diga "casi no". Aprobado con eso. El revisor de UX aprobó con
  dos textos: "Con 3.Bxa6 se terminaron las partidas de la gente" decía
  otra cosa (no terminaron: quedan menos de 20) con otras palabras que
  `noEsta` y Aprender ("no llega"): ahora "Después de 3.Bxa6 la gente casi
  no llega"; y "juega lo que juega la gente" pasó a "juega como la gente",
  como la rama con apertura. El peor caso a 386 (nombre de 28 letras,
  12…Nbc6, "casi toda la gente") da dos renglones, lo reservado. **Quedan** en Arreglos: un FEN con enroques "-" en una posición
  con los enroques intactos no encuentra la del archivo ("casi no llega");
  y con apertura, si la gente no bajó o no llega, el renglón no lo dice.
- **`PROFE.md`** suma `gente`, con los números sacados del archivo
  (1…e5, el 56 %; 3…Bc5 en la italiana, el 26 %; la gente se termina con
  6…h6 en 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 h6).
- **Decisiones**: sin variantes (comportamiento, y el texto del renglón que
  ya existe en el mismo lugar). Un parámetro del link y no un control en
  "Cómo se juega": es el profe el que arma la práctica, como `apertura` y
  `variedad`; un control en la hoja es forma nueva y queda para Relleno
  si Juan lo quiere usar sin link. Se descartó que la gente juegue fuera de
  la apertura nombrada (rompería lo que pidió el profe) y que vuelva a
  jugar después de terminarse por una transposición (como el libro: salir
  no tiene vuelta). Se usa cada vez que el profe la pone en un link. En
  duda: si `poca` (la de fábrica) tendría que ser también el piso del
  archivo, como `mucha`, y no el 3 % que infla la principal. Con `linea`
  sola la gente no sigue al terminar la línea (el revisor recomienda que
  siga, como con `apertura`): a Relleno, con su renglón.

**v1.61, en qué jugada te equivocás, en el explorador** (23-dic, noche;
segunda mitad del ítem "Tus partidas al lado de la gente", que se cierra).
En Aprender, debajo de la tabla (`#explSeva`, primero de los renglones de
"desde acá", antes de "terminaron acá" y de la gente) va un renglón: "Desde acá hasta la jugada 12 te equivocaste en 9 de las 17
analizadas; el primer error cayó más seguido **en la 6**: 6 veces, 3 con
6.Be2." Sale de las partidas analizadas: al tener las partidas,
`leerMalasExpl` lee de la caché del análisis las que están (con la
profundidad, la variante, el modo y el mate a la vista de ahora, como "Todo
lo analizado") y, con `derivarFilas` sobre las primeras 24 jugadas, guarda
en cada partida sus `malas` (`malasDeFilas`: Error, Omisión o Error grave
de Juan). `seVaMio` cuenta, por posición como `arbolMio`, la primera mala
desde la posición, por número de jugada en la línea que mira Juan (con una
transposición que llega en otro ply, la numeración es la del camino), y
saca las partidas sin ninguna jugada de Juan entre acá y el tope.
**Va debajo de la tabla y no en el resumen de arriba** (revisor de UX,
segunda vuelta): arriba aparecía, desaparecía y cambiaba de alto según la
posición, y las filas saltaban hasta 75 px bajo el dedo al bajar por la
línea; abajo puede variar sin mover nada que se toque. `mirar` lo mide
("la tabla al bajar por la línea": el borde de arriba de la tabla igual en
posiciones con y sin analizadas). El esqueleto (dos renglones) sale solo
si alguna partida de esa posición está en la caché (`enCache`, marcado
antes de pedir el libro): si no, no viene nada y no se pide el libro.
`fraseSeVa` arma el renglón: con malas (la jugada más repetida con su
propia cuenta, "siempre con", "con jugadas distintas", dos empatadas,
tres o más "repartido entre", todas distintas "de la 3 a la 6"), una sola,
ninguna, ninguna analizada, las analizadas con otra profundidad o variante
(dichas, no contadas, como el `otraProf` del Mes), y nada pasada la jugada
12 (lo dice `finExpl`). En el inicio dice "Hasta" y desde una jugada
"Desde acá hasta". Mientras lee, el esqueleto (solo si cambió algo en la
caché y hay qué leer: si no, la vuelta son milisegundos); si la caché no
se puede leer, "No se pudo leer lo analizado; se prueba de nuevo al volver
a Aprender.", y al volver se prueba. Se vuelve a leer al entrar a Aprender
si cambió la cantidad de cosas en la caché (analizaste un mes en el medio)
o la profundidad, la variante, el modo o el mate a la vista. En `mirar`:
`aprender-seva`, `aprender-seva-fallo` y `ancho-1366-aprender-seva`, y el
renglón en sus salidas (leyendo, falló, sin analizar, negras, antes y
después del tope). **Sin ninguna analizada no va el renglón**: lo dice el
pie, corto ("Tus partidas de chess.com con blancas, todas las cadencias,
ninguna analizada.": uno más largo sumaba un renglón y pasaba la pantalla
16 px), porque es el caso más común de Juan y arriba empujaba la
tabla 51 px fuera de la ventana a 1366×768 (lo midió `mirar`, que exige 0
ahí). Las capturas de Aprender cambian por ese pie. Y **se acepta**, como
la tabla de seis filas de la v1.60, que con el renglón la pantalla de
1366×768 baje unos 10 px (`aprender-seva`): lo que dice depende de la
posición y no se puede reservar.
- **Decisiones**: cuatro variantes sobre la app (`pantallas`, ocho estados:
  a mitad, inicio, le toca al rival, analizadas sin malas, ninguna
  analizada, leyendo, falló, negras; celu, 386 y los cuatro de compu): A un
  renglón en el resumen, B una tira de barras por número de jugada, C una
  columna "Se te fue" en el grupo Vos de la tabla, D una sección propia
  abajo con su tablita (estructural). Eligió el revisor de UX la A: cae
  donde Juan eligió el 22-dic el resumen de "desde acá" (DISENO §2) y no el
  detalle en cada fila (la C, que además no entraba a 386 —lo dijo la
  medida nueva de la noche, `tablaAncha`— y contestaba otra pregunta); la
  B sumaba un segundo gráfico al lado de la única barra que Juan aceptó y
  perdía con qué jugada; la D quedaba 230 a 280 px fuera de la ventana en
  la compu. En la revisión de la versión frenó la A tal cual (arriba de la
tabla, el salto al encadenar, y el esqueleto que aparecía sin que viniera
nada): se mudó abajo de la tabla, que es además donde no repite el "Desde
acá" del renglón de la barra. Ajustes suyos: "te equivocaste" y no "se te fue", que en el
  Resumen de la Partida es `seTeFue`, otra cuenta (solo perdidas); la
  jugada con su propia cuenta; "hasta" y no "antes de" la 12, que el
  criterio incluye; la jugada con su número; "No se pudo", la voz de la
  app; el estado pasada la 12. El revisor de ajedrez frenó la primera
  vuelta por tres frases falsas y dos leves, todas arregladas: sin "desde
  acá", "hasta la jugada 12 no te equivocaste" negaba la jugada que
  acababas de tocar; con tres empatadas nombraba dos; "ninguna analizada"
  con partidas analizadas a otra profundidad; "antes que nada" con todas
  distintas no decía nada (ahora "cada vez en una jugada distinta, de la 3
  a la 6"); y la numeración con una transposición en otro ply. Suyo
  también "el primer error cayó" en vez de "la primera vez". Aprobó el
  criterio: sin la Imprecisión (a 800-1400 sería ruido), la primera mala
  desde acá (después del primer error la partida ya es otra), libro y
  forzadas afuera solas. Se usa cada vez que Juan baja una jugada en
  Aprender. **Queda** (Relleno): el detalle de la D (Jugada / Partidas /
  Con) como lo que aparece al tocar el renglón, igual que el porcentaje; y
  "¿esta jugada que tocaste fue la mala?" en la fila. En duda: un "Error"
  en modo crítico de +8 a +6,5 cuenta como "te equivocaste" aunque la
  partida no se fue (fiel a la tarjeta; en el modo amigable no pasa), y si
  hace falta decir de cuántas tuyas salen las analizadas (el resumen de
  arriba ya dice el total).

**v1.60.1, "de N meses" cuenta solo los meses de la cadencia elegida**
(22-dic, noche; Arreglos, revisor de ajedrez de la v1.31). En "Todo lo
analizado", el renglón de arriba de los cuadros decía "de N meses" con
los meses del barrido entero, antes del filtro de cadencia: con 10 min
elegido podía nombrar meses sin ninguna de 10 min, y el plegable daba ese
rango. Ahora `barrerCache` guarda el mes de cada partida en paralelo
(`mesesDe`, como `cadencias` y `desenlaces`), y `datosDeTablas` cuenta
meses, desde y hasta con `mesesDeLasElegidas` sobre los mismos índices que
las cifras; los índices salen de `elegidasDeCadencia` (en `tablas.js`,
pura), que es lo que la prueba mira con datos. `origenCorto` y
`origenLargo` leen `d.meses`, `d.desde` y `d.hasta`.
- **Decisiones**: un solo predicado para qué partidas entran (el filtro de
  cadencia) y de ahí todo, también los meses; `TODO.meses` queda solo para
  el renglón del registro. El revisor de ajedrez pidió sacar el filtro a
  una función pura: la primera prueba buscaba el texto y dejaba pasar un
  mutante sin filtro (la trampa de la v1.36.1). Se ve cada vez que se mira
  "Todo lo analizado" con más de una cadencia; en las partidas de prueba no
  cambia nada a la vista (una sola cadencia por mes).

**[PC] El explorador en la compu, con la gente** (22-dic, noche; sin
versión propia, va con la v1.60). En `estilos-compu.css`: "Blancas sacan"
en un renglón y el renglón de grupos sin aire arriba (con eso, a 1366 la
tabla de 1.e4 c5 2.Nf3 entra sin scroll); y el anillo de foco de las filas
sobre el borde del fondo estirado 8 px (revisor de UX; ya estaba desde la
v1.55: el fondo sobresalía 6 px del anillo). Va con sombras: arriba y abajo
por dentro de cada celda y, en las puntas, una copia de acento 8 px afuera
con la del fondo encima, 2 px más chica. Se probó una pseudo con `position`
en la fila (borra los `box-shadow` del fondo) y el outline por dentro
(quedaba pegado al texto). Capturas del celu iguales al byte (salvo las de
Aprender, que cambian con la v1.60).

**v1.60, tus partidas al lado de la gente** (22-dic, noche; primera mitad
del ítem "Tus partidas al lado de la gente" de la etapa del Explorador). La
tabla de Aprender pasa a dos grupos: **Vos** (Partidas, Sacaste) y **La
gente** (La juega, y "Blancas sacan" o "Negras sacan" según tu color), en
tenue. `gente.json` se baja la primera vez que
se entra a Aprender (`cargarGente`, no al abrir la app) y se busca **por
posición** (`gentePara`, con `claveGente` del FEN): "La juega" es qué parte
de las partidas de esa posición la jugó, y "Sacan" los puntos del color de
Juan (ganadas más medio de tablas), lo mismo que "Sacaste", también en la
jugada del rival; con menos de 10 partidas de esa jugada, "—" (`POCAS_GENTE`).
Debajo de la tabla, de cuántas sale: "La gente: 23.606 partidas pasaron por
acá." **Lo tuyo también se cuenta por posición desde ahora** (`arbolMio`,
con las claves de cada partida calculadas una vez, `clavesExpl`): la v1.55
lo contaba por secuencia ("se acepta: casi no pasa"), y al lado de la gente
eso decía "0" y "Nunca la jugaste" de 3.Nf3 en 1.d4 Nf6 2.c4 e6 a quien la
jugó por 1.c4 e6 2.d4 Nf6 (revisor de ajedrez; el London y la italiana
pasan igual). Las filas (`filasJuntas`): las tuyas primero, en su orden,
y después las de la gente que no jugaste, si las juega el 3 % o más; esas
dicen "0" partidas y "—" sacaste, y se pueden bajar (el subtítulo dice
"Ninguna partida tuya pasó por acá"). Las columnas de la gente están siempre,
para que nada salte al bajar jugada tras jugada: en esqueleto mientras
baja, con "—" si la posición no está en el archivo ("La gente no llega hasta
acá: menos de 20 partidas de 800 a 1400 pasaron por esta posición.") o si
no se pudo bajar ("No se pudo bajar lo de la gente; se prueba de nuevo al
volver a Aprender.", y al volver se prueba). El pie suma de dónde sale. El
título de cada fila dice las dos cosas, con la gente en partidas ("la juega
en 7 de 59 partidas: muy pocas para un porcentaje"); en la del rival que
nunca te jugaron, "Nunca te la jugaron"; en una tuya que el archivo no
tiene, "La gente casi no la juega".
`claveGente` y `leerGente` pasaron a `src/analisis-posicion.js`;
`gente/clave.mjs` las saca de ahí, así hay una sola cuenta de la clave en
JavaScript. En `mirar`: `aprender-gente`, `aprender-gente-fallo` y
`aprender-gente-386` (la jugada más larga con conteos de tres cifras). "Blancas sacan" va en dos renglones en el celu (en uno ensanchaba la
tabla 30 px a 386) y en uno en la compu. **Se acepta** que en la compu una
tabla de seis filas o más haga scroll (1.e4: 38 px a 1366): con la gente,
las filas dependen de la posición y no se puede reservar el alto. Por lo mismo, mientras se leen tus partidas el esqueleto tiene las filas
que la gente ya garantiza desde ahí (si bajó; si no, cuatro), y **se
acepta** que crezca al llegar una jugada tuya que la gente juega menos del
3 % (`mirar`: "un esqueleto no tiene el alto…", 277 → 326 con a6): crece
por abajo y no mueve nada de lo de arriba.
- **Decisiones**: cuatro variantes sobre la app (`pantallas`, seis estados:
  a mitad, inicio, le toca al rival, bajando, la gente se termina, negras;
  celu y los cuatro tamaños de compu): A una columna "Gente" con el %, B dos
  grupos, C dos renglones por fila, D la gente en su tabla aparte
  (estructural). Eligió el revisor de UX la B: es la única que deja todos
  los números en columnas que se comparan entre filas sin sacar ninguno (la
  A sacaba lo que saca la gente y su "Gente" no decía de qué era el %; la C
  pasaba los números a prosa y doblaba el alto; la D iba contra el ítem,
  "en la misma fila", y en la compu dejaba 53 a 95 px fuera). Ajustes
  suyos: cada grupo centrado con su raya solo sobre sus columnas; "Sacan"
  en plural (con "Saca", en la jugada del rival se leía como del que
  juega); "0" y "—" en las filas que no jugaste (el cero es un dato, la
  raya es que no hay de qué sacar el porcentaje); las columnas quedan con
  "—" cuando la gente se termina, en vez de irse. El revisor de ajedrez
  frenó la primera vuelta por cuatro cosas, todas verificadas: la
  transposición (arriba), "Sacan" sin denominador (el 51 % de las filas de
  lo hondo sale de menos de 10 partidas, y un 86 % de 7 se leía como un 51 %
  de 11.476: de ahí el renglón con n, el título y el "—"), "Sacan" que en la
  jugada del rival se leía como del que juega (de ahí el color en el
  rótulo; el revisor de UX había cambiado "Saca" por "Sacan" pensando en el
  sujeto), y el corte de 5 %, que dejaba afuera 2.Qh5 (4 %, lo que más
  enfrenta este nivel con negras) y 3...Nd4 en la italiana: bajó a 3 %, y
  1.e4 queda en seis filas. Se usa cada vez que Juan
  baja una jugada en Aprender. **No se tomó** su "1 tablas" → "1 tabla":
  "tablas" es invariable en ajedrez (se hacen tablas, no una tabla) y es
  como lo dice toda la app (`textoMarcador`). **Queda** la segunda mitad
  del ítem, en qué jugada se le suele ir la evaluación en esa apertura, que
  pide las evaluaciones guardadas de cada partida. En duda: el corte de 10
  partidas para mostrar "Sacan" (el margen, como en el Mes, queda con el
  ítem del porcentaje con pocas partidas de Relleno), y cuánto tarda contar
  por posición con muchas partidas en el A54 (cada partida pasa una vez por
  chess.js, ~24 jugadas, la primera vez que se dibuja).

**v1.59, el explorador dice cuánto sacaste en porcentaje y con qué**
(22-dic, de día; pedido de Juan sobre el resumen del 19-dic: *"no entiendo
qué significa la columna puntos"*). La columna "Puntos" (8½ de 14) pasa a
**"Sacaste"** con el porcentaje de los puntos posibles (`pctPuntos`, en el
bloque de tablas: 61 %, ganar 1, tablas ½, por `enteroPct` como todo
porcentaje de la app desde la v0.158; un `textoPct` nuevo chocaba con el de
las tablas y escribía "—"), y el pie lo explica: "Ganar suma 1 y tablas ½:
100 % es ganarlas todas", solo si hay algún porcentaje a la vista. Arriba de
la tabla, bajo el camino, un **resumen de dónde estás** (`resumenExpl`,
`#explRes`): "Desde acá sacaste 59 % de los puntos" (en el inicio, "Con
blancas sacaste…"), una barra de 12 px en tres tramos sin números
(`--res-gane`, `--res-tablas`, `--res-perdi`: de claro a oscuro, siempre
desde tu lado, también con negras) y la leyenda con los tres números, con
`data-de` a su tramo; "N tablas" va en el centro de su tramo y a 8 o más de
los de las puntas (`ubicarLeyendaExpl`, que se vuelve a correr si cambia el
ancho). La barra es aria-hidden: lo que dice está en la leyenda. Cuenta
todas las que pasaron por ahí (`arbolMio` suma ahora `gane`, `empate` y
`perdi` totales, también las que terminaron o se cortaron ahí), así que va
también al final de la rama; y como con filas eso no cerraba con la tabla,
el renglón de abajo dice "1 partida terminó acá." (`finExpl`, que junta los
cuatro casos del renglón). Mientras se leen las partidas, el esqueleto del
resumen y el de la tabla tienen el alto de lo que llega (el de la tabla era
4 px más bajo desde la v1.55: la fila de verdad mide el botón más el
borde). El título de cada fila (`textoFilaExpl`) dice "14 partidas: sacaste
61 % de los puntos (7 ganadas, 3 tablas, 4 perdidas)". `textoPuntos` se fue.
**Se acepta**: tablas contra perdidas da 2,6:1 en la barra, debajo del 3:1
de un gráfico, porque la leyenda dice lo mismo con texto.
- **Decisiones**: dos tandas dibujadas sobre la app, las dos elegidas por
  Juan. La primera, la columna: A puntos (la de antes), B porcentaje, C
  barrita por fila, D tres números; ganó la B (se compara de un vistazo; la
  C repetía la barra luminosa que el revisor sacó en la v1.55, la D obliga
  a la cuenta de cabeza). Juan pidió la B con el detalle de la C "al
  tocarla", y como tocar la fila ya baja a la jugada, la segunda tanda:
  1 el % como botón que abre la barra debajo de la fila (dos blancos en una
  fila, fácil de errar en el celu), 2 el título de la columna alterna toda
  la columna a barritas, 3 el resumen de dónde estás arriba de la tabla;
  ganó la 3: no suma nada para tocar y el detalle de la jugada sale al
  bajar a ella. Se usa cada vez que se baja una jugada. El revisor de UX
  sacó los números de adentro de la barra (repetían la leyenda) y con eso
  la bajó de 22 a 12; el de ajedrez sumó "de los puntos" (en las partidas
  de Juan hay 5 tablas en 138 con blancas: "68 %" se leía como ganadas).
  Queda en duda comparar el detalle de dos jugadas hermanas (hay que entrar
  y volver); si molesta, la 2 se suma sin rehacer nada. Y el porcentaje
  con pocas partidas (el 96 % de las filas son de una): a Relleno, el
  margen como en el Mes.

**v1.58, Maia: un rival que juega como una persona** (21-dic, de día; pedido
de Juan: *"me choca mucho que no juegue como humano… los errores que comete
no son realistas"*; probó la página aparte en su A54 y dijo *"dale,
metela"*). En "Cómo se juega" de Posiciones, **Rival** es Maia o Motor, y la
fila de abajo cambia: **Rating** (600 a 2600, de lichess) o **Nivel** y
**Variedad**. La chica de Maia-3 (5M): en el A54 arranca en 2,2 s y
tarda 83 ms por jugada, sin trabar la pantalla.
**Cómo está hecho** (`src/rival.js`, pedazo nuevo, y `posicion.js`):
- **Un solo número dice contra quién**, `NIVEL_POS`: 1 a 8, el motor; 600 a
  2600, Maia (`esMaia`, `rivalValido`). Así la partida a medias, el
  arranque y lo logrado guardan el rival sin campos nuevos. Los nombres
  salen de `nombreRival` y `quienRival`: ningún texto dice "el motor" sin
  preguntar.
- **Lo que eligió Juan aparte de lo que se juega**: `RIVAL_ELEGIDO` (con
  `ULTIMO_NIVEL` y `ULTIMO_RATING`, en `localStorage`). El rival de un link
  vale para esa partida; Posición inicial y Armar vuelven al elegido. Antes
  un link con `nivel=6` dejaba el 6 para la próxima. "Jugar contra el
  motor" (la salida de la falla) tampoco lo pisa.
- **El link**: `maia=1000` (`maiaDelLink`, redondea a la lista), que le gana
  a `nivel`. Con `objetivo` y sin ninguno de los dos, va contra el motor
  aunque Juan tenga elegida a Maia: ganarle a uno que se equivoca no prueba
  que era ganada.
- **Bajar**: solo si alguien la elige, una vez (`traerMaia`, `MAIA.estado`).
  Empieza al elegirla, no cuando le toca. El progreso va en la nota de Rival
  (la hoja tapa lo demás) y en la caja `posMaia`; si falla, Reintentar o
  Jugar contra el motor. Mientras baja, Juan juega y dicta igual. Ya
  bajada, anda sin conexión.
- **La jugada** (`jugadaDeMaia`): se sortea según el reparto entre las
  legales y se corta la cola que pasa del 95 %; con apertura en el link,
  entre las de libro. La demora es inventada (`esperaDeMaia`): de medio
  segundo a unos cuatro, según cuánto dé para dudar (la entropía).
- **Stockfish sigue** para la Pista, los momentos críticos, medir el
  arranque y el análisis. Contra Maia arranca recién cuando uno de esos lo
  pide.
- **Lo logrado** (`anotarTerminada`, `renglonesMis`): un nivel y un rating
  no se comparan. Cada uno guarda su mejor logro (el de Maia, en `maia`) y
  se muestra el del rival que pide el link; "Sin lograr en nivel 6" si solo
  se logró contra Maia. Cuenta quién **movió** (`nivelMin`, `maiaMin`), no a
  quién se eligió; si movieron los dos, el que no es como lo pide el link
  (`rivalQueCuenta`).
- **Terminada la partida, cambiar de rival o de variedad es para la próxima**
  (`alFin`, `rivalJugado`): el subtítulo, el PGN y el texto del profe siguen
  con los de esa partida. Con los niveles ya pasaba.
- **Si Maia falla**, sea al bajar, al pensar o porque se cae, queda en
  "fallo", con Reintentar y Jugar contra el motor.
**Medido por el revisor de ajedrez** (modelo de la app, ~570 partidas): a 1000
le gana a 600 (+16 =3 −5) y pierde con 1600 (+3 −21); con mate en una lo
juega 34 % a 600, 53 % a 1000 y 69 % a 2600 (99 posiciones); con dama contra
rey ahoga 6 de 10 a 1000, y pierde los finales de tablas: por eso `PROFE.md`
dice `nivel` para finales. De libro, a 600 y a 1000 elige algo a más de 0,3 de la mejor
el 14 % de las veces, y no se filtra: son los errores de una persona.
- **Decisiones**: cuatro variantes en celu y compu, en cinco estados: A una
  sola lista con los dos, B Rival y debajo su fila, C una tira arriba del
  tablero que abre "Contra quién", D en Nueva partida. Eligió el revisor de
  UX la **B, con los selects y las pastillas de la app** en lugar del
  segmentado y el − / + que traía la maqueta. A mezcla dos escalas; C baja
  el tablero 48 px por algo que se elige casi una vez; D reemplaza la
  partida y no se pasa por ahí desde un link. Cada cuánto se usa: quién es,
  casi una vez; el rating, cada varias partidas. **De fábrica sigue el motor
  en 4**: 15 MB no se bajan sin que nadie los pida. Contra Maia la fila
  Variedad no está: ella ya varía sola. **Se acepta** que la hoja se baje
  adentro a 760. En duda: qué rating le queda bien a Juan (a 600 le ganó
  cómodo las dos; se le sugirió 900 a 1000), si la demora se siente bien, y
  si de 1800 para arriba tiene que jugar siempre el mate en una (lo propuso
  el revisor de ajedrez; no se hizo porque Juan juega más abajo).

**v1.57, la jugada elegida y las pendientes se leen** (21-dic, noche;
primer ítem, de Relleno, "La jugada elegida y las pendientes, por debajo de
4,5"; lo de lichess sigue esperando a Juan). La elegida (`.jg.sel`) iba en
el color de su categoría sobre un fondo del 20 % de ese mismo color: 3,5 a
4,0. Ahora la jugada va en `--texto` (`.jg.sel .sa`, tira y planilla), y el
fondo baja al 10 % de su color: el símbolo y el fondo dicen la categoría, el
subrayado de acento sigue diciendo "estás acá". En la planilla de 1000 o
más, que no lleva fondo, la jugada también va en `--texto`: sobre el renglón
tenue de `.aca` su color daba 3,8 a 4,1 (ya estaba; lo encontró la medida
nueva). Las pendientes (`.jg.pend`) pasan de `--tenue` al 40 % (~2,1) al
gris del rival (`--rival`, 4,6) sin opacidad, y su número deja de
apagarse. Todo en `estilos.css` y `estilos-compu.css`; `revision.js` no
cambia.
**Dos medidas nuevas**: la prueba "las jugadas escritas pasan 4,5…" de
`analisis.test.mjs` suma la elegida (la jugada en `--texto` a 4,5 y el
símbolo a 3 sobre el tinte, en las once y el rival, en la tira y la
planilla, leyendo el porcentaje del CSS); y `elegidaEnCadaCategoria`
(`tira.mjs`, aparte), que `mirar` corre a 412, 386, 850 y 1366: pinta una
jugada de la tira y una de la planilla con cada categoría, el rival y la
pendiente, la marca elegida y corre `textoSinContraste` sobre ella.

- **Decisiones**: cuatro variantes de la elegida (A fondo al 10 %, B la
  jugada en `--texto`, C sin fondo, D fondo neutro) y tres de las
  pendientes (P1 como estaban, P2 el gris del rival, P3 el gris y un
  punteado); eligió el revisor de UX la **B con el fondo al 10 %** y la
  **P2**. A fallaba en el rival (4,04), D en las tres; C pasaba pero en la
  tira el subrayado solo sería también la marca del mouse, y cambiaba
  §1.10. El 10 % es el tinte más alto con el que el símbolo de las once
  pasa 4,5 sobre `--fondo` (genial, 4,60); el del rival da 4,0 y se mide
  como ícono (3). P3, descartada: el punteado ya es "lo que señala la
  frase". **Se acepta** que una pendiente propia sea del mismo gris que una
  jugada del rival: un gris que pase 4,5 y sea otro tendría que ser más
  claro, la pendiente no lleva símbolo y dura lo que tarda el análisis. La
  elegida se ve en cada jugada que se mira, o sea siempre. Quedó en duda:
  en la planilla de la compu, la elegida en `--texto` se parece a la jugada
  con el mouse encima (que enciende el texto); la separan el subrayado de
  acento y la negrita (el revisor lo cerró: el hover no tiene negrita, ni
  subrayado, ni renglón). **Se acepta** que la elegida inventada en la cola
  («… Rb7», sin `.sa`) quede en `--tenue` (5,3 medido): el gris dice
  "todavía sin veredicto", como las pendientes. Lo que levantó el revisor, el
  renglón `.aca` de la planilla que baja siete categorías de 4,5, va a
  Arreglos con variantes.

**v1.56.1, de qué lado jugás sale de una sola fuente** (20-dic, noche;
segundo ítem, de Arreglos, "De qué lado jugás sale de dos fuentes"). La
fila del inicio sacaba el lado del JSON de chess.com (`ladoEnJuego` sobre
`r.meta`) y los números del PGN (`ladoDelUsuario` sobre `r.cab`): con un
cambio de nombre (JSON "juan", PGN "juanviejo") la fila decía "jugaste con
blancas", Precisión decía "analizada" y la partida no entraba en los
números. Ahora `ladoDelUsuario` (pedazo `mes.js`) usa `ladoEnJuego(r.meta)`
siempre que la partida tenga JSON, y el PGN solo en una partida pegada; el
barrido del Mes (`barrerCache`) le pasa el JSON a la partida que arma
(`meta: g`). **Y el giro del tablero**, una tercera fuente que encontró el
revisor de ajedrez: `GIRADO` leía `cab.Black` del PGN al abrir una partida
de la lista (`inicio.js`, la parcial y al terminar) y al tocar una fila del
Mes (`mes-pintar.js`); ahora es `ladoDelUsuario(R) === "b"` en los tres.
Pruebas nuevas en `analisis.test.mjs`: JSON y PGN con nombres distintos,
en los dos sentidos, y la pegada sin JSON; y una estática, ninguna
comparación de `cab.White`/`cab.Black` contra `USUARIO` fuera de
`ladoDelUsuario` (atrapa toda copia futura). Que difieran de
verdad en chess.com sigue sin verificarse (haría falta un usuario que se
cambió el nombre).

- **Decisiones**: sin variantes (comportamiento, no se ve con nombres
  iguales). Manda el JSON porque la lista sale del archivo del usuario en
  chess.com, que siempre lo nombra con el nombre de hoy; el PGN guarda el
  que tenía al jugar. `esAsistida` sigue leyendo el nombre del rival del
  PGN, del lado que dice el JSON: el entrenador no se cambia el nombre. Se
  usa en cada partida del Mes y en cada partida abierta desde la lista.

**v1.56, las jugadas escritas llegan a 4,5** (20-dic, noche; primer ítem
de Relleno, "El texto de las jugadas por debajo de 4,5", porque lo que
queda del Explorador espera los sitios de lichess). La tira y la planilla
pintan la jugada misma con su color, y es texto de 12,5 a 14 px. (1) **La
jugada del rival** se apagaba con `opacity:.55` sobre `--tenue`: 2,9 en la
tira y 2,7 en la planilla, debajo hasta de un ícono. Ahora lleva la clase
`.rival` (en `celda`, `segundos` y la pérdida de `pintarTira`, pedazo
`revision.js`) y su color es `--rival`: `--tenue` mezclado con lo que
tiene atrás hasta 4,6 (80 % sobre `--fondo` en `.tira`, 88 % sobre
`--superficie` en `.jugadas`; en el renglón de la jugada elegida, `.aca`,
que es un poco más claro, `--tenue` con 10 % de `--texto`). Mismo
apagado, medido. (2) **Cuatro
categorías como texto**: `--ct-genial`, `--ct-mejor`, `--ct-grave` y
`--ct-forzada` en `:root` (`estilos.css`): más luz con el mismo tono y la
misma saturación, hasta 4,6 o más sobre `--superficie` (genial con 3 % de
`--texto`, mejor `#42a642`, grave `#ff5555`, forzada con 45 % de `--texto`).
La primera vuelta sumaba `--texto` a las cuatro (97, 92, 82 y 87 %) y el
revisor de UX la frenó: lavaba los colores, y el grave quedaba del salmón
de la omisión (ΔE 7,3) y la forzada del gris del rival (1,15 de luz). La
prueba "las jugadas escritas pasan 4,5 y no se juntan con sus vecinas"
(`analisis.test.mjs`) lee los tokens y exige 4,5 contra cada fondo y una
distancia ΔE entre vecinos. La
jugada usa `var(--ct-X, var(--c-X))`: las otras siete pasan y quedan
iguales. El símbolo suelto, el borde de la tarjeta y la insignia siguen con
`--c-` (DISENO §1.2). (3) **[PC]** La primera de las tres mejores
(`.alt.primera .as`, `estilos-compu.css`) pasa a `--ct-mejor`: daba 4,26.
(4) **La medida** (prevención, causa B): `textoSinContraste` en
`MEDIDAS_POR_CAPTURA` de `tira.mjs` compone en cada captura el color con su
alfa y la opacidad de los antepasados contra lo pintado atrás
(`elementsFromPoint`, también con `pointer-events: none`) y pide 4,5, o 3
a un símbolo sin letras ni números y al texto grande.

- **Decisiones**: sin variantes (ajuste de valores; ningún lugar nuevo).
  De las tres salidas del ítem se eligió **subir la luz solo donde pintan
  texto y apagar al rival con un color**: dejar la excepción escrita
  dejaba la jugada del rival ilegible al sol, que es para lo que se mira la
  tira, y subir los tokens `--c-` cambiaba el borde y la insignia que Juan
  ya lee. El rival queda en 4,6, por debajo de casi toda jugada propia
  (4,6 a 7,3), así sigue diciendo de quién es. Se usa cada vez que se mira
  una partida. **Queda afuera, a Relleno**: la jugada elegida (`.sel`), que
  se pinta sobre un fondo del 20 % de su propio color y da 3,5 a 3,9 (la
  nueva medida la marca); arreglarla cambia cómo se marca "estás acá" y se
  cruza con el hover de la planilla, así que va con su propio ítem. Y las
  pendientes (`.pend`, `opacity:.4`), que van en el mismo ítem. La medida
  saltea el texto tapado por otra caja y el que tiene atrás una transición
  en curso (la barra de evaluación creciendo): los dos daban falsos.

**v1.55.1, lo que scrollea de costado con nombres largos** (19-dic, noche;
segundo ítem, de "La compu, lo que quedó": los tres de la misma causa,
juntos). Lo marcaban `largos.mjs` y `mirar` con la partida de nombres de
25 letras. (1) **El Resumen del celu** (`#resumen`): el nombre va en la
misma `.nom` que la tabla de la compu (`nomCab`, que sube arriba en
`pintarResumen` para servir a las dos) y corta con "…" a 112 px; con un
nombre que entra no cambia nada (capturas del celu iguales al byte). A 386
medía 483 en 358. (2) **[PC] La planilla con reloj a 1000**: las columnas
de las jugadas ceden de 96 a 72 y de 120 a 96 (`minmax`) cuando el panel
no llega; medía 359 en 338. (3) **[PC] El Resumen a 1000**: la columna de
las categorías pasa de 132 a 100 entre 1000 y 1099 (lo justo para "?? Error grave" en un renglón), y los nombres se
reparten el resto (el 34 % de la v1.7 no la dejaba ceder), para que cada
nombre deje ver 110.

- **Decisiones**: sin variantes (ajuste de valores sobre lo que ya
  estaba): cortar con "…" es lo que el Resumen de la compu hace desde la
  v1.22, y ceder ancho solo cuando no entra deja todo igual donde entra.
  Se descartó partir el nombre en dos renglones (un nombre de chess.com no
  tiene espacios y quedaría cortado al medio). Cada cuánto: el Resumen, al
  terminar cada partida; la planilla, siempre en la compu.

**v1.55, Aprender: el explorador de aperturas con tus partidas** (19-dic,
noche; primer ítem de la etapa del Explorador, "La pantalla, con tus
partidas primero", que el revisor de rumbo puso primero esa misma noche
porque los números de la gente esperan la red: `explorer.lichess.ovh`,
`database.lichess.org` y `lichess.org` dan 403 del proxy desde la nube,
verificado). (1) **El módulo**: un tercer botón en la barra, **Aprender**
(el gorro de graduado), con el explorador como entrada; cuando lleguen
Lecciones la entrada pasa a ser una lista y esto una hija, como Mis
posiciones (v1.37). Vista `aprender` en `mostrarVista` (con barra, `HAY`
siempre), `#zonaExpl` en `cuerpo.html`, pedazo nuevo `src/explorador.js`
(22 pedazos). (2) **Los datos**: todas las partidas de `MESES` del usuario,
de a tres pedidos, sin las variantes; de cada una, las primeras 24 jugadas
en SAN (`sansDelPgn`, que da lo mismo que chess.js en todos los PGN de
prueba) y los puntos de Juan (1, ½, 0, de `resultadoDeLado`). Se leen al
entrar, una vez por sesión y usuario, con una barra "Leyendo tus partidas
de chess.com: 4 de 14 meses"; no se guardan (el mes en curso cambia, y
leerlas son segundos). (3) **La pantalla**: arriba Blancas | Negras (cambia
el árbol entero y gira el tablero; vuelve al inicio), el tablero con la
última jugada, el nombre de la apertura con su ECO (el último nombrado del
libro a lo largo del camino; "Fuera del libro" si nunca lo hubo), el camino
tocable (Inicio 1.e4 c5 2.Nf3; en el inicio no va) y la tabla Jugada |
Partidas | Puntos (`arbolMio`: la más jugada arriba; los puntos como 8½,
`textoPuntos`). Tocar una fila baja un nivel. Estados: cargando (el tablero
desde el principio y un esqueleto de filas: al llegar no salta nada), sin
usuario ("Ir a Análisis"), final de rama ("Ninguna partida tuya siguió
desde acá."), sin partidas de ese color. "Las tablas cuentan ½" en su
propio renglón y solo con tabla. (4) **La compu**: el tablero a todo el
alto (100vh − 88, como Posiciones) y el panel a la derecha (360–480) con
32 desde la casilla y el sobrante repartido a los dos lados; la fila
entera se ilumina con el mouse y su jugada se dibuja en el tablero (una
sola flecha: la de la última se esconde, `flechaExpl`); ← vuelve un paso,
↑ ↓ recorren las filas y Enter baja, con el renglón de atajos al pie (sin
tabla, solo "← vuelve una jugada"). Botones a 36 en la compu, 44 en el
celu; el camino a 32 de alto con 44 de toque. (5) **El arnés**: `mirar`
saca `aprender` y `ancho-1366-aprender` con partidas de mentira
(`window.__expl.datos`/`ir`) y mide el final de la rama. (6) **Lo que corrigió el
revisor de ajedrez**, con las 269 partidas reales de MewoneX (`api.chess.com`
contestó): qué partida entra es una sola función pura en el bloque de
tablas, `partidaExpl` (sin 960, sin las "desde posición" —`initial_setup`
distinto o `[SetUp "1"]`: había una de Juan de 2021 con ventaja—, de Juan,
con resultado y jugadas; puntos de `resultadoDeLado`), probada con cada
código de resultado; el tope de 24 medias jugadas ya no se hace pasar por
final (`arbolMio` cuenta `cortadas` aparte, por `sigue`, y la pantalla dice
"Tus partidas se miran hasta la jugada 12."; 241 de 269 partidas pasan el
tope); el nombre sale de `aperturaHastaAca`, el criterio de la tarjeta
("Variante normal" sola no es un nombre: después de 2…Nc6 decía "Variante
normal C44" y ahora "Apertura de caballo de rey C40"); `sansDelPgn` saca
las variantes anidadas. Fuera del libro sigue el último nombre, como
lichess y la cabecera de la Partida (se acepta; lo recomendó el revisor).
(7) **El foco hace lo del mouse** (revisor de UX, segunda vuelta): la fila
con foco dibuja su jugada en el tablero y lleva el fondo del hover y el
anillo en la fila entera (`tr:has(button:focus-visible)`). **Se acepta**
el OJO "un aviso de prueba taparía algo en aprender": tapa una fila de la
tabla, que se puede bajar, no el tablero, como `.posGuardada` en
Posiciones; si Aprender tiene alguna vez un aviso propio, va arriba de la
tabla.

- **Decisiones**: cada cuánto se usa: algunas veces por semana, para
  estudiar, nunca durante una partida; alcance: tus partidas y aprender
  aperturas, y después lo de la gente y Lecciones. **Dos tandas de
  variantes** (no commiteadas). Celu: A, módulo "Aperturas" con tablero
  grande y tabla; B, hija del inicio de Análisis con tablero chico; C,
  hija de Posiciones con filas con barra de frecuencia; D, módulo
  "Aprender" con tablero chico y barras. El revisor de UX eligió el lugar
  de la D con la forma de la A: Análisis es "tu mes" y Posiciones
  arranca partidas (C ponía "Aperturas" junto a Posición inicial y
  Armar, alcance distinto en la misma fila); "Aprender" no hay que
  renombrarlo cuando lleguen Lecciones, y las barras de "Aperturas"
  prometen estadísticas; el tablero de 120 no se lee; la barra de
  frecuencia repetía el número con lo más luminoso de la pantalla y no
  iba a decir de quién es cuando llegue la gente. En la compu no ganó
  ninguna de las cuatro (eran el celu reubicado); segunda tanda nacida
  en la compu: X1 tablero alto y panel libre, X2 el panel como tarjeta
  (como Posiciones), X3 dado vuelta, X4 nombre y camino a todo el ancho
  arriba. Ganó X1 con ajustes: X2 no alineaba con las casillas y
  enmarcaba el hueco, X3 contradecía el resto de la app y X4 sacaba el
  tablero de la ventana. Los botones dicen "Blancas" y "Negras" y no
  "Con blancas": la prueba de que no vuelva la tabla "Por color" prohíbe
  ese texto, y el grupo se llama "Jugaste con". **Por secuencia y no por
  posición**: dos órdenes que llegan a lo mismo son dos filas (se acepta:
  con tus partidas casi no pasa en las primeras jugadas). **Todas las
  cadencias juntas** (se acepta: para qué jugás pesa más que el ritmo; un
  filtro, si Juan lo pide). **Atrás del celu sale del módulo**, no
  vuelve una jugada (se acepta: el camino está a la vista; si molesta, a
  Relleno). Quedó en duda: la mitad de abajo del panel de la compu queda
  vacía con pocas filas (la va a llenar la columna de la gente), y "8½ de
  14" en una sola columna en lugar de Partidas | Puntos. Contra "Lo básico
  de cualquier app de ajedrez" (`NORTE.md`): mirar atrás (el camino),
  volver (la barra), el tablero (gira con el color); copiar la posición y
  que recargar deje la línea no están: a Relleno.

**v1.54, el momento crítico, por partida y apagado de entrada** (18-dic,
de día; pedido de Juan). Hasta la v1.52 frenaba en toda partida de
Posiciones; Juan, al preguntar si saltaba siempre: *"en un simulador de
partida… me parece que no tiene mucho sentido. O al menos no algo que esté
prendido todo el tiempo"*, y eligió que se prenda por partida, apagado de
entrada. (1) **El interruptor**: `POS.conCritico`, falso en cada
`abrirPosicion` salvo que el link traiga `critico=si` (`criticoDelLink`:
`si`, `sí` o `1`; lo demás, apagado). "Otra vez" (`deNuevoPos`) lo
conserva: es la misma posición. Viaja en la partida que sobrevive a salir
(`datosSigue`/`posDeDatos`; lo guardado antes, sin el campo, vuelve
apagado) y en los dos links de Copiar para el profe (`&critico=si`, y
`PROFE.md` lo explica). (2) **Dónde se mira**: `mirarCritico` no le pide
nada al motor si está apagado, y `turnoDelMotor` vuelve a leer
`POS.conCritico` justo antes de frenar (la regla de la v1.52: apagado
durante la espera, no frena); `criticoAca` también lo pide. Apagarlo con la
caja del momento crítico abierta, vacía y sin dictado, la cierra; con algo
escrito queda como nota pendiente. Prenderlo o apagarlo a mitad entra en
los cambios del texto del profe. (3) **La fila**: "Momentos críticos",
no/sí, con la nota tenue "Solo en esta partida", en la hoja que pasa a
llamarse **"Cómo se juega"** (antes "Motor, color y sonido": con la fila
nueva el título ya no decía lo que había adentro), después de "Jugás con"
y antes del sonido (primero lo de la partida, después lo de todas). En la
compu, pastillas no/sí como las demás filas; el botón sigue "Nivel 4 ·
blancas". (4) **La hoja del celu, con tope de alto** (`verHojaPos`): con
la fila nueva, a 412×760 tapaba 21 px del tablero y perdía el velo claro.
Ahora hace lo de la hoja de la Partida (`verAjustes`, v1.27): arranca 8
debajo del tablero con sus letras, lo demás se baja adentro con la cabecera
fija, y con menos de 180 libres no se achica más y vuelve el velo. A 760,
"Sonido al mover" queda asomando (27–29 px adentro); al alto de Juan (~810)
entra todo. Nueva partida (`data-velo`) no cambia.

- **Decisiones**: cada cuánto se usa: se decide una vez al arrancar una
  partida, y solo en las que Juan juega para practicar pensando en voz
  alta. Cuatro variantes del lugar (tira `critico-*-juntas`, no
  commiteada): A, fila en la hoja de cómo se juega; B, un renglón tenue
  debajo de la tira ("Sin momentos críticos · prender"); C, un chip en la
  fila de Analizar; D, la A más "· críticos" en el subtítulo de la
  cabecera. Antes de dibujar se descartó la hoja de Nueva partida: su
  alcance es desde dónde se arranca, no cómo se juega, y no dejaría
  prenderlo en la partida en curso. El revisor de UX eligió la A con
  ajustes: el alcance es el de nivel, variedad y color, y lo que se elige
  una vez va escondido; la caja ya dice qué es cuando aparece, así que la
  D sumaba un dato que nadie pidió ("críticos" suelto hay que
  descifrarlo); la B dejaba a la vista algo de una vez y empujaba 25 px la
  fila de Deshacer, y en 1366 caía sobre las letras del tablero; la C partía
  la fila en dos en todos los tamaños. Ajustes suyos: el plural
  ("Momento crítico: sí" se lee como "este es un momento crítico"), la
  nota "Solo en esta partida" (sigue a "Solo en el nivel 8" y es lo que la
  distingue de nivel y color, que se guardan), el título nuevo y el tope
  de alto en vez de achicar los 12 entre campos (§1.7). Se descartó
  también apagarlo para siempre y un interruptor en Ajustes (lo propuse
  como opciones; Juan eligió por partida). No se guarda la última elección
  a propósito: es de la partida, no de Juan. Queda en duda si "Otra vez"
  tiene que conservarlo (hoy sí) y si "Posición inicial" debería heredarlo
  de la que estaba (hoy no: es otra partida). Los dos ítems ⏸ del momento
  crítico en la hoja siguen en pie: hablan del criterio, no de cuándo está
  prendido.

**v1.53, la daily ya no dice "Pensó: sin reloj"** (18-dic, noche; primero
de Arreglos, del revisor de ajedrez sobre la v1.23.1). Las daily de
chess.com traen `[TimeControl "1/259200"]` y `%clk` en cada jugada, pero
`leerCadencia` da null a propósito (una jugada cada tantos segundos no se
resta como un reloj), así que `tieneReloj` daba false y el cuadrito decía
"sin reloj", que era falso. Ahora `prepararPartida` devuelve también `clk`
(hay algún `%clk`, viaja por `motor.js` y `inicio.js` igual que `reloj`) y
`sinRelojDice(r)` (bloque puro) dice qué poner cuando no hay reloj para
restar: sin `%clk`, "sin reloj"; con `%clk` y TimeControl `1/N`, "diaria";
con `%clk` y una cadencia que no se lee ("-", sin TimeControl,
"40/7200:3600", "0+1"), "sin medir". La planilla y el Mes no cambian
(siguen con `tieneReloj`). De paso, `HMS` pide un dígito adelante: `[%clk
::]` pasaba y se leía como 0:00. Pruebas: el literal de la daily cambia a
"diaria", y una tabla (prevención del revisor de ajedrez de la v1.23.1)
que, para cada PGN de `pruebas/` y nueve armados, compara el estado de
Pensó con una cuenta independiente sobre el texto crudo. El chequeo
estático de "la fila sin jugada dice qué pasa" mira ahora `sinRelojDice`,
y uno nuevo (revisor de ajedrez) exige `clk` en todo objeto de partida
que lleva `reloj` (si un camino nuevo arma `R` sin `clk`, la daily
volvería a "sin reloj" sin que nada se ponga en rojo). El revisor lo
probó con 66 daily reales de una cuenta pública (seis TimeControl, de
1/86400 a 1/1209600): todas "diaria"; las 242 de reloj, "reloj".

- **Decisiones**: "diaria" lo eligió el revisor de ajedrez en el ítem; se
  muestra en tenue como "sin reloj" (no es el dato). No se sumó una
  columna de tiempo para las daily: lo que se piensa en una daily son
  horas repartidas en días, y ponerlo al lado de los segundos de una
  blitz confunde. Cada cuánto: Juan casi no juega daily; es para que no
  mienta cuando abre una. Sin variantes (texto).

**v1.52, el momento crítico** (18-dic, noche; primer ítem de la etapa
"Pensar en voz alta"). En Posiciones, cuando la jugada del motor le deja a
Juan una posición donde **hay una sola jugada que sirve**, la caja de la
Nota se abre sola con "Momento crítico: ¿qué ves?" en ámbar y, adentro, en
tenue, "Contalo antes de jugar la N". No dice qué hay ni traba el tablero.
(1) **El criterio** (`momentoCritico(r, ctx)`, bloque puro; lo fijó el
revisor de ajedrez antes de dibujar, con 42 partidas sintéticas de club
contra los ocho niveles): es la cuenta de "Genial, era la única" hecha
antes de jugar. Frena si la mejor le saca a la segunda `UNICA_PCT` (13,5
puntos de probabilidad) y la mejor no es recapturar lo que el motor acaba
de comer, ni la partida está decidida (la mejor en −3 o peor, o la segunda
ya gana por 2); o si hay mate en `MATE_A_LA_VISTA` o menos que la segunda no
da. Nunca con una sola legal, en el libro (`claveLibro` en `LIBRO.pos`), con
la Pista pedida, en una posición que ya frenó (volver con Deshacer no la
repite), más de dos veces por línea (`CRITICO_TOPE`) ni a menos de tres
jugadas de la anterior (`CRITICO_SEPARA`): el mate en 3, 2, 1 frena una vez.
La recaptura sale a `esRecapturaDe(anterior, j)`, que ahora usa también
`derivarFilas`: en la rama del hueco, si Juan encuentra la jugada, la
tarjeta dice "Genial, era la única" con la misma cuenta (la del mate frena
también donde Genial no sale: una recaptura que da mate frena, a
propósito). (2) **Cuándo se calcula** (`mirarCritico`
en `posicion.js`): en `turnoDelMotor`, con la jugada del motor ya elegida y
antes de la espera, sobre la posición que le queda a Juan: el motor a
fuerza plena, MultiPV 2, profundidad 12 (`PROF_CRITICO`), con la historia y
`searchmoves` = `jugadasDeJuan` como la Pista. Lo que se sabe sin el motor
(libro, tope, separación, ya visto) se pregunta antes y no se le pide nada.
Si falla, no frena: nunca traba la jugada. La primera jugada de un link no
frena (la posición la eligió Juan). (3) **Cómo se ve** (`frenarCritico`,
`criticoAca`, en `pintarNota`): `POS.notaEditando = true` y la caja lleva
`.critico` (borde `--senal` en lugar del verde de escribir, también
mientras se dicta; en la compu, la raya de arriba); sin foco automático (en
Android abriría el teclado y movería el tablero) y sin arrancar el dictado
(eso es tocar Nota, como siempre). Una nota vieja abierta deja su lugar.
Al mover Juan, `pegarNota` borra `POS.critico`; la caja vacía no deja nota.
La Pista pedida se mira también justo antes de mostrar: tocada durante la
espera, `moverPos` la pide y la apaga (revisor de ajedrez). `POS.criticos`
guarda clave y número de jugada de cada uno, viaja con la partida que
sobrevive a salir (`datosSigue`/`posDeDatos`) y Empezar de nuevo los borra. Pruebas de unidad con las cifras de las posiciones del
revisor (la intermedia, la única que no pierde, el mate en 3 que solo
frena por la regla del mate, la recaptura, la perdida, el libro) y un caso
por regla para matar mutantes (y, de la segunda vuelta, dos reglas a la vez, el signo del mate y cada corte con su vecino); `esRecapturaDe` con chess.js sobre dos FEN.

- **Decisiones**: el criterio, en probabilidad y no en centipeones: con
  150 cp frenaban posiciones ya perdidas (33 de 79 en las partidas flojas).
  Con las guardas sale ~0,6 por partida y el 60 % de las partidas no frena
  nunca; el 69 % de los momentos gana material, salva o da mate en 8
  medias jugadas (un piso: el resto, mirado uno por uno, eran tácticas
  largas). Profundidad 12 y no 14: contra 18 marca lo mismo (26 de 31
  coinciden, igual que 14) y en el celu se estima ~0,1 s de mediana contra
  ~0,4. La forma, entre cuatro variantes (tira `critico-*-juntas`): A el
  renglón de estado de la cabecera, B una tarjeta ámbar arriba de los
  botones, C la caja de la Nota que se abre con la pregunta, D el renglón
  de la tira reemplazado y el tablero con marco. El revisor de UX eligió la
  C: el momento crítico es de la jugada que viene, como la Nota, y pide lo
  que la caja hace; en el celu aparece debajo de los botones sin empujar
  nada. A le sacaba el turno y el nivel a la cabecera y compartía renglón
  con la Pista; B empujaba la fila de botones 100 px justo cuando se la
  quiere tocar y a 1366 tapaba el tablero; D cambiaba la tira (zona fija) y
  el marco chocaba con el ámbar de la frase y el violeta de la pieza
  tocada. Ajustes suyos: el título en un renglón, el número de la jugada
  en el texto de adentro, borde y no relleno ámbar, sin foco, sin sonido
  ni movimiento. No traba el tablero: trabarlo se siente como castigo, y la
  caja abierta ya frena. Cada cuánto: una o dos veces en algunas partidas;
  en la mayoría, nunca. **Queda en duda** (revisor de ajedrez, "lo
  grande"): ganar material que se gana de dos maneras no frena (de 93
  posiciones donde la mejor gana 2 o más, frenan 16; 40 no porque la
  segunda también gana), y es lo que más se escapa en el club; sumar "el
  motor acaba de dejar algo" cambia el criterio y va con Juan. El libro
  saca también trampas de verdad (Damiano: 3.Nxe5 fxe5 4.Qh5+): la guarda
  sigue porque la pide la hoja. Y que el texto para el profe diga que hubo
  un momento crítico sin nota (a Relleno). Los números salen de partidas
  sintéticas: se recalibran con las de Juan cuando esté a prueba.

**v1.51, "acá se te fue"** (17-dic, noche; ítem "A prueba" de la etapa en
curso, del pedido de Juan del 8-dic: *"voy directo a una jugada que me
dolió, o a entender en qué momento se me fue la partida, y por qué"*). En
una partida perdida, la jugada donde dejó de estar bien. (1) **El
criterio** (`seTeFue`, bloque puro; lo eligió el revisor de ajedrez antes
de dibujar): en peones desde Juan, solo si perdió (`resultadoDeLado` da
"perdi"), con su lado, la curva completa y la última evaluación en −2 o
menos; k = la última posición en −1 o más; m = la primera después en −3
o menos desde la que no vuelve a pasar de −2; de las jugadas de Juan
entre k y m, la de mayor `caida`, y solo si es Error, Omisión o Error
grave en el modo puesto. Si no, nada (ganada, tablas, perdida por tiempo
estando bien, de a poco, nunca bien, sin lado, a medias). (2) **Abre
ahí**: con la partida ya analizada (la caché, la nube, el Mes), `IDX =
jugadaSeFue(R)` en lugar de −1 (`analizarElegida` en `inicio.js` y la
lista del Mes). A medias no salta: Juan ya está mirando otra cosa, y
sería algo que se mueve sin tocarlo. (3) **Cómo se ve** (la D del
revisor de UX con ajustes): un banderín de 8×6 en `--texto` en el aire
de arriba de la curva, sin raya (`.fueBand`; la curva deja de recortar
con `:has` y el SVG se recorta solo); parado en la jugada, el título de
la tarjeta suma "· acá se te fue" en tenue (`.fueTit`; si no entra en
un renglón baja a un segundo que queda recortado, y la tarjeta no crece:
pasa con el título más largo a 1000 y 1280: **se acepta**, lo dicen igual
el banderín y el Resumen, y es mejor que la tarjeta crezca 22 px en una zona
que está en toda la partida); y "Se te fue en 21… Rh6 ›"
primero en el Resumen (`#seFue` en el celu, `#seFueAncho` en la pestaña
de la compu), que lleva a la jugada (en el celu, además, sube a la tarjeta:
el Resumen está abajo y la tarjeta es la que dice por qué), escrita como en
el título ("21... Rh6"). En la compu, con la curva debajo de la tarjeta
(1280–1366) y en tres columnas, la curva baja a 16 de la tarjeta, siempre y
no solo en las perdidas, y el banderín cuelga centrado en ese aire
(`--aireFue`): con 8 quedaba pegado a la tarjeta (revisor de UX, segunda
vuelta). `curva.dataset.fue` dice cuál es.
Pruebas de unidad con curvas escritas a mano: el ruido alrededor de −1,
la mejor del motor que cruza el −1, la que se recupera y se vuelve a ir,
el rebote por encima de −2 seguido de un mate soltado, desde FEN con
negras, y los casos sin marca.

- **Decisiones**: el criterio salió de 12 partidas sintéticas (un lado
  con errores al azar contra Stockfish a profundidad 9) analizadas con el
  motor de la app en Node (`nube/analizar.mjs`), porque `api.chess.com`
  devolvió "Archive crawl was too heavy" y no se reintentó. Tres reglas:
  A, la jugada que cruza el −1 (descartada: marcaba ruido entre −0,99 y
  −1,04, o la mejor del motor); B, la mayor caída entre la última vez
  bien y la perdida (la elegida); C, la mayor caída de la partida (la que
  el ítem descarta: marcaba una caída que después se recuperó). Con −2 y
  no −1 como "bien" marcaba la consecuencia y no la causa. Sin medir: las
  sintéticas pierden casi siempre de un golpe, y en el club el rival
  devuelve material; cuántas partidas de Juan quedan sin marca por la
  guarda se mide cuando la API responda. La forma: cuatro variantes del
  lugar (A raya roja y banderín en la curva más una raya en la tira; B un
  renglón fijo entre la curva y los cuadritos; C la curva sombreada desde
  la jugada; D la raya en la curva y el renglón en el Resumen). Ganó D:
  "en qué jugada se te fue" es de la partida entera, como la curva y el
  Resumen, y se usa una vez por partida perdida. B ponía un renglón fijo
  para algo de una vez y empujaba 47 px; C pintaba la curva, que es la
  evaluación; A era un glifo para descifrar. Ajustes del revisor: sin
  rojo (la jugada puede ser Error, naranja, y rojo es Error grave), sin
  raya (se peleaba con el "estás acá"), el renglón sin cifras (desde
  Juan, con el signo cambiado, contradecían la barra) y sin "Acá" lejos
  de la jugada. **Lo grande, contado y no preguntado**: la hoja pedía
  marcar "la curva y la tira", y **la tira no lleva marca**: en el celu
  muestra unas cinco jugadas, casi nunca estaría a la vista, y una raya
  sobre la ficha elegida compite con el subrayado de lo elegido. Cada
  cuánto: una vez por partida perdida que Juan abre. Queda en duda si lo
  usa (a prueba) y si conviene también "se te escapó el triunfo" (tablas
  viniendo de ganada), que fue a Relleno. Y del revisor de ajedrez, sin
  tocar mientras está a prueba: la marca (la mayor caída entre −1 y −3) y
  la frase "pasa de parejo a perdiendo" (la banda, cerca de −2) pueden
  caer en jugadas distintas (4 de 12 sintéticas): las dos son ciertas, pero
  cuentan dos historias. Si a Juan le choca, la tarjeta marcada podría
  decir "de acá no volviste a estar bien" (cambio de criterio, con él).

**v1.50, jugar la mejor con un toque y seguir la línea del motor**
(16-dic, noche; ítem "A prueba" de la etapa en curso, del pedido de Juan
del 8-dic: *"la mejor sugerida la juego para ver qué pasaba después"*).
Tres cosas. (1) **El cuadrito Mejor juega la mejor**: tocarlo (o Enter con
el foco) abre la variante con la mejor en lugar de la jugada de la
partida, lo mismo que tocar la primera de las tres mejores
(`jugarLaMejor` en `variante.js`, que afuera de la variante llama a
`jugarAlternativa(f.mejor)` y adentro juega `laQueSigue()`). El rótulo
sigue diciendo "MEJOR" y el valor lleva un ▸ tenue cuando hay algo que
jugar (en CSS, `#tileMejor:not(.inerte) .va::after`: el texto sigue
siendo la jugada, y la partida a medias y la terminada dicen lo mismo); con la jugada que ya era la mejor, mientras el motor
piensa o con el análisis corriendo queda inerte, sin ▸; inerte ya no
hace nada, así que tampoco promete (`cursor: default`, sin hover,
`aria-disabled`, y el `aria-label` dice la jugada). (2)
**La flecha verde se prende con su propio botón**: en el celu, al
costado del tablero a la altura de la fila 8 (`#btnFlecha`, ubicado por
`ubicarGirar` con la misma regla que Girar: pestaña cuando el canal es
angosto, y a la fila `.acciones` con `body.girarEnFila`, donde va
`#btnFlechaFila` al lado de Girar); en la compu, en la barra de bajo el
tablero antes de ↻ (`#ctlFlecha`, "↗ Flecha" con texto, porque la
flecha diagonal no es un ícono universal, §1.12; atajo `m`, también en
la ayuda de `?`). Está siempre (es una preferencia que Juan va cambiando), apagado
con el ícono tenue y prendido con "lo activo" (fondo de acento al 14 %,
ícono en `--f-mejor`, `aria-pressed`). El ↗ que acompañaba a "MEJOR" se
mudó con la flecha. (3) **"›" al final de la variante sigue la línea del
motor**, de los dos lados: juega `ev.mejor` de la última posición de la
variante, que ya está (una evaluación por jugada, a la profundidad de la
partida): no hace falta el `pv` entero ni tocar la caché, y la nube no
cambia. Mientras el motor piensa la última, "›" se apaga (y los galones,
la flecha del teclado y la rueda no hacen nada) hasta que llega. Con la
variante vacía (la de las alternativas) no: ahí las flechas y la rueda
pasan por la partida (`pasarConVariante`), y "›" diciendo otra cosa
serían dos promesas (`hayLineaDelMotor`).

- **Decisiones**: siete variantes del lugar en dos tandas (pruebas
  locales, no commiteadas). En la primera (A el cuadrito juega con un
  botoncito ↗ en su esquina, B una pastilla "▶ Bb5" en el valor, C tocar
  la punta de la flecha, D una pastilla "Jugarla" en "La mejor era…" de
  la tarjeta) el revisor de UX no eligió ninguna: A y B repetían la
  "chinche en la esquina" descartada en la v0.117 (dos blancos en un
  cuadrito de 84×52), C era un blanco escondido sobre un tablero que es
  para mover piezas, y "La mejor era" sale en 5 de 24 tarjetas con
  alternativa (se cae primero al encajar y la callan "Había X…" y el
  mecanismo). En la segunda: E (el cuadrito juega, la flecha al costado
  del tablero), F (la flecha a la hoja de Ajustes) y G (un botón "▶ Bb5"
  en el renglón del título de la tarjeta). Ganó E: cada cosa en la zona de
  su alcance (el cuadrito es la jugada, la flecha es cómo se ve el
  tablero), las dos a un toque, y la tarjeta y el tablero quietos. F
  dejaba la flecha a tres toques (lo que la v0.117 ya descartó: Juan "la
  va cambiando"); G hacía crecer la tarjeta de 80 a ~94, y a ~122 con el
  título largo a 386 (rompe el alto fijo de la v0.149). Cada cuánto: varias
  veces por partida revisada, en las jugadas que le dolieron. **Lo grande,
  contado y no preguntado**: la flecha deja de prenderse desde el
  cuadrito, donde estaba desde la v0.117. Se acepta que el canal derecho
  tenga hasta tres cosas al arrancar (la flecha en la fila 8, el chevrón
  en el medio y Girar en la 1, que se va después de la apertura). Queda en
  duda si Juan usa el ▸ o sigue yendo a las tres mejores: el ítem es "a
  prueba". Y el ítem en espera "El cuadrito Mejor y la flecha verde en la
  variante" queda medio contestado: adentro de la variante el cuadrito
  habla de la posición vista y juega la siguiente del motor, como "›".

**v1.49, la partida en curso y sus notas sobreviven a salir** (15-dic,
de día; primer ítem de la etapa en curso, del revisor de rumbo del 12-dic:
con "Pensar en voz alta" Juan va a dictar partidas enteras, y que Android
matara Chrome a mitad se llevaba todo). La partida de "Seguís jugando"
se guarda en `localStorage.posEnCurso` (una sola; empezar otra la pisa,
como en memoria) y se levanta al abrir la app. Qué se guarda
(`datosSigue`): el arranque y las jugadas como `ucis` (no los FEN: se
rejuegan), los dos colores (`yo`, `yo0`, `objYo`), nivel y variedad
(los de ahora, los del arranque y `nivelMin`), objetivo, apertura y
clave de Mis posiciones, si ya se anotó el final (para no contarlo dos
veces), las marcas de Deshacer y Pista con sus pistas, los cambios a
mitad, las notas, **la nota pendiente** y la entrada del historial
(`POS.url`). Cuándo: al final de `pintarPosicion` (todo cambio de la
partida termina pintándose: jugar, Deshacer, Otra vez, nivel, color,
Pista, el final anotado), y al tapar la app (`visibilitychange` y
`pagehide`), que es lo último que pasa antes de que Android la mate: el
oyente que para el micrófono está antes y suma lo parcial a la
pendiente, así que se guarda también lo que se estaba dictando. Al
levantar (`posDeDatos`), las jugadas se rejuegan desde el arranque igual
que `moverPos` (cada una desde el FEN de la anterior): una que no entra,
un arranque que `problemaDelFen` no deja, o un color que no es `w`/`b`
descartan la guardada entera; lo que no se entiende (un nivel fuera de
rango) toma el de la app. Dónde aparece (`abreLaGuardada`, desde
`mirarElLink(true)`): si la app arrancó en la entrada de la partida
(recargar, o Chrome que vuelve después de matarla, que conserva el
`history.state` aunque la partida de Posición inicial no tenga link) o
con su mismo link (el del profe tocado de nuevo, que antes la empezaba de
cero), abre la partida y el motor contesta si le tocaba
(`mostrarVista`, como al volver por la fila). Si no, queda en "Seguís
jugando". Un link distinto la reemplaza. `irAPos` baja los sonidos, que
antes solo bajaba `abrirPosicion`. Prueba de unidad: con negras desde
un link con objetivo y apertura, nota en la última jugada y otra
salteada (por JSON quedan `null`), la pendiente con su caja abierta, la
coronación a caballo, y cinco guardadas rotas. Probado en Chromium con
el motor de verdad: recargar con y sin link, la nota a medio escribir al
tapar, volver por la fila, abrir a secas, el mismo link en otra pestaña,
otro link y lo guardado roto.

- **Decisiones**: guardar en `pintarPosicion` y no en cada botón: es el
  único lugar por el que pasan todos los cambios, y uno nuevo no se
  olvida de guardar (contra la causa, no contra el caso). Guardar la
  pendiente, aunque el ítem decía "las notas": es justo lo que se pierde
  si Android la mata mientras dicta. Abrir la partida al volver solo si
  la app arranca en su entrada o con su link: abrir la app a secas va al
  inicio como siempre (la partida queda a un toque en Posiciones); con la
  app instalada, volver desde el ícono después de que Android la mató es
  "a secas", y queda en la hoja como duda para "La partida contra el
  motor sobrevive a salir" (etapa 4). El mismo link del profe tocado otra
  vez sigue la partida en vez de empezarla: si la quiere de cero está
  Otra vez, y perder una partida dictada es peor que un toque. Un link
  roto no borra la guardada (no empieza otra). Cada cuánto: cada partida
  de Posiciones, que con Pensar en voz alta van a ser varias por semana.
  Comportamiento, sin variantes (no suma lugar, como dice el ítem): no se
  ve en una foto, y por eso sin revisor de UX; tampoco cambia lo que la
  app dice de una partida, así que sin revisor de ajedrez.

**v1.48, el reloj y la profundidad en el texto para el profe** (14-dic,
de día; dudas del profe sobre la v1.47, traídas por Juan). Tres cosas:
(1) el ejemplo de `PROFE.md` estaba escrito del lado de Santico26: salió
del arnés, que entra siempre con el nombre de las blancas
(`tira.mjs`, `#usuario`), y en esa partida Juan es MewoneX, con negras. La
app no tenía el error (`ladoDelUsuario` sale del usuario que se escribe;
Juan lo probó en el celu con una partida real con negras). El ejemplo se
rehízo con el Stockfish del repo en Node (`analizarPartidas` de
`nube/analizar.mjs`, profundidad 16) y `textoProfePartida` del lado
negro: un solo momento crítico, 18…Kg8, con 1 s en el reloj. (2) Cada
momento crítico dice cuánto quedaba: "Tardé 57 s, me quedaba 1 s." (sin
color, "Pensó …, le quedaban …"). `segundosPensados` pasó a `relojesDe`,
que devuelve `{ tiempos, quedan }`: `quedan[i]` es el `%clk` de quien
jugó, después de jugar, también en la primera de cada lado (es el reloj,
no una resta). Viaja en la partida (`prepararPartida`, `analizarPartida`,
la a medias de `inicio.js`) como `quedan`; no entra a las filas. Arriba,
"Donde más pensé: 10…Ne7 (2:17) y 7…Nxe4 (1:33).", las dos de Juan que
más pensó (sin color no va). Formato: `segProfe` (lo de siempre: "menos de
1", coma debajo de 10) y `relojProfe` ("4:10" desde el minuto, "1:02:05"
con horas). (3) "Análisis: Stockfish a profundidad 16." en el texto de la
Partida y en el de Posiciones (`textoProfundidad`, de `profBase` del
análisis y no del menú: una de la caché puede venir de otra; con el
barrido, 13 a secas: las cifras del texto son las de 13, aunque las
dudosas se revisen más hondo, revisor de ajedrez); en Posiciones solo cuando fue
con el motor. Arreglado de paso: la `y` de las listas partía por la última
coma con regex, y "7,5 s" la partía mal. Prueba de unidad: el reloj en
segundos y en minutos, "me quedaba" en singular, sin color, donde más
pensó con minutos, las horas, 59,7 s como "1:00", el barrido y sin
análisis. Del revisor de ajedrez (ok con dos arreglos): el paréntesis del
barrido, y en `PROFE.md` "18…Kg8 se jugó con 1 segundo", que se leía como
apuro (tenía 58 s y tardó 57).

- **Decisiones**: el reloj, calculado en los momentos críticos y no el
  `%clk` de cada jugada en el PGN. Lo propuse yo y Juan lo llevó al profe;
  el profe coincidió, pero no por la razón que di (dijo que el `%clk` lo
  leería con código, sin equivocarse): para su método le alcanza con lo
  que pasaba en los críticos. Él propuso "Donde más pensé", porque con los
  críticos solos se ve el final de la historia y no dónde se fue el
  reloj. Si hace falta el ritmo entero, se suma el `%clk`. La profundidad,
  en un renglón del texto; en `PROFE.md`, "hoy es siempre 16, pero se
  puede cambiar" y no "siempre es 16" (Juan proponía esto último): si
  algún día cambia, el archivo mentiría sin que nadie lo note. Juan no la
  cambia. Cada cuánto: lo mismo que Copiar para el profe, algunas veces
  por semana. "Donde más pensé" de la que más a la que menos y no en orden
  de la partida: los tiempos entre paréntesis ya dicen cuál es cuál. En
  duda: si dos jugadas alcanzan, o si el profe pide tres. No se ve (es
  texto copiado): sin revisor de UX ni capturas.

**v1.47, Copiar para el profe desde la Partida** (13-dic, de día;
pedido de Juan con una pregunta del profe: *"¿el analizador puede importar
una partida de chess.com y exportarla con los Momento crítico, como hace en
Posiciones?"*). No podía: la Partida no tenía ninguna forma de llevarse la
partida (ni el PGN pelado; "Llevársela" de `NORTE.md`). Ahora tiene **Copiar
para el profe**: en el celu, al pie del Resumen (`#revProfe`, en
`.revProfeFila`, a 24 de la tabla); en la compu, en la cabecera a 8 de la
tuerca (`#revProfeCab`, el chico de §1.7, 32 de alto), apagado con título
mientras se analiza (`pintarProfePartida`, desde `pintarRevision`). En el
celu no hace falta apagarlo: el Resumen sale con el análisis terminado. Un
solo manejo (`copiarProfePartida`, al final de `revision.js`), confirmación
en el mismo botón (tilde y "Copiado" 2 s, con el ancho de reposo de piso,
`rotuloRevProfe`). El texto lo arma `textoProfePartida` (`posicion.js`, al
lado de `textoProfe`), pura, con lo que la Partida ya analizó (no corre el
motor): el link de chess.com (`meta.url`, o la cabecera `Link`), con qué
color jugó Juan y contra quién (`ladoDelUsuario`), la cadencia, la apertura
(`aperturaEs`), el resultado (`resultadoParaProfe`, con `desenlace`: "Gané
por abandono"), la lista de los momentos críticos, **un link a la posición
de antes de cada uno** ("Antes de 17.Qh7+: …#fen=…&color=w"), "Cómo quedó"
y el PGN con la cabecera que sirve para leerla (sin la zona horaria ni la
posición final de chess.com) y `{Momento crítico: …}` en cada error,
omisión o error grave de Juan, por `motorDeLaFila` (el mismo de
Posiciones), más "Tardé N s." cuando el reloj lo midió (`tiempos`; "menos
de 1 s" con 0, porque el reloj viene redondeado), y un renglón "Lo que
salió bien" con las genial y brillante de Juan. Sin saber el lado (un PGN
pegado ajeno) van los críticos de los dos, el tiempo en impersonal ("Pensó
N s.") y sin "Lo que salió bien"; lo mismo con una partida de Posiciones
con el color cambiado a mitad (las dos cabeceras "… y el motor", como
`pgnDePos`), que dice "cambié de color a mitad". Un PGN de la app pegado suelto ("Yo" o "Vos" en
la cabecera, sin lado) toma ese color. El arranque de la
cabecera sale de `fens[0]` (ya limpio), no de `cab.FEN`: un "KQkq" sin
torres pasaba crudo (revisor de ajedrez). `PROFE.md` tiene la sección nueva con un
ejemplo del Stockfish del repo a profundidad 16 (`nube/analizar.mjs` sobre
`partida-reloj.pgn`). Prueba de unidad: Juan con negras, el error del rival
que no cuenta, el tiempo con coma, la cabecera recortada, sin color (y sin
color con reloj: ningún "Tardé"), "menos de 1", lo que salió bien, el color
cambiado a mitad, ninguno, y el PGN del texto vuelto a leer con chess.js
desde un FEN sucio: arranca en `fens[0]` y rejuega las mismas jugadas.
`amedias.mjs` suma que a medias todo botón a la vista que diga "Copiar" o
"Compartir" en la Partida esté apagado, en el celu y en la compu.

- **Decisiones**: el lugar, entre cuatro variantes (fila bajo los
  cuadritos, redondo en la cabecera, al pie del Resumen, en la hoja de la
  tuerca): el revisor eligió el pie del Resumen en el celu (se lleva la
  partida entera y queda pegado al resumen de la partida entera; se toca al
  terminar de repasar) con el ajuste de la cabecera en la compu (al pie del
  panel Resumen quedaba detrás del fundido a 1280 y 1366). Descartadas: la
  fila bajo los cuadritos se lee "copiar esta jugada" y deja a un toque algo
  de una vez; el redondo solo con ícono no dice "para el profe" y compite
  con la tuerca; la hoja de la tuerca es "cómo se ve" (el error de la
  v1.6). Cada cuánto: una vez por partida que Juan le quiera mandar al
  profe, algunas por semana. Sin analizar al tocar (la partida ya está
  analizada): sale de un toque, a diferencia de Posiciones. "Tardé N s"
  porque el profe busca dónde se apura (`PROFE.md`); solo en los críticos,
  sin los `%clk` de cada jugada, para que el PGN se lea. Los links "Antes
  de" porque rejugar el PGN de memoria es lo que un modelo de lenguaje hace
  mal (revisor de ajedrez, v1.28) y es lo que el profe necesita para
  mandarlo a jugar de nuevo desde ahí. Del revisor de ajedrez (corregir,
  primera vuelta): el "Tardé" en primera persona sin saber el color, la
  frase de `PROFE.md` sobre los regalos (falsa en dos de tres casos:
  verificada contra `categorizar`), la cabecera FEN cruda, el color
  cambiado a mitad y tres detalles del reloj y el link; y "Lo que salió
  bien", recomendación suya (`NORTE.md`: no girar solo alrededor de los
  errores). Las imprecisiones no son momentos críticos: a 10 minutos son
  ruido (lo dijo él). Quedan para Relleno "Cuánto le quedaba en los
  momentos críticos" y "Los links «Antes de» también en el texto de
  Posiciones".

**v1.46, las notas para el profe** (12-dic, noche; etapa "El análisis
después de jugar"). El PGN de una partida de Posiciones lleva la nota de cada
jugada como comentario ("Pensé: …", tal como se dictó; llaves y corchetes
pasan a paréntesis, porque cierran el comentario o abren un comando como
`[%clk`). Analizar lo jugado la lleva así, sin el motor. **Copiar para el
profe analiza antes la partida** con `analizarPartida`, la misma partida
(`pgnDePos()`), profundidad, opciones y caché que Analizar: si ya se
analizó sale al toque, y Analizar después también. Mientras, el botón dice
"Analizando N de M" (con `ocupado`, como cualquier análisis: Parar y el
resto se traban igual). Con el análisis, cada jugada con nota suma lo que
dijo el motor ("Motor: imprecisión; la mejor era d5 (+0.40), quedó en
+0.90."; "era la mejor (+0.40)" cuando la categoría es brillante, genial o
mejor, no cuando coincide con `f.mejor`, porque un mate distinto del que
eligió el motor también es Mejor; "Motor: libro; quedó en +0.15." en una de
libro; y la última, "es mate" o "termina en tablas" según `f.remate`), y
cada error, omisión o error grave de
Juan, con nota o sin ella, va como "Momento crítico: …". Las cifras, desde
las blancas como en todo PGN: la de la mejor es la de la posición de antes,
la otra la de después. Si otra cosa usa el motor (el Mes, otra partida), se
copia sin él y el texto suma "(Sin lo del motor: la app estaba analizando el
mes.)" y el botón dice "Copiado sin el motor"; un segundo toque mientras
analiza (o Analizar) da el aviso "Analizando para el profe" con Parar, y
parado copia sin el motor ("paré el análisis"); salir de Posiciones lo
para y no copia nada; el rótulo usa cifras de ancho fijo y el botón no
baja del ancho de reposo (`anchoProfe`), para que no tiemble; si la
partida cambia mientras piensa, no copia y avisa; si el
portapapeles no deja escribir después de la espera, el botón queda en "Tocá
para copiar" con el texto armado, y el toque siguiente lo copia. `PROFE.md`
explica cómo leer las notas. Prueba de unidad: con negras desde una posición
que no es la inicial, la nota en la última jugada de Juan, una nota con
llaves y corchetes, un error sin nota, la jugada que era la mejor, el mate
al final, el color cambiado a mitad y el renglón "Sin lo del motor"; y
otra que pasa `motorDeLaFila` por todas las filas de verdad
(`derivarFilas` con el libro y las evaluaciones de `frases-motor.json`):
nunca "la mejor era" con brillante, genial, mejor o libro, ni "quedó en"
en el final.

- **Decisiones**: analizar al copiar, y no mientras se juega ni solo si ya
  se tocó Analizar: en segundo plano competiría con el motor que juega en
  el celu y sería otro trabajo vivo detrás de la pantalla (la prevención
  pendiente de la v1.45); copiar solo lo ya analizado haría que el mismo
  botón diera dos textos distintos según algo que no se ve. La espera es la
  de Analizar (~37 s una partida de 40 jugadas en su celu, la primera vez).
  Momentos críticos = los errores de Juan con las categorías de la app, no
  una regla nueva: son las que ya revisa el revisor de ajedrez, y "acá se
  te fue" (A prueba) es la que va a buscar el punto donde se dio vuelta.
  Con el color cambiado a mitad no se sabe de quién es cada jugada: van
  solo las notas (se acepta, es raro). "Pensé:" y no "Nota:" porque la nota
  se dicta antes de jugar. El rótulo del botón cambia en el mismo lugar
  (sin variantes): medido a 386, 412, 1000 y 1366, la fila no se parte con
  el más largo ("Analizando 80 de 80") ni se mueve nada a su izquierda.
  Cada cuánto: cada partida que Juan le mande al profe; las notas, en las
  que dicte. Del revisor de UX: el progreso en el botón y no en un renglón
  aparte (en Posiciones no hay renglón de estado), el ícono quieto mientras
  analiza (el contador ya cuenta; un spinner sería movimiento solo) y el
  botón prendido (apagado haría ilegible el contador). Del de ajedrez: el
  ejemplo de `PROFE.md` con cifras del Stockfish del repo a profundidad 16
  y coherente con su renglón de apertura; la forzada con nota dice "era la
  mejor" y la tarjeta "Forzada": se acepta (cierto y rarísimo). Queda en duda si al profe le sirve más la cifra de antes o
  solo la pérdida: se ve cuando lo use.

**v1.45.1, Armar no deja jugar una posición sin jugadas** (11-dic, noche;
Arreglos, del revisor de UX en la v1.19). Llevar a Armar el final de una
partida (mate, mueven negras) dejaba "Lista para jugar" y Jugar prendido:
`problemaArmado` no miraba si el que mueve tiene jugadas. Ahora, después de
lo de siempre, dice "Las negras están en jaque mate" o "Las blancas están
ahogadas" (el color del turno elegido) y Jugar se apaga. Un link que llega
ya terminado sigue abriéndose (se ve el final, y no se guarda en Mis
posiciones): la regla vale solo para Armar, que es para jugar. Prueba de
unidad: mate y ahogado de cada color, y la misma posición con el otro turno.

- **Decisiones**: las palabras son las del ítem; el texto va en el
  subtítulo, donde Armar ya dice qué le falta, con la misma marca de "frena".
  Sin variantes (texto en un lugar que ya existe). Cada cuánto: casi nunca
  (llevar un final a Armar), pero sin esto Jugar abría una partida terminada.

**v1.45, la nota de cada jugada** (11-dic, noche; etapa "El análisis
después de jugar", primer paso de "Pensar en voz alta"). En la partida de
Posiciones, un tercer botón en la fila de jugar, **Nota** (micrófono), al lado
de Deshacer y Pista. Tocado, escucha con el dictado de Chrome (Web Speech
API, `es-AR`, continuo, con resultados parciales; `unspokenPunctuation` donde
exista) y dice "Parar" en acento, sin pulso; lo dicho va en una caja debajo
de todo (debajo de Analizar y Copiar, y debajo del final si lo hay), con lo
parcial en tenue, titulada "Antes de jugar la N". Tocar lo que se dicta lo
para y deja escribir; sin micrófono (otro navegador, permiso negado) la caja
se escribe directo. **Al jugar Juan, la nota (con lo parcial) se pega a esa
jugada** (`POS.notas[i]`, i en `POS.sans`), el dictado termina y la caja se
vacía. En la tira, la jugada con nota lleva un globito tenue; tocarla abre su
nota en la misma caja ("Antes de jugar 3.Bc4") y la marca con el acento al
14 %, y tocarla de nuevo la cierra. **Deshacer** devuelve a la caja la nota
de la jugada deshecha (`devolverNota`), y las de más adelante se van con sus
jugadas; Empezar de nuevo las borra. Al terminar, Nota queda apagado. Se para
de escuchar al irse de la pantalla (`mostrarVista`) o esconder la app. En la
compu, las notas viven en la planilla, un renglón debajo de su fila a lo
ancho (`.notaPlan`, como los comentarios de lichess), y la que se escribe va
al pie del panel arriba de Deshacer (en la fila del final; al terminar no se
muestra); N la abre (`aria-keyshortcuts`). Código: `RECONOCER`, `DICT`,
`juntarNota`, `pararDictado`, `empezarDictado`, `pegarNota`, `devolverNota`,
`proximaDeJuan`, `pintarNota`, `repintarTiraPos` en `posicion.js`, y
`jugadasPos` arma el globito y los renglones. Para que no se rompa: una
prueba de unidad (pegar con lo parcial, sin texto no se pega, la planilla
con la nota al cerrar la fila y escapada, Deshacer con blancas y con negras,
arrancando con negras). Después del revisor de UX (corregir): abrir una nota
vieja para el dictado (no queda grabando a ciegas; lo dicho vuelve al
cerrarla), en la compu el clic en una jugada con nota no abre nada (ya está en
la planilla; `NOTA_EN_PLANILLA`, sin `cursor: pointer`), la caja del celu con
tope de 150 y corrida al final en cada resultado, parar sin haber dicho nada
cierra la caja (para escribir con micrófono se toca la caja mientras escucha:
para y deja escribir; por eso `#posNotaVivo` mide 44 de alto y, vacío, dice en tenue «Hablá, o tocá acá para escribir»), la N en la
ayuda de `?`, y `.notaPlan` a `--t-leyenda`. `mirar` toca solo los
prendibles que se alcanzan (no los tapados por el velo de una hoja).

- **Decisiones**: la forma, entre cuatro variantes (tira `nota-*-juntas`): A
  botón en la fila de jugar, B un campo siempre a la vista entre la tira y
  Deshacer, C el campo abajo de todo prendido como modo desde la hoja, D un
  micrófono en la cabecera con una hoja que sube. El revisor de UX eligió la
  A: se toca antes de casi cada jugada y actúa sobre la que viene, como
  Deshacer y Pista; B bajaba 52 px la fila en todas las partidas, C mezclaba
  en un mismo campo la nota que se escribe y la de una jugada vieja, D
  quedaba lejos del pulgar y su hoja con Listo es lo que §1.12 no quiere en
  la compu. Ajustes suyos: globito gris y no punto verde (un punto se lee
  como categoría, §1.2), el mismo título para la nota en curso y la abierta,
  Nota apagado al terminar y no escondido (la fila no cambia de forma), y en
  la compu las notas en la planilla. Cada cuánto: antes de casi cada jugada
  cuando Juan juega pensando en voz alta; en las demás partidas, nunca (cuesta
  un botón). Quedó afuera, con su porqué: llevar la nota a la tarjeta al
  tocar Analizar (otra pantalla; va con "Las notas para el profe", que la
  lleva al PGN), guardarla con la partida (la partida todavía no se guarda:
  `POS.notas` va con ella cuando "La partida contra el motor sobrevive a
  salir"), y en la compu escribir la nota en un renglón al pie de la planilla
  como pidió el revisor (va en una caja al pie del panel, que es lo mismo a
  la vista y no rearma la planilla). En duda: si Chrome de Android corta el
  dictado continuo después de un silencio (lo hace en otras páginas): el
  botón vuelve a "Nota" con lo dicho guardado y se toca de nuevo; y si con
  el teclado abierto el tablero salta en el A54 (se pide en el resumen).

**v1.44, la última partida, sin pedirla** (10-dic, noche; etapa "El
análisis después de jugar"). Al abrir la app con usuario guardado o al
volver a ella, si la partida más nueva del mes es tuya, terminó hace menos
de 6 h y no está en la caché, se analiza sola sin salir del inicio.
`ultimaParaAnalizar` (bloque de análisis) decide cuál: la de `end_time`
mayor, y si esa no corresponde, ninguna (una vieja sin analizar es del Mes,
no de "terminé recién"). `intentarSola` (al final de `inicio.js`) la larga
por `analizarElegida({ sola: true })`, que con `callada()` (corre sola y
nadie la pidió) no pinta el renglón del estado ni su barra ni Parar, no
deja de mostrar "Analizar el mes" y no entra a la Partida: el progreso va en
la fila, "analizando…" en el lugar de "sin analizar" y la barra de siempre
(`.barra > i`, `filaSola`) al pie de la fila en el celu y al pie de su celda
en la compu; al terminar, ahí mismo aparece "prec. N". No prende el sonido
mudo (corre solo con la app a la vista, y el sonido puede pausar la música
de otra app). Al volver (`alVolver`, `visibilitychange`, a lo sumo cada
30 s) se baja de nuevo el archivo de partidas y el mes si es el que se mira
(chess.com publica enseguida); con partidas nuevas, `cargarMes(url, bajado)`
repinta sin "Cargando…"; si empezó un mes, se busca de nuevo. Lo que la
para: tocarla la abre a medias (`SOLA_PEDIDA`: desde ahí es una partida más,
con su texto y su Parar); tocar otra, cambiar de mes, pegar un PGN, ir al
Mes, Analizar lo jugado de Posiciones o irse a otra pantalla
(`soltarLaSola`); esconder la app la para y volver la retoma; parada por
Juan, no vuelve a arrancar en la sesión (`SOLAS_PARADAS`).

Para que no se rompa: `npm test` prueba la tabla entera de
`ultimaParaAnalizar` contra literales (orden, plazo justo y pasado, futuro,
ajena, con negras, variante, ya analizada sin caer a la de antes); y
`pruebas/ultima.mjs`, que corre `mirar` ("la última, sola"), abre la app con
la caché vacía y un mes de cuatro partidas (`partidaFalsa({ terminada,
cuantas })`, nuevo: la más nueva de hace 10 minutos y con el rival más largo)
y mira que arranque en su fila sin renglón ni Parar, que no se mueva la fila
ni el botón del mes al arrancar ni al terminar, que termine en el inicio con
su precisión (medido con la pantalla quieta, 800 ms después: la tarjeta
Estadísticas aparecía un momento más tarde y empujaba la fila 81 px), que
la barra esté al pie de su fila a 1366 y a 412 (±1), que tocada abra la
Partida con el texto de siempre, que
esconder la pare y volver la retome, y que cambiar de mes la deje quieta.
Probado con el caso de vuelta (la que entraba a la Partida al terminar y la
que seguía con la app escondida dan OJO). Las capturas de `mirar` no
cambian: su partida falsa terminó en 2025.

- **Decisiones**: cuatro variantes de dónde se ve (A, el renglón del
  estado arriba con Parar y la barra; B, igual con la fila diciendo
  "analizando…"; C, todo en la fila; D, abrir la Partida a medias como
  Compartir); eligió el revisor de UX la C con ajustes: A y B rearman la
  zona debajo del dedo al arrancar y al terminar (esconden "Analizar el mes"
  y ponen Parar donde Juan iba a tocar; medido con un mes de seis, la fila
  salta 27 px), A se contradice ("sin analizar" mientras se analiza) y
  repite el rival; D cambia de pantalla sola también al volver a la app por
  otra cosa (Compartir es una intención, el ícono no). Sin Parar para la que
  corre sola: es una partida de menos de un minuto y todo lo demás que se
  toca la para; un Parar suelto no diría qué para. "analizando…" sin el
  "N de M": ocupa lo de "sin analizar" y el cuánto lo dice la barra. El
  plazo de 6 h es mío: cubre "terminé y abro la app" con margen y deja
  afuera la de anoche al otro día (esa es del Mes); se da vuelta en
  `PLAZO_SOLA`. En la segunda vuelta el revisor frenó dos cosas: al
  terminar la primera analizada del mes aparecía la tarjeta Estadísticas y
  empujaba la fila que Juan iba a tocar (en la compu corría el botón del
  mes 245 px) → si no estaba al arrancar, sale en el próximo pintado del
  inicio (`TARJETA_ESPERA`, motor.js); y en la compu la barra caía a la
  altura del texto porque la celda está centrada en la fila → solo la celda
  de la que corre (`.prec.corre`) toma el alto entero. Se acepta que
  "analizando…" recorte el rival largo unas letras más que "prec. 85": dura
  un minuto y no cambia el alto. Se descartó buscar la última en el archivo de partidas
  si se está mirando otro mes: ahí Juan está mirando otra cosa. Cada
  cuánto: cada partida que Juan termina y abre la app desde el ícono,
  varias por semana. Queda en duda cuánto tarda en su celu con el inicio a
  la vista y si al volver de chess.com la app recarga (Chrome puede haberla
  cerrado): en los dos casos arranca igual, por el arranque o por la
  vuelta.

**v1.43, toda la partida a la vista mientras se analiza** (9-dic, de día;
etapa "El análisis después de jugar"; Juan eligió que se pueda ir a todas
las jugadas y no solo a la que se piensa: *"por qué solo una más, y no
todas?"*). En la partida a medias (v1.17) se podía ir solo hasta la última
jugada con sus dos evaluaciones. Ahora se llega a cualquiera, por todos los
caminos (la tira, la planilla, ‹ ›, Fin, el teclado, la curva y la previa
del mouse): `irA` frena en `ultimaJugada()` (a medias, `R.total - 1`) y
todo lo que leía `R.filas[IDX]` lee `filaVista(IDX)`, que para una jugada
a la que el análisis no llegó arma una fila PENDIENTE (`pend: true`) con lo
que ya se sabe: la jugada (con su `uci`, para la flecha azul), la posición
de después, número, turno, tiempo del PGN, la evaluación de la posición de
después si ya llegó y el `remate` si la partida terminó en el tablero; sin
categoría, pérdida ni mejor, que necesitan las dos evaluaciones.
`pendientes()` (la tira y la planilla) sale de ahí.

En una pendiente: el tablero con la jugada; la tarjeta sin símbolo y con
el borde de la línea, como la inicial, y abajo qué le pasa
(`textoPendiente`): "El motor la está analizando." si algún motor está
con su posición de antes o la de después, "El análisis llega acá en 6
jugadas." si no (cuenta jugadas, como "Analizando 12 de 36"), y "Todavía
sin analizar." con el análisis parado; los cuadritos Mejor, Pérdida y
Caída en "…" (Pensó, su tiempo); la barra en vivo si un motor piensa esa
posición —`analizarElegida` pasa `alInfo` y guarda en `RP.vivos` la última
cifra provisional de cada posición (`parcialDe`), y `alPosicion` (nuevo
aviso de `analizarPartida`, cuando una posición tiene la suya) la pasa a
firme aunque la jugada siga esperando la otra—; si no, "…" con el relleno
quieto donde estaba. En la tira y la planilla las pendientes siguen a .4
pero se tocan, y la elegida va entera con el subrayado; en la curva, la
raya de "estás acá" cae en la parte vacía de la caja (`.acaPend`, las dos
rayas del SVG en HTML), y el clic en la curva, a medias, cuenta sobre la
caja entera y la partida entera. Cuando el análisis llega, la tarjeta se
completa sola (el repintado de siempre, cada 400 ms). El salto al
próximo error (`saltarAMala`) para atrás desde una pendiente arranca en
la última analizada. La variante no cambia: mientras se analiza no se
puede tocar el tablero (`TRABAJANDO`). Lo guardado no cambia: `alPosicion`
y `alInfo` son solo para mirar.

`amedias.mjs` suma tres cosas (prevención, revisor de UX, causas A y B/F):
que todos los caminos lleguen a la última jugada (tira, Fin, teclado,
curva), que encadenando con la flecha a través de la última analizada el
relleno no se mueva entre dos posiciones sin cifra propia, y que la
tarjeta de una pendiente, al terminar, sea la de esa jugada. Probadas con
los dos arreglos apagados: la curva caía en la 10 y la barra saltaba de
3,4 % a 2,5 %. Sus conteos de analizadas pasaron a `.jg[data-i]:not(.pend)`.

- **Decisiones**: cuatro variantes del renglón de una pendiente, en dos
  estados (piensa / lejos): A texto ("Analizando…" / "Todavía sin
  analizar."), B fantasma (dos rayas donde cae la explicación), C cuánto
  falta, D una barrita de progreso adentro de la tarjeta (la que cambia la
  estructura). Eligió el revisor de UX la C con ajustes: ahí Juan quiere
  saber si espera o sigue, y es la única que lo contesta. A en "lejos" no
  dice nada; B dibuja igual los dos estados, en 30 s se lee como una carga
  trabada y suma otro idioma de "todavía no" al lado de los "…"; D ponía
  dos barras verdes de progreso con dos sentidos. Ajustes: "analizando" y
  no "pensando" (al lado está Pensó, el tiempo del jugador), y el tercer
  estado con el análisis parado. Frenó además dos cosas, arregladas: la
  barra tomaba el relleno de la última evaluada antes y saltaba al
  encadenar, y la curva no llegaba a las pendientes. Juan eligió ir a
  todas y no solo a la que se piensa; que el motor vaya adonde está él
  quedó como paso aparte, si hace falta (toca cómo se reparten las
  posiciones, que está medido). Las pendientes ahora se tocan y quedan
  más tenues que las analizadas: la regla de la v1.17 ("lo que no se toca
  no puede verse más claro que lo que sí") ya no tiene a quién aplicarse;
  se acepta, porque lo tenue dice "sin veredicto". Cada cuánto: cada
  partida que no estaba en la caché, si Juan la recorre más rápido que el
  análisis (~37 s en su celu). Queda en duda que "llega acá en N jugadas"
  se lea bien con varios motores, que a veces terminan fuera de orden.
  Sin revisor de ajedrez: la tarjeta de una pendiente no dice nada de la
  partida, y la barra en vivo usa la misma cuenta que la de la variante.
  "Todavía sin analizar." hoy no sale nunca (Parar vuelve a la `R` de
  antes y la partida a medias se va): se acepta, queda lista para el día
  que Parar la deje en pantalla. Segunda vuelta del revisor: aprobado,
  con la transición medida (tarjeta, tablero y tira quietos cuando la
  jugada pasa de pendiente a analizada; con movimiento reducido, sin
  animación).

**v1.42, el sonido con su fila en los Ajustes de la Partida** (9-dic, de
día; Juan, sobre la v1.40: *"sí, sumala a los ajustes de la partida"*, para
poder apagarlo en un tablero sin tocar el otro). En la hoja de Ajustes,
grupo "El tablero", debajo de Tema: "Sonido al mover" con `no`, `A`–`E`,
igual carácter por carácter a la de Posiciones (`#sonidoPartida`;
`estaticos` lo exige: "las dos filas del sonido son hermanas"). Se guarda
aparte (`sonidoPartida`, `SONIDO_PARTIDA` en `posicion.js`); hasta que se
elige, la Partida suena con la de Posiciones y la fila muestra esa
(`famPartida()`, leída en `verAjustes` cada vez que se abre la hoja). Al
elegir, suena la jugada de esa familia, como la fila de Posiciones.
`cargarSonidos(fam)` y `sonarPos(tipo, comio, fam)` reciben la familia (de
fábrica la de Posiciones); `sonarAlPasar` pasa `famPartida()`. Probado en
el navegador: de fábrica suena y muestra la A; con "no" en la Partida no
suena y Posiciones queda igual; con D suena y baja la D; con Posiciones en
C y la Partida sin elegir, muestra C y baja la C.

- **Decisiones**: tres variantes (A en "El tablero" con las familias, B
  en "El tablero" con sí | no y la familia de Posiciones, C un grupo
  propio "El sonido" al final); eligió el revisor de UX la A con tres
  ajustes (mostrar la que suena, sonar al elegir, rótulo y opciones
  idénticos a Posiciones): se lee como la misma perilla en otra pantalla,
  está con el Tema (los dos ajustan cómo se siente el tablero) y en la
  compu se ve sin bajar. B dependía de otra pantalla para la familia y
  daba a "Sonido al mover" dos sentidos; C era un rótulo para una sola
  fila y en la compu quedaba al pie, cortado. Sin una opción "como en
  Posiciones": sería una séptima que hay que entender. Queda en duda que
  las letras A–E haya que descifrarlas; si se les pone nombre, en las dos
  filas a la vez y eligiéndolo Juan escuchando. Cada cuánto: una vez.

**v1.41, la barra en vivo** (9-dic, de día; etapa "El análisis después
de jugar", pedido de Juan: *"si una jugada era buena o mala lo veo en base
a cómo se mueve la barra"*). En la variante, mientras el motor piensa la
jugada probada, la barra ya no se queda quieta con "…": desde la
profundidad 8 (`PROF_VIVO`) muestra la cifra que el motor va diciendo, en
cada profundidad, con la clase `.vivo` en `#evalh` y `#evalbar` (sin estilo propio: un
gancho para medir), y al llegar la de la profundidad de la partida queda
quieta. En vivo, el número no cruza la barra con cada cruce del cero: se
queda del lado donde apareció y solo cambia si el relleno sale de la
franja 40–60 (`ladoVivo`, bloque de análisis); el color va con el lado. Medido con el motor de verdad en node: la 11 llega antes de
los 100 ms y de ahí a la 16 son 0,6-0,7 s; en el celu de Juan, dos o tres
veces más, así que lo que se ve moverse es de la 8 a la 16.

La plomería: `lectorDelMotor().info` devuelve, de la primera línea de cada
profundidad, `{ cp, mate, prof }` (no las que traen `lowerbound` o
`upperbound`, que son tanteos de la búsqueda); `fin` no cambia, así que lo
guardado y la nube leen igual (`nube/comparar.mjs`: misma huella).
`Motor.analizar` toma un sexto argumento, `alInfo`, y `evaluarPosiciones`
lo pasa con `opc.alInfo(i, q)`. La cola de la variante (`atenderCola`,
`variante.js`) anota la cifra en la jugada (`e.parcial`) si sigue siendo
la misma jugada de la misma variante, y pide la barra (`pedirBarra`, a lo
sumo una vez por cuadro). La barra salió de `pintarRevision` a
`pintarBarra(f)` (`revision.js`), para repintarla sola sin rearmar la
pantalla en cada profundidad; lo provisional se pinta con
`barraProvisional(q, fen)` (bloque de análisis, junto a `llenadoBarra`),
la misma cuenta que `derivarFilas`. Lo provisional no es una fila: la
tarjeta, los cuadritos, la categoría y la caché siguen esperando la cifra
final. El motor falso del arnés manda ahora tres profundidades parciales
(8, 11 y 14, con cifras distintas de la final) mientras demora una jugada
probada, como el de verdad; `mirar` anota los estados de la barra mientras
piensa una jugada de la variante ("barra en vivo": tiene que haber
provisionales, terminar firme, y el número no se corre más de 24 px
entre dos estados en vivo: las parciales del falso cruzan el cero a
propósito). En `npm test`: la lectura de lo
provisional, que con la cifra final la barra provisional sea idéntica a la
de la fila, que las parciales le lleguen solo al pedido que las pidió, y
`ladoVivo` con una posición pareja que cruza el cero.

Lo de "y en la partida mientras se analiza" no se hizo: en la partida a
medias solo se puede parar en jugadas con sus dos evaluaciones, así que
debajo de la barra nunca hay nada pensándose. Pasó a un ítem propio en la
etapa ("La jugada que se está analizando, a la vista"), que es forma nueva.

- **Decisiones**: cuatro variantes de cómo se ve lo provisional (A relleno
  y número apagados, B relleno rayado, C solo el número apagado, D una
  rayita de acento que avanza con la profundidad, la que cambia la
  estructura) contra la barra firme de siempre; eligió el revisor de UX
  ninguna marca: que la barra se mueva ya dice que piensa, y la tarjeta de
  abajo dice "Probando… · Pensando a profundidad 16". A y C no llegan a
  4,5:1 en el número (2,0 a 3,0) y A se confunde con "deshabilitado"
  (§1.7); B es la textura más ruidosa de la pantalla y corta los dígitos;
  D pone otra medida sobre el mismo eje, la profundidad no avanza pareja
  en el tiempo (correría al 80 % y se quedaría clavada) y el acento casi
  no se ve contra el relleno. Al quedar firme la barra no cambia de
  estilo: el desenlace lo cuenta la tarjeta en ese mismo instante. El
  revisor frenó además el salto del número (arriba); la franja 40–60 la
  eligió él. Desde la 8 y no desde la 1: las primeras
  profundidades saltan de a medio peón y llegan todas en el mismo cuadro
  (medido). Sin la profundidad escrita en la barra ni en la tarjeta:
  "Pensando a profundidad 16" ya dice adónde va. Cada cuánto: cada jugada
  probada en una variante, que es como Juan revisa una perdida.

**v1.40, el sonido también en la Partida** (9-dic, de día; Juan: "en el
tablero de análisis no hay sonido, cuando en Posiciones sí"). El tablero de
la Partida suena con los golpes de Posiciones (v1.25): la misma familia y el
mismo "no" de la fila "Sonido al mover" de la hoja de Posiciones, una sola
preferencia (`sonidoFam`) para los dos tableros. `sonarAlPasar`
(`revision.js`, junto a `R_DIBUJADA`) corre después de `moverPiezas` en
`pintarRevision`: si de lo que mostraba el tablero (`FEN_SONADO`) a lo que
muestra hay UNA jugada (`jugadaEntre`, la misma que decide el
deslizamiento), suena cuando la pieza llega, o en el acto si no se mueve
(sin movimiento, o soltada a mano). Pasar con ›, ‹, el deslizar o el
teclado, y jugar en la variante. Para atrás, el golpe simple. No suenan una
jugada lejos en la tira, Inicio y Fin, otra partida ni un repintado de la
misma posición (llega una evaluación). Si se pasa otra antes de que llegue
la pieza, el golpe viejo se descarta (como el deslizamiento: nunca se
encola). La familia se baja al abrir la partida (`cargarSonidos`), para que
el primer golpe no llegue tarde. Qué golpe lleva una jugada lo decide
`tipoDeSon` (bloque de análisis, junto a `TEXTO_REMATE`), que usan los dos
tableros: terminada es fin, en jaque es jaque (gana a comer), si no comer o
mover. Probado en el navegador recorriendo las partidas de prueba (mate y la
de siempre) jugada por jugada contra chess.js: 43 de 43 con su golpe; y
`tipoDeSon` en `npm test`.

- **Decisiones**: una sola preferencia y no una fila nueva en los Ajustes
  de la Partida: es el mismo sonido y Juan lo eligió en Posiciones; si
  quiere apagarlo solo en un tablero, se suma la fila (queda en duda,
  se le dice). Suena también para atrás, porque la pieza se desliza para
  atrás y un deslizamiento mudo en un tablero que suena parece una falla;
  con el golpe simple, porque deshacer no es comer ni dar jaque. Inicio,
  Fin y tocar lejos no suenan: no hay UNA jugada que oír (lichess y
  chess.com tampoco suenan al saltar). Cada cuánto: cada vez que se pasa
  de jugada, o sea todo el tiempo que se mira una partida.

**v1.39, abrir desde el Compartir de chess.com** (9-dic, noche; etapa "El
análisis después de jugar"). La app se puede instalar en el celu y, ya
instalada, aparece entre las apps del botón Compartir. `manifest.webmanifest`
en la raíz (nombre "Analizador", `display: standalone`, colores de
`--fondo`, `share_target` GET con `title`, `text` y `url` hacia `./`) y dos
íconos en `iconos/` que arma `pruebas/iconos.mjs` (el caballo blanco de
Cburnett del tablero sobre `--fondo` y una barra en `--acento`; todo
adentro del 80 % del centro, así sirve de "maskable"; se corre a mano si
cambia el dibujo). En `cabeza.html`, el `<link rel="manifest">`, el
`theme-color` y el ícono. Sin service worker, a propósito: Chrome de
Android instala desde el menú sin él, y un service worker con caché haría
que un deploy no llegue enseguida (la versión es lo que Juan busca para
saber si llegó). Si algún día hace falta el aviso de instalar de Chrome
(`beforeinstallprompt`), la app ya lo escucha.

Lo que llega: chess.com manda "Observa esta partida de #chess: A vs B -
https://www.chess.com/live/game/ID". `partidaCompartida` (bloque de
análisis, junto a `idPartida`) lee el número (también `/game/live/`,
`/game/daily/`, `/daily/game/`, `/game/ID`, con idioma adelante o con
`/analysis/`) y los dos nombres; `numeroDePartida` saca el número de la
`url` del JSON del mes. En el arranque (`gestos.js`, donde se larga el
usuario guardado) se espera a que cargue su mes y `abrirCompartido`
(`inicio.js`) busca con `buscarCompartida`: el mes cargado, su mes anterior
(una del 31 compartida el 1) y los dos últimos meses de los dos nombres; sin
usuario guardado, enseguida y solo por los nombres. Se abre por
`abrirPartida`, como si se la hubiera tocado en la lista (caché, motor
ocupado y variantes raras por el mismo lugar). Lo que no se reconoce queda en
el inicio con el renglón del estado: "Llegó «…», que no es una partida de
chess.com." o "No encontré la partida que compartiste entre las tuyas ni las
de A y B: si terminó recién, probá de nuevo en un minuto." La dirección se
limpia antes de buscar (recargar no la vuelve a buscar).

Instalar se ofrece en la hoja de Ajustes, grupo "La app" (`#ajApp`):
"Abrir desde chess.com", la nota "Instalada, aparece en el Compartir de
chess.com" y un botón chico "Instalar". Solo con dedo y si no está
instalada (`ofreceInstalar`, con la marca `appInstalada` que deja la app al
correr instalada o al instalarse: la pestaña de Chrome comparte el
almacenamiento con la app instalada, y sin la marca, abrirla desde el
historial volvía a ofrecerla; si Chrome vuelve a ofrecer instalarla, la desinstaló, y la marca se va). Instalar abre el aviso de Chrome si lo
ofreció; si no, el aviso de un toque: "Instalala desde el menú ⋮ › Instalar
aplicación". Todo `button.chico` de una `.ajFila` lleva el toque de 48
(el `::before` de "Listo").

Para que no se rompa: `pruebas/compartido.mjs`, que corre `mirar` ("lo
compartido"), abre la app con `?text=` como Android (la propia, una que no
está, algo que no es de chess.com y sin usuario guardado) y mira adónde
llega y que la dirección quede limpia; en `npm test`, la lectura del texto
contra literales y la tabla entera de `ofreceInstalar`; `mirar` saca la
hoja con el grupo prendido a mano a 412 y 386 (`ajustes-instalar`) y mide
el aire entre la nota y el botón (16 y 12). `tira.mjs` sirve `.png` y
`.webmanifest` con su tipo.

- **Decisiones**: cuatro variantes del lugar de Instalar (un renglón en el
  inicio con ×, el grupo en Ajustes, el cartel de un toque una vez, una
  pantalla propia con tres pasos); eligió el revisor la B con ajustes: se
  usa una vez en la vida y Juan eligió "lo que se pone una vez, a la hoja"
  (DISENO §2); A bajaba el mes, que es el título, C usaba el aviso de un
  toque como publicidad y si se perdía no volvía, D era una pantalla para
  algo de una vez. El riesgo de la B es que no se descubra: lo dice el
  resumen. En la compu no se ofrece (Compartir de chess.com es del celu).
  Se descartó el service worker (arriba). Queda en duda lo que no se puede
  probar desde la nube: que Android ofrezca la app en Compartir, el nombre
  exacto del renglón del menú ⋮ en su Chrome y el ícono a 48 dp; se le pide
  a Juan en el resumen. Se acepta que a 386 la nota vaya en dos renglones
  (es la parte que explica). Cada cuánto: instalar, una vez; compartir,
  cada partida que quiera analizar al terminar.

**v1.38, la Pista en Posiciones** (8-dic, noche; etapa 4). Un botón
"Pista" al lado de Deshacer, en dos escalones, con el criterio del revisor
de ajedrez: el primer toque marca la pieza que mueve la mejor (el fondo
ámbar `--senal` de "lo que se señala", `resalta` de `dibujar`) y el botón
pasa a "Ver la jugada"; el segundo muestra la jugada con la flecha verde
de "lo que decía el motor" (`mejor`) y el botón se apaga hasta la próxima
jugada. El renglón de estado de la cabecera dice "Buscando una pista…",
"Pista: esa pieza", "Pista: esa jugada", "· mate en dos" si el motor ve
mate de Juan en tres o menos (lo único de "la idea" que se puede decir
fiable), y "Es la única jugada legal" (sin motor, y no cuenta como ayuda).
Busca solo entre lo que Juan puede jugar (`jugadasDeJuan`, `searchmoves`):
Posiciones corona siempre a dama, y en el estudio de Saavedra la mejor es
coronar torre (coronando dama, ahogado); desde la v1.68, que deja elegir la
pieza, el filtro se fue y el renglón dice "coronando torre". Se calcula con `MOTOR_POS` a fuerza plena (Skill Level 20, nunca
al nivel del rival) a profundidad 14 (`PROF_PISTA`), con la historia (la
repetición puede ser la que salva unas tablas), y se cachea por arranque y
jugadas (`PISTAS`): pedirla otra vez o volver con Deshacer marca lo mismo.
Se puede en la primera jugada y dentro de la apertura del link; tocada en
el turno del motor, espera a que le toque a Juan (`POS.pidePista`; no se
apaga en cada jugada, como Deshacer); se apaga al terminar. Jugar,
Deshacer u Otra vez borran la marca.

Lo que cuenta: `POS.conPista` (como `POS.deshizo`) va a Mis posiciones:
"Lograda en nivel 4 con Pista", "…con Deshacer y Pista"; al mismo nivel
gana la de menos ayudas (0, 1 o 2), sin poner una por encima de la otra,
y con las mismas queda la primera (`anotarTerminada`). En Copiar para el
profe, un renglón: "Pedí la pista 2 veces (jugadas 12 y 15; en la 15, la
jugada entera)." (`textoPistasProfe`), y en el PGN `{con pista}` en la
jugada hecha después de pedirla, si quedó en la línea (`pgnDePos`). Cada
pista se guarda con su posición (arranque y jugadas, `clavePista`), no con
el número de jugada: deshacer más atrás y rejugar otra cosa llega al mismo
número en otra posición.
`PROFE.md` lo explica.

La forma (el revisor de UX eligió la A entre tres, con un ajuste): los dos
renglones de abajo del tablero se rearman por alcance. Arriba, lo que se
toca jugando: Deshacer y Pista, mitad y mitad (44 en el celu, 36 en la
compu); abajo, chicos, lo que se lleva lo jugado a otro lado: Analizar
(que bajó de renglón) y Copiar para el profe. Siguen siendo dos renglones:
el tablero no se mueve y la tarjeta del final no pierde nada. Medido en
386, 412, 1000, 1366 y 1920, antes, en los dos escalones y al terminar:
nada cambia de lugar.

De la prevención del revisor: `filasDeBotones` en `tira.mjs`, que
`pantallas()` compara contra la línea base (una fila que se parte en dos
renglones o repite un control; la B de la maqueta tenía dos "Pista" y dio
"medidas limpias"), y en `mirar` la Pista tocada en sus dos escalones a 412
y 386 sin que se mueva nada (captura `posicion-pista`). El revisor de
ajedrez frenó, antes de subir, "Pista: coronar torre" (lo que la app no
deja hacer), `{con pista}` guardado por número de jugada (caía en otra
línea) y el ejemplo de `PROFE.md` (pistas en la jugada 15 de una partida
que terminó en la 12); decidió "mate en uno" y no "mate en una". Sus
reglas nuevas ("lo que se sugiere se puede hacer con el tablero de Juan",
"lo de una posición, por arranque y jugadas") están en su archivo. Y el
de UX, en la segunda vuelta: con la pista que retoma, la punta verde caía
sobre la azul de la jugada del motor; con la jugada de la pista a la vista
la azul no se dibuja (sigue en la tira y vuelve con la próxima jugada).
Para que no vuelva: cada flecha de `dibujar` lleva `data-flecha` (no
cambia el dibujo) y `flechasEncimadas` entra al registro de medidas por
captura.

- **Decisiones**: dos escalones, pieza y después jugada (el revisor de
  ajedrez): con uno solo se regala todo o se ayuda poco; se descartaron la
  casilla de destino (casi siempre es la jugada entera) y la idea en
  palabras (no se calcula fiable; solo el mate corto). Con varias jugadas
  casi iguales se marca la de la mejor, sin prometer que sea la única. El
  lugar: A (tres en fila) con el ajuste de dos renglones por alcance; B (una
  barra de cuatro con ícono arriba) se descartó porque se lee como la barra
  de los módulos y "Al profe" saca lo que explica; C (un redondo en la
  cabecera) porque la cabecera es lo de una vez y en la compu partía la
  cabecera en dos. "Ver la jugada" y no "La jugada" (el revisor de UX: un
  botón dice qué hace). Al terminar la Pista queda apagada en su lugar (lo
  fijo no cambia de forma). Se usa en cada ejercicio, cuando Juan se traba:
  una o dos por partida. Queda en duda: si el análisis de después dice "la
  mejor era…" sobre una jugada que siguió la pista y quedó a 0,3 o menos
  (lo vio el revisor de ajedrez; se mira con partidas reales), y cuánto
  tarda la profundidad 14 en el celu de Juan (estimado, 1 a 2 s). Lo
  "con Pista" en Mis posiciones y en el texto del profe se tomó sin
  preguntar, por coherencia con "Lograda con Deshacer" (Juan, 7-dic).

**v1.37, Mis posiciones es la entrada de Posiciones** (7-dic, día; Juan
eligió la 4 de cuatro maquetas: *"vamos por la 4"*, después de decir que
no lo convencía la lista adentro del "⋯"). Tocar Posiciones en la barra ya
no abre el tablero: abre `#zonaMisPos` (`VISTA = "posiciones"`, de primer
nivel, con la barra de abajo), que lleva arriba Posición inicial y Armar,
"Seguís jugando" si hay una partida a medias (`renglonSigue`, toca y
vuelve a ella), y la lista de los links guardados con su mini tablero. La
partida pasa a ser hija (`VISTA = "posicion"`, `de: "posiciones"`): pierde
la barra de abajo y gana un "‹" (`#volverDePos`) que vuelve a la lista;
en la compu, el camino ("Posiciones › Para ganar") reemplaza al "‹" y el
título se acorta cuando hay camino (`CAMINO_POS`, un `matchMedia` de mouse
y 1000 px, porque entero se cortaba). La hoja "Nueva partida" de la
partida ya no lleva la lista (Otra vez, Posición inicial, Armar).

El historial: abrir con un link desde afuera (`alAbrir`) deja la lista
debajo con `replaceState` y empuja la partida, así Atrás vuelve a la
lista y no se sale de la app; un cambio de hash reemplaza; desde Armar,
"Jugar" toma como origen lo que había antes de Armar (`aqui`), no Armar,
para que Atrás no vuelva a la paleta. `POS.url` guarda el link para volver
a la misma partida desde "Seguís jugando".

Resuelve el "Lavado de cara: Posiciones vacía" (Relleno, v1.3): la
primera impresión del módulo ya no es un tablero inicial con "Todavía no
se jugó nada", sino qué se puede hacer. En `mirar`: `posiciones-vacia`,
`posiciones` (con 16 links) y su pasada por los monitores; la regla de la
hoja sobre el tablero exime a las que lo reemplazan (`data-velo`).

Lo que frenó el revisor de UX, antes de subir: el renglón del análisis
del mes caía sobre la cabecera de la lista (`body.enMisPos #zonaEstado`,
escondido como en la partida y en Armar), y la partida de un link
guardado salía dos veces: en "Seguís jugando" y en la lista; ahora su
fila se saca de la lista mientras se juega (por `POS.clave`), y el
subtítulo la sigue contando. "Desde la inicial" pasó a "Posición
inicial" en los dos lugares (decisión del revisor: en la entrada no hay
título que complete la frase). Para que no vuelva: `textoPisado` en el
registro de medidas de `tira.mjs` y la captura `posiciones-sigue`.

- **Decisiones**: la lista como entrada (la D de cuatro maquetas, elegida
  por Juan) y no adentro del "⋯" (lo de la v1.36): se vuelve a ella cada
  vez que se entra a practicar, y el menú es para cómo se juega. Se
  descartaron un botón en la cabecera (B) y la lista debajo del tablero
  (C). "Posición inicial" en vez de "Desde la inicial" lo eligió el revisor.
  Queda en duda qué hacen Posición inicial y Armar con una partida a medias
  (Arreglos). Escrito el 8-dic, después de la regla: la v1.37 es la primera
  que la cumple.

**v1.36.2, "Lograda con Deshacer"** (7-dic, día; Juan eligió la 2 de dos:
"me inclino por la 2"). Perder, deshacer y ganar sigue contando, pero la
fila lo dice: "Lograda en nivel 4 con Deshacer · hoy". Una ganada sin
Deshacer al mismo nivel la reemplaza; una con Deshacer no pisa a una
limpia; más nivel gana igual, con o sin (el nivel es lo que pide el
profe). `POS.deshizo` lo prende Deshacer y lo apagan abrir y Otra vez;
`anotacionMis` lo pasa como `conDeshacer` y `anotarTerminada` elige el
mejor logro. Lo guardado antes no tiene el dato y se lee como limpio.

**v1.36.1, Mis posiciones con lo de los revisores** (7-dic, día). La
v1.36 se subió antes de que terminaran los revisores; esto es lo que
frenaron.
- **El color ajeno no se anota** (revisor de ajedrez): cambiar a negras y
  dar mate con negras anotaba "Con blancas · Ganaste" (y con objetivo,
  "Sin lograr", cuando la tarjeta decía que no cuenta). La guarda del color
  vivía adentro de `objetivoAjeno`; ahora es `colorAjeno`, sin objetivo, y
  `objetivoAjeno` la usa. Lo que se anota de un final lo decide
  `anotacionMis` (pura): con la posición guardada, una vez, con una jugada
  de Juan y sin color ajeno.
- **La que llega terminada no se guarda** (quedaba "Sin terminar" para
  siempre). **La clave, sin los dos contadores del FEN**: el mismo
  ejercicio copiado de chess.com y tipeado salía dos veces.
- **Lo logrado dice a qué nivel** (recomendación del revisor de ajedrez):
  "Lograda en nivel 2 · 5 dic", con el nivel más alto en que se logró y la
  fecha de ese (`nivelLogro`); si el link de ahora pide más
  (`nivel=6`), "Sin lograr en nivel 6". El nivel de una partida es el más
  bajo con que se jugó (`POS.nivelMin`; cambiarlo antes de la primera
  jugada lo reemplaza). La entrada guarda el nivel del link (`nivel`, null
  si no trae). "Lograda con Deshacer" espera a Juan (hoja, "Esperan a Juan").
- **[PC] El menú no aplasta las filas** (revisor de UX): con 13 guardadas
  la columna flexible con alto tope achicaba Otra vez y compañía a 2 px en
  vez de scrollear: `#hojaNueva > * { flex: none; }`. El tablerito, a 48
  también en la compu (a 32 la casilla eran 4 px). El título de la fila, en
  hasta dos renglones (`line-clamp`) en vez de cortado con "…".
- **El revisor de UX aprobó la forma**: la hoja que sube sobre el tablero
  con velo, y la excepción de `mirar` por `data-velo`. Una pantalla
  propia, recién si la lista suma acciones (borrar, filtrar) o con Práctica.
- **Prevenciones** (`APRENDIZAJES.md`): `mirar` abre 16 links más antes de
  `posicion-nueva` y `posicion-menu` (toda lista que crece, con muchas),
  y `aplastados` lo atrapa; `tableritos` en el registro de medidas de
  `tira.mjs` (casillas de menos de 6 px); `dedo` no cuenta el alto que
  viene de un dibujo; la prueba que buscaba texto en `src/`, reemplazada
  por el producto de estados de `anotacionMis` contra literales; regla en
  `revisor-ajedrez.md`.
- A la hoja: el `apertura=` que no está en el libro sale medio traducido
  en la fila (Arreglos); filas que no se distinguen y la hoja en dos
  lenguajes (Relleno).

**v1.36, Mis posiciones** (7-dic, día; etapa 4, "Mis posiciones"). Cada
link que se abre (`mirarElLink`, al abrir la app o con la app abierta)
queda guardado solo en `localStorage.misPosiciones`, para volver sin
buscar el mensaje del profe. **Vive en la hoja de Nueva partida**, debajo de
Otra vez, Desde la inicial y Armar, con el rótulo "Mis posiciones": es el
menú de "desde dónde arranca" y ya es una hoja que scrollea (80vh, cabecera
fija). Una pantalla aparte era más armazón para una lista que se toca y se
va; si crece mucho, o si Juan la quiere de primera impresión, es el lugar
del lavado de "Posiciones vacía" (Relleno).
- **Una fila por posición**: el tablerito del lado de Juan (48 px en el
  celu, 40 en la compu; `miniTablero`, con una copia de los dibujos de
  Cburnett con id `mini-`: los del tablero grande faltan si el link vino
  roto, y un id repetido rompe lo que lo busque) y dos renglones: qué es
  ("Ganar con blancas", "Sacar tablas con negras", "Con negras", más
  " · " y la apertura del link si trae) y cómo va ("Lograda · 5 dic" en el
  acento con una tilde; "Sin lograr · hoy"; sin objetivo, cómo salió la
  última, "Ganaste · ayer"; abierta y nunca terminada, "Sin terminar").
  Tocar una la reabre con su link, en el lugar del historial, como Desde la
  inicial, y sube arriba.
- **Qué es una posición** (`claveMis`): el arranque limpio, el objetivo, el
  color de Juan y la apertura del link. El nivel y la variedad no la hacen
  otra (el mismo ejercicio a otro nivel es el mismo ejercicio): se guarda el
  último link. Las más recientes arriba, hasta 60 (`TOPE_MIS`).
- **Lo logrado queda logrado** (Juan: "que muestre lo logrado y no solo lo
  pendiente"): perder después no lo borra. Logrado es exactamente lo que
  pinta el borde de acento de la tarjeta del final (`cumplioObjetivo`, que
  salió de `pintarPosicion`), con el color del link: con el color cambiado
  no cuenta. Sin objetivo no hay "Lograda", aunque se gane.
- **Un final se anota una vez** (`POS.anotado`): Deshacer y Otra vez lo
  rearman, así un segundo final después de deshacer es otro intento. Una
  posición que llega terminada no es un intento (sin jugada de Juan). Desde
  la inicial y Armar no se guardan: no son links.
- **De yapa, el orden de la hoja**: Otra vez, Desde la inicial, Armar (el
  del Relleno "[celu] El menú Nueva partida en el orden…", que esperaba
  porque cambiar el HTML movía el celu; ahora se tocaba igual). Queda de ese
  ítem "Mueven" de Armar con pastillas.
- En la compu, el menú colgado scrollea si pasa la ventana
  (`verHojaPos` le pone `max-height`), con filas de hover como las de
  arriba.
- Pruebas: guardar, reabrir con otro nivel (la misma, arriba, con lo que
  sabía), terminar sin lograr, lograr y perder después, el tope, las fechas
  ("hoy", "ayer", "5 dic", "30 dic 2025") y los renglones; y que el link se
  guarde, solo jugable, y el final se anote una vez y se rearme.
  `posicion-nueva` de `mirar` muestra la lista con lo que la pasada fue
  abriendo.

**v1.35, la variedad del motor, configurable** (7-dic, día; etapa 4).
Que repetir una posición no sea repetir una línea: `variedad=no|poca|mucha`
en el link y la fila "Variedad" en la hoja de Posiciones (que pasa a
llamarse "Motor, color y sonido"); de fábrica, poca; la elegida en la
pantalla queda guardada (`variedadPos`), la del link no, como el nivel.
**Lo que se midió antes de escribir nada** (node, el motor del repo): hoy
ya variaba. Los niveles 1 a 7 dan 2 a 5 jugadas distintas por posición
(el Skill Level de Stockfish sortea con una semilla de la hora, no se puede
fijar), y el 8 también, pero por ruido: `MOTOR_POS` no limpiaba la memoria
y la búsqueda dependía de lo que quedaba de la anterior (tras 1.e4: e5, e6
o c5); desde una página recién abierta, el primer movimiento del 8 era
siempre el mismo. **El criterio lo fijó el revisor de ajedrez** (44
posiciones a profundidad 16 contrastadas a 22, 72 finales jugados enteros,
40 posiciones de libro):
- **Memoria limpia en toda búsqueda de `MOTOR_POS`** (turno, apertura y
  arranque: `analizar(…, true, …)`): no cuesta tiempo medible y deja como
  única variedad la que se elige. Una prueba mira toda llamada del pedazo,
  así atrapa la que se sume (la Pista).
- **Solo actúa en el nivel 8 y en la apertura del link.** Del 1 al 7 un
  sorteo encima del Skill Level no agrega nada (el 7 repite siempre solo
  donde la segunda queda a ≥30 cp, mediana 366) y en el resto lo hace más
  flojo. `mpvDelTurno` da MultiPV 1 en esos niveles con cualquier variedad.
- **En el 8**: `no`, MultiPV 1 y `bestmove` (la línea 1 de un MultiPV 2 es
  otra jugada en 6 de 44); `poca`, MultiPV 2 y lo que queda a ≤15 cp de la
  línea 1 (alternativa en 16 de 44; ninguna pierde 0,5 a profundidad 22);
  `mucha`, MultiPV 3 y ≤30 (20 de 44; 2 de 33 pierden 0,5; con 40 entraba
  una que perdía 1,35). Margen fijo y no creciente con la ventaja (el modo
  crítico corta por cp: el motor jugaría lo que el análisis marca
  Imprecisión), sorteo uniforme (dentro de 15 cp el orden es ruido: la
  segunda le gana a la primera a profundidad 22 en 6 de 13), con mate solo
  el mismo número de mate, sin mate ningún mate, y nunca cruzando de
  `banda` (±2, la de siempre). Costo en node: MultiPV 1, 2 y 3 son 215, 373
  y 575 ms (la espera a propósito de 500–1500 lo absorbe en parte; en el
  celu no se midió).
- **En la apertura** (`elegirDeLibro`): `no`, la mejor candidata;
  `poca`, los 30 de antes; `mucha`, 60 (para el análisis son todas
  "Libro").
- **La pantalla no promete lo que no hace**: bajo el rótulo, un renglón
  tenue que dice dónde actúa (`notaVariedad`: "Entre jugadas parejas",
  "Siempre la misma jugada", "Solo en el nivel 8", "Solo en la
  apertura"). En un renglón propio la hoja tapaba el tablero a 412×745
  (−10, lo marcó `mirar`); adentro de la fila, la hoja crece solo la fila
  (aire 12 a 412×745, era 68). Y Copiar para el profe nombra la variedad
  solo donde actúa ("nivel 8, con poca variedad.", "nivel 4; en la
  apertura, con poca variedad.", y en el nivel 4 sin apertura nada: "sin
  variedad" ahí sería falso); los dos links la llevan siempre, el del
  arranque con la del arranque (`POS.variedad0`). Cambiarla a mitad se
  anota ("le saqué la variedad al motor"). En la compu el grupo de
  pastillas toma de nombre solo el rótulo y la nota va como
  `aria-describedby` (`pastillasDe`); el botón que abre la hoja dice
  "Motor, color y sonido" (decía "Nivel y color" desde la v1.25). Dos
  medidas nuevas, del revisor de UX: `estaticos` ("el botón se llama como
  la hoja que abre") y `nombresPegados` en el registro de `tira.mjs`.
- **Se acepta**: `no` del 1 al 7 no deja la partida fija (haría falta
  reescribir el sorteo del Skill Level con semilla, que cambia cómo juega
  cada nivel; solo si Juan o el profe lo piden). `PROFE.md` lo dice.

**v1.34, la apertura que juega el motor, desde el link** (tarea nocturna,
7-dic; etapa 4). El profe pone en el link de Posiciones `apertura=` (el
nombre en inglés del libro, `_` por espacio, varios con `|`) y/o `linea=`
(las jugadas exactas, `e4_c5_Nf3`); sin `fen=`, desde la inicial. **El
criterio lo fijó el revisor de ajedrez midiendo `aperturas.json`**: la
apertura son las posiciones cuyo nombre sin ECO empieza con lo pedido por
palabra entera (el ECO no sirve: 108 nombres caen en más de uno; por el
medio del nombre tampoco: "Queen's Gambit" se llevaba el Zukertort); antes
de llegar, el motor juega lo que más acerca y Juan sigue mientras no aleje;
adentro, sigue mientras la posición esté en el libro y no tenga el nombre
de otra apertura (2…c6 en el Gambito de Dama es la Eslava); con varias
candidatas, el motor las mira con `searchmoves` a profundidad 12 y Skill 20
y sortea entre las que quedan a 30 cp de la mejor (`elegirDeLibro`). **El
nivel no rige dentro de la apertura** (con nivel 1 salía Ke2 en la
Siciliana: lo que se practica es la línea); vuelve a regir al salir. Salir
no tiene vuelta en esa línea; Deshacer sí, porque todo se recalcula desde
el arranque y lo jugado (`planApertura`, pura). La línea va primero: cuando
termina o Juan se aparta, la apertura se mira desde ahí (una línea que
transpone la sigue).
- **`aperturas-arbol.json`** (139 KB, se baja solo con un link con
  apertura): las 8.751 jugadas entre posiciones del libro. Armarlo en el
  navegador eran ~28 s de chess.js en node; lo arma `arbol-aperturas.mjs`
  y `estaticos` exige que su huella sea la del libro.
- `Motor.analizar(…, buscar)` suma `searchmoves` y devuelve todas las
  líneas con `lineas()` del lector de siempre (`fin` no cambia: la nube,
  `nube/comparar.mjs`, da la misma huella).
- **El renglón** (`#posApertura`, chico y tenue bajo las jugadas; en la
  compu, arriba de la planilla), solo mientras se juega: "Defensa
  siciliana: Najdorf. El motor la sigue.", "…. La partida dejó la apertura
  con 1…e5; el motor juega por su cuenta." (impersonal: cierto aunque Juan
  cambie de color), "…. Se terminó el libro en …"; con dos renglones reservados en el celu (revisor de UX: pasar de uno a dos bajaba Deshacer 20 px entre jugadas; `mirar` ahora mide que lo fijo de Posiciones no se mueva entre jugadas), "No encontré la apertura
  «X»…", "No pude bajar el libro…". El nombre, con `aperturaEs`, como la
  tarjeta. Copiar para el profe suma "Apertura: …" y devuelve el link con
  `apertura`/`linea`. `PROFE.md` lo explica (la Londres son cinco nombres:
  con tres el motor nunca jugaba 2.Bf4).
- **Lo que corrigió el revisor de ajedrez antes de subir**: un FEN con "-"
  donde el libro tiene un al paso que se puede comer dejaba al motor
  colgado queriendo comer al paso (ahora `nodoDelArranque` distingue, y las
  candidatas se filtran por las legales de la posición de verdad, con una
  prueba que recorre todo al paso del libro escrito de las dos maneras); la
  línea que transpone abandonaba la apertura; el renglón decía "el motor
  salió" con una jugada de Juan tras cambiar de color; y tres cosas falsas
  en `PROFE.md` (una prueba ahora coteja sus nombres y listas con el
  libro). **Se acepta**: la primera jugada con muchas candidatas (30 tras
  1.e4 c5) tarda ~1,3 s más que una búsqueda sola en node; en el celu no se
  midió.

**v1.34, también: la tarjeta** (segundo ítem de la noche, de Arreglos). **La
imprecisión se ordena como una mala** (`ordenMala`): lo que se pierde y
"Había" antes que los logros (33.Re7+ de la armada 7). De yapa, la misma
causa (la mejor que no mira lo que ya se dijo ni lo que hizo la jugada):
**"La mejor era X" a secas si la jugada también comió** (`tomoConOtra` o
`comioIgual`: 25…Rxe1 con Bxe1, 22…Rxe8 con cxb3), y no sale si la frase de
pérdida ya nombró X ("La captura iba con otra pieza: Rxe3."); y **"En
cambio," también después de "La mejor era X."** delante de un logro: "La
mejor era a6. Ataca el caballo…" se leía como si atacara a6 (36 tarjetas,
también buenas). `frases-motor` suma la imprecisión a sus reglas de malas y
dos reglas nuevas ("La mejor era X, que…" con la jugada que también comió;
X nombrada dos veces), 0 contradicciones.

**Prevención del 6-dic, primera parte: el registro de medidas por captura**
(`MEDIDAS_POR_CAPTURA` y `medirCaptura` en `tira.mjs`). Las medidas que
barren la página sin pedir nada corren en cada captura de `mirar` (`foto`
y `fotoM`): el aviso, la reserva, lo que scrollea de costado, y desde ahora
el texto aplastado, la hoja de más y lo que el mouse no alcanza (las tres
del tablero de la hoja: dieron {} en toda la app). `estaticos` exige que
toda medida de `tira.mjs` que toma solo la página esté en el registro o en
`MEDIDAS_APARTE` con su porqué. `costado` deja pasar las tiras deslizables a
propósito (un renglón sin barra). La segunda parte (8-dic, noche): corren
también en `largos.mjs` (cada pantalla con los nombres de 25 letras, a
cada tamaño, y con la evaluación en barra de fábrica de la compu) y en
`pantallas()` (cada variante y estado, solo lo que agrega a la línea
base). En su primera corrida no trajo nada nuevo: repitió, con los
nombres largos y la barra vertical, lo del aviso sobre los botones de
pasar de jugada a 1366 y 1920, que ya está en Relleno ("[PC] Dónde aparece
el aviso de un toque en la compu"). De yapa, la pasada del tablero
de la hoja en `mirar` iba a un puerto fijo (8098) y en la nube cortaba la
corrida antes del resumen final: ahora usa el de la app.

**v1.33.2 [PC], la planilla de las pestañas ya no se pasa del tablero**
(tarea nocturna, 6-dic; "La compu, lo que quedó", primero de la lista). Con
las tres mejores pedidas y la ventana baja, la lista del panel de pestañas
(1366 a ~1590) se pasaba del pie de las casillas: 45 a 1366×720, 8 a
1366×760 y 1600×760. La causa era el piso de `.colLista` (300), calculado
cuando las tres mejores vivían en la lista ("las alternativas, cuatro
renglones y ‹ ›"); desde la v1.8 en la compu van en la pieza de la jugada o
bajo el tablero, así que el piso quedó viejo (causa G). Pasa a 174 (las
pestañas, su margen y tres renglones; el revisor de UX midió que con cuatro,
210, a 1366×657 —la notebook con el navegador— se pasaba 13): a 1366×720
la lista termina en el pie de las casillas con cinco renglones a la vista y
el fundido, y a 1366×657 y 1280×650 con 3,8. Por debajo de ~635 de alto
todavía se pasaría (11 a 1280×620): fuera de los tamaños de §1.12, **se
acepta**. El barrido de "pasa del pie" de `largos.mjs` arrancaba en 720 y
sin 1280: ahora usa `ALTOS_COMPU` de `tira.mjs` (desde 657) y suma 1280. No se
dibujaron variantes: es un valor que había quedado viejo, no una forma
nueva; "qué cede cuando el alto no da" se contesta solo (cede la lista, que
ya tenía el fundido para eso). Lo que sigue de la misma zona, "[PC] La
planilla de las pestañas no es la misma pieza que a 1920", es otro ítem y
pide variantes.

**v1.33.1, el texto para el profe y el nivel del link** (tarea nocturna,
6-dic; etapa 4, "El texto para el profe"). **`PROFE.md`**, en la raíz, es
lo que Juan le pasa al profe para las instrucciones de su proyecto de
claude.ai: el formato del link (`fen`, `nivel`, `color`, `objetivo`, con
sus valores por defecto y lo que se ignora), qué ve Juan, qué le vuelve con
Copiar para el profe (y que lea la posición del link de "Cómo quedó" y no
rejugando el PGN), qué rechaza la app y dos ejemplos de rey y peón
verificados con el motor por el revisor de ajedrez (el primero, mate en 15
para blancas; el segundo, tablas con negras al mover, y solo Re7 salva).
**Se rehace cuando el link suma algo**: `npm test` exige que cada
parámetro que la app lee (`fen` y todo `paramDelLink(…, "x")` de
`posicion.js`) esté en `PROFE.md` como **`x`**. Es un documento y no
una pantalla: el profe no usa la app, la lee un modelo.
De yapa, lo que encontró el revisor al leerlo: **`nivel=2.5` dejaba al
motor sin jugar** (pasaba el rango y `NIVELES[1.5]` no existe; ya estaba
desde la v1.1). `nivelDelLink` acepta solo un entero de 1 a 8 escrito con
cifras ("08" vale 8), y una prueba pasa por la lectura del link una tabla
de valores raros (2.5, 0, 9, abc, vacío, -3, 1e0; objetivo en mayúsculas y
"empate"; el FEN con campos de menos y de más). Las capturas del celu,
iguales al byte (el cambio no se ve).

**v1.33, la tanda de Animaciones, primera mitad** (Juan, 5-dic: dudaba
entre hacerla ya o esperar; se le recomendó la mitad que no depende de nada
pendiente y eligió esa: "el 1, hacela"). Tres de los cuatro ítems de "Que
se sienta bien"; los otros dos quedan en "Animaciones, segunda mitad" de la
hoja (el tablero que sigue al dedo, que se juzga en su celu, y las hojas de
Posiciones que suben).
- **La pieza que se mueve** (`moverPiezas` en `tablero.js`). El molde es
  el `animarPos` de la v1.23, que se fue de `posicion.js`: 180 ms, la curva
  de entrada, la pieza encima de las otras y las flechas recién cuando
  llega. Cada tablero se redibuja entero como siempre y después le pasa la
  posición nueva; `jugadaEntre` busca con chess.js si de la que había a la
  de ahora hay UNA jugada, para adelante o para atrás (prueba las jugadas
  de las dos y compara la colocación, el primer campo del FEN), y si la hay
  la desliza. Por eso no hubo que tocar ningún camino: los botones, el
  teclado, el deslizamiento, la tira, la curva y la variante pasan todos
  por el mismo dibujo. Para adelante, la comida se queda hasta que llega
  la que come (una copia sin `data-pz`, debajo, que se ve mientras dura:
  lo marcó el revisor, y venía de la v1.23); para atrás reaparece con un
  fundido.
  Quieta en: más de una jugada (el final, una lejos en la tira, Deshacer),
  otra partida (`R_DIBUJADA`), girar, la previa del mouse que ya mostraba la
  posición, el cambio de pantalla (`quieto`), soltar una pieza arrastrada
  (`recienArrastrado`) y el movimiento reducido. Si se pasa de jugada en
  camino, salta al final y arranca la nueva (§1.8); si lo que se redibuja
  es la misma posición (llega la evaluación, se elige una pieza), sigue
  donde iba (`currentTime`), o cada repintado del análisis la cortaría.
  En Posiciones se desliza también la jugada de Juan, y las dos suenan al
  apoyarse (antes la suya sonaba en el toque).
- **La tira se centra con movimiento** (`moverTira` en `interfaz.js`):
  `scrollLeft` cuadro a cuadro con la misma duración y curva
  (`curvaEntra`, la cúbica por bisección), porque `behavior: "smooth"`
  dura lo que quiere el navegador. Solo si cambió la jugada elegida en la
  misma partida y con la tira del mismo ancho; si se pasa de jugada en
  camino sigue desde donde iba (en un scroll, saltar al final es un tirón:
  anotado en §1.8 de `DISENO.md`), y el dedo, el mouse o la rueda la
  sueltan. `pintarParcial` no se enteró: con la tira en camino, el
  repintado del análisis la deja seguir.
- **`prefers-reduced-motion` en todas**: las de CSS lo tenían desde la
  v0.104; las dos de JS preguntan con `sinMovimiento`.
- **El arnés, contra la causa**: la primera
  corrida de `mirar` cambió 10 capturas y la medida de la tira con variante,
  porque fotografía y mide a los 40-150 ms de pasar de jugada y agarraba la
  pieza o la tira en camino. `abrirApp` prende `__sinMovimiento` (como
  `__esperaPos`), así ninguna foto ni medida, de ninguna pantalla, depende
  de un movimiento a medias; y `mirar` mide el movimiento aparte, al final,
  en el recorrido ("el movimiento": una pieza adelante y atrás, que llega,
  ninguna lejos ni reducida, la tira pasando por el medio; y "a mitad de
  camino": cada clase de jugada, pausada a los 45 ms, con todas las piezas
  que tienen que verse, `APRENDIZAJES.md`).
- **El revisor de UX** lo miró en movimiento, cuadro a cuadro (pieza,
  comida, enroque, repintado a mitad, la tira con la CPU cuatro veces más
  lenta, Posiciones) y aprobó duraciones, el fundido de atrás, las flechas
  al llegar y las dos reglas de §1.8. Marcó la comida que se adelantaba
  (arriba). La planilla de la compu sigue saltando en seco, a propósito:
  corre un renglón solo cuando la elegida toca el borde, y un renglón de
  texto deslizándose se lee borroso. **Para Juan**: el sonido de su jugada
  en Posiciones llega ~200 ms después del toque, cuando la pieza se apoya
  (antes, en el toque); si lo siente tarde, se vuelve a sonar en el toque.
- **De paso, ya estaba**: "‹ ›" de la tira a veces quedan sin medir al
  abrir la Partida (1 de 4 aperturas, también con la v1.32.1); a Relleno.
- Cuánto tardó: ~2 h 30 del primer cambio al push; ~40 min fueron cuatro
  corridas de `mirar` (la base, la que destapó las fotos en camino, la de
  comparar y la final) y ~12 min el revisor.

**v1.32.1, la tanda de Limpieza de código** (Juan, 5-dic: "hacé la tanda
de Limpieza de código"; una sesión de día; invisible: las capturas del celu
y de la compu, iguales al byte contra la v1.32). Los cuatro ítems:
- **`gestos.js` salió de `revision.js`** (de ~25.000 a ~13.000 tokens):
  los gestos, el teclado, los botones y los observadores de la Partida, y
  cierra el `try` del arranque. Para que fuera un tramo seguido, el Resumen
  (`verPestana`, `pintarResumen`) subió adentro de `revision.js`: el
  único cambio de orden del `index.html`, una mudanza pura (funciones que
  se elevan y tres oyentes de la pestaña). **`juntar` se negaba a juntar con
  un pedazo nuevo**: el chequeo "el último commit es coherente" armaba ese
  commit con el `ORDEN` de ahora. Ahora lo arma con el suyo, el de
  `HEAD:juntar.mjs` (el primer arreglo contaba como vacío el pedazo que
  faltaba y dejaba afuera sacar o mover uno: lo vio el revisor de código).
  Probado en un clon sin sello: sacar, sumar y reordenar juntan; un
  `index.html` tocado a mano se sigue negando.
- **Los comentarios de historia del CSS**, de una vez y no en tres noches:
  123 comentarios de más de tres renglones (de 126) a una o dos líneas con
  el porqué y los números medidos; lo que se fue son variantes descartadas,
  quién lo pidió y las versiones intermedias, que siguen en este §7 y en el
  historial. 35 KB menos (~9.000 tokens por lectura de los dos CSS). Lo
  aplicó un script que aborta si el CSS sin comentarios cambia.
- **Comentarios y restos**: el relato de `cambioEn`, "LO QUE SE PIERDE EN
  EL CAMBIO" (decía "desde dos peones"), `puedeComer`, "CÓMO SE SALVÓ" (ahora
  nombra también "lleva", de la v1.32), el mate en contra, el sacrificio, la
  cabecera de la nube y el mate soltado de `categorizar` (el porqué ya
  estaba junto a `omiteMate`); los dos comentarios repetidos y el falso del
  script clásico ("corre en la cabeza": corre al principio del body), la
  rama `e.reason` de `mostrarError` (nunca le llega un evento), el blob de
  Descargar el registro que no se soltaba (`revokeObjectURL` a los 40 s, lo
  que espera FileSaver), el redondeo de la precisión adentro de
  `filaDePartida` y los dos huérfanos de `mes.js` y `tablas.js`. Verificado
  con el `index.html` sin comentarios: solo cambia el código buscado.
- **Las del revisor de código del 2-dic**: la nube ya no copia la clave ni la
  lectura del motor: `MOTOR_VER`, `claveCache` y `lectorDelMotor` viven en
  el bloque puro y los usan `cache.clave`, `Motor.analizar`, `claveDe` y
  `MotorNode` (una prueba ata los dos lados y prueba la lectura;
  `nube/comparar.mjs` da la misma huella). El selector de ~80 letras pasó de
  39 a 12 apariciones con CSS anidado (`&.conBarra` para la del riel); los
  12 que quedan comparten regla con `#mesLista`: anidados, el Mes los
  perdería (ahí body lleva `.enVista` y el selector largo no aplica). La especificidad es la misma (`:is()` de un solo selector), y las
  cinco de la tabla que se juntaron al final no empatan con ninguna regla
  corta. `tasa` usa `fueraDelLibro` (`extraer-tablas.mjs` se lo inyecta como
  a `mediana`).
- **De yapa, por la misma causa** (un rasgo nuevo que el andamio no conocía):
  `espejar` de `tira.mjs`, que copia el CSS de los clones de una maqueta,
  no entraba en las reglas anidadas; ahora las escribe adentro de la de
  afuera (probado en Chromium con una anidada y un @media adentro).
- **El revisor de código** no encontró nada que cambie lo que se ve o se
  calcula (verificó la mudanza del arranque, la lectura del motor caso por
  caso y la cascada del anidado). Levantó cuatro internas, arregladas en la
  versión: la prueba de la lectura no cuidaba la jugada que se arrastra sin
  pv (ahora sí: la segunda línea termina sin pv), `juntar` con el orden del
  commit (arriba), y dos comentarios recortados que decían algo falso (el
  porqué de no anidar las de `#mesLista` estaba al revés, y la cabecera de
  la nube mandaba a buscar el porqué a un script que mandaba de vuelta).
  Cuánto tardó: ~1 h 15 del primer cambio al push; ~20 min fueron dos
  corridas de `mirar` (la base y la de comparar), con el trabajo de los
  comentarios en paralelo.

**v1.32, también: «Saca» solo si sale del alcance** (tarea nocturna, 5-dic;
Arreglos, revisor de ajedrez de la v1.23.2). `observarJugada`
(`analisis-posicion.js`) decía `como: "saca"` siempre que la pieza en
peligro se movía: 1.Ra4 contra la dama de d4 era "Saca tu torre de a1", y la
dama sigue mirando a4 (la torre quedó defendida por b3). Ahora, si alguno de
los que la ponían en peligro (`peligro`: con motivo "menor", solo los más
baratos) sigue llegando a la casilla nueva, `como` es "lleva" y la tarjeta
dice "Lleva tu torre de a1 a a4, donde queda defendida." (`sigueAlAlcance`;
la torre del enroque sigue en "saca"). Un solo predicado para todos los
atacantes, no solo para la dama del caso. `frases`: 18 tarjetas cambian,
todas de "Saca" a "Lleva", y con motor 3, sin contradicciones. Pruebas: el
caso del ítem y un alfil que sigue por la diagonal de la dama hasta una
casilla cuidada por un peón, con las que sí salen en "Saca"; y la prueba al
azar "lo que la tarjeta afirma de una pieza se cumple" mide ahora "Saca"
(ningún atacante peligroso llega) y "Lleva" (toda captura del rival ahí se
retoma): 161 y 18 casos.
Con lo que pidió el revisor de ajedrez: el peón **avanza** ("Avanza tu peón
de c2 a c3, donde queda defendido."); **la pieza que se fue a donde se
pierde no "se salva"** (`seFueAPerderse`, `analisis-explicacion.js`):
Qxf7+ decía "Pierde material en el cambio… Lleva tu dama a f7, donde queda
defendida", y si el mecanismo cae en la casilla adonde fue, no sale ni
"Saca" ni "Lleva" (ni el contraataque); en `frases`, seis errores pierden
ese "Saca" falso y la imprecisión 33.Re7+ de la armada 7 deja entrar "Había
Rxb5". Y **el rey defiende solo si puede retomar** (`enPeligro`,
`analisis-posicion.js`): se mira después de cada captura posible si otra
pieza del rival ataca la casilla (con dama en c6 y torre en c7, Qxc2 destapa
la torre y Kxc2 es ilegal). Ese ya estaba, escondido en "Saca"; destapa
"Tu peón de f7 queda sin defender" en ocho jugadas de la partida de
prueba, y es cierto (la dama de b3 está detrás del alfil de c4).

**v1.32, el objetivo en el link** (tarea nocturna, 5-dic; etapa 4, "El
objetivo en el link"). El link de Posiciones suma `&objetivo=ganar` o
`&objetivo=tablas` (`objetivoDelLink`, `src/posicion.js`; también "gana" y
"empate", y lo que no se entiende se ignora: la posición se juega igual).
Contra la máquina y sin reloj, ganar es dar mate: no son dos objetivos.
- **Mientras se juega, el título lo dice**: "Posición para ganar" o
  "Posición para sacar tablas" (`#posTit`). La v1.2 lo había previsto en el
  subtítulo; va en el título porque el subtítulo cambia con cada jugada y
  a 386 ya va lleno ("Jaque. Te toca con negras · nivel 4"). Desde la
  inicial y Armar arrancan sin objetivo; Otra vez lo conserva.
- **Al terminar, un renglón más en la tarjeta del final** (`#posFinObj`, el
  tamaño del "cómo" en el color del texto), de `veredictoObjetivo`, **en un
  solo renglón a 386** (revisor de UX: al lado de Otra vez quedan ~213 px, y
  un segundo renglón tiraba la tarjeta debajo de la barra de abajo; una
  prueba exige ≤ 30 letras en todo estado). El título ya dice Ganaste,
  Tablas o Perdiste, así que el renglón dice solo lo que falta: con
  "ganar" y ganó, nada (repetía "Ganaste"); tablas pedidas y tablas, "Lo
  lograste."; tablas pedidas y ganó, "Lo lograste, y de más.". **Lo no
  cumplido se mide con el motor**: el mismo motor de la pantalla, con Skill
  Level 20 a profundidad 14 (`PROF_ARRANQUE`; el revisor de ajedrez vio la
  misma banda a 14 y a 22), evalúa una vez la posición del arranque
  (`medirArranque`, guardado por FEN en `BANDA_ARRANQUE`) con `banda` (≥ 2
  peones o mate): "El motor la veía ganada.", "…pareja." o "…perdida.".
  Dicho del motor y en pasado: es lo que veía en el arranque, una
  evaluación y no un resultado teórico (una fortaleza puede dar ≥ 2).
  Mientras mide, "Midiendo con el motor…"; si falla, "El objetivo era
  ganar.". Solo se mide cuando hace falta, y si Otra vez o Deshacer lo
  cortan a mitad, la cifra a poca profundidad no se guarda (`PENSANDO`). La
  banda es del que mueve en el arranque y `bandaArranqueMia` la da vuelta
  si Juan juega con el otro.
- **Se acepta** que, con la barra de Chrome visible (745 de alto, 386 de
  ancho), la tarjeta con objetivo quede a 5 px de la barra de abajo y la
  página scrollee 3 px (a 760: 20 px a 386, 18 a 412; medido con el texto
  más largo): no se tapa nada, y lo de fondo —la tarjeta del final que vive
  del sobrante— es el lavado de Relleno "[celu] La tarjeta del final de
  Posiciones vive de 40 px".
- **El borde de acento es "se cumplió"** (revisor de UX): con objetivo, la
  clase `gano` de `#posFin` sigue al objetivo (unas tablas logradas lo
  llevan); sin objetivo, ganar, como siempre.
- **El objetivo es de un color** (revisor de ajedrez, v1.32): el del link
  (`POS.objYo`). Si Juan juega con el otro o cambió a mitad
  (`objetivoAjeno`), no hay veredicto: "Objetivo: ganar con blancas." (el título ya no lo nombra: el renglón sí, con una prueba que lo exige) o "Cambiaste
  de color: no cuenta.", el título vuelve a "Posición" (con la misma
  condición, para que título y tarjeta no se contradigan) y "Cómo quedó" no
  lleva el objetivo. Sin
  esto, pasarse a negras y dar mate decía "Lo lograste".
- **Copiar para el profe**: "Objetivo: ganar con blancas." en el renglón del
  resultado (y "Al arrancar, el motor la veía ganada.": el profe no ve la pantalla), y los links con el color del objetivo lo llevan, y el
  renglón del resultado suma el veredicto en primera persona ("Lo logré.")
  o, sin terminar, "El objetivo era ganar."
- Pruebas: `objetivoDelLink`, los casos de `veredictoObjetivo`, el producto
  de estados del texto del profe (color igual, cambiado antes y a mitad, por
  la medida sin hacer, hecha y fallida: nada de "mientras", ningún "logré"
  del otro color), la
  vuelta de la banda según el color y el texto del profe con objetivo.
  `mirar` saca `posicion-objetivo-jugando`, `posicion-objetivo` (mate,
  cumplido) y `posicion-objetivo-no` (ahogado con "ganar"; el falso inventa
  la cifra, se mira la forma), mide que el final no mueva nada y que el
  título más largo entre a 386 (renglón `objetivo:`).

**v1.31, la tanda del Mes** (Juan, 4-dic: "hacé la tanda de El Mes";
una sesión de día, con los dos revisores; ~1 h 30 del primer cambio al
push, media hora de eso en dos corridas enteras de `mirar` que se hicieron
en fila con la ronda de revisores en el medio). Seis ítems (el séptimo, la
fila estirada a 640, ya estaba resuelto desde la v1.15):
- **La precisión, entera en todos lados**: el cuadro del Mes decía "84.6" y
  la fila "85". `Math.round` en el cuadro y también en el Resumen de la
  Partida (los dos jugadores, celu y compu), que tenía el mismo decimal. El
  revisor de ajedrez verificó en 20.000 casos que con una partida el cuadro
  y la fila dicen lo mismo, y que con varias el cuadro cae dentro del rango
  del titular de la lista.
- **"Mediana" dice de qué**: el cuadro pasa a "Pérdida típica" y el renglón
  chico del Resumen a "pérdida típica 0.12"; el plegable y la leyenda del
  Resumen dicen que es la mediana de lo que pierde cada jugada, en peones
  ("la mitad de tus jugadas pierde eso o menos", verificado). No "Pérdida"
  sola: en la tarjeta de la jugada ya hay una "Pérdida" y se leían como una
  contradicción (revisor de UX). "PÉRDIDA TÍPICA" mide 92 px y entra en el
  cuadro de 96 a 386; "Pérdida mediana", 110, no.
- **El renglón técnico se plegó**: "1 partida · 18 jugadas · prof 16 ·
  crítico" arriba de los cuadros. Las partidas pasan adelante del marcador
  (`textoRecuento`, el mismo del inicio: "4 partidas · 3 ganadas · …"),
  las jugadas ya tenían su cuadro, y profundidad y modo van al plegable
  ("Profundidad 16, modo crítico: los números de distinta profundidad…"). A
  la vista queda solo lo que no se puede plegar: "N partidas afuera" (§5.12)
  y "de N meses" en Todo lo analizado; sin nada de eso el renglón no se ve,
  y el plegable lleva entonces su propio margen de 8 para no quedar pegado
  a los selects (`#capMes.oculto + .quemide`).
- **Las partidas donde tu usuario no figura**: el recuento del inicio las
  contaba como "sin resultado conocido" con el 1-0 a la vista.
  `contarResultados` las cuenta aparte (`ajenas`, el valor `"ajena"`) y
  `textoMarcador` dice "1 sin tu usuario". No "que no es tuya": la lista
  sale del archivo de chess.com de ese usuario, así que el caso real es un
  cambio de nombre (revisor de ajedrez). En la compu, una raya tenue en "Tu
  color" (`.lado.ajena`, con el globito "tu usuario no figura en esta
  partida"); en el Mes, "analizada" en Precisión, como en el inicio. El "1-0"
  se queda (v0.62).
- **De yapa, lo que el Mes no contaba** (revisor de ajedrez, ya estaba;
  misma causa que el renglón de "afuera"): las analizadas sin jugadas tuyas
  —tu usuario no figura, o no llegaste a mover— no entraban en los números
  ni en "afuera", y la lista las mostraba. `delMesBruto` y `barrerCache`
  las cuentan (`sinMias`), suman a "afuera" y el plegable las nombra. Una
  prueba corre `delMesBruto` de verdad sobre un mes con una de cada clase y
  exige que lo que entra más lo de afuera dé todas: atrapa cualquier filtro
  que se sume a `conMias` sin contarlo.
- **[PC] El Mes a 1920**: desde 1700, tres columnas —el resumen en 400, lo
  de partidas (Cómo terminaron, Partida por partida) hasta 600 y lo de
  jugadas (las cinco de consulta) hasta 560—, el corte que la pila ya tenía
  desde la v0.146. Cada columna crece sola (lo que hundió la B de la v0.119,
  con `column-count`), "Jugada por jugada" encabeza la suya en el renglón de
  "Estadísticas", y en 560 las rayas de sección y las tablas (hasta 544)
  quedan casi del mismo ancho. "Partida por partida" sigue siendo tarjeta
  (Juan, v0.120: "no me gusta que esté sin tarjeta"). Para eso `.mesDer`
  tiene dos envoltorios, `.mesPartidas` y `.mesJugadas`, que solo hacen
  caja desde 1700. **Y el Mes va contra el riel en toda compu** (revisor de
  UX): centrado en el body de 1110, de ~1110 a 1699 dejaba los mismos vacíos
  (a 1536, 147 y 227) y la miga saltaba al venir del inicio; ahora abre en
  104, como el inicio, y a 1700 solo se suma la columna.
- **[PC] La lista a 1000**: "Partida por partida" medía 487 en 448 y
  scrolleaba de costado. El resumen cede hasta 356 (`clamp`) antes que la
  lista; 356 y no menos porque con un mes de verdad ("10 min (40)") los dos
  selects piden 345.
- **Se acepta** (revisor de UX): a 1920 `estirados` marca "Peón … 15" a 252
  y "+2 a +5 … 6" a 241, la etiqueta de 16em de la v1.29; es la misma tabla
  de 544 que a 1366 ("la misma pieza se ve igual en los dos monitores",
  §1.12), y achicarla parte "Tomé otra de igual o más valor". También marca
  "Ventaja" (encabezado de la tercera columna) contra los cuadros de la
  primera, a 767: junta rótulo y número de columnas distintas porque caen
  en el mismo renglón; es el arnés (la prevención pendiente de `estirado`). Y el aviso de
  un toque que taparía un "?" en `mes-varias` sigue en el ítem general.
- Van a Arreglos (revisor de ajedrez, ya estaban): el lado del usuario sale
  de dos fuentes (JSON y PGN), "de N meses" cuenta meses antes del filtro de
  cadencia, y "Ninguna de estas partidas es de ese usuario." cuando todas
  son asistidas.
- En la comparación del celu cambian `mes`, `mes-seccion`, `mes-varias`
  y, abajo de todo, la franja del Resumen en las `revision-*`, `prueba-*`,
  `encadenadas` y `senala-encendida` (la precisión entera). `mirar`
  mide el borde del Mes también con `.mesJugadas`.

**v1.30, la explicación no pasa de lo reservado** (Juan, 4-dic, con
11… Qc7 de una partida suya: *"por qué acá la tarjeta cambia de tamaño y
empuja al tablero?"*). La tarjeta reserva `--rExp` renglones (v0.149) con
`min-height`, y "media" junta hasta dos frases, pero nada miraba que las
dos entraran: "Saca tu dama de d8 del alcance del caballo de c6 y, de
paso, lo ataca: está sin defender." (88 caracteres) más "Toma la columna
semiabierta c." hacía tres renglones, la tarjeta crecía 19 y el tablero
bajaba. Se le ofreció a Juan rediseñar la tarjeta para que su alto no
empujara; se descartó porque las dos salidas (la tarjeta abajo del
tablero, v0.74, o la frase abajo, la C de la v0.149) ya se habían medido y
perdido, y lo que fallaba no era la reserva sino que nadie le ponía tope
al texto. Eligió "el 1":
- **`encajarExplicacion`** (`motor.js`): después de pintar, mide en la
  tarjeta de verdad (`min-height` en 0 un instante, alto sobre el
  interlineado) y, si pasa de `--rExp`, saca la última frase y vuelve a
  medir. El orden de `partesDeLaExplicacion` ya es de importancia.
  Antes de sacar, **acorta** lo que trae `corta` (hoy solo "Era la única:
  la segunda del motor quedaba 2.31 atrás." → "Era la única.": el número
  es lo que menos enseña, revisor de ajedrez). **Lo `fija` no se saca
  nunca**, y es lo que explica la categoría: en una mala y en la
  imprecisión, lo que se pierde (`mecanismo`) y lo que había (`habia`);
  el mérito de Brillante y Genial; las tablas. Si con eso no entra, la
  tarjeta crece. El revisor de ajedrez lo encontró con una imprecisión
  que se quedaba con "Saca tu torre de c8…" y perdía "Había Qxb7…", que
  era lo que la explicaba. `frases` (regla nueva de
  `contradicciones`) avisa si lo que explica la categoría viene sin
  `fija`, en cualquier categoría que se sume. Medido en la
  tarjeta y no contando letras: vale a cualquier ancho, y arregla de paso
  el ítem [PC] de la tarjeta que crecía entre 1000 y 1045. Escondida no se
  mide (da 0 y no saca nada): vuelve a encajar en `mostrarVista` y en
  cada `resize`. `data-saco` dice cuántas sacó. Los números de frase
  (`data-i`) son los de la lista entera, así lo resaltado no cambia de
  frase si se saca otra.
- **La de la variante también**: `textoPrueba` devuelve `partes` en vez
  de `exp` y `#pExp` se pinta con `pintarExplicacion(…, false)`.
- Con Qc7 a 360, 386 y 412: la tarjeta queda en 80 y dice solo la primera
  frase. En la compu la de la variante sigue creciendo uno si la probada
  pide dos renglones (v1.22): el tope es `--rExp`, no lo que reserva.
- **La medida nueva de `mirar`** (`largos.mjs`, "La explicación en su
  reserva"): cada tarjeta del corpus con motor de `frases`, en media y en
  larga, en la tarjeta de verdad a 360/386/412, a los dos lados de cada
  `@media` de ancho y en `COMPU`; OJO por cada una que crezca, y en el
  resumen cuántas se recortan como mucho. Era la prevención pendiente
  "Lo reservado en renglones se mide con los textos más largos". Al
  estrenarla: **0 crecen**; en media se recortan 11 de 756 a 360, 1 a 386,
  0 a 412, 8 a 1000 y 5 a 1020; en larga, ninguna. Lo que se cae es casi
  siempre un "Saca tu…" o "Salva tu…" detrás de "Es una recaptura…", "La
  mejor era…" o lo que se pierde; en las de "Era la única" se acorta y
  entra. La de Qc7 no está en el corpus: es de una partida de Juan.
- **Y `reservaPasada`** (`tira.mjs`, revisor de UX: la medida de arriba
  atrapaba el caso y no la causa): en cada captura de `mirar`, de celu y
  de monitor, toda regla con `min-height` en `lh` cuyo `@media` valga y
  cada elemento a la vista que la cumpla: con `min-height` en 0 no puede
  medir más que lo reservado. Línea `reserva pasada:` y OJO. No nombra ids.
- **Queda en Arreglos**: la imprecisión ordena como las buenas y "Había"
  queda detrás de los logros (33.Re7+ de la armada 7, ya estaba). Sumar
  "imprecision" a la regla de "Había" de `frases` da 1 por eso; entra con
  el arreglo. **Se acepta** que la de la variante en la compu reserve un
  renglón menos que su tope (v1.22: crece uno y guarda el alto); el
  revisor de UX proponía topar con lo reservado, pero dejaría una sola
  frase en la variante de la compu. Va con "[PC] Las tres mejores todavía
  se corren con una explicación de dos renglones".
  Los otros OJO de esa pasada (las tres mejores a 1366, nombres de 25
  letras) salen igual con la v1.29.

**v1.29 [PC], las tablas del Mes a su ancho** (tarea nocturna, 4-dic;
"La compu, lo que quedó"). La fila de "Partida por partida" ya era tabla
desde la v1.15; quedaba lo que marcaba `estirados`: en "Cómo terminaron" y
"Por ventaja antes de mover" el número a 290–414 px de su rótulo, porque la
etiqueta se llevaba todo el ancho que dejaban las columnas de 80. Tres
variantes con `pantallas()` (A, la tabla a su ancho con la etiqueta en
16em; B, la tabla con tope de 34em y la cabecera al ancho; C, la sección
entera a 34em); el revisor eligió la A: es la única que acerca el número
(`estirados` a 1366: 8 → 0; B y C, 4), y la primera columna de números
sigue cayendo en el mismo x en todas las secciones. B dejaba el ? y el
chevron colgando lejos de la tabla, y C emparejaba los bordes sin acercar
nada. Mirada además con un mes de 35 partidas (las tablas de "Jugada por
jugada"): ninguna etiqueta parte renglón, ninguna tabla scrollea, de 1000 a
1920. **Se acepta** que a 1920 la etiqueta corta ("Alfil") quede a ~250 de
su número (la etiqueta mide 16em y ahí la letra es más grande): va con el
lavado del Mes a 1920 (Relleno). Y a 1000 la primera columna no cae en el
mismo x en todas, porque la columna no da y la tabla se angosta como antes.
El celu, igual al byte salvo la versión.

**v1.28, Copiar para el profe** (tarea nocturna, 4-dic; etapa 4, "Mandar
lo jugado al profe"). En Posiciones, un renglón propio debajo de Deshacer
y Analizar con "Copiar para el profe" (chico, ícono de copiar). Copia, en
texto para pegar en el proyecto del profe en claude.ai (`textoProfe`,
`posicion.js`): el link de la posición de arranque con el nivel y el
color (`#fen=…_w_…&nivel=4&color=w`, que `fenDelLink` vuelve a abrir
igual), "Juego con blancas contra el motor, nivel 4.", el resultado y
"Cómo quedó" con el link de la posición actual (rearmarla jugando el PGN
de memoria es lo que un modelo de lenguaje hace mal), y el PGN de
`pgnDePos("Yo")`. **En primera persona** (revisor de ajedrez): habla Juan
y lee el profe, así que "Gané (jaque mate en la jugada 4)", "Perdí (…)",
"Tablas (por ahogado)", "Sin terminar, me toca a mí (blancas)" o "…, le
toca al motor (negras)", nunca el "Ganaste" de la tarjeta. **El color y
el nivel se pueden cambiar a mitad y la partida sigue**: `anotarCambio`
guarda en `POS.cambios` "en la jugada 10 pasé a negras" o "puse al
motor en el nivel 6", el link del arranque lleva el color y el nivel del
arranque (`POS.yo0`, `POS.nivel0`) y el de cómo quedó, los de ahora,, el texto lo dice
("En el medio: …") y, con el color cambiado, el PGN pone "Yo y el motor"
en los dos lados en vez de atribuirle las jugadas al de ahora. **Se
acepta** que Deshacer hasta antes de un cambio no lo borre de la lista:
es raro y no afirma nada falso de lo que quedó. El PGN cierra ahora con el
resultado después de las jugadas ("Qxf7# 1-0"), como pide el estándar; lo
usa también Analizar, así que una partida de Posiciones ya analizada cambia
de id y se vuelve a analizar una vez. Se puede a mitad de partida:
trabarse es cuando más sirve el profe. Se apaga junto con Analizar sin
jugadas de Juan. **La confirmación vive en el botón** (revisor de UX): 2 s
con una tilde y "Copiado", en seco, y vuelve solo; el aviso de abajo
tapaba la tarjeta del final en el celu y caía sobre el tablero en la
compu. Sin portapapeles moderno usa el viejo (`execCommand`), y si
tampoco, lo dice con el aviso (sin `alert`). El objetivo y si se cumplió
entran con "El objetivo en el link".
**Forma**: tres variantes con `pantallas()` —B en la tarjeta del final
junto a "Otra vez", C redonda en la cabecera, D en su renglón— y una A
(tercer botón en la fila) que a 412 pasaba a dos renglones. El revisor de
UX eligió la D con ajustes: B solo existe al terminar y le partía el
subtítulo al final (cinco renglones en la compu); C mezcla en la cabecera
lo que ajusta la partida con lo que se la lleva afuera, y a 1366 se pasaba
del panel. Ajustes: 12 de la fila y 20 a la tarjeta del final en el celu,
el ícono de copiar y no el avión (que promete "enviar"), "Copiar para el
profe" y no "Mandar" (no se manda nada). En la compu va en su fila de la
grilla del panel (`grid-row: 6`), a 8 de Deshacer y Analizar, de 32.
Para la Pista dejó una idea: ordenar por alcance, un renglón para jugar
(Deshacer, Pista) y otro para llevarse la partida (Analizar, Copiar), como
una de las variantes de esa tanda.

**v1.27, la tanda del inicio y el celu** (Juan, 4-dic: "hacé la tanda de
El inicio y el celu"; `HOJA-DE-RUTA.md`, "Tandas"). Ocho de los diez
ítems; los otros dos esperan:

- **La fila tocada ya no asoma por las esquinas**: `#partidas` y
  `#mesLista` iban con `overflow: visible` (sin caja con scroll, v0.128), y
  el fondo de la fila apretada salía cuadrado por el redondeado. Ahora
  `overflow: clip`, que recorta sin hacer caja con scroll (y no rompe un
  `sticky`, como haría `hidden`).
- **El usuario guardado se ve en el primer cuadro**: un script clásico en
  `cuerpo.html`, justo después de `.cabInicio`, lee `localStorage.usuario`
  y pliega la cabecera ("juancito · cambiar") antes de que llegue el
  módulo; el módulo, al arrancar, solo larga la búsqueda como siempre.
  Con mala señal ya no se ven ~10 s el campo vacío y Buscar.
- **El aviso de un toque flota abajo** (`avisar`, `borrarAviso`, `#aviso`):
  pisaba el renglón del estado arriba de la lista, y con el estado vacío
  nacía en dos renglones en negrita y bajaba Estadísticas y la fila
  tocada; con la lista bajada ni se veía. Ahora es un cartel fijo al pie
  de la ventana, 12 arriba de la barra de los módulos y bajando 1:1 con
  ella cuando el scroll la esconde (`--barraOff`, que pone `barraA`; en la
  compu, al pie, entre el riel y el borde derecho), en `--elevada` con la
  sombra de lo que flota, que se va a los 4 s o cuando cambia lo que
  nombra (pantalla, Parar, `ocupado`). "Esperá que termine la otra" lleva
  **Parar adentro** (`avisarOcupado`; decía "o tocá Parar", y con la lista
  bajada ese Parar quedaba fuera de la pantalla). Vive en el script
  clásico (`window.avisar`, `window.borrarAviso`): los toques de antes de
  que arranque el módulo ("probá de nuevo en un momento") contestan con el
  mismo cartel, y en el estado quedan solo "busco apenas esté" y el de la
  app que no arrancó. El de la partida de Chess960 pasó de `estado` a
  `avisar`.
  De yapa, **los avisos de Posiciones** ("Esperá que termine el análisis")
  iban al renglón del estado, que en Posiciones no se muestra: no los
  leía nadie. Ahora se ven. Las otras formas pensadas: el aviso debajo de
  la fila tocada (no mueve lo tocado pero sí lo de abajo, y un aviso que
  no nace de una fila, como el de Usar este PGN, no tiene dónde ir) y que
  la fila de una 960 lo diga de entrada (es otra pregunta: va con "Las
  partidas donde no jugás, en la tabla", del Mes).
- **Ajustes, en la Partida del celu, arranca debajo del tablero**
  (`verAjustes`): entera tapaba 333 px del tablero a 412×745. Se acorta a
  lo que queda debajo con 8 de aire (piso de 180) y lo demás se baja
  adentro; "El tablero" es el primer grupo, así que el tema queda a la
  vista con el tablero arriba. Y **sin velo** (`#fondoAjustes.claro`,
  transparente: un toque afuera cierra igual): el velo apagaba justo el
  tablero que se quería ver. La cabecera de toda hoja (tirador, título y
  Listo, `.ajArriba`) queda **fija** al bajar adentro: con 222 de alto una
  pasada de dedo se la llevaba y lo de abajo se leía como parte de la
  página. **"Nivel, color y sonido" de Posiciones, también sin velo**
  (`verHojaPos`); Nueva partida lo conserva (`data-velo`): reemplaza la
  partida.
- **[PC] «Precisión» a 48 de «Apertura»**: el `padding-left` de `.ap`
  estaba escrito con un selector más corto que el que pone `padding: 0` a
  toda celda, y no ganaba nunca. Ahora con el largo. Y **los segundos de
  la planilla a 24 de la jugada de las negras** (eran 16; "47s Bc5" se leía
  como frase): columnas `32 96 48 120 56`, el mismo ancho total.
- **La versión, en el celu, al pie de Ajustes**: el "v1.26" suelto debajo
  del contenido no era de ninguna pantalla. El pie (`.pie`) se ve solo en
  el riel de la compu, como desde la v1.22. Desde el Mes queda a un "‹" y
  la tuerca; desde Posiciones, a Análisis y la tuerca (la hoja de
  Posiciones la llevó un rato y el revisor la sacó: esa hoja es de la
  partida en curso, la versión es de toda la app).
- **El anillo de foco ya no salta a "Listo"**: después de un Esc el botón
  que abrió la hoja queda con el foco visible, y Chrome se lo hereda a
  todo `.focus()` por código aunque el toque siguiente sea de mouse. Se
  había parchado caso por caso (los menús colgados de la compu, v1.9 y
  v1.19). Ahora el `pointerdown` que ya anotaba `ENTRADA` (`tablero.js`)
  suelta el foco de teclado antes de que el toque ponga el suyo, salvo en
  campos de texto. Vale para toda hoja, presente o futura.
- **El toque de 48**: ‹ › crecen hacia el borde de la pantalla (los 14 del
  margen, nunca hacia la tira), el "?" del Mes a 49, y "Listo" de toda
  hoja con 6 invisibles arriba y abajo. Los selects de 44 y Girar quedan
  como **excepción escrita** en `toques` de `mirar`: el campo es 44 por
  §1.7 y no admite `::before`; Girar va del borde de la pantalla a las
  casillas. De yapa, el toque de Girar **no llegaba al borde** aunque el
  comentario lo decía (corría 3 fijos; a 412 faltaban 6): ahora
  `ubicarGirar` pone `--alBorde` con lo que falta, y la excepción exige
  que llegue.

**Afuera**: "[PC] El tema como muestras" y "[PC] Dónde viven lo global y
la cuenta" van con el menú de Ajustes de la compu, que espera a Juan (⏸,
"Ajustes en la compu"): mover la tuerca al riel es decidir dónde cuelga
ese menú.

**`mirar`**: `asomaEnEsquinas` (en `tira.mjs`) aprieta el primero y el
último hijo de toda caja redondeada con `overflow: visible` cuyas filas
se tocan, arriba de todo y al fondo, en el inicio y el Mes: OJO si el
fondo apretado llega a las esquinas. Validada con la regla de la v1.26 (la
atrapa) y con la de ahora ([]). Suelta afuera para que no sea clic, y
borra la selección que eso deja. Y `sinEstados` aprieta una tecla antes de
enfocar cada control: con `focusVisible: true` (Chrome no lo lee) y el
mouse como última entrada, salían "sin foco" pantallas enteras que con
Tab lo marcan; el arreglo del anillo lo destapó en dos más. **El mono**: la regla 6bis esperaba ver
Buscar, que con usuario guardado ya no se ve, y se salteaba en silencio;
ahora espera la tuerca, y si no encuentra la cabecera lo dice. Y su
regla 3bis ("tocá X" tiene su botón X) pide además que el botón esté en
la ventana si el texto lo está.

**Del revisor de UX** (aprobó los ocho con cuatro correcciones, ya
aplicadas: la cabecera fija de las hojas, el aviso que baja con la barra
y lleva Parar adentro, los avisos de antes del módulo en el cartel, y la
hoja de Posiciones sin velo), con sus prevenciones: `mirar` mide en toda
hoja del celu el velo (OJO si la hoja arranca debajo del tablero y lo
apaga, salvo `data-velo`) y la cabecera con la hoja bajada hasta el
fondo; mide todo lo fijo arriba y abajo del scroll con un aviso a la
vista (foto `inicio-aviso`); y `estaticos` falla si algo que no sea
`pintarEstado` escribe el estado en el módulo, o si el script clásico
contesta un toque ahí (atrapa la v1.26). Las
capturas del celu cambian donde tienen que cambiar (la versión que ya no
flota al pie: inicio, inicio-cambiar, mes-seccion, posicion*, armar; la
hoja de Ajustes en la Partida; la de Posiciones sin velo); `mes-varias` y
`encadenadas`, que en la v1.26 cambiaban solas, salieron iguales. Quedan
15 OJO menos que en la v1.26 y ninguno nuevo.

Tardó alrededor de una hora, del primer cambio al push. Lo que más pesó
fueron las corridas de `mirar` (~7 min cada una, siete en total): dos se
pararon a mitad porque llegaba un cambio que las dejaba viejas, y desde
la segunda el mono corrió al lado, en su puerto.

**v1.26, la tanda del motor y el progreso** (Juan, 3-dic: "hacé la tanda
del motor y el progreso"; `HOJA-DE-RUTA.md`, "Tandas"). Cuatro ítems y uno
que salió de yapa:

- **Un pedido adentro del motor por vez** (revisor de código, 2-dic; y de
  ajedrez, sobre el primer arreglo). `Motor.analizar` tomaba el primer
  `bestmove` que llegaba; tras Parar los motores seguían con su posición y
  el pedido siguiente se quedaba con esa respuesta: cifras corridas un
  lugar, guardadas en la caché. El primer arreglo contaba `go` y
  `bestmove` suponiendo que el motor encola todo, y el revisor de ajedrez
  midió que no: el envoltorio de `stockfish-18-lite-single.js` (`function
  i`) ejecuta en el acto `position`, `ucinewgame` y `stop`, y solo deja
  para después `go` y `setoption`. Con dos pedidos adentro el primero
  piensa la posición del último (medido en node: B contestó la jugada de
  C), un `ucinewgame` a mitad de búsqueda cambia la cifra de la que corre,
  y un `go` con el motor pensando lo puede colgar ("unreachable", motor
  muerto hasta recargar, visto en la app con "Tres mejores" y un análisis
  enseguida). Ahora `Motor` tiene su `cola`: nada sale hacia el worker
  mientras uno piensa (`vuelo`), lo demás sale al llegar su `bestmove`, y
  cada línea es del pedido en vuelo. `setoption` también va por la cola
  (`enviar`, `multiPV`; Posiciones manda su "Skill Level" así). Parar
  (`pool.cortar`) rechaza todos los pendientes con "cancelado": los de la
  cola se sacan y al que piensa se le manda un `stop`. Lo que se lee de
  cada línea no cambió: un pedido solo da las mismas cifras y la nube
  (`MotorNode`, que no usa `Motor` y pide de a uno) no se toca.
- **Lo pedido a demanda no hereda el Parar**: `CANCELAR` queda prendido
  hasta el próximo `ocupado(true)`, y "Tres mejores" y la variante quedaban
  en "No se pudo: cancelado" toda la sesión. Ahora piden con `aDemanda` y
  `evaluarPosiciones` no las corta; si Parar les corta un pedido en el
  aire no se guarda como error (se vuelve a pedir al soltar el motor).
- **Parar no es un error** (también en la Comparación): decía "No se pudo: cancelado", lo anotaba
  `ERR` y prendía `hubo-error`. Ahora se calla, como el Mes, y el
  registro dice "analizar: detenido".
- **El progreso cuenta jugadas**: "Analizando N de M" son las jugadas
  prendidas de las que hay, y sale del mismo repintado que la tira (cada
  400 ms): contando las calculadas, el texto se adelantaba ("14" con 8
  prendidas). La barra, igual. El Mes sigue contando partidas.
- **"Tres mejores" ya no deja filas fantasma**: prendido de una partida
  anterior, al terminar el análisis quedaban las tres filas "Pensando…"
  hasta pasar de jugada (verificado con una sonda; `pintarRevision` corre
  antes de `ocupado(false)`). `ocupado(false)` las vuelve a pintar, y
  eso las pide.
- **De yapa, "Usar este PGN" con el motor ocupado** arrancaba un segundo
  análisis encima del que corría, con los mismos motores (lo mostró la
  sonda del cruce). Ahora avisa lo mismo que una fila.
- **Del revisor de UX**: el aviso dice "Esperá que termine la otra, o
  tocá Parar" (decía "esta", que se leía como lo recién tocado); Parar
  borra el aviso, y `ocupado()` también al cambiar de estado (quedaba 2,4 s
  nombrando un Parar que ya no estaba), y `mostrarVista` al cambiar de
  pantalla (se iba al Mes, donde Parar no está: lo vio la regla 3bis); y en el celu Parar va fijo contra el
  borde derecho de su renglón (`margin-left: auto`; se corría 109 px cuando
  el aviso reemplazaba al progreso). En la columna de 260 de la compu va
  siempre en su propio renglón (saltaba de renglón con el aviso).
- **"Seguir con N más" del Mes al lado de Parar** (ya estaba; lo encontró
  el mono con el motor lento): quedaba a la vista mientras se analizaba
  una partida con el Mes parado. Ahora lo muestra `ocupado()` con
  `HAY_SEGUIR`, y no mientras corre otra cosa.
- **Dos Mes a la vez** (ya estaba; mono lento): la tarjeta "Estadísticas",
  tocada con el Mes corriendo y todavía sin resultados, largaba otro Mes
  encima (`correrMes` no miraba el motor); el segundo salía de la caché,
  soltaba `ocupado` y el primero seguía moviendo la barra sin Parar.
  `correrMes` avisa y no arranca con el motor ocupado, como las filas.

La prevención pendiente de `APRENDIZAJES.md` ("el motor de mentira se
porta como el de verdad") se hizo primero: el falso atiende un `go` por
vez, encola lo demás hasta su `bestmove` y `stop` lo corta con otra cifra;
el mono suma la regla 13, el recorrido lento con su escena, la acción
"tres mejores", la regla 3bis "lo que manda a tocar, está" (todo "tocá X"
a la vista tiene su botón X), que la regla 1 lea el `aria-label` de todo `role=status`
y que el progreso de la Partida cuadre con la tira (`CUADRAN`); y tres
pruebas de unidad con un motor de mentira que se porta como el envoltorio
de verdad, y una con el Stockfish del repo en node (`motor de verdad: …`:
encimado y tras Parar da lo mismo que de a uno; ~0,5 s). Las capturas del celu, iguales al byte salvo la
cifra de la versión, la barra del Mes a mitad de análisis (`mes-varias`)
y `encadenadas` (toques en serie): ninguna es de esta versión.

Tardó unas dos horas y media, del primer cambio al push. Por qué, en
`APRENDIZAJES.md` ("v1.26, cuánto tardó").

**v1.25, el sonido con grabaciones de verdad** (Juan, 3-dic: "hacé el
sonido con una grabación de verdad"; el sintetizado de la v1.23 y cuatro
más no le copaban, `DISENO.md` §2). Hecho desde la compu de Juan: la nube
no llega a freesound.
- **De dónde salen.** Solo grabaciones **CC0** de freesound (dominio
  público: sin atribución obligatoria, sin condiciones para la app; los de
  lichess no sirven, ver la hoja de ruta). Se bajaron las vistas previas
  (mp3 de 128 kbps, que freesound deja bajar sin cuenta: para golpes de
  0,2 s alcanza) y se cortaron en un Chromium headless (no hay ffmpeg en la
  compu): `decodeAudioData`, detección de golpes por envolvente (salto de
  15 dB sobre la mediana de los 60 ms anteriores, sin otro golpe en los
  400 ms siguientes), corte con fundidos, normalizado de pico y WAV mono de
  16 bits a 22.050 Hz. El script era andamio y no se commiteó.
- **Las cinco familias**, una grabación cada una, para que los cuatro
  sonidos de una letra suenen del mismo tablero:
  A, JJTaynos, "Chess Pieces Move (Far)", https://freesound.org/s/733932/;
  B, JJTaynos, "Chess Pieces Move (Close)", https://freesound.org/s/733927/;
  C, Amatsuuu, "Chess_foley", https://freesound.org/s/629181/;
  D, MattyCauldron, "Chess Pieces", https://freesound.org/s/765866/;
  E, zachrau, "Moving piece on a boardgame", https://freesound.org/s/556387/.
  Y los dos finales: el rey volteado (A, C y E), mht23SD, "Forcefully
  knocking over chess piece, with roll", https://freesound.org/s/707342/,
  y el botón del reloj (B y D), JJTaynos, "CLOCK PRESS Far-T002",
  https://freesound.org/s/733931/.
- **Cómo se armó cada uno**: mover, un golpe limpio de fuerza media
  (0,22 s, pico a −6 dBFS); jaque, el golpe más fuerte de la misma toma
  (0,30 s, −2); comer, dos golpes de la toma pegados a 70 ms, el segundo
  más fuerte (tac-TAC, 0,33 s); fin, uno solo para mate y tablas (el
  resultado lo dice la tarjeta): suena la jugada y 0,45 s después el fin.
  Se eligió midiendo, sin escucharlos: que el golpe arranque en los
  primeros 16 ms, que caiga a −40 dB antes de los 150 y que no haya otro
  golpe atrás. 17 archivos, 276 KB en `sonidos/`; se baja solo la familia
  elegida (~40 KB más el fin), al abrir Posiciones.
- **Todas elegibles** (Juan, 3-dic: *"no me decido, podés dejar todos como
  configurables?"*): la fila "Sonido al mover" de la hoja de Posiciones
  pasa de "no | sí" a "no | A | B | C | D | E" (las letras de la página
  donde las escuchó; en la compu, seis pastillas). Elegir una toca su
  jugada, para comparar. **Prendido de fábrica con la A** (Juan, 3-dic). Se
  guarda en `sonidoFam`, una clave nueva: la vieja `sonidoPos` era del
  sintetizado, apagado de fábrica, y heredarla lo dejaba mudo.
- **Por Web Audio, no `<audio>`**: arranca sin demora y no se mezcla con el
  sonido mudo que cuida el análisis (`prenderSonido`), que el mono cuenta
  por `<audio>`. Los archivos se bajan al abrir Posiciones y se decodifican
  recién con el primer toque, que es cuando nace el contexto de audio; si
  el motor juega primero y nunca hubo un toque (`userActivation`), no
  suena, que es lo que haría igual el navegador.
- **Probado** con una maqueta que juega mate (comer y fin), tablas por
  material (comer y fin), un jaque y una jugada común sobre la app de
  verdad y cuenta qué buffer arranca: cada jugada toca el suyo, cambiar a D
  baja los de D y toca su mover, sin errores ni avisos en la consola. El
  arnés (`tira.mjs`, `mono.mjs`) sirve `.wav` como `audio/wav`.
- **El revisor de UX aprobó** las seis pastillas (a 1366 entran con el
  mismo paso que las de Nivel; A–E mejor que 1–5, que chocarían con los
  números de Nivel justo arriba) y levantó que el menú no tenía captura de
  compu: `mirar` saca ahora `ancho-*-posicion-ajustes` y avisa de todo
  diálogo que no salga abierto en ninguna foto de monitor
  (`DIALOGOS_VISTOS`, `APRENDIZAJES.md`). Tocar la familia ya elegida no
  vuelve a sonar (las pastillas no disparan `change` sobre el valor
  actual): para comparar, se va y se vuelve (*se acepta*).

**v1.24 [PC], la Partida nacida en la compu a 1920** (Relleno, "la
nacida en la compu"; Juan, 3-dic: "hacelo en una rama aparte"). Se
dibujó la C contra la A de la v1.22 a 1920×1080 y 1920×900, con y sin
reloj y con nombres largos, y el Resumen en tres formas a 1366; eligió el
revisor de UX:
- **Tres columnas** (`.tresCol`, la pone `ubicarCurva`): el tablero (lo
  manda el alto, como siempre), la planilla a todo el alto de las
  casillas (368 con reloj, 256 sin; `--colPl`) y la jugada con su
  análisis en 400 a 480 (`--colAn`, el ancho de la tarjeta a 1366). Va si
  al costado del tablero entran 32 + planilla + 24 + 400 + 24 al borde;
  si no, el panel con pestañas. Lo que sobra se reparte a los costados
  (`justify-content: center`). La lateral pasa a `display: contents` y
  sus hijos van a la grilla de `#zonaRevision`: la planilla en la columna
  2 (filas 2 al final) y el Resumen en la 3 (fila 5); la tira de la
  lateral no va (con la planilla la variante se escribe adentro, v0.171).
  La A se retiró entera
  (`.resAlLado`, `--panelAncho`): estiraba la tarjeta a 826 y, con nombres
  largos, el Resumen se salía del panel. La cuenta del área se redondea:
  con la barra vertical (la de fábrica en la compu) y reloj, a 1920×1080
  faltaban 0,3 px. Y si faltan hasta 8 px, los da el tablero
  (`--ladoTres`): con la barra de 36 faltaban 4. La barra se mide a ella
  misma (su ancho más el `gap` de 8), no "la fila menos el SVG", que mide
  otra cosa mientras el tablero se redibuja. Y el ResizeObserver de
  `.revtab` ubica en el cuadro siguiente (`requestAnimationFrame`): cambiar
  el tablero adentro de su propio callback tiraba "ResizeObserver loop".
- **La curva toma el alto que sobra** debajo de la jugada (`altoCurva`,
  48 a 200, `--altCurva`), con 16 a la tarjeta y al Resumen; si con la
  curva en 48 el Resumen igual se pasa del pie de las casillas (ventana
  baja con las tres mejores), toma lo que queda con su scroll y el fundido
  (`--altRes`). Se recalcula al ubicar, al pintar las tres mejores
  (`pintarAlternativas` envuelve a `pintarAlternativasEn`), al terminar el
  Resumen y cuando `mostrar` (`motor.js`) destapa `#zonaResumen` al
  terminar el análisis (sin eso, con la ventana ya ancha, la curva se
  calculaba con la tabla escondida y el Resumen colgaba debajo del
  tablero hasta la primera jugada), y se mide después de
  mover las tres mejores (si no, quedaba en 48 con un alto viejo). Medido:
  la curva y el Resumen no se mueven en las 37 posiciones, con y sin las
  tres mejores. Con un `ResizeObserver` sobre la cabecera saltaba
  "ResizeObserver loop" (el del tablero cambia esas cajas, menos
  profundas, en el mismo cuadro), que prendía el diagnóstico.
- **32 desde la casilla hasta lo de al lado**, a cualquier tamaño:
  `--mDer` (margen negativo de `.pmedio` cuando el margen del SVG pasa de
  28) en la de dos columnas, y 24 de `column-gap` con `8px - --mTab` en
  la de tres. Antes, con el tablero de más de ~683, quedaban 43.
- **El Resumen reparte el ancho** (la R2): primera columna de 132, las de
  los jugadores mitad y mitad, centradas, con 4 de relleno a los dos lados
  (así el centro del "…" cae con el de los números). Reemplaza a las
  columnas fijas de la v1.22, que dejaban ~150 al final.
- **Las tres mejores con el número pegado a la jugada**, en la compu:
  `.altLista` en grilla de 16 | max-content | 64 y cada fila en
  `subgrid`.
- **La barra vertical de la compu a 36** (era 32): "+2.67" quedaba pegado
  a sus bordes, y ahora es la de fábrica.
- `mirar` mide el hueco desde la casilla (`huecoTablero`), lo ubicado por
  JS que se mueve con un `resize` (`layoutViejo`) y el aire del número de
  la barra; `largos.mjs` abre ya a 1920×1080 (`abrirApp({ ancho })`) con la
  partida con reloj y la barra vertical, y al terminar el análisis mide lo
  viejo, el quieto al encadenar y que la forma sea la de tres columnas;
  después barre altos de 720 a 1080 a 1366, 1600 y 1920 con cada botón
  prendido (nada del panel pasa del pie de las casillas), y mide lo que
  scrollea de costado y el encabezado alineado con sus números
  (`APRENDIZAJES.md`). El celu no cambia: todo vive adentro de
  `@media (min-width: 1000px)`.

**v1.23.3, el contraataque dice solo lo cierto** (revisor de ajedrez sobre
la v1.23.2, que ya estaba en vivo). Tres frases falsas en posiciones que
ninguna prueba tenía: "del alcance de la dama" con la dama mirando todavía la
casilla nueva (1.Ra4 contra Qd4, la torre defendida por b3); "del alcance de
la dama" cuando el peligro era el peón (1.Ne4 con Pb4 y Qf6: `desde` juntaba
todos los atacantes); y "sigue colgada" de una pieza defendida (1.Nb3 contra
la torre de d4 que retoma c5). Ahora `desde` lleva solo los que daban el
motivo (con "menor", los que valen menos) y que no llegan a la casilla nueva;
la amenazada que ya se ganaba lleva `defendida` y `aTiro` (la primera captura
de `cambioEn` con el turno dado vuelta), y la frase pasa a "…, que sigue a
tiro de tu peón de e3"; y la pieza va con su casilla, como en toda la tarjeta
("del alcance del alfil de b2", "del alfil de b7, que sigue colgado"). La
prevención es una prueba al azar en `npm test` (tres partidas al azar más las
cuatro posiciones del revisor, ~36 s): cada "del alcance de X", cada "colgado"
y cada "está sin defender" se miden aparte con chess.js. Sobre la v1.23.2
atrapa los tres. Lo que ya estaba —"Saca" a una casilla que el atacante sigue
mirando— quedó en Arreglos.

**v1.23.2, el contraataque en una frase** (Juan, 3-dic, sobre la captura de
17...Rb8: *"se podría combinar y armar una frase más natural"*). Si la pieza
que se va del peligro ataca a una de las que la amenazaban (`desde` en las
salvadas que se fueron), una frase: "Saca tu torre de a1 del alcance del
alfil y, de paso, lo ataca: está sin defender." (21.Rab1, armada 6). Y al
mirarlo salió lo que había abajo: **"Ataca" no se fijaba si esa pieza ya se
ganaba antes de la jugada** —el alfil de b7 ya lo comía el de c8—. Ahora cada
amenazada lleva `yaEstaba` (`cambioEn(fenAntes, sq).neto > 0`) y esas no
cuentan ni para "Ataca" ni para el ataque doble; en el contraataque se dice
"…, que sigue colgado en b7". Es la regla de las colgadas (lo que ya estaba no
lo causó esta jugada) aplicada a lo que se ataca. Con motor cambian 3 de 956:
la del contraataque, 8.Qxb8 ("sigue colgado en c8", con "La mejor era Qxc8")
y 23.Be4, que decía "Había Qxd5… En cambio, ataca la dama de d5" y ya no.
Sin motor, 111 tarjetas pierden un "Ataca" que ya estaba (evaluaciones falsas,
varias quedan vacías). Si el ataque doble ya incluye a la que amenazaba, se
queda el doble. Lo que sigue, juntar cualquier par de frases de la misma
pieza, quedó en Relleno ("Dos frases sobre la misma pieza, en una").

**v1.23.1, "sin reloj" lo dice el PGN** (Arreglos; revisor de ajedrez,
v1.11.1). Con `1. e4 {[%clk 0:03:00]} e5 {[%clk 0:03:00]}` los dos relojes
están intactos, todo da null ("no se midió", v1.11.1) y la partida se
decía "sin reloj" en el cuadrito Pensó, la planilla perdía sus columnas y
el Mes la contaba entre las que "no traen reloj". La suposición rota era
"trae reloj = se midió algún tiempo". Ahora `prepararPartida` devuelve
`reloj` (algún `%clk` y una cadencia que permita restarlo) y un solo
predicado, `tieneReloj(r)` (en `analisis-evaluacion.js`), lo leen la
tarjeta y la planilla (`hayReloj` de `revision.js`, también a medias) y
el Mes (`relojes`, en paralelo a `cadencias`, en `delMesBruto`,
`deTodoBruto` y `barrerCache`). Un objeto sin `reloj` cae a la cuenta
vieja. Probado en la app: la de una jugada por lado dice "sin medir"; sin
`%clk`, "sin reloj".

**v1.23, el motor de Posiciones no contesta al instante** (etapa 4,
primer ítem; Juan, 26-nov: *"jugaba rapidísimo, pensé que ya estaba
consultando una tabla"*). Tres cosas en `posicion.js`:
- **La espera**: `turnoDelMotor` sortea entre 500 y 1500 ms (`ESPERA_POS`)
  al tocarle, y si el motor contestó antes espera lo que falta; si pensó
  más, no suma nada. Mientras, la barra dice "Piensa el motor…" como
  siempre. Deshacer, Otra vez o cambiar de color en la espera tiran la
  respuesta igual que antes (`PENSANDO` y el FEN, mirados también después
  de esperar).
- **La pieza que se desliza** (`animarPos`): el tablero se dibuja ya con la
  posición nueva y la pieza del motor (y la torre, si enroca) va de su
  casilla vieja a la nueva con una animación CSS sobre el `<use>`, que en
  SVG pisa al atributo `transform` mientras dura, en unidades del dibujo.
  180 ms y la curva de entrada (§1.8, la duración media es "la pieza que se
  mueve"). Va encima de las otras piezas y debajo de la flecha, que se
  esconde mientras dura y aparece en seco cuando la pieza llega (revisor:
  entera desde el arranque la tapaba y ya decía adónde iba). En el arnés la
  espera es 0 (`window.__esperaPos`, que pone `abrirApp` de `tira.mjs`): una
  captura a mitad de "Piensa el motor…" no puede depender del sorteo. Si se toca
  algo antes de que termine, el tablero se redibuja y salta al final (§1.8);
  con `prefers-reduced-motion`, nada. La jugada de Juan no se anima: ya la
  hizo él con dos toques y aparece donde la puso, como en el resto de la app
  (*se acepta* hasta la animación general de "Que se sienta bien", que
  decide la de todas).
- **El sonido** (`sonarPos`; reemplazado en la v1.25 por grabaciones de verdad): un golpe de madera armado con ruido filtrado
  por WebAudio (sin archivos), un poco más grave si come; suena al apoyarse
  la del motor y enseguida la de Juan. Apagado de fábrica: una tercera fila
  en la hoja de Posiciones, "Sonido al mover: no | sí" (en la compu,
  pastillas, como las otras), guardada en `localStorage` (`sonidoPos`), y
  la hoja pasa a llamarse "Nivel, color y sonido". Al prenderlo suena una
  vez, que además es el toque que deja sonar al navegador.

**v1.22 [PC], la tanda de la Partida en la compu** (Juan, 3-dic: "hacé
la tanda de la partida en la compu"; siete ítems de Relleno, `HOJA-DE-RUTA.md`
"Tandas"). Medido a 1000×800, 1280×800, 1366×768, 1366×657 y 1920×1080:
- **La notebook (1366×657)**: la Partida pedía bajar 103. El ítem culpaba a
  la columna del tablero, pero lo de arriba ya entraba (terminaba en 653):
  lo único afuera era el renglón de la versión con los 60 de relleno de
  abajo del body, que son de la barra del celu. **La versión va al pie del
  riel** en toda pantalla con riel (`body:is(.conRiel, .conBarra) .pie`,
  fija, 80 de ancho, 16 del borde: el riel se muestra con las dos clases, y
  la regla del `--resIzq` de la Partida queda para cuando no hay riel), así
  que no cambia de lugar entre pantallas (era otro ítem: centrada en
  Posiciones, a la izquierda en Armar), y en la Partida y Armar el body
  pierde ese relleno. Con la evaluación horizontal (que en la compu no es
  la de fábrica) quedaban 2 px para bajar a 768: su fórmula de `--ladoTab`
  resta 76 y no 70. Medido: 0 px para bajar en los cinco tamaños (eran 92 a
  109). Primero se sacaron también los 10 de margen de abajo del tablero, y
  el revisor vio que eran los que dejaban el panel al ras de las casillas:
  volvieron. `mirar` dice ahora qué queda abajo (`abajo657`) y si el panel
  mide lo que las casillas (`alto`; ver `APRENDIZAJES.md`).
- **A 1920, el Resumen al lado de la planilla (provisoria; reemplazada en la v1.24 por las tres columnas).** El bloque centrado dejaba
  ~200 vacíos a cada lado y la planilla usaba 240 de los 480 del panel. Se
  dibujaron dos contra la de hoy: A, el panel toma el ancho y abajo de la
  jugada van la planilla (a su ancho) y el Resumen, sin pestañas; B, tres
  columnas con el Resumen a la izquierda del tablero, como lichess (en 300
  se partían "Imprecisión" y "Error grave", y quedaba lejos de la jugada).
  Quedó la A. `ubicarCurva` calcula lo que sobra al lado del grupo de
  siempre (tablero, hueco y panel) entre el riel y 24 al borde; con 300 o
  más pone `.resAlLado` y `--panelAncho` (el panel más lo que sobra, tope
  900), y el CSS saca el ancho de la fórmula de `--ladoTab` (manda el
  alto). Con la evaluación en barra vertical la columna del tablero suma la
  barra y su hueco, y la cuenta lo lee del DOM (`.revtab` menos el
  tablero): sin eso, en esa forma el grupo se pasaba 20 y quedaba a 4 del
  riel (lo atrapó `rielPartida` de `mirar`). La curva abajo no se combina
  con esto. A 1920×1080: el grupo va de
  104 a 1896, el panel mide 826, la planilla 256 sin reloj (368 con) y el
  Resumen el resto; el tablero sigue en 962. Debajo de ese ancho, todo
  igual que antes (1366: panel de 473 con pestañas). **El revisor no la
  aprobó como forma final** ("variantes: ninguna"): estira la tarjeta y las
  tres mejores a 826 y deja un hueco en L; queda en vivo porque es mejor
  que la de antes y no toca el celu, y vuelve a Relleno como "la nacida en
  la compu", con una C (la planilla a todo el alto pegada al tablero y una
  columna de análisis de ~430 al lado).
- **El Resumen en columnas fijas**: rótulo de 132 y 96 por jugador como
  mínimo, lo que sobra al final (como la planilla, §1.12); un nombre largo
  hace crecer su columna hasta la mitad de lo que queda y recién ahí corta
  con "…" (`.nom`, entero en el globito). Al 34 % por jugador los números
  quedaban en los bordes. A 1366×768 la tabla ya entraba entera (desde la
  v1.8, el ítem venía de antes); a 657 la sigue diciendo el fundido. La
  medida "resumen en la pestaña" de `mirar` pide ahora la tabla al ras a la
  izquierda y sin pasarse a la derecha (antes, al ras de los dos lados).
- **La barra y la curva en el tenue**: el blanco de la evaluación pasa de
  `#d9d5cc` a `--tenue` en `#zonaRevision` desde 1000 (`DISENO.md` §1.1).
  Cuatro dibujadas: hoy (8,2:1 contra las negras), `#bdb9b0` (6,1), el
  tenue (4,7) y `#8f8c86` (3,6, se embarraba). El celu queda como estaba.
- **La jugada elegida de la planilla, una marca**: sin la caja de la
  categoría, con el subrayado del acento (lo elegido en toda la app) y el
  renglón tenue (`DISENO.md` §1.6). Y el mouse, que subrayaba al 45 %,
  pasa a encender el texto (`--texto`): si no, eran dos subrayados en el
  mismo renglón (revisor). En la tira no cambia nada.
- **Probar una de las tres mejores ya no corre la lista**: `#prueba`
  medía 102 contra 89 de `#veredicto` y los datos sumaban 8 de margen
  fuera de la pieza (21). En la compu `#pExp` reserva un renglón menos y
  `#pSub` va sin su margen: la variante mide 81 y la lista queda en el
  mismo píxel (medido a 1366 y 1920). Con una explicación de dos renglones
  crecía 19 y volvía al probar la siguiente (revisor): mientras dure la
  variante, `#prueba` guarda el alto más grande que tuvo (`minHeight`, en
  `pintarRevision`) y lo suelta al salir. Medido encadenando las tres en
  las jugadas 6, 12, 20 y 29 a 1366: al entrar baja 0 o 19 (según la
  explicación), después no vuelve; solo crece otra vez si una posterior
  pide un renglón más (1 de 4: 249 → 267 en la tercera de la 29). El aspecto de la variante sigue esperando a Juan.
- Las dos ideas de Juan del panel ("El tiempo por jugada como gráfico" y
  el reloj chico al lado de las comidas) siguen en Relleno: "no para ahora".

**v1.21, la tanda de la tarjeta** (Juan, 2-dic: "hacé la tanda de la
tarjeta"; primera de las "Tandas" de `HOJA-DE-RUTA.md`, en una sesión de
día). Primero la prevención pendiente de `APRENDIZAJES.md` ("`frases` avisa
cuando la tarjeta se contradice", la pasada con motor de §2, que el 29-nov
hizo a mano el revisor), y con ella medido antes y después en 953 tarjetas.
Lo que cambió, por familia:
- **La categoría** (`derivarFilas`, `esGenial`): Genial por cruce solo
  hacia una banda mejor (había Geniales que "pasan de ganando a parejo"; la
  15.Bb5 de la variante de `mirar` era una). "Era la única" se mide en
  probabilidad de ganar (`UNICA_PCT`, los mismos 150 cp pasados a puntos
  desde la pareja, 13,5): mate contra +7 ya no lo es (H3); de 38 Geniales
  quedan 20. `esRecaptura` también retomando el mismo valor en otra casilla,
  solo piezas (22.Nxa5 Bxd3, cambio de damas); `cambioParejo` calla "El
  rival erró y lo cobraste" ahí. `comioIgual`: comer algo que vale lo mismo
  o más que lo que ganaba neto la captura del motor no es dejarla pasar (ni
  "Había", ni Omisión); en la tabla del Mes va en una fila propia, "Tomé otra
  de igual o más valor" (lo eligió el revisor de UX: "mejor" ya es la del motor), entre "La tomé con otra pieza" y "Tomé otra", y viaja en
  la fila flaca.
- **El orden en las malas** (`partesDeLaExplicacion`): en Error, Grave y
  Omisión, lo que se pierde, lo que había, el error del rival dejado pasar,
  el rumbo y la mejor van antes que cualquier logro de la jugada (4...Rah6
  ya nombra Qxc7; la frase de elogio en una mala bajó de 14 a 4 en las 953,
  y las que quedan van segundas con "En cambio"). "En cambio," solo delante
  de un logro. El rumbo no contradice a la categoría (buenas, solo la
  subida; malas, solo la bajada), y la mejor del motor y la Excelente no
  llevan mecanismo (14.Nxh7 decía "queda comible" dos veces). Si la mejor del
  rival es un jaque que no come, se nombra lo más valioso de `siguen` y
  `nuevas` (40...Bxf3 Qf5+: la torre de e7).
- **Frases**: "ganaba la calidad"; "se llevaba el peón de b7, a punto de
  coronar"; "El rival tiene X." se calla si es su única legal; "Ataca el
  caballo de f6, que está sin defender." (pieza sin defensa que no puede
  comerse a la atacante, aunque valga igual); si lo atacado está atrapado,
  "Atrapa" en el lugar del ataque; "Destapa tu dama…" también con el motivo
  "menor" (Bxa7); "Toma la columna" no con la pieza que ya estaba en ella
  (29 de 84 → 0); "se planta" no en las columnas a y h.
- **Clavadas**: contra el rey, la que se puede comer a la que clava se dice
  con su matiz, "…, pero se puede comer a la que clava" (Juan, 17-nov);
  vale lo que gana —la clavada menos la que clava si está defendida— para el
  orden (Bb5 contra el caballo defendido va después de "Defiende tu peón");
  la de un peón, solo si el peón tenía una pieza para comer.
- **Lo que no**: "La clavada vieja que la jugada cobra" (Bxf6+) pide ver dos
  jugadas y la fila trae solo la primera de la línea del motor: queda en
  Relleno con la regla propuesta. "La jerga en las frases" se decide
  con el revisor de ajedrez (hoja de ruta). "Tu X queda comible tras comer lo mismo o más" ya no
  salía (0 en 953): lo resolvió la v1.2.3.
- **Lo que corrigió el revisor de ajedrez** sobre lo de arriba, ya
  aplicado: (1) "que está sin defender" no se dice de una pieza que el
  rival come o cambia sin perder (el atacante que vale igual o menos);
  (2) sacarle el mecanismo a la mejor del motor apagaba también "queda
  comible": ahora se guarda (`mecanismoVisto`) y la pieza que la mejor del
  rival come —sin defensa, o con algo que vale igual o menos— sigue contando
  como colgada (`laComen`, 8.Qxf6 y d4/Bxd4), y las clavadas que la jugada
  cobra se filtran por la pieza que clava; (3) el matiz de la clavada es
  "…, pero puede comerse a la que clava", y si la que clava está sin
  defender la clavada no se dice; (4) `comioIgual` compara **neto contra
  neto** (lo que comió menos lo que el rival recupera en esa casilla, contra
  lo que ganaba la del motor): Bxd5 gratis con Rxd4 también gratis es comer
  igual, Bxd5 exd5 no. **Con eso 21...Bxe2 Qxe2 vuelve a ser un cambio y
  no comer igual** (si la del motor gana algo, vuelve "Había…"); (5) el
  saldo nombra las dos piezas siempre que el cambio es justo eso ("ganaba
  la calidad", "ganaba la dama por una torre"), no solo en el caso que lo
  destapó; y la llegada "lo cobraba" solo cuando la mejor come algo.
- **Tres reglas más en `contradicciones`** (la prevención del revisor,
  contra la causa y no contra el caso): un logro de la pieza que la mejor
  del rival se come sin perder; una mala con el rumbo para arriba; y un
  cambio que se podía nombrar dicho en peones. Más los casos de la hoja
  (17, con los dos Bxd5 y 8.Qxf6), con su assert en `npm test`.
`frases` sin motor: 505 de 6.190 cambian (casi todas la columna, el peón
clavado y el ataque a lo que está sin defender); con motor, 163 de 956 y 0
contradicciones. La tarjeta más larga sigue en 116 caracteres.

**v1.20, [PC] hover y foco en todo lo que se clickea** (último ítem de la
etapa "La compu, hecha para la compu"; `DISENO.md` §1.10 dejaba los estados
"para cuando se aplique"). Primero se midió y después se arregló: no es forma
nueva sino aplicar un estado, así que no hubo variantes.
- **La regla**, escrita en `DISENO.md` §1.10 "Estados": todo relleno se
  mezcla con el color de su texto al pasar el mouse (8 %, el acento 12 %),
  lo que no tiene relleno gana un fondo un paso más claro, los enlaces se
  subrayan, las filas se iluminan enteras, **lo elegido no cambia** (tocarlo
  no hace nada) y todo lo enfocable lleva el contorno de §1.7. Sin
  transición, como el resto de la app.
- **La medida**, `sinEstados` en `pruebas/tira.mjs`: en la pantalla a la
  vista, todo lo clickeable que está arriba de todo (botones, campos,
  `[role=button]`, lo que tiene `cursor: pointer`) se pasa con el mouse y se
  enfoca como con Tab, y su estilo, el de sus hijos y sus `::before`/`::after`
  se compara con el de reposo. `mirar` la corre a 1366 en cada pantalla de
  monitor, cada pestaña y con Ajustes y Nueva partida abiertos (~120
  clickeables, ~25 s), con OJO por lo que no responde al mouse, no marca el
  foco o no se alcanza con el teclado. Guarda y repone la lista del anillo
  con mouse de `abrirApp`, que si no se llenaba con sus propios focos.
- **Lo que encontró**, de 115: el principal (`#armJugar`; `#analizarMes` y
  `#posOtraVez` igual, sin estar a la vista en el recorrido), las doce piezas
  y la goma de la paleta, el cuadrito de la mejor en la cabecera de la compu
  (su hover era aclarar el borde, y ahí no tiene borde), "cambiar", el mes
  como título del inicio (select sin borde), "Cómo se leen estos números" y
  lo que señala la frase, que además no se alcanzaba con Tab. La causa de casi
  todos: **una regla con `#id` que pone el fondo le gana a
  `button:not(:disabled):hover`** (especificidad), así que el hover genérico
  no llegaba. Por eso **el principal pasó a ser una clase**, `.btnPrincipal`
  (no `.principal`: esa ya era de los tres bloques de la Partida, y el primer
  intento les puso fondo verde; lo agarró la comparación byte a byte), con su
  hover propio; los demás llevan el suyo con la especificidad del lugar.
- **Lo que señala la frase** (`.senala`, `pintarExplicacion` en
  `src/motor.js`): `role=button`, `tabindex=0` y `aria-pressed`, Enter o
  Espacio lo prenden, y como repintar rehace la frase, el foco vuelve a la
  misma marca. Al pasar el mouse la raya de puntos se vuelve llena.
- **Primera vuelta del revisor, corregido**: el foco de §1.7 no llegaba a lo
  que no es control nativo (salía el anillo fino del navegador en lo que
  señala la frase, las tres mejores, el cuadrito y los `summary` del Mes): la
  regla del contorno suma `summary`, `[role=button]` y `[tabindex]`.
  "Ocultar" prendido no respondía al mouse (su fondo con id): el 8 % sobre su
  relleno. **Las tres mejores**: la fila entera es el botón (`role`,
  `tabindex` y el clic pasan de la jugada a la `.alt`, que es lo que promete
  su hover), Enter y Espacio la prueban, y `pintarAlternativas` devuelve el
  foco a la misma fila al repintar (la lista se rehace sola cuando llega el
  análisis). La tuerca abierta (Partida e inicio) lleva el fondo del hover,
  como los botones de Posiciones. Y la medida: `sinEstados` exige el
  contorno de §1.7 (`focoAjeno`), mide los botones con su menú abierto (foco
  y teclado; el hover no, abiertos ya lo llevan) y corre en cada prendido;
  `window.__aRgb` en `abrirApp` lee `color(srgb …)` para todas las medidas
  de contraste (el hover de la paleta había dejado el de Armar en 1); y
  `mirar` dice al final los OJO nuevos desde la corrida anterior
  (`capturas/ojos-<partida>.txt`).
- **Lo que se acepta sin Tab propio**: las jugadas de la planilla (la
  planilla es enfocable y se recorre con ↑ ↓), las opciones de Ajustes (← →,
  el tabindex itinerante de `pastillasDe`) y la curva, que declara
  `data-teclado="← →"`: tocarla es ir a una jugada, que las flechas ya hacen.
- **Seis reglas `:hover` vivían fuera de `@media (hover: hover)`** (el riel,
  el "‹", "o pegar un PGN", las filas de Nueva partida, las pastillas de
  Ajustes y de Armar): en una pantalla táctil, o una tablet de más de 1000,
  quedaban pegadas. La prueba "las reglas de hover no existen para el dedo" miraba
  solo el primer bloque; ahora recorre todo el CSS con la pila de llaves y
  exige un @media de `hover: hover` o `pointer: fine` arriba de cada una.
Las capturas del celu, iguales al byte salvo la versión y el ruido conocido
(`encadenadas`, `mes-varias`) y **`revision-inicio`, que se suma a ese
ruido**: el suavizado de las flechas ‹ › de la tira tiene dos dibujos
posibles. Salió distinta en las dos corridas de la v1.20 y se probó que no es
el cambio: el código de la v1.19, corrido en un `mirar` cortado después de
esa foto, da la misma imagen que la v1.20, byte a byte.
El anillo de foco con mouse en `#btnPosNueva` y `#cerrarNueva` ya estaba en
la v1.19 (corrida aparte): es el ítem de Relleno "El anillo de foco después
de un Esc", no de esta versión.

**v1.19, [PC] Posiciones y Armar, de escritorio** (Juan, 27-nov: *"se
sigue sintiendo como una adaptación del celu… principalmente por los
botones"*; ítem de la etapa "La compu, hecha para la compu"). El revisor de
UX eligió la **A** entre tres, dibujadas sobre la app con 11 jugadas (B:
nivel y color siempre a la vista y "Nueva partida" con tres enlaces, se
descartó por sobrecargada y porque le comía lugar a la planilla; C: filas de
jugadores en el panel y los controles en una barra bajo el tablero, porque
achicaba el tablero de 704 a 660 y decía el nivel cuatro veces). Desde 1000:
- **El costado es una tarjeta de la altura de las casillas** (arriba al ras
  de a8, abajo al ras de h1), dibujada por el `::before` de la grilla de
  `#zonaPosicion` (y de `#zonaArmar`) sin envase nuevo, así el celu no
  cambia. La grilla mide lo que el tablero (`height: var(--ladoTab)`), y la
  planilla toma el `1fr` con `contain: size` (si no, su contenido estiraba
  la fila). `mirar` mide la tarjeta entera al ras (antes medía el botón y la
  paleta).
- **Cabecera**: el título, cómo va (`#posEstadoCompu`: solo el turno o
  "Terminó"; el nivel lo dice el botón) y dos botones de 32 con texto,
  "Nueva partida" y "Nivel 4 · blancas" (`#posNivelTxt`, `.txtCompu`, que
  en el celu está escondido). Partir `#posEstado` en dos spans movía un
  subpíxel en la captura del celu: por eso es un renglón aparte.
- **La tira es una planilla** de tres columnas (número, blancas, negras),
  con la última marcada con el acento al 14 % y la lista bajada hasta ella;
  arrancando con negras, `jugadasPos` pone una celda vacía (`.vacio`,
  escondida en el celu). No se toca, así que no lleva hover.
- **El final** va adentro del panel, arriba del pie; **Deshacer y Analizar**,
  al pie, de 36.
- **Los menús**, colgados del botón y del ancho de la tarjeta, sin velo, sin
  tirador, sin "Listo" y sin título (el botón del que cuelgan ya lo es):
  Nueva partida son filas de 32 con hover, en el orden del celu (el revisor
  pedía Otra vez, Desde la inicial, Armar en los dos; con `order` el Tab
  iba en otro orden que el que se ve, y cambiar el HTML movía el celu, que
  en este ítem no se toca: queda para cuando se toque el celu); los dos
  botones quedan por encima del fondo que cierra (`z-index`), así tocar el
  mismo cierra y tocar el otro cambia de menú (`alternarHojaPos`), y el
  abierto lleva el fondo del hover. Nivel y color, pastillas
  (`pastillasDe`, la de Ajustes generalizada; `data-corto` en la opción
  para "1" y "8"). Abierto con el mouse, el foco va al menú sin anillo; con
  teclado, a la pastilla marcada o a la primera fila.
- **Armar con el tablero de Posiciones**: el mismo lado y el mismo lugar (a
  1366: x 187, y 8, lado 704 en las dos; antes Armar iba en 179, 56, 640),
  con lo que se deja de aceptar el salto de la v1.4. El camino va adentro
  del panel (sin el margen del "‹" escondido), la paleta a 6 por fila de 44,
  la goma con su texto ("Borrar"), "Mueven" con las mismas pastillas que
  "Jugás con" (la misma elección, la misma forma; en el celu sigue el
  segmentado) y Vaciar · Inicial · Jugar al pie. El
  hueco entre "Mueven" y el pie **se acepta** como cuerpo del panel: el
  revisor no quiere rellenarlo con algo que nadie pidió.
Medido en 1000×800, 1366×768, 1366×650 y 1920×1080, con la planilla vacía,
con 11 y 25 jugadas, arrancando con negras, con los dos menús y con el
final: nada fuera de la ventana y la última jugada siempre a la vista. Las
capturas del celu, iguales al byte salvo la versión.

**v1.18, el análisis en la nube** (Juan, 1-dic: "¿no se puede hacer que se
mida en un server rápido?"; eligió gratis, con el usuario como secreto y el
archivo cifrado). **GitHub Actions** (gratis porque el repo es público)
corre `.github/workflows/nube.yml` cada hora y a mano ("Run workflow", con
meses opcionales): `nube/analizar.mjs` baja las partidas del mes en curso y
el anterior de chess.com, analiza cada posición con **el mismo
`stockfish-18-lite-single.wasm` de la app, corriendo en Node** (copiado como
`.cjs` a una carpeta temporal, porque el repo es módulo ES) y con la misma
conversación que `Motor` (memoria limpia, MultiPV 2, Hash 16, profundidad
16, la lectura de las líneas copiada de `Motor.analizar`), y arma las mismas
entradas que `cache.guardar` (clave `id|d16|limpio|sf18lite`). Una posición
repetida entre partidas se analiza una sola vez (con memoria limpia da lo
mismo). **Las cifras son idénticas a las de la app**: `nube/comparar.mjs`
analiza el mes de mentira de 10 partidas que se midió en el Chrome de Juan
y da la misma huella, `b797321977715641` (244 posiciones, 74 distintas, 5 s
con 12 núcleos). El resultado va **cifrado** (AES-GCM, clave PBKDF2 de una
frase de Juan; el nombre del archivo también sale de la frase, así que no
dice de quién es) a la rama **`datos`**, que se reescribe entera en cada
corrida: no junta historia ni toca `main`, así que no despliega. Lo que no
cambió no se vuelve a publicar, y lo ya analizado no se repite (lee el
archivo anterior). Los secretos `CHESS_USUARIO` y `FRASE_NUBE` los carga
Juan en el repo; sin ellos el workflow termina bien, sin mails de falla, y
nada de lo que imprime dice el usuario ni las partidas (los registros de
Actions son públicos). Descifrar, la clave y el nombre viven en el bloque
puro, así que la app y el script usan el mismo código; cifrar está solo en
el script (la app nunca cifra) y una prueba de unidad cifra con uno y
descifra con el otro. **La app** (`traerDeLaNube`): con la frase cargada (por
ahora en la fila del modo dev, "Frase de la nube" y "Traer de la nube"; queda
en el aparato), baja el archivo de `raw.githubusercontent.com` al abrirse y
al volver a ella (a lo sumo cada 10 minutos), lo descifra y guarda con
`cache.poner` lo que no tenía; si no está analizando, vuelve a mirar el mes a
la vista (`marcarAnalizadas`). Si el Mes está corriendo, cada partida mira la
caché antes de analizarse, así que lo bajado igual se usa. Con otra frase
dice "La frase no coincide con la del repo"; sin archivo, "todavía no hay
nada analizado". Probado en el Chrome de la compu: con un archivo de tres
partidas, la frase mala avisa, la buena las carga con su precisión, el botón
del Mes desaparece y abrir una sale de la caché sin motor; y sin la rama,
el pedido real a GitHub contesta 404 sin errores. `mono -- --n 2` limpio.
**Falta**: que Juan cargue los secretos y la primera corrida de verdad (ahí
se ve si chess.com contesta desde las máquinas de GitHub y cuánto tarda un
mes entero con sus 4 núcleos). **Medido el 8-dic**, con los secretos todavía
sin cargar: el cron `23 * * * *` corrió una o dos veces por día, no cada hora
(GitHub demora y suelta los `schedule`; uno más seguido no lo arregla), así
que la nube es para el Mes y no para la partida recién terminada
(`HOJA-DE-RUTA.md`, "El análisis después de jugar"). Cada corrida tarda 36 s
en el checkout de `datos` porque la rama no existe y reintenta; se va solo
con la primera publicación. Una partida de 82 posiciones con el wasm en Node
en la compu de Juan: 39,9 s con un motor y 11,6 s con cuatro.
`raw.githubusercontent.com` contesta con `max-age=300`.

**v1.17.2, en el celu se quedan 4 motores** (medido por Juan el 1-dic en
su celu, 8 núcleos, con "Cuántos motores rinden" sobre una partida suya de
49 posiciones a profundidad 16). 1 motor 63,4 s, 2 32,7, 3 26,6, 4 22,0, 6
22,4 y 8 22,1; la sugerida repetida al final, 24,6 (el celu se calentó un
12% en los cinco minutos, así que 6 y 8, que corrieron después, están algo
castigados, pero no lo suficiente para ganarle a 4). Pasados 4 motores cada
posición tarda más (mediana 1,6 s con 4, 2,6 con 6 y 3,2 con 8): los núcleos
rápidos ya están ocupados y los que quedan son lentos. Así que el techo de 4
del celu se queda, ahora medido, y solo cambia el comentario de
`src/inicio.js`. De paso: una posición en el celu tarda unas tres veces lo
que en la compu (mediana 1,25 s con un motor, contra 0,44), y el motor
arranca en 1,9 s la primera vez y en 0,7 con el archivo ya bajado.

**v1.17.1, hasta 8 motores en la compu** (Juan, 1-dic: "¿podemos
probar esto?", sobre afinar cuántos motores usa cada aparato). El barrido del
modo dev ("Barrer motores y memoria", que probaba Hash 1 y 16 con 2, 4, 6 y
8) pasó a contestar esa pregunta: **"Cuántos motores rinden"**
(`barridoDeMotores`, `mes.js`) corre la partida elegida con 1, 2, 3, 4, 6 y
8 motores, hasta los núcleos que dice el navegador, con Hash 16, y empieza y
termina con la sugerida para ver si el aparato se calentó en el medio. El
banco ahora cronometra con los motores ya prendidos (desde la v1.14 se
prenden al abrir la app). **Medido en el Chrome de la compu de Juan** (10
núcleos, `partida-reloj`, profundidad 16): 1 motor 15,2 s, 2 10,2, 3 7,1, 4
5,9 (y 5,9 al repetir), 6 4,3 y 8 3,7, con precisión, mediana y veredictos
idénticos en las siete filas. La sugerida tenía techo 4 en todos lados ("el
techo real es la memoria del teléfono"); **en la compu ahora es hasta 8**,
dejando dos núcleos libres y sin bajar nunca de la de antes (con 10
núcleos, 8). En el mes de prueba de 10 partidas: 20,6 s con 4 y 13,2 s con 8
(−36%), con **la misma huella** de todas las evaluaciones. **En el celu
sigue el techo de 4** hasta medirlo ahí con el mismo botón (`?dev=1`): sus
núcleos son de dos o tres velocidades y no se puede suponer.

**v1.17, la partida se ve mientras se analiza** ("Velocidad del
análisis", cuarto ítem; a Juan le copa). Antes, al tocar una partida sin
analizar, la Partida era la cabecera sola ("Analizando N de M") hasta que
estaban todas las posiciones. Ahora, apenas se sabe que no sale de la
caché, aparece entera: el tablero en la posición inicial y todas las
jugadas en la tira y en la planilla, las que faltan **en gris, sin símbolo y
sin poder tocarlas** (`.jg.pend`). Sin el "…" de la variante: al lado del
número se leía como notación ("5. … d4" parece de negras). Cada jugada se
prende cuando tiene sus dos evaluaciones, la de antes y la de después. Se
navega, la tarjeta y los cuadritos son los de siempre, y la curva ocupa lo
analizado y crece hacia la derecha (estirada a todo el ancho, cada jugada
nueva la achicaría entera). **Lo que necesita la partida entera no está
hasta el final**: ni el resumen (precisión, medianas, recuentos; en la compu
la pestaña Resumen queda apagada, con la regla que ya había para
"analizando") ni el cierre de la tira ("1-0 · abandono · 18 jugadas"); el
"sin reloj" se pregunta a los tiempos del PGN, que están desde el
principio (`hayReloj`). Al terminar se queda la jugada que mirabas y el
giro que elegiste; si se para o falla, vuelve la `R` de antes y el inicio,
como hasta la v1.16.1. Y como `abrirPartida` ya mandaba a la Partida si la
fila tocada es la abierta, volver al inicio a mitad y tocarla de nuevo
lleva a la partida a medias, en vez de "Esperá que termine esta".
**Cómo**: `evaluarPosiciones` avisa cada posición (`alEvaluar`);
`analizarPartida`, con `alParcial` y solo en la rama de siempre (el barrido
y el híbrido cambian las filas después de la primera pasada), arma de a
tramos las filas que se completaron con `derivarTramo` (`derivarFilas`
sobre el tramo, con la jugada anterior como `previa` para la recaptura) y
avisa; `analizarElegida` pinta esa `R` a medias (`R.parcial`, `R.total`) a
lo sumo cada 400 ms (`pintarParcial`, que deja la tira y la planilla donde
estaban). Lo que se guarda y se devuelve sigue saliendo de `derivarFilas`
de una vez. **Ninguna cifra cambia**: una prueba de unidad arma las cinco
partidas de prueba de a tramos de todo largo, en los dos modos, y las
compara con `derivarFilas` entera (sacándole la `previa`, falla); y en el
Chrome de la compu de Juan, con Stockfish de verdad, la partida de prueba
dio la misma huella SHA-256 de lo guardado y las mismas precisiones (70,0 y
75,8) que con la v1.16.1, en el mismo tiempo (5,81 y 5,83 s). **Lo que
cambia es cuándo se ve**: el tablero a los 0,3 s y la primera jugada a los
0,7 s, contra los 5,8 s enteros de antes. Probado también ahí: pasar cinco
jugadas a mitad y quedar en "3. Bc4" al terminar, Parar a mitad (vuelve al
inicio) y retomar (16 de 37 posiciones ya estaban). `mono -- --n 6` limpio, `frases` sin ninguna frase distinta (ya con `partida-negras`),
y las capturas del celu de la Partida terminada, iguales al byte (cambiaron
solo las diez que muestran la versión). **Los revisores, antes del push**:
el de ajedrez comparó a mano cada tarjeta a medias con la final (cero
diferencias en las filas) y encontró tres cosas de la pantalla, arregladas:
las marcas de la curva se ubicaban contra la caja entera y no contra el
dibujo angostado (ahora su `left` se multiplica por lo analizado), la
inicial decía "Juegan las blancas" en una partida que arranca con negras
mientras no había filas (`filaDeArranque`, sin filas, saca el turno del
FEN) y las pendientes de la planilla decían "·" en el tiempo, que ya está
en el PGN (`pendientes()` lleva `seg`). El de UX: las pendientes se veían
más claras que las jugadas del rival ya analizadas (a .55), así que lo que
terminaba se apagaba; van a `opacity: .4`, la de un deshabilitado (§1.7),
y su número también (si no, "9." quedaba más claro que la jugada). Y
la pestaña Resumen se elegía con el teclado: ahora es `disabled` a medias
(`.pestanas > button:disabled`, .4) y vuelve a Jugadas. Decidió que la curva
con la caja vacía a la derecha y la pestaña apagada (en vez de escondida)
están bien. La prevención es `amedias.mjs` (§2, "La partida a medias") y
`APRENDIZAJES.md`. Dos cosas leves a Arreglos: "Analizando N de M" cuenta
posiciones y no jugadas, y un posible fantasma de "Tres mejores" durante el
análisis, sin verificar.

**v1.16.1 [PC], la tabla con tarjeta y "Tu color"** (hecha como v1.15.1 y
juntada con la v1.16, que llegó en el medio) (Juan, 1-dic, sobre
la v1.15, de día). Con las mismas 32 partidas lado a lado se vio que la
final dejaba ~580 px vacíos a la derecha a 1366 (la apertura, última y
elástica, tiene nombres cortos en castellano), que el punto del color del
rival se leía como suyo y que sin tarjeta no le copaba (DISENO §2, No le
copa). Ahora: la tabla vuelve a su tarjeta (`.lista`, con `overflow:
hidden` para el redondeado); las columnas se reparten en todo el ancho con
`fr`, en el orden de la A: Rival (con su elo) · Tu color · Resultado ·
Precisión · Apertura · Cadencia · Fecha (a la derecha); el punto es el
color con que jugaste ("jugaste con blancas"), en su columna con
encabezado. El orden lo pone `order` en CSS y el HTML de la fila sigue
igual, para que el celu no cambie (igual al byte salvo la versión). El Mes,
lo mismo con Rival · Tu color · Resultado · Precisión · Fecha. Revisor: aprobado; la Apertura
lleva 24 de relleno a la izquierda para que la cifra de Precisión no se
lea pegada a ella. **Se acepta** que en el Mes la tarjeta meta el texto
16 px respecto de sus vecinas: la lista ya iba en tarjeta antes de la v1.15.

**v1.16, el Mes no frena entre partida y partida** ("Velocidad del
análisis", tercer ítem). Antes `correrMes` analizaba de a una partida y cada
una terminaba con su posición más lenta, con los otros motores parados.
Ahora los motores van a un **turnero** (`turnero`, en el bloque de
análisis): `repartir` con `opc.turnero` pide un motor por posición y lo
devuelve al terminar, y cuando la última posición de la partida ya salió
avisa con `opc.alAgotar`. Ahí `correrMes` arranca la siguiente (`lanzar`,
`proxima`), que usa los motores que se van soltando. Como mucho van dos a la
vez. Se guardan, pintan, cuentan y anotan en orden, igual que antes:
"Analizando 3 de 20" es la más vieja sin terminar, y la barra solo avanza
(`avanzar`), porque la siguiente avisa su progreso mientras la anterior
termina. La promesa de cada partida nunca rechaza: una adelantada que corta
Parar no tiene a nadie esperándola. **Solo con memoria limpia, sin barrido
ni bloques y con MultiPV fijo**: con memoria limpia cada posición da lo
mismo en cualquier motor y en cualquier orden (§4.1); con barrido o
híbrido, dos partidas en fases distintas se pisarían el MultiPV del motor,
así que esas configuraciones de banco siguen de a una. **Medido en el Chrome
de la compu de Juan**: un mes de mentira de 10 partidas (las cinco de
prueba, dos veces), sin caché, 4 motores: 34,2 y 34,1 s con la v1.15, 20,7 y
22,0 s con la v1.16 (−37%), con **la huella de todas las evaluaciones y
revisiones idéntica** (SHA-256 de las entradas de la caché ordenadas). Las
de prueba son cortas (8 a 115 posiciones), donde la cola de cada partida
pesa más: en un mes de verdad la ganancia será menor; la hoja de ruta
calculaba de 5 a 15%. Una prueba de unidad arma dos tandas con un turnero de
dos obreros y mira que la segunda arranque al agotarse la primera, avance
mientras la lenta sigue y nunca use más obreros que los del turnero (para
verla, `extraer.mjs` ahora toma también las `async function` del bloque).
`mono -- --n 9` limpio, y sus meses de 5 y 12 partidas sí corren dos a la
vez. **Lo que el mono no ve**: una versión rota sin la guarda `vivo` (el
progreso de la adelantada después de Parar) pasó 8 recorridos, y tampoco
falló en Chrome con el motor de verdad parando en cuatro momentos: los
motores que suelta la partida cortada pasan a la adelantada, que choca con
`CANCELAR` y se calla sola. La guarda queda para el caso raro en que la
adelantada ya tiene todos los motores en la mano.

**v1.15 [PC], el inicio como tabla** (etapa "La compu, hecha para la
compu"). Tres variantes dibujadas a 1000, 1280, 1366 y 1920 con 32
partidas inventadas: A, franja arriba y tabla a todo el ancho; B, la
columna del mes y la tabla al lado; C, el mes con flechas y la tabla
partida por día. El revisor eligió la A con ajustes (B dejaba ~480 vacíos
bajo Estadísticas; C duplicaba el largo con un renglón por día, pero su mes
con flechas pasó a la A). Lo que quedó, solo desde 1000 y solo después de
buscar (`body:not(.enVista)…:has(#zonaMeses:not(.oculto))`; la pantalla de
entrada sigue con sus dos columnas): (1) una franja de un renglón:
"‹ Octubre 2026 ›" (el select sin borde, como título, que abre la lista
nativa colgada de él; `#mesAnt`/`#mesSig`, `pasarMes`, `pintarPasoMes`,
apagados en las puntas y mientras se analiza, igual que `#meses`) con el
recuento debajo, y a la derecha Analizar (36) y Estadísticas como botón
de un renglón ("Estadísticas · 5 partidas analizadas ›"); (2) la tabla sin
tarjeta, con rayas, encabezado chico y tenue, filas de 40, la fila entera
iluminada y la marca de la última vista: un punto con el color del rival
(título "jugó con blancas"), rival y elo, Resultado, Precisión (a la
derecha; "sin analizar" se lee "—" con su título), Fecha, Cadencia y
Apertura, que es la última y se lleva lo que sobra. Sin tope hasta 1800.
Grilla con `subgrid`: cada fila usa las columnas de la lista, y el rival
mide `fit-content(16em)`. (3) La apertura sale del libro recorriendo las
jugadas (`buscarAperturas`, de a una partida por vuelta y solo en la compu;
`APERT` en `motor.js`), también para las sin analizar; la cadencia, del
`time_control` o del PGN. (4) ↑ ↓ recorren las filas con el foco en una y
← → pasan de mes en el inicio (en el título de las flechas). (5) "Partida
por partida" del Mes es la misma tabla con cuatro columnas (Rival,
Resultado, Precisión, Fecha) y el encabezado de sus vecinas. **En el celu
nada cambia**: lo nuevo de la fila (`.lado`, `.elo`, `.cad`, `.ap`, el
encabezado `.cabTabla`, las flechas) va escondido, y el número de la tabla
sale de `data-n` con `::after` porque partir "prec. 85" en dos piezas le
corría el interletrado un píxel (lo vio la comparación byte a byte). **Se
acepta** que el inicio de la compu ya no comparta el esqueleto del Mes
(v0.145: la lista del inicio y "Partida por partida" en la misma columna):
la franja es lo que pide el ítem. Capturas que cambian solas entre dos
corridas de la misma versión (medido el 1-dic): `mes-varias`,
`encadenadas` y `ancho-1366-ajustes`; en la comparación byte a byte se
descartan mirando que también difieran entre dos corridas de la base. En la segunda vuelta el revisor aprobó con dos
correcciones: Analizar contra el borde derecho de su celda (`justify-self:
end`; la celda mide los 260 de la barra) y el encabezado en 32, no en 40.

**v1.14.1, el mono sin ruido, y cambiar de mes ya no rompe el Mes**
(antes del tercer ítem de "Velocidad del análisis", para poder confiar en el
mono). Dos arreglos y una mejora del mono. (1) `mostrarError`
(`src/registro.js`) no anota nada desde `pagehide` (y vuelve con
`pageshow`): al recargar, los pedidos en vuelo rechazan con "Failed to
fetch" y quedaban como errores en el cartel y en el registro guardado. Era
el ruido del mono en la compu de Juan, uno de cada tres recorridos; en 9
recorridos después, ninguno. (2) `ocupado` apaga también `#meses`, el
selector de la entrada: la v0.177.1 apagó los meses del de las
estadísticas y no este, que es el mismo estado. Con el Mes corriendo,
volver al inicio y cambiar de mes pasaba por `cargarMes`, que deja `MES` en
null, y el Mes se rompía ("No se pudo: Cannot read properties of null").
Lo encontró el mono en la primera tanda sin ruido (semilla 434500). (3) La
regla "cartel de error falso" dice qué línea `ERR` del registro lo prendió
cuando el cartel está vacío. Por qué se escapó, en `APRENDIZAJES.md`.

**v1.14, los motores se prenden al abrir la app** ("Velocidad del
análisis", segundo ítem). Antes `pool.asegurar` creaba los Workers con el
primer análisis y cada uno cargaba el WASM de 7 MB en ese momento. Medido
antes de hacerlo, en los registros del celu de Juan del 20-nov al 1-dic:
"motor N arrancó en" da de 0,4 a 2,9 s, casi siempre ~2; no eran décimas,
así que valía. `prenderMotores` (`src/motor.js`) los arranca con la página
ya cargada y el navegador libre (`requestIdleCallback`, con 2 s de tope),
con la cantidad y el Hash de la pantalla y MultiPV 2; si alguien los pidió
antes, no hace nada. Para que un análisis pedido a mitad del arranque no
use motores a medio prender (le llegaba la posición antes que el Hash),
cada motor guarda su arranque en `listo` y `asegurar` espera siempre el de
todos los que va a usar; uno que no arranca sale de la lista; y `terminar`
corta un arranque en curso (`_parar`), que antes seguía mandando "uci" a un
Worker ya cerrado. **Medido en el Chrome de la compu de Juan**, partida de
reloj sin caché, tocando Analizar 3 s después de abrir: 6,21 / 6,13 / 6,31 s
con la v1.13 y 5,77 / 5,74 / 5,58 con la v1.14 (los motores ahí arrancan en
~0,42 s, que es lo que se ahorró). En el celu tendría que ahorrar ~2 s en
el primer análisis de cada visita. Tocando Analizar a los 152 ms, con los
motores todavía arrancando: arrancaron 4 y no 8, sin errores. Ninguna cifra
cambia: el motor recibe las mismas opciones.

**v1.13, irse a otra app ya no tira el análisis** ("Velocidad del
análisis", primer ítem, segunda vuelta). La v1.12 no le servía a Juan: él
se va a otra app mientras analiza (dejar el celu quieto *"no es un caso de
uso realista"*), y medido en su celu el 30-nov: el análisis se congela en la
posición donde quedó; si vuelve antes de 2 minutos sigue; si tarda más, al
volver sale "el motor 3 no respondió"; y a los pocos minutos Android cierra
la pestaña, al volver recarga y la partida a medio analizar se perdió. Tres
cambios:
- **`plazoActivo`** (`src/motor.js`) reemplaza los dos plazos de 120 s del
  motor (arrancar y cada posición). Suma de a un segundo y un salto entre
  dos vueltas cuenta como mucho dos: el rato congelado no cuenta. El error
  del 30-nov era nuestro: el `setTimeout` contaba el reloj de pared y al
  volver vencía en el acto. No se pudo probar congelando de verdad (desde
  la herramienta no se congela una pestaña): es corto y se lee.
- **Cada posición se guarda apenas sale** (`cache.posGuardar`, en el mismo
  almacén con la clave `pos|fen|d|m|h|versión`; `claves` y `contar` no las
  ven, y no hubo que subir la versión de la base). `evaluarPosiciones` las
  lee antes de repartir y saltea las que estaban; al terminar la tanda se
  borran, y las de un análisis abandonado se tiran a la semana. Solo con
  `retomar` (lo pone `analizarPartida`, así que el Mes también) y memoria
  limpia. **Ninguna cifra cambia**, medido en Chrome: partida de reloj
  analizada entera, después cortada con Parar (20 de 37 guardadas) y
  retomada (2,3 s en vez de 5,8): evaluaciones y revisiones idénticas byte a
  byte. Y recargando la página a los 2,5 s, al volver a pedirla retomó 10 de
  37. El registro dice `retomado: N de M posiciones ya estaban`. Retomar no
  es solo: después de una recarga hay que volver a tocar la partida o el Mes.
- **Un sonido que no se oye mientras analiza** (`prenderSonido`,
  `src/inicio.js`): un tono de 15 Hz en un WAV de 6 s armado en el momento,
  en bucle. Chrome no congela una pestaña que suena (así andan las radios
  web); los 6 s son porque por debajo de 5 Chrome no muestra el control de
  reproducción y sin él Android cierra igual. Solo en pantallas táctiles
  (`pointer: coarse`). En Chrome de compu, con el táctil simulado, suena
  (6,0 s, en bucle) y se apaga al terminar. **Funciona en el celu de Juan**
  (1-dic, Android 10, Chrome 158): Mes de 50 partidas, Juan en otra app, y
  al volver a los 515 s (el registro lo marca porque la Wake Lock se vuelve
  a pedir) había analizado de la 2 a la 20 sin un hueco entre partida y
  partida, con medianas de 1,3 a 3,0 s por posición contra 1,7 de la
  primera con la app a la vista: en segundo plano anda a la misma
  velocidad, o casi. Costos conocidos: aparece
  "reproduciendo" (título "Analizando partidas") y puede pausar la música
  de otra app.
`mono` le dice a la app que la pantalla es táctil (solo a `matchMedia`, el
CSS no se entera) y cuenta los sonidos: reglas "suena sin trabajo" y
"trabaja sin sonido", con los mismos plazos que las de la pantalla; la
primera, validada contra una versión que nunca lo apaga. En 12 recorridos
no saltaron (salieron solo los `Failed to fetch` de la compu de Juan, que
están igual en la v1.12).

**v1.12, la pantalla no se apaga mientras analiza** ("Velocidad del
análisis", primer ítem; Juan: *"lo necesito ya"*). Con la pantalla apagada
o la app en segundo plano Android congela los Workers, y el Mes parecía
lento cuando en realidad estaba parado. `ocupado(true)` pide la Wake Lock de
pantalla (`navigator.wakeLock.request("screen")`) y `ocupado(false)` la
suelta: es el único lugar por donde pasan todos los finales, el bueno, Parar
y los de error. El navegador la suelta solo cuando la pestaña se esconde, así
que `visibilitychange` la vuelve a pedir si sigue habiendo trabajo. Pedirla es
asíncrono: si el trabajo terminó mientras tanto, se suelta apenas llega, y no
se piden dos a la vez. Donde no hay API no pasa nada; si el navegador la
niega, va una línea al registro y nada más. El registro dice
"pantalla prendida mientras analiza" y "pantalla suelta", que es lo que se mira
en el celu para saber que anduvo. **Ninguna cifra cambia**: no toca el motor.
`mono` trae un Wake Lock falso que cuenta las pedidas y dos reglas nuevas
(la 12): "pantalla prendida sin trabajo" (500 ms) y, al revés, "trabaja sin
pedir la pantalla" (3 s, por las partidas de la caché que prenden y apagan
Parar al toque), validadas contra dos versiones rotas a propósito (§2, el
cuarto chequeo). (Desde el 1-dic las cuatro reglas de la pantalla y el sonido son dos,
"queda tomado sin trabajo" y "trabaja sin tomar", que recorren
`__tomados`: un recurso nuevo se vigila contándolo ahí.) Probado además en el Chrome de la compu de Juan: la pide al
arrancar, la suelta al terminar (37 posiciones en 5,8 s) y con Parar, y la
vuelve a pedir cuando la pestaña vuelve a estar visible (simulado: desde la
herramienta no se puede esconder la pestaña de verdad). En `mono -- --n 9`
las reglas nuevas no saltaron nunca. Saltaron "error en la consola" con
`Failed to fetch` (3 de 9) y una vez "recargar pierde": las dos salen igual
con el `index.html` de la v1.11.1, así que no son de este cambio (la de la
consola, en esta compu, aparece en 0 s con la semilla 968783).
**Lo que no prueba nada de esto**: que el celu de Juan no
congele igual con la pantalla prendida pero la app en segundo plano (cambiar
de app sigue frenando el análisis; la Wake Lock solo evita que la pantalla
se apague sola). Eso se prueba en el celu: arrancar el Mes, dejarlo quieto
más que el apagado de pantalla y ver que siga avanzando.

**v1.11.1, la primera jugada de cada lado ya no dice "0s"** (Arreglos;
§4duotrigies). chess.com y lichess no largan el reloj hasta la primera
jugada de cada uno y escriben el inicial intacto (o con el incremento), así
que la resta daba 0 aunque se hubiera pensado. `segundosPensados` devuelve
null en la primera de cada lado si el reloj no bajó del inicial (`restan >=
cad.base`); si bajó, se midió y vale, y después de la primera un reloj por
encima del inicial (incremento acumulado) se mide igual. Null, como sin
reloj, así que las tablas y las medianas del Mes ya no cuentan esos ceros.
"Sin reloj" pasa a ser de la partida y no de la jugada: en una partida con
relojes, la jugada sin medir dice "·" en la planilla y **"sin medir"**,
tenue, en el cuadrito Pensó (el "·" ahí sería un glifo para descifrar,
v0.131). Probado con la primera de las negras desde un FEN y con
incremento.

**v1.9.2, lo que no es ajedrez normal no se analiza, y lo dice**
(Arreglos, "Chess960"; revisores de ajedrez y de UX). Desde la v1.5 una
`[Variant "Chess960"]` se rejugaba desde su FEN, pero el motor contesta los
enroques de 960 (`f1g1` con el rey en f1) y chess.js no los pasa a
notación: la tarjeta iba a mostrar la jugada cruda. Y el revisor de ajedrez
encontró la causa, que no era el 960: la lista toma `games` sin mirar
`rules`, así que 3-Check y King of the Hill se analizaban como ajedrez
normal (evaluaciones que ignoran la regla que las gana) y crazyhouse o
bughouse ("N@e4") no se leían y dejaban "faltan 1" para siempre. Se eligió
lo honesto y chico, no `UCI_Chess960`: **un solo predicado**,
`varianteRara(pgn, rules)` en el bloque de análisis, que devuelve el nombre
de la variante o "" (mira `rules` del JSON de chess.com si lo hay, y si no
la cabecera `Variant` anclada a principio de renglón; Standard y From
Position son normales, y también `rules: "oddschess"`, que es ajedrez
normal desde un FEN). La entrada única es `prepararPartida(pgn, rules)`:
toda llamada de `src/` le pasa `g.rules` (o `opc.rules` en
`analizarPartida`), y una prueba lo exige, porque la caché y "Todo lo
analizado" pasaban sin él y veían menos que la fila (segunda vuelta del
revisor de ajedrez). Lo usan todos los que cuentan o abren partidas:
`prepararPartida` tira "Las partidas de Chess960 no se analizan
todavía." (`avisoVariante`, con `aviso: true`); `abrirPartida` lo dice sin
analizar (así vale aunque el PGN no traiga `Variant`); la fila dice el
nombre a secas en el lugar de la precisión ("Chess960", gris como "sin
analizar"; con "Chess960, no se analiza" el rival quedaba en ~80 px a 386)
y el `title` "tu precisión" sale solo con un número; y el botón del mes,
el total de "Analizando n de N" y el "Seguir con N más" las descuentan
(y Seguir se esconde si solo quedan variantes). El marcador del inicio
("2 partidas · 2 ganadas") sigue contando todas: es el resultado del mes.
Los que atrapan un error con `aviso` (`analizarElegida`, el banco) lo
dicen sin "No se pudo:" y lo anotan con "!" y no "ERR", que prendía el
renglón de diagnóstico arriba de todo: un límite conocido no es una falla.
Si algún día se juega 960 de verdad, el camino es `UCI_Chess960` y pasar
los enroques rey-come-torre a O-O. Queda: un PGN de 960 pegado **sin**
cabecera `Variant` se cuela (Relleno).

**v1.9.1, la triple repetición que chess.js no contaba** (Arreglos;
revisor de ajedrez, v1.1.2). En Posiciones, desde
`4k3/4p3/8/8/8/8/8/4K1N1 b`, e5 Nf3 Kd8 Ng1 Ke8 Nf3 Kd8 Ng1 Ke8 no decía
"Tablas": chess.js compara también la casilla de al paso que deja e5
aunque nadie pueda comer, y Stockfish no. `juegoPos` cuenta las
posiciones por tablero, turno, enroques (de `limpiarFen`) y la casilla de
al paso **solo si hay una captura al paso legal** (reglamento, art. 9.2.3,
y `do_move` de Stockfish; la condición de `limpiarFen` es la de cargar un
FEN, más laxa: un peón clavado o un jaque que la captura no saca dejan la
casilla ahí y no en la repetición —lo encontró el revisor de ajedrez en la
primera vuelta—), y si van tres, el juego que devuelve dice
repetición en `in_threefold_repetition`, `in_draw` y `game_over`, que son
los que miran `estadoPos`, `finPos`, el turno del motor y el PGN. Probado
también en otra columna con Juan del otro color, y con un peón que sí
puede comer al paso, donde la primera es otra posición y dos no son tres,
con los tres casos del que puede comer pero no es legal, y contra una
cuenta independiente por jugadas legales en partidas al azar (20, para que `npm test` siga rápido; el revisor corrió 4.000 a mano).

**v1.9 [PC], Ajustes como menú colgado de la tuerca** (etapa "La compu,
hecha para la compu"; la B del revisor de UX entre tres: A, el mismo menú
con selects; C, dos columnas de 680 que tapaban medio tablero a 1366).
Desde 1000, la hoja que subía desde abajo con tirador pasa a un menú
colgado de la tuerca que lo abrió, alineado a su borde derecho, del ancho
de la columna del costado (440 a 480) y sin pasar del riel (si colgado de
la tuerca no entra, se achica hasta 440 antes de correrse: desde la del
inicio, corrido, pisaba la lista); sin velo, sin
tirador ni "Listo" (Esc, clic afuera o la tuerca), seco. Cada select se
dibuja como una fila de pastillas con todas las opciones a la vista (un
clic por cambio, y como no tapa el tablero el tema y la evaluación se ven
cambiar al lado): `pastillasAjustes` las arma de las `option` y al tocar
pone `select.value` y dispara `change`, así el select sigue siendo la
única verdad y el celu queda igual (las pastillas no se ven ahí). Lo
elegido lleva la marca de la app (acento al 14 %, texto y 600, la de Armar
y la barra de módulos), pastillas de 32 de alto, una sola columna de
etiquetas para todo el menú (las filas se disuelven en su grilla) con la
etiqueta en un renglón y alineada al primero de pastillas, y más aire
entre filas (8) que entre los renglones de una fila (4). Flechas eligen
adentro de la fila (`role="radiogroup"`, tabindex itinerante); abierto
con teclado el foco va a la elegida de Tema, **con el mouse al menú
mismo**: después de un Esc la tuerca queda con foco de teclado y Chrome se
lo pasaba a la pastilla con anillo (`ENTRADA` recuerda si lo último fue
mouse o tecla). Alto: el de la ventana menos 16, con scroll adentro (a
1366×657, el viewport real de la notebook, sobran 76 px y se baja).
Cambiar la ventana lo cierra, como el de Posiciones. Sigue siendo
`aria-modal` con el Tab adentro (el revisor lo pedía no modal; con el
fondo tomando el clic, dejar que el Tab se vaya atrás llevaba el foco a lo
que el menú tapa). **Se acepta**: de 1000 a 1365 el menú mide 440 y "Mate
a la vista" ocupa tres renglones de pastillas (el revisor pedía dos):
entra sin scroll a 800 de alto, y para dos hacía falta más ancho, que a
1280 tapaba el tablero. A 1000 tapa 90 px del tablero (no hay columna de
440; §1.12 lo admite, "si hay lugar"). **Se acepta** también que desde
la tuerca del inicio, a 1366×768, la versión y el crédito queden 40 px
abajo del scroll del menú: el menú arranca más abajo que en la Partida y a
657 de alto (la notebook real) el scroll está en todas partes igual.
`mirar` suma tres medidas para toda pantalla de monitor: cuánto hay que
bajar a 1366×657 (`sobra657`; la Partida da 103 y Armar 38, a Relleno),
lo que cuelga que pisa o pega a un vecino (`pisa`, también desde la tuerca
del inicio) y los fondos de lo elegido (más de dos es OJO).

**v1.8.3, dos pruebas rojas y dos prevenciones del arnés** (28-nov,
noche; nada que se vea). `npm test` estaba rojo desde la v1.8.1 por dos
chequeos que saltaban sin error de verdad: "no queda rastro de `aPeon`"
encontraba `filaPeon` (variable nueva de `limpiarFen`, renombrada a
`filaDelPeon`; la prueba ahora busca la palabra entera) y "la hoja de ruta
no cita renglones" tomaba "~240 vacíos" por un renglón (ahora busca la
forma de una cita: un número pegado a un archivo o a "renglón"). Y del
arnés: `tira.mjs` exporta `recortados()` —todo texto visible que no entra
en su caja, con "…" o cortado por un `overflow`— que usan `pantallas()`
(contra su línea base y en cada tamaño: "la variante X recorta texto") y
`mirar` (ahora en los cinco tamaños, también en el Mes); y `abrirApp()`
vigila toda la sesión el **anillo de foco que dibuja un clic** (un foco
que llega con el mouse como última entrada y pinta contorno), que
`anillosConMouse()` lee y `mirar` dice al final. Lo primero que atrapó es
de verdad: cerrar el menú de Nueva partida con Esc y volver a abrirlo con
el mouse deja el anillo en su "Listo" (Chrome hereda el foco visible del
botón que ya lo tenía); va a Relleno. Además, `mirar` mide "sube desde
abajo como hoja de celu" en todo `[role=dialog]` de cualquier monitor, no
solo en Ajustes, y los bordes en los cuatro tamaños de compu (repaso contra
la causa, tanda 3, primera parte).

**v1.7.1, lo que come el motor dice qué se pierde, también en `nuevas`**
(Arreglos; revisor de ajedrez, v1.2.3). En `r3r1k1/p4ppp/8/8/8/4B3/4Q1PP/6K1 w`,
Bxa7 decía "Tu alfil queda comible en a7." y el motor juega Rxe2: ahora
"Tu dama de e2 queda a tiro de una torre." Es el desempate de `siguen`
(v1.2.2) para las piezas que la jugada deja colgadas: si `mejorRival` come
una de `nuevas` que vale más que lo que nombra el mecanismo, la frase va
por esa, con las frases y el orden del mecanismo de `nuevas`. **El valor
del mecanismo, cuando es la pieza movida y hay cambio, es `cambio.neto`**
(lo que se lleva el rival en el cambio, campo nuevo de `observarJugada`) y
no lo que vale la movida: el revisor lo encontró en la segunda pasada
(Rbxd5 exd5 Rxd5 le deja 4, y el motor prefiere la torre de b2), y valía
también para el bloque de `siguen`, que se corrigió igual. `frases`: 0
diferencias (su motor no come lo que la jugada deja colgada).

**v1.7, [PC] La Partida a la medida de la ventana** (etapa "La compu,
hecha para la compu", primer ítem). Cuatro variantes dibujadas a 1366×768,
1920×1080 y 1280×800: A, panel ancho con el Resumen abajo (había que bajar
~400); B, tres columnas como lichess (a 1366 el tablero bajaba a 476); C,
planilla y Resumen lado a lado (a 1366 el Resumen quedaba en 142 y a 1280 se
desbordaba); D, pestañas **Jugadas | Resumen** arriba de la planilla. El
revisor eligió la D con tres ajustes, aplicados: "‹ ›" quedan fijos en las
dos pestañas (lo único que cambia es lo de entre las pestañas y los
botones), la tabla scrollea adentro con el fundido de la planilla (la
última fila fantasma si asoma poco, `fundidoDe` mira la fila que corta el
borde), y la precisión pasa a ser la primera fila de la tabla bajo los
mismos nombres, en vez de las dos tarjetas del celu.
- **El tablero**: techo de 680 a 1000 en `--ladoTab` (y en `ubicarCurva`);
  el panel crece de 340 a 480 con la misma pendiente (`.364`). Medido: 650 a
  1366×768, 962 a 1920×1080, 682 a 1280×800, y la curva y las mejores se
  quedan en el panel en los tres (la misma disposición). `.curvaAbajo` sigue
  existiendo para la ventana angosta y alta (1000×900: el tablero lo topa el
  ancho y sobra alto), que es para lo que nació.
- **El Resumen**: en la Partida de la compu `#zonaResumen` no se muestra; la
  tabla `#resumenAncho` vive en `#resAncho`, adentro de la lateral, y se
  rehízo vertical (jugadores de columna, precisión arriba). La traspuesta de
  la v0.137 se fue. Sin el análisis terminado la pestaña Resumen queda
  apagada (`body:has(#zonaResumen.oculto)`). La explicación técnica del
  Resumen (profundidad y modo) va en el `title` de la tabla. La pestaña
  elegida se recuerda mientras dure la sesión (clase `verRes` de la
  lateral); arranca en Jugadas.
- **Se fueron los rellenos** que empujaban el Resumen debajo de la primera
  pantalla (`padding-bottom` de `#zonaRevision`, `.curvaAbajo` y
  `.altsAbajo`).
- **La Partida ya no se compara con el borde del Mes** en "bordes en la
  compu" (se acepta, v1.7): usa el ancho de la ventana (§1.12) y el Mes y el
  inicio tienen ancho de lectura. El ítem de Relleno que pedía alinearlas
  queda sin objeto.
- **`mirar`**: "resumen en la pestaña" reemplaza a "resumen al ancho del
  grupo" (la tabla al ras del panel en las tres formas, con OJO); `sobra`
  de los monitores mide la zona y no el pie con la versión; y la prevención
  del revisor (causa A): todo `[role=tab]` a la vista en una pantalla de
  compu se toca, con foto (`ancho-<w>-<pantalla>-<id>`) y medida, y salta OJO
  si un botón de afuera del contenido conmutado deja de verse o si algo con
  scroll propio queda cortado sin fundido ni barra. Probada al revés:
  escondiendo "‹ ›" y el fundido en la pestaña Resumen, los dos OJO saltan.
- **Segunda vuelta del revisor**, dos arreglos: (1) a 1366 la planilla
  mostraba de la 3 a la 8 parada en la 15 (el scroll se calculó con otro
  alto), y con la pestaña Resumen puesta todo `offsetTop` da 0: el acomodo
  salió a `acomodarLista(lista)`, que no toca una lista escondida y vuelve a
  correr cuando la caja cambia de alto (ResizeObserver). (2) A 1366 la tabla
  mostraba 4 de 10 categorías y se cortaban los errores: filas de 24 y **sin
  las categorías que dan 0 para los dos** (se aceptó en la v1.7; **revertido
  en la v1.7.2**: Juan quiere los ceros a la vista, ver arriba). Y la prevención: `mirar` mide
  en cada captura de monitor que lo elegido (`.sel`, `aria-selected`,
  `aria-current`) adentro de algo con scroll propio quede a la vista, y pasa
  jugadas con la otra pestaña puesta antes de volver. Probada al revés: con
  el acomodo apagado, 4 OJO. Antes de cada foto de monitor, `blur()`.
- Celu: idéntico byte a byte (la lateral no se muestra ahí; las que cambian
  son las del número de versión, comprobado con la vieja puesta, y
  `mes-varias`, donde la barra de "Analizando 2 de 4" depende del momento).

**v1.6.1, [PC] Posiciones a toda la pantalla** (Juan, 27-nov: *"el tablero
ocupa muy poco espacio… podría ocupar toda la pantalla, ya que es lo único
que hay"*). El revisor eligió la P2 entre cuatro (P1: columna al costado con
la cabecera a todo el ancho; P3: una sola columna con el tablero más
grande, que con el final hacía scroll) con tres ajustes. Desde 1000: el
tablero a la izquierda a `min(100vh − 64, el ancho que queda)` y a la
derecha una columna de 336 que arranca a su altura con la cabecera (título,
estado, "+" y perillas), la tira, Deshacer/Analizar y el final;
`#posJuego` pasa a `display: contents` dentro de la grilla de
`#zonaPosicion`. Sin el tope de 1110 del body (`body.enPosicion`), con el
riel 104 a la izquierda y 24 a la derecha, el grupo centrado en lo que
sobra. Medido: 504 a 1000 × 800, 736 a 1280 × 800, 656 a 1280 × 720, 1016 a
1920 × 1080, sin scroll en ninguno (antes 466 en todos); a 999 sigue la
columna de antes. **Las hojas son menús en la compu**: `verHojaPos` las
cuelga debajo de su redondo (`top`/`left` del botón y del borde de la
columna), de 336, sin velo (el fondo sigue tomando el clic que cierra) y
sin tirador; no pisan el tablero (32 de aire). `mirar` mide ahora en
"posición en la compu" el lado, que no haya scroll a 1280 y a 1000, que
ningún menú pise el tablero y el margen derecho a 1000 (24), y saca
`ancho-posicion-menu`. Celu byte a byte: solo la versión al pie. De la
revisión: el `margin-top` de la cabecera perdía contra la regla del celu
`body.enVista #zonaPosicion .cabvista` (ahora con esa especificidad: los
redondos a −1 de la casilla a8 en los cuatro tamaños, y `mirar` mide
`alineaCab`), y un menú abierto quedaba afuera de la columna al achicar la
ventana: se cierra en `resize` (solo el menú, que tiene `top`; la hoja del
celu no).

**v1.6, Nueva partida aparte de nivel y color** (Juan, 27-nov: Empezar de
nuevo y Armar "dentro de un botón que parecen ajustes de la partida en
curso"). El revisor eligió la C entre cuatro (A: un lápiz en la cabecera y
"De nuevo" en la fila de jugar; B: una fila aparte debajo; C: un "+" con su
hoja), con sus textos: un redondo **"+" (Nueva partida)** al lado de las
perillas abre `#hojaNueva` con "Otra vez" (lo de antes, vuelve al arranque, apagado
sin jugadas tuyas: el mismo nombre que en la tarjeta del final), "Armar una
posición" y **"Desde la inicial"** (nueva: mismo color, saca el link;
apagada si ya se arrancó de la inicial); la de las perillas se llama "Nivel y color" y
queda con los dos selects. `verHojaPos(abrir, cual)` maneja las dos
(`HOJA_POS` es la abierta: Escape, Tab adentro, tocar afuera y el foco que
vuelve a su botón). La B se descartó porque al final duplicaba "Otra vez" y
quedaba a 5 de la barra; la A mezclaba frecuencias en la fila de jugar.
`mirar` saca `posicion-nueva` y mide su aire sobre el tablero a 745 (66),
y "toque, posición" avisa con OJO si hay chicos o pegados. De la revisión:
el "+" había quedado de 34 de toque sin el `::before` de las tuercas (y a
12 de las perillas se pisaban: 14), y el primer rótulo, "Desde esta
posición", no decía lo que hacía.
Regla nueva en `DISENO.md` §2 y §3 y en `revisor-ux.md`: un botón agrupa
lo que tiene el mismo alcance. Celu byte a byte: cambian las de Posiciones
(el "+"), `posicion-hoja` (más corta) y la versión al pie.

**v1.5.1, el caballo no "se planta" a mitad de un cambio** (revisor de
ajedrez, v1.0.6; Arreglos). Nxd7 en
`r4rk1/pppbbppp/q4n2/4N3/8/3B4/PP3PPP/RNB1K2R w KQ` decía "El caballo de d7
se planta" y sigue Nfxd7. `plantado` (en `observarJugada`) pide además
`!seLaLlevan(f.fen, donde, !comió)`: si la jugada comió, alcanza con que
el rival no pierda en el cambio (Nxd7 Nfxd7 es terminar el cambio); si fue
tranquila, solo se calla cuando el rival gana material: Nd5 apoyado en e4
contra un Nf6 es el puesto de manual, y el cambio parejo le cuesta una
pieza al rival (revisor de ajedrez, segunda vuelta: la primera, sin
`estricto`, callaba también ese). `npm run frases`:
cambian 11 de 4.624, todas un "se planta" que se calla (Nxd4, Nxf2, Nd2,
Nd4, Nxf7, Nxh7), y en las 11 chess.js confirma que el rival tiene con qué
llevárselo; con `--frase planta` la frase ya no sale en las partidas de
prueba (estaba siempre mal ahí). Prueba de unidad con el caso del ítem y uno
que sí se planta (Ne5 sin nadie que lo tome).

**v1.5, analizar lo jugado en Posiciones** (etapa 4, Juan 26-nov). Un
botón **Analizar** al lado de Deshacer (misma forma: secundario con ícono,
el de la barra de Análisis), prendido desde la primera jugada de Juan, en
cualquier momento y al terminar. `pgnDePos` arma un PGN con `White`/`Black`
"Vos" y "Motor, nivel N", `Result` (`*` si sigue) y, si no es la inicial,
`SetUp`/`FEN`; va por `analizarElegida` como un PGN pegado, con
`ELEGIDA_YO` (global nueva) que termina en `R.yo`: `ladoDelUsuario` lo mira
primero, así la tarjeta habla de "tu" pieza y el tablero sale del lado de
Juan sin usuario de chess.com. Se entra a la Partida igual que desde el
inicio (a los 300 ms o al toque si está en caché) y el "‹" dice "Volver a
la posición" (`volverAQue` con `de === "posicion"`) y vuelve a la partida
como estaba. **Lo que hubo que tocar del análisis:** `prepararPartida`
rejuega desde la cabecera `FEN`, y el turno y el número de cada fila salen
del FEN de antes (`turnoDeFila`, `numeroDeFila`) y no de contar desde la 1
con blancas: con negras primero los turnos salían cruzados. La tira dice
"23…" si la primera es de negras. `npm run frases`: 0 de 4.624 cambian
(las partidas de siempre cuentan igual); prueba de unidad con una que
arranca con negras en la 23. Celu byte a byte: cambian las de Posiciones
(el botón) y el número de versión al pie; además dos rayas de 2 px en el
borde de `encadenadas` (el borde de la barra de evaluación) y `mes-varias`,
que son del momento de la foto y no de esto. **De la revisión:** en la
compu las comidas se contaban contra el juego completo y K+P contra K "había
comido" todo (revisor de UX): `piezasComidas(fen, desde)` cuenta contra
`R.fens[0]`, el arranque de verdad (no `R.cab.FEN`, que no ve un "[Fen"), y `mirar` suma al final "partida desde
una posición" a 1280 (comidas 0 y 0). Y un PGN pegado con `[FEN]` de
enroques imposibles colgaba a Stockfish (revisor de ajedrez): `limpiarFen`
se mudó de `posicion.js` al bloque de análisis y `prepararPartida` saca el
arranque de lo que cargó chess.js (solo si el PGN trae `[FEN`, con
cualquier mayúscula), lo limpia, y si una jugada no entra tira "no pude
leer ese PGN". Las Chess960 quedan en Arreglos.

**v1.4.1, atrapar con una pieza que se comen no es atrapar** (revisor de
ajedrez, 22-nov, Arreglos). Bg5 en
`r1bqk2r/pppp1ppp/2n5/8/2BPn3/2b2N2/PP3PPP/R1BQ1RK1 w` decía "Atrapa la dama
de d8: no tiene salida." y sigue Nxg5; Qxd8+ en
`1nbqkbnr/1pQpppp1/7r/7p/8/4P3/PPPP1PPP/RNB1KBNR w` "atrapaba" el alfil de c8
y Kxd8 es forzada. `seComeAlQueAtrapa` (en `analisis-posicion.js`, al lado
de `estaAtrapada`): si el dueño de la pieza atrapada tiene una captura de
una de las que la atacan, sin perder en el cambio (lo comido menos
`cambioEn` de la devolución ≥ 0), después de la cual la pieza ya no está
en peligro (`enPeligro`), `atrapada` queda en null. La primera vuelta pedía
que cada atacante se pudiera comer, y el revisor la frenó: en
`8/7k/8/1p1n1p2/2P1P2B/P5P1/1P3P2/6K1 w`, Bd8 atrapa el caballo de d5 entre
dos peones, y comido uno el otro se lo lleva (Stockfish, −5,6). `npm run frases`: cambian 10
de 4.624, todas el "Atrapa…" que se calla (Qxd8+ Kxd8, Bg5 Nxg5 y Ng3
hxg3, en las dos pasadas), verificadas con chess.js. Prueba de unidad con
los dos casos del ítem y uno que sigue diciéndose.

**v1.4, armar una posición a mano** (etapa 4). Pantalla nueva, hija de
Posiciones (`VISTA = "armar"`, `#zonaArmar`, con "‹" y sin la barra de los
módulos); se entra con "Armar una posición" de la hoja de Posiciones, al
lado de "Empezar de nuevo" (uno debajo del otro la hoja crecía 60 y quedaba
a 4 del tablero a 412 × 745). Variantes sobre la app con `pantallas()`: A la
paleta en dos filas abajo, B negras arriba del tablero y blancas abajo (como
lichess), C una fila con un botón de color, D la paleta sola y lo demás en
la hoja. **El revisor eligió la A con ajustes**: B bajaba el tablero 56 y
saltaba al entrar; C escondía el color en un modo; D escondía "Mueven", que
es parte de cada posición. Cómo quedó:
- **La paleta**: seis piezas por fila (blancas, negras) sobre la casilla
  clara, radio 6 (la negra de Cburnett sobre `--elevada` da 1,6:1; la regla
  de las comidas, §1.9 de DISENO), separación 8 (con 48 de toque también a
  386, donde miden 44) y la goma alta en la séptima columna sobre
  `--elevada`. **La elegida, con fondo de acento** (lo elegido es el
  acento; el anillo es del foco y con teclado no se distinguían: revisor,
  segunda vuelta). Tocar la elegida la desmarca; sin nada
  elegido, tocar una pieza del tablero la elige.
- **Tocar casillas**: pone la pieza elegida, la misma otra vez la saca, la
  goma borra. **Un rey nuevo muda al otro del mismo color**: dos reyes no
  se juegan y chess.js dibuja uno solo (su `put` rechaza el segundo).
- **El subtítulo dice lo que falta**, dicho como se arregla
  (`problemaArmado`): "Falta el rey negro", "Hay un peón en la octava
  fila", "El rey negro está en jaque y mueven blancas"; si no, "Lista para
  jugar" en tenue (lo que frena va en `--texto`, sin rojo). Mientras haya
  algo, "Jugar" apagado.
- **Los enroques no se eligen**: se ponen los cuatro y `limpiarFen` deja
  los que el tablero sostiene. Sin al paso.
- **"Mueven blancas / negras"**, un conmutador de dos (el primero de la
  app: `.armSeg`, `aria-pressed`), y Vaciar · Inicial (chicos) · Jugar
  (principal, a la derecha).
- **Jugar** abre la posición con Juan del lado que mueve y la pone en el
  link (`#fen=…_w_…`): recargar la vuelve a abrir. La entrada de "armar" se
  saca del historial (`IGNORAR_POP` y `history.back()`, y la posición se
  abre en el `popstate`), así atrás no pasa por la posición vieja. "‹",
  Escape y el atrás del celu vuelven sin cambiar nada.
- **[PC] desde 1000**, la paleta y los controles en una columna de 336 a
  la derecha del tablero, juntos arriba con 24 entre bloques (un hueco en
  el medio se lee como algo que falta) y la paleta a la altura de la
  primera fila de casillas (el SVG tiene 15 de margen en 366). Como abajo
  no hay nada, el tablero toma el alto: `min(100vh − 120, min(100vw, 1110)
  − 400)`, hasta 640 (a 1280 × 800, 640). Antes de 1000 el body mide 700
  como mucho y al costado no entra: un primer intento con el corte en 768
  se salía de la pantalla hasta 999 (lo vio el revisor). De 700 a 999,
  apilado con el tablero a 100vh − 400 (a 999 × 800 sin eso sobraban 74).
  Al pasar de Posiciones a Armar el tablero cambia de tamaño y de lugar:
  **se acepta**, es otra pantalla y al costado no entraba en el mismo
  lugar.
`mirar` suma la línea "armar:" (entra sin scroll ni se sale de costado a
386 × 745, 412 × 760, 700, 850, 999, 1000, 1140 y 1280, con el último
control a 14 o más del borde; la paleta al ras de las casillas; los toques
a 412 y a 386, que frenan también con los chicos; la elegida distinta del
foco; Jugar se apaga y se prende; Escape vuelve) y mide el **contraste de las piezas
negras contra su fondo** (≥ 3:1; la prevención del revisor). Y `toques()`
ya no cuenta lo que tapa el velo de una hoja (la barra de los módulos
salía "pegada" a los dos botones de la hoja) ni separa los de un mismo
`role="group"` (la paleta, con paso de 52, y el conmutador). Las capturas
del celu, iguales al byte salvo la versión al pie, la hoja de Posiciones y
`encadenadas` (una foto sacada mientras el motor piensa; las medidas, las
mismas). Prueba de unidad: el FEN de ida y vuelta, los enroques deducidos y
cada mensaje de lo que falta.

**v1.3.3, [PC] la Partida y el Mes, otra vez sin correrse** (revisor de UX,
v1.3.1). De 1000 a 1269 la Partida y el Mes se corrían 80 sin riel a la
vista y a 1270 se recentraban de golpe. El revisor pidió el riel también en
ellas; se probó y **la Partida no entra**: con 32 más de corrimiento (lo
que pide el "‹" con la barra de evaluación de fábrica, que corre la Partida
a la izquierda) su grilla se desborda de costado a 1110. Así que se tomó la
salida que él mismo dejó: el riel solo en el inicio y Posiciones, que se
corren (`body.conBarra`, `padding-left: max(14px, 104px − el margen del
centrado)`, continuo, sin corte), y la Partida y el Mes como antes de la
v1.3.1. **Se aceptó** (hasta la v1.10, que puso el riel también en la Partida) el salto de borde al ir del inicio a la Partida: lo
hace uno y se tolera. El renglón "bordes en la compu" compara la Partida y
el Mes (el inicio ya no), y `mirar` mide que en la Partida de la compu no
haya riel a 1000, 1110 y 1270. El celu, igual al byte salvo la versión.

**v1.3.2, el título de Posiciones al ras** (revisor de UX, v1.3): quedaba
4 px adentro de las jugadas y Deshacer (el margen de `.cabTit` era el aire
después del "‹", que se fue). `mirar` lo mide por Range.

**v1.3.1, [PC] la barra de los módulos es un riel** (revisor de UX, v1.3:
abajo, a 1280, eran dos botones a 640 px uno del otro). Con `pointer: fine`
y desde 1000, `#navMod` es un riel de 80 a la izquierda, con los ítems
arriba (64 de alto cada uno, 12 entre ellos) y la misma pastilla; nunca se
corre (`barraFija`). Desde 1270 entra en el margen; de 1000 a 1269 todas las
pantallas se corren 80 (`body` con 94 a la izquierda), no solo las que lo
muestran, para que sigan abriendo en el mismo borde (en la v1.3.3, solo
las que tienen el riel, con corrimiento continuo). La versión de
Posiciones va bajo la columna (flotaba en x 99), y arriba Posiciones
conserva los 8 de antes en la compu (con 16, el final hacía scroll de 8 a
1280 × 800). `mirar` mide que a 1000 sea un riel. El celu, igual al byte
salvo el número de versión al pie.

**v1.3, la barra de los módulos** (etapa 4; Juan eligió la barra abajo el
7-nov, DISENO §2). Variantes sobre la app con `pantallas()`: A la barra
también en la Partida, B barra de 56 solo en las de primer nivel, C barra de
64 con pastilla (Material 3), D sin barra, pestañas arriba. **El revisor
eligió la C con ajustes**: en la B lo activo se distinguía solo por el tono
(acento contra tenue, 1,16:1 de luz); la D bajaba 48 el tablero y apilaba dos
cabeceras; la A pisaba el resumen de la Partida, que tiene que entrar sin
scroll. Cómo quedó:
- `#navMod`, fija abajo, 64 de alto, `--superficie` con borde `--linea`
  arriba, z-index 30 (debajo del velo: con una hoja abierta no se cambia de
  módulo). Dos botones mitad y mitad: ícono de 24 (Análisis la curva,
  Posiciones un tablero de 2×2, trazo 2) en una pastilla de 56×32 radio 16 y
  el texto a 12,5/600. Activo (`aria-current="page"`): pastilla acento al
  14 % sobre superficie (la del cuadrito encendido, §1.10; el ícono da 4,97:1),
  ícono `--acento`, texto `--texto`. Inactivo, los dos en `--tenue`.
  Cuando lleguen: Práctica con una diana y Lecciones con un libro abierto.
- **Solo en las pantallas de primer nivel**, el inicio de Análisis y
  Posiciones (`body.conBarra`, en `mostrarVista`). La Partida y el Mes son el
  caminito con "‹" y no la tienen. Posiciones perdió su "‹" (es hermano) y
  arriba lleva los 16 del inicio, no los 8 de las hijas.
- **Se corre pegada al scroll**, 1:1 con lo que se desliza entre 0 y 64, sin
  transición ni acomodo (como la barra de direcciones de Chrome); arriba de
  todo siempre está entera, y al cambiar de pantalla llega entera, salvo
  cuando vuelve a un scroll guardado (de la Partida a la fila 40): ahí llega
  escondida, como la barra de Chrome (revisor: se acepta). Donde no
  hay scroll (Posiciones) no se mueve. No es una animación, así que con
  movimiento reducido queda igual.
- **Tocar Posiciones** vuelve a la que estabas jugando o, si no hubo
  ninguna, abre la inicial con blancas. Tocar el módulo donde ya estás
  sube el scroll. Las dos pasan por `irAPantalla` (el único que empuja
  historial): el atrás vuelve al módulo anterior. Al irse de Posiciones
  por cualquier camino el motor que pensaba se calla, y al volver retoma si
  le toca (`mostrarVista`, con `PENSANDO` para no pedir dos veces).
- El pie de las de primer nivel pasa a 72 (64 + 8): con la barra a la vista
  al fondo, entre la versión y la barra quedan 9; escondida, sobran 12 más
  que antes. `mirar` lo mide con un mes de 40 filas a 412 y 386, y que en la
  Partida no esté; los toques de una misma `nav` no cuentan como pegados.
Medido en la maqueta: en Posiciones a 386×745 con la tarjeta del final,
entre la tarjeta y la barra quedan 92 px, sin scroll.

**v1.2.3, un cambio parejo no es "queda comible"** (revisor de ajedrez,
22-nov, Arreglos). En `r1b1k1nr/pppp1pQp/2n2q2/8/2B1P3/8/PPP2PPP/RNB1K2R w`,
Qxf6 decía "Tu dama queda comible en f6." y es Qxf6 Nxf6: un cambio de
damas. `quedaComible` toma ahora `comido` (lo que la jugada se llevó al
llegar) y solo da verdadero si la pieza que queda vale al menos un peón más
que eso: la torre que come un caballo y no tiene recaptura sigue, el alfil
por el caballo no. `derivarFilas` le pasa la pieza comida **más lo que ganó
al coronar** (como `cambio` de `observarJugada`: dxc8=Q Rxc8 y dxc8=N Rxc8
terminan igual; revisor, primera vuelta); es el único que la llama. Y la que
comió algo y queda comible ya no dice "queda comible" sino **"Pierde material
en el cambio: tu torre por un alfil."** cuando `obs.cambio` trae lo del rival
(Rxd5 exd5; decisión del revisor: dice lo que se va de cada lado), **salvo
que lo comido sea un peón**: Qxh7 Nxh7 es dejar la dama colgada por un
peón y sigue "Tu dama queda comible en h7." (segunda vuelta: un cambio es
cuando se van piezas de los dos lados). Como
`colgada` también alimenta la señal "la pieza movida queda comible" y la
fila del Mes "Dejé comible la pieza que moví", los cambios parejos dejan de
contarse ahí (el Mes se deriva de la caché de evaluaciones, así que vale
para lo ya analizado). **`npm run frases` no veía nada de esto**: arma la
fila a mano y nunca calculaba `colgada`, que sale de `derivarFilas`. Desde
la v1.2.3 la pasada [error] la calcula con lo comido y lo coronado; contra
la v1.2.2 cambian 20 frases (11 pasan a "Pierde material en el cambio": torre
por caballo, dama por pieza; el resto son cambios parejos que callan).

**v1.2.2, la pieza que ya estaba colgada y sigue** (revisor de ajedrez,
22-nov, Arreglos). En `1nbqkbnr/1pQpppp1/7r/7p/8/4P3/PPPP1PPP/RNB1KBNR w`, h4
(pierde 10,4) decía "Había Qxb8, que se llevaba el caballo." y nada de la
dama de c7, que sigue comible. `observarJugada` suma `siguen`: las colgadas
de después que antes ya estaban colgadas (misma pieza, misma casilla). En la
tarjeta va como mecanismo **"Tu dama sigue comible en c7."** con pérdida
≥ 2, pieza de 3 o más y la mejor del rival comiéndosela: **lo que el motor
come dice qué se pierde**. Por eso le gana al mecanismo cuando ese nombra
otra pieza que vale menos (g4 o Ba6 en la misma posición decían "Tu peón
queda comible en g4"; revisor de ajedrez, primera vuelta); el mate forzado y
"la captura iba con otra pieza" no nombran pieza y se quedan. Defendida pero
a tiro de algo más barato: "Tu alfil de d4 sigue a tiro de un peón.", en
espejo de "queda a tiro". `npm run frases` no cambió nada en las partidas de prueba (el
falso nunca come una pieza que ya venía colgada): lo cubre una prueba de
unidad, con el caso en que el motor no se la come.

**v1.2.1, [PC] Posiciones después del lavado** (revisor de UX, v1.2): la
columna pasa a `100vh − 334px` (con la tarjeta del final sobraban 24 px; se
descuenta siempre para que el tablero no cambie de tamaño al terminar) y en
Posiciones **← o Ctrl/Cmd+Z deshacen** (en `gestos.js`, como "‹" en la
Partida; no dentro de un select ni con la hoja abierta). `mirar` lo mide a
1280×800 con el mate jugado: `sobra` 0, la hoja a 21 del tablero, y ← saca
la tarjeta del final (`ancho-posicion-final`). Las capturas del celu, iguales
salvo el número de versión al pie.

**v1.2, lavado de cara de Posiciones, con variantes** (Juan, 26-nov, sobre
la v1.1.2: *"los botones están raros"*). Cuatro disposiciones dibujadas sobre
la app con `pantallas()`, a mitad de partida y con el mate: A la de hoy
ordenada (chips abajo), B la tarjeta arriba como la Partida y un grupo "Cómo
se juega" al pie, C conmutadores (nivel 1–8 y color), D lo de una vez en una
hoja. **El revisor eligió D con ajustes**: es la única que separa por
frecuencia (la lección de la v0.113), es pariente de la Partida (botón
redondo en la barra que abre una hoja, como la tuerca) y deja lugar para lo
que trae la etapa 4 sin volverse formulario: "Pista" al lado de Deshacer,
"Analizar lo jugado" y "Mandar al profe" en la tarjeta del final, el
objetivo del link en el subtítulo. A seguía siendo formulario, B dejaba a la
vista y a lo ancho lo que menos se usa (y bajaba el tablero 6 px en el mate),
C pesaba lo más en lo que se elige una vez (+98 en el final). Cómo quedó:
- **La barra**: "Posición" y de subtítulo cómo va y el nivel ("Te toca con
  blancas · nivel 4"); al terminar, "Nivel 4 · con blancas" (el resultado lo
  dice la tarjeta). A la derecha `#btnPosAjustes`, redondo de 34 con 48 de
  toque, con las perillas acostadas.
- **La hoja** `#hojaPos`, con la forma de la de Ajustes (comparte el CSS y el
  velo `#fondoAjustes`, que cierra la que esté abierta): "La partida", "Nivel
  del motor" ("1, el más fácil" … "8, el más fuerte"), "Jugás con" y
  "Empezar de nuevo" a lo ancho, que cierra la hoja. **Sin rótulos de grupo**:
  dos para dos filas eran armazón, y a 745 de alto (el celu de Juan con la
  barra de Chrome) dejaban la hoja a 3 px del tablero; sin ellos, 72. Escape y el Tab que no se escapa, en
  `gestos.js` (el Tab salió a `tabAdentro(hoja, ev)`, el mismo para las dos).
- **Bajo el tablero**, la tira de jugadas como la de la Partida (número en
  tenue, jugada en texto, fundido de 32 a la izquierda cuando no entra;
  sin jugadas, "Todavía no se jugó nada." en tenue) y la fila con "↶
  Deshacer" secundario de 44 con ícono y texto. **La fila no cambia en toda
  la partida**; al terminar, en el celu, se va y la tarjeta del final toma
  su lugar (v1.71; `mirar` lo mide con `seMovioAlTerminar`).
- **El final**, `#posFin`, una tarjeta debajo de la fila: "Ganaste",
  "Perdiste" o "Tablas" a 22 y 600, una línea de cómo ("Jaque mate en la
  jugada 4", "Por ahogado", "No queda con qué dar mate", "Tres veces la
  misma posición", "50 jugadas sin captura ni peón": `finPos()`) y "Otra vez",
  el único principal de la pantalla (escondido si no hubo jugada de Juan: la
  posición que llega ya terminada no tiene a qué volver). Título a 22/700. Borde izquierdo de acento solo con
  "Ganaste"; si no, `--borde-campo`: **el peso lo da el título, no el color**
  (revisor: un rojo para la derrota grita, y la app no gira alrededor de los
  errores).

**v1.1.2, Posiciones con lo que pidieron los dos revisores** (nada de esto
llegó a publicarse: la v1.1 y la v1.1.1 salieron juntas con esta). Del de
ajedrez, verificado con chess.js y con el Stockfish del repo:
- **Un enroque sin su torre colgaba a Stockfish** ("Piensa el motor…" para
  siempre): pasa con el `KQkq` que deja un editor en un final de peones.
  `limpiarFen` deja cada enroque solo si el rey y la torre están en su
  casilla, y el al paso solo si está el peón que acaba de avanzar y la
  casilla de atrás vacía (chess.js lo jugaba y Stockfish no). Se limpia en
  silencio: la posición es jugable igual.
- **Un peón en la primera o la octava fila** se rechaza (chess.js inventaba
  una jugada "a" y Stockfish contestaba que no había ninguna).
- **La triple repetición** no se veía: todo se juzgaba desde el último FEN.
  `juegoPos()` rejuega las jugadas desde la inicial (estado, toque, turno
  del motor) y al motor se le manda `position fen <inicial> moves …`
  (`Motor.analizar` tiene un cuarto parámetro, `movs`, que el análisis no
  usa).
- Deshacer y Empezar de nuevo se apagan si no hay ninguna jugada de Juan
  (`hayJugadaMia`): con Juan del color que no mueve deshacían la primera del
  motor y el motor la volvía a jugar.
Del de UX: Deshacer y Empezar de nuevo pasan a secundarios de 44 (eran
`.chico`, 36, a 8 uno del otro; ahora 12) y van antes de Nivel y "Jugás con"
(primero lo que se toca jugando); las jugadas son un renglón que no crece,
con scroll de costado y las últimas a la vista (envolviendo, cada renglón
corría los botones); y al terminar, el resultado en palabras al cabo de las
jugadas, en `--texto` y 600 ("1. Ra8# · Ganaste", "Ganó el motor",
"Tablas"). En la compu la columna se recalculó (`100vh − 310px`) y
`scrollHeight` da justo el alto a 1280 × 800 y 1920 × 1080 (la v1.1.1 decía
"sin scroll" y sobraban 5 px). Las dos columnas de la compu que propuso el
revisor van a Relleno. Pruebas de unidad nuevas: el link, los FEN
imposibles, la repetición y Deshacer.

**v1.1.1, [PC] Posiciones en la compu**: fuera de la Partida `--ladoTab` no
existía y el tablero se estiraba a todo el ancho (1082 a 1280). Desde 700,
`#zonaPosicion` es una columna centrada del ancho del tablero, que crece con
el alto (`clamp(360px, 100vh − 290px, 640px)`: 510 a 1280 × 800, sin
scroll). El celu, igual al byte.

**v1.1, Posiciones: abrir una posición desde un link y jugarla contra el
motor** (etapa 4, el primer módulo nuevo). `…/#fen=<FEN>` abre una pantalla
propia (`VISTA = "posicion"`, `#zonaPosicion`, `src/posicion.js`): la barra
de título de la Partida ("‹ Posición" y, de subtítulo, cómo va), el tablero
de la Partida (`dibujar`, 360 en el celu, del lado de Juan), las jugadas en
un renglón, Nivel (1–8) y "Jugás con", y Deshacer / Empezar de nuevo. Se
toca la pieza (salen los destinos, como al probar jugadas) y después la
casilla; el motor contesta solo. Decisiones tomadas sin Juan:
- **El link**: el FEN con espacios, `%20`, `+` o `_` (como lo escribe
  lichess); si faltan campos se completan (`w - - 0 1`). Opcionales
  `&nivel=1..8` y `&color=w|b`; sin `color`, Juan juega con el que mueve.
  Un FEN que no se puede jugar (forma inválida, sin un rey de cada lado, o
  el que no mueve en jaque, que cuelga a Stockfish) muestra por qué en vez
  del tablero.
- **El nivel**: un motor propio (no el del análisis, para que el "Skill
  Level" no se cruce) con `Skill Level` y profundidad que suben juntos:
  0/1, 3/2, 6/3, 9/5, 12/7, 15/9, 18/12, 20/16 (`NIVELES`). Ocho como
  lichess; el 4 por defecto, y el elegido se guarda (`nivelPos`). **No está
  medido contra Elo**: es una escala a ojo, y si queda corta o larga se
  ajusta con el uso.
- **Deshacer** vuelve a la última vez que le tocaba a Juan (su jugada y la
  respuesta juntas). Cambiar de color con la partida empezada sigue desde
  ahí: si ahora le toca al motor, juega. Un turno del motor que quedó viejo
  (deshacer, de nuevo, color) se tira: `PENSANDO` numera los turnos, y antes
  de un `go` nuevo se manda `stop` y se espera el anterior, porque si no el
  `bestmove` viejo le contestaba al pedido nuevo.
- **La coronación va siempre a dama** hasta la v1.67; desde la v1.68 Juan
  elige la pieza (abajo, v1.68). Sin arrastre: solo tocar y tocar (el arrastre de la Partida vive atado a
  `#tablero`).
- **El historial**: al abrir con el link, la entrada de abajo queda sin el
  `#fen` y la de la posición lo lleva (recargar la reabre; "‹" y el atrás
  del celu vuelven al inicio). Si el link cambia con la app abierta
  (`hashchange`), el navegador ya creó la entrada y atrás pasa por las
  posiciones anteriores: **se acepta**, es como andan los links con `#` y
  pasa solo si se pega otro link con la app abierta.
- `#zonaEstado` (el progreso del mes) no se ve en esta pantalla.
Verificado con Playwright y Stockfish de verdad, a 386: abre en el nivel del
link, marca destinos, contesta (1. Rh4 Ke6), deshace, con negras el motor
mueve primero, el mate ("Jaque mate: ganaste") y el link roto. Las capturas
del celu de `mirar` son las mismas al byte salvo la versión al pie y la
barra de progreso de `mes-varias` (4 px, tomada a mitad de su animación).

**v1.0.10, Buscar responde aunque la app no haya arrancado** (revisor de
UX, v1.0.9; Arreglos, adelantado porque la prevención pendiente del mono
pedía hacerlo junto). Con mala señal el módulo tarda ~10 s y el inicio ya se
ve listo, pero los botones los engancha el módulo: tocar Buscar no hacía
nada y no avisaba. Ahora el script clásico (`src/registro.js`) escucha los
clics mientras no hay `MODULO_OK` y el renglón del estado lo dice. Solo
**Buscar con un nombre escrito** se guarda (`window.TOQUE_PENDIENTE`) y avisa
"La app todavía está arrancando: busco apenas esté."; el módulo lo corre al
final de su arranque (`src/gestos.js`, después del usuario guardado) y, si
el usuario guardado ya largó la búsqueda, Buscar está apagado y no se repite.
Cualquier otro botón del módulo avisa "…probá de nuevo en un momento." y no
se repite: la primera vuelta repetía todo y el revisor de UX la frenó (la
tuerca y el PGN se abrían solos 10 s después, con el foco robado al campo; y
los botones del registro, que ya andan desde el script clásico, se
repetían: dos descargas y un `alert` del portapapeles). Esos (#panelLog) no
se tocan. La segunda vuelta del revisor sumó dos casos: con un error de
verdad (el temporizador de 6 s ve un archivo roto, o ya hubo `hubo-error`)
el aviso pasa a "La app no pudo arrancar: recargá la página." y se olvida el
toque guardado —antes quedaba prometiendo buscar al lado del cartel rojo—; y
con usuario guardado, el nombre escrito antes de arrancar le gana al
guardado (el campo arranca vacío: el guardado lo pone el módulo). El texto evita "Cargando…", que el mono vigila con plazo. `#diag` sigue escondido en modo
simple: el aviso va en `#estado`, que es lo que Juan ve. Verificado con
chess.js demorado 5 s a 386 y 412: el aviso entra en un renglón y, al
arrancar, sale el pedido a chess.com. La regla 6bis del mono nació en rojo
con la v1.0.9 y quedó verde; y una prueba de unidad.

**v1.0.9, sin cartel rojo falso con mala señal** (revisor de código, 25-nov;
Arreglos). El temporizador de 6 s del script clásico (`src/registro.js`),
si el módulo no había arrancado, pedía los tres archivos y llamaba a
`mostrarError` **aunque respondieran 200**: con la red lenta (a 200 kbps el
módulo arranca a los 10,7 s) salía la caja roja de errores, también en modo
simple, y no se borraba al arrancar. Además bajaba `aperturas.json` entero
(942 KB) compitiéndole al módulo. Ahora: la línea dice "el módulo tarda…"
(y "no arrancó" si ya hubo un error de verdad o un archivo falla), los
archivos se piden con `HEAD`, y el cartel sale solo si uno no responde, no
es 2xx o viene con otro tipo (javascript/json); lo que responde bien va al
registro con `LOG.add("!")`; y si el módulo arranca mientras se prueban,
nada de eso pisa "listo" (guarda que pidió el revisor de UX). En modo simple
la línea `#diag` no se ve (`.solo-dev`): Juan ve la pantalla limpia, sin
falsa alarma; el "tarda…" es para el modo dev. Verificado con Playwright: con `chess.js`
demorado 7 s, sin caja ni `hubo-error` y la línea pasa a "listo" (la v1.0.8
mostraba la caja con "responde 200"); con `chess.js` en 404, la caja sale y
nombra el archivo. La regla 11 del mono, que nació en rojo con la semilla 1,
quedó verde; y una prueba de unidad.

**v1.0.6, la pareja de alfiles no se dice a mitad de un cambio** (revisor
de ajedrez, pasada del 22-nov; Arreglos). En
`r1bqk2r/ppp1nppp/3p1b2/3P2B1/2B1R3/5N2/PP3PPP/R2Q2K1 b`, Bxg5 decía "Te
quedás con la pareja de alfiles", y sigue Nxg5: uno y uno. `hayPareja` mira
una sola posición; ahora se recorren mis alfiles y `seLaLlevan(fen, sq,
estricto)` pregunta si el rival tiene una captura ahí que no pierda en el
cambio (lo comido menos lo que el otro recupera con `cambioEn`; la que
entrega la dama no cuenta). Para el alfil de la casilla de llegada alcanza
un cambio parejo (≥ 0: Bxg5 Nxg5); para los otros tiene que ganar (> 0),
porque un cambio parejo que ya se podía es elección del rival (6.Qxd4 de
partida-doble, con Nxc4 Qxc4 posible desde antes, sigue diciendo la pareja).
El revisor de ajedrez frenó la primera vuelta, que miraba solo el alfil que
comió: Nxc4 en `r1bqk1nr/pppp1ppp/8/2b1n3/2BPP3/8/PPP2PPP/RNBQK2R b` decía la
pareja y sigue dxc5. Defendido por un peón y atacado solo por la dama, sí se
dice (Qxc5 bxc5 pierde la dama). `npm run frases`: de 2.312 legales cambian
Bxg5 y Nxc4, que quedan sin frase.

**v1.0.5, fuera el CSS muerto de la fila de Girar** (revisor de código,
18-nov; tercer paso de la limpieza antes de partir, etapa 2). Se fueron
`.soloAncho` (nadie la lleva desde la v0.160: era el dial de la lista),
`.acciones > button.prendido` (el estado prendido de "Siempre la mejor", que
pasó a ser el cuadrito Mejor en la v0.117), el `:not(.revcab)` de la carga
(`.revcab` se fue antes) y la segunda declaración de `.acciones`, que se
juntó con la primera (`display: none` y la grilla en una sola regla). Los
comentarios de la fila ya no hablan de "Siempre la mejor". La regla de
`max-width: 359px` que esconde el ícono de Girar se queda. Las dos pruebas
que buscaban `.colLista, .soloAncho { display: none; }` buscan
`.colLista { display: none; }`. No cambia nada que se vea: las capturas salen
iguales al byte salvo las que muestran la versión (recortadas y comparadas:
solo el número) y `mes-varias`/`ancho-mes-varias`, el ruido conocido de la
barra de carga.

**v1.0.4, "Salva" dice cómo** (Juan, 20-nov, sobre la v0.178.1; Arreglos).
Toda pieza que dejaba de estar en peligro sin moverse salía "Salva tu X de Y,
que estaba sin defender", aunque siguiera atacada y el rival pudiera
cambiarla: Bh6 en `r1b1k1nr/pppp1pQp/2n2q2/8/2B1P3/8/PPP2PPP/RNB1K2R w` cuida
la dama de g7, pero Qxg7 Bxg7 cambia damas. Ahora `observarJugada` le pone a
cada salvada `como`: **"saca"** (se fue: "Saca…", como antes), **"tapa"** (la
pieza movida quedó en medio de un alfil, torre o dama que la atacaba: "Tapa
el ataque a tu peón de a4."), **"defiende"** (sigue atacada pero ya no corre
peligro: la jugada le dio una defensa, directa o destapada: "Defiende tu dama
de g7, que estaba sola.", "solo" para peón, caballo y alfil) o null (ya nadie
la ataca porque se comió o se clavó al atacante: ahí "Salva" es cierto). Tapar
va antes que defender, porque la que se interpone suele cuidarla también. Con
"a tiro de" la cola sigue siendo esa. El revisor de ajedrez frenó la primera
vuelta, que decidía "defiende" por la pieza movida: Bxd4 (come al peón que
atacaba al caballo de e5, partida de prueba) decía "Defiende tu caballo", y
el enroque que salva la torre de h1 decía "Defiende tu torre de h1", con h1
vacía; y en la segunda, "defiende" con "a tiro de" (cxd4 en
`4k3/8/3p4/2p1n3/3P4/8/7Q/4K3 b`, que come al peón atacante): con motivo
"menor" no hay "defiende", porque defender no saca del peligro. La torre del enroque cuenta ahora como que se fue (`hacia`, la marca va
en f1 o d1); antes ya decía "Salva" con la casilla mal. El caso de la v0.177 (Bb5 contra la dama de d7 y el peón de a4)
pasó a decir "Tapa el ataque a tu peón de a4", que es lo que hace.

**v1.0.3, fuera las marcas de la curva que no se usan** (revisor de código,
18-nov; segundo paso de la limpieza antes de partir, etapa 2). Desde la
v0.160 la curva marca siempre con el punto chico, y `dibujarCurva` seguía
sabiendo el punto con aro y la raya: se fueron `MARCAS_CURVA`, `MARCA_CURVA`,
la rama de la raya, el aro y el parámetro `forma`. `MARGEN_MARCA` pasa a ser
un número (7). Las pruebas que usaban la raya como límite se reescribieron
sobre el punto. No cambia nada que se vea: las capturas con curva salen
iguales al byte; difieren las que muestran la versión, `encadenadas` (ruido
conocido) y `mes-varias`/`ancho-mes-varias`, donde la barra de carga del Mes
sale en otro punto según cuándo cae la foto (también ruido: la misma barra a
mitad de camino, comparada píxel a píxel).

**v1.0.2, la cuenta del cambio ve lo que deja la pieza que come** (Juan,
20-nov, sobre la v0.178.1; Arreglos). `cambioEn` miraba solo la casilla: en
`r1b1k1nr/pppp1pQp/2n2q2/8/2B1P3/8/PPP2PPP/RNB1K2R w`, Bh6 Nxh6 daba "pierdo
el alfil", pero el caballo de g8 cuidaba la dama de f6 y sigue Qxf6 (igual
Bxf7+ Qxf7 Qxh8). Ahora, en la **primera** captura —la del rival sobre la
pieza que se movió— el que movió puede recapturar o cobrar lo que esa captura
dejó colgado (`loQueDeja`, junto a `cambioEn`), y se prueban todas las
capturas, no solo la más barata. "Colgado por esa captura" se mide contra la
misma posición con la pieza que comió de vuelta en su casilla: dar vuelta el
turno de la posición de antes (como `destapaLaDama`) fallaba con jaque, porque
el rey en jaque no podía recapturar en la cuenta. Lo que se cobra afuera va
entre las piezas del rival de la frase (`cobra`): Ne5 Nxe5 cxd4 es "tu caballo
por un peón". **Solo en la primera captura, a propósito**: mirarlo en cada
recaptura sumaba pérdidas que la línea no nombra (Na3 Bxa3 bxa3 dxc3 salía
"tu caballo por un alfil", un cambio parejo que perdía un peón) y costaba
diez veces más. Así cuesta ~1,3 ms más por jugada (medido sobre las 3.634
jugadas legales de las posiciones de las PGN de prueba: 2,8 contra 1,5 ms) y
cambia 6 de ellas, todas a la baja (Bh6, Bxf7+, Bf4 en esa posición; Ba3
porque bxa3 deja Nxc3; dos que pierden un peón y no una pieza). Con eso,
lo que pedía el ítem: el cambio sin nada del rival vuelve a decir "queda
comible" (la v0.178.1 lo callaba) y el corte baja de dos peones a uno.
Exd5 en `4qk2/8/4p3/3Q4/8/8/8/4R1K1 b` pasa de 9 a 5: destapa la e (Rxe8+
Kxe8), y la cuenta da lo neto. Dos correcciones del revisor de ajedrez antes de salir:
lo cobrado afuera se nombra solo si es la pieza **entera** (si con la pieza
en su casilla ahí ya se ganaba algo, suma la diferencia y no se nombra: Ng5
Nxg5 con bxc3 posible desde antes decía "tu caballo por un alfil", un cambio
parejo), y **con un solo peón la frase sale solo si la mejor del motor para
el rival (`mejorRival`) come en esa casilla** (`cambioDice`): recorriendo
todas las legales de las PGN, en 7 de 16 posiciones el corte de 1 señalaba un
peón cuando lo que se perdía era otra cosa (g4 con la dama colgada en d7; d5
donde comer es un error por Bb4+). Desde dos peones, como antes.

**v1.0.1, fuera los restos de "la lista adentro"** (revisor de código,
18-nov; primer paso de la limpieza antes de partir, etapa 2). Desde la v0.160
ninguna forma del dial pide la variante adentro de la tarjeta, y quedaba lo
que la dibujaba: `tiraDeLaVariante()`, `<div id="pLinea">` con su fila
`linea` en la grilla de `#prueba` (gap 0, así que no medía nada), el CSS
`.vlinea`/`.vj` y el campo `reemplaza` de `FORMAS_PRUEBA`, siempre `true`: la
tarjeta real se esconde con cualquier prueba abierta, sin preguntar la forma.
No cambia nada que se vea: capturas del celu y de la compu iguales al byte,
salvo la versión. La prueba que protegía el renglón muerto ahora pide que la
tarjeta no tenga lista adentro.

**v1.0, cierre de la etapa 1** (22-nov-2026; Juan decidió el número el
20-nov). No cambia nada que se vea salvo el número: es la v0.182.2 con la
pasada del revisor de UX sobre la app entera, celu (412 y 386) y PC (1280 y
1500), como la de la v0.104. No encontró nada pegado, cortado, encimado ni
que desborde (a 386 el ancho de la página es el de la pantalla, en la Partida
y en el Mes). Lo que marcó como retoque fue a Relleno: la precisión del Mes
con un decimal en el cuadro ("84.6") y entera en la fila ("85"), "Mediana"
sin decir de qué, el fundido de la lista de la compu solo abajo, la fila del
Mes estirada a 640 en la compu y el renglón técnico de la cabecera del Mes.
Desde acá la hoja de ruta sigue con la etapa 2 (partir `index.html`).

**v0.182.2, [PC] el cuadrito Mejor ya no corta "la juga…"** (revisor,
v0.150). A 1000 de ancho el valor queda 1 px corto (62 contra 61, medido).
Si "la jugada" no entra (`scrollWidth > clientWidth`), dice "esta"; donde
entra —el celu a 386 y 412, la compu desde ~1010— sigue "la jugada", que es
también como lo marcan las tres mejores. Se decide al pintar: agrandar la
ventana no lo cambia hasta la jugada siguiente.

**v0.182.1, [PC] el orden de Tab de la Partida** (revisor, v0.153). Con el
HTML del celu el Tab saltaba volver → tuerca → Girar (abajo) → las tres
mejores → lista → "‹ ›" → Mejor (arriba). Como en la compu cada hijo de
`#zonaRevision` tiene `grid-row`/`grid-column` fijos, `ordenDeTab(compu)`
(desde `ubicarGirar`) los reordena en el HTML sin mover un píxel: `.pabajo`
(Mejor) detrás de `.tarjetas` y `.pmedio` (tablero y Girar) al final; en el
celu vuelve al orden de siempre (parriba, tarjetas, pmedio, colLista, curva,
pabajo). `#alts`, cuando baja debajo de la curva, va detrás de `.pabajo` y
no de la curva. Queda: volver, tuerca, Mejor, las tres mejores, lista,
"‹ ›", Girar (`mirar` lo recorre: "orden de tab"). Capturas de PC y de celu
iguales al byte, salvo la versión. **Ojo si se suma un hijo a
`#zonaRevision`**: en la compu tiene que llevar lugar fijo en la grilla, o el
orden del HTML lo mueve.

**v0.182, los bordes de la tira con variante** (revisor, v0.160; celu).
Con la variante en la tira, junto a "‹" asomaba un pedazo de la jugada
anterior (un "5" del "15.") y la última probada quedaba pegada a "›". Dos
cosas, solo con `.conVariante`: un hueco de 24 al final (`::after`, el que
la compu tenía desde la v0.171, ahora para los dos) y `centrarTira()` corre
el borde izquierdo al de la jugada que quedaba cortada —para el lado que
deje a la elegida entera fuera de los desvanecidos—; al final de la tira,
donde el scroll no da, estira ese hueco lo que falta (`--colaVar`, menos de
una jugada). Sin variante la tira centra como siempre: las capturas del celu
sin variante salen iguales al byte. `mirar` lo mide ("tira con variante":
sin cortada, aire ≥ 24).

**v0.181, [PC] pensando, tres filas fantasma** (Juan, sobre la variante A
de la v0.180). Mientras el motor busca las tres mejores, en vez del botón
deshabilitado con "Pensando…" van tres filas tenues (números y barras del
color de las líneas, `.alt.fant`) en el mismo renglón que las de verdad: el
número les da el alto, así que caen al píxel donde después entran las
jugadas (753/784/814 a 1000×900, las tres de 31). Para la caja sin pedir se
había descartado (promete algo que no viene); en la carga sí viene. Para el
lector de pantalla, un `role="status"` con "Pensando…".

**v0.180.1, la clavada contra la dama** (revisor de ajedrez, v0.178;
Arreglos). chess.js solo frena la pieza clavada contra el rey, así que
`cambioEn` y `quedaComible` contaban como buena una captura que deja la dama
propia a tiro. `destapaLaDama(fen, m)` dice si la jugada deja la dama a tiro de
algo que no es una dama y antes no la atacaba (se compara con el turno dado
vuelta; la dama que se mueve sola no entra, su riesgo ya lo cuenta el cambio).
Las dos funciones la filtran en cada paso con `entregaLaDama`, que **le
cobra la dama en vez de descartar**: la captura no cuenta solo si lo que come,
más la pieza que cuesta comer la dama si está defendida, no llega a 9. Lo
marcó el revisor de ajedrez en la primera vuelta: descartar toda captura que
destapa la dama callaba Qd5?? en `4qk2/8/4p3/8/8/3Q4/8/4R1K1 w` (exd5 Rxe8+
Kxe8 deja al negro una torre arriba). El jaque no se filtra: con jaque el
rival no puede comer la dama. Dos efectos, verificados con
chess.js: "queda comible" deja de salir cuando la única captura del rival le
entrega la dama (`4q1k1/8/4p3/3N4/8/8/8/4R1K1 b`, exd5 y Rxe8+), y la
recaptura clavada ya no salva la pieza (`4r1k1/8/8/6p1/5N2/4P3/8/4Q1K1 b`,
gxf4: neto 3 y no 2). No se buscó un caso con motor que llegara a la tarjeta
(la frase pide pérdida ≥ 0,5): el arreglo era corto y `quedaComible` llega sin
corte a la fila "Dejé comible la pieza que moví" del Mes, donde el falso
positivo sí contaba.

**v0.180, [PC] las tres mejores debajo de la curva, sin caja** (Juan,
17-nov, y revisor, v0.151; etapa 1). Sin pedirlas eran ~115 px de tarjeta con
un rótulo y un botón suelto: se leía como un hueco. Cuatro variantes dibujadas
sobre la app a 1000×900: hoy; tres filas fantasma en tenue con el botón en la
cabecera (descartada: es un esqueleto de carga, dice "ya viene algo" cuando no
viene nada); sin caja; y "lo que ya se sabe" —la mejor y la jugada con sus
evaluaciones, que salen del análisis sin motor, y "Ver las otras dos"—
(descartada: repite el cuadrito Mejor y la zona cambia de forma según la
jugada, la regla de la v0.172). El revisor eligió **sin caja**: el lugar se lee
como el final de la columna y no como una tarjeta que espera. Sin caja también
pedidas. Medido: rótulo y botón al píxel con el borde de la curva (77 a
1000×900), 12 de margen + 139 de alto = los 151 de antes (el `padding-bottom`
de `.altsAbajo` no cambia), el contenedor termina en la línea de "‹ ›" y nada
salta entre vacía, pensando y pedidas. Las filas llevan `margin: 0 -4px` para
que el número caiga al borde del rótulo sin perder el relleno del hover.
**"Pensando…" pasó al botón** (en las dos disposiciones): deshabilitado y con
el mismo alto, en vez de una nota en la lista que hacía saltar la cabecera.
Celu idéntico byte a byte salvo la versión.

**v0.179, [PC] el fundido al pie de la lista** (lavado de cara del revisor,
v0.149; etapa 1). A 1600×900 la lista de jugadas se cortaba a mitad de una
fila (asomaba la 14). Cuatro variantes dibujadas sobre la app: hoy; un
fundido; la caja a filas enteras (parecía que la partida terminaba ahí, y
"‹ ›" dejaba de terminar a la altura de la curva); un pie "▾ 7 jugadas más"
(texto que cambia al scrollear y le come una fila). El revisor eligió el
fundido con ajustes: 32 px (menos de una fila), solo abajo, sin transición,
sin atajar clics, y fuera cuando ya no queda lista abajo. `marcarMas()` pone
`.hayMas` en `#jugadas` (al pintar, al scrollear y con un `ResizeObserver`), y
el CSS vive en la media query de la compu (`.lateral .jugadas.hayMas::after`,
sticky). El auto-scroll de `pintarRevision` deja la elegida 32 por encima del
borde. **El alto del fundido depende de cuánto asoma** (segunda vuelta del
revisor): como el auto-scroll alinea arriba a renglón entero, abajo asoma
siempre el resto de dividir la caja por la fila; a 1600×900 eran 13 px, que
caían en lo más tapado del degradé y la lista se leía terminada. `fundidoDe()`
da 32, o lo que asoma más una fila entera si asoman menos de 20 (49 a
1600×900: la última fila entera queda fantasma; con +20 no se notaba, el texto
cae donde el degradé casi no tapa), y lo deja en `--fundido`; el auto-scroll
usa el mismo número. Medido a 1600×900, 1366×768 y 1000×900: la elegida queda a 39–62 del
fondo (a 1600, desde 49), nunca bajo el fundido. Celu byte a byte.

**v0.178.4, el peón coronado** (Juan, 20-nov, de Arreglos). Con c8=Q Rxc8
(`3r3k/2P5/8/8/8/8/8/6K1 w`) la tarjeta decía "Tu peón queda comible en c8.
Coronás: el peón vuelve como dama.": un peón que ya no está y una coronación
que se pierde. Ahora `explicarJugada` nombra la pieza que coronó como **"tu
peón coronado"** (o "el peón coronado") y calla "Coronás" cuando la pieza
movida cuelga (`cuelga`, la misma regla que calla la clavada de la que cuelga,
v0.163) o cuando tiene defensa pero la recaptura no conviene y se pierde el
peón: `observarJugada` da `coronaPerdida` (neto de `cambioEn` menos lo que
ganó la coronación ≥ 1; c8=Q Rbxc8 Qxc8 Rxc8 en `1r1r3k/2P5/8/8/8/8/2Q5/6K1
w`). "Pierde material en el cambio" no aplica a una coronación: al descontar
lo coronado, `pierde` no pasa de 1 y no llega al corte de 2 (revisor de
ajedrez). Y la subcoronación vuelve como lo que se eligió ("el peón vuelve
como caballo"; antes decía dama siempre). El ayudante `mirar` de las pruebas
ahora pasa la coronación.

**v0.178.3, el mono, y el botón del mes anterior** (Juan, 21-nov). Llegó
`pruebas/mono.mjs` (§2, "El cuarto chequeo"). En su primera pasada sobre la
versión de hoy encontró que `cargarMes` dejaba a la vista el botón del mes que
se iba ("faltan 12" sobre "Cargando…"), y tocarlo analizaba las partidas
viejas: ahora llama a `pintarBotonMes()` apenas pone `ESCANEADO = false`.

**v0.178.2, Parar para de verdad, y el conteo es de las que faltan** (Juan,
20-nov). Dos cosas del mes. (1) Tras Parar, la barra y "Analizando 1 de 40"
volvían con el botón ya a la vista: `Promise.all` de `repartir` corta con el
primer "cancelado", pero los otros motores terminaban su posición y seguían
llamando a `onProg` después de `ocupado(false)`. Ahora `repartir` tiene un
`roto`: con el primer error nadie más avisa ni toma posiciones nuevas. Vale
para la partida suelta también. (2) `correrMes` contaba sobre todas las del
tramo ("1 de 40") cuando el botón decía "faltan 8"; ahora cuenta y mueve la
barra solo con las que no están en `PREC`, y las de la caché pasan calladas.
Si no falta ninguna (estadísticas desde la caché), cuenta todo como antes.

**v0.178.1, el cambio sin nada del rival no se dice** (Juan, 20-nov). La
v0.178 decía "queda comible" cuando del rival no se iba nada en el cambio, y
era engañoso: en `r1b1k1nr/pppp1pQp/2n2q2/8/2B1P3/8/PPP2PPP/RNB1K2R w`, Bh6
Nxh6 Qxh8+, el caballo que come cuidaba la torre. Ahora ese caso calla, como
antes de la v0.178. **Medido con Stockfish** sobre las jugadas legales de las
117 posiciones de las PGN de prueba que `cambioEn` marca como pérdida (123):
con cuenta 1, el motor dice que casi no pierde (<0,5) en 2 de 20; con 2, en 1
de 36; con 3+, en 0 de 67. Las fallas son tres: gambitos (el peón se pierde
pero hay desarrollo; los dos de "1", que igual frena el corte de 0,5 del
motor), **la pieza que recaptura cuidaba otra cosa** (Bh6, y Bxf7+ Qxf7
Qxh8+), y que todo ya estaba perdido (Qa6, cuenta 6, motor 2,4). El corte de
dos peones casi no cambia nada; lo que falla es lo segundo, y va a Arreglos.
Para medir así: el motor corre en node copiando `stockfish-18-lite-single.js`
a un `.cjs` con su `.wasm` al lado (el repo es `type: module`).

**v0.178, lo que se pierde en el cambio, y el jaque que inventaba clavadas**
(revisor de ajedrez, v0.163; tarea nocturna del 20-nov).
- **El ítem "con jaque la tarjeta no ve nada" no era un error.** En
  `7k/8/4qr2/8/3Bn3/8/8/4Q1K1 w`, Bxf6+ calla la clavada del caballo de e4
  porque **ya estaba**: con el rey en h8 la torre de f6 estaba clavada por el
  alfil de d4 y no defendía la dama (Nf2 Qxe6 y no hay recaptura; con el rey
  en g8, sí: Rxe6). Un jaque que crea la clavada (Nxf7+ en
  `7k/5p2/4q3/6N1/4n3/8/8/4Q1K1 w`) la ve igual. Queda una prueba.
- **Pero el jaque sí rompía otra cosa**, y lo encontró el revisor al
  verificar: el filtro de la v0.163 ("la clavada que puede comerse al que
  clava no se dice") miraba las jugadas legales del rival, y en jaque esa
  captura no es legal ahora. Salían clavadas falsas: Ne7+ en
  `6k1/8/4b3/3N4/8/1B6/8/6K1 w` decía "Clava el alfil de e6", que come al de
  b3. Es el error de la v0.133 con las colgadas otra vez. Ahora es geometría:
  `puedeComer` en `observarJugada`, con `atacantesDe` (que ya sabe que una
  pieza clavada contra su rey solo come sobre su línea).
- **"Pierde material en el cambio" es un mecanismo.** `quedaComible` pregunta
  si hay recaptura; con Qe1 Rxe1 Kxe1 la hay, así que la tarjeta de un grave
  decía "Toma la columna abierta e.". `cambioEn(fen, sq)` (geometría, junto a
  `quedaComible`) hace el cambio estático: se come siempre con la más barata
  —el rey último—, cada lado puede parar, y la legalidad la pone chess.js.
  `observarJugada` da `cambio: { pierde, mias, suyas }` cuando la pieza movida
  pierde **dos peones netos o más** contando lo que comió y lo que ganó la
  coronación (menos es ruido: un alfil por un caballo; y d8=Q+ Rxd8 Rxd8+ da
  un peón y gana una torre, no "tu dama por una torre", revisor). Al paso no lo
  ve (la captura cae en otra casilla): se pierden casos, no se miente. La frase, después de "queda comible" y antes de "la
  captura iba con otra": "Pierde material en el cambio: tu dama por una
  torre."; si del rival no se va nada, dice "queda comible" (Qd5 cxd5, donde
  recapturar pierde más). Con este mecanismo, igual que con "queda comible",
  no se dice lo que la pieza logra (la columna, la clavada desde ahí).
- **"La mejor marcada Error"** ya estaba hecho desde la v0.134 y seguía en la
  hoja: se tachó.

**v0.177.1, juntar "todo" no suelta el análisis que corre** (revisor,
v0.109; estaba en Arreglos). `juntarTodo` hacía su propio
`ocupado(true/false)`: elegir "Todo" o mover el dial de mate a mitad del
análisis del mes escondía "Detener", prendía los botones y hacía parpadear la
barra. Ahora, si `OCUPADO` ya estaba, no lo toca (el barrido no toca el motor
y convive). Y otro mes en `#fuente` lanzaba un segundo análisis encima: el
`<optgroup>` de los meses queda `disabled` mientras se trabaja (lo pone
`ocupado` y lo repite `pintarFuente`, que rearma el selector), "Todo" sigue
elegible, y el `onchange` se ataja igual por si acaso. Probado solo con la
prueba estática: con la API falsa el mes se analiza instantáneo y no hay
ventana para tocar.

**v0.177, dos frases y un veredicto** (revisor de ajedrez, v0.163 y v0.168).
- **Un mate es un mate**: con dos mates en 1, el que no elegía el motor salía
  "Excelente" con pérdida 0 (Ra8# en `6k1/5ppp/8/8/8/8/5PPP/R2R2K1 w`, con
  Rd8# del motor). En `derivarFilas`, `esMejor` también es verdadero si había
  mate en 1 (`evs[i].mate === 1`) y la jugada lo da; chess.js solo se
  pregunta en ese caso, así que el barrido no paga nada. Las partidas ya
  analizadas se corrigen solas: la categoría se deriva al pintar. El cuadrito
  Mejor sigue mostrando la del motor.
- **La que gana más va primero**: en `4k3/3q4/8/8/P7/8/8/4KB2 w`, Bb5 decía
  "Salva tu peón de a4" antes que "Clava la dama de d7 contra el rey". Las
  frases fuertes que atrapan o clavan llevan el valor de la pieza (un `Map`
  aparte, `vale`, para no cambiar la forma de la frase), y si la del ataque o
  la posicional vale más que lo salvado, lo salvado va después de las dos.

**v0.176, el libro baja en paralelo, y cómo se buscan los saltos** (Juan,
20-nov: *"¿hay algo más en la app que salte con el tiempo y no tenga
aviso?"*).
- **Cómo se buscó, para repetirlo**: un `PerformanceObserver` de
  `layout-shift` en un `addInitScript`, con el mes de prueba copiado a 12
  partidas (3 analizadas), `aperturas.json` demorado 1,5 s y el JSON del mes
  1,2 s con `pg.route`. Recorrido: arranque con usuario guardado, tocar
  Estadísticas, volver, abrir una analizada, abrir una sin analizar, cambiar
  de mes. Cada salto viene con el elemento que se movió y si hubo un toque
  en los 500 ms anteriores (`hadRecentInput`). Es una maqueta: no se
  commitea.
- **Lo que salió**: después de un toque, solo 8 px de la tarjeta cuando
  desaparece el botón del mes (corre algo y la barra lo dice). Sin toque,
  solo el "Cargando…" que se va cuando llega la lista, que no corre nada que
  se esté leyendo. Pero **la lista esperaba al libro**: desde la v0.175 la
  precisión lo necesita, y se pedía recién al terminar de bajar el mes.
- **`buscar` arranca `cargarLibro()` sin esperarlo**, en paralelo con las
  partidas, y `cargarLibro` guarda la promesa (`LIBRO_PEDIDO`) para que quien
  llegue mientras baja no lo pida de nuevo. Con las demoras de arriba, la
  lista sale a los **1,6 s en vez de 2,8**.

**v0.175, la lista del inicio sale de una vez** (Juan, 20-nov, con dos
capturas: *"arranca con la 1, y después de unos segundos pasa a la 2. Sin
nada que avise nada"*). Al cargar el mes la lista salía pelada —sin "sin
analizar" ni "prec."— y unos segundos después aparecían arriba "Analizar el
mes · faltan N" y la tarjeta de Estadísticas, empujándola.
- **La causa era `marcarAnalizadas`**: para sacar tu precisión rehacía cada
  partida guardada con `derivarFilas` entero —colgadas, capturas,
  sacrificios: chess.js en cada jugada—. Medido en PC (Chromium headless,
  partida de prueba de 36 jugadas): **~63 ms por partida, 2 s con 32**; en el
  celu, varias veces eso.
- **`precisionesRapidas(fens, evs, libro)`**, en el bloque de análisis al
  lado de `derivarFilas`: filas mínimas (`turno`, `cat` "libro" o vacío,
  `precision`), que es todo lo que leen `precisionMedia` y
  `filasDelUsuario`. La caída sale de `caidaDe`, que ahora usan las dos, y
  `cat === "libro"` equivale a `esLibro` porque `categorizar` lo devuelve
  primero. Una prueba compara las dos cuentas por lado, con libro y un mate.
  Medido igual: **32 partidas en ~2 ms**; queda `prepararPartida` (~3 ms por
  partida en PC, ~100 ms las 32) y el libro, que se baja una vez.
- **La lista se pinta una sola vez, después de mirar la caché** (`cargarMes`
  ya no llama `pintarFilas` antes de `marcarAnalizadas`): el renglón del
  recuento sale enseguida, y el "Cargando…" dura un instante más en lugar de
  que la lista salte. Ninguna foto lo muestra (es un tiempo, no una forma).

**v0.174, la precisión sin las jugadas de libro** (revisor de ajedrez,
v0.172; Juan, 20-nov: *"no sé, lo que vos digas"*). La precisión de una
partida promediaba todas las jugadas propias, las de libro incluidas (que
salen a ~100 porque no pierden nada), y las tablas del Mes ya las sacaban
para la tasa de la mejor (`fueraDeLibro`): inflaba las partidas cortas y dos
lugares contaban distinto. Ahora una sola cuenta, `precisionMedia(fs)` (en
el bloque de análisis, al lado de `precisionJugada`, para que la prueben),
promedia las de `cat !== "libro"` y devuelve `null` si no queda ninguna. La
usan **los cuatro lugares que promediaban**: `precisionDe` (inicio, lista y
titular de la lista del Mes, y lo que sale de la caché en
`marcarAnalizadas`), la cabecera del Mes, el Resumen de la Partida (los dos
jugadores, celu y compu) y el banco de configuraciones. Una prueba cuenta que
la suma de precisiones aparezca **una sola vez** en `index.html`.
- **Una partida que no salió del libro** no dice 0 ni NaN: en la fila del
  inicio y del Mes va `SOLO_LIBRO` ("solo libro", en el lugar de "prec. 89",
  como "sin analizar"); en la cabecera del Mes, lo mismo en el cuadro; en el
  Resumen, una raya grande y "no salió del libro" en el renglón de la
  mediana ("sin jugadas" si el lado no tiene ninguna, que antes decía 0.0).
  `precisionDe` distingue: `null` es "no jugaste vos" ("analizada"), la
  cadena es "jugaste y no saliste del libro".
- **La mediana de la pérdida acompaña** (`medianaFuera`, los dos revisores):
  van en la misma caja como dos medidas de las mismas jugadas, y las de libro
  pierden ~0 y la achataban igual (en la partida de prueba, 14 de libro sobre
  18). Sin jugadas fuera del libro, en el Mes va "—". "Jugadas" sigue
  contando todas: es un recuento, no una medida. Las tasas de malas siguen
  sobre todas (una de libro puede ser mala: `textoDesglose` las nombra);
  quedó como duda para Juan.
- **A prueba con Juan** (20-nov: *"no sé si me copa dejar afuera las jugadas
  de libro. Pero por ahora dejalo así"*). Si se da vuelta, alcanza con que
  `fueraDelLibro` devuelva todas: las dos cuentas y la prueba pasan por ahí.
- "solo libro" y la raya de la cabecera del Mes van con `.sinDato` (tenue,
  peso 400), como Pensó sin reloj: no son el dato (revisor de UX).
- Las leyendas del Resumen y del detalle del Mes lo dicen: *"La precisión y
  la mediana no cuentan las jugadas de libro."*
- En la comparación del celu cambian las del número de versión, `inicio`,
  `mes`, `mes-seccion` y la franja del Resumen al pie de las `revision-*` y
  `prueba-*`. `encadenadas` también, pero es una foto a mitad del cálculo
  que varía por tiempos.
- Los números de precisión de partidas viejas cambian (bajan unos puntos en
  las que tenían muchas de libro): es la versión menor.

**v0.173, la v0.172 vuelve atrás** (Juan, 20-nov: *"no es un dato que use
nunca, honestamente, pero me parece una banda cambiar toda esa parte de la UI
cuando es apertura"*). En una jugada de libro los cuadritos vuelven a ser los
de siempre —Mejor, Pérdida, Caída, Pensó—, con los números. Se sacaron la
clase `.enLibro`, su CSS y `deLibro`; `#mLeyenda` queda solo para la inicial.
La regla que sale va a `DISENO.md` §2 y §3: una zona que está en toda la
partida no cambia de forma por el tipo de jugada por una contradicción leve
con un dato que casi no se mira. Lo de la precisión con las de libro (abajo)
sigue en pie como duda aparte.

**v0.172, los cuadritos en una jugada de libro** (lavado de cara del
revisor, v0.148; celu y PC). La tarjeta decía "5. d4 — Libro" y ya no
hablaba el motor, pero la fila de abajo seguía con Pérdida "1.20" y Caída
"11.0 pt": la misma contradicción un piso más abajo. Ahora, en una de libro
(`deLibro`, también la probada si es de libro), **Mejor y Pensó quedan** y
en lugar de Pérdida y Caída va la leyenda de la inicial (`#mLeyenda`, la de
la v0.131, sin caja y en tenue) en dos columnas: *"De libro: es teoría."*. Clase `.enLibro` en `.metricas`; la leyenda va entre los dos con
`order`, porque en el HTML es la última.
- **Se dibujaron tres** y el revisor eligió esta: callar todo con "—" (tres
  rayas para descifrar: ¿no analizó?) y el dato apagado (en voz baja, sigue
  diciendo que perdió). Mejor queda porque qué prefería el motor es dato
  crudo que a veces interesa.
- **El texto de la maqueta era falso** y no entró: "no se le cuenta
  pérdida". La precisión de la partida (`precisionDe`) promediaba la de TODAS
  las jugadas propias, las de libro incluidas (hasta la v0.174, arriba). Tampoco quedó "es teoría, no se juzga" (que es lo
  que se construyó primero): se lee como que no mueve la precisión, y la
  mueve (revisores). Y en un renglón entra a 386, sin una palabra sola abajo.
- La fila mide 52 con y sin libro a 412, 386 y 1280 (el cuadrito normal,
  51,5): no salta nada al salir del libro. A 386 la leyenda entra en un
  renglón. Capturas del celu: cambian solo `revision-1` y
  `revision-arriba` (la franja de Pérdida y Caída) y las del número de
  versión.

**v0.171, [PC] la variante adentro de la planilla** (hoja de ruta, "probar
jugadas"; como lichess). Con la forma "la lista abajo" y la planilla de la
compu, la variante va **debajo del renglón de la jugada que reemplaza**
(`PRUEBA.desde0`), en un párrafo con sangría de 18, borde punteado y fondo
violeta al 6 %, y las jugadas corridas como texto ("5… Rb8 6. Bb5 Ra8 7.
Ba6") que envuelven si la línea es larga. `laVarianteEnLaPlanilla`, al lado
de `laVarianteEnLaTira` y con los mismos eslabones (símbolo en el color de su
categoría, jugada en `--inventada`, "…" la que está en la cola); cada una se
toca (`data-v`, `verDeLaVariante`). El número sale del FEN de arranque y no
de `R.filas`, porque se puede probar desde la posición final; y va atado a
su jugada (`.ata`, `nowrap`): al envolver, "8." quedaba solo al final del
renglón.
- **Se dibujaron cuatro** sobre la app a 1280×800 y el revisor eligió la del
  párrafo. Las otras: en renglones de planilla (repetía el "5" de la partida
  y con diez jugadas tapaba la planilla visible, ~270 px), cortar la planilla
  y plegar lo que seguía de la partida ("13 jugadas más", contradice que la
  planilla es la referencia de lo que pasó, y es el modo variante que espera
  a Juan) y apagar lo que siguió al 40 % (dice "esto no pasó", y pasó).
- **La variante sale de la tira del pie** en la compu (`varEnLista` /
  `varEnTira`): con las dos, la jugada elegida quedaba marcada en dos lugares
  a un palmo. La tira del pie se queda con "‹ ›" solos, igual que sin
  variante (`conVariante` sigue a `varEnTira`; corrección del revisor: mostrar
  la partida ahí era otra copia de la planilla), y los ‹ › recorren la variante. La planilla tampoco lleva el cierre
  mientras se prueba (la partida inventada no termina así), igual que la tira.
  En el celu nada cambia; con "sin la lista" tampoco (sigue sin lista).
- Medido con una variante de 4 y una de 14: la elegida queda a la vista
  adentro de la planilla, sin nada pegado (`espacios`); tocar la primera la
  elige; ‹ desde ella va al arranque, y Esc cierra y vuelve el cierre. Las
  capturas del celu, iguales al byte salvo el número de versión y
  `encadenadas`, que cambia entre dos corridas del mismo código (cuántas
  jugadas alcanza a evaluar el motor de mentira antes de la foto).
- Lo que el revisor dejó como lavado de cara (a la hoja de ruta): en la compu
  la variante se anuncia con tres recursos distintos (la tarjeta punteada,
  "En lugar de…" y la planilla); va con "la variante como modo", que espera a
  Juan.

**v0.170, el halo del dedo se desliza** (Juan, 18-nov, probándolo en el
celu: en seco *"se siente raro… es como un círculo que se mueve en
ortogonal… medio rígido, poco fluido"*). El halo sigue marcando la casilla
donde cae, pero llega a cada una deslizándose: `cx`/`cy` van por `style`
(no por atributo) para que los anime `.haloDedo`, con la corta de §1.8
(120 ms, `cubic-bezier(.2, 0, 0, 1)`), y arranca en la casilla de origen, así
el primer tramo también se desliza. Medido en la emulación: de g1 a f3 pasa
por (275, 304), (254, 261), (248, 249) y llega a (246, 246). Con
`prefers-reduced-motion` la regla global lo deja en 0 ms. Si sigue sin
convencer, la otra es que el halo siga al dedo exacto y la casilla se marque
aparte. `DISENO.md` §2 y §3.

**v0.169, arrastrar piezas con el dedo** (Juan, 18-nov: *"uhh esa estaría
buena"*). Hasta acá el arrastre de la v0.84 era solo con mouse y el dedo
jugaba con tocar y tocar. Ahora:
- **Si el gesto arranca sobre una pieza que puede mover, arrastra; si no,
  desliza** (propuesta del revisor). `dibujar` le pone `data-mueve` a la
  casilla de cada pieza con alguna jugada legal en la posición que se ve
  (un `new Chess(fen).moves()` por pintada), y el arrastre con el dedo solo
  agarra desde ahí. Desde cualquier otra casilla el dedo sigue deslizando
  jugadas y scrolleando la página. Umbral de 8 px con el dedo (4 con mouse).
- **Cómo se le saca el gesto al navegador**: un `touchstart` no pasivo hace
  `preventDefault` sobre una casilla `data-mueve` (salvo con el motor
  ocupado), que es lo que hacen los tableros de internet. Medido en la
  emulación táctil de Chromium: **`touch-action: none` en los `<rect>` del
  SVG no rige** (la página scrolleaba igual; en un `div` sí), y el
  `touchmove` no llega en la emulación, así que cortar ahí no se podía
  probar. Efecto asumido: arrancar a scrollear con el dedo sobre una pieza
  que puede mover ya no scrollea; sobre las demás casillas, sí.
- **El toque quieto lo atiende el arrastre**: con el `touchstart` cortado el
  navegador no manda el click, así que el `pointerup` sin arrastre llama a
  `tocarCasilla` (con el dedo). Si el click llega igual, se ignora **para esa
  casilla** por 500 ms (`tocadoConElDedo = { t, sq }`): ignorarlo solo por
  tiempo se comía el destino tocado enseguida (medido: g1 y f3 seguidos no
  jugaban).
- **Arrastrar no cuenta como deslizar**: el `touchend` llega después del
  `pointerup` y se ignora si hubo arrastre (`recienArrastrado`).
- Ojo al probar: en la emulación, un deslizamiento hacia la derecha desde una
  casilla vacía dispara el "atrás" por gesto del Chrome de escritorio y sale
  de la Partida. Es del navegador de escritorio, no de la app: en la maqueta
  se apaga con `overscroll-behavior-x: none`.
- **El halo debajo del dedo** (revisor, en la misma versión): el dedo tapa
  la pieza y la casilla de abajo y se soltaba a ciegas. Mientras se arrastra
  con el dedo, un círculo `#6a1b9a` a .2, de radio `TAB_S` (dos casillas de
  diámetro, asoma alrededor de la yema), centrado en la casilla de
  `casillaEn(ev)` —cualquiera, no solo los destinos: contesta "¿dónde
  cae?"—, debajo de las piezas, sordo al dedo, y se mueve en seco cambiando
  `cx`/`cy`, sin repintar. Con mouse no: el puntero se ve. La pieza no se
  agranda ni se levanta (revisor: quieto antes que animado, y levantarla
  descasaría la pieza que se ve de la casilla donde cae).
- Medido por el revisor: un dedo apoyado en una pieza que puede mover y que
  sube como para scrollear **juega** (1. e3 abría la variante). Se asume,
  como en chess.com y lichess: se deshace con Volver o el atrás (v0.168).
  Si molesta, la otra es arrastrar recién tras un toque largo (duda para
  Juan).

**v0.168, cinco arreglos chicos de la variante, en una versión** (Juan,
18-nov: *"son muy chicas, no se pueden unificar?"*; salieron del recorrido del
lavado funcional de probar jugadas):
- **La jugada que ya está avanza.** Sin variante, jugar en el tablero la misma
  de la partida pasa a la siguiente (`irA(IDX + 1)` en `tocarCasilla`) en vez
  de abrir una variante. Adentro, jugar la que ya viene en la línea es lo
  mismo que ›: no corta ni llama al motor (`probarJugada`). Antes la cortaba,
  la reevaluaba y comparaba "bxa8=Q pierde 0.00 · en la partida bxa8=Q".
- **El "atrás" de Android cierra primero la variante.** `abrirPrueba` empuja
  una entrada `{ ...estado, prueba: true }` (una sola, aunque se abra otra
  encima desde las alternativas) y el `popstate` que vuelve a la entrada de la
  Partida cierra la variante sin cambiar de pantalla. Cerrarla por otro camino
  (Volver, Esc, `irA`) pasa por `soltarPrueba`, que saca la entrada con un
  `history.back()` cuyo `popstate` se ignora (`IGNORAR_POP`): si no, el
  siguiente atrás no haría nada visible. Efecto lateral asumido: el "‹" de
  arriba, que es `history.back()`, también cierra primero la variante, igual
  que el gesto (la regla de §4sexies: los tres hacen lo mismo). Son ahora dos
  los `pushState` (la prueba lo cuenta).
- **`n` y `p` no hacen nada con una variante con jugadas**: saltaban de
  jugada y se llevaban la línea (las flechas ya se arreglaron en la v0.144).
- **Con "la lista abajo", el símbolo de cada probada va en el color de su
  categoría** y la jugada sigue en `--inventada` (`laVarianteEnLaTira`).
- **"Jaque mate." y las tablas dicen por qué** en `partesDeLaExplicacion`
  (paso 0), en la partida y en la variante: solo existe `f.remate` en la
  última jugada juzgada. El mate va solo —cualquier otra frase habla de una
  partida que ya no sigue—. Las tablas van primero y dejan lugar a `habia`
  o a la alternativa: "Ahoga/Ahogás al rey: tablas." (como Coronás), "Ya no
  queda material para dar mate: tablas." y "Se cumplen 50 jugadas sin
  capturas ni movimientos de peón: tablas.". Correcciones del revisor de
  ajedrez en la misma versión: una Omisión de mate que ahoga
  (`7k/4Q3/6K1/… Qf7`) decía solo el ahogado y perdía "Había mate forzado en
  1, con Qe8#"; y el paso 0 va **antes** de la salida de la forzada, porque
  el ahogado forzado (Kxc2 como única legal) es un hecho del tablero, no una
  elección. Mate y ahogado señalan al rey del que no puede mover. Con eso el
  "ojo con el ahogado" ya no sale con 0 jugadas. La triple repetición no
  está en el FEN y sigue sin decirse.
- **Probar la misma jugada de la partida dice "· es la de la partida"**: desde
  el arranque, si la jugada es la real se usa su fila y `R.evs[desde0 + 1]`
  en vez de pedírsela al motor, que con Stockfish de verdad no da dos veces el
  mismo número. Con el primer arreglo, solo pasa en "probar otra en su lugar"
  o volviendo con ‹ al arranque.

**v0.167, tres bordes de la variante** (revisores de UX y de ajedrez, en el
recorrido del lavado funcional de probar jugadas, 18-nov). Lo chico que
decidieron ellos:
- **Pensando, el número de la barra dice "…"** (`numB`): desde la v0.165 la
  barra quedaba quieta en la jugada anterior, pero el número la afirmaba sobre
  el tablero de la nueva (−0.65 de Bd2 con el tablero en Ba6). El relleno
  sigue quieto hasta el resultado; quieto antes que animado.
- **El arranque de la variante, en un renglón**: "Tocá una pieza y después
  adónde va. · en la partida Nc3 pierde 1.67" ocupaba tres y el tablero
  saltaba 18 px al volver con ‹ (la tarjeta pasaba a 120). Ahora el título es
  siempre "Probá otra jugada" y el sub, la comparación sola ("en la partida
  Nc3 pierde 1.67") o, sin jugada real, la instrucción. "Elegiste e2" se fue:
  lo dicen la pieza marcada y sus puntos (v0.152). Medido: 101 en el arranque
  también, a 386 y 412.
- **En la posición inicial con una probada, Pérdida y Caída aparecen**: la
  clase `.enInicio` escondía los cuadritos y dejaba la leyenda. Ahora
  `sinJugada = PRUEBA ? !fP : enInicio` y la leyenda va solo sin probada
  (`leyenda`).
- **Si la evaluación falla, Mejor dice "—"** y no "…" para siempre
  (`pensando` mira `eP.error`).

**v0.166, los cuadritos y la explicación hablan de la jugada probada**
(revisor de ajedrez, en el recorrido del lavado de cara funcional de probar
jugadas, 18-nov). Dos fallas de antes, del mismo tipo que la barra:
- **Pérdida y Caída** leían `f = R.filas[IDX]`: en partida-mate, 3… Nf6,
  probando 4. Qg6 la tarjeta decía "pierde 7.67" y el cuadrito "3.43" (el de
  Nf6, que encima es del rival). Ahora, con variante, la fila de la probada
  que se mira (`fP`); pensando, "…"; en el arranque o si falló, "—". **Pensó**
  con variante es siempre "—": una jugada inventada no gastó reloj.
- **`textoPrueba` le pasaba `null` como mejor a `explicarJugada`**: una
  Omisión decía "Había mate forzado en 1. En cambio, tu dama queda comible en
  g6." sin decir con qué, y un Error perdía "La mejor era X". Ahora
  `sanDeUci(fenAntes, f.mejor)` si no es la misma jugada; `fenAntes` es la
  posición de antes de la probada, la misma que ya usaba `observarJugada`.
  Medido (`maqueta-omision.mjs`): "Había mate forzado en 1, con Qxf7#. En
  cambio, tu dama queda comible en g6."
- **No se tocó el cuadrito Mejor**: en la variante sigue nombrando la mejor de
  la posición que se ve (lo que dibuja la flecha verde, v0.94). El revisor lo
  marca como duda para Juan: afuera de la variante "Mejor" es la que había que
  jugar en vez de la jugada; adentro, la respuesta del rival.
- Chequeo estático nuevo: "los cuadritos y la explicación siguen a la
  variante".

**v0.165, la barra de evaluación sigue a la variante** (Juan, 18-nov, al
probar la v0.164: *"cuando se prueban jugadas no se mueve la barra de
evaluación, capaz estaría bueno"*; primer punto del lavado de cara funcional
de probar jugadas). `pintarRevision` llenaba las dos barras (vertical y
horizontal) y su número con `R.filas[IDX]`, la jugada de la partida, aunque
hubiera una variante abierta. Ahora usa `fb`: la última jugada probada que ya
tiene fila, de la que se está mirando para atrás; sin ninguna (el arranque de
la variante, o la primera todavía pensando) es la de la partida, que es la
misma posición. Mientras el motor piensa la barra queda donde estaba y se
mueve cuando contesta; si una jugada falla, muestra la anterior. Medido con
el motor de prueba (`maqueta-variante.mjs`): −5.80 en la partida, −7.47 con la
primera probada, se queda en −7.47 mientras piensa la segunda y pasa a −2.20 y
+0.26. Volver la deja en la de la partida (`PRUEBA` vuelve a `null`).
**Sin ninguna probada evaluada, la barra es la de `desde0`, no `f`**
(revisor de ajedrez): entrando por "probar otra en su lugar"
(`jugarAlternativa` → `abrirPrueba(IDX)`) la variante arranca ANTES de la
jugada, y `f` daba la evaluación de después sobre el tablero de antes (+7.33
sobre una posición de +7.00, medido en 14… Kxh7 con `maqueta-alt.mjs`).
`filaDePosicion(k)` arma lo que la barra necesita de cualquier posición de la
partida —`R.evs[k]` con el turno del FEN— y es el respaldo.
Chequeo estático nuevo: "la barra de evaluación sigue a la variante". El
número de `#vEv` (la evaluación en la tarjeta, modo "tarjeta") no se tocó: con
la variante abierta esa tarjeta está escondida; va al recorrido del lavado.

**v0.164, la tarjeta de la variante no cambia de alto** (Juan, 17-nov,
probando "la lista abajo": *"tienen los saltos de tablero con el cambio de
tamaño"*; era también el ítem de la etapa 3 de la v0.84 y la nota del revisor
de la v0.152). Medido a 386 y 412, con "sin la lista" y "la lista abajo", tres
jugadas encadenadas (`pruebas/maqueta-variante.mjs`, no se commitea): la
tarjeta medía **59** con "Probando…" o el error corto, **78** con "pierde ·
en la partida…" partido en dos (la columna del símbolo y el Volver le comían
ancho) y **117** con explicación de dos renglones. El tablero iba de 149 a
208: saltaba al jugar (a "Probando", más chica) y otra vez al contestar el
motor.
- **`#prueba` pasa a grilla como `#veredicto` (v0.149)**: áreas `"ico tit btn"
  / "sub sub sub" / "exp exp exp" / "linea linea linea"`, `.txt` en `display:
  contents`, símbolo a `--t-cuerpo` en la línea del título. `#pSub` reserva un
  renglón y `#pExp` `--rExp` renglones (`aplicarLargoExp` lo pone en las dos
  tarjetas). **`#pExp` ya no se esconde**: vacía guarda su lugar —"Probando",
  el error y "Probá otra jugada" no tienen frase—.
- **El Volver se dibuja de 28 y no de 36**, con −3 arriba y abajo y el toque
  de 49 × 80 por un `::after` (`inset: -10px -6px`; el revisor: §1.7 pide 48,
  y antes eran 36; sobresale 4 arriba, sobre el hueco hasta la barra, y abajo
  cae sobre el "pierde", que es texto): con 36 estiraba el renglón del título 14 px, y
  metido en el relleno con −7 quedaba a 1 px del borde.
- Resultado: la de la variante mide **101** en todos los estados (120 con
  "larga"), y el tablero queda en 191 mientras se prueba. **Lo que queda**, que
  va a Juan como duda: al entrar a la variante y al tocar Volver el tablero se
  mueve 21 px una vez (la del veredicto mide 80), porque la variante tiene un
  renglón más —el "pierde"—. Igualarlas pedía mudar el "pierde" a la línea del
  título, que ya tiene el Volver. El revisor sumó otra: esconder la barra de
  evaluación de arriba durante la variante (24 px, casi compensa), pero eso
  saca algo que Juan usa; recomienda dejarlo así hasta que lo use.
- Chequeo estático nuevo: "la tarjeta de la variante no cambia de alto".

**v0.163, la dama que clava contra la dama** (Juan, 17-nov, sobre la
v0.162: *"una verdad a medias, porque ahí estás asumiendo que la dama está
defendida"*). En la v0.162 una dama nunca clavaba contra la otra dama ("correr
la pieza solo ofrece cambiar damas"). Eso vale solo si la dama de atrás está
defendida; si no, correr la pieza la regala. Ahora la clavada de dama contra
dama cuenta **cuando la de atrás no tiene defensores**, contados con
`atacantesDe` y **sin la pieza clavada**, que al correrse deja de defender.
Con torre o alfil sigue contando siempre. Pruebas: la de atrás sin defensa
(clavada) y defendida por el rey (no). Es la primera versión que mira el
revisor de ajedrez.
- **Lo que encontró el revisor de ajedrez en su estreno** (verificado con
  chess.js) y se corrigió en esta misma versión:
  - **Si la "clavada" puede comerse a la que clava, no hay clavada** (contra
    la dama): la torre de e4 juega Rxe1, el peón de e5 juega exd4. Se mira
    con las jugadas legales de la posición (`legales`, ya es el turno del
    rival). Contra el rey no se aplica: ahí sigue clavada aunque pueda comer
    (en la de Juan, Qxb4 es legal y pierde la dama).
  - **Si la que clava es la que queda comible, la clavada no se dice** en esa
    tarjeta ("Tu torre queda comible en e1. Clava el caballo…" elogiaba algo
    que se pierde). Para eso cada clavada guarda `por`, la casilla del que
    clava, contra el rey y contra la dama.
  - Prueba de unidad con sus casos.
- **Segunda vuelta del revisor de ajedrez**, también en esta versión:
  - **Contra el rey, la clavada que se come gratis no se dice.** Sigue siendo
    clavada aunque la pieza pueda comer al que clava, pero si comerlo no
    cuesta nada (el que clava vale lo mismo o más, o no está defendido), no
    se dice: con Qe1 Rxe1 la tarjeta decía "Clava la torre contra el rey"
    mientras se cambiaba la dama por la torre. La de Juan sigue saliendo
    (Qxb4 come un alfil defendido por el peón de a5).
  - **Si la pieza movida queda comible, nada de lo que logra se dice**
    (`cuelga`): ni el ataque, ni la clavada desde ahí, ni la columna abierta
    o semiabierta, la séptima o el caballo plantado. Antes, al callar la
    clavada, volvía el elogio como "Ataca la dama con una torre".

**v0.162, clavar ya es atacar, y las clavadas contra la dama** (Juan,
17-nov, sobre la tarjeta de 10… Bb4: *"¿no queda mejor 'clava' en lugar de
'ataca', ya que clavar implica atacar?"* y *"¿se pueden agregar clavadas
contra la reina?"*).
- **Una sola frase**: si la pieza que la jugada ataca es la misma que queda
  clavada, el ataque pasa a decir la clavada, en el lugar del ataque, y la
  clavada no se repite entre las fuertes. Si ataca otra cosa, quedan las dos.
  "Es un ataque doble" no se toca.
- **La clavada dice contra qué**: "Clava la dama de d2 contra el rey." /
  "Clava el caballo de e4 contra la dama." (`fraseClavada`, `contra: "k"|"q"`).
- **Clavadas contra la dama** (relativas) en `observarJugada`: detrás de la
  pieza rival está su dama, y lo que clava es una torre o un alfil (una dama
  clavando contra otra dama solo ofrece el cambio). La dama no cuenta como
  clavada contra sí misma, una pieza ya clavada contra el rey no se repite, y
  si ya estaba clavada antes de la jugada no se la atribuye. Usa la misma
  geometría que la absoluta (`quienLaClava` con la casilla de la dama).
- La tarjeta de Juan queda: "Había exd4, que se llevaba el caballo. En
  cambio, clava la dama de d2 contra el rey."
- Pruebas: la relativa, la de dama contra dama, la que ya estaba, y la de
  Juan en chico (alfil a b5 que ataca y clava la dama de d7).

**v0.161, en una omisión la tarjeta dice primero qué se dejó pasar** (Juan,
17-nov, con una captura de 10… Bb4: *"la marca como omisión, pero no dice
por qué. Y leyendo sus comentarios hasta parece buena"*). La tarjeta decía
"Ataca la dama de d2 con un alfil. Clava la dama de d2." y la mejor, exd4,
se llevaba el caballo de d4. En `partesDeLaExplicacion` la frase "Había…"
era la séptima del orden, así que con dos ranuras (y hasta con tres) ganaban
el ataque y la clavada, que suenan a elogio. Ahora, **con categoría
"omision", `habia` va primero**; en las demás categorías el orden no cambia.
Una omisión siempre trae `oportunidad` (`categorizar`), así que "Había" no
falta nunca. Prueba de unidad y chequeo del orden.
- Corrección del revisor: la frase que sigue a "Había" arranca con **"En
  cambio, "** (`enCambio`): "Había exd4, que se llevaba el caballo de d4. En
  cambio, ataca la dama de d2 con un alfil." Sin eso se leía como si atacara
  exd4, y sonaba a elogio. Baja la primera letra (y la marca, si era esa
  palabra) salvo que arranque con una jugada.
- El alto, medido por el revisor en la tarjeta de verdad: la reserva es de dos
  renglones EN TOTAL (no uno por frase), y los casos de 85 a 94 caracteres
  entran a 386 y a 412 sin que la tarjeta crezca. Si alguna vez una omisión
  hace saltar el tablero, viene de una segunda frase larga.
- De paso (revisor, sobre la v0.160): quien tenía guardada "la lista adentro" o
  "las dos tarjetas" cae en **"la lista abajo"** y no en "sin la lista".

**v0.160, la hoja de Ajustes repasada con Juan** (17-nov; lavado del
revisor sobre la v0.159: los diales a prueba se veían igual que los ajustes
de verdad). Le pasé la lista con una propuesta por ajuste y contestó uno por
uno. Lo del análisis (Modo, Mate a la vista) queda como está.
- **Marcas de la curva: se fue**, queda el **punto chico** (Juan: *"dejá punto
  chico"*). Las otras dos formas (punto con aro y raya) se sacaron del código
  en la v1.0.3.
- **Las jugadas de al lado (compu): se fue**, queda la **planilla** ("no lo uso
  en la compu"). Se fue también la forma "una por renglón" y su CSS.
- **Al probar una jugada: queda, con dos formas**, "sin la lista" y "la lista
  abajo" (Juan está probando la de abajo; *"las otras dos sí son malas"*).
  "adentro" y "las dos tarjetas" se fueron de `FORMAS_PRUEBA`; quien las tenía
  guardadas cae en "sin la lista". Las ramas que las dibujaban quedan
  mezcladas con las que siguen.
- **Cuánto habla y Nombre de la apertura: quedan a prueba** (está probando
  "media" después de "larga").
- Tema, Evaluación y Jugadas del rival quedan; no dijo nada de ellas.
- `mirar`: la variante se mira en la tira de abajo (`#tiraSc .jg.inv`) en vez
  de la de la tarjeta; se fueron las capturas `prueba-forma-adentro`,
  `prueba-forma-dos`, `marcas-encima-raya` y `ancho-renglon`.

**v0.159, el nombre de la apertura hasta acá, en la tarjeta** (lavado del
revisor, v0.148; celu y PC; decidido con Juan en la sesión, 17-nov). Ver que
con 3. Bc4 ya es la Italiana y con 3… Bc5 el Giuoco Piano enseña, y arriba
solo estaba el nombre final. Le dibujé tres lugares (en la tarjeta al lado de
"Libro", en la tarjeta en lugar de la frase genérica, y la cabecera que cambia
con la jugada) y eligió **la tarjeta**: habla de la jugada en la que estás
parado, y la cabecera queda fija con el de la partida. Para cuando la jugada
ya tiene frase propia le dibujé dos formas y no se decidió: **van las dos,
con un ajuste** ("Nombre de la apertura", en La explicación), de fábrica
"cuando cambia":
- **"cuando cambia"** (`NOMBRE_AP = "cambia"`): el nombre SOLO en la jugada que
  le da nombre o lo afina, en lugar de la frase: "Es la apertura de peón de
  rey." (la primera, sin "Ahora"), "Ahora es la apertura italiana.", "Ahora
  es el Giuoco Piano.", "Ahora es la variante clásica.". El sustantivo común
  va en minúscula en mitad de la oración y lo propio queda (`AP_COMUNES`;
  correcciones del revisor). Si
  la familia es la misma que antes, solo lo nuevo (la variante). En las demás
  jugadas de libro va la frase de la jugada o la genérica.
- **"en cada jugada"**: el nombre en todas las de libro, y después la frase:
  "Apertura de caballo de rey. Salva el peón de e5, que estaba sin defender."
- `aperturaHastaAca(claves, nombres)` busca hacia atrás la última posición con
  nombre (por `claveLibro` de cada `fila.fen`); "Variante normal" y "Línea
  principal" solas no cuentan como nombre (2… Nc6 decía "Ahora es la Variante
  normal"). `conArticulo` saca "el"/"la" de la primera palabra. Las tres son
  puras, viven al final del bloque de análisis y tienen prueba.
- En la tarjeta: `partes.splice(...)` en `pintarRevision`, solo con
  `f.cat === "libro"`; la tarjeta reserva dos renglones desde la v0.149 y el
  tablero no se mueve (medido: arranca en 170 en las ocho primeras jugadas, en
  los dos modos). La variante (probar jugadas) no lo usa.
- Celu: cambian las capturas de jugadas de libro.

**v0.158, un porcentaje se escribe de una sola forma** (lavado del revisor
sobre la v0.157; Juan pidió hacerlo en el acto; la A entre dos, 17-nov). Las
tablas decían "48.0%" (`textoPct`, el reparto y la referencia de Mecanismos)
y el renglón de la sección "48 %". Ahora **todo entero con espacio duro**,
por `enteroPct(p, k, n)` en el bloque de tablas: `textoPct`, `porCiento`, la
celda del reparto y la referencia de `tablaContrastes`. "<1 %" si pasó y
redondea a 0, ">99 %" si no fue siempre y redondea a 100; el 0 y el 100 de
verdad quedan. Tira de tres a 386 con la partida de reloj
(`pruebas/maqueta-pct.mjs`, no se commitea): hoy, A "25 %", B "25%". Ganó A
por ser la forma que ya tenían el progreso y el renglón, y la grafía en
castellano. `pct()` sigue devolviendo el decimal crudo: es el número, no el
texto, y lo usan las comparaciones. La regla queda en `DISENO.md` §1.4.

**v0.157, las tablas de "Jugada por jugada" cuentan también lo que sale
bien** (Juan, 17-nov, sobre la v0.156: *"me hace ruido que los textos estén
muy centrados en 'jugadas malas'… arrastrado de cómo se armaron las
tablas"*; la propuesta se la pasé en texto y dijo *"me cierra, me gusta"*).
Las cinco tablas medían una sola cosa, qué parte sale mala, y va contra
`NORTE.md`. Lo que cambió:
- **"La mejor"**: qué parte de las jugadas fue la del motor (Brillante, Genial
  o Mejor; `LA_MEJOR`, `esLaMejor`), **sobre las jugadas fuera del libro**
  (en el libro no se elige: contarlas achataba el tramo 1 a 10). `tasa()`
  suma `mejores` y `fueraDeLibro`; `comoMejor(f)` la devuelve con la forma de
  una tasa de malas para usar `pct`, `textoPct` y `rangoWilson` sin línea
  paralela. Se eligió contra la precisión promedio (0–100), que en jugadas
  sueltas da casi todo ~100 y achata las diferencias.
- `tablaTasas` (franja, pieza, tramo): **Jugadas · La mejor · Malas**, las dos
  tasas con su rango; antes Malas (cantidad) · Jugadas · Tasa. La cantidad de
  malas sale de tasa × jugadas. La leyenda corta suma `DEF_MEJOR` ("La mejor
  = la del motor, sin contar el libro"); las dos definiciones van con
  espacios duros (`duro`) para que a 386 corten en el " · " y no en "3+ /
  peones". Los textos del "?" dicen las dos cosas.
- "Riesgo por franja de ventaja" pasa a **"Por ventaja antes de mover"** (el
  encabezado de su columna ya lo decía).
- **Mecanismos se muda al final** de la pila: es la única que mira errores a
  propósito (su pregunta es esa) y sigue igual, `tablaContrastes`.
- **El renglón de la sección cerrada (v0.156) dice primero lo bueno**:
  "Con el caballo: 48 % la mejor, contra tu 35 %". Si no se aparta nada
  bueno, las malas como antes; nada: "Nada se aparta de tu promedio".
  Mecanismos va `soloMalas`. **Con menos de 150 jugadas** (`MIN_JUGADAS_TITULAR`,
  unas cuatro partidas) no se compara nada y `#capJugadas` dice una vez
  "Pocas jugadas para comparar todavía"; con menos de 20 malas, solo las
  malas callan.
- Medido a 386: la tabla de pieza mide 358 en una caja de 358, sin desborde.
- Correcciones del revisor: la primera columna de tramos decía "Jugadas"
  pegada a la columna "Jugadas" (pasa a **"Tramo"**), y la de la franja,
  "Ventaja antes de mover", repetía el título nuevo y ocupaba dos renglones a
  386 (pasa a **"Ventaja"**).
- Lavado que dejó el revisor (ya estaba): el renglón dice "48 %" y la tabla
  "48.0%"; el decimal promete una precisión que el rango desmiente.

**v0.156, cada sección cerrada del Mes adelanta su dato** (lavado del
revisor, la C de la v0.146; la A entre tres con ajustes de contenido, 17-nov;
celu y PC). Un renglón tenue (`.tl`, `--t-leyenda`, `--tenue`) debajo del
título de cada sección, **solo cerrada**: abierta, habla la tabla. Tres
formas a 386 (`pruebas/maqueta-titular.mjs`, no se commitea): **A, el renglón
debajo**; B, el texto a la derecha en la misma línea (a 386 partía los títulos
en tres renglones); C, solo el dato corto ("dama · 12 %", "parejos", "16"),
que no alarga nada pero hay que descifrarlo: el error de "Ganada 89" seis
veces. La A alarga la página ~15 px por sección cerrada.
- **Qué dice cada una** (decidido con el revisor; es lo grande de esta versión
  y va de duda a Juan):
  - Partida por partida: "16 partidas, de 61 a 92 de precisión" (sin las
    asistidas; del ritmo elegido, como la lista).
  - Riesgo por franja, Por pieza movida, Por tramo y Mecanismos
    (`titularTasas`): nombra una fila **solo si se aparta de verdad**, o sea
    si el piso de su rango de Wilson queda por encima de la tasa general de
    malas: "Con la dama: 12 % de malas, contra tu 4 %". Varias: la de piso más
    alto y "(y N más)". Ninguna: "Nada se aparta de tu 4 % de malas". **Con
    menos de 20 malas en total** (`MIN_MALAS_TITULAR`, `pocasMalas`) las
    cuatro quedan mudas y "Pocas jugadas malas para comparar todavía" va
    **una sola vez**, bajo el rótulo "Jugada por jugada" (`#capJugadas`):
    es un dato del mes, no de cada sección, y cuatro renglones iguales
    enterraban el de Capturas (corrección del revisor). Que los rangos se
    pisen con pocos datos es falta de datos, no parejura (§5).
  - Espacios duros entre el número y el "%" y adentro de "(y 1 más)": a 386
    Mecanismos ocupa dos renglones y cortaba "4 / % (y 1 más)". Medido con
    los textos más largos escritos en la app: corta limpio.
  - Capturas: "Tomaste 3 de las 4 que ganaban material" (la fila canario).
  - Cómo terminaron (abierta de fábrica): la fila más frecuente con las mismas
    palabras que la tabla, "Gané por abandono: 6 de 16".
- Las funciones puras (`titularTasas`, `porCiento`, rótulos) viven en el bloque
  de tablas y se prueban con `extraer-tablas.mjs`; la prueba agarró que en
  Mecanismos el nombre de la fila se pisaba con el `nombre` vacío de `tasa()`.
  `porCiento` pasa por `pct`: la prueba de §5 no deja calcular una tasa en
  otro lado. `titular()` escribe el `<span>` y la rama vacía de `pintarMes`
  los borra.
- Celu: cambian `mes` y `mes-seccion` (los renglones nuevos) y las que
  muestran la versión.

**v0.155, [PC] el hover de los títulos de sección del Mes es la flecha**
(lavado del revisor sobre la v0.146; la B entre cuatro, 17-nov). Era una banda
`currentColor 5%` de borde a borde de la columna (531–1171 a 1280) con el
texto al ras de su borde. Cuatro recortes a 1280 con el hover forzado por
clase (`pruebas/maqueta-hover.mjs`, no se commitea): hoy; **B, sin banda: el
chevron de `--tenue` a `--texto`**; C, la banda con 10 de aire y radio 8; D,
el título subrayado. El revisor eligió B: el título ya se lee como algo que se
abre, y el subrayado de 2 px en el sistema es "lo elegido" (§1, v0.97).
- `.seccion > summary:hover::after { color: var(--texto) }`, adentro de
  `@media (hover: hover)`; el `background` se fue entero. El color entra con
  la transición corta (120 ms) sumada a la del giro del chevron. El "?" no
  cambia.
- Medido con el mouse de verdad: fondo transparente antes y durante, flecha
  `#a4a19b` → `#e9e7e3`, el "?" igual.
- Celu igual al byte salvo la versión.

**v0.154, [PC] el inicio con los bordes del Mes** (lavado del revisor sobre
la v0.145, "el inicio corrido a la izquierda"; la C entre cuatro, 17-nov,
pedido por Juan con un "seguí"). Con 300 + 32 + 640 el bloque iba de 99 a 1071
a 1280: 99 de aire a la izquierda y 209 a la derecha, y la Partida llega a
1172. Cuatro variantes con `pantallas()` a 1280×800 y 1500×900, con 15 filas
clonadas en el DOM (`pruebas/maqueta-inicio.mjs`, no se commitea): A, la lista
a 740 (431–1171); B, el bloque centrado (cambia el borde izquierdo al ir al
Mes, lo descartado en la v0.122); **C, 400 + 32 + 640, el esqueleto del Mes**;
D, como C con la cabecera de borde a borde y la tuerca en la esquina. El
revisor eligió C: los mismos bordes que el Mes en cualquier ancho (99–499 y
531–1171 a 1280), así que la lista del inicio y "Partida por partida" caen en
la misma columna y la fila no salta al ir y volver. D alejaba la tuerca ~900
px de lo que configura, se comía una fila y se pasaba 10 px del borde de la
lista.
- Un solo número: `.iniGrid` pasa a `400px minmax(0, 640px)`. El select, la
  tarjeta Estadísticas y la tuerca ya iban al ancho de la columna (v0.122,
  v0.145), así que cierran en 499 solos.
- Por debajo de 1072 la lista se achica como la del Mes (`minmax(0, 640px)`):
  a 1000 queda en ~540, sin desborde.
- `mirar` mide "inicio, bordes:" a 1280, 1500 y 1000.
- Celu igual al byte salvo la versión.

**v0.153, [PC] el teclado fuera de la Partida** (lavado del revisor sobre
la v0.144, "¿la app entera se puede usar sin mouse, o el teclado es solo para
pasar jugadas?"; 17-nov). Se eligió **la app entera**, sin variantes: es
comportamiento, y lo único que se ve es el aro de foco, que es el de siempre
(2 px de `--acento`).
- **Las filas de partidas** (inicio y Mes, `filaDePartida`) llevan
  `tabindex="0" role="button"`; Enter o Espacio hacen `click()`, en el mismo
  `keydown` de siempre. El aro va **adentro** (`outline-offset: -2px`) porque
  la lista recorta lo que se sale de su caja.
- **La hoja de ajustes encierra Tab**: es `aria-modal`, así que del último
  control vuelve al primero (y Shift+Tab al revés) en vez de irse a los
  botones de atrás. El foco ya iba a "Listo" al abrir y volvía a la tuerca al
  cerrar (v0.91).
- **La lista de jugadas es enfocable** (`#jugadas`, `tabindex="0"`) y con el
  foco ahí ↑ ↓ pasan jugadas (por `pasarConVariante`, así una variante abierta
  se recorre igual que con ← →) e Inicio/Fin van a la posición inicial y a la
  última. **Solo con el foco ahí**: sin él, ↑ ↓ e Inicio/Fin mueven la página,
  que es lo que se espera. Con el clic del mouse no aparece el aro
  (`:focus-visible`).
- **Al volver, el foco va a la fila que se abrió** (`enfocarLaFila()`, desde
  `volver` y `popstate`; corrección del revisor): antes caía en `<body>` y
  había que tabear desde arriba. `#jugadas` lleva `role="group"` para que el
  `aria-label` se anuncie (los hijos no son opciones: no es `listbox`).
- **Queda pendiente el orden de Tab en la Partida** (revisor): salta por la
  pantalla (volver → tuerca → Girar abajo → las tres mejores → lista → "›" →
  Mejor arriba). Arreglarlo es mover nodos que el celu comparte, y sin
  `tabindex` positivos; va a la hoja de ruta.
- Medido con un script suelto a 1280×800: Fin → la última, Inicio → la
  inicial, ↓↓↑ → e4; 80 Tab y 30 Shift+Tab sin salir de la hoja; Escape
  devuelve el foco a la tuerca; desde el inicio, Tab llega a una fila y Enter
  abre la Partida.
- Celu igual al byte salvo la versión.

**v0.152, tocar una pieza la marca y no abre la variante** (lavado del
revisor sobre la v0.144, "la variante vacía"; celu y PC; la B entre cuatro, tal
cual, 17-nov). Hasta la v0.151 un toque suelto ya era un modo: la tarjeta se
volvía la violeta "Elegiste f6 · Volver", "‹ ›" se grisaban y había que tocar
Volver para seguir pasando jugadas. Medido además: la tarjeta de la variante
es 21 px más baja que la del veredicto, así que **con solo tocar una pieza el
tablero saltaba 21 px** para arriba. Cuatro variantes con `pantallas()` a
386×760 (`pruebas/maqueta-vacia.mjs`, no se commitea): A, hoy; **B, sin modo:
solo el tablero marca**; C, como B con "Elegiste f6: tocá adónde va." en el
renglón de la explicación; D, como B con la marca gris. El revisor eligió B:
tocar no inventa nada, así que no cambia la pantalla, y los puntos son el
idioma de todos los tableros. C tapa la explicación de la jugada con lo que ya
dicen los puntos; D pierde la continuidad (la marca y lo que sale de ella,
violetas) y el gris se pierde contra las piezas negras. El violeta `#6a1b9a`
da 3,0:1 sobre la casilla oscura: es el piso, no se puede aclarar.
- `MARCADA = { desde, destinos, fen }` vive afuera de `PRUEBA`. Vale solo
  mientras `fen` sea la posición que se ve (`marcada()`), así que no hace falta
  borrarla en cada camino que cambia de partida; igual `irA` y `abrirPrueba` la
  borran. El tablero la dibuja con la misma capa que la de la variante.
- `tocarCasilla` sin variante: marca; con marca y destino legal, **recién ahí**
  `abrirPrueba(IDX + 1)` y `probarJugada`. Volver a tocar la marcada la
  desmarca (también adentro de la variante); el arrastre pasa `agarrar` para
  que agarrar la ya marcada no la desmarque. Escape desmarca.
- La única variante vacía que queda es la de las alternativas ("Probá otra
  jugada"), que arranca una jugada atrás y por eso sí lo tiene que decir.
  `pasarConVariante` la sigue tratando como no abierta.
- `mirar`: "unClicNoLasMata" ahora pide que el clic **no** abra la variante,
  que el tablero no se mueva y que haya un marco. Celu igual al byte salvo la
  versión y `prueba-1`/`prueba-2` (la tarjeta sigue siendo la de la jugada).

**v0.151, [PC] la barra horizontal va arriba del panel** (lavado del revisor
sobre la v0.136, "¿la barra es de la cabecera o del tablero?"; la C entre
cuatro con ajuste, 17-nov). Quedaba a 12 del subtítulo y a 38 de las casillas,
de la columna a al borde del panel: no era de ninguna columna. Cuatro
variantes con `pantallas()` a 1280×800 y 1000×900 (`pruebas/maqueta-barra.mjs`,
no se commitea): A, 12 más de aire arriba (sigue sin ser de nadie); B, al
ancho del tablero (el panel arranca 54 más abajo que todo lo demás); **C,
encima del panel, en el renglón de las comidas del de arriba**. El revisor
eligió C: dos columnas que arrancan juntas, y la barra al lado de lo que habla
de la evaluación (tarjeta, pérdida, curva).
- Los números del revisor: 24 del subtítulo al renglón (44 → 68), renglón de
  20 con las comidas (`#cArriba` a 12 de las casillas en vez de 8) y la barra
  de 16 centrada (`margin: 26px 0 2px`), 12 hasta las casillas
  (`.revtab` con `margin-top: calc(12px - var(--mTab))`) y hasta el panel
  (`.tarjetas` a 12). La barra empieza en `calc(100% - var(--panel))`: la
  cabecera cruza la grilla y el panel es la última columna, así que cae justo
  sobre él.
- Medido: barra 70–86, comidas 68–88, casillas y panel en 100, a 1280×800,
  1000×900, 1000×700, 1366×768, 1600×900 y 1280×720; los bordes de la barra
  son los del panel. De paso se fue el desfase de 4 px de 1000 (panel en 104,
  casillas en 108). En la posición inicial, sin comidas, el tablero no se
  mueve.
- El presupuesto de alto del tablero con la barra horizontal baja de 80 a 70
  (`--ladoTab` y `ubicarCurva()`): lo de arriba pasa de 110 a 100. A 1280×800
  las casillas pasan de 617 a 624. El Resumen sigue arrancando debajo de la
  primera pantalla (20 a 34 px abajo según el tamaño).
- Con la barra vertical o sin barra (`.sinEvalH`) no cambia nada.
- `mirar` mide ahora "barra horizontal:" contra el panel (izq, der), el
  arranque de casillas contra panel, y el título contra la columna a.
- Celu igual al byte salvo la versión.

**v0.150, [PC] las tres mejores debajo de la curva cuando sobra alto**
(lavado del revisor sobre la v0.135; la D entre cuatro con tres ajustes,
17-nov). A 1000×900, con la curva abajo, sobraban ~175 px al pie del tablero
antes del Resumen. Cuatro variantes con `pantallas()`
(`pruebas/maqueta-alto.mjs`, no se commitea): A, las tres desplegadas en el
panel (le saca renglones a la lista y deja el hueco igual); B, la curva de 46
a 150 (estira lo que ya está); C, un resumen chico con la precisión y las
malas de cada uno (repite el Resumen, número suelto, y arma la zona alrededor
de los errores); **D, la caja de las tres mejores mudada a la columna
izquierda, bajo la curva y a su ancho**. El revisor eligió D: las tres caen
debajo del tablero donde se dibujan sus flechas y la lista gana 6 renglones
(10 a 16 a 1000×900).
- **Las mismas reglas de siempre: no se calculan solas.** Sin pedir, la caja
  muestra el rótulo arriba y "Ver las tres mejores" centrado. Si se calculan
  solas en la compu va a Juan como duda (cambiar cuándo corre el motor es de
  él).
- **Alto fijo de 135 en los dos estados** (revisor): dibujada sin fijar, la
  caja medía 54 sin pedir y 135 pedidas, y la lista y "‹ ›" saltaban 81 px de
  una jugada a otra.
- **Solo si entra entera**: `ubicarAlts()`, llamada al final de
  `ubicarCurva()`, pone `.altsAbajo` y muda `#alts` por DOM (en el panel vive
  adentro de `#lateral`) si entre el pie de la curva y el de la ventana hay
  135 + 32. Lo que sobraba bajo la curva, medido por el revisor: 176 a
  1000×900 y a 1000×1000, 115 a 1100×900, 95 a 1050×850, 76 a 1000×800, 40 a
  1200×900; o sea que hoy baja solo en 1000 a ~1060 de ancho con 900 o más de
  alto. La curva está arriba de la caja, así que mudarla no cambia la
  condición: no oscila.
- **El pie de la caja y el de "‹ ›" en la misma línea** (875 a 1000×900): la
  caja va sin margen abajo (en el panel lleva 10), y la fila de la lista
  cruza hasta la fila de la caja (`grid-row: 4 / 7`). El relleno de abajo
  descuenta los 151 de la caja para que el Resumen siga arrancando en la
  pantalla siguiente (934 a 1000×900, 1034 a 1000×1000).
- Medido sin pedir, pedidas y en la jugada siguiente: caja 740–875 y "‹ ›"
  831–875 las tres veces. Tablero quieto. Celu igual al byte salvo la versión.

**v0.149, la tarjeta del veredicto no cambia de alto** (lavado del revisor
sobre la v0.148; Juan, 16-nov: *"es medio molesto"*; la B entre tres, 17-nov;
celu y compu). A 386 la tarjeta medía 61 con la frase en un renglón y 80 con
dos, y el tablero bajaba 19 px: 5 de las 37 posiciones de la partida de prueba,
la más larga de 90 caracteres (14… Kxh7, dos frases). Tres variantes sobre la
app de verdad con `pantallas()` (`pruebas/maqueta-tarjeta.mjs`, no se
commitea): A, el renglón de la frase reserva dos líneas; **B, lo mismo con la
frase a todo el ancho y el símbolo en la línea del título**; C, la tarjeta con
el título solo y la frase debajo del tablero (gana 20 px de tablero, pero la
frase queda lejos de su categoría y la zona se lee en dos pedazos). El revisor
eligió B: la columna del símbolo eran 26 + 12 px sin nada debajo, y a todo el
ancho entran de 6 a 8 letras más por renglón (330 px a 386).
- **`#veredicto` pasa de flex a grilla**, áreas `"ico tit ev" / "frase frase
  frase"` (con `.invertida`, el número primero: `"ev ico tit"`), `.txt` en
  `display: contents`, sin `gap` —el de `.veredicto` son 12 y se colaba entre
  las filas: la tarjeta medía 92— y los espacios como márgenes del símbolo y
  del número, así la posición inicial (sin símbolo) no deja un hueco. El
  símbolo baja a `--t-cuerpo` (16), al tamaño del título. `#prueba` sigue en
  flex: tiene la tira y el Volver.
- **`#vSub` y `#vExp` tienen `min-height: calc(var(--rExp) * 1lh)`**, arriba
  en lo reservado (centrado, el texto saltaba adentro de la tarjeta).
  `aplicarLargoExp` pone `--rExp` en 2 (corta y media: dos frases como mucho)
  o 3 (larga). Que el tablero cambie al tocar el ajuste está bien; que salte al
  pasar jugadas, no. `min-height` y no `height`: si una frase se pasa, la
  tarjeta crece en vez de cortarla.
- Medido recorriendo las 37 posiciones: un solo lugar del tablero en cada caso
  —170 a 386 y a 412 con corta y media, 189 con larga (la de Kxh7 con "Acá se
  terminó la teoría." llena los tres renglones), y en la compu 86 a 1000×700 y
  82 a 1200 y a 1600—. La tarjeta mide siempre 80 (99 con larga). En el celu
  las cuatro cajitas terminan en ~696 de 760: todo lo de la jugada sigue sin
  scrollear. En la compu la frase mide 312–352 px (~60 caracteres): no hizo
  falta tope de ancho.
- El costo, que va a Juan como duda: con una sola frase queda un renglón vacío
  abajo, y el tablero del celu queda siempre 19 px más abajo que en las
  jugadas de un renglón de antes.
- Celu: cambian las capturas de la Partida (y Ajustes, que la tiene de fondo);
  inicio y Mes iguales al byte salvo la versión.

**v0.148.1, [PC] la fila de la lista: la precisión pegada al resultado**
(lavado del revisor sobre la v0.129, "la fila como dos islas"; la C entre
cuatro, 16-nov; inicio y Mes). A 1280 quedaban 229 px entre "Ganada" y "prec.
89", y la fila se leía como dos islas. Cuatro variantes sobre el inicio a
1280×900 con 12 filas inventadas (`pruebas/maqueta-islas.mjs`, no se
commitea): A, el renglón del celu en flex (resultado y precisión bailan con el
largo del nombre, de 99 a 241: zigzag); **C, columnas pegadas rival |
resultado | prec. y la fecha sola al borde**; E, la fecha primero como un
registro (le da el primer lugar al dato menos importante y deja ~200 px
muertos al final, y en el Mes las tablas vecinas cierran con números a la
derecha); G, cuatro columnas repartidas (vuelve el hueco rival → resultado de
la v0.128.1). **Desde 700 la grilla es `minmax(0, 15em) 5.2em 6.5em
minmax(0, 1fr)`**, con `.prec` a la izquierda en la columna 3 y `.fecha` a la
derecha en la 4. El aire (220) no desaparece: cambia de lugar, y ahora separa
la partida de su fecha en vez de partir un dato del otro. Medido por el
revisor: mismas posiciones a 700, 1000, 1280 y 1500 (res 234–285, prec. desde
319, fecha hasta 626 en una fila de 638); "sin analizar" llega a 385 y entra
en su columna; con la precisión vacía la fecha no se mueve. **El tope del
rival sigue en 15em**: con 17 entra el nombre de 25 caracteres, pero corre
todo 28 px para todas las filas. El Mes no pide regla aparte. Celu: igual al
byte salvo la versión.

**v0.148, en una jugada de libro no habla el motor** (lavado del revisor sobre
la v0.130: "qué dice la tarjeta en una jugada de libro"; la B entre cuatro,
16-nov; celu y compu). En 3. Bc4, de libro, la tarjeta decía "La mejor era Nd4.
El rival tiene Rb8.": un "la mejor era" debajo de "Libro". **No era cosa del
motor de mentira**: `pintarRevision` le pasa a `partesDeLaExplicacion` la mejor
del motor siempre que no coincida con la jugada, y ninguna rama miraba la
categoría; con Stockfish de verdad una jugada de libro muchas veces no es su
primera. Se dibujaron cuatro sobre la tarjeta: A, siempre la frase fija gris
(limpia pero muda: tira "Enrocás…" y "Ataca el alfil…", que enseñan); **B, lo
que hace la jugada, sin motor**; C, el nombre de la apertura cuando cambia más
lo que hace; D, siempre el nombre hasta acá en gris. C y D cayeron por el
nombre: no entra en un renglón (los de `aperturas.json` tienen mediana de 59
caracteres y el renglón da para ~45 a 386), pone dos nombres distintos en
pantalla (el final está en la cabecera) y arrastra "Variante normal" (2… Nc6,
familia comodín) y las posiciones sin nombre. Antes de dibujar se descartó "la
teoría sigue con…": son hasta 20 continuaciones por posición.
- **La regla vive en `partesDeLaExplicacion`**, justo antes del `return`, y va
  por `f.cat === "libro"`, no por si el motor coincide. En libro se callan
  todas las frases que salen de una evaluación (mecanismo, "había", mérito
  —la recaptura incluida: "el material ya estaba perdido" suena a error—,
  rumbo, alternativa, respuesta del rival, error del rival, ahogado) y queda
  **una sola** de las que se ven en el tablero: salva/saca, ataca, las
  fuertes y las menores, en ese orden. Si no hay, `[]` y la tarjeta pone la
  frase fija de siempre, "Jugada de apertura conocida.".
- **Dos de las que se ven también se callan**: peones doblados (decisión del
  revisor) y peón aislado (mía, por el mismo motivo): en la apertura son
  ciertos por una jugada, en el medio de un cambio, hasta que recapturan.
- Medido en node sobre seis aperturas (62 jugadas de libro): 38 quedan con la
  frase fija y el resto con una observación. Como la regla está en la función,
  vale también para el `exp` de las tablas (`explicarJugada`).
- **El alto, medido** en las 27 jugadas de libro de la partida de prueba: a
  412 todas dan un renglón y la tarjeta mide 61,1 siempre. **A 386 no**: las
  de "Saca/Salva …, que estaba a tiro de un peón." (50 caracteres) hacen dos
  renglones y la tarjeta pasa a 79,9 —el tablero baja 19— en 4 de las 27. No
  lo trajo esta versión, lo bajó: el revisor midió la v0.147 con el mismo
  script y eran 16 de 27 en dos renglones a 386 y 12 de 27 a 412 (ahora 4 y
  0). Acortar la frase solo para libro se descartó por parche (dos
  redacciones del mismo hecho, y con "caballo" se pasa igual) y pasa igual fuera del libro: es el
  pendiente de la etapa 3, "la tarjeta cambia de alto".
- Quedó como lavado aparte, en la hoja de ruta: dónde vive el nombre de la
  apertura "hasta acá", que enseña pero en la tarjeta no entra.

**v0.147, el rótulo del Mes dice "Jugada por jugada"** (Juan, 15-nov, al ver
la v0.146: *"Mejor 'JUGADA POR JUGADA'"*). Decía "Las jugadas malas": exacto,
pero ponía la palabra en un rótulo de una app que no gira alrededor de los
errores. El nuevo hace pareja con "Partida por partida". Lo de abajo, donde
dice "Las jugadas malas", es la historia de la v0.146.
**Ojo, pasó acá:** el commit `57675a0` salió con el chequeo estático en rojo.
El script de edición abortó a la mitad y la cadena era `npm test | tail -1 &&
git commit`: el `&&` mira la salida de `tail`, no la de las pruebas. Para
encadenar un commit a las pruebas, `npm test` va solo, sin tubería.

**v0.146, el Mes en dos grupos** (lavado del revisor sobre la v0.128: "el Mes
como pila de siete secciones iguales"; la A con un ajuste suyo, 15-nov; celu y
compu). Las siete secciones pesaban lo mismo y la única abierta era la tabla
de categorías. La pregunta era cuáles se miran cada vez y cuáles son de
consulta. Se dibujaron cinco sobre la app, a 412 y página entera: **A, grupos
con rótulo**; B, tres pestañas "Resumen · Jugadas malas · Partidas" (esconde
el producto atrás de un toque, compite con los dos selectores y va a chocar
con la barra de módulos); C, cada sección cerrada adelanta su dato en un
renglón tenue (no contesta la pregunta, y "0 de 4 malas" cuatro veces es
ruido; la idea sirve, pero es otro ítem); D, solo abrir "Cómo terminaron" y 24
de aire antes de la lista (se lee como error de espaciado).
- **Lo que quedó: arriba lo que habla de PARTIDAS, abajo lo que habla de
  JUGADAS.** Resumen · "Cómo terminaron" **abierta de fábrica** · "Partida por
  partida" (cerrada, **subió de última a segunda**: ajuste del revisor, la A
  original la dejaba al fondo con un rótulo "LAS PARTIDAS" que repetía el
  título) · rótulo **"Las jugadas malas"** (el `h2.rotulo` de "ESTADÍSTICAS",
  sin tocar: 24 arriba, 8 abajo) · las cinco tablas que tienen columna
  "Malas", cerradas. Los nombres de las tablas no se tocaron.
- "Cómo terminaron" lleva "?" y chevron como las demás y se puede cerrar;
  **ninguna sección recuerda nada** (una sola con memoria sería una regla
  aparte). Cambiar de ritmo o de fuente no cierra ni reabre nada: el `open`
  está en el HTML y `pintarMes` no lo toca (medido: "0101000" antes y después).
- **"Partida por partida" sigue al selector de ritmo** (`pintarLista(cad)`):
  el recuento de arriba decía "16 partidas" y la lista mostraba 24. La leyenda
  nombra el ritmo ("Las partidas analizadas de Octubre 2026 a 10 min."). Sigue
  siendo siempre del mes cargado aunque la fuente sea "Todo lo analizado".
  Las de ritmo sin reloj (daily) solo aparecen si no hay ritmo elegido.
- **Medido con un mes de mentira de 24 partidas y tres ritmos** (16 a 10 min,
  6 a 3, 2 a 1; la maqueta no se commitea): a 412 y a 386 la página mide 1450
  con "Cómo terminaron" en sus 9 filas, sin desborde; con la lista abierta,
  2255, y el rótulo queda a 24 de la última fila. En la compu (1280 y 1000)
  todo cae en `.mesDer` y `.mesDer > .seccion:first-child` sigue siendo "Cómo
  terminaron".
- Sin jugadas del usuario (la rama vacía de `pintarMes`) ahora se limpia
  también `mesDesenlaces`: con la sección abierta de fábrica quedaba a la
  vista la tabla del mes anterior. **No se vio en pantalla** (el arnés no arma
  ese caso): queda la sección abierta con su título y sin tabla.
- El revisor aprobó sin correcciones. Dejó una duda para Juan (el rótulo:
  "Las jugadas malas" o uno neutro, "Jugada por jugada") y un lavado leve de
  compu (la banda del hover de los títulos de sección, sin aire a la izquierda).
- Chequeo estático 7octies-c. Las capturas `mes.png` y `mes-seccion.png` del
  celu cambian, como tienen que cambiar; el resto, idénticas al byte.

**v0.145 [PC], la cabecera del inicio entra a la columna del mes** (lavado
del revisor sobre la v0.126: "la tuerca sola arriba a la derecha"; la A entre
cuatro, 15-nov). A 1280 el renglón "Santico26 · cambiar" terminaba en 259 y la
tuerca quedaba sola en x 1037–1071, sobre la lista. Se dibujaron cuatro a
1280×800 con un mes de 30 filas: **A, esta**; B, una barra de app con
"Analizador de partidas" a la izquierda y usuario + tuerca a la derecha
(relleno que compite con el mes, que es el título); C, la tuerca pegada a
"cambiar" (se lee como ajustes de la cuenta, y termina en 313, un borde que no
coincide con nada); D, "⚙ Ajustes" con texto al pie de la columna (otro control
distinto al de la Partida y al del celu).
- **Cómo está hecho: se mudó el HTML, no se parchó con CSS.** `.cabInicio` y
  `#zonaPegar` eran hijos del `body`, arriba de `.iniGrid`; ahora son lo
  primero de `.iniIzq`. En el celu (y hasta 999) el armazón es
  `display: contents`, así que no cambia nada: las capturas del celu dan
  idénticas al byte, y a 999 también (plegada y con "cambiar" + PGN), comparadas
  contra la v0.144 con el número del pie tapado.
- Se fueron tres reglas que imitaban la columna desde afuera: el tope de 300
  del campo, el `margin-right: calc(100% - 300px)` que lo mandaba a su renglón
  y el tope de 972 de la cabecera y del PGN. `.iniGrid` ya no lleva margen
  arriba y `#zonaMeses` conserva sus 16 contra la cabecera.
- **Medido a 1280×800**: tuerca en x 365–399, y 16–50, en los cinco estados
  (plegada, "cambiar", PGN abierto, primera vez sin usuario, nombre de 25
  letras, que corta con "…" en 271 y deja 12 hasta la tuerca); select y
  Estadísticas terminan en 399; la lista arranca en y=16 y **no se mueve** al
  abrir "cambiar" ni el PGN (antes bajaba). A 1000 la columna va de 14 a 314 y
  a 1500 de 209 a 509, sin desborde. El PGN en la columna mide 300×160
  (`min-height`, pedido del revisor: a 80 era una ranura).
- La columna es `sticky` desde 720 de alto: usuario y tuerca quedan a mano al
  bajar por la lista. Con "cambiar" y el PGN abiertos mide 545 de alto, entra.
- **Efecto de costado, a sabiendas**: la primera vez, sin usuario, el texto
  "Analiza con Stockfish…" pasa de un renglón a tres (ahora vive en 300). Y
  `#errores` y el panel del registro quedan en el DOM antes que la cabecera:
  si aparece un error, sale arriba del título y no debajo, **también en el
  celu** (el revisor lo aceptó: es la caja de excepciones, no la de mensajes).
- El revisor aprobó sin correcciones y retiró sus 8 entre el renglón y el
  campo: con los 16 del celu el campo cae en y 66, donde está el select con la
  entrada plegada, y al tocar "cambiar" el primer control no cambia de lugar.
- `mirar` mide la línea "inicio en la compu:" (la tuerca al borde del mes, la
  lista al techo de la tuerca, las dos quietas con "cambiar"), y el chequeo
  estático 7octies-b falla si la cabecera vuelve a ser hija del `body`.

**v0.144 [PC], la revisión de todo lo que responde al mouse y al teclado**
(Juan, 15-nov, después de la v0.139: *"quizás valga la pena una revisión a
fondo"*). Se repasó con la sospecha de la v0.139 —cosas medidas en el arnés y
nunca con un mouse de verdad— haciendo lo que el arnés no hacía: **dejar el
mouse quieto**, **soltar afuera** y **usar el teclado con algo abierto**.
Salieron seis fallas, todas reproducidas a escala 1 antes de tocar nada:

1. **La previa aparecía sola.** Cuando la lista se repinta o scrollea, el
   navegador le manda `mouseenter` al renglón que quedó debajo del puntero
   aunque el mouse no se mueva. Pasar jugadas con las flechas con el mouse
   apoyado en la lista hacía que a los 500 ms el tablero saltara a otra
   jugada; y un clic en una jugada, con "Mejor" prendida, borraba la flecha
   verde medio segundo después (la previa de la jugada en la que ya se está
   es el mismo tablero sin flechas). Ahora la previa la pide el mouse al
   moverse: se guarda dónde estuvo la última vez (`MOUSE_X`, `MOUSE_Y`) y un
   aviso con esas mismas coordenadas no cuenta; `PREVIA_I` es la jugada a la
   que apunta. Y la jugada elegida no tiene previa: es el tablero de verdad.
2. **La pieza quedaba pegada al mouse.** Soltándola afuera del tablero el
   `pointerup` no llegaba: quedaba en el aire y al volver seguía al puntero
   sin botón apretado, y el clic siguiente jugaba. El arrastre ahora captura
   el puntero (`setPointerCapture`) y busca la casilla de llegada por
   coordenadas (`casillaEn`), porque la captura le cambia el `target`.
3. **Arrastrar desde el tablero pintaba de azul** las coordenadas y el número
   de la barra: `#tablero { user-select: none }`.
4. **Alt+← y Cmd+← se los comía la app** (son "atrás" del navegador) y encima
   pasaban una jugada. Las flechas ahora van sin Ctrl, Alt ni Meta, como `n`
   y `p`.
5. **Las flechas cerraban la variante sin avisar** y se llevaban la línea
   probada, mientras los botones "‹ ›" y el deslizamiento la recorren. Ahora
   usan `atras` y `adelante`, los de los botones. **La rueda también** (hasta
   acá con una variante abierta no hacía nada, o sea que la página se iba
   para abajo) y **Escape sale de la variante**. `n` y `p` siguen saltando
   por la partida y la cierran, igual que un clic en la lista: ahí no hay
   ambigüedad. **Una variante sin jugadas no cuenta** (`pasarConVariante`; lo
   agarró el revisor): cualquier clic en el tablero abre una —"Elegiste a8"—
   y ahí flechas y rueda quedaban muertas; pasan por la partida, que la
   cierra. No va en `atras`/`adelante`, que son los del celu.
6. **Arrastrar la tira se cortaba** al salirse 15 px para arriba o abajo (de
   700 a 999, donde la tira existe): también captura el puntero, recién al
   pasar el umbral, así un clic sigue siendo un clic.

**Lo que se repasó y está bien:** las marcas con el botón derecho (soltar
afuera cancela, y el `desde` viejo lo pisa el apretón siguiente), `n`/`p`, la
rueda en la tira, y los `:hover` y cursores —todo lo que responde en la
Partida tiene `cursor: pointer` o `grab`—. **Lo que queda anotado y no se
tocó:** con Tab no se llega a las jugadas de la lista (no son enfocables);
↑/↓ e Inicio/Fin no hacen nada de ajedrez (chess.com: principio y final).
`mirar` imprime "mouse de verdad:" con doce medidas; chequeo estático
7nonies. No se ve en una foto. Capturas del celu idénticas al byte salvo
`inicio`, `inicio-cambiar`, `mes-seccion` y `ajustes-fondo`, por el número de
versión; de las de PC cambian `ancho-curva` y `tres-barra`, solo en dónde
quedó scrolleada la lista (el arnés pasa por otras jugadas antes).

**v0.143.1, el toque de los dos enlaces de la atribución** (revisor, sobre la
v0.143). Al pie de la página los enlaces tenían ~60 px de página debajo; al
final de la hoja de Ajustes quedaron con la tinta **a 17 px del borde de la
pantalla**, que en Android es donde vive la barra de gestos, y con un área de
toque de 15 px de alto cuando todo lo demás en esa hoja mide de 44 a 56. Dos
valores: el relleno de abajo de `#hojaAjustes` pasa de 16 a 24 (`--e-6`), y los
enlaces se agrandan con un `::before` absoluto (`inset: -16px -6px`), que es el
mismo recurso de `#cambiarUsuario` y `#verPegar` (§1.7 de `DISENO.md`). Medido
por el arnés a 386: **47×64 y 47×94**, separados 123 entre sí, 24 de aire hasta
"Mate a la vista" y la atribución a 24,5 del borde de la hoja. Visualmente no
cambia nada salvo 8 px más de aire abajo, y la hoja ya scrolleaba.

Y una captura nueva, `ajustes-fondo`: la de `ajustes` muestra la hoja **sin
scrollear**, así que desde la v0.143 la atribución no quedaba registrada en
ninguna captura y la comparación byte a byte de cada tanda no la cubría. El
arnés además imprime los dos toques y la luz hasta el borde, que es lo que hay
que mirar ahí.

Lo que el revisor decidió **no** tocar, y por qué: el pie se queda en `--tenue`
a 12,5 con 24 de margen —contraste medido 6,41:1, y subirle peso la haría lo
más luminoso del fondo de todas las pantallas cuando es una coordenada de
depuración—; el bloque de la hoja se queda en 16 arriba y 4 entre renglones,
que es el mismo aire que la hoja le da a cada grupo, y sin rótulo, porque el
rótulo trae su raya y anunciaría con la voz de "El análisis" lo menos
importante de la hoja; y los enlaces no van en `--acento` como los otros dos de
la app, porque el verde pondría la letra más chica como lo más vivo del final.

**v0.143, el pie es la versión sola** (Juan, 15-nov). El pie decía
`v0.142 · Piezas Cburnett de Colin M.L. Burnett, CC BY-SA 3.0.` en un solo
párrafo, todo en `--tenue` y `--t-leyenda`: *"siento que pierde fuerza la
versión, se pierde con todo el texto de los créditos"*. No estaba chica —son
siete caracteres al principio de noventa—, estaba **adentro** de un bloque de
texto, y la versión es la coordenada que él busca para saber si le llegó el
deploy (§4quater, §10). Las dos cosas pesan distinto y compartían renglón: una
se lee seguido, la otra es una obligación de la licencia que no lee nadie.
**La atribución se mudó al pie de la hoja de Ajustes**, pegada a la versión
completa que ya vivía ahí (`.ajCredito`, margen `--e-1`: las dos se leen como
un bloque, la ficha técnica al final de la hoja). El pie queda con la versión
sola, sin el ` · ` del final, que era el separador contra los créditos.
Tres cosas que vale saber:
- **La atribución sigue cumpliendo.** CC BY-SA 3.0 pide que sea razonable para
  el medio, y a un toque, en lo que hace de "Acerca de", es lo normal; lo que
  no se puede es enterrarla tres toques adentro (§4bis). Tiene **prueba
  propia**, y es la mitad que importa: una limpieza del pie se la llevaría
  puesta y nada lo gritaría. El `white-space: nowrap` del enlace viaja con
  ella (v0.126): sin él "CC BY-SA 3.0" se corta en dos.
- **El pie cuelga del `body`, no de una vista**, así que esos dos renglones
  estaban abajo de las tres pantallas, siempre. Se los ganó la página entera.
- **`.credito` pasó a llamarse `.pie`** en las tres reglas que lo nombraban
  (el `display: none` mientras carga la Partida, el `margin-left` del Resumen
  ancho de la v0.137, y la suya). Con los créditos afuera el nombre mentía. Y
  `.credito a { color: inherit }` se fue: en el pie ya no hay enlaces.

Juan lo pensaba como **pantalla propia de "Acerca de"**, "más a futuro", y
aceptó Ajustes por ahora: queda en la hoja de ruta. Una pantalla para tres
líneas que no se leen nunca es más máquina que lo que paga; cuando haya qué
poner (ayuda, licencias de los puzzles de lichess, el link del profe) se hace.
**v0.142 [PC], la previa se cierra si el mouse se queda en los segundos.**
Juan sobre la v0.141: *"no sé si me copa lo de los segundos… si se queda
también un rato sobre los segundos, cierre el preview"*. Mismo rato para
aparecer que para irse (§4trevicies). El arnés mide `ySeCierraSiSeQueda`.

**v0.141 [PC], la previa espera 500 ms y no se va al cruzar los segundos.**
Juan, usando la v0.140: subir la espera, y *"cuando quiero pasar al de al
lado, desaparece el preview, sospecho que por el texto de los segundos"*. Era
eso (§4trevicies): ahora la previa abierta queda hasta entrar a otra jugada o
salir de la lista (`.jugadas` o `.tira`). El arnés mide `sigueSobreLosSegundos`.
No se ve en una foto.

**v0.140 [PC], la previa espera 300 ms y no 120.** Juan, al usar la v0.139:
*"el delay del mouse por arriba me sigue pareciendo muy corto"*. Es una
constante (`DEMORA_PREVIA`); la salida sigue en 60. El arnés mide que a los
150 ms el tablero todavía no cambió. No se ve en una foto.

**v0.139 [PC], tres cosas del mouse reportadas por Juan usando la app.**
(1) **"Las mejores de acá" eran las respuestas del otro**: ahora son las que
había en lugar de la jugada que se mira, con el título que la nombra ("En
lugar de Bc5") y la jugada marcada si está entre las tres (§4novovicies, donde
está el porqué y lo que cambió al tocar una). (2) **La rueda sobre el tablero
pasaba 2 o 3 jugadas**: un evento ahora pasa una sola (§4trevicies). (3) **La
previa al pasar el mouse aparecía al instante**: espera 120 ms, y con una ya
abierta el renglón vecino no espera (§4trevicies). Prueba nueva para las
alternativas y la de mouse actualizada; `mirar` imprime los pasos de la rueda
de a uno, `esperaAntesDeAparecer` y `elVecinoNoEspera` en la previa, y saca
`ancho-alternativas-probada`. Capturas del celu idénticas al byte salvo
`inicio`, `inicio-cambiar` y `mes-seccion`, por el número de versión. Las dos
primeras salieron del mismo lugar: cosas de mouse de la v0.82 y la v0.89
medidas en el arnés y nunca con un mouse de verdad. Queda anotada en la hoja
de ruta una revisión de todo lo de mouse y teclado.

**v0.138, "cambiar" ya no cambia la cabecera del inicio** (lavado de cara
del revisor sobre la v0.126; celu y PC). Con la entrada abierta por
"cambiar" no había cómo salir sin buscar (Nielsen 3), y la cabecera era otra:
el renglón "Santico26 · cambiar" se iba y la tuerca se metía en la fila del
campo. Se dibujaron cuatro a 412×760 (`pruebas/maqueta-cambiar.mjs`, no se
commitea): A, "o pegar un PGN · cancelar" en el renglón del enlace; **B, la
cabecera se queda** y "cambiar" pasa a decir "cancelar", con el campo debajo;
C, un "‹" a la izquierda del campo; D, B con el título de la primera vez. Ganó
**B**: la salida está donde estaba la entrada y la tuerca vive arriba a la
derecha en los tres estados del inicio. A dejaba la salida lejos y la tuerca
saltando; en C el "‹" dice "volver a otra pantalla" en toda la app; D traía de
vuelta el h1 en medio del uso (lo que se sacó en la v0.120).
`cambiando(si)` (al lado de `entrada()`) pone o saca `body.cambiando`, el texto
y el `aria-expanded` del enlace; al cancelar, el campo recupera el usuario
guardado, para que un nombre a medio escribir no aparezca la próxima vez. En
la compu, Escape en el campo es cancelar. Ajustes del revisor: el campo a 16
del renglón (4 de margen + 12 de `gap`, el ritmo de la pantalla plegada); el
renglón del usuario con `flex: 1 1 0; min-width: 0` —**con un nombre largo
(chess.com deja 25 letras) la tuerca se caía a otro renglón y el mes bajaba
36**, ya pasaba plegada—, y ahora el nombre corta con "…"; y desde 1000 el
campo lleva `margin-right: calc(100% - 300px)`, porque con su tope de 300 la
base del 100 % no alcanzaba para mandarlo a su renglón y subía al de la tuerca. Y el área
de toque de "cambiar"/"cancelar" va con 4 a la derecha y no 10: con el nombre
largo queda al lado de la tuerca y las dos áreas se pisaban 5 px (§1.7).
Medido a 386 (corto y largo), 412, 1000 y 1280: tuerca y renglón quietos al
abrir y al cancelar. `mirar` saca dos capturas nuevas, `inicio` (plegada,
como arranca para Juan) e `inicio-cambiar`, e imprime "inicio, cambiar:";
chequeo estático 7octies. Las otras capturas del celu, idénticas al byte salvo
`mes-seccion` por el número de versión.

**v0.137 [PC], el Resumen al ancho del grupo, y su tabla traspuesta**
(revisor, v0.125; y lavado de cara del revisor sobre la primera versión).
Debajo de la Partida el Resumen medía 1082 fijo y centrado, y el grupo de
arriba otra cosa según la escala (1029 a 1280, de la columna a al panel): dos
cajas centradas de anchos distintos. Ahora va **de la columna a al borde del
panel**, como la barra, el título y la curva, y el pie (`.credito`, `.pie` desde la v0.143) con él. Los
dos números (`--resIzq`, `--resAncho`, sobre el `body` porque el pie también
los usa) los pone `ubicarResumen()`, que llama `ubicarGirar()` y también el
`resize` de la ventana: van en píxeles de la página, y con el tablero en su
tope de 680 el `ResizeObserver` del tablero no se entera de que el grupo, que
va centrado, se corrió. Con la barra vertical arranca en la columna a, no en
la barra, igual que el título.
**El revisor frenó eso solo como parche**: con el marco puesto quedaba a la
vista el armado del celu estirado a ~1030 —las dos tarjetas partidas al medio,
~700 px entre "Brillante" y su número, cada jugador en dos x distintas—. Se
dibujaron cuatro (`pruebas/maqueta-resumen.mjs`, no se commitea): A, la de
hoy; B, cada jugador una columna con su tarjeta arriba (prometía alinear y no
alineaba, y columnas de 400 para un número); C, tabla bajo el tablero y
tarjetas apiladas bajo el panel (dos pedazos); **D, la tabla traspuesta**, que
ganó: una fila por jugador que arranca con nombre, precisión y mediana y sigue
con los diez recuentos; las categorías de cabecera (ícono en 14/700, nombre en
leyenda); los ceros en tenue. Misma pregunta —cuántas de cada una tuvo cada
uno—, dada vuelta. La página se acorta ~220 px. Ajustes del revisor: los
recuentos en la **línea de base de la precisión** (el nombre va `absolute`
para que el primer renglón de la celda sea el de la precisión, y la fila
alinea por `baseline`), cuerpo 16, y la primera columna en
`clamp(150px, 15 % de --resAncho, 190px)` —**el `clamp()` con % no lo toma una
tabla fija**: la columna quedaba en ~106 y "mediana" se partía—. Entre
rótulos de cabecera quedan 21 px a 1000 y 31 a 1280. La cabecera va alineada **arriba**:
a 1000 "Error grave" se parte en dos y, alineado abajo, su ícono subía.
`#resumenAncho` lo arma `pintarResumen()` junto con la de siempre; vive en
`.resAncho` (escondida fuera de la Partida ancha) y lleva
`data-traspuesta="resumen"`, que el chequeo 2 entiende como "la misma tabla,
comparte leyenda". **Ojo con `.soloAncho`**: ya existía (una fila de los
ajustes), y reusarla rompió `mirar`.
El hueco de arriba del Resumen a 1000 (~170 px desde Girar) **se queda**: es
el relleno de `#zonaRevision` para que el Resumen no asome cortado en la
primera pantalla. A 1280 son ~42.
Medido en las dos formas a 1000, 1280 y 1920: bordes en 0 y 0, sin desbordes.
`mirar` imprime "resumen al ancho del grupo:" (las tres formas, a 1280, con
"traspuesta" si se ve la de la compu y no la del celu); chequeo estático
7septies. Celu: idéntico al byte salvo `mes-seccion`, por el número de versión
del pie.

**v0.136 [PC], la barra horizontal arranca con la columna a** (revisor,
v0.132; leve, ya estaba). Medía el ancho del grupo entero (`.parriba` cruza
las dos columnas) y arrancaba 22 a 28 px antes que las casillas, sobre los
números de fila; el borde derecho ya caía con el del panel. Ahora
`#zonaRevision > .parriba > .evalh` lleva `margin-left: var(--izqCurva)`, el
mismo que alinea la curva de abajo con la columna a (lo calcula
`ubicarGirar()` con la escala del tablero). Medido a 1000×700, 1000×900,
1280×800, 1600×900 y 1920×1080: barra y casillas arrancan en el mismo píxel, y
la barra termina con el panel. Se eligió "de la columna a al borde del panel"
y no "solo sobre el tablero": es el renglón de las casillas que ya siguen el
panel y la curva, y la barra es el estado de toda la vista, no del tablero.
**El título va con ellas** (lo pidió el revisor): quedaba 3 a 8 px corrido
según la escala, casi alineado, que se ve peor que corrido del todo.
`.cabTit` lleva `margin-left: calc(var(--izqCurva) - 26px)` —26 es lo que
ocupa el volver: 22 de chevron, −6 de margen y 10 de `gap`— y el volver queda
colgado sobre los números de fila, como estaba. Vale también con la barra
vertical, la de fábrica: el título arranca con la columna a.
`mirar` imprime "barra horizontal:" (izquierda, derecha y título, todo en 0,
medido el título con un `Range`); chequeo estático 7sexies. Celu: idéntico al byte salvo `mes-seccion`, por el número de versión
del pie.

**v0.135 [PC], la curva baja debajo del tablero cuando sobra alto** (lavado
de cara del revisor, v0.125). De 1000 a ~1100 de ancho con 900 de alto el
tablero lo manda el ancho y quedaban ~250 px vacíos abajo. Se dibujaron cuatro
a 1000×900 y 1100×900 con la barra vertical (`pruebas/maqueta-angosta.mjs`, no
se commitea): A, la de hoy; B, cuadritos y curva debajo del tablero; C, la
columna de 700 a 999 estirada; D, B con el panel en 300 y el tablero más
grande. El revisor dijo ninguna tal cual y eligió una quinta, **E**: solo la
curva baja, los cuadritos quedan con la tarjeta. B separaba la tarjeta de sus
cuadritos por 500 px en diagonal (debajo del tablero se leen como datos del
tablero); C tiraba 330 px a los costados y cortaba los cuadritos; D partía en
dos renglones los textos del panel y a 1100 no ganaba nada.
- **No va por ancho sino por una condición**: `ubicarCurva()` pone
  `.curvaAbajo` en `#zonaRevision` cuando el lado que pide el alto, menos 62
  (16 de aire y 46 de curva), alcanza al que deja el ancho (las mismas cuentas
  que `--ladoTab`, con el panel de 340 a 380 y 64/80 según la barra). Una media
  query no puede restar vh de vw. La llaman `ubicarGirar()` y un listener de
  `resize` propio: el observador de `.revtab` no se entera de un cambio de
  alto con el tablero topado por el ancho. Medido: se cumple a 1000×900,
  1100×900 y 1440×900 (ahí el tablero está en el techo de 680); no a 1366×768
  ni a 1280×800, que quedan como antes, byte a byte en `ancho-*`.
- Grilla con la clase: filas `auto auto auto 1fr auto`, `.pmedio` en 2/5, la
  curva en la columna 1 fila 5 y la lista en 4/6 con `min-height: 100%`. La
  curva va al ancho de las casillas (`--izqCurva`, lo pone `ubicarGirar()`) y
  a 16 de la fila de Girar (`calc(--e-4 - 10px)`: 10 es el margen de
  `.revtab`). El relleno del Resumen resta los 62. Medido a 1000×900: Girar
  termina en 642, la curva 658–704, "‹ ›" termina en 704; la lista muestra 10
  renglones en vez de 4–5. A 1100: 722–768.
- **La lista no deja medio renglón arriba** (revisor): al bajar para mostrar
  la jugada elegida se baja hasta el borde del renglón siguiente; medio
  renglón abajo se acepta, avisa que hay más. Al llegar a la última jugada
  sigue bajando del todo, porque el cierre tiene que verse.
- Lo que deja el revisor: con E siguen sobrando ~190 px abajo a 1000×900, con
  las dos columnas cerradas a la misma altura. Si algún día se quiere usar, la
  pregunta es qué otra cosa merece estar a la vista (¿las tres mejores
  desplegadas?), no estirar lo que hay.
- Chequeo estático 7quinquies. Celu: idéntico al byte salvo `mes-seccion`,
  por el número de versión del pie.

**v0.134, tres categorías que decían algo falso** (revisión de las
evaluaciones, H1, H2 y H4 de §8; aprobadas por Juan el 15-nov). **Mueve los
conteos de las tablas**; la precisión no cambia.
- **H4: la mejor del motor nunca es mala.** El bloque de `esMejor` (con
  Brillante y Genial adentro, Genial ahora en `esGenial(d)`) pasó arriba de los
  cortes, como proponía §8 desde la v0.95. El 17. Bxe2 de Juan salía
  Imprecisión con pérdida 0,67.
- **H1: el Error grave va antes que la Omisión de material.** Con pérdida ≥ el
  corte de grave, es Grave aunque hubiera una captura para hacer; la frase
  "Había X…" se sigue diciendo. El **mate soltado sigue siendo Omisión** valga
  lo que valga, porque ahí la pérdida está saturada por el tope de 1000. La
  tabla del desglose de las malas (§4, "Destino") sigue cerrando sola: Omisión
  ahora solo recibe mates soltados.
- **H2: el sacrificio se mide con `enPeligro`**: la pieza que movió queda en
  peligro de verdad y lo que comió vale menos que ella. Una recaptura no es
  sacrificio. **Un peón sí puede ser Brillante** (Juan, 15-nov).
  `entregaMaterial` quedó definida sin uso hasta la v1.0.8, que la borró.
- Medido en 1.075 jugadas, modo crítico: omisión → grave 20, imprecisión →
  mejor 13, error → mejor 3, imprecisión → genial 6 (eran mejores con hueco que
  la imprecisión tapaba), brillante → mejor 1 (15… Bxd6). En amigable, omisión
  → grave 19 y casi nada más. Cuatro pruebas viejas fijaban el orden anterior
  y se actualizaron; tres nuevas.

**v0.133.1, tres frases chicas de la revisión** (parche: solo texto).
- El ataque doble ya no nombra dos veces la misma pieza: una captura que
  corona son cuatro jugadas a la misma casilla, y ahora `amenazadas` junta por
  casilla.
- Después de coronar ataca la pieza que **quedó**: "con una dama", no "con un
  peón". Vale también para el corte de "vale más que la que ataca".
- Sin eco: si "Había X…" ya nombra la jugada, no se dice además "El rival
  acababa de errar: X lo cobraba" (23 de 1.075 tarjetas). Queda "Había", que
  dice qué se ganaba. Tampoco cae a "lo cobraste", que ahí sería falso.
- Medido: de 8 frases visibles falsas a 5, y las 5 son las conocidas (4 del
  verificador y el Brillante de H2). 3 pruebas nuevas.

**v0.133, el jaque ya no decide qué está clavado, salvado o atrapado** (revisión
de las evaluaciones, 14 y 15-nov; detalle en §8, "La revisión de las
evaluaciones"). Lo reportó Juan con capturas: "Clava la torre de a8" en 3.
Qxe5+, "Salva el caballo" y "Clava el peón de d2" en 4… Qxe4+, "Salva el alfil
de g4" en 9… f5, 10… Be7 y 11… Kd7. Medido sobre 1.075 tarjetas: **143 frases
visibles falsas antes, 8 después** (y 4 de esas 8 eran errores del
verificador; ver §8).
- **`enPeligro(tablero, sq)`** reemplaza a "queda comible con las jugadas
  legales" en `colgadasDe`. Es geometría, no mira el turno ni el jaque: el
  rival ataca la pieza y, o nadie la defiende (`sinDefensa`), o la ataca algo
  que vale menos (`menor`). Devuelve el motivo y con qué pieza. Antes el jaque
  rompía las dos puntas: dando jaque, toda pieza colgada salía "salvada"; en
  jaque, la recaptura era ilegal y al salir del jaque "se salvaba" lo que
  estaba bien.
- **`atacantesDe`** no cuenta una pieza clavada contra su rey que tendría que
  salir de la línea (7. Nc3 "salvaba" e4 con un caballo clavado), y **el rey
  defiende solo si nadie más ataca la casilla**. Los dos huecos los encontró el
  verificador independiente sobre la primera versión del arreglo.
- **`estaClavada`** es geometría (`quienLaClava`): del rey a la pieza nada en
  medio, y pasando la pieza, un deslizador rival del tipo de la línea. Antes
  sacaba la pieza y miraba si el rey quedaba en jaque: con el rey ya en jaque,
  todo lo alineado daba positivo (diez "clavadas" en 3. Qxe5+).
- **`estaAtrapada`** cuenta las salidas sin mirar el jaque (`legal: false`) y
  acepta como salida comer algo que vale lo mismo o más. Antes, 26 de 27
  "Atrapa" eran falsas, todas en jugadas con jaque. En 3. Qxe5+, ahora la
  tarjeta dice "Atrapa la torre de h8: no tiene salida", que es cierto (y la
  jugada siguiente fue 4. Qxh8).
- **"Salva/Saca" se calla** si la pieza se fue a otra casilla en peligro, si
  la jugada comió algo que vale lo mismo o más (el "Salva tu peón de c2" del 17.
  Bxe2, que se comió la dama) y si la jugada da mate.
- **Frase nueva para el motivo `menor`**: "Salva/Saca tu X de Y, que estaba a
  tiro de un peón" y "Tu X de Y queda a tiro de un caballo", con la marca "a
  tiro". "Sin defender" queda para lo que es eso. Sin género a propósito (lo/la).
- 10 pruebas nuevas, seis con las posiciones reales de Juan. Las capturas del
  celu cambian porque `mirar` muestra la jugada con la explicación más larga, y
  "a tiro de un caballo" alarga otra: verificado, no hay filtración de PC.

**v0.132 [PC], las piezas comidas arriba y abajo del tablero** (lavado de
cara del revisor, v0.125). La columna de 64 entre el tablero y el panel
quedaba vacía en la apertura: una calle de ~120 px con Girar solo en el medio.
Se dibujaron cuatro a 1280×800 y 1000×700, en la inicial y en la jugada 14: A,
la columna de hoy; B, arriba y abajo del tablero como chess.com; C, una fila
en el panel (lejos del tablero, un código izquierda/derecha para aprender, le
roba un renglón a la lista y alarga la página a 1000×700); D, la columna a la
izquierda (la misma calle, mudada). El revisor eligió **B con ajustes**:
- `.comidas` ya no ocupa lugar: es absoluta y cubre las casillas (la ubica
  `ubicarGirar()`, que tiene la escala del SVG). `#cArriba` queda 8 encima de
  la fila 8, en el margen del SVG; `#cAbajo`, 4 debajo de la caja del SVG
  (~7-8 debajo de las letras a-h), en un renglón fijo de 32: no salta nada con
  la primera comida. Con el tablero girado cambian de renglón con el jugador
  (lo hacía ya `pintarComidas`).
- **Girar va abajo a la derecha**, 32×32 con ícono de 20 (§1.7, puntero fino),
  alineado al borde de la columna h, en el renglón del que juega abajo —que es
  lo que cambia—. Arriba sobre h8 se pegaba a la barra horizontal (0,4 px).
- 32 de la casilla h al panel (§1.5): `column-gap: max(4px, 32px - --mTab)`.
- `--ladoTab`: el ancho deja de reservar los 64 (184 → 120) y el alto suma el
  renglón (78 → 80 con la barra horizontal, 52 → 64 con la vertical, medido:
  Girar termina a ≥8 del borde a 1280×720 con las dos). Con la horizontal la
  fila 8 se aparta 36 de la barra (`.revtab` con `margin-top: max(10px, 36px -
  --mTab)`) para que entre la pastilla de arriba con 8 de cada lado.
  `.revtab` lleva `padding-bottom: 36px`, y la lista y el relleno del Resumen
  lo descuentan: el panel sigue terminando con las casillas (0 px, medido).
- Medido: a 1000×700 las casillas pasan de ~437 a 496; a 1280×800 casi igual
  (617 con la horizontal, 624 con la vertical, que es el tope). Sin scroll de
  costado en 1000, 1280, 1500 y 1600. Celu: idéntico al byte.
- Chequeo estático 7quater; la prueba de `--ladoTab` con los números nuevos.

**v0.131, la fila de datos cuando no hay jugada** (lavado de cara del
revisor, v0.124; celu y PC, es la misma fila). En la posición inicial Pérdida,
Caída y Pensó decían "—": tres cajas vacías con el mismo peso que Mejor, la
única que sirve ahí. Se dibujaron cinco sobre la app a 412×760, todas sin
cambiar el alto de la fila: A, los "—" de hoy; B, solo Mejor (tres cuartos
vacíos bajo una curva de todo el ancho: "armada con pedazos"); C, una franja de
tres columnas con una leyenda; D, huecos punteados sin valor (parecen campos
para llenar); E, nada (se pierde tocar Mejor justo al arrancar). El revisor
eligió **C sin la caja**: un cuadro con borde que solo aclara se lee como un
campo más; suelto se lee como leyenda de Mejor. Lo que queda:
- `#mLeyenda` (`.leyInicio`) en `.metricas`, escondido salvo con la clase
  `enInicio` en la fila, que también esconde los tres cuadritos. Tenue,
  12,5 px (el tamaño de la leyenda, §1.4), interlineado 1,35, desde la 2.ª columna, centrado con Mejor a 0,9 px (medido
  con `Range`). La fila sigue en 51,5: no salta nada al ir a la jugada 1.
- El texto: "Pérdida, caída y lo que pensó, desde la primera jugada." (dos
  renglones a 386 y a 412), y si la partida no trae ningún reloj "Pérdida y
  caída, desde la primera jugada." (uno): no promete un dato que no va a llegar.
- **Pensó sin reloj dice "sin reloj"**, en tenue y peso normal (`.sinDato`), y
  no el "·" de `tiempoCorto`, que era un glifo para descifrar; "—" tampoco,
  porque dice "todavía no". Entra a 386 a 15 px. Las tablas siguen con el "·".
- Chequeo estático 7ter.

**v0.130, la apertura en castellano, y nunca cortada** (lavado de cara del
revisor, v0.123; Juan, 10-nov: no sabe si le copa de subtítulo, *"sobre todo
cuando el nombre es muy largo"*). Celu y PC: es la barra de título de la
Partida, la misma en los dos. Se dibujaron cuatro a 386 sobre la cabecera de
verdad, con tres nombres cada una: A, solo la familia ("Apertura italiana");
B, familia y primera variante; C, el nombre completo traducido (se sigue
cortando); D, la barra de un renglón y la apertura en la tarjeta mientras dura
el libro. El revisor eligió **B con ajustes**: D hace saltar el tablero 17 px
al entrar y salir del libro y el nombre se va cuando termina, C se sigue
cortando, A pierde lo que sirve para entrenar (Najdorf, Giuoco Piano) y queda
como respaldo adentro de B. Lo que queda:
- `aperturaEs(nombre)` (al final del bloque de análisis, así se prueba en
  node) devuelve `{ largo, corto }`: "Apertura italiana: Giuoco Piano" y
  "Apertura italiana". Dos puntos y no "·" (el "·" ya separa datos del mismo
  nivel en el renglón de arriba); "Apertura"/"Defensa" se quedan.
- **La familia** sale de una regla (la palabra del tipo —Defense, Opening,
  Gambit…— va adelante) y tres diccionarios chicos: adjetivos con su femenino y
  masculino (`AP_ADJ`), complementos con "de" (`AP_DE`) y nombres propios con
  nombre castellano (`AP_PROPIO`: Londres, Zaragoza, Moscú). Las 149 familias
  salen limpias; `AP_FIJO` tiene las raras (Ruy Lopez → "Apertura española").
- **La variante** es solo la primera parte después de los dos puntos, y se
  muestra **solo si cada palabra es un nombre propio o una que sabemos
  decir**; si queda una palabra de `AP_INGLES` (la lista de las palabras en
  inglés que aparecen en el libro), o un prefijo Anti-/Pseudo-/Semi-…, va la
  familia sola. Un castellano a medias es peor que no decirla. También se
  rechazan las compuestas con gentilicio inglés ("Czech-Indian", "Nimzo-Dutch")
  y las que llevan números ("System3"): pasaban por apellido y las encontró el
  revisor recorriendo las palabras con mayúscula de la salida. Una variante
  hecha solo de adjetivos es una variante sin decirlo: "Closed" → "variante
  cerrada", "Accelerated Dragon" → "variante del dragón acelerado". Si son solo
  nombres propios va pelada ("Defensa siciliana: Najdorf"); con un adjetivo,
  con su palabra ("variante del avance", "ataque clásico"). Sale variante en
  2.486 de los 3.329 nombres.
- **Familias comodín** (`AP_COMODIN`: peón de dama, peón de rey, defensa
  india…): no dicen nada, así que va la variante sola ("Sistema Londres
  acelerado").
- **Nunca "…"**: `ajustarApertura` pone el largo y, si el renglón desborda
  (`scrollWidth > clientWidth`, medido en píxeles), el corto. Un
  `ResizeObserver` sobre el renglón vuelve a medir al girar o cambiar la
  ventana y cuando la Partida aparece (se pinta escondida, y ahí todo mide 0).
  **Y `pintarEstado` la vuelve a medir**: mientras se ve el estado o un aviso
  (`avisar`, 2,5 s) la apertura está escondida y no se decide; al vaciarse el
  estado el renglón no cambia de ancho, el observador no salta, y volvía el
  "…" (lo reprodujo el revisor a 386, navegando con un aviso a la vista).
  Medido con la partida de prueba: el largo entra de 300 a 1600; a 280 pasa a
  la familia, y vuelve al ensanchar. Largo: mediana 32 letras, p90 44, máximo
  62; corto, máximo 37 (entran ~45 a 386).
- Prueba de unidad que recorre los 3.329 nombres y falla si a la salida queda
  una palabra de `AP_INGLES`. **Si se suma una palabra al libro que no está en
  la lista, pasa por apellido**: la lista hay que agrandarla a mano.
- Duda para Juan: si la apertura de subtítulo, ya sin cortarse, le copa; la
  otra es la barra de un renglón y la apertura en el Resumen (no se dibujó).

**v0.129, la precisión de la fila dice qué es: "prec. 89"** (lavado pedido
por Juan sobre la v0.128: *"el número suelto no sé si se entiende"*; celu y
PC, inicio y Mes). Se dibujaron seis con `tira()` a 386 sobre la fila de
verdad: el número suelto, "89%", pastilla neutra como el archivo de
chess.com, "prec. 89", una diana chica delante, y una estructural (columna
propia a la derecha con un renglón de encabezado). El revisor eligió la
palabra: el "%" al lado de "Ganada" se lee como probabilidad de ganar, la
pastilla le da peso a un dato secundario (y con "sin analizar" pesa más que
el resultado), la diana es el glifo chico que hay que descifrar (§2 de
`DISENO.md`, el `½-½`) y el encabezado se va con el scroll en la lista larga
del Mes. Las tiras no se commitean; lo que queda:
- `filaDePartida` antepone `prec.` + espacio duro **solo cuando la precisión
  es un número**. "sin analizar", "analizada" y "asistida" ya dicen qué son y
  van solos. El "—" que ponía el Mes donde no había precisión se fue (otro
  glifo mudo): ahora no va nada. Mismo tono tenue y tamaño de leyenda.
- Medido a 386: "prec. 100" mide 58 y "sin analizar" 66; el rival sigue a 8
  del resultado (caja), y el nombre largo se recorta con "…" como antes.
  "prec." y no "precisión" porque la palabra entera recorta el rival en más
  filas.
- En la compu la columna 4 de 5.5em (77 px) entra "prec. 100" y "sin
  analizar" sin cortar (`scrollWidth` = `clientWidth`). Sin encabezado.
- Chequeo estático 7bis: que `filaDePartida` lleve el "prec." y que el guion
  mudo no vuelva a `pintarLista`.
- Duda para Juan: si "prec. 89" ensucia la fila, la otra es "89%" (más limpio,
  más ambiguo).

**v0.128.2, [PC] el inicio y el Mes pasan a dos columnas en 1000, no en 950**
(revisor, al revisar la v0.128.1). Desde la v0.125 el body se ensancha a 1110
recién en `@media (min-width: 1000px)`, pero las dos columnas del inicio y del
Mes seguían arrancando en 950: entre 950 y 999 la grilla se armaba adentro de
~672 y a la lista le tocaba lo que sobraba —`#partidas` en 340 con el rival en
66, y `#mesLista` en 240 con **el rival en 0 px** (se veía "Ganada · 89 ·
fecha" sin nombre)—. Media pantalla de un monitor de 1920 da 960. Los cinco
`@media (min-width: 950px)` (la fila del campo, `.iniGrid`, `.mesGrid` y sus
dos sticky) pasaron a 1000: **cada pantalla cambia de forma en el mismo ancho
que el body**. Medido de 940 a 1100: el rival siempre en 210 y ningún nombre
cortado; entre 950 y 999 se ve igual que a 949 (lista de 640 en el inicio, 672
en el Mes). La corrección de lo que dijo la v0.128.1: con la grilla de antes,
a 950 el rival tenía 78 y no 66 (el `column-gap` de la columna de aire seguía
aunque ella midiera 0); con el corte en 1000 deja de importar. Celu igual al
byte salvo la versión.

**v0.128.1, [PC] la fila de la lista: el resultado pegado al rival**
(revisor, v0.122). A 1280 quedaban 281 px entre el nombre y "Ganada", y el
resultado se leía con los datos tenues y no con el rival. Tres variantes en el
inicio a 1280×900 (`pruebas/maqueta-fila-pc.mjs`, no se commitea): **A** la
lista en 520 y el grupo centrado, **B** el rival con tope y el resultado pegado,
**C** el rating del rival en el hueco. **El revisor eligió B**: desde 700 la
grilla es `minmax(0, 15em) 5.2em minmax(0, 1fr) 5.5em 3.6em` (precisión y
fecha con `grid-column` 4 y 5); el aire queda antes de los datos de la derecha
y la lista sigue en 640, con el mismo borde que las tablas del Mes (la A lo
rompía ahí). Vale para las dos listas. Medido de 700 a 1600: con los nombres de
prueba nada se corta, salvo entre 950 y 999, lo que arregló la v0.128.2. **El grupo del
inicio no se centra** (empieza en 99 y sobran 210 a la derecha a 1280): inicio,
Mes y Partida arrancan en el mismo borde, y centrar uno haría saltar el
contenido al cambiar de pantalla. Celu: igual al byte salvo la versión.

**v0.128, la lista del Mes pasa a sección: "Partida por partida"** (lavado
de cara del revisor, v0.119). Al fondo del Mes había un `<h2>Partidas</h2>` de
18 —el título más grande de la pantalla, con el mismo nombre que el "‹
Partidas" de arriba—, una leyenda y `#mesLista` en una caja con scroll de 34vh
y filas de formato viejo ("vs rival · precisión 88.5 · 18 jugadas · 8/8/2025",
fecha de EE.UU., en dos renglones). Tres variantes sobre la app con 30
partidas, a 412×760 y 1280×900 (`pruebas/maqueta-lista-mes.mjs`, no se
commitea): **A** una sección más al final; **B** sacarla (la salida es el
volver, que lleva a la misma lista); **C** cinco filas arriba, después del
resumen, con "Ver las 30". **El revisor eligió A**: al Mes se entra a mirar
números, abrir una partida desde ahí es de vez en cuando, y para eso está el
inicio a un toque; C ponía una copia de la pantalla de la que venís antes de
las estadísticas, y B la contó como "borrar algo que Juan usa" (queda como
duda). Lo que quedó:
- `details.seccion` "Partida por partida", **cerrada** como las otras, con su
  "?" (`#capLista`, por `pintarLeyenda`): dice de qué mes son —`pintarLista`
  lista siempre el mes cargado, aunque el selector diga "Todo lo analizado"—,
  que se tocan para abrir, y que las asistidas no entran en los números. Dice "de cualquier ritmo" porque la lista **no sigue** al selector de
  ritmo ni al de fuente, a diferencia de las tablas de alrededor
  (`datosDeTablas`); ya era así antes, y si debe seguirlos queda para el lavado
  de las secciones del Mes (revisor).
- **Las filas son las del inicio**: `filaDePartida(g, i, prec, sel, cab)` las
  escribe para las dos listas, y el CSS de la fila va con `:is(#partidas,
  #mesLista)`, también la grilla de columnas desde 700. Sin el scroll de 34vh
  (`#mesLista.lista { max-height: none }`): un scroll adentro de otro al fondo
  de la página solo estorbaba.
- La partida **asistida** dice "asistida" en el lugar de la precisión, tenue,
  como "sin analizar" en el inicio; se fue el "ASISTIDA, fuera del promedio".
- `#seguirMes` quedó **afuera** de la sección (adentro de una cerrada no se
  vería), en `.filaSeguir`, 16 debajo; sin el botón la fila no se dibuja.
- PC: en la columna derecha, al final, igual que en el celu. Hereda los ~390 px
  vacíos entre rival y resultado de la lista del inicio a 1280: es el ítem
  "[PC] La fila de la lista a 1280", que ahora vale para las dos.
- De paso, dos pruebas de la compu estaban en rojo desde la v0.126.1: buscaban
  el primer `@media (min-width: 950px)` y caían en la regla de una línea de
  `.cabInicio > .campo`. Ahora buscan el bloque que abre renglón.

**v0.127, la barra de progreso en verde** (Juan, 11-nov, sobre la propuesta de
`DISENO.md` §1.10). `.barra > i` pasó de `currentColor` (`--texto`) a
`--acento`: 4,9:1 contra el riel en `--linea`. Es una sola regla y pinta los
dos lugares: la barra del inicio y la raya de 3 px de arriba de la Partida y
las vistas.

**v0.126.1, [PC] los bordes de la entrada** (revisor, sobre la v0.126). Con el
PGN abierto a 1280 había tres bordes derechos que no coincidían con nada: la
fila del campo en 499 (tope de 400), el textarea en 739 (el tope de lectura de
640) y la columna del mes en 399. Desde 950 la fila del campo tiene tope de
**300** (termina con la columna del mes; el campo queda en 207) y `#zonaPegar`
usa el ancho entero del inicio, `300 + 32 + 640`, como la lista y la tuerca.
Medido a 1280: Buscar 314–399, mes 99–399, PGN 99–1071, lista 431–1071. De 700
a 949 (una columna de 640), desde la **v0.126.2**, no hay tope: la fila llena la columna hasta la
tuerca y termina en el mismo borde que el PGN y la lista (con 400 quedaba en
463, sin coincidir con nada; revisor).

**v0.126, la entrada desplegada** (lavado de cara del revisor, v0.120). Con
"cambiar", o sin usuario guardado, el renglón tenía campo de 44, "Buscar" de 44
y "o pegar un PGN" chico de 36: tres alturas y dos pesos; y sin usuario el campo
medía 145 y cortaba el placeholder ("usuario de ches"). Cuatro variantes sobre
la app a 412×760 (`pruebas/maqueta-entrada.mjs`, no se commitea): **A** el PGN
como enlace de texto debajo del campo, **B** el PGN fuera de la entrada (un
enlace en el párrafo la primera vez, la hoja con "cambiar"), **C** un
conmutador "Usuario | PGN" arriba del campo, **D** un "⋯" al lado de Buscar.
**El revisor eligió A**: buscar un usuario y pegar un PGN son dos fuentes de
partidas distintas y la segunda es rara, así que pesa como "cambiar" (§2,
frecuencia de uso). B mezclaba una acción con las preferencias, C le daba a lo
raro un control a todo el ancho (el error de la v0.113) y D era un glifo para un
menú de una sola opción.
- `#usuario` es `flex: 1` siempre (antes solo con "cambiar"): 291 a 412, 265 a
  386, y el placeholder entra entero. [PC] `.cabInicio > .campo` con tope de
  400 desde 700 de ancho (el campo queda en 307 a 1280; si no, ~540).
- `#verPegar` es enlace: acento, 14, renglón de 20, solo en su renglón con
  `margin-right: 100%`. **El toque de 48 va justo**: 12 arriba hasta el campo
  y 16 abajo hasta lo que sigue (el mes, o el PGN abierto, que pasó de 10 a 16
  por eso). Medido: campo hasta 60, toque 60–108, mes y PGN desde 108.
- El enlace abre y cierra (`verPgn`): dice "cerrar el PGN" abierto, con
  `aria-expanded`; "cambiar" lo arranca cerrado.
- "Usar este PGN" pasó de chico (36) a secundario (44), como Buscar: es la
  acción de su renglón. El placeholder del textarea, en la letra de la app
  (lo pegado sigue en mono).
- El pie no corta "CC BY-SA 3.0" en dos renglones a 386 (`white-space:
  nowrap` en el enlace; revisor).
- `mirar` no fotografía el inicio, así que la comparación del celu sale igual
  salvo el número de versión del pie en `mes-seccion`.

**v0.125, [PC] la Partida en la compu, de nuevo** (lavado de cara: Juan, 9-nov,
sobre la v0.118, *"horrible"*). Cuatro variantes dibujadas sobre la app a
1280×800 y 1500×900 (`pruebas/maqueta-pcpartida.mjs`, no se commitea): **A**
panel a la derecha con la tira (tablero 632), **B** tres columnas (564, la
izquierda vacía de la mitad para abajo), **C** la de hoy ajustada (512, los
cuadritos seguían cortados), **D** = A sin la tira (676). **El revisor eligió
D** con ajustes, y quien programa juzgó dos de ellos distinto:
- **El corte de la Partida pasó a 1000** (revisor, segunda vuelta): el bloque
  grande de la compu, el de Girar (`width >= 1000px`), el de 700 a 999 y
  `CORTE_ANCHO` (evaluación de fábrica, tira, Girar) se movieron juntos; los
  `@media` del inicio y del Mes siguen en 950. En 950 el tablero bajaba de 617
  a 446 al cruzarlo (171, más que los ~150 que cuidaba la v0.118) y el cuadrito
  Mejor, a 74, cortaba "la jugada". En 1000: 617 → 476.
- **Grilla** (`@media (min-width: 1000px)`): `max-content var(--panel)`, centrada.
  Izquierda: `.parriba` en la fila 1 y `.pmedio` en las filas 2 a 5. Derecha:
  `.tarjetas`, `.pabajo` (cuadritos), `.curva` y `.colLista`, una por fila; la
  lista llena lo que sobra con `height: 0; min-height: calc(100% - …)`, así no
  estira la fila (`minmax(0, 1fr)`). **El panel arranca y termina con las
  casillas**, no con la caja del SVG: `--mTab` = `--ladoTab` × 15 / 366 es el
  margen de coordenadas en pantalla, y lo usan la tarjeta (arriba), la lista
  (abajo), la barra (`margin-block`) y las comidas (`padding`). Medido a
  1280×800: casillas 94–718, barra 94–718, tarjeta desde 94, "‹ ›" termina en
  718.
- **La página mide lo que mide el conjunto**: el cuerpo se suelta solo en la
  Partida (`body.enVista:has(#zonaRevision:not(.oculto))`) y el Resumen queda en
  1082 centrado. Con el tope de 1110 o 1500 el tablero quedaba en el medio de
  una columna estirada con huecos de 150. Ojo: con `max-content`, todo lo que
  vive en la columna tiene que tener ancho escrito o cero: la caja del tablero
  lleva `width: var(--ladoTab)` (si no, mide los 300 de fábrica de un SVG) y la
  tira sin lista `width: 0; min-width: 100%` (si no, la partida entera en un
  renglón la estira a 2700).
- **El tablero**: `--ladoTab` = el menor entre el alto (pantalla − cabecera −
  52 con la barra vertical, −78 con la horizontal) y el ancho (`100vw −
  --panel − 184`), con
  piso 360 y techo 680. 1280×800: 512 → 680. 1600×720: 620, 24 de aire abajo.
  **`--panel` crece de 340 (en 1000) a 380 (en 1110)** en vez de saltar: con un
  corte en 1110 el tablero pasaba de 609 a 550 al agrandar un píxel la
  ventana. Medido (900 de alto): 999 → 617 (columna del celu), 1000 → 476, 1050
  → 508, 1109 → 545, 1110 → 546.
- **La tira se muda al pie de la lista** (`pintarRevision`, por DOM: vive en
  `.pmedio`, que la grilla no puede partir) y ahí muestra solo "‹ ›" como dos
  botones anchos, como chess.com bajo su lista. Con una variante en la forma
  "abajo" (`#zonaRevision.conVariante`) la tira se ve entera, porque ahí es
  donde se ve la variante.
  Cruzar el corte repinta (`matchMedia(...).addEventListener("change")`).
  **Juzgado distinto del revisor**: pidió sacar "‹ ›" del todo porque "los
  galones hacen el paso a paso", pero los galones son dibujo desde la v0.66;
  sin botones, con el mouse solo quedaban la rueda, el teclado y la lista.
- **Girar** es el `#btnGirarTab` del costado, de 44, en la columna de las
  comidas a media altura (las del rival crecen desde arriba y las propias
  desde abajo) y **siempre a la vista** (`ubicarGirar`, rama de la compu); la
  fila `.acciones` no se dibuja en la compu. **Juzgado distinto del revisor**:
  pidió la lógica del celu (solo en la apertura), pero en la compu no hay otro
  Girar y se perdería.
- **Barra a 32** (era 40) y **comidas a 64** (eran 132, dos piezas por
  renglón), y ya no se esconden de 950 a 1109. **Las tres columnas de 1500 se
  fueron.** El Resumen arranca debajo de la primera pantalla
  (`padding-bottom` de `#zonaRevision`, y no `min-height`, que estiraría la
  fila de la lista).
- **Lo que pidió el revisor en la primera vuelta** (y quedó): la cabecera
  cruza las dos columnas, con la tuerca al ras del panel (`width: 0;
  min-width: 100%`, si no el nombre largo de la apertura estiraba la columna
  `max-content`); **los galones del tablero no van en la compu** (`.galon`, la
  clase la pone `dibujar`): con el mouse una flecha dibujada se lee "clic
  acá"; **"sin la lista" se fue del dial** (la lista solo existe en la compu y
  sin ella el panel quedaba vacío al lado del tablero; lo guardado cae en la
  planilla); la lista tiene **mínimo cuatro renglones** (`min-height` de 300
  en `.colLista`; de 950 a ~1000 quedaban dos) y las etiquetas de los
  cuadritos no se parten; la tira de la variante deja 24 al final, fuera del
  desvanecido. El ancho del tablero descuenta 184 (no 180): con 180 la tuerca
  desbordaba 2 px cerca del corte. Achicar o agrandar la ventana vuelve a
  centrar la jugada elegida de la tira (`ResizeObserver`). **Quedó sin hacer**: que el Resumen tome el
  ancho del grupo cuando pasa de 1082 (leve; son dos cajas centradas de anchos
  distintos).
- `mirar`: el arrastre y la rueda de la tira se miden a 900 de ancho (en la
  compu ya no hay tira), y "anchos del medio" dice qué desborda cuando algo
  desborda. Las líneas "curva ancha" y "tres
  columnas" quedaron midiendo cosas que ya no existen (la curva mide 380);
  "anchos del medio" y "lado del tablero" siguen sirviendo. Celu: igual al byte
  salvo la versión del pie.

**v0.124, la Partida arranca en la posición inicial** (pedido de Juan, 7-nov).
Hasta acá abría en la jugada 1 (`IDX = 0` es `R.filas[0]`) y no había forma de
ver el tablero antes de mover. Ahora **`IDX = -1` es la posición inicial**, y
abrir una partida —desde la lista del inicio (`analizarElegida`) o desde la del
Mes (`pintarLista`)— arranca ahí.
- No es una fila: `filaDeArranque()` arma lo poco que `pintarRevision` le pide a
  una —posición, evaluación para la barra, mejor jugada— desde `R.evs[0]`, que
  el análisis ya tenía (de ahí sale la pérdida de la primera jugada). `uci` en
  null: sin flecha azul ni casillas marcadas. Si un día cambia qué lee
  `pintarRevision` de la fila, mirar que la de arranque lo tenga o que el
  camino `enInicio` lo esquive.
- La tarjeta dice "Posición inicial" / "Juegan las blancas." (o "las negras",
  con un PGN que arranca desde una posición), **sin símbolo** (`#vIco` oculto)
  y con el borde en `--linea`: no juzga nada. Pérdida, Caída y Pensó en "—";
  Mejor nombra la mejor de la inicial, y prendido dibuja su flecha.
- En la tira y en la lista de la compu no queda ninguna marcada, y las dos
  vuelven al principio; la raya del "estás acá" de la curva cae en el punto 0,
  y **tocar la punta izquierda de la curva lleva a la inicial**
  (`jugadaEnLaCurva` devuelve -1 para el punto 0). "‹" se apaga en la inicial
  y no en la jugada 1; `irA` acepta -1; teclado y rueda andan igual.
- Tocar una pieza en la inicial abre la variante desde ahí (`abrirPrueba(0)`, o
  sea `IDX + 1`, sin tocar nada), y el "Volver" de la variante vuelve a la
  inicial. Girar está a la vista, como en la apertura.
- **El salto de 2 px se fue** (revisor): la tarjeta medía 59 con la frase fija
  y 61 con explicación —el `margin-top: 2px` de `.exp`—, y el tablero bajaba 2
  al pasar de la inicial a la jugada 1, y entre cualquier jugada con y sin
  explicación. Ahora `#vSub` lleva los mismos 2 (solo el del veredicto: en la
  de la variante sub y exp van juntos). Medido a 412 y 386: tablero en 151 en
  la inicial, en la jugada 1 y en las que no tienen explicación; 170 solo en
  las de explicación de dos renglones, que es el ítem de la etapa 3.
- **La raya del "estás acá" de la curva no va en la inicial**: en el punto 0
  caía pegada al borde redondeado y se leía como error de dibujo (revisor).
- **Los galones del tablero solo del lado en que se puede ir**: sin el
  izquierdo en la inicial (o al arranque de una variante) y sin el derecho en
  la última jugada (o al final de la variante). La capa de `dibujar` lleva
  `sinAtras` y `sinAdelante`, con la misma regla que "‹" y "›".
- `mirar` saca `revision-inicio` (y una línea "inicial:") y después pasa a la
  primera jugada. Contra la v0.123.1 cambiaron, y por lo que se espera: la
  versión del pie, "‹" que en la jugada 1 ahora se puede tocar, y las de la
  variante y la última jugada (`prueba-*`, `encadenadas` y las de PC), por el
  galón que ya no va. Las demás, iguales al byte.
  Medido a 412 y 386; sin errores de página.

**v0.123.1, [PC] el tablero recupera el alto de la cabecera** (revisor, sobre
la v0.123). Las seis fórmulas de `--ladoTab` de la compu restaban un número fijo
que incluía la cabecera vieja (69, del borde de arriba de la cabecera al de la
barra de la evaluación); con la barra de título mide 48, y los 21 sobraban
abajo (tres columnas: aire debajo de la curva 46 → 67, la franja vacía de la
v0.118). Ahora restan `var(--altoCab)` (48, en `#zonaRevision`) más el resto
del presupuesto de antes: 261/235 en dos columnas y en el rango del medio,
188/162 en tres. Medido: lado 470 → 491 (dos columnas, 1280×800), 543 → 564
(tres), aire debajo de la curva otra vez 46 en tres columnas; sin desbordes, la
barra vertical sigue a 8. Celu: igual al byte salvo la versión del pie.

**v0.123, la barra de título de la Partida** (lavado de cara del revisor,
v0.111). Hasta acá: "‹ Partidas" arriba, y abajo, chico y tenue, "vs MewoneX
(601)" con "1-0" en la otra punta y un hueco en el medio; la apertura no tenía
lugar desde la v0.112 (a Juan no le gustó al lado de la tuerca). Cuatro
variantes dibujadas a 412×760 sobre la app (`pruebas/maqueta-cabecera.mjs`, no
se commitea): A, todo en un renglón sin apertura (sube 27); B, barra de título
con subtítulo (sube 25); C, el renglón de abajo junto a la izquierda (no mueve
nada, pero es parchar lo de hoy); D, el rival como título de 18 debajo del
volver (empuja 19). **El revisor eligió B**, con ajustes. Lo que quedó:
- `.cabvista` de la Partida: "‹" solo (`#volverAQue` sigue, `hidden`: el
  destino lo dicen `aria-label` y `title`, "Volver a Partidas" o "a
  Estadísticas") + `.cabTit` de dos renglones + la tuerca. Renglón 1: rival
  (16/700, **es lo único que se recorta**), fuerza (12,5 tenue) y "· Ganada"
  (14), las dos últimas `flex: none`. El resultado sale de `PALABRA_FIN` como en
  la fila del inicio; sin lado del usuario (PGN pegado), "Blanco vs Negro · 1-0".
  Renglón 2: la apertura (`R.apertura`, 12,5 tenue, elipsis) **sin el código
  ECO** del principio. Todo lo llena `pintarCabPartida`, desde el render y desde
  la carga (`ELEGIDA_META`). `.revcab` se fue.
- 12 hasta la barra de la evaluación. La tarjeta y el tablero suben 21.
- **Mientras algo corre, el estado va en el subtítulo**: el título ocupa el
  lugar entre el volver y la tuerca donde iba `#estado`. `estado()` y `avisar()`
  escriben por `pintarEstado` en `#estado` y en `#revEstado`; `body.enPartida`
  (clase nueva, al lado de `enVista`) esconde `#estado`, y con `#revEstado` no
  vacío la apertura se esconde (l2 tiene `min-height`: nada salta). En el Mes no
  cambió nada.
- La raya de progreso, en la Partida, **al borde de arriba** (`top: -8px`, y 0–3):
  con 33 cruzaba el subtítulo, y abajo de él quedaba a 6 de la barra de la
  evaluación, dos rayas casi pegadas (revisor). En el Mes sigue en 33.
- El volver toca en 48×48 (`::before`, `-13px -22px -13px -4px`, sin pasar del x
  4 donde `mirar` estaciona el puntero). Y de paso, el revisor encontró que
  `button:not(:disabled):hover` le ganaba a `.volver:hover { background: none }`:
  en la compu el volver se ponía gris al pasar el mouse. Ahora pesa más.
- Medido a 386 con un rival de 25 letras, fuerza 1234, "Perdida" y una apertura
  larga: se recorta el nombre, quedan 10 entre "Perdida" y la tuerca.
- Pruebas: las tres que miraban `.revcab` pasan a mirar `.cabTit`.
- Comparación del celu contra la v0.122: cambian todas las de la Partida;
  iguales `mes` y `ancho-mes`.

**v0.122, [PC] el inicio con el ancho de la compu** (lavado de cara del
revisor, v0.110). Con el tope de 640 de la v0.121, a 1280 quedaban ~540 px
vacíos a la derecha y la fecha de cada fila a 421 de la precisión. Tres
variantes dibujadas sobre la app con un mes falso de 40 partidas
(`pruebas/maqueta-inicio-pc.mjs`, no se commitea): A, la columna centrada (10
filas a la vista; el borde cambia al pasar al Mes, que está a la izquierda); B,
el mes a la izquierda y la lista a la derecha; C, la lista en dos columnas a
todo el ancho (20 filas, pero se lee en zigzag, la fecha salta de columna).
**El revisor eligió B con dos ajustes**. Lo que quedó:
- Desde 950, `.iniGrid` es grilla de `300px minmax(0, 640px)` con 32 de hueco:
  a la izquierda el select del mes, el recuento, "Analizar el mes · faltan N",
  el estado y la tarjeta Estadísticas, **fijos al bajar** (sticky a 16, solo
  con 720 de alto o más, como el Mes); a la derecha la lista. La cabecera
  (usuario · cambiar, tuerca) abarca las 972. 15 filas a la vista a 1280×800
  contra 10. 300 y no 400 como el Mes: lo de la izquierda no llena 400.
- Ajuste 1: 16 entre la cabecera y el cuerpo (con 0 la tuerca tocaba la lista).
- Corrección del revisor sobre lo construido: el select (224), el botón (232) y
  la tarjeta (300) cerraban en tres bordes distintos; los tres a 300.
- Ajuste 2: **la fila en columnas desde 700**: rival `minmax(0, 1fr)` ·
  resultado 5,2em · precisión 5,5em · fecha 3,6em, las dos últimas a la
  derecha, 12 de hueco y `align-items: baseline` explícito. El hueco queda
  entre el rival y el resultado, como el archivo de chess.com. En el celu sigue
  el renglón de la v0.120: en grilla, a 386, al rival le quedarían ~110; si se
  quiere, se dibuja aparte (a 386 y 412, con un nombre de 20 y "sin analizar").
- El armazón envuelve a `#zonaEstado`, que **no** es `.soloInicio` (se ve en
  Partida y Mes mientras algo corre): por eso `.iniGrid` no lleva la clase y es
  `display: contents` fuera del inicio. La regla del tope de 640 dejó de usar
  `body > …` (los hijos ya no son directos del body); se mantuvo la misma
  especificidad para que la cabecera pueda pisarla con 972.
- Medido: 1280 y 1000, la izquierda en x 99 / 14 y la lista en 431 / 346;
  800, una columna de 640 como antes; sin desborde. Comparación del celu contra
  la v0.121: cambia solo `mes-seccion`, por el número de versión del pie.
- Master-detail (la Partida al lado de la lista) no se dibujó: la Partida en la
  compu pide 950 o más, y tiene su propio lavado entero pendiente.

**v0.121, [PC] tope de lectura de 640 para la columna del inicio** (el punto 5
del lavado del inicio). `body:not(.enVista) > .soloInicio` y `#zonaEstado` con
`max-width: 640px`, a la izquierda como el Mes: a 1280 la tarjeta estiraba el
"›" a ~1000 px del título y la fecha de cada fila quedaba a ~1050 del rival. En
el celu no hace nada (el body mide menos de 640): las capturas del celu, iguales
a las de la v0.120 salvo las que muestran el número de versión. Lado a lado o
no es el ítem siguiente, "[PC] el inicio con el ancho de la compu".

**v0.120, el inicio: elegir, bajar y apretar** (lavado de cara del revisor,
v0.110; la variante C que eligió el 9-nov, con sus ajustes, `HOJA-DE-RUTA.md`).
Con un mes real de 30 a 60 partidas "Analizar la partida" quedaba debajo de toda
la lista, y la lista tenía scroll propio de 34vh. Se construyó directo sobre la
app (sin otra tanda de maqueta) y el revisor la miró andando, con un mes falso
de 40 partidas (`pruebas/maqueta-inicio.mjs`, que no se commitea). Lo que quedó:
- **La entrada se pliega.** Después de la primera búsqueda el h1, el texto de
  Stockfish y el campo llevan `.deEntrada` y `body.entradaCerrada` los esconde;
  arriba queda `#yaUsuario`, "Santico26 · cambiar" ("cambiar" es enlace, 24 a la
  vista y 48 de toque con `::before`). **"cambiar" despliega solo el campo**
  (`body.cambiando`), en el lugar de ese renglón y con la tuerca a la derecha:
  el h1 y el texto de Stockfish quedan para cuando no hay usuario guardado
  (corrección del revisor: reaparecían en el medio del uso y empujaban 98 px).
  Para eso el título, el texto y el campo viven adentro de `.cabInicio`, con
  `order` y `flex-wrap`. En ese modo "o pegar un PGN" va en su propio renglón,
  8 debajo del campo (`margin-right: 100%` lo manda solo abajo): con usuario
  guardado es la única puerta al PGN (corrección del revisor en la segunda
  vuelta). Dónde vive de verdad lo decide el lavado de la entrada.
  **El usuario se guarda** (`localStorage.usuario`): al reabrir arranca plegada
  y buscando sola. Sin usuario guardado, abierta como siempre. Esto cambia lo
  que decía §4sexies ("la app no guarda el usuario").
- **Una tuerca en el inicio** (`#btnAjustesInicio`, misma hoja: `verAjustes`
  recuerda cuál la abrió para devolverle el foco). Las dos tuercas se tocan en
  48 con un `::before` de -7 y se ven igual que antes. Modo y Mate a la vista se
  mudaron a la hoja, grupo nuevo "El análisis", con las opciones cortas.
- **El mes es el título**: `#meses` con la letra de `#fuente` (18/700), sin los
  h2 "Mes" ni "Partidas". Abajo, un renglón chico (`.resumenInicio`, 12,5
  tenue): "40 partidas · 13 ganadas · 5 tablas · 22 perdidas". Sale de
  `textoRecuento`, que usa `textoMarcador`: para que los dos marcadores sigan
  hablando igual, **`textoMarcador` dice "tablas" y no "empatadas"** también en
  el Mes (`mes` y `mes-seccion` cambian solo por eso).
- **"Analizar el mes · faltan N"** es el botón principal (verde) y no está si no
  falta ninguna. N sale de `marcarAnalizadas()`: al cargar el mes mira la caché
  con la configuración de ahora, **sin motor**, rehace cada partida guardada con
  `precisionesRapidas` (hasta la v0.174, `derivarFilas`: ver v0.175) y anota tu precisión en `PREC` (id → precisión, o null si no se
  sabe tu lado). Lee la clave directo y no con `cache.leer`, para no ensuciar la
  cuenta de aciertos del registro. `ESCANEADO` dice si ya terminó: antes, ni la
  fila dice "sin analizar" ni el botón aparece. Lo que se analiza después entra
  por `anotarAnalizada`. Mientras corre el mes, en el lugar del botón:
  "Analizando 12 de 40 · Parar" y la barra (`#zonaEstado` es flex en el inicio;
  en Partida y Mes sigue midiendo cero, al byte). "Listo…", "Elegí una
  partida…" y la apertura del final ya no se escriben.
- **La tarjeta "Estadísticas ›"** salió de `#zonaMeses` y va entre el renglón y
  la lista, 12 y 12. Aparece apenas hay algo analizado del mes (`PREC.size`),
  aunque las estadísticas no estén armadas: tocarla las arma con
  `correrMes(true, true)`, el modo `soloCache`, que saltea lo no analizado y no
  usa el tope de 50.
- **La fila, un renglón** (`pintarFilas`): rival (16, elipsis) · Ganada /
  Perdida / Tablas (14, sin color) · tu precisión redondeada o "sin analizar"
  (12,5 tenue) · fecha "4 oct" a la derecha (`fechaCorta`, sin
  `toLocaleDateString`, que daba 9/4/2025). El ritmo y el "Santico26 vs" se
  fueron. Alto 50; la lista va entera, sin scroll propio: a 412 × 760 entran 9
  filas con botón y tarjeta. La marca verde es la última partida vista
  (`R.meta`), con la raya sola y sin negrita; la fila responde al toque con
  `--elevada` (`:active`, y `:hover` solo con mouse).
- **Tocar la fila entra** (`abrirPartida`): si es la que acabás de ver, la
  abre; si no, `analizarElegida()` (el viejo onclick de `#analizar`, que se
  fue). Si no sale de la caché en 300 ms (los de la barra, v0.111) entra en
  seco a la Partida, que mientras tanto muestra **solo la cabecera** —volver,
  "Analizando: posición 6 de 37" y la raya de progreso— con
  `#zonaRevision.cargando` (lo de abajo sería la partida anterior), más el
  renglón "vs MewoneX (601) · 1-0" armado desde `ELEGIDA_META`, y sin los
  créditos del pie. Si volvés al inicio en el medio, al terminar no te lleva,
  y el estado del inicio dice cuál corre ("Analizando vs MewoneX · 9 de 37";
  el "vs …" es `.deQuien`, que en Partida y Mes no se ve). **Con algo
  corriendo, tocar una fila avisa** con `avisar()`: 2,5 s de "Esperá que
  termine el mes, o tocá Parar" encima del progreso, que después vuelve solo
  (`estado()` guarda el último en `ULTIMO_ESTADO`). No abre la ya analizada
  de la caché: compartiría `ocupado()` con el mes y su final soltaría el
  estado del mes a mitad de camino. "Usar este PGN"
  también analiza directo.
- **Volver deja el inicio a la misma altura**: ya lo hacía `SCROLL.inicio`; con
  la lista sin scroll propio es la página la que se acuerda. Medido: 400 → 400.
- `tira.mjs::abrirApp` entra tocando la fila (ya no hay "Analizar la partida").
- Comparación byte a byte del celu contra la v0.119: cambian `ajustes` (el
  grupo nuevo), `mes` y `mes-seccion` ("tablas"); las demás, iguales.

**v0.119, [PC] el Mes con el ancho de la compu** (lavado de cara del revisor,
v0.108: las tablas se estiraban a todo el body, 1082 a 1280 y 1472 a 1600, y
"Total" quedaba a ~680 de su etiqueta). Tres variantes dibujadas sobre la app:
A, todo `#zonaMes` en una columna de 720 centrada; B, la cabecera a lo ancho y
las secciones en dos columnas con `column-count`; C, el resumen a la izquierda y
las secciones a la derecha. **El revisor eligió C con ajustes**: A dejaba
"Total" todavía a ~360 y corría el volver 181 px respecto de la Partida; B se
lee en zigzag y, peor, al abrir una sección las demás saltan de columna (Juan
las abre de a una). Lo que quedó, todo desde 950:
- **Dos envoltorios en el HTML**, `.mesGrid > .mesIzq + .mesDer`. A la izquierda
  rótulo, selects, línea de datos, "Cómo se leen", cuadritos, ganadas y la tabla
  de categorías; a la derecha las siete secciones y la lista Partidas. **Abajo
  de 950 son `display: contents`**, así que el celu se apila como antes: las
  capturas salieron iguales al byte salvo `ajustes` y `mes-seccion`, que cambian
  solo por el número de versión (comprobado corriendo la v0.118 con el número
  nuevo). El selector del rótulo pasó de `#zonaMes > h2.rotulo` a
  `#zonaMes h2.rotulo`: con el envoltorio, el `>` ya no le pegaba.
- Grilla `400px minmax(0, 640px)`, hueco 32 (`--e-8`), 24 arriba hasta el
  volver. **Tope de 640 también a 1600**, alineado a la izquierda: con 720 las
  tablas de cuatro columnas se vuelven a estirar; el vacío a la derecha es el
  margen de una página de lectura.
- **El resumen queda fijo al bajar** (`sticky; top: 16px`), **solo con 720 de
  alto o más**: mide 553 (702 con "Cómo se leen" abierto) y por debajo el sticky
  le cortaría el final.
- **Las tablas de la derecha comparten columnas**: cada número en 80 y la
  etiqueta con el resto, así Malas, Jugadas y Tasa caen en el mismo x en las
  seis (lo pidió el revisor como parte del cambio: la pila nueva se leía hecha
  de pedazos, "Malas" iba de x 840 a 980). A 950 la derecha mide 490 y ninguna
  desborda.
- Sin raya arriba de la primera sección de la derecha: no hay nada que separar.
  Y la derecha sube 16 (`margin-top: -16px`): el summary trae 11 de relleno, que
  es su área de toque, y el título "Cómo terminaron" caía 17 px por debajo de
  "ESTADÍSTICAS". Medido con `Range`, las líneas base quedan a 1 px.
- `mirar` suma la línea **"mes en la compu"** (1280 × 900, todo abierto: anchos,
  cuántos x distintos tienen las columnas de números, desbordes y dónde queda
  el resumen al bajar) y la captura `ancho-mes`.

**v0.118, [PC] los anchos del medio, de 700 a 1109** (lavado de cara del
revisor, v0.107: el tablero quedaba fijo en 360 en una columna de 672, con ~160
vacíos de cada lado). Se dibujaron cuatro sobre la app (barra vertical): hoy;
A, el tablero crece con el alto en la columna de 700; B, el diseño de dos
columnas desde 900 con la principal achicándose; C, la tarjeta a una columna
de 280 a la izquierda, sin lista. A 1000 × 900 daban 360 / 596 / 542 / 622 de
lado. **El revisor eligió A + B por rangos**: C dejaba la tarjeta sola arriba
con la columna vacía, perdía la lista y sumaba una distribución que no existe
en otro ancho; A sola dejaba 150 vacíos por lado a 1000. Lo que quedó:
- El bloque grande pasó de `min-width: 1110px` a **`950px`**, con
  `grid-template-columns: minmax(0, 700px) 360px` (y `solaTira` igual). De 1110
  para arriba `minmax` vale 700 justo: `ancho` y `ancho-justo` salieron iguales
  al byte. El de `width >= 950px` (Girar en la fila) y `CORTE_ANCHO` (la barra
  vertical de fábrica) se movieron con él.
- **El corte iba en 900** y se corrió a 950 por el ajuste del revisor: a 900
  de alto, de 899 a 900 el lado caía 154 (596 → ~442). En 950 cae 104 (949 →
  596, 950 → 492).
- **De 700 a 949**, regla aparte afuera del bloque: `--ladoTab` con el mismo
  presupuesto de alto (330 / 304) y de ancho `min(100vw, 700px) − 76` (barra
  ancha + hueco, 48, y el canal de Girar al costado, 28). 800 × 1000 da 624.
- **Las piezas comidas, desde 1110 como antes**: comen 140 de ancho del lado
  del tablero. Se probaron desde 1000 y el lado iba 999 → 541, 1000 → 402: el
  tablero se achicaba dos veces mientras la ventana crecía, a cambio de un dato
  de reojo y con un agujero al costado en la apertura. El revisor corrigió su
  propio pedido con los números a la vista: de 950 a 1109 manda el tablero.
  Así de 950 a 1109 el tablero solo crece (a 900 de alto: 492 → 542 a 1000 →
  596 a 1109), y el escalón de 1109 a 1110 es de 84 (596 → 512).
- La prueba del corte "700 + 22 + lista + 28" cambió de sentido: ahora pide que
  las dos enteras entren en 1110 y que en el corte la principal mida 540 o más.
  Y `mirar` suma la línea **"anchos del medio"** (800×1000, 949/950/1000/1109/1110
  × 900, 1109×800): lado, barra a 8, curva adentro y desborde.
- Celu: idéntico al byte salvo `ajustes` y `mes-seccion`, que cambian solo por
  el número de versión (comprobado corriendo la anterior con el número nuevo).

**v0.107, [PC] la barra vertical pegada al tablero en los anchos del medio**
(revisor, v0.105): de 413 a 1109 quedaba a 140 px porque el arreglo de la v0.86
vivía solo en el `@media` de 1110. Detalle en §4sexvicies.

**v0.108, el mes es el título de las estadísticas** (lavado de cara, con
variantes). Detalle en §4decies, "El mes es el título".

**Desde el 5-nov-2026 lo estético se ordena en `HOJA-DE-RUTA.md`**, etapa 1
(identidad visual) y etapa 3 (animaciones). Lo de abajo es historia.

El refactor de la interfaz arrancó en la v27. La decisión de fondo, tomada por
el usuario: **la app va a tener dos vistas equivalentes, Partida y Mes**, en vez
de subordinar una a la otra. La dirección visual elegida es densa —toda la
información de la jugada en una pantalla, sin scrollear— y no la de tarjetas
grandes. Se decidió mirando tres propuestas dibujadas a ancho de celular.

~~Lo que falta de esa dirección, y es la próxima tanda: rehacer la disposición
de `zonaRevision`.~~ **HECHO en la v0.74**, y está en §4septdecies. Se dibujaron
seis distribuciones completas antes de tocar código y el usuario eligió mirando.
Dos cosas salieron **al revés** de como estaban anotadas acá, y conviene saberlo
antes de volver a moverlas: la barra de evaluación **no** fue vertical al
costado del tablero —quedó horizontal arriba, que es donde ya estaba— y la lista
de jugadas **volvió a ser la tira horizontal**, que es lo que esta línea quería
sacar. La tira nueva no es la vieja: lleva la partida entera y se centra sola, y
el panorama de la partida ahora lo da la curva.

**Regla de trabajo que salió de acá:** proponer el enfoque y esperar el visto
bueno antes de construir. Y antes de dibujar algo, mirar si ya existe público:
el juego de piezas se eligió mirándolo en lichess, no renderizándolo acá.

9. Pasada visual completa. **Tocar estilos y estructura visual, no la lógica de
   análisis.** Varias constantes que parecen arbitrarias costaron mediciones:
   están comentadas en el código y los comentarios explican por qué.
   *(El repaso de los textos de las leyendas, que figuraba acá, se hizo en la
   v0.44–v0.45: se leyeron juntas, se partieron en corto y `?`, y se les sacó el
   eco. Ver §4decies. Quedan largas `capResumen` y `capBanco`, las dos del banco
   de pruebas, o sea modo dev.)*

## 8. Pendientes de fondo, sin resolver

### La revisión de las evaluaciones (14 y 15-nov-2026)

Pedida por Juan. **Cómo se midió**: Stockfish 18 real (el mismo wasm) corriendo
en node con la misma lectura que `Motor.analizar`, sobre 15 partidas y 1.090
posiciones a profundidad 16 y 18 (10 generadas con "Skill Level" bajo, porque el
contenedor no tiene red para bajar partidas, más las cinco de `pruebas/`), y
`derivarFilas` real encima. Las frases se verificaron con un agente aparte que
escribió sus propios verificadores sin leer el código de la app. Los scripts no
se commitearon (andamio): lo que queda es esto. **Juan pasó sus casos recién
después de escrito el informe**, para usarlos como prueba de la revisión: el
17. Bxe2 lo explicaba H4; las frases de la tarjeta no las cubría, y por eso
hubo una segunda vuelta sobre ellas.

**Lo que está bien:** la lectura del motor (ningún renglón provisorio ni de
otra profundidad en 1.090 posiciones; `bestmove` siempre igual a la primera de
la línea), la segunda solo falta con 0 o 1 jugadas legales, el libro usa la
convención de FEN de chess.js, el mate 0 y el ahogado.

**Arreglado en la v0.133**: el jaque en clavadas, salvadas y atrapadas, y "a
salvo" con cambio estático (ver §7, v0.133).

**Pendiente, con números** (también en `HOJA-DE-RUTA.md`: desde el 28-nov
H3 y las engañosas en Arreglos, ya sin `⏸`; Juan no tenía nada que elegir):
- ~~**H1, H2 y H4**~~ **HECHOS en la v0.134** (ver §7). Queda H3. Lo que
  sigue es el diagnóstico con el que se arreglaron.
- **H1. La Omisión tapa al Error grave.** `categorizar` pregunta por la
  omisión antes que por el corte de grave: 20 de 42 omisiones tienen pérdida
  ≥ 3 ("h5", pérdida 5,92 → "había Qxg3, que ganaba un peón").
- **H2. Brillantes que no son sacrificio.** `entregaMaterial` usa
  `gananciaDeCaptura`, que mira un solo ply: si lo que come se puede
  recapturar, da la pieza por perdida aunque se recupere (15… Bxd6, recaptura,
  sale Brillante con "Entrega material"). 3 de 7 brillantes son de peón, y
  Brillante no excluye recapturas.
- **H3. "Genial, era la única" con la segunda ganando igual.** El hueco va en
  centipeones: con +10 (mate) y la segunda en +7 dice "Era la única" (4 de 31).
  Es más angosto que "venir ganando", que §8 ya descartó: medirlo en
  probabilidad de ganar.
- **H4. La mejor del motor marcada como mala** (ya estaba acá desde la v0.95):
  22 de 373 a profundidad 16, 12 a 18. El 17. Bxe2 de Juan.
- **Ruido de profundidad** (contexto, no error): de 16 a 18 cambia el 22,6% de
  las categorías y 79 de 356 malas cruzan la línea buena/mala (65 con H4
  arreglado).
- ~~**Frases que quedan falsas**: ataque doble con la misma pieza dos veces,
  "con un peón" después de coronar, y el eco "lo cobraba / Había X".~~
  **HECHO en la v0.133.1.**
- **Engañosas** (71 visibles después de la v0.133): "Toma la columna" con la
  torre que ya estaba ahí (55), "Tu X queda comible" después de comer algo de
  igual o más valor (13), y una frase de mérito en un tercio de las tarjetas de
  error.
- **El verificador también se equivoca**, y conviene saberlo si se lo vuelve a
  usar: no mira las clavadas de los defensores ni la amenaza que sigue después
  del jaque. De las 8 falsas que deja la v0.133, cuatro son aciertos de la app
  (46. Bd4 tapa una clavada y así defiende h7). Y una definición mal pasada al
  agente ("o no tiene jugadas") le hizo dar por ciertas 26 "Atrapa" falsas: a un
  verificador se le pasan definiciones que no dependan del turno.


### Tres fallas reportadas y MEDIDAS, todavía sin arreglar (v0.84)

Las midió la sesión de la v0.80–v0.84 y no llegó a arreglarlas. **Los números
están acá para no volver a medirlos.**

**1. En la variante no aparece la mejor jugada — y hay un bug de yapa.**
**HECHO en la v0.94** (§4tretrigies). Lo de abajo es el diagnóstico con el que
se arregló, y se deja porque explica por qué estaba puesto a propósito.

Contando las flechas del tablero por color (azul = la jugada de la partida,
verde = la mejor, violeta = la inventada):

```
DENTRO de la variante, con "Mostrar la mejor" prendido : ["violeta"]
FUERA de la variante,  con "Mostrar la mejor" prendido : ["azul", "VERDE"]
```

Está puesto a propósito en `pintarRevision` (`PRUEBA.ver === 0 && verMejor`) y
tiene sentido: `f.mejor` es la mejor de la posición ORIGINAL, y dibujarla sobre
una posición inventada sería mentira. **Pero el dato bueno ya lo tenemos**: cada
jugada de la variante guarda su evaluación, y ahí viene la mejor de esa posición
nueva. `posicionVista().ev.mejor` es exactamente la mejor de la posición que se
está viendo, tanto adentro como afuera de la variante.

**El bug de yapa**: abriendo la prueba TOCANDO UNA PIEZA, la variante arranca de
la posición de *después* de la jugada, pero la flecha verde sigue siendo la de
*antes*. Medido, coordenadas idénticas:

```
fuera de la variante   : VERDE 120,204 → 78,162
recién tocada la pieza : VERDE 120,204 → 78,162   (el tablero ya muestra otra posición)
```

La azul sí cambia como corresponde; la verde se quedó pegada. **Hoy muestra una
flecha equivocada sin avisar.** El mismo arreglo tapa las dos.

**2. La tarjeta se achica al probar y el tablero salta.**

La tarjeta va arriba del tablero (v0.74), así que todo lo que cambie de alto lo
empuja. Medido en los tres momentos:

| momento | alto de la tarjeta | dónde arranca el tablero |
|---|---|---|
| antes de probar | 82 px (veredicto) | y = 836 |
| se toca la pieza y se pone la jugada | 61 px (prueba) | y = 816 |
| contesta el motor | 120 px | y = 874 |

**El tablero se va 20 px para arriba y después baja 58: 78 px de recorrido**
justo mientras se intenta encadenar la jugada siguiente. La salida es reservarle
el alto a la caja de la tarjeta mientras la prueba está abierta, para que no se
achique.

**3. La partida tarda en aparecer en el listado. BORRADA (v0.95).**

El usuario la sacó de la lista sin haberla resuelto: *"este olvidate, borralo"*.
Nunca se hizo el test de 30 segundos que decidía de quién era la culpa, así que
**el diagnóstico queda abierto y sin dueño**; si vuelve a aparecer, lo que se
sabía es que el mes se pide con un `fetch(url)` pelado —o sea con la caché HTTP
del navegador— y que no hay forma de recargar el mes sin apretar "Buscar" de
nuevo, porque el combo reacciona a `onchange` y elegir el mes que ya estaba no
dispara nada.

**Lo que puso en su lugar, y es de otro tamaño: que la app sincronice y analice
sola.** Palabras suyas, con la advertencia adelante —*"quizás ambicioso"*—:
*"que la app sincronice y analice automáticamente las partidas jugadas del
usuario. Se me ocurre anotar mis partidas y las de mi amigo, para que no
requiera login ni nada en la primera versión. Pero bueno lo vemos."*

O sea que la primera versión **no tiene cuentas ni login**: la lista de usuarios
a seguir va escrita en el código, dos nombres, y con eso alcanza para probar si
la idea sirve. Lo que hay que pensar antes de escribir una línea, y no está
pensado:

- **Dónde corre.** Hoy el análisis lo hace el navegador con Stockfish en un
  worker, y §9 ya dice que la pestaña dormida frena todo. "Automáticamente"
  quiere decir sin que nadie esté mirando, que es justo lo que hoy no se puede.
  Las salidas son un proceso afuera (una acción de GitHub, algo que corra
  aunque no haya nadie) o aceptar que sincroniza cuando abrís la app.
- **Qué guarda y dónde.** Hoy la caché es IndexedDB, o sea del navegador de cada
  uno. Un análisis hecho en otro lado tiene que llegar a la app de alguna forma.
- **Cada cuánto pregunta.** La API pública de chess.com da los meses completos;
  pedir el mes en curso cada tanto es barato, pero hay que decidir cuánto es
  "cada tanto" y qué pasa con los meses viejos.
- **Cuánto cuesta.** Un mes son ~15 partidas y cada una es un barrido entero. Si
  corre solo, corre para los dos jugadores.

**No está empezado y no tiene diseño elegido.** Está acá para que la próxima
sesión no lo redescubra.

### Una cuarta falla, reportada y diagnosticada en la v0.95

**La jugada que ERA la mejor del motor a veces sale marcada Imprecisión o
Error.** Lo reportó el usuario desde el celular. **La causa está encontrada y es
de una línea**, pero el arreglo cambia números y por eso no se aplicó todavía.

`categorizar` pregunta por las categorías malas ANTES de preguntar si la jugada
era la mejor:

```
if (d.esLibro) return "libro";
if (d.oportunidad && ...) return "omision";
if (x >= c.grave) return "grave";
if (x >= c.error) return "error";
if (x >= c.imprecision) return "imprecision";   ← acá se cuela
...
if (d.esMejor) return "mejor";                  ← nunca llega
```

**Por qué `x` puede pasar el corte con la mejor jugada.** La pérdida sale de
restar dos evaluaciones que son **dos búsquedas independientes**: la de la
posición de antes y la de la de después. La segunda está un ply más adentro del
árbol, así que ve cosas que la primera no veía, y la diferencia entre las dos no
es cero ni siquiera jugando lo que el motor eligió. El corte de Imprecisión en
modo crítico son **0,5 peones**, que una búsqueda a profundidad 16 se corre sin
esfuerzo en una posición filosa.

**No es un caso raro de la evaluación: es una contradicción de la app con su
propia definición.** "Mejor" quiere decir "jugaste la que el motor eligió", y
"Error" quiere decir "perdiste más de un peón contra lo que el motor eligió".
Las dos no pueden ser ciertas a la vez. La evaluación de ANTES ya tiene adentro
que la posición estaba mal, así que no es que se pierda información: perder
material a la fuerza ya está contado en el número de antes.

**El arreglo** es mover el bloque de `esMejor` —con `brillante` y `genial`
adentro, que ya viven ahí— arriba de los cortes, dejando `libro` primero. La
rama de `omision` no se pierde: `oportunidad` **no puede existir junto con
`esMejor`**, porque las dos formas de armarla lo excluyen (`tomoBuena` es
`esMejor && capB`, y el mate soltado pide que el mate ya no esté).

**APLICADO EN LA v0.134** (22 de 373 mejores salían malas a profundidad 16; ver §7). Lo que sigue es por qué esperó. **Por qué no se aplicó todavía, y qué habría que medir antes.** Cambia la
etiqueta de jugadas que hoy se cuentan como malas, o sea las tablas, los
desgloses y las leyendas. **La precisión NO cambia** —sale de `caida` por
`precisionJugada` y no mira la categoría— pero los conteos sí. Lo que hace falta
es una cuenta que hoy no tenemos: **cuántas jugadas de un mes son la mejor del
motor y caen igual en una categoría mala**. Sale de las filas ya guardadas sin
volver a correr el motor —`f.mejor === f.uci` contra `f.cat`— así que es un
volcado de DEV como el de Genial, no una tanda.

**El volcado ya existe (v0.95.1)** y no agregó ningún botón: es una sección más
al final de "Copiar medición de Genial" (modo DEV, `?dev=1`), que ya recorría
justo esas jugadas —las candidatas a Genial son las que jugaron la mejor—.
Cuenta cuántas caen en Omisión, Grave, Error o Imprecisión **en los dos modos**
(sale de `f.cats`, así que no depende del dial) y lista cada una con su
`perdida`, su `caida` y las dos etiquetas. Como todo ese volcado, sale del mes
analizado y no de "todo lo analizado": las filas flacas no llevan `mejor` ni
`uci`. **Lo que falta es que el usuario lo corra sobre un mes suyo** y mande lo
que copia; con eso se decide si el arreglo se aplica tal cual.

> ⚠ **Las mediciones de esta sección se tomaron con las cadencias mezcladas y
> sin márgenes.** Desde la v0.46 la vista Mes habla de una sola cadencia, y
> desde la v0.50 toda tasa va con su margen. Las dos cosas cambian estos
> números: varios de los hallazgos de abajo probablemente tengan un margen tan
> ancho que no sostengan nada. **Antes de sacar conclusiones de esta sección hay
> que volver a medirla**, por cadencia y mirando el ancho del paréntesis.

*(Los cuatro pendientes chicos de la v26 se resolvieron: barra de progreso en la
v33, `textoDesglose` y la columna "% resto" en la v0.36, y el historial de
resultados en la v0.39.)*

### Índice de lo abierto, para retomar

Está todo descripto más abajo o en la sección que se indica; esta lista es para
no tener que leer la sección entera para saber qué hay.

**De la tanda de la explicación y la variante (v0.64 a v0.75):**

1. **Medir cuánto habla la tarjeta con motor de verdad.** El 34 de 36 es del
   arnés. Abajo, en "los textos de las categorías".
2. **Más conceptos**, empezando por **pieza atrapada**. La lista y los que se
   rechazaron, en §4octodecies.
3. **Los tres cuadritos** (Mejor / Pérdida / Caída). Abajo, en "De interfaz".
4. ~~**Guardar la variante**~~: **BORRADA por el usuario** en la v0.95. Al
   salir se tira, y así se queda.
5. **La puerta "en vez de esta jugada" y el botón por veredicto**, que se
   fueron con la fila de botones. Abajo, en "De interfaz".
6. **La estética de la navegación por las jugadas**, que el usuario dio por
   servible pero mejorable. Abajo, en "De interfaz".
7. **Dónde van las jugadas probadas** (v0.76). La tarjeta punteada ya reemplaza
   a la real, que era el pedido; lo que falta es elegir entre las cuatro formas
   del dial. En §4sexdecies, con lo que ocupa cada una.
8. **Cuánto habla la tarjeta** (v0.77): corta, media o larga, el otro dial. En
   §4novodecies, con lo que mide cada una. Corta y media **ya se distinguen**:
   la v0.78 sumó la segunda frase de "cómo llegaste", que era lo que las
   igualaba.
9. ~~**La tanda cara de los conceptos**~~ **HECHA en la v0.78**: las cinco, en
   §4vicies. Y con ellas la tarjeta quedó 2,4 veces más rápida que antes,
   porque medir dónde estaba el costo mostró que no estaba en lo nuevo.

**Del resto, lo que sigue vivo:** comparar dos jugadores y la estadística de
reloj que falta —el apuro— (§7), el listado de partidas sin rediseñar (abajo),
las animaciones, que la app sincronice y analice sola (§8), y las mediciones de
fondo que hay que rehacer por cadencia y con margen (el aviso de acá arriba).

**Y lo que el usuario BORRÓ en la v0.95**, para que no vuelva por la ventana:
guardar la variante, la paleta despareja y "la partida tarda en aparecer".

**Estado del repo:** toda la tanda está en `main` y **en vivo**, hasta la
**v0.79** inclusive. La nota vieja de acá decía que la v0.64 a la v0.75 vivía sin
mergear en `claude/cards-explanation-move-testing-maozyk` y que en vivo había
v0.63.1; quedó desactualizada y se corrigió. **Lo que sigue abierto de esta lista
es por decisión pendiente, no porque no esté desplegado.**

### De interfaz

- ~~**La paleta tiene luminosidades desparejas.**~~ **BORRADA por el usuario**
  en la v0.95. El ámbar de Imprecisión llama más la atención que el verde de
  Bien, y él decidió que así está bien. La propuesta medida —seis colores a la
  misma luminosidad percibida— sigue en §4quinquies con los ocho hex ya
  calculados, por si alguna vez se retoma; no se borra la cuenta, se borra el
  pendiente.

- **El listado de partidas está sin rediseñar.** Tiene un `max-height: 34vh`
  puesto en la v33 para que el botón de analizar quede a la vista; es un parche,
  no un diseño. Falta decidir cuántas mostrar, cómo se ven y cómo se busca.

- ~~**No hay pantalla de configuración**~~ **HECHA en la v0.91**, y está contada
  entera en §4untrigies: la hoja que sube desde abajo, la tuerca en el renglón
  del título, y los seis `<select>` adentro. La fila de controles del pie pasó de
  **156 px a 33**. Lo que sigue abierto de este ítem son dos cosas que ahora
  tienen dónde ir: los **juegos de piezas** (§4bis, costurados desde la v27) y la
  **preferencia de "mostrar la mejor"** (§4bis).

  **El selector de cadencia (v0.46) NO es de este grupo y no se movió acá a
  propósito**: no es una preferencia sino el **alcance de los datos**, igual que
  "El mes seleccionado / Todo lo analizado", así que va al lado de ese y no en
  una pantalla aparte. La regla que salió, y que decidió qué entró al menú: lo
  que cambia *qué datos se miran* va a la vista; lo que cambia *cómo se ven* va
  a configuración.

- **Los tres cuadritos (Mejor / Pérdida / Caída) están sin resolver.** Quedan
  sueltos abajo de la curva y son lo que más lugar ocupa por lo poco que dicen.
  Se dibujó la alternativa —meterlos en un renglón gris adentro de la tarjeta—
  y recuperaba unos 60 px, pero **"Mejor" deja de poder tocarse**, que hoy es el
  atajo para ver la mejor jugada en el tablero. El usuario los dejó como están y
  pidió anotar que hay que revisar cómo dejarlos bien. Las dos formas se
  dibujaron en su momento en el arnés (`dist-E` y `dist-E-compacta`); **ese
  código ya no está** —se fue con la v0.74, como se van todas las maquetas— así
  que para volver a verlas hay que redibujarlas.

  **La estética de la TIRA sí se resolvió** en la misma mirada: sin recuadro en
  cada jugada, galones sin botón, y la actual marcada con el 20% del color de su
  categoría, que es exactamente como la lista vertical la marca desde la v28. Lo
  que NO hay que tocar sin volver a pensarlo es el comportamiento: la tira lleva
  la partida entera y se centra sola en la jugada actual, y de ahí sale que
  siempre se vea que hay más para los dos lados cuando lo hay.

- **La estética de la navegación por las jugadas quedó "servible, mejorable".**
  Es palabra del usuario, mirando la tira de la v0.74: los dos galones dibujados
  a los costados y los eslabones al medio hacen lo que tienen que hacer, pero
  ninguna de las alternativas dibujadas lo dejó lindo. Vale para la tira de la
  partida y para la de la variante, que se dibujan igual desde la v0.74.1.

  No se contradice con el ítem de arriba: ahí lo que se cerró es **cómo se ve
  cada jugada** —sin recuadro, la actual con el 20% del color de su categoría—,
  y lo que queda abierto es **cómo se ven los galones y el conjunto**. Y el
  **comportamiento** de la tira, que sí está cerrado, es lo que no hay que tocar
  sin volver a pensarlo: lleva la partida entera y se centra sola.

- **Dos cosas se fueron con la fila de botones (v0.74) y vale reconsiderarlas.**
  La fila se sacó por un motivo bueno —navegar sin ver el tablero no sirve— pero
  se llevó puestas dos que no tenían nada que ver con eso:

  - **la puerta "en vez de esta jugada"**, que abría la variante reemplazando la
    jugada propia. Hoy la única puerta es tocar una pieza, que arranca de la
    posición de DESPUÉS; para reemplazar hay que volver una con el galón y darse
    cuenta solo de que eso es lo que hay que hacer. Nadie midió si se descubre.
  - **el botón que cambiaba de color según el veredicto** (v0.68), que era la
    única pieza de la pantalla que reaccionaba a la categoría además del texto.

  No es "volver a ponerlos": es decidir si eso que hacían tiene que estar en
  algún lado, ahora que el lugar donde estaban no existe.

- **El reloj no se ve en el tablero.** Pedido del usuario, y salió de descartar
  una frase: la tarjeta podía decir "la jugaste en 2 segundos" —el dato está en
  la fila desde la v0.43— y él prefirió que el tiempo **se vea en el tablero**,
  no que se cuente en la tarjeta. Falta decidir qué se muestra: los segundos que
  gastó esa jugada, lo que quedaba en el reloj, o los dos relojes como en una
  partida en vivo. Lo que quedaba pide `restan`, que el bucle ya calcula y no
  emite (§7.8).

- **Las animaciones son una rama sin empezar, y en la v0.95 se empezó a
  planificarla** a pedido del usuario. Apareció al ver que el deslizamiento del
  tablero no resulta intuitivo: un galón estático avisa que *se puede*, pero
  enseñar *cómo* es trabajo de una transición. Es lo que le daría el salto de
  "se ve bien" a "se siente bien".

  **Lo que hay hoy son cinco transiciones y ninguna es de movimiento**: el
  relleno de las barras (`.barra > i`, `.evalbar > i`, `.evalh > i`) y dos
  rotaciones de galón. Todo lo demás aparece y desaparece de un cuadro al otro.

  **El obstáculo técnico es uno solo y hay que resolverlo antes que nada: el
  tablero se redibuja entero.** `pintarRevision` arma un `<svg>` como texto y lo
  mete con `innerHTML`, así que entre dos jugadas no hay ninguna pieza que sea
  "la misma": son elementos nuevos. Animar un movimiento pide identidad —esta
  torre de a8 es la que estaba en a1—, o sea reusar los `<use>` en vez de
  tirarlos. **Ya hay dos precedentes en el archivo de que se puede**: el
  arrastre de la v0.84 mueve una pieza con `transform` sin repintar, y `data-pz`
  existe justamente para poder agarrar una pieza por su casilla. Lo que falta es
  un paso de reconciliación: dado el tablero de antes y el de después, decir qué
  pieza fue de dónde a dónde. **Con una jugada sola es fácil** —hay una que se
  movió, y a veces una torre de enroque y una capturada— y no hace falta un
  algoritmo general: la app SIEMPRE sabe qué jugada se jugó, porque la tiene en
  UCI. O sea que la reconciliación no se deduce del dibujo, se lee de `f.uci`.

  **El orden propuesto, de lo que más enseña a lo que más adorna:**

  1. **La pieza que se mueve al pasar de jugada.** Es la que convierte "otro
     tablero" en "una partida". Toca el obstáculo de arriba, así que es también
     la que abre las demás.
  2. **El deslizamiento del tablero**, que es de donde salió todo el tema. Acá
     lo que enseña no es la transición al final sino que **el tablero siga al
     dedo mientras se desliza**: hoy no pasa nada hasta que uno suelta, y por
     eso el gesto no se descubre. Es la única de la lista que cambia lo que la
     app *hace* y no solo cómo se ve.
  3. **La tira que se centra sola.** Hoy `centrarTira` salta con `scrollLeft`;
     con `scroll-behavior: smooth` el movimiento dice "esto es una tira larga y
     estás en el medio", que es lo que un salto no dice. Es de una línea, y por
     eso vale probarla primero aunque esté tercera: sirve para calibrar cuánto
     movimiento tolera la pantalla.
  4. **La tarjeta que cambia de alto.** Se lleva bien con el arreglo de la
     v0.96: reservado el alto, lo que queda es que el contenido entre y salga
     sin parpadeo.
  5. **La hoja de ajustes**, que hoy aparece de golpe aunque el nombre —"sube
     desde abajo"— promete un movimiento.

  **Tres reglas que hay que fijar antes de escribir la primera, y son decisión
  del usuario:**
  - **Cuánto dura.** Los tableros digitales andan entre 120 y 200 ms; más que
    eso estorba al que pasa jugadas rápido, que es como se revisa una partida.
  - **Qué pasa si se pasan jugadas más rápido que la animación.** La respuesta
    corta es que la nueva corta a la anterior y salta al final, nunca encolar.
  - **`prefers-reduced-motion`**, que hoy no está en ningún lado del archivo.
    Con animaciones de movimiento pasa a ser obligatorio.

  **Y hay un problema de método que conviene mirar de frente: una animación no
  se puede mandar en una captura.** El arnés saca fotos, y una foto de un
  movimiento es un cuadro borroso o nada. Las dos salidas son grabar el video
  —Playwright lo hace— o **congelar la animación a la mitad y fotografiar ese
  cuadro**, que es más barato y contesta lo que uno va a preguntar (¿la pieza
  pasa por arriba o por abajo de las otras?, ¿tapa el galón?). Ninguna de las
  dos está probada acá todavía.

### De fondo

- **"Jugada siguiente a una mala" tiene un confundidor.** Da 21,8% contra 6,0%
  del resto, pero después de un error la posición está peor y las jugadas son
  más difíciles: puede ser que encadene errores o puede ser la posición. Se
  separa **estratificando** por dificultad, no agregando una fila.

  La medida de dificultad ya está calculada: `unicaBuena`, la diferencia entre
  la mejor y la segunda del motor. Falta emitirla en la fila; son dos palabras.
  Tres advertencias antes de usarla:
  - el corte de 150 centipeones está elegido para disparar "Genial", que es
    otra cosa; para esto conviene guardar la diferencia cruda;
  - cuando el motor no devuelve segunda, `unicaBuena` queda en `false`, y una
    razón de que no la devuelva es que **haya una sola jugada legal** — o sea
    la posición más forzada posible cae en el estrato equivocado. Se arregla
    con `legales`, que se calcula ahí al lado;
  - con 78 jugadas partidas en dos estratos, cada uno queda muy chico. *(Esto
    decía "necesita la funcionalidad 6 primero", porque un estrato caía debajo
    del mínimo de 30 y no se mostraba. Desde la v0.50 no hay mínimo: los dos
    estratos se pueden mostrar ya, con su margen, y el margen va a decir solo
    si alcanzan o no. El bloqueo dejó de ser técnico y pasó a ser de muestra.)*

  Hay un paso previo barato: ver si el confundidor existe, comparando qué
  porcentaje de cada grupo son posiciones de una sola buena. Si da parecido, no
  hay confundidor y el hallazgo se sostiene.

- **Los dos mecanismos se solapan.** Una jugada puede dejar la pieza comible y
  además venir después de una mala. Desde la v25 la leyenda dice cuántas caen
  en las dos filas, pero no está resuelto: sigue habiendo dos filas que en
  parte miden lo mismo. Hacerlas excluyentes se descartó, porque obliga a
  elegir arbitrariamente cuál gana.

- ~~**Falta el dibujo de la curva de quién va ganando.**~~ **HECHO en la
  v0.58**, con las tres decisiones que estaban abiertas resueltas y explicadas
  en §4quaterdecies: el eje es `winPct` —la misma escala que ya llena la barra,
  que comprime sola—, va pegada arriba de la tira de jugadas, y sí se marcan las
  categorías, pero seis de diez. Se toca para ir a esa jugada. **En la v0.59 la
  forma de la marca pasó a ser elegible** —punto, punto chico o raya—, después
  de que la raya sola tapara la curva en una partida de 77 jugadas.

  **Lo que quedó abierto y es de gusto**, no técnico: la curva no distingue el
  lado del usuario —las blancas van siempre abajo—, y las marcas son lo único
  que dice cuáles jugadas son suyas. Si al usarla resulta que se lee al revés
  cuando se juega con negras, se decide ahí.

- **La fila "Tomé otra" no dice cuánto costó.** Sabemos que se capturó otra
  cosa, no qué se perdió por no tomar la buena. Solo se puede saber si la buena
  captura era la mejor o la segunda del motor, que es lo que hay con MultiPV 2.

- **La franja de ventaja no replicó fuera del archivo del usuario.** En un
  segundo jugador dio 5,0 / 9,4 / 6,3 / 10,6: sube, baja y vuelve a subir. No se
  puede distinguir si la forma es propia de un jugador o si se diluye a
  profundidad 16 con memoria limpia. Como está, la tabla no informa.

- **"Por pieza" dio resultados opuestos en los dos jugadores** (peón 12,3 y
  torre 4,5 en uno; peón 6,0 y torre 10,6 en el otro). Un mes de cada uno no
  alcanza para saber si son estilos distintos o dos muestras chicas.

- **"Genial" marca las jugadas equivocadas, no demasiadas.** Esto decía que se
  disparaba ~2 veces por partida y que era mucho. **Medido contra chess.com,
  es falso:** en la partida de referencia damos 3 y 2 por jugador, idéntico a
  ellos, en los dos modos. La frecuencia está bien; lo que falla es *cuáles*.

  De las cinco, tres coinciden (5. dxe5, 25. Kxd4, 31. Nxg4). Nuestros dos
  falsos positivos son `10… fxe6`, una recaptura con peón, y `14… Nc4`, que sale
  por cruce de banda con la primera y la segunda a 33 centipeones. Las dos que
  nos faltan son `7… Nxe4` y `16… Nxf1`.

  Su criterio publicado dice tres disparadores —*perdiendo → igualada*,
  *igualada → ganando*, o *la única jugada buena*— más generosidad según el
  rating. **Los tres son los que ya tenemos**: los dos primeros son nuestro
  `cruce` y el tercero es `unicaBuena`. No hay que rediseñar, hay que calibrar.

  Tres cosas que la medición ya cerró, para no volver a probarlas:
  - **Filtrar por venir ya ganando no sirve.** Mataría `5. dxe5` (+2,05) y
    `31. Nxg4` (+6,12), que son dos de las tres que sí coinciden. Bajaría la
    coincidencia de 3/5 a 1/5.
  - **Bajar el corte de 150 tampoco.** A profundidad 20 —la de chess.com— las
    dos que ellos marcan dan 95 y 47, y las dos que no marcan dan 160 y 96.
    Están entreverados: ningún corte los separa.
  - **`16… Nxf1` no es falta de profundidad.** La diferencia da 0 a prof. 16,
    47 a 20, 40 a 24 y 57 a 30. El hueco no existe a ninguna profundidad.

  **La hipótesis viva** es que las cinco de chess.com son *capturas que no son
  recapturas*, y los dos falsos positivos son justo los que no cumplen eso: uno
  es recaptura, el otro no captura nada. Ajusta las siete jugadas, con dos
  advertencias: son tres condiciones ajustadas a siete puntos —sobreajuste puro
  hasta que se pruebe contra un mes— y la de "única capturadora" hay que contarla
  con `gananciaDeCaptura`, no con las jugadas legales: en `5. dxe5` hay dos
  capturas posibles y `Nxe5` pierde 2 puntos, así que buena hay una sola.

  **El filtro de recaptura se aplicó en la v0.56** y es lo único de todo lo que
  probamos que aguantó: `10… fxe6` da 152 a profundidad 16 y 160 a la 20, o sea
  que dispararía a cualquier profundidad, y chess.com no la marca. Sobre la
  partida entera saca esa jugada y **ninguna otra** —hay 8 recapturas y solo esa
  era Genial—, así que es quirúrgico y no un hachazo. Quedamos en 4 contra sus 5.

  **Cuidado con la definición, que la tuve mal un rato.** Recaptura es *el rival
  comió en una casilla y vos comés de vuelta ahí*: hacen falta las tres
  condiciones. Pedir solo que las dos jugadas terminen en la misma casilla es
  demasiado ancho —en `1.e4 d5 2.exd5` el peón se acababa de mover a d5 y
  comerlo no es recaptura, es cobrar algo colgado, que sí puede ser un
  hallazgo—. Con la definición ancha daban 11 recapturas; con la correcta, 8.
  Hay una prueba con las dos jugadas de la misma partida, `2.exd5` y `2…Qxd5`,
  idénticas en todo lo demás, para que nadie la vuelva a ensanchar.

  El filtro tapa las **dos** mitades de la regla. La evidencia es sobre
  `unicaBuena`, que es por donde entró, pero una recaptura tampoco es un
  hallazgo cuando cambia de banda: la ibas a jugar igual.

  **La hipótesis de "capturas que no son recapturas" está MUERTA como regla, y
  cómo murió es la lección.** Ajustaba las siete jugadas que estábamos mirando,
  y eso convencía. Corrida sobre las 103 de la partida dispara **once** veces
  contra las cinco de chess.com: agarra las cinco, sí, pero agrega seis falsos
  positivos (`6… Qxd1+`, `10. Bxe6`, `25… Rxh4`, `32. Nxg5+`, `33. Nxf3` y el
  `14… Nc4` que ya teníamos). Una captura que no es recaptura es una jugada
  corriente, no una hazaña.

  El error fue probar la hipótesis **solo contra las jugadas que la habían
  sugerido**. Regla que sale de acá: *una regla candidata se corre sobre la
  partida entera antes de creerle, aunque ajuste perfecto en los casos que la
  inspiraron.*

  **Lo que sigue faltando, después de la v0.56.** Quedamos en 4 contra las 5 de
  chess.com, con un falso positivo y dos que no marcamos:
  - `14… Nc4` sale por **cruce de banda** con la primera y la segunda a 33
    centipeones. Es el único falso positivo que queda, y confirma la sospecha
    vieja: esa mitad de la regla es la generosa.
  - `7… Nxe4` (hueco 95) y `16… Nxf1` (hueco 47) no las marcamos, y **ningún
    corte las rescata sin meter a `14… Nc4`** (hueco 96). Ver arriba.

  Las tres necesitan un mes de partidas, no otra vuelta sobre esta. **Desde la
  v0.56.1 los datos para medirlas ya viajan en la fila**: `huecoSegunda` —la
  diferencia CRUDA entre la primera y la segunda, que antes se calculaba y se
  tiraba—, `legales`, y `esRecaptura` desde la v0.56.

  Van `huecoSegunda` **y** `legales`, no solo el hueco: el hueco queda en `null`
  cuando el motor no devuelve segunda, y una razón de que no la devuelva es que
  haya una sola jugada legal, o sea que la posición más forzada posible caería
  en el grupo de "no sé". Es la misma advertencia que estaba anotada acá abajo
  para la estratificación por dificultad, que ahora también queda desbloqueada.

  **No están en `CAMPOS_FLACOS` a propósito:** ninguna tabla los usa todavía y
  un año de filas flacas tiene que pesar poco. Medir sobre las filas completas
  de un mes alcanza para decidir.

  **Cómo se sacan los números (v0.57):** el botón "Copiar medición de Genial",
  solo en modo DEV, vuelca al portapapeles un histograma del hueco entre la
  mejor y la segunda, la lista de las que salieron Genial, y la de las que
  rescataría un corte más bajo. Sale del mes ANALIZADO, no de lo juntado.

  **No va al registro y es a propósito:** el registro es un buffer rotativo de
  500 líneas compartido con todo lo demás, y analizar un mes ya escribe una
  línea por partida; un volcado por jugada se comería sus propios datos.

  **Lo que este volcado NO responde:** cuáles habría marcado chess.com. Sin esas
  etiquetas mide qué tan seguido dispara nuestra regla y dónde cae el corte —o
  sea, si 150 está en un hueco natural de la distribución o en el medio de un
  montón—, pero no si acierta. Para lo segundo hacen falta las etiquetas de
  ellos, que hoy solo se consiguen mirando partida por partida.

#### La medición, ya hecha: 17 partidas, 483 jugadas propias (v0.57)

**Esto ya se corrió. No hace falta repetirlo para volver a discutir el corte.**
De 152 jugadas donde el usuario jugó la mejor del motor —las candidatas a
Genial— salieron **18 Geniales, 1,06 por partida**.

**1. El filtro de recaptura vale mucho más de lo que parecía.** Sacó **10**
Geniales: sin él serían 28. Y el mecanismo quedó medido y no supuesto:

| | pasan el corte de 150 |
|---|---|
| no recapturas | 21 de 130 = **16,2%** |
| recapturas | 10 de 20 = **50,0%** |

Una recaptura tiene **3,1 veces** más chances de pasar el corte. Es la
confirmación numérica de que `unicaBuena` mide "la posición estaba forzada".

**2. La mitad del cruce de banda no dispara.** Los 18 Geniales tienen hueco
≥ 151, o sea que **ninguno se disparó solo por cruce**, en 17 partidas. Su único
disparo observado en todo lo mirado es `14… Nc4` de la partida de referencia, y
fue un falso positivo contra chess.com: historial completo de 1 disparo y 1
error. La explicación es que una jugada que da vuelta la banda casi siempre es
además la única buena, así que `unicaBuena` ya la agarra: el cruce no está mal,
está de más.

**Se dejó puesto por decisión del usuario** —revisar más adelante, no es
prioritario—. Sacarlo es una línea, y esta nota existe para no volver a medirlo.

**3. El corte de 150 no tiene dónde apoyarse.** Distribución del hueco entre las
candidatas que no son recapturas:

```
0-24       60  ████████████████████████████████████████████████████████████
25-49      19  ███████████████████
50-74      11  ███████████
75-99       9  █████████
100-149    10  ██████████
150-199     7  ███████
200-299     3  ███
300+       11  ███████████
```

No hay ningún escalón: a los lados del corte hay 10 y 7. **Los datos no dicen
dónde ponerlo**, cualquier valor entre 50 y 300 se apoya igual de mal. Y bajarlo
sale caro: 100 → 28 Geniales, 75 → 37, 50 → 48.

**4. Queda probado que no se los puede reproducir calibrando este corte.**
chess.com marcó Genial jugadas con hueco **95 y 47**; agarrarlas pide un corte
de ~50, que triplica nuestros Geniales. Pero en la partida de referencia ellos
dieron 3 y 2 por jugador, casi lo mismo que nosotros. Las dos cosas no pueden
ser ciertas si su regla fuera un umbral sobre este número. **Su "única jugada
buena" mide otra cosa**, y mover el 150 no acerca a nada: solo cambia cuántos
hay. Por eso se dejó donde está.

**5. Pregunta de gusto que quedó abierta.** 13 de los 18 Geniales (72%) caen en
posiciones **ya decididas** —9 ganando por más de 2, 4 perdiendo—, y 4 de 18
tenían 4 jugadas legales o menos. No se filtró porque chess.com hace lo mismo
(marcaron `31. Nxg4` con +6,12 y `25. Kxd4` con 4 legales), así que sería una
diferencia deliberada con ellos, como la del mate estirado. Es del usuario
decidir si "Genial" tiene sentido cuando la partida ya está resuelta.

- ~~**Los textos de las categorías son genéricos.**~~ **HECHO en la v0.64**,
  con `explicarJugada` y las decisiones de redacción explicadas en §4quindecies.
  La regla que lo gobierna es §5 regla 1: no se afirma nada que no esté medido,
  y por eso hay jugadas que no dicen nada en vez de decir algo lindo.
  **Dónde va quedó cerrado en la v0.72** (arriba del tablero desde la v0.74; el
  interruptor de tres posiciones se fue). **Cuánto habla** creció mucho: de 5 de
  36 jugadas a **34 de 36**, emitiendo datos que ya se calculaban y se tiraban
  (`oportunidad`, `cap`, `mateContra`, `unicaBuena`, `mejorRival`) más los tres
  conceptos de la v0.75. Con dos salvedades:

  - **el 34 de 36 sale del motor falseado del arnés y no vale como medida.**
    Falta mirarlo en el celular con Stockfish de verdad, sobre un mes.
  - **faltan conceptos, y están listados en §4octodecies**: pieza atrapada —la
    que más dice y la más fácil de equivocar—, jaque descubierto, ataque a la
    descubierta, columna semiabierta, peón pasado del rival, la pareja de
    alfiles y el rey sin enrocar. Los que se rechazaron por no medibles también
    están ahí, para no volver a proponerlos.

- ~~**No se puede jugar una variante y verla evaluada.**~~ **HECHO en la v0.65
  y ampliado en la v0.66**: la variante se encadena, se juegan también las del
  rival y se va y se vuelve por ella. Todo en §4sexdecies. La jugada probada se
  juzga con `derivarFilas`, o sea el mismo camino que las de la partida, y no
  toca ni `R.filas` ni la caché.
  ~~**Lo que falta es guardarla**~~: **el usuario la borró de los pendientes en
  la v0.95.** Al salir se tira y así queda: una línea que encontraste no se
  puede volver a mirar, y está bien. Tocaba la caché y era otra tanda entera.

- **La lista de cuentas de entrenador tiene un solo nombre.** Falta el resto.
  Tiene que ser coincidencia **exacta**, no por prefijo: los nombres de usuario
  de chess.com admiten guiones, así que `Coach-loquesea` es registrable por
  cualquier persona. La API pública no expone ninguna marca de bot ni de
  entrenador; el campo `status` solo puede valer closed, basic, premium, mod o
  staff.

## 9. Lo que no se puede arreglar desde acá

El navegador suspende la pestaña cuando el usuario cambia de aplicación, así que
un análisis largo se frena y no termina. **No lo resuelve cambiar de hosting**:
el problema no es dónde está el sitio sino qué lo ejecuta.

Una notificación al terminar no alcanza, porque el trabajo nunca termina si la
pestaña está dormida. Hay una API para pedir que la pantalla no se apague, que
ayuda pero no garantiza nada.

Lo que sí mitiga y ya está: **cada partida se guarda en caché apenas termina**,
así que el análisis es reanudable — si la pestaña muere en la partida 30, al
volver arranca en la 31.

La solución de verdad es una aplicación nativa. Es un proyecto aparte.

---

## 10. Cómo trabajar


### Las reglas de quien programa, con su historia (de `CLAUDE.md`, 8-dic)

Estas reglas vivían en `TAREA-NOCTURNA.md`, y las sesiones de día no las
leían (Juan, 8-dic): Posiciones (v1.1) y Mis posiciones (v1.36) salieron de
día sin variantes, por la misma causa, y la prevención de la primera vez se
había escrito en el archivo de la noche. Valen igual a cualquier hora; la
tarea nocturna las sigue desde acá. Donde dicen "el resumen", de día es el
mensaje a Juan.

#### Decidir la forma

**Algo nuevo que necesita un lugar es forma nueva siempre** (8-dic): una
pantalla, pero también una sección, una fila, un botón o un renglón fijo
que se suma a una pantalla que ya existe. La auditoría del 8-dic lo midió:
los lavados de cara salían con variantes y las funciones nuevas no, de día
y de noche (v1.32 y v1.34 sumaron renglones a Posiciones sin opciones),
porque el ítem de una función dice qué hace y no dónde vive. Las variantes
son **del lugar**, con al menos una que lo haga pantalla propia o entrada
del módulo, y si la hoja tiene ítems abiertos sobre la pantalla que se toca
(Relleno o Arreglos), una variante los resuelve junto: patearlos se puede,
mostrándolo. Y antes de dibujar se contesta por escrito **cada cuánto se
va a usar** (va en el bloque de Decisiones del traspaso, abajo): el menú
"⋯" es para cómo se juega, lo que se elige una vez; adónde se va es una
pantalla (`DISENO.md` §2, Mis posiciones). Un texto que reemplaza a otro en
el mismo lugar no es forma nueva.

**Una pantalla nueva es forma nueva siempre**, aunque el ítem hable de
lo que hace y no de cómo se ve (Juan, 26-nov, sobre Posiciones en la
v1.1: se armó con piezas sueltas, sin variantes, y "los botones están
raros"). Primero las variantes de la disposición, después el código.
**Variantes, cuando el ítem pide forma nueva** (un lavado de cara, una
pantalla, una disposición) y no un ajuste de valores: dibujá de 3 a 4
sobre la app de verdad con `pruebas/tira.mjs` (`tira()` para un pedazo,
`pantallas()` para la pantalla entera), con al menos una que cambie la
estructura y no solo tamaños. **Cada variante en todos los estados de la
pantalla** (`estados:` de `pantallas()`, 6-dic): vacía, a mitad,
terminada, con lo que se abre abierto, con negras; si un estado no
existe para esa pantalla, se dice por qué. **Y en PC también**: `pantallas()` saca
cada variante sola en todos los tamaños de compu (`COMPU` de
`tira.mjs`: los cortes de 1000 y 1280 y los monitores de 1366×768 y
1920×1080); una lista se dibuja larga, con scroll (26-nov, la barra de
módulos). Todo tamaño o estado que se sume a lo que mira la app se suma
ahí, en un solo lugar, no en la maqueta de la noche.
**En un ítem de compu, antes de dibujar**, preguntate cómo sería cada
componente si hubiera nacido en la compu (con mouse, teclado y ancho), y
al menos una variante tiene que rediseñar componentes, no reubicar los
del celu (28-nov: la causa D se repitió tres veces en dos días en la
compu porque la regla la veía solo quien juzga). lichess y chess.com
sirven para ver cómo se usa una pantalla de escritorio y para tomar una
idea puntual, **no para copiarlas**: Juan las encuentra sobrecargadas, y
las copias literales de la v1.8 (la B y la C) dejaron al revisor casi
obligado a elegir la otra (Juan, 28-nov). Cada variante tiene que poder
ganar: si una está de compañía, no cuenta. **Antes de dibujar, grepear
en `DISENO.md` §2 el nombre de la zona y de la pantalla**: lo que Juan
ya eligió ahí no lo pisa ninguna variante sin decirlo (29-nov: la C de
la navegación ponía un título grande en el Mes, donde Juan había
elegido el mes como título en la v0.109; causa B). El revisor elige una, la elige con un
ajuste, o dice **ninguna** y qué probar: en ese caso, otra tanda con esa
dirección. Como mucho dos tandas; si sigue en "ninguna", no se aplica nada
y se cuenta en el resumen, con las tiras. Lo que se aplica va igual al
resumen **con la tira de todas y cuál ganó**, para que Juan pueda elegir
otra. **Y lo que quedó se le manda con los mismos datos que las
variantes y pegado a la que ganó, en la misma imagen** (Juan, 1-dic,
sobre la v1.15: la tira tenía 32 partidas inventadas y la final, 12
copias de la misma, y no se podían comparar; con los mismos datos se vio
que la final dejaba media pantalla vacía).
otra. **En un ítem de compu, a Juan se le manda solo la de 1366**
(`-juntas-1366`; Juan, 28-nov: "no hace falta que mandes las variantes en
cada resolución"); las de 1920 y los cortes las mira quien programa y el
revisor, y si en 1920 algo se ve mal se dice en el resumen.
**Lo que no se aplica por respetar una decisión anterior de Juan** (el
revisor propone algo que contradice algo que él eligió) va al resumen
igual, **con una captura de cómo quedaba**: se le muestra para que decida,
no se le aplica sin él.
**Un módulo que cambia para qué sirve se repasa contra lo básico** (9-dic,
día). Juan jugó una partida entera contra el motor en Posiciones y
encontró cuatro faltas: abandonar, navegar las jugadas, que la partida
sobreviva a salir y que recargar deje en la misma pantalla. Ninguna estaba
en la hoja. La causa: todos los revisores juzgan lo que está en la
pantalla, y lo que falta no sale en ninguna captura; además Posiciones
nació como ejercicio del profe (ahí Deshacer alcanza y abandonar no tiene
sentido), y cuando Posición inicial la volvió partida entera nadie volvió
a preguntar qué necesita una partida (causa B, de un módulo entero). Se
descartó una pasada semanal de uso de punta a punta (Juan: le cerró la
versión nueva): cara, y lo básico se encuentra casi todo la primera vez.
Quedó la lista escrita (`NORTE.md`), una pasada única de cada módulo
contra ella (Prevenciones pendientes) y esta regla para cuando el uso de
un módulo cambia.

#### Construir

Las reglas de siempre: un cambio invasivo por tanda,
el código se edita en `src/` (nunca `index.html` a mano: lo arma
`npm run juntar`, y `npm test` junta solo),
`npm test` verde, versión de `index.html` que sube (`src/registro.js`), traspaso actualizado en
el mismo commit, PC en commits separados, y la comparación byte a byte de
las capturas del celu contra las de antes del cambio.
**Antes de pasárselo al revisor, mirá vos lo que él va a mirar** (22-nov):
la zona en todos sus estados (scroll arriba y abajo, abierta y cerrada,
hover y foco, cada opción de Ajustes, 386 y los dos lados de cada corte)
y "¿dónde más vive esto?" (`revisor-ux.md`, "Cómo mirás"). Y en el modo
en que la usa Juan (simple): si lo que cambió no se ve ahí, decirlo
(v1.0.9: se le pidió al revisor juzgar un texto que en modo simple está
escondido). Lo que el
revisor encuentre que vos podías ver también es un aprendizaje, y tuyo.
**Si el cambio toca lo que dice la tarjeta**, antes del revisor de
ajedrez: `npm run frases` (todas las jugadas legales, como buena y como error, de las partidas de
prueba, contra el último commit; `-- HEAD~1` si ya se commiteó) y mirar en
el tablero cada familia de frases que cambió (v1.0.4: así se escapaba
"Defiende" con el atacante comido). **Si se arregla una frase**, además
`-- --frase <texto>`: lista todas las jugadas donde sale ahora, cambien o
no, y cada una se mira contra todas las piezas que la sostienen (v1.0.6:
la pareja de alfiles con el otro alfil colgado decía lo mismo antes y
después, y la lista de diferencias no podía mostrarla).
**Un arreglo de lo que dice la tarjeta se prueba también en una posición
que no sea la del ítem y con otro mecanismo** (recaptura, pieza
defendida, coronación, clavada), con su prueba de unidad, antes de
pasarlo al revisor de ajedrez (v1.2.2 y v1.7.1: las dos veces el arreglo
calzó con la posición del ítem y falló en otra).
**Si el cambio agrega una regla a `DISENO.md`**, en la misma versión se
busca en toda la app dónde más vale; lo que aparezca va a Relleno (causa
B de `APRENDIZAJES.md`: las reglas se aplicaban solo donde nacían).
**Un arreglo se escribe contra lo que supone el código, no contra el
caso** (v1.9.2: se arregló "960" y la causa era suponer que todo lo que
baja de chess.com es ajedrez normal; y se corrigieron dos de las tres
cuentas de partidas pendientes). Antes de pasarlo al revisor: ¿qué
suposición rompía el caso, y qué otros casos la rompen? Un solo
predicado para todos, y si el arreglo saca algo de una cuenta, se
grepean todas las cuentas de lo mismo (`PARTIDAS.length`,
`PARTIDAS.filter`, `R.filas.length`…) y pasan por el mismo predicado.
**Si algo se acepta a sabiendas** ("se acepta", "queda así"), se escribe
en el traspaso con esa palabra y su porqué: el revisor de rumbo lo vuelve a
juzgar los sábados (causa E).

#### Revisar

Antes de pushear cada versión que cambia algo que se ve, el subagente
`revisor-ux` con qué cambió y qué versión es (de noche, según la perilla
"Revisor" de `HOJA-DE-RUTA.md`). Si devuelve "corregir", se corrige y se
le vuelve a pasar, como mucho dos vueltas; **lo frenado no se pushea**,
aunque el gancho de cierre pida subir (v1.36: se subió antes de que
terminaran los revisores y los dos frenaron cosas).
**Si el revisor frena porque es un parche** sobre algo que pide lavado de
cara (`revisor-ux.md`, "No se parcha lo que hay que rehacer"), el parche no
se pushea: se vuelve atrás, si el parche es sobre lo que el ítem construye,
el lavado se hace dentro del ítem, con variantes; si es sobre otra zona,
va a "Relleno". **Y quien programa también lo dice**, antes de construir: si el
ítem es mejorar una parte de una zona que se ve mal entera, no lo hace y
propone el lavado (decisión de Juan, 9-nov-2026).
**El revisor de ajedrez** (`.claude/agents/revisor-ajedrez.md`) corre
además, con las mismas reglas de vueltas, cuando el cambio toca lo que la
app dice de una partida: la explicación, las categorías, los cuadritos, las
tablas del Mes o el análisis. Si el cambio es solo visual, no.
**Lo que deja en
"lavado de cara" va a `HOJA-DE-RUTA.md`** como ítem nuevo sin tachar, al
final de **"Relleno"** (o de "Arreglos" si es un error), con lo que dijo el
revisor; y al resumen, en una línea. **No entra a la etapa en curso** salvo
que sea un parche sobre lo que el mismo ítem construye (regla "Cómo entra
lo nuevo", 20-nov: así se alargó la etapa 1).

#### Aprender

(Juan, 22-nov: *"que no solamente diga 'hay que cambiar
esto', sino también 'y por qué el que lo hizo no se dio cuenta'"*). Todo
revisor devuelve, por cada hallazgo sobre algo que ya estaba o que quien
programó podía ver, **por qué no se vio** y **qué prevención** lo evita.
En la misma sesión (de noche, esa noche): la prevención se aplica (la regla al archivo del agente
que no lo vio, la captura o la medida a `mirar.mjs`, la prueba a
`npm test`, el paso a este archivo), se anota una línea en el registro de
`APRENDIZAJES.md`, todo en un commit propio, y va al resumen en "Lo que
aprendimos". Si la prevención es código y no entra en la noche, va a
"Prevenciones pendientes" de `APRENDIZAJES.md`, que la noche siguiente
hace primero. No cuenta como ítem. Vale igual para el mono y para las
pasadas de los domingos, miércoles y sábados.
**La prevención va contra la causa, no contra el caso** (Juan, 27-nov):
antes de aplicarla, decí qué otros casos atrapa, en otras pantallas o en
lo que todavía no existe. Una medida que nombra un id o una regla que
nombra una pantalla casi siempre está escrita contra el caso:
generalizala antes de commitearla.

Y las dos viñetas de "Cómo hablar con el usuario" que decían lo mismo,
enteras (8-dic):

  - **Todo hallazgo trae su porqué, y la app aprende sola** (Juan,
    22-nov-2026): cualquier revisor que encuentra algo que ya estaba dice
    también por qué no se vio (causas A–G) y qué lo evita, y la prevención
    se aplica esa misma noche —regla en el agente que no lo vio, o mejor una
    medida en `mirar.mjs`— y se anota en `APRENDIZAJES.md`. De día vale
    igual. Los domingos se mira si alguna causa se repitió.
    **Una prevención se escribe contra la causa, no contra el caso que la
    destapó** (Juan, 27-nov: *"fundamental"*): tiene que atrapar también los
    casos que todavía no pasaron, en otras pantallas. Si solo atrapa el que
    la destapó, no sirve (`APRENDIZAJES.md`, arriba de las causas).
  - **Lo que levantan los revisores no frena lo nuevo** (Juan, 20-nov-2026):
    los lavados de cara y retoques van a "Relleno" y los errores a
    "Arreglos" de `HOJA-DE-RUTA.md`, nunca a la etapa en curso. La regla
    entera está en la hoja, "Cómo entra lo nuevo".

#### Dejar escrito lo que se pensó

Del chat de una sesión queda lo que se hizo, pero el razonamiento llega
vacío (7-nov), y de la tarea nocturna solo se llega a la última corrida.
Lo que no se escribe, se pierde. Por eso (Juan, 8-dic):

- **Cada entrada del traspaso de una versión lleva un renglón
  `- **Decisiones**:`**: qué se eligió, qué se descartó y por qué, cada
  cuánto se usa lo nuevo si se ve, y qué quedó en duda. Corto: es lo que
  dejó diagnosticar la v1.36 ("una pantalla aparte era más armazón").
- **Todo commit que sube la versión termina con un renglón `Diseño:`**,
  antes de los de autoría: `Diseño: 4 variantes, eligió el revisor la B`,
  `Diseño: Juan eligió la 2 de dos`, `Diseño: sin variantes (comportamiento)`,
  `Diseño: sin variantes (ajuste)`, `Diseño: sin variantes (texto)` o
  `Diseño: no se ve`. Tener que escribir "sin variantes" en algo nuevo que
  se ve es la alarma. `npm test` lo exige en los commits sin pushear que
  tocan la versión (`estaticos`, "el renglón Diseño").

#### Tres reglas del rumbo del 19-dic (Juan las aprobó el 22-dic)

El revisor de rumbo las propuso y la noche no las aplicó, porque cambiaban
las reglas con las que trabaja ella misma; Juan dijo que sí:

- **Lo gastado no es motivo para saltear el segundo ítem de la noche**
  (`TAREA-NOCTURNA.md`, paso 2, y la perilla "Por noche"). Se salteó
  varias noches por eso y Arreglos llegó a 12. El gasto tiene su propia
  salida: se cuenta y se propone una perilla, que decide Juan.
- **Una pasada semanal que no corrió en su día se hace la primera noche
  que corra** (`SEMANALES.md`, paso 0). El rumbo la propuso para la
  revisión del criterio, por las 56 prevenciones pendientes juntadas;
  Juan la extendió a todas las semanales (criterio, ajedrez, código, mono,
  rumbo). Se lleva la fecha en un archivo y no se deduce del log porque
  hay pasadas que, si no encuentran nada, no dejan commit.
- **El 403 del proxy es regla de cualquier hora** (`CLAUDE.md`, "Lo
  básico"): estaba solo en el archivo de la noche, y de día pasa igual
  (lichess, 19-dic).

En `CLAUDE.md` quedaron cortas (8-dic): esta es la versión entera, con
el caso y la fecha de cada una. Se cambian las dos juntas.

### Mirar barato (de `CLAUDE.md`, medido en la v0.91)

Mandarle capturas al usuario **no cuesta nada** —`SendUserFile` devuelve una
lista de identificadores, no las imágenes—. Lo que se paga es **mirarlas uno**, y
eso se puede bajar diez veces sin perder nada. En orden de cuánto rinde:

1. **Medir en vez de mirar.** Lo que uno va a buscar en la captura es casi
   siempre lo mismo —¿algo quedó pegado, tapado, cortado o desalineado?— y eso
   son rectángulos. El arnés puede recorrer los vecinos y decir *"el flotante se
   superpone con #btnAmbos"* o *"quedan 9 px hasta el rival"*: son ~100 tokens y
   contestan lo que contestan 1.670. **Ojo con las alineaciones**: la cuenta que
   deduce dónde cae el renglón a partir del relleno solo vale si el texto arranca
   arriba de todo; adentro de algo centrado se equivoca en la mitad del sobrante
   —8 px, pasó— y manda corregir lo que ya está bien. Un `Range` sobre el texto
   devuelve la caja del renglón ya ubicada (§4untrigies).
2. **Las capturas para uno van a escala CSS**, no a 2x: `scale: "css"` en
   Playwright. La pantalla entera del celular pasa de **1.670 a 417 tokens** y
   para revisar espacios alcanza y sobra. La de 2x se saca igual, pero **solo
   para mandársela al usuario**, que es quien la tiene que leer.
3. **Recortar** con `locator.screenshot()`: el renglón que se está decidiendo son
   **~70 tokens** contra 1.670 de la pantalla entera. La pantalla completa se
   mira una sola vez, la de la variante que se recomienda, que es donde vale la
   regla de recorrer los espacios.
4. **Una tira con todas las variantes juntas.** Se clona el renglón una vez por
   opción, se le pone el envase de cada una y se fotografía todo junto: seis
   opciones en una imagen, comparadas pegadas, que es como se decide. **A escala
   CSS son 157 tokens las seis**, o sea 26 por variante. Ojo: **la misma tira a
   2x sale 627**, más cara que seis recortes sueltos; el ahorro es la escala, no
   la tira.
5. **Menos variantes por tanda.** Con los números primero, varias se descartan
   solas y no llegan a ser imagen nunca.

Una tanda de seis variantes pasa de ~10.000 tokens a ~700 con esto. El gasto que
quedaba arriba era **escribir el script de la maqueta** (~1.600 de salida), y
por eso desde la v0.92 el andamio está escrito: se importa de `pruebas/tira.mjs`
y la maqueta queda en ~35 líneas. Sigue valiendo la regla de §10 de reescribirla
en vez de parcharla —un parche que la corta cuesta más que el archivo entero—,
solo que ahora reescribir son 35 líneas y no 110.

**Para decidir la pantalla ENTERA está `pantallas()`**, que es otro problema:
no clona —aplica cada variante sobre la app de verdad, fotografía y deshace— y
compara lado a lado, que es como entran. Ahí el ahorro es mucho menor y conviene
saberlo: una pantalla a escala CSS son 417 tokens y tres, 1.250, se las junte o
no. Lo que evita mirar de más es lo que mide sola: **cuánto empuja cada variante
—el tablero y la página— y qué encima o pega que no estuviera antes**, medido
contra una línea base porque si no el ruido preexistente de la app tapa la
señal.

**El MCP de github está denegado** en `.claude/settings.json`, que por eso es el
único archivo de `.claude/` que se versiona: si no se commitea, no existe en la
sesión siguiente —el contenedor clona limpio— y la guarda no serviría para lo
que se puso. Tenerlo prendido no cuesta nada (sus herramientas están diferidas,
o sea que solo viajan los nombres), pero **usarlo sí**: cada esquema que se carga
son de 200 a 1.400 tokens y se queda en la ventana toda la sesión. Este repo
pushea derecho a `main`, sin PRs ni issues, así que no hay nada ahí que
necesite. `git` no lo toca: sale por el proxy del entorno con su propia
credencial. Si alguna vez hace falta un PR, se saca el `deny`.

Y las dos reglas de las capturas que estaban en "Cómo hablar con el
usuario" de `CLAUDE.md`, enteras (8-dic):

- **Las capturas se sacan al tamaño de un celular**, no de una pantalla alta.
  Medido sobre una captura suya, sacando la escala del tablero (que mide 360 CSS
  de ancho): su viewport es de **≈420 × 810 CSS** con la barra de direcciones
  escondida, y ~745 de alto cuando está visible. **Dibujar a 412 × 760**, que es
  el caso apretado.
  **Ojo, corregido el 7-nov-2026 (v0.116): su viewport mide ~386 CSS de
  ancho, no 420.** Medido sobre su captura con los **14 de margen de la
  tarjeta** como regla: así encaja todo (tablero de 360, ~28 de las casillas al
  borde). Los ≈420 de arriba salieron de una escala mal tomada, y en la v0.115
  se volvió a errar con 16 de margen (dio 405). Medir siempre con dos
  referencias que tengan que cerrar juntas. Lo que dependa del ancho al píxel
  se prueba también a 386. Una captura de 1500 px de alto no deja dimensionar cuánto se
  ve de verdad.
- **Las maquetas no se commitean.** El script que dibuja las alternativas es
  andamio de una decisión temporal: se corre, se mandan las capturas y se tira.
  `.gitignore` ya lo ataja (`pruebas/maqueta-*.mjs`). En el repo queda lo que se
  aprendió —los números y lo que eligió el usuario— en el traspaso, no el script.
  **Pero el andamio sí se commitea, y vive en `pruebas/tira.mjs`** (v0.92):
  `abrirApp()` levanta la app al ancho del celular, `tira()` clona un pedazo de
  la pantalla una vez por variante y lo fotografía en las dos escalas, y
  `alinear()` y `espacios()` contestan con números lo que uno iría a buscar a la
  captura. **Importarlo, no reescribirlo**: con eso una maqueta son ~35 líneas
  en vez de ~110, que es de dónde salía el grueso del costo de una tanda.

### Dónde se van los tokens de una sesión (medido el 8-dic)

Juan preguntó cómo venía el uso y si se podía medir, y aclaró para qué:
*"el objetivo es ver oportunidades de mejora para ahorrar tokens, no anotar
porque sí"*. Se midió sobre los registros que Claude Code deja de cada sesión
(`~/.claude/projects/<carpeta del repo>/*.jsonl`, con los tokens de cada
paso). El script quedó en `pruebas/uso.mjs`.

| lo medido | cuánto | qué quiere decir |
|---|---|---|
| contexto al arrancar | ~80k | el piso: herramientas, instrucciones, `CLAUDE.md` y memoria. Se relee en cada paso |
| contexto al final de las sesiones largas (150 a 450 pasos) | 260k–430k | cada paso relee todo eso, aunque sea un `git status` |
| releer la caché contra cargarla de nuevo | ×0,1 contra ×2 | una pausa larga obliga a recargar la sesión entera: veinte veces más que releerla. Retomar la del 1-dic después de 9 h recargó 271k de una |
| lo que más se releyó en las sesiones largas | traspaso + hoja de ruta, 22–27 % | leídos al principio, viajan hasta el final |
| conectores (Docs, Calendar) | < 1 % | están diferidos: solo viajan los nombres. No vale la pena apagarlos |
| esta charla (~35 pasos) en el medidor del plan | +1 % semanal, +4 % de la ventana de 5 h | grueso (marca de a 1 %), pero ubica una sesión de 450 pasos en el orden de un cuarto de la semana |

**Lo que se decidió (Juan, 8-dic):**

- **La tarea nocturna se mide sola** al cerrar (`TAREA-NOCTURNA.md`, paso 8):
  el medidor del plan es de la app de escritorio y en la nube no está, pero
  el registro de la sesión sí. Hasta el 14-dic la línea va siempre en el
  resumen; después, solo cuando algo se sale de lo normal. Lo recortable que
  muestre va a Relleno: la medición está para eso.
- **El resumen de la mañana queda en `RESUMEN-NOCHE.md`** y termina con una
  línea fija que invita a contestar desde una sesión nueva. Pasaba que Juan
  seguía charlando de día dentro de la sesión de la noche (el 3-dic, seis
  mensajes sobre los sonidos): cada mensaje recargaba la noche entera, unos
  250k–300k, contra ~80k de una sesión nueva. No se podía contestar en otra
  porque "el 4" solo existía en esa sesión.
- **La sesión de la noche, si le escriben de día**, contesta las preguntas
  sobre lo que hizo y avisa una vez cuando lo que le piden es trabajo nuevo.
  No lo traba.
- **La noche lee la hoja con `npm run hoja`** (`pruebas/hoja.mjs`, la
  misma tarde, con lo que midió la primera noche): releer la hoja entera fue
  el 21 % de ~6 M, más que cualquier otra cosa. El script imprime entero lo
  que decide el trabajo (Estado, "Cómo entra lo nuevo", Perillas, Arreglos,
  la etapa en curso y el párrafo de "La compu, lo que quedó") y del resto un
  índice con renglón, ítems abiertos y el primero: ~25k caracteres de 70k.
  Relleno solo era el 40 % de la hoja y de noche casi no se toca. `npm
  test` controla que encuentre todo; si no, la noche la lee entera. Se
  descartó partir la hoja en dos archivos: el tablero (`tablero.html`) y
  los chequeos la leen entera, y moverla rompía más de lo que ahorraba.
  Queda por ver en la próxima medición cuánto bajó de verdad.

**Lo que no se midió:** cuánto pesa en el tope una noche entera. Va a salir
de `uso.mjs` en el resumen. Y sigue abierto si las sesiones de día conviene
cortarlas por tanda: cortar una de 450 pasos en tres de 150 bajaría el
contexto promedio de ~225k a ~150k, un tercio menos.

### La compu de Juan (Windows) (de `CLAUDE.md`, 8-dic)

- **En la compu de Juan (Windows), tres trampas** (30-nov-2026, v1.12;
  la tercera, 4-dic). La tercera: **no editar con un heredoc de Python o de
  bash que lleve escapes** (`…`, `\n` adentro de comillas, backticks).
  El shell se los come y el archivo queda roto sin avisar; en la v1.26 eso
  costó unos diez minutos. Se edita con la herramienta Edit o con un `.mjs`
  escrito con Write y corrido con node. **Salvo un escape `\u` con sus
  cuatro cifras** (v1.31): Edit y Write lo convierten en el carácter, en el
  texto viejo y en el nuevo, y `sed` con `\\u` se come la barra. Para
  dejarlo con barra, `node -e` con `String.fromCharCode(92)`. Las dos primeras:
  el checkout venía con `core.autocrlf=true` y los finales CRLF rompen las
  pruebas (cortan funciones buscando `"
}
"`) y `juntar` (compara con el
  commit, que está en LF). Se arregla con `git config core.autocrlf false` y
  volviendo a sacar los archivos. Y `npx playwright install chromium` se
  cuelga descomprimiendo `chrome.dll` con Node 26 (Playwright 1.49): se
  descomprime el zip a mano con `tar.exe` de Windows en
  `%LOCALAPPDATA%\ms-playwright\chromium-1148` (y el headless shell en
  `chromium_headless_shell-1148`) y se crea `INSTALLATION_COMPLETE` en cada
  uno. Ya quedó hecho; vale si se reinstala.


- **Las decisiones visuales ya no esperan el ok del usuario** (5-nov-2026,
  `NORTE.md`, "Cómo trabajamos"). Hasta acá la regla era "dibujar al tamaño
  real, mostrar las alternativas y esperar el ok" para todo lo que se viera en
  el celular —tablas, etiquetas, marcas—, y se ganó varias veces: las marcas de
  la curva (v0.59), el nombre de las tablas (v0.62), y el `½-½` de la v0.61, que
  se coló sin dibujar y el usuario rechazó al verlo. **Lo que se aprendió ahí no
  se tira: pasa a `DISENO.md` como gustos anotados**, que es lo que ahora usa
  el revisor para decidir como él. La regla nueva:
  - **Las chicas las decide el revisor de UX** (`.claude/agents/revisor-ux.md`),
    un agente distinto del que programa, contra el sistema de diseño y los
    gustos de `DISENO.md`. Mira capturas de celu y de PC, no solo el código.
  - **Las grandes no frenan**: se elige la recomendación, se sigue, y van al
    resumen de la mañana como duda, con captura.
  - **Las tablas siguen siendo el producto** —cada una codifica una pregunta—,
    así que cambiar qué pregunta contesta una tabla cuenta como grande.
  - **Lo de PC se decide, se aplica y se cuenta**, igual que desde la v0.91, y
    lo que lo controla sigue siendo la **comparación byte a byte de las
    capturas de celular** contra la versión anterior.
  - Lo que `HOJA-DE-RUTA.md` marque `⏸ espera a Juan` sí espera.
  - **Lavado de cara y variantes** (6-nov-2026, después de la v0.104). El
    revisor, además de corregir valores, marca lo que **pide forma nueva**
    aunque esté bien medido —una zona que no se lee como un todo, o una
    estructura que la app dejó atrás— y eso entra a la hoja de ruta como
    ítem. Lo que pide forma nueva se resuelve con 3 o 4 variantes dibujadas;
    el revisor elige, elige con ajuste, o dice "ninguna". Y lo que no se
    aplica por respetar una decisión de Juan se le muestra igual, con
    captura. El detalle está en `TAREA-NOCTURNA.md` (pasos 3 y 5) y en
    `.claude/agents/revisor-ux.md`. El porqué: Juan no quiere que darse
    cuenta de que algo "no convence" dependa de su ojo.
  - **Un segundo revisor, el de ajedrez** (Juan, 17-nov-2026, después de la
    v0.162). Lo que salió ese día —una omisión que no decía qué se omitió,
    "ataca y clava" la misma pieza, las tablas que solo contaban malas— lo
    encontró Juan usando la app, y ningún revisor lo había visto: el de UX
    mira cómo se ve, nadie miraba si lo que se dice es cierto y útil.
    `.claude/agents/revisor-ajedrez.md` corre después de cada cambio que toque
    lo que la app dice de una partida, y los domingos sobre partidas reales.
    Su regla de hierro: nada a ojo, todo verificado con chess.js, porque un
    modelo de lenguaje inventa clavadas y piezas colgadas con total seguridad.
  - **Y uno de código** (Juan, 18-nov-2026). Nadie miraba el código: el de UX
    mira cómo se ve y el de ajedrez qué se dice. `.claude/agents/revisor-codigo.md`
    corre los miércoles sobre lo que cambió en la semana y una zona que rota
    (diez zonas, por el mapa del §3), busca errores probados, pruebas que no
    prueban, código muerto, comentarios que repiten el traspaso y lógica
    duplicada, y propone ítems para la hoja de ruta. No edita: un refactor que
    rompe algo en silencio es peor que el código feo. La ganancia más segura es
    de tokens: cada sesión paga por leer las zonas de `index.html`.
  - **La hoja de ruta se reordenó y hay un revisor de rumbo** (Juan,
    20-nov-2026, después de la v0.176). La etapa 1 (identidad visual) llevaba
    semanas abierta: cada lavado de cara que levantaban los revisores entraba
    a la etapa en curso y la tarea de la noche siempre toma el primero sin
    tachar, así que la app no sumaba nada nuevo. Ahora: lo que se levanta va a
    "Relleno" (retoques, limpiezas, ideas) o a "Arreglos" (errores
    verificados, uno por noche como mucho), nunca a la etapa en curso. La
    etapa 1 cierra con seis ítems y sale la **v1.0** (decisión de Juan; es la
    única vez que la tarea nocturna sube el número mayor). Después, partir
    `index.html` (a criterio de Claude: antes de sumar módulos, porque cada
    uno lo agranda) y Posiciones. Lo hecho se mudó a `HOJA-DE-RUTA-HECHO.md`
    (la hoja bajó de 70 a 29 KB, y se lee entera cada noche), junto con las
    dudas viejas sin respuesta, que se dan por aceptadas. Los sábados,
    `.claude/agents/revisor-rumbo.md` mira la hoja, el norte y estos
    documentos con mirada global y la tarea aplica lo que proponga. **Y no se
    le pregunta más "no sé si esto te copa"** (Juan, el mismo día: no lo
    contesta; lee el resumen y, si ve algo raro, lo dice): las decisiones se
    toman y se cuentan, y la sección "Dudas abiertas" de la hoja se fue al
    archivo. Solo espera a Juan lo marcado `⏸`.
  - **Todo hallazgo trae su porqué** (Juan, 22-nov-2026, después de la v1.0).
    El fundido de la v0.179 lo había elegido "solo abajo" el mismo revisor
    que en la v1.0 marcó el corte de arriba: el ítem hablaba del borde de
    abajo y el arnés fotografía la lista solo arriba de todo. Revisados 14
    lavados de la etapa 1, 9 se escaparon igual: la zona se juzgaba en un
    solo estado, ancho o pantalla (causas A, B y F). Ahora cada revisor dice,
    por cada hallazgo, por qué no se vio y qué lo evita; la tarea lo aplica
    esa noche (paso 5bis de `TAREA-NOCTURNA.md`) y lo anota en
    `APRENDIZAJES.md`, que tiene las causas, el registro y las prevenciones
    pendientes. Los domingos se mira si una causa se repite. Quien programa
    mira los estados de la zona antes de pasársela al revisor.
  - **No se parcha lo que hay que rehacer** (Juan, 9-nov-2026, después de la
    v0.118, que agrandó el tablero en la compu y dejó la curva colgando debajo
    de una franja vacía). Lo que se ve mal en la pantalla frena la versión
    aunque ya estuviera así, si el cambio lo toca o lo extiende; el revisor y
    quien programa lo dicen y se hace el lavado de cara en vez del parche. Y la
    pantalla se mira a tamaño real, no en estampitas. Detalle en
    `.claude/agents/revisor-ux.md` y `TAREA-NOCTURNA.md` (paso 5).
- **Las maquetas son andamio: no se commitean.** Decisión del usuario, v0.91,
  y la razón es que **son una decisión temporal**: el script que dibuja las
  alternativas vive lo que dura la elección y después estorba. `.gitignore` tiene
  `pruebas/maqueta-*.mjs` para que no se cuele ni por el hook que avisa de
  archivos sin commitear —que fue exactamente cómo se coló la primera vez—. Lo
  que **sí** queda en el repo es lo que se aprendió mirando: los números medidos
  y qué eligió el usuario, escritos en la sección que corresponda. Las maquetas
  viejas se hacían adentro de `mirar.mjs` y se borraban al decidir (`dist-E`,
  v0.74); en un archivo aparte es más cómodo, pero se borra igual.
- **Un cambio invasivo por tanda.** Si además hay que refactorizar, va solo.
- **`npm test` antes de dar nada por bueno**, y una prueba nueva por cada
  arreglo. Los errores que no agarran son siempre los del DOM y los de la
  pregunta equivocada: para eso hay que mirar el celu.
- **Mirar la pantalla incluye mirar los ESPACIOS.** No alcanza con mirar lo que
  se cambió: hay que recorrer la captura entera buscando cosas **pegadas**,
  cortadas o desalineadas. Ya pasó: una maqueta que mudaba la fila de
  navegación al lado del tablero la dejó pegada a la tarjeta de abajo, y lo vio
  el usuario en la captura que le mandamos nosotros. Mover un elemento de lugar
  le cambia los márgenes a sus dos vecinos, no a uno.
- **Cuando algo se ve corrido y las cuentas dicen que está centrado, lo que
  está mal es QUÉ se está midiendo.** Costó tres vueltas en la tira de la v0.74,
  y las tres el error fue el mismo: se medía la caja del renglón —que incluye el
  espacio de las colas y las tildes— cuando lo que el ojo alinea es la
  mayúscula. La salida no es corregir el número sino preguntarle al usuario
  **contra qué** tiene que quedar alineado, y medir eso. Él lo dijo en una
  línea: *"el centro del chevron debería coincidir con el centro de la N"*.
- **Un cambio que toca lo que se dibuja se MIRA en la pantalla, no solo se
  mide.** Se puede levantar la app en un navegador headless, simular la API de
  chess.com y sacar capturas (§2). Verificar de forma estrecha —medir justo lo
  que se tocó— dejó pasar un comentario impreso en el medio de cinco tablas.
- **Se pushea derecho a `main`, sin rama ni PR** (§1), así que **cada push es un
  deploy en vivo**: pruebas, chequeos estáticos y una mirada a la pantalla van
  antes, no después.
- **La sesión remota arranca en una rama `claude/*` que no se usa, y el `main`
  local que trae el contenedor viene viejo.** Son dos cosas distintas y las dos
  muerden. La rama la arma la sesión sola a partir del título y **no hay forma
  de configurarla**: no es una perilla del entorno de nube, que solo maneja red,
  variables y script de arranque. Lo que sí se puede es correr un hook
  `SessionStart` —está en `.claude/settings.json`, versionado como el `deny` del
  MCP y por la misma razón— que deje el checkout parado en `main` antes del
  primer turno. Y tiene que ser `git checkout -B main origin/main`: medido en la
  sesión que agregó el hook, el `main` local estaba **36 commits atrás, en la
  v0.63.1**, mientras que la rama `claude/*` sí apuntaba a la punta. Un
  `git checkout main` a secas te muda a una copia vieja en silencio, y todo lo
  que se lea a partir de ahí —el mapa del §3, una versión, una medición— es de
  otro momento del repo. El hook lleva `matcher: "startup"` a propósito: si
  corriera también en `compact`, un `-B` a mitad de sesión movería la rama y se
  llevaría puestos los commits todavía sin pushear. Además está guardado por
  `git diff --quiet`, así que con el árbol sucio no toca nada y lo dice.
- **Ningún push sale con `npm test` en rojo** (28-nov, ok de Juan). El mismo
  SessionStart, en una segunda entrada sin `matcher` (es idempotente), corre
  `git config core.hooksPath pruebas/ganchos`, y ahí vive un `pre-push`
  versionado que corre `npm test` (~7 s) y frena el push si falla, con las
  últimas 40 líneas. Prueba el árbol de trabajo, no el commit: se pushea con
  el árbol limpio. No se saltea con `--no-verify`. No necesita `npm install`:
  las pruebas no usan Playwright.
- **Cuando dos formas se defienden solas, ponerlas las dos y decidir usando la
  app.** Se hizo con margen contra gris (§4terdecies): el interruptor duró dos
  versiones, cumplió su función y se fue.
- **Las maquetas se reescriben, no se parchean.** Se rompieron dos veces en la
  misma sesión (v0.91) por editarlas con reemplazos de texto: el script queda
  cortado, node tira un error de sintaxis que no dice dónde, y se van más tokens
  en entender el destrozo que en volver a escribirlo. Son cien líneas: se
  rehacen de cero y listo. Para `index.html` el reemplazo sigue siendo lo
  correcto —ahí no se puede reescribir— y por eso vale la regla de abajo.
- **Verificar que cada parche se haya aplicado.** Un reemplazo de texto que no
  encuentra su objetivo falla en silencio y deja una leyenda vieja diciendo algo
  falso. Ya pasó. Los scripts de edición conviene que aborten si no encuentran
  su objetivo exactamente una vez.
- **Nunca afirmar de memoria una posición de ajedrez.** Verificarla con
  chess.js. Ya se escribió una prueba con una torre supuestamente defendida que
  en realidad estaba colgada.
- **La versión se muestra en pantalla** y va en cada línea del registro. Es una
  **coordenada de depuración**, no marketing: existe para ubicar un reporte del
  usuario en el historial. De ahí sale todo el criterio, y la regla dura es que
  **todo deploy tiene que ser identificable**.

  Tres niveles, desde la v0.56.1:

  | nivel | cuándo | ejemplo |
  |---|---|---|
  | **parche** `0.56.1` | no cambia lo que se ve ni lo que significan los números: arreglo interno, prueba, comentario, un texto | v0.55, que el dial no eche al usuario de la vista |
  | **menor** `0.57` | cambia una etiqueta, una tabla, un criterio, o aparece un control nuevo | v0.52, v0.53, v0.54, v0.56 |
  | **mayor** `1.0` | hay que reaprender algo, o lo guardado deja de servir | ninguno todavía |

  El mayor **lo decide el usuario**, no quien programa. Los candidatos naturales
  ya están en la lista de pendientes: partir el archivo (§2) y cambiar el
  esquema de la caché. Así el número mayor significa algo concreto —"lo que
  tenías guardado cambió de forma"— en vez de ser un estado de ánimo.

  Elegir entre menor y parche queda de quien programa, **y hay que decirle al
  usuario cuál es la versión nueva**: es lo que va a buscar en la pantalla para
  saber si ya le llegó el cambio.

  Nunca se renumera hacia atrás: los registros viejos dicen v0.51 y tienen que
  seguir significando eso. Y la fecha se queda al lado (`v0.57 · 06-09`), que ya
  desambigua dos pushes del mismo día.
- **Las reglas de quien programa viven en `CLAUDE.md`** ("Cómo trabaja
  quien programa", 8-dic), no en `TAREA-NOCTURNA.md`: las de las variantes
  estuvieron en la tarea del 26-nov al 8-dic y las sesiones de día no las
  leían. El disparador de las variantes pasó de "pantalla nueva" a "algo
  nuevo que necesita un lugar" (una auditoría de las 272 versiones mostró
  que los lavados salían con variantes y las funciones nuevas no, de día y
  de noche). Y lo que se pensó queda escrito: `- **Decisiones**:` en cada
  entrada de versión y `Diseño:` en el commit que sube la versión, los dos
  exigidos por `estaticos`.
  Ese mismo día quedaron cortas en `CLAUDE.md`, que se carga en cada
  sesión: la versión entera, con su historia, es "Las reglas de quien
  programa, con su historia", al principio de este §10, y ahí también
  bajaron "Mirar barato", las capturas al ancho de Juan y las trampas de
  Windows. `CLAUDE.md` quedó en 21,5 KB (era 21,9 antes de la mudanza y
  33,5 con las reglas enteras). Se cambian las dos versiones juntas.
- **Varias sesiones a la vez** (Juan, 5-dic-2026). El 4-dic dos sesiones
  locales trabajaron en la misma carpeta: una dejó nueve archivos a medio
  editar, `npm test` dio rojo y el push de la otra no salió. Se pensó en
  volver a ramas con PR y otro agente que aprobara, y se descartó: el choque
  era de carpeta, no de rama, y la revisión ya la hacen los revisores y las
  mediciones. Quedó esto:
  - **Cada sesión con su copia.** Las de la nube ya la tienen (el contenedor
    clona de cero); las locales que corran a la vez, cada una en su
    worktree. Por eso el arranque (`pruebas/ganchos/arranque.sh`) no toca la
    rama de un worktree, ni la de un árbol sucio, ni resetea un `main` con
    commits sin pushear.
  - **Se llega a `main` con `npm run cerrar`** (`cerrar.mjs`). Dos sesiones
    que pushean casi juntas chocan siempre en los mismos tres lugares, y el
    script resuelve los dos mecánicos: `index.html` (se toma un lado y se
    vuelve a juntar, nunca a mano) y **la versión** (si las dos subieron al
    mismo número, la que entra segunda pasa a la siguiente del mismo nivel
    que había subido; el mayor frena, porque lo decide Juan). El tercero
    —la hoja, el traspaso, src/— frena y lista los archivos. Si el push se
    rechaza porque otra pushó en el medio, vuelve a traer y rebasear, hasta
    tres veces. Se probó con un origin falso y dos clones que chocan a
    propósito (las dos al mismo menor con y sin conflicto, parche contra
    menor, el mismo renglón de la hoja con `--seguir`, árbol sucio, y el
    arranque con un commit sin pushear). La carrera de dos pushes en el
    mismo segundo no se probó.
  - **La versión que sale es la que imprime `cerrar`**, no la que uno
    escribió: si otra sesión ya había usado el número, cambió. Es la que se
    le dice a Juan.

  El chequeo estático 8 compara la versión contra la del último commit y falla
  si `index.html` cambió y la versión no subió. Si `index.html` no cambió no
  pide nada: el archivo servido es idéntico y no hay reporte que ubicar.
- **Un push a `main` no garantiza una publicación.** Pasó con la v0.106 (7-nov):
  el push entró (`45352df`), pero GitHub Pages no corrió "pages build and
  deployment" para ese commit, y la página siguió en la v0.105. Desde la
  sesión no se ve la página (`github.io` está fuera de la red permitida), así
  que lo detecta Juan, en la pestaña Actions: la última corrida tiene que ser
  la del último commit. Si falta, se destraba con otro commit de verdad.
- **Un motor de mentira se escribe midiendo al de verdad, no desde el
  protocolo** (v1.26, revisor de ajedrez): el falso y la prueba de `Motor`
  suponían que Stockfish encola todo, y el del repo ejecuta `position` en
  el acto y se cuelga con un `go` encimado. Lo que el falso imita se mide
  antes con el wasm del repo en node (`nube/analizar.mjs`,
  `prepararMotor`), y una prueba lo sigue midiendo (`motor de verdad: …`).
- **Un texto que se lleva a otro camino se lee desde ese camino** (v1.26,
  revisor de UX): los deícticos (esta, acá, eso) se cotejan con lo que la
  persona acaba de tocar. "Esperá que termine esta" pasó de las filas a
  "Usar este PGN" y apuntaba a lo que no corría; ahora dice "la otra".
- **Si una prevención no rompe la versión vieja, primero una sonda
  dirigida** (v1.26, cuánto tardó): una escena, una semilla y el caso que se
  busca reproducir, antes de volver a correr el mono entero. Correr mono
  enteros de a uno hasta sospechar del falso costó media hora; la sonda lo
  mostró en la primera corrida.
- **Las corridas largas van en segundo plano y en paralelo** (v1.26, cuánto
  tardó; una hora de esa tanda fue esperar corridas en fila). `npm run
  juntar` una vez, y después cada proceso con su puerto:
  `node pruebas/mono.mjs --puerto 8101`, `--puerto 8102`… (el de `mirar` es
  el 8099). Juntar de nuevo con un mono corriendo le cambia la app a mitad
  de camino. Mientras se itera corre la prueba que toca (`node --test
  pruebas/analisis.test.mjs`), y el `npm test` entero una vez antes del
  commit: el push lo vuelve a correr igual.
- **Este documento se actualiza en el mismo commit que el cambio que describe.**
  Vive en el repo justamente para eso.
