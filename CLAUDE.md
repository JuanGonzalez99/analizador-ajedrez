# Cómo trabajar en este repo

**Hacia dónde va el proyecto está en `NORTE.md`**, y el orden en
`HOJA-DE-RUTA.md`. El sistema de diseño y los gustos de Juan, en `DISENO.md`.
Lo que hace cada noche la tarea programada, en `TAREA-NOCTURNA.md`. **Si
Juan pide "hacé la tanda X"**, es una de las "Tandas" de `HOJA-DE-RUTA.md`
(2-dic): Arreglos y Relleno agrupados por zona para una sesión de día, una
versión por tanda, con sus revisores. Lo ya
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
    frenan** (salvo cambiar el sistema de diseño de noche: eso se propone en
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
- **Toda versión que cambia algo que se ve va con sus capturas, sin que Juan
  las pida**, de día y de noche: celu a 2x, con `SendUserFile`, en el mismo
  mensaje que dice la versión nueva. Si lo que cambió no se ve en una foto (una
  transición), se dice. Pasó con la v0.111: hubo que pedirlas (7-nov-2026).
- **Mirar la captura no es mirar lo que cambiaste: es mirar la pantalla.**
  Incluye los **espacios**: que nada quede pegado a nada. Ya pasó —una fila de
  botones mudada de lugar quedó pegada a la tarjeta de abajo, y lo vio el
  usuario en la captura que le mandé yo—. Antes de mandar una captura, recorrerla
  entera buscando cosas pegadas, cortadas o desalineadas.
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
- Se escribe en **castellano rioplatense**, igual que el código y el traspaso.

## Dos archivos que no se leen enteros

Son los dos más grandes del repo y los dos se pagan en contexto:

- **El código se edita en `src/`, no en `index.html`** (etapa 2, 25-nov).
  `index.html` se arma pegando los 21 pedazos de `src/` con `npm run juntar`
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

## Mirar barato (medido en la v0.91)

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
- **El tablero de la hoja** (7-dic): `tablero.html`, en
  https://juangonzalez99.github.io/analizador-ajedrez/tablero.html, es
  donde Juan ve solo cómo va la hoja de ruta, tipo Jira. Lee la hoja en
  vivo con `leer-hoja.js`: si cambia su forma (los títulos de sección, el
  renglón de Estado, las viñetas con casilla), `npm test` avisa. Tiene
  identidad propia: el sistema de `DISENO.md` no se le aplica.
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
