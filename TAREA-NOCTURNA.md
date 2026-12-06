# La tarea nocturna

Instrucciones completas de lo que hace cada noche la tarea programada de
claude.ai/code/scheduled. **El prompt de la tarea solo apunta acá**, así que
para cambiar cómo trabaja de noche se edita este archivo y se commitea; no hace
falta tocar la tarea.

## El prompt para pegar en la tarea

```
Es la tarea nocturna del analizador de ajedrez. Leé TAREA-NOCTURNA.md en la
raíz del repo y seguilo al pie de la letra. Juan no está: no le preguntes nada
durante la noche; lo que dudes va al resumen de la mañana.
```

Repo: `JuanGonzalez99/analizador-ajedrez`. Una vez por noche, por ejemplo a las
2:13 de Buenos Aires.

---

## Qué hacer cada noche

0. **Los domingos, antes que nada: la revisión del criterio del revisor**
   (decisión de Juan, 7-nov-2026). Lanzá un agente aparte (no el revisor, que
   no se revisa a sí mismo) que lea `DISENO.md` §2 y §3, lo que se agregó en la
   semana (`git log --since="8 days ago" -- DISENO.md HOJA-DE-RUTA.md`) y
   `.claude/agents/revisor-ux.md`, y proponga **principios** en vez de casos:
   (desde el 22-nov también lee `APRENDIZAJES.md` y los archivos de los
   cuatro revisores: **una causa que se repitió pese a su prevención** pide
   una prevención más fuerte —casi siempre, de regla escrita a medida del
   arnés—, y los casos del registro se juntan en principios para que los
   archivos no crezcan sin fin; **y busca las prevenciones escritas contra
   el caso** —las que nombran un id, una pantalla o una jugada— para
   reescribirlas contra la causa, 27-nov)
   qué reglas generales salen de los gustos y de los errores, cuáles del
   criterio actual sobran o se contradicen. Aplicá lo que proponga a
   `revisor-ux.md` en un commit propio, y en el resumen de la mañana va como
   primera sección, **"El criterio del revisor"**: qué cambió, en una línea
   cada cosa, para que Juan lo apruebe o lo dé vuelta. Esa noche cuenta como
   un ítem.
   **Y los domingos, también: la pasada del revisor de ajedrez sobre partidas
   reales** (decisión de Juan, 17-nov-2026). Lanzalo con el usuario de
   chess.com **MewoneX**, el de Juan (lo pidió el 29-nov; antes era
   Santico26) para que recorra las tarjetas de varias partidas del mes
   y marque lo que no sea cierto, coherente o útil. Lo que encuentre entra a
   `HOJA-DE-RUTA.md` como ítems (lo que sea falso o incoherente, a
   "Arreglos"; las mejoras, a "Relleno") y va al resumen en una sección "Lo que vio el
   revisor de ajedrez". No cuenta como ítem de la noche.
   **Si `api.chess.com` no responde desde la sesión** (pasó el 29-nov: la
   red del entorno no lo deja salir, con cualquier usuario), se dice
   primero en esa sección, con la salida de
   `curl -s -o /dev/null -w "%{http_code}" https://api.chess.com/pub/player/mewonex/games/archives`,
   y se usan las partidas de `pruebas/`.
   **Un 403 del proxy (`CONNECT tunnel failed`, o los renglones
   `[agent-proxy]` al final de la salida) quiere decir que la lista de
   sitios del entorno no lo deja pasar**: se copia ese renglón tal cual y se
   pide que una sesión de día revise la lista con `get_environment`. **No se
   adivina la causa**: la tarea no ve la configuración del entorno, y el
   30-nov supuso "corre en el entorno viejo" cuando corría en el correcto
   con el sitio mal escrito. Vale para cualquier sitio, no solo chess.com.
   **Los miércoles: la revisión de código** (decisión de Juan, 18-nov-2026).
   Lanzá el agente `revisor-codigo` (`.claude/agents/revisor-codigo.md`) con
   la zona que dice la perilla "Revisor de código" de `HOJA-DE-RUTA.md`. Lo
   que proponga entra a la hoja de ruta como ítems sin tachar: los errores al
   final de "Arreglos", el resto al final de "Relleno" (regla "Cómo entra lo
   nuevo" de la hoja); actualizá en la perilla qué zona sigue. En el
   resumen de la mañana, una línea sin jerga ("Lo que vio el revisor de
   código"). No edita nada ni cuenta como ítem de la noche.
   **Y los miércoles, también: la tanda larga del mono** (decisión de Juan,
   21-nov-2026). `npm run mono -- --n 30` (~25 min, en segundo plano mientras
   se trabaja). Si no rompe nada, una línea en el resumen ("El mono: 30
   recorridos, nada roto"). Si rompe una regla, la falla entra a "Arreglos"
   de `HOJA-DE-RUTA.md` con la regla, la semilla y los pasos, y va al resumen
   en una línea sin jerga. Si la regla saltó sin un error de verdad, se
   ajusta la regla esa misma noche (§2 del traspaso, "El cuarto chequeo"). No
   cuenta como ítem de la noche.
   **Los sábados: la revisión de rumbo** (decisión de Juan, 20-nov-2026).
   Lanzá el agente `revisor-rumbo` (`.claude/agents/revisor-rumbo.md`).
   Aplicá los cambios que devuelva en un commit propio, antes de elegir el
   trabajo de la noche (puede cambiar cuál es el primero). En el resumen de la
   mañana va una sección **"El rumbo"** con sus dos o tres líneas. No cuenta como ítem de la noche.
1. **Arrancar.** El hook deja el checkout en `main`; confirmalo con
   `git status` (si no, `git checkout -B main origin/main`). **Y confirmá que
   estás en la punta de verdad**: `git fetch origin main` y que `git log -1`
   coincida con `origin/main`. El contenedor puede venir de un clon viejo, y
   una vez arrancó dos versiones atrás y quiso rehacer lo ya hecho.
   `npm install`.
   Leé `CLAUDE.md` y `HOJA-DE-RUTA.md` enteros, `NORTE.md` y `DISENO.md` por
   encima, y del traspaso **solo** §10 y las secciones que toque el ítem.
2. **Elegir el trabajo.** El primer ítem sin tachar de **la etapa en curso**
   de `HOJA-DE-RUTA.md` que no esté marcado `⏸ espera a Juan`; y de segundo,
   alternando noche por medio (Juan, 2-dic), el primero de "Arreglos" o el
   primero de "La compu, lo que quedó" (en "Tandas"): el resumen dice cuál
   tocó la última vez. Si el de compu es de la misma pantalla que el de la
   etapa, el siguiente de compu. Si una tanda de "Tandas" está a medias
   porque la hizo una sesión de día, se sigue desde lo que quedó sin tachar.
   Si todo lo que queda de la etapa espera a Juan, el primero de "Relleno". Si todo espera a Juan, **no hagas
   nada**: el resumen de la mañana dice eso y nada más.
   **Cuántos:** hasta dos ítems por noche, con la regla de la perilla "Por
   noche" de `HOJA-DE-RUTA.md`: el segundo solo si el primero quedó aprobado
   por el revisor. No hay otra regla de cuándo parar; si algo en otro archivo
   parece decir otra cosa, vale esta.
3. **Decisiones.** Las que serían de Juan: elegí tu recomendación, seguí, y
   anotala para el resumen. Las visuales chicas las toma el revisor contra
   `DISENO.md`. Las que el ítem marca `⏸` no se toman nunca de noche.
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
3bis. **Prevenciones pendientes de `APRENDIZAJES.md`**: si hay, se hacen
   antes del ítem, en su propio commit, y no cuentan como ítem. **Como mucho
   una por noche, la de más arriba** (revisor de rumbo, 5-dic: la lista
   crecía más rápido de lo que bajaba y se volvía una segunda cola delante
   de lo nuevo). Si es grande, se parte y se hace la primera parte. El ítem
   de la etapa va igual esa noche. Lo que nace esa misma noche y cabe se
   sigue aplicando esa noche (regla del 22-nov, paso 5bis). Son lo que
   evita que vuelva a escaparse algo que ya se escapó.
4. **Construir.** Con las reglas de siempre: un cambio invasivo por tanda,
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
5. **Revisar.** Según la perilla "Revisor" de `HOJA-DE-RUTA.md`:
   - *después de cada cambio*: antes de pushear cada versión, lanzá el
     subagente `revisor-ux` con qué cambió y qué versión es. Si devuelve
     "corregir", corregí y volvé a pasarlo (como mucho dos vueltas; si sigue,
     no se pushea y se cuenta en el resumen).
   - *una vez al final*: una sola pasada sobre todo lo de la noche, antes del
     último push.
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
   Lo que el revisor deja en "dudas para Juan" lo decidís vos con su
   recomendación, y va a "Qué elegí por vos" en una línea. **Lo que deja en
   "lavado de cara" va a `HOJA-DE-RUTA.md`** como ítem nuevo sin tachar, al
   final de **"Relleno"** (o de "Arreglos" si es un error), con lo que dijo el
   revisor; y al resumen, en una línea. **No entra a la etapa en curso** salvo
   que sea un parche sobre lo que el mismo ítem construye (regla "Cómo entra
   lo nuevo", 20-nov: así se alargó la etapa 1).
5bis. **Aprender** (Juan, 22-nov: *"que no solamente diga 'hay que cambiar
   esto', sino también 'y por qué el que lo hizo no se dio cuenta'"*). Todo
   revisor devuelve, por cada hallazgo sobre algo que ya estaba o que quien
   programó podía ver, **por qué no se vio** y **qué prevención** lo evita.
   Esa misma noche: la prevención se aplica (la regla al archivo del agente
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
6. **Pushear a `main` con `npm run cerrar`**, solo con todo verde: cada push
   es un deploy en vivo. La versión del resumen es la que imprime `cerrar`. Si
   frena por un conflicto, `git rebase --abort` y va primero en el resumen; si
   el push falla por otra cosa, no más de cuatro intentos, y también primero.
7. **Cerrar.** Tachá en `HOJA-DE-RUTA.md` lo hecho (el revisor de rumbo lo
   muda los sábados a `HOJA-DE-RUTA-HECHO.md`), commit y push. **Y antes de
   tachar, grepeá la hoja por el nombre del ítem**: todo otro ítem que
   diga "va con" él o que él lo resuelve se mide en esa misma versión
   (`mirar`), y si no quedó resuelto se escribe en ese ítem (v1.11: el de
   1366×657 se daba por hecho y seguía en 103; causa G). Las
   dudas no se guardan en la hoja (Juan, 20-nov).

## El resumen de la mañana

Dice, en una línea, si el segundo ítem de la noche fue de Arreglos o de compu (lo lee la noche siguiente para alternar).

Es el **último mensaje de la sesión**, y es lo único que Juan lee.
**Todos los ítems van numerados** —también los de cada sección, con
números corridos de punta a punta del resumen— para que Juan conteste
"el 4" (Juan, 29-nov). **Cuenta,
no pregunta**: Juan no contesta los "no sé si esto te copa" (20-nov); lee lo
que se hizo y, si algo le parece raro, lo dice. Corto, en
castellano rioplatense, sin jerga de código, en este orden:

```
**Versión nueva: v0.XX** (o "no hubo cambios")

**Qué hice**
- una línea por cosa, dicha como se ve en la app

**Qué elegí por vos**
- qué decidí y por qué, en una línea; "si no te copa, se da vuelta"
- si hubo variantes: la tira, y cuál eligió el revisor
- lo que no apliqué por respetar algo que elegiste vos, con captura

**El rumbo** (solo los sábados): lo que dijo el revisor de rumbo

**Lo que aprendimos** (si hubo): qué se escapó, por qué, y qué se cambió
para que no vuelva, en una línea cada cosa

**Lavados de cara que vio el revisor** (si hay): qué zona, en una línea;
van a Relleno

**Necesito de vos** (solo si algo quedó trabado esperándote; si no, no va)
- qué, y como mucho dos opciones

(Las capturas van con SendUserFile, a 2x, y se nombran donde corresponda.)

**Lo que sigue** la próxima noche: una línea.
```

Si algo salió mal (un push que falló, una prueba que no pasa, algo que quedó
sin terminar), va **arriba de todo**, antes de la versión.

## Lo que no se hace de noche

- Nada que la hoja de ruta marque `⏸ espera a Juan`.
- Cambiar el sistema de diseño (`DISENO.md` §1): se propone en el resumen y no se aplica.
- Subir el número mayor. **La única excepción es la v1.0**, que Juan ya
  decidió (20-nov): sale con el ítem "Cierre: v1.0" de la hoja de ruta. La
  v2.0 y las siguientes las decide él.
- Borrar algo que Juan usa.
- Usar el MCP de GitHub, abrir PRs o pushear a otra rama que no sea `main`.
