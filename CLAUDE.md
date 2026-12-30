# Cómo trabajar en este repo

**Hacia dónde va el proyecto está en `NORTE.md`**, y el orden en
`HOJA-DE-RUTA.md`. El sistema de diseño y los gustos de Juan, en `DISENO.md`.
Lo que hace cada noche la tarea programada, en `TAREA-NOCTURNA.md`. **Si
Juan pide "hacé la tanda X"**, es una de las "Tandas" de `HOJA-DE-RUTA.md`
(2-dic): Arreglos y Relleno agrupados por zona para una sesión de día, una
versión por tanda, con sus revisores. **Si Juan contesta un número
suelto** ("el 4", "el 2 no me copa") sin decir de qué, es un ítem del
resumen de la mañana: está en `RESUMEN-NOCHE.md`, que la tarea pisa cada
noche (8-dic). Lo ya
hecho de la hoja de ruta vive en `HOJA-DE-RUTA-HECHO.md`, que no se lee cada
noche.

**El documento del proyecto es `TRASPASO.md`.** Ahí está todo: las decisiones
medidas, el mapa del archivo, las reglas de método y los pendientes. Leerlo
antes de tocar nada, y **actualizarlo en el mismo commit** que el cambio que
describe. §10 tiene las reglas de trabajo.

## Cómo hablar con el usuario

- **Los cambios hechos en la app van numerados** (Juan, 29-nov: *"así
  me es fácil contestarte"*): cuando se cuenta lo que se cambió (una
  versión nueva, el resumen de la mañana), con números corridos aunque
  esté partido en secciones, para que conteste "el 4". Lo mismo las
  opciones que se le ofrecen para elegir. **El resto de los mensajes no se
  numera** (Juan, 2-dic: la regla del 29-nov se leyó como "todo mensaje
  numerado" y no era eso): una charla, una explicación o un estado se
  escriben en prosa, con viñetas si hace falta.

- **No usar la herramienta de tarjeta de preguntas (`AskUserQuestion`).** En el
  celular del usuario **se tilda al responder**: queda colgada y hay que
  reescribir la respuesta. Las opciones se ofrecen **en texto**, numeradas o con
  viñetas, y él contesta escribiendo.
- **Las decisiones visuales ya no esperan el ok de Juan** (desde el 5-nov-2026,
  `NORTE.md`, "Cómo trabajamos"). Reemplaza a la regla vieja de "dibujar y
  esperar el ok" para todo lo del celu. Ahora:
  - **Las chicas las toma el revisor de UX** (`.claude/agents/revisor-ux.md`)
    contra el sistema de diseño y los gustos de `DISENO.md`: un espacio, un
    tamaño, el texto de una etiqueta, la forma de una marca, una duración.
  - **Las grandes** —cambiar el sistema de diseño, qué pregunta contesta una
    tabla, una pantalla entera nueva, sacar algo que Juan usa— **tampoco
    frenan**, pero se deciden entre variantes dibujadas ("Cómo trabaja
    quien programa", abajo) (salvo cambiar el sistema de diseño de noche: eso se propone en
    el resumen y no se aplica, `TAREA-NOCTURNA.md`): se elige la recomendación, se sigue, y se cuentan en el resumen con
    captura. **No se le pregunta** "no sé si esto te copa": no lo contesta
    (20-nov-2026); lee el resumen y, si algo le parece raro, lo dice. Darla
    vuelta cuesta poco.
  - **Hay un segundo revisor, el de ajedrez** (`.claude/agents/revisor-ajedrez.md`,
    decisión de Juan del 17-nov-2026): mira si lo que la app DICE de una
    partida es cierto en el tablero, coherente y útil —la explicación, las
    categorías, los cuadritos, las tablas del Mes—, verificando con chess.js y
    nunca a ojo. Corre después de cada cambio que toque eso, además del de UX
    si también se ve; lo puramente visual no lo necesita.
  - **Y uno de código** (`.claude/agents/revisor-codigo.md`, decisión de Juan
    del 18-nov-2026): los miércoles, desde la tarea nocturna, mira lo que
    cambió en la semana y una zona del código (`src/`) que rota, y propone
    limpiezas y arreglos que entran a la hoja de ruta. No edita nada.
  - **Y uno de rumbo** (`.claude/agents/revisor-rumbo.md`, decisión de Juan
    del 20-nov-2026): los sábados, desde la tarea nocturna, mira la hoja de
    ruta, el norte y estos documentos con mirada global —si la semana sumó
    algo nuevo o solo corrigió lo hecho, ítems trabados o fuera de lugar,
    preguntas para Juan que se acumulan, documentos que se contradicen— y la tarea los ordena.
    Existe porque la etapa 1 se alargó semanas sin que nadie lo viera.
  - **Todo hallazgo trae su porqué, la prevención va contra la causa, y lo
    que levantan los revisores no frena lo nuevo**: en "Cómo trabaja quien
    programa" (Aprender y Revisar), abajo.
  - **El revisor es otro agente**, no el que programa, y mira capturas de celu
    **y** de PC. Revisa después de cada cambio; si el consumo se come el tope
    semanal, una vez al final (perilla en `HOJA-DE-RUTA.md`).
  - **Lo que Juan diga "me copa / no me copa" se anota en `DISENO.md` con su
    porqué**, en el mismo commit. Es lo que deja al revisor decidir como él.
  - **Lo de PC sigue igual que desde la v0.91**: se decide, se aplica y se
    cuenta. Y sigue la **comparación byte a byte de las capturas de celular**
    contra la versión anterior, en cada versión: es lo que prueba que un
    cambio de PC no se filtró al celu. Sale así, con las de la tanda anterior
    guardadas en un directorio aparte:
    `for f in viejas/*.png; do cmp -s "$f" "capturas/$(basename $f)" || echo "$f"; done`
    —salteando las que empiezan con `ancho`, `tres`, `marcas` y `previa`, que
    son las de PC y tienen que cambiar—.
  - **Excepción**: lo que `HOJA-DE-RUTA.md` marque `⏸ espera a Juan` (por
    ejemplo, elegir la dirección visual) sí espera.
- **Las maquetas no se commitean** (`pruebas/maqueta-*.mjs` está en
  `.gitignore`): se corren, se mandan las capturas y se tiran; lo aprendido
  queda en el traspaso. **El andamio sí: `pruebas/tira.mjs`** (`abrirApp`,
  `tira`, `pantallas`, `alinear`, `espacios`). **Importarlo, no
  reescribirlo**: una maqueta son ~35 líneas en vez de ~110.
- **Toda versión que cambia algo que se ve va con sus capturas, sin que Juan
  las pida**, de día y de noche: celu a 2x, con `SendUserFile`, en el mismo
  mensaje que dice la versión nueva. Si lo que cambió no se ve en una foto (una
  transición), se dice. Pasó con la v0.111: hubo que pedirlas (7-nov-2026).
- **Mirar la captura no es mirar lo que cambiaste: es mirar la pantalla.**
  Incluye los **espacios**: que nada quede pegado a nada. Ya pasó —una fila de
  botones mudada de lugar quedó pegada a la tarjeta de abajo, y lo vio el
  usuario en la captura que le mandé yo—. Antes de mandar una captura, recorrerla
  entera buscando cosas pegadas, cortadas o desalineadas.
- **Las capturas, al tamaño del celular de Juan: 412 × 760 CSS** (el caso
  apretado), y lo que dependa del ancho al píxel, también a **386**, su
  ancho de verdad; una captura de 1500 de alto no deja ver cuánto entra.
  Cómo se midió, y por qué con dos referencias que cierren juntas:
  traspaso, §10, "Mirar barato".
- Se escribe en **castellano rioplatense**, igual que el código y el traspaso.

## Cómo trabaja quien programa (de día y de noche)

Valen a cualquier hora; la tarea nocturna las sigue desde acá. "El
resumen", de día, es el mensaje a Juan. **El porqué de cada regla** (fecha,
caso, cita de Juan) está en el traspaso, §10, "Las reglas de quien
programa, con su historia": leerlo cuando una regla no se entienda o se
quiera cambiar.

### Decidir la forma

- **Algo nuevo que necesita un lugar es forma nueva**: una pantalla, y
  también una sección, una fila, un botón o un renglón fijo sumado a una
  pantalla que ya existe, aunque el ítem diga qué hace y no cómo se ve.
  Un texto que reemplaza a otro en el mismo lugar no lo es.
- Forma nueva (eso, un lavado, una disposición; no un ajuste de valores):
  **primero 3 a 4 variantes sobre la app, después el código**, con
  `pruebas/tira.mjs` (`tira()` un pedazo, `pantallas()` la pantalla), al
  menos una que cambie la estructura. Cada una tiene que poder ganar.
- **Variantes del lugar**: una lo hace pantalla propia o entrada del
  módulo; si la hoja tiene ítems abiertos sobre esa pantalla, una los
  resuelve (patearlos se puede, mostrándolo).
  Antes de dibujar cada una, **escribir qué alcance tiene la zona donde
  cae** (la jugada, la partida, cómo se ve, adónde se va) y descartar la
  que no coincide con el del control (v1.47: copiar la partida no va en la
  hoja de "cómo se ve").
- Antes de dibujar: **escribir cada cuánto se va a usar** (va en
  Decisiones; el "⋯" es para cómo se juega, adónde se va es una pantalla)
  y **grepear `DISENO.md` §2** por la zona y la pantalla: lo que Juan eligió
  no lo pisa ninguna variante sin decirlo.
- **Un control nuevo en una maqueta dice por qué no sirve el que la app ya
  usa en esa zona**, y "no entra" va con la medida (v1.58: un segmentado y
  un − / + donde todo eran selects).
- **Un rótulo o una frase que nombra una medida se grepea en `src/`
  antes de dibujarlo**: si esas palabras ya nombran otra cuenta, se
  cambian (23-dic: "se te fue" del explorador chocaba con `seTeFue` del
  Resumen; como "Pérdida" en la v1.31).
  **Y el rótulo de una sección se lee contra el título y el contador de
  su pantalla** (25-dic: "Mis partidas" bajo "5 posiciones").
- **Antes de dibujar sobre un componente que ya existe, grepear el
  traspaso por su id** (`tileMejor`, `btnAlts`) y releer las variantes que
  se descartaron ahí, con su porqué: una variante que repite una
  descartada dice qué cambió (16-dic: dos de cuatro repetían la "chinche
  en la esquina" del cuadrito Mejor, descartada en la v0.117).
- **Cuando algo nuevo cambia para qué sirve un módulo** (un ejercicio que
  pasa a ser una partida entera), antes de las variantes se lo repasa
  contra "Lo básico de cualquier app de ajedrez" de `NORTE.md`: lo que
  falte va a la hoja, o se dice por qué no hace falta.
- Cada variante **en todos los estados**: `pantallas({ estados })` grita
  "falta el estado X" por cada uno de `ESTADOS_DE_SIEMPRE` (vacío,
  cargando, falló, a mitad, lleno, abierto) y por cada modo con botón
  prendible que no se dibuje ni se excuse con `sin: { falló: "por qué" }`
  (30-dic; antes era esta regla escrita y no alcanzó). Además, con
  negras, y cada final de lo que dispara un control con el control
  todavía abierto (v1.58), y **en todos los tamaños de compu** (`COMPU` de
  `tira.mjs`; las listas, largas). Un tamaño o estado nuevo se suma en
  `tira.mjs`, no en la maqueta.
- **Ítem de compu**: una variante rediseña los componentes como si
  hubieran nacido en la compu, no reubica los del celu. lichess y
  chess.com, para ver cómo se usa y tomar una idea, no para copiar.
- El revisor elige una, una con ajuste, o **ninguna** y qué probar: otra
  tanda, como mucho dos; si sigue en ninguna, no se aplica y se cuenta con
  las tiras.
- A Juan: **la tira de todas y cuál ganó**, y lo que quedó **con los mismos
  datos y pegado a la ganadora** en la misma imagen. En la compu, solo la
  de 1366 (`-juntas-1366`); 1920 y los cortes los miran quien programa y el
  revisor. Lo que no se aplica por respetar algo que Juan eligió, con
  captura de cómo quedaba.

### Construir

- Un cambio invasivo por tanda; `src/` y no `index.html`; `npm test`
  verde; la versión sube; traspaso en el mismo commit; PC en commits
  aparte; capturas del celu comparadas byte a byte.
- **La salida de `mirar` se lee entera con `grep OJO`**, nunca con
  `tail` (25-dic: una OJO de la v1.63 quedó cortada y salió un error).
- **Antes del revisor, mirá lo que él va a mirar**: todos los estados
  (scroll arriba y abajo, abierta y cerrada, hover y foco, cada opción de
  Ajustes, 386 y los dos lados de cada corte), "¿dónde más vive esto?" y el
  modo simple. Lo que él encuentre y vos podías ver es aprendizaje tuyo.
- **Lo que se muestra según el entorno** (dedo, hover, modo instalada,
  ancho) se prueba con la tabla entera de condiciones cruzadas, no de a
  una: una función sola y su tabla en `npm test` (v1.39).
- **Si toca la tarjeta**: `npm run frases` antes del revisor de ajedrez,
  mirando en el tablero cada familia que cambió; si se arregla una frase,
  `-- --frase <texto>`, cada jugada contra todas las piezas que la
  sostienen; y una prueba de unidad en otra posición y con otro mecanismo
  (recaptura, pieza defendida, coronación, clavada).
- **Si cambia qué elementos llevan un atributo o una clase** (`data-i`,
  `.sel`, `.pend`), grepear `pruebas/` por ese nombre: el arnés lo puede
  estar leyendo con el sentido viejo (16-dic: el mono contó como
  analizadas las pendientes que la v1.43 hizo tocables).
- **Lo que se decide en segundo plano y se muestra después, con sus
  guardas leídas justo antes de mostrar** (v1.52: la Pista tocada durante
  la espera del motor no frenaba el momento crítico porque se miró donde se
  calculó). Atrapa todo lo que corre async y se pinta después: la Pista, la
  Nota, cambiar color o nivel a mitad de una espera. Y todo campo nuevo de
  `POS` que decide algo se cruza con `datosSigue` y su carga.
- **Al sumar un rival o un modo, recorrer cada frase que nombra al de
  antes** ("el motor", en `PROFE.md` y en `src/`) preguntando si vale para
  los dos (v1.58).
- **Un arreglo va contra lo que supone el código, no contra el caso**: qué
  suposición rompía y qué otros casos la rompen; un solo predicado, y si
  saca algo de una cuenta, todas las cuentas de lo mismo pasan por él.
- **Antes de tachar un ítem, grepear la hoja por su nombre** (y releerlo
  entero: un ítem con dos mitades, celu y compu, no se tacha por una): todo ítem
  que diga que "va con" él o que él lo resuelve se mide en esa misma
  versión, y si no quedó resuelto se escribe en ese ítem (causa G, v1.11).
- **Reservar lugar para algo que en ese estado nunca llega es un hueco**,
  no un costo (v1.46.1): si para que nada salte una tarjeta tiene que
  guardar un renglón vacío para siempre, la causa es de forma y va con
  variantes.
- **Un final que puede salir distinto** (completo, sin el motor, cortado)
  lleva su propio rótulo, y se mira cada uno (v1.46). **Un ejemplo para
  otro lector** (`PROFE.md`) sale de correr el motor del repo y se coteja
  con el resto del mismo ejemplo. Y una frase suya que resume un criterio
  del análisis (qué categoría sale, cuándo se mide el reloj) se prueba
  contra cada rama de la función que lo decide, no de memoria (v1.47); un
  rótulo de procedencia (profundidad, motor, modo), contra de dónde salen
  las cifras que rotula (v1.48).
- Una regla nueva en `DISENO.md` se busca en toda la app; lo que aparezca,
  a Relleno. Lo aceptado a sabiendas se escribe en el traspaso con "se
  acepta" y su porqué, **y se relee cuando entra al lado algo que cuenta
  lo mismo con otro criterio** (v1.60: por secuencia al lado de por
  posición): grepear "se acepta" en la zona antes de construir.

### Revisar

- Toda versión que se ve pasa por `revisor-ux` **antes del push** (de
  noche, según la perilla "Revisor" de `HOJA-DE-RUTA.md`); con
  "corregir", hasta dos vueltas. **Lo frenado no se pushea**, aunque el
  gancho de cierre pida subir.
- Si frena por **parche** sobre algo que pide lavado: se vuelve atrás; el
  lavado va dentro del ítem si es lo que construye, a Relleno si es otra
  zona. Y si el ítem es mejorar una parte de una zona que se ve mal
  entera, se propone el lavado antes de construir.
- **El revisor de ajedrez**, con las mismas vueltas, cuando cambia lo que
  la app dice de una partida (explicación, categorías, cuadritos, tablas
  del Mes, análisis).
- Lo que los revisores dejan como lavado va al final de **Relleno** (un
  error, a **Arreglos**), con lo que dijeron, y al resumen en una línea.
  No entra a la etapa en curso.

### Aprender

- Todo revisor dice, por cada hallazgo sobre algo que ya estaba o se podía
  ver, **por qué no se vio** (causas A–G) y **qué lo evita**.
- La prevención se aplica en la misma sesión (regla al agente, medida a
  `mirar.mjs`, prueba a `npm test`, paso a este archivo), con su línea en
  `APRENDIZAJES.md`, en un commit propio. Si es código y no entra, a
  "Prevenciones pendientes".
- **Contra la causa, no contra el caso**: decir qué otros casos atrapa;
  una medida que nombra un id, o una regla que nombra una pantalla, casi
  siempre está escrita contra el caso.
- **Una medida nueva del arnés se prueba dos veces**: con el error metido a
  propósito (que lo atrape) y con lo legal de su propia regla, una parte en
  cero o algo acotado a propósito (que no grite). Lo legal se escribe al
  lado de lo ilegal, en el comentario de la medida (v1.59: `leyendaFuera`
  se probó solo contra el error y daba dos OJO falsos).

### Dejar escrito lo que se pensó

Del chat queda lo que se hizo, no el porqué, y de la noche solo la última
corrida. Por eso, y `npm test` lo exige:

- **Cada entrada de versión del traspaso lleva `- **Decisiones**:`**: qué
  se eligió, qué se descartó y por qué, cada cuánto se usa lo nuevo y qué
  quedó en duda.
- **Todo commit que sube la versión termina con `Diseño:`**, antes de la
  autoría: `4 variantes, eligió el revisor la B`, `Juan eligió la 2 de
  dos`, `sin variantes (comportamiento)`, `(ajuste)`, `(texto)` o `no se
  ve`. "Sin variantes" en algo nuevo que se ve no pasa: es la alarma.

## Dos archivos que no se leen enteros

Son los dos más grandes del repo y los dos se pagan en contexto:

- **El código se edita en `src/`, no en `index.html`** (etapa 2, 25-nov).
  `index.html` se arma pegando los 23 pedazos de `src/` con `npm run juntar`
  y se commitea igual (es lo que sirve GitHub Pages). `npm test`, `mirar`,
  `mono` y `frases` juntan solos antes de correr; `juntar` no pisa un
  `index.html` tocado a mano (una maqueta suelta que levanta la app con
  `tira.mjs` no junta: `npm run juntar` antes). Qué hay en cada pedazo: el mapa del §3 del
  traspaso. **Los pedazos tampoco se leen enteros** si son grandes
  (`revision.js`, `estilos.css`, `tablero.js` y los `analisis-*.js` son de
  9.000 a 20.000 tokens): se grepea y se leen los renglones de alrededor.

- **`aperturas.json` es una sola línea de 942 KB** (`wc -l` da 0, no es un
  error). O sea que **cualquier `grep` que matchee devuelve el archivo entero**
  como un único renglón: unos 236.000 tokens de golpe. Se lo toca solo con
  `-c`, con `-o`, o con `head -c`. Nunca `cat`, nunca `grep` a secas.
- **`index.html` son ~160.000 tokens** (armado). No se lee nunca: se lee el
  pedazo de `src/`, y para eso está el mapa del §3 del traspaso, que dice qué
  función vive en qué pedazo. Se
  grepea el nombre y se leen los renglones de alrededor. Mantener ese mapa al día
  no es prolijidad: es lo que evita leer el archivo completo. Lo mismo vale para
  el propio `TRASPASO.md`, que ya va por ~66.000: se lee por secciones.
  **Ojo con los greps demasiado abiertos ahí adentro**: `grep -n "^const PIEZAS"`
  (en `src/tablero.js`)
  devuelve la constante entera con los doce dibujos de Cburnett, que son unos
  10.000 tokens de un saque. Si un nombre puede estar pegado a un bloque enorme,
  `grep -c` primero.
- Las **capturas** de `npm run mirar` **ya no son todas del mismo tamaño**, y la
  diferencia importa: las del celular salen a 824×1520 (**~1.670 tokens** cada
  una si se las mira), las de la pasada ancha a 2560×1600 (**~5.500**) y las de
  tres columnas a 3000×1600 (**~6.400**). Desde el 27-nov hay además diez de
  monitor de verdad, a escala CSS: `ancho-1366-*` (**~1.400**) y `ancho-1920-*`
  (**~2.800**). Son **88** (desde la v1.8 también cada botón prendible de la compu) y mirarlas todas serían ~200.000 tokens, o sea más
  que el archivo entero. Se miran una o dos, las que
  contestan la pregunta; el resumen de texto que imprime el arnés son 400 tokens
  y suele alcanzar.

## Mirar barato

Mirar una captura cuesta; mandársela a Juan no. **Medir antes que mirar**
(las medidas de `tira.mjs` contestan "¿pegado, tapado, cortado?" en ~100
tokens), **las capturas para uno a escala CSS** (`scale: "css"`, 417 tokens
la pantalla del celu contra 1.670 a 2x; la de 2x, solo para Juan),
**recortar** lo que se decide y comparar variantes en **una tira**; la
pantalla entera, con `pantallas()`. Los números y el porqué, en el
traspaso, §10, "Mirar barato".

## Lo básico

- `npm test` antes de dar nada por bueno: pruebas de unidad más chequeos
  estáticos sobre el HTML. Desde el 28-nov el push lo corre solo y no sale
  en rojo (gancho `pruebas/ganchos/pre-push`, prendido al arrancar la sesión).
- **Todo cambio en el entorno de nube se prueba en el momento, con el pedido
  real**, antes de darlo por hecho: un sitio permitido, una variable, el
  script de arranque. También los que Juan hace a mano en Configuración: se
  le pide a una sesión que los pruebe. La prueba vale si la sesión corre en
  **el mismo entorno, "Analizador ajedrez"** (lo dice `get_environment`): la
  lista de sitios es del entorno, no del tipo de sesión, así que lo que pasa
  de día pasa de noche; lo que cambia en la tarea son las herramientas, no
  la red. Desde "Default" no prueba nada. Pasó el 29-nov: quedó cargado
  `api.chees.com` y la tarea nocturna se chocó con un 403 dos noches
  seguidas (`APRENDIZAJES.md`).
- **Un 403 del proxy** (`CONNECT tunnel failed`, `Host not in allowlist`
  o los renglones `[agent-proxy]` al final de la salida) **quiere decir que
  la lista de sitios del entorno no lo deja pasar**, a cualquier hora y con
  cualquier sitio (Juan, 22-dic; antes era regla solo de la noche). Se copia
  ese renglón tal cual, se mira la lista con `get_environment` y **no se
  adivina la causa**: el 30-nov la noche supuso "corre en el entorno viejo"
  y era el sitio mal escrito. Si falta un sitio, se le pide a Juan con el
  renglón copiado y, cuando lo suma, se prueba con el pedido real (la regla
  de arriba).
- `npm run mirar` abre la app en un Chromium headless y saca capturas. Hay
  varias partidas de prueba: `npm run mirar mate`, `npm run mirar ahogado`.
  **Desde la v0.92 el arranque vive en dos módulos** y `mirar.mjs` lo usa en
  tres líneas: `pruebas/falso.mjs` arma la partida y el motor de mentira, y
  `abrirApp({ partida })` de `tira.mjs` levanta servidor, navegador y el camino
  de entrada. Una maqueta que necesite la app **con datos** —la pantalla entera,
  no un renglón— pide eso y no reescribe nada.
  **En una sesión remota hay que correr `npm install` primero** —el repo se
  clona limpio y Playwright no viene—; son 2 segundos, pero sin eso `mirar`
  explota con `ERR_MODULE_NOT_FOUND` y se pierde una corrida en descubrirlo.
- **En la compu de Juan (Windows)**, tres trampas ya resueltas: los
  finales CRLF, Playwright que se cuelga al instalar y los heredocs con
  escapes (se edita con Edit o con un `.mjs`). Antes de trabajar ahí, leer
  el traspaso, §10, "La compu de Juan (Windows)".
- **El tablero de la hoja** (7-dic): `tablero.html`, en
  https://juangonzalez99.github.io/analizador-ajedrez/tablero.html, es
  donde Juan ve solo cómo va la hoja de ruta, tipo Jira. Lee la hoja en
  vivo con `leer-hoja.js`: si cambia su forma (los títulos de sección, el
  renglón de Estado, las viñetas con casilla), `npm test` avisa. Tiene
  identidad propia: el sistema de `DISENO.md` no se le aplica. Desde el
  10-dic **también escribe**: con la clave de GitHub de Juan, la ficha
  sube, baja y muda ítems y etapas, y cada cambio es un commit a `main`
  con su nombre ("Hoja: … (desde el tablero)"). Antes de tocar la hoja,
  traer `origin/main`: puede haber movido algo.
- `npm run frases` recorre todas las jugadas legales (como buena y como error) de las partidas de
  prueba y lista lo que la tarjeta dice distinto del último commit (`-- ref`
  para otro). Desde la v1.21 hace además una pasada **con el motor de
  verdad** (evaluaciones guardadas en `pruebas/frases-motor.json`, ~950
  tarjetas) y marca **OJO** cada tarjeta que se contradice; tiene que dar 0,
  y `npm test` lo exige. ~2 min; correrlo después de tocar la explicación o
  la categoría (v1.0.4).
  Con `-- --frase texto` lista además todas las jugadas donde sale ese texto
  (v1.0.6): para mirar entera la frase que se arregla.
- **El análisis en la nube** (v1.18) vive en `nube/` y
  `.github/workflows/nube.yml`. Después de tocar cómo se le habla al motor o
  cómo se lee lo que contesta (`Motor` en `src/motor.js`), correr
  `node nube/comparar.mjs`: tiene que dar la misma huella que la app, o la
  nube estaría guardando otras cifras.
- `npm run mono` usa la app al azar, con el motor y la red lentos, y vigila
  reglas que tienen que cumplirse siempre (§2 del traspaso, "El cuarto
  chequeo"). Tarda ~45 s por recorrido y cuesta una línea de salida: correrlo
  (`-- --n 3`) después de tocar algo que corre solo —el mes, Parar, la carga,
  cambiar de pantalla—. Si se escapa un error, se suma la regla que rompió.
  **Y una regla que salta "por el entorno" se investiga el mismo día**,
  aunque salga igual con la versión vieja (1-dic, v1.14.1): el "Failed to
  fetch" que se dio por ruido de la compu de Juan era de la app y tapaba un
  error real.
- `node pruebas/uso.mjs` dice cuántos tokens gastó la sesión que corre y en
  qué (8-dic; la tarea nocturna lo corre al cerrar). Lo que más gasta es el
  largo de la sesión: cada paso relee la charla entera, y después de una
  pausa la recarga de cero. Medido en nov-dic: una sesión arranca en ~80k y
  las largas terminan en 300k–430k, y lo que más se relee son el traspaso y
  la hoja de ruta leídos al principio. Por eso la hoja se lee con
  `npm run hoja` (solo lo que decide el trabajo, un tercio del archivo) y
  el resto se grepea.
- **Se pushea derecho a `main`, sin rama ni PR**, así que **cada push es un
  deploy en vivo**. **Y se pushea con `npm run cerrar`**, no con `git push`
  (5-dic): trae `origin/main`, rebasea, rearma `index.html`, sube la versión
  si otra sesión ya usó el mismo número y pushea `HEAD` a `main`. Si choca
  en algo que no es mecánico (la hoja, el traspaso, src/), frena y lista los
  archivos: se resuelven, `git add` y `npm run cerrar -- --seguir`. El
  porqué, en §10 del traspaso ("Varias sesiones a la vez").
- **Sesiones en la nube por defecto; en la compu de Juan, solo lo que la
  necesita** (Juan, 5-dic): medir en su hardware, leer archivos de fuera del
  repo. Cada sesión de la nube tiene su propio clon y no choca con nadie. Dos
  sesiones locales en la misma carpeta sí se pisan (pasó el 4-dic): **si van
  a ser dos a la vez en la compu, cada una en su worktree**.
- **La rama `claude/*` que asigna la sesión se ignora**, no se pregunta por ella
  y no se pushea ahí: el trabajo va en `main`. Un hook `SessionStart` en
  `.claude/settings.json` (`pruebas/ganchos/arranque.sh`) ya deja el checkout
  parado en `main` al día al arrancar, salvo en tres casos en que no toca la
  rama y lo dice: en un worktree (trabaja en su rama y la lleva con
  `cerrar`), con el árbol sucio (hay trabajo a medias, quizás de otra
  sesión) y con commits en `main` que no están en `origin` (antes se tiraban
  sin avisar). Si alguna vez no corrió, el que corrige es
  `git checkout -B main origin/main`, **mirando antes que `main` no tenga
  commits sin pushear** (`git log origin/main..main`) —**anclado a
  `origin/main`**, porque el `main` local que trae el contenedor viene viejo:
  llegó a estar 36 commits atrás—. Un `git checkout main` a secas te deja
  trabajando sobre una copia vieja sin que se note.
- **La versión de `index.html` tiene que subir en cada push que lo toque**
  (vive en el primer renglón de `src/registro.js`), y
  hay que decirle al usuario cuál es la nueva: es lo que busca en la pantalla
  para saber si ya le llegó el cambio. Los tres niveles están en §10.
