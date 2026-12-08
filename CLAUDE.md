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

## Cómo trabaja quien programa (de día y de noche)

Estas reglas vivían en `TAREA-NOCTURNA.md`, y las sesiones de día no las
leían (Juan, 8-dic): Posiciones (v1.1) y Mis posiciones (v1.36) salieron de
día sin variantes, por la misma causa, y la prevención de la primera vez se
había escrito en el archivo de la noche. Valen igual a cualquier hora; la
tarea nocturna las sigue desde acá. Donde dicen "el resumen", de día es el
mensaje a Juan.

### Decidir la forma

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

### Construir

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

### Revisar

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

### Aprender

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

### Dejar escrito lo que se pensó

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
