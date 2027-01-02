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

0. **Las pasadas semanales: primero, `SEMANALES.md`** (revisor de rumbo,
   19-dic; Juan, 22-dic). Dice la última vez de cada una. **La que tenga más
   de 7 días se hace esta noche, aunque no sea su día**: si la noche de su
   día no corrió o la cortaron, se hace la primera que corra, no a la semana
   siguiente. Cada pasada, al terminar, pone la fecha de hoy en su renglón,
   en el mismo commit que deja (y si no deja nada, en uno propio). Lo que
   sigue dice qué hace cada una; "los domingos" quiere decir "en su turno".
   **Los domingos, antes que nada: la revisión del criterio del revisor**
   (decisión de Juan, 7-nov-2026). Lanzá un agente aparte (no el revisor, que
   no se revisa a sí mismo) que lea `DISENO.md` §2 y §3, lo que se agregó en la
   semana (`git log --since="8 days ago" -- DISENO.md HOJA-DE-RUTA.md`) y
   `.claude/agents/revisor-ux.md`, y proponga **principios** en vez de casos:
   (desde el 22-nov también lee `APRENDIZAJES.md` y los archivos de los
   cuatro revisores: **una causa que se repitió pese a su prevención** pide
   una prevención más fuerte —casi siempre, de regla escrita a medida del
   arnés—, y los casos del registro se juntan en principios para que los
   archivos no crezcan sin fin; si las Prevenciones pendientes pasan de
   20, las junta en principios o archiva las que perdieron sentido, con el
   porqué, hasta dejarlas en 20; **y busca las prevenciones escritas contra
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
   **Un 403 del proxy**: la regla vale a cualquier hora y está en
   `CLAUDE.md` ("Lo básico"). De noche, como la tarea no ve la
   configuración del entorno, se copia el renglón tal cual en el resumen y
   se pide que una sesión de día revise la lista con `get_environment`.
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
   Leé `CLAUDE.md` entero, `NORTE.md` y `DISENO.md` por encima, y del
   traspaso **solo** §10 y las secciones que toque el ítem. **De la hoja de
   ruta, `npm run hoja`, no el archivo** (8-dic): imprime entero lo que
   decide la noche (el Estado, "Cómo entra lo nuevo", las Perillas,
   Arreglos, la etapa en curso y "La compu, lo que quedó") y, del resto, un
   índice con el renglón de cada sección, cuántos ítems abiertos tiene y el
   primero. Lo demás (una tanda que nombra la lista de compu, Relleno si la
   etapa espera a Juan, el final de Relleno para sumar un ítem) se lee con
   `sed -n` desde el renglón del índice o se grepea por el nombre. Leerla
   entera era el 21 % de la noche (medido con `uso.mjs` el 8-dic): el
   script saca dos tercios. Si dice "OJO: no encontré…", esa noche se lee
   entera.
2. **Elegir el trabajo.** El primer ítem sin tachar de **la etapa en curso**
   de `HOJA-DE-RUTA.md` que no esté marcado `⏸ espera a Juan`; y de segundo,
   alternando noche por medio (Juan, 2-dic), el primero de "Arreglos" o el
   primero de "La compu, lo que quedó" (en "Tandas"): el resumen dice cuál
   tocó la última vez; si no se tomó, igual cuenta como su turno
   (perilla "Por noche"). Si el de compu es de la misma pantalla que el de la
   etapa, el siguiente de compu. Si una tanda de "Tandas" está a medias
   porque la hizo una sesión de día, se sigue desde lo que quedó sin tachar.
   Si todo lo que queda de la etapa espera a Juan, el primero de "Relleno". Si todo espera a Juan, **no hagas
   nada**: el resumen de la mañana dice eso y nada más.
   **Cuántos:** hasta dos ítems por noche, con la regla de la perilla "Por
   noche" de `HOJA-DE-RUTA.md`: el segundo solo si el primero quedó aprobado
   por el revisor. No hay otra regla de cuándo parar; si algo en otro archivo
   parece decir otra cosa, vale esta. **Lo que lleva gastado la noche no es
   motivo para saltear el segundo** (revisor de rumbo, 19-dic; Juan,
   22-dic): se salteó varias noches por eso y Arreglos se juntó en 12. Si
   el gasto preocupa, se cuenta en "Lo que gastó la noche" y se propone
   mover una perilla; la decide Juan, no la noche.
3. **Decisiones.** Las que serían de Juan: elegí tu recomendación, seguí, y
   anotala para el resumen. Las visuales chicas las toma el revisor contra
   `DISENO.md`. Las que el ítem marca `⏸` no se toman nunca de noche.
   **Cómo se decide la forma** (variantes, estados, la compu, lo que se le
   manda a Juan) **está en `CLAUDE.md`, "Cómo trabaja quien programa"**, y
   vale igual de noche: desde el 8-dic vive ahí para que lo lean también
   las sesiones de día.
3bis. **Prevenciones pendientes de `APRENDIZAJES.md`**: si hay, se hacen
   antes del ítem, en su propio commit, y no cuentan como ítem. **Como mucho
   una por noche, la de más arriba** (revisor de rumbo, 5-dic: la lista
   crecía más rápido de lo que bajaba y se volvía una segunda cola delante
   de lo nuevo). Si es grande, se parte y se hace la primera parte. El ítem
   de la etapa va igual esa noche. Lo que nace esa misma noche y cabe se
   sigue aplicando esa noche (regla del 22-nov, paso 5bis). Son lo que
   evita que vuelva a escaparse algo que ya se escapó. De `APRENDIZAJES.md`
   se lee solo "Prevenciones pendientes" (con `sed -n` desde su título
   hasta "## Registro"); el registro lo lee la revisión del domingo.
4. **Construir.** Con las reglas de `CLAUDE.md`, "Cómo trabaja quien
   programa" (Construir).
5. **Revisar.** Según la perilla "Revisor" de `HOJA-DE-RUTA.md`:
   - *después de cada cambio*: antes de pushear cada versión, lanzá el
     subagente `revisor-ux` con qué cambió y qué versión es. Si devuelve
     "corregir", corregí y volvé a pasarlo (como mucho dos vueltas; si sigue,
     no se pushea y se cuenta en el resumen).
   - *una vez al final*: una sola pasada sobre todo lo de la noche, antes del
     último push.
   Lo demás de revisar (lo frenado no se pushea, el parche que pide
   lavado, el revisor de ajedrez, adónde van los lavados) está en
   `CLAUDE.md`, "Cómo trabaja quien programa" (Revisar).
   Lo que el revisor deja en "dudas para Juan" lo decidís vos con su
   recomendación, y va a "Qué elegí por vos" en una línea; lo que va a
   Relleno o Arreglos, al resumen en una línea.
5bis. **Aprender**: la regla está en `CLAUDE.md`, "Cómo trabaja quien
   programa" (Aprender). De noche, la prevención va al resumen en "Lo que
   aprendimos", y si es código y no entra en la noche, a "Prevenciones
   pendientes" de `APRENDIZAJES.md`, que la noche siguiente hace primero
   (3bis). Vale igual para el mono y para las pasadas de los domingos,
   miércoles y sábados.
6. **Pushear a `main` con `npm run cerrar`**, solo con todo verde: cada push
   es un deploy en vivo. La versión del resumen es la que imprime `cerrar`. Si
   frena por un conflicto, `git rebase --abort` y va primero en el resumen; si
   el push falla por otra cosa, no más de cuatro intentos, y también primero.
7. **Cerrar.** Tachá en `HOJA-DE-RUTA.md` lo hecho (el revisor de rumbo lo
   muda los sábados a `HOJA-DE-RUTA-HECHO.md`), commit y push. Antes de tachar, la regla de `CLAUDE.md`
   (Construir): grepear la hoja por el nombre. Las
   dudas no se guardan en la hoja (Juan, 20-nov).
8. **Medir y guardar el resumen** (Juan, 8-dic). Corré `node pruebas/uso.mjs`:
   dice cuántos tokens gastó esta sesión y en qué (cómo leerlo, en su
   cabecera). Va al resumen según "Lo que gastó la noche", abajo. Si muestra
   algo que se puede recortar —un documento que se relee entero, una espera
   que obliga a recargar todo, una pasada que se lleva un tercio— va a
   Relleno como cualquier otro hallazgo. Después escribí el resumen en
   `RESUMEN-NOCHE.md` (pisa el de la noche anterior), commit y
   `npm run cerrar`, y mandá ese mismo texto como último mensaje. Queda en
   el repo para que Juan conteste "el 4" desde una sesión nueva, que es
   mucho más barata que la de la noche (ver "Si Juan escribe en esta sesión
   de día").

## El resumen de la mañana

Dice, en una línea, si el segundo ítem de la noche fue de Arreglos o de compu (lo lee la noche siguiente para alternar).

Es el **último mensaje de la sesión**, y es lo único que Juan lee. Queda
también en `RESUMEN-NOCHE.md` (paso 8).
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
- solo lo nuevo de esta noche. Lo ya pedido que sigue ⏸ no se repite cada noche: lo nombra "El rumbo" del sábado, en una línea. Lo que no espera a Juan sino a una sesión de día (un cambio de DISENO.md §1) no va acá: va a su tanda, y se cuenta una vez.

(Las capturas van con SendUserFile, a 2x, y se nombran donde corresponda.)

**Lo que sigue** la próxima noche: una línea.

**Lo que gastó la noche** (ver abajo cuándo va): una línea.

Para contestar o pedir algo, abrí una sesión nueva y decile "el 4": ya sabe
leer este resumen. Acá solo preguntas sobre lo que hice esta noche.
```

La última línea va siempre, igual. **Lo que gastó la noche** tiene un rango
normal, sacado de las cinco noches del 8 al 12-dic (la del 15-dic no corrió;
lo fijó la del 16-dic): **120 a 170 pasos y 4 a 7 M** equivalentes, con lo
que más pesa entre el 12 y el 21 %. La línea va solo si la noche se pasa del
rango en más de la mitad (más de ~255 pasos o ~10,5 M), si una sola cosa se
lleva más de un tercio, o si hubo recargas después de una pausa.
Si `uso.mjs` no encontró el registro, lo dice
en esa línea, sin estimar a ojo.

Si algo salió mal (un push que falló, una prueba que no pasa, algo que quedó
sin terminar), va **arriba de todo**, antes de la versión.

## Si Juan escribe en esta sesión de día

Cada mensaje relee la sesión entera, y después de una pausa la vuelve a
cargar de cero: en la de la noche son 250.000 a 300.000 tokens por mensaje,
contra ~80.000 en una sesión nueva (medido el 8-dic). Por eso:

- **Una pregunta sobre lo que hiciste esta noche** ("¿por qué elegiste
  eso?") se contesta acá: es lo único que esta sesión sabe y otra no.
- **Trabajo nuevo** (un cambio, "el 4 no me copa, dalo vuelta", algo
  distinto): avisale una vez, en una línea, que conviene una sesión nueva,
  y que le alcanza con decirle "el 4" porque el resumen está en
  `RESUMEN-NOCHE.md`. Si igual quiere seguir acá, se sigue: el aviso es para
  que no se le pase, no para trabarlo.

## Lo que no se hace de noche

- Nada que la hoja de ruta marque `⏸ espera a Juan`.
- Cambiar el sistema de diseño (`DISENO.md` §1): se propone en el resumen y no se aplica.
- Subir el número mayor: la v2.0 y las siguientes las decide Juan (la
  v1.0, la única excepción, ya salió).
- Borrar algo que Juan usa.
- Usar el MCP de GitHub, abrir PRs o pushear a otra rama que no sea `main`.
