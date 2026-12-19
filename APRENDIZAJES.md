# Aprendizajes: por qué se escapó lo que se escapó

Pedido de Juan (22-nov-2026, después de la v1.0): *"que no solamente diga
'che, hay que cambiar esto', sino también 'y por qué el que lo hizo no se dio
cuenta'. Así se evitan futuros errores del mismo estilo"*. Y que se mejoren
solos, sin que él tenga que pedirlo.

## El circuito

1. **Todo hallazgo trae su porqué.** Cualquier revisor (UX, ajedrez, código,
   rumbo), el mono **o Juan** (un "no me copa" sobre algo ya hecho también
   es un hallazgo), cuando encuentra algo que **ya estaba** o que quien
   programó no vio antes de la revisión, dice además **por qué no se vio**:
   una causa de la lista de abajo y **qué cambiar para que no vuelva a
   pasar**, con el archivo y el texto exacto. Si se le escapó a un revisor en
   una revisión anterior, también: el que se equivocó puede ser él.
2. **La prevención se aplica esa misma noche**, sin preguntarle a Juan y sin
   contar como ítem (`TAREA-NOCTURNA.md`, paso 5bis). Puede ser:
   - una regla en el archivo del agente que no lo vio (`.claude/agents/*.md`);
   - una captura o una medida nueva en el arnés (`pruebas/mirar.mjs`), para
     que el caso quede a la vista siempre y no dependa de que alguien se
     acuerde;
   - un chequeo en `npm test` o una regla del mono;
   - un paso en `TAREA-NOCTURNA.md`, si el que no lo vio es quien programa.
   **Mejor una medida que una regla escrita**: lo que mide el arnés no se
   olvida; lo que dice un archivo, a veces sí.
3. **Se anota acá abajo**, una línea por caso, en el mismo commit que la
   prevención. Y va al resumen de la mañana, en "Lo que aprendimos".
4. **Los domingos se mira si funcionó.** La revisión del criterio
   (`TAREA-NOCTURNA.md`, paso 0) lee este registro: **una causa que se repite
   quiere decir que la prevención anterior no alcanzó**, y se cambia por una
   más fuerte (casi siempre: pasar de regla escrita a medida del arnés). Y
   junta los casos en principios para que los archivos no crezcan sin fin.

**Una prevención se escribe contra la causa, no contra el caso que la
destapó** (Juan, 27-nov-2026: *"creo que eso es fundamental"*). La prueba:
**¿qué otros casos atrapa, en otras pantallas o en lo que todavía no
existe?** Si solo atrapa el que la destapó, está escrita contra el caso y no
sirve. Pasó ese día: por "es una app de celu adaptada a PC" se midieron
cuatro síntomas de la Partida (los botones de pasar jugadas por su nombre,
Ajustes por su id), Posiciones dio cero avisos, y Juan la seguía sintiendo
de celu. La que vale mide "botones de dedo en cualquier pantalla de compu",
no "`#ant` mide 44". Por eso en el registro cada prevención dice, además,
qué otros casos cubre.

## Las causas

- **A. Estado no mirado.** Se miró la zona en un solo estado: otro scroll,
  otra jugada, abierta o cerrada, con o sin datos, hover o foco, otra opción
  de Ajustes, otro ancho.
- **B. Encuadre heredado.** El ítem decía qué mirar y se miró solo eso; o una
  regla nueva se aplicó solo donde nació.
- **C. El arnés no tenía el caso.** `mirar.mjs` no lo fotografía ni lo mide.
- **D. Criterio que faltaba.** La regla que lo hace malo no estaba escrita
  todavía.
- **E. Aceptado a sabiendas.** Se vio, se dejó a propósito y nadie lo volvió a
  juzgar.
- **F. Revisión estrecha.** Se revisó lo que cambió y no lo que lo rodea, o
  no se miró dónde más vive lo mismo (otra pantalla, otro rótulo).
- **G. Un vecino cambió después.** Estaba bien cuando se hizo y lo dejó mal un
  cambio posterior en otra zona.

## Prevenciones pendientes

Las que todavía no se aplicaron. **La tarea de la noche las hace primero**,
antes de los ítems, y no cuentan como ítem. Al hacerlas se borran de acá y
quedan en el registro.

**Primero** (revisión del criterio, 6-dic: la causa A se repitió unas doce veces en la semana, y el patrón que queda es que **cada medida corre solo en la pasada donde nació**: `costado` solo con nombres largos, v1.29; `reservaPasada` solo en `#vExp`, v1.30; el aviso medido quieto, v1.28; lo fijo solo con el scroll arriba, v1.27):
- (La segunda parte del registro se hizo el 8-dic, noche.) ("Un rótulo, un sentido por captura" se hizo el 9-dic, noche.) ("Un aire que dependía de algo que se esconde" se hizo el 10-dic, noche.) ("Todo tramo de ancho, no solo el del ítem" se hizo el 11-dic, noche.) ("El dato más largo de todo texto variable, no solo los nombres" se hizo el 12-dic, noche.) ("Todo lo que cambia sin que Juan toque nada, quieto", primera parte, el 16-dic, noche: la medida y la última partida y el mes.) (Segunda parte, primer pedazo, el 17-dic, noche: las encadenadas que se completan solas y la barra de vivo a firme.) (Segundo pedazo, el 18-dic, noche: Posiciones mientras contesta el motor.) (Tercer pedazo, el 19-dic, noche: el momento crítico que se abre solo, con su captura `posicion-critico`.) Sigue el resto (abajo).
- **Todo lo que cambia sin que Juan toque nada, quieto, segunda parte** (la primera, 16-dic: `vigilarQuieto`/`leerQuieto` en `tira.mjs`, prendidos en la última partida y en el análisis del mes; el 17-dic, en las encadenadas que se completan y la barra de vivo a firme; el 18-dic, en Posiciones mientras el motor piensa y contesta; falta prenderlos en lo demás que corre solo —el aviso de instalar, lo que llega de la nube, los "faltan N", el dictado de la nota y, cuando exista, el reloj de Posiciones— y el encadenar con flecha en toda zona fija) (revisor de rumbo, 12-dic: junta lo general de la v1.41 y de la v1.44; la causa A se repitió tres veces en la semana, la barra en vivo en la v1.41, la barra de una pendiente al encadenar en la v1.43 y la última partida que empujaba la fila en la v1.44, y cada prevención midió solo su zona: la barra en `mirar`, `amedias`, `ultima.mjs`). En `mirar`, para todo lo que arranca, avanza o termina solo (la carga y el análisis del mes, la última partida sola, la tarjeta de una pendiente que se completa, la barra de vivo a firme, el aviso de instalar, lo que llega de la nube, los "faltan N"): un `MutationObserver` sobre lo que está a la vista, la caja de cada elemento antes y después con dos cuadros quietos, y OJO si algo que no es lo que cambió se corre más de 4 px o un texto que cambia salta más de 24 px; y el encadenar con flecha, que hoy se mide solo en la partida a medias, en toda zona fija. Atrapa todo lo que se actualice solo, también lo que nazca: el reloj de Posiciones, el dictado de la nota.

**De la v1.47** (revisor de UX, sobre las variantes de Copiar para el profe en la Partida; causas B y A):
- **Un redondo que no es círculo** (causa B: la variante "redondo como la tuerca" se llevó el círculo con borde, que es una excepción de Juan solo para la tuerca, a un botón con texto, y salió una elipse con anillo): en `mirar` y en `pantallas()` de `tira.mjs`, OJO para todo botón a la vista con `border-radius` de 50 % o más y ancho distinto del alto, o con el círculo con borde de `#btnAjustes` sin ser una tuerca. Atrapa todo redondo reusado en un botón con texto, en cualquier pantalla y variante.
- **Una acción al pie de un panel con scroll propio, tapada** (causa A: al pie de la pestaña Resumen de la compu el botón quedaba detrás del fundido a 1280 y 1366, y ninguna medida lo dijo; el OJO de pestañas mira lo de afuera del contenido que cambia, no lo de adentro): en `mirar` y en `pantallas()`, OJO para todo botón dentro de una caja con scroll propio cuyo borde de arriba quede debajo del borde visible de la caja o del fundido. Atrapa cualquier acción al pie de la planilla, el Resumen o un menú largo.

**De la v1.46** (revisor de UX; causa A):
- **Una reserva que nunca se puede llenar** (v1.46.1, causas E y D: se vio el renglón vacío del veredicto y se lo aceptó como "costo" de un ajuste, cuando el ítem ofrecía la forma nueva; no estaba escrito que reservar lugar para algo que en esa tarjeta nunca llega es un hueco por construcción): en `mirar`, por cada elemento con `min-height` en `lh`, comparar lo reservado con el máximo de renglones que el código deja escribir ahí (`--rExp`, lo que use `encajarExplicacion`), y OJO si lo supera. Atrapa toda reserva que en algún estado no se llena, en cualquier pantalla.
- **Un mismo número dos veces en una tarjeta** (v1.46.1, causa F: el "pierde 10.33" de la variante repite el cuadrito Pérdida de al lado, y se miró la variante contra la lista y no contra el cuadrito): en `mirar`, OJO cuando un número con decimales aparece dos veces en los textos visibles de una misma tarjeta o panel. Atrapa toda repetición de las que prohíbe la v1.32.
- **Todo trabajo largo, con un Parar alcanzable**: en `mirar`, con `QUE_CORRE` puesto, en toda pantalla donde se puede arrancar un trabajo (`ocupado(true)`), tocar el botón que lo arrancó y los demás a la vista: OJO si ninguno da un aviso con Parar ni se ve `#detener`. Atrapa Posiciones, Armar, Mis posiciones y todo trabajo nuevo en una pantalla que esconde `#zonaEstado`.
- **Un contador que no tiembla**: `anchoEstable(pg, sel)` en `tira.mjs`, con un `MutationObserver` que junta el ancho del elemento en cada cambio de texto, y OJO si cambia más de una vez seguida. Atrapa todo "Analizando N de M" y los contadores del Mes.

**De la v1.45** (revisor de UX; causas A, B, F y C):
- **Un recurso vivo no queda prendido detrás de otra cosa**: en `npm test`, la tabla de la nota (escuchando, escribiendo, abierta, terminada) × (Nota, tocar la tira, Deshacer, jugar) exige que el micrófono nunca quede prendido si la caja no muestra lo que se dicta. Y que cada camino de la zona (dictar, escribir, abrir una vieja) se pueda empezar desde algo visible (segunda vuelta: escribir teniendo micrófono quedó como un toque sin anuncio, causa A). Atrapa todo modo con algo vivo (el motor pensando, la Pista pedida, la partida que se analiza sola) que otra acción tapa sin soltarlo.
- **Lo que el clic abre y ya estaba a la vista**: en `mirar`, en cada captura de monitor, clic en cada elemento con `cursor: pointer` y OJO si aparece en otra caja un texto que ya se veía. Atrapa todo "abrir el detalle" del celu heredado en la compu.
- **Todo texto libre del usuario, con 60 palabras**: `pantallas({ estados })` carga cada campo con un texto largo y avisa si lo último queda fuera de la ventana. Atrapa notas, nombres guardados, cualquier campo que crezca.
- **Todo atajo en la ayuda**: `npm test` junta cada `aria-keyshortcuts` de `cuerpo.html` y exige su tecla en la ayuda de `?`. Atrapa todo atajo nuevo.
- **El aviso sobre el tablero**: el OJO "un aviso de prueba taparía algo" suma los rectángulos del tablero y sus coordenadas, no solo lo clickeable.

**Del revisor de UX, v1.55, el explorador de Aprender** (causas D, A y C):
- **Una variante de compu que es el celu reubicado, a la vista** (causa D: la primera tanda se dibujó en el celu y se adaptó; las cuatro de compu salieron iguales): en `pantallas()`, OJO cuando a 1366 todas las variantes tienen el mismo orden de bloques (comparando los rectángulos de los hijos de la zona); y en `mirar`, OJO cuando a 1366 un tablero mide menos del 80 % del alto útil siendo lo único grande de la pantalla. Atrapa toda tanda de compu que no nace en la compu y toda pantalla que repita Posiciones de la v1.1.1.
- **Lo que una variante promete con el mouse o el teclado, capturado** (causa A: el hover con su flecha y el foco con ↓ no salieron en ninguna captura): `pantallas({ estados })` suma solos "mouse sobre la primera fila clickeable" y "foco con ↓" cuando la zona tiene filas clickeables. Y en `mirar`, OJO cuando un texto de ayuda nombra algo ("la tabla") que no está en la pantalla. Atrapa todo hover, atajo o ayuda nuevos.
- **Lo que se carga no salta al llegar** (causa A: en la maqueta la carga no tenía tablero y "Leyendo…" salía dos veces): en `pantallas({ estados })`, entre un estado de carga y el cargado, OJO si una zona que está en los dos (tablero, cabecera) se mueve o desaparece. Atrapa toda pantalla que carga datos.
- **El final de una rama, en los estados** (causa C: "ninguna siguió desde acá" no estaba en la maqueta): toda pantalla que se recorre bajando un nivel se dibuja también sin continuaciones. Regla escrita en `revisor-ux.md` o estado sugerido por `tira.mjs`.
- **El foco por teclado hace lo mismo que el hover** (revisor de UX, v1.55, causa A: el foco de la fila no dibujaba la flecha y el anillo rodeaba solo la jugada; se miró "hay anillo" y no contra el hover): en `mirar`, en toda tabla o lista con hover en la fila entera, comparar el foco con el hover: OJO si el rectángulo del foco es más angosto que la fila, o si el hover cambia algo afuera (el tablero) y el foco no. Atrapa la planilla, las listas del Mes, Mis posiciones y toda fila nueva.
- (Hecha esa noche: `pantallas()` avisa si la captura de celu no sale al ancho del celu. Y del revisor de ajedrez, en `npm test`: el árbol entero recorrido contra el largo sin cortar —todo "no hay más" que es un corte nuestro—, el título nunca "Variante normal" solo sobre todo el libro, y qué partida entra en una función pura con cada código de resultado.)

**Del revisor de UX, v1.52, el momento crítico** (causa C):
- **El tablero tapado, en toda variante**: la B tapaba la primera fila del tablero a 1366 y la D pisaba las letras a–h, y la maqueta dio un solo OJO; la medida del tablero tapado corre solo para las hojas en `mirar`. Sumar a `MEDIDAS_POR_CAPTURA` de `tira.mjs` "tablero tapado": todo elemento visible y opaco de afuera del tablero cuya caja se cruce con las casillas o las coordenadas (salvo la hoja con `data-velo`). Atrapa avisos, tarjetas, carteles y paneles nuevos, en toda pantalla con tablero y en cada ancho, también en `pantallas()`.
- **El texto de ayuda de un campo, con su color medido** (causa A: el placeholder del momento crítico salía en el gris de Chrome, 3,2:1, y se aprobó la descripción "en tenue" sin medir el píxel): en `mirar`, por pantalla, todo `input`/`textarea` visible con placeholder: OJO si `getComputedStyle(el, "::placeholder").color` no es un token del sistema o da menos de 4,5:1 contra el fondo. Atrapa `#pgn`, la Nota y todo campo que venga.
- **El rótulo más largo, también desbordado** (causa A: "Ver la jugada" se sale del botón Pista a 386 y 412; la medida del rótulo más largo de `mirar` mira solo que la `y` no cambie, y con `nowrap` y `min-width: 0` el texto se desborda sin mover nada): en esa misma medida, OJO si `scrollWidth > clientWidth` a 386 y 412. Atrapa Parar/Seguir, Copiar/Copiado y todo `nowrap` con `min-width: 0`.
- **Todo campo de `POS` sobrevive a salir** (revisor de ajedrez, v1.52, causa B: `POS.criticos` se copió del patrón de `POS.pistas` en memoria y no en `datosSigue`): una prueba que arme un `POS` con cada campo que se lee para decidir algo, lo pase por `datosSigue` y `posDeDatos`, y compare; un campo que no viaja tiene que estar en una lista de excepciones con su porqué. Atrapa todo campo nuevo de la partida de Posiciones.
- **Lo que aparece solo se va con la jugada**: regla en `mono.mjs` (con `__criticoSiempre` prendido de vez en cuando): después de toda jugada de Juan, `#posNotaCaja.critico` no queda. (La captura del momento crítico en `mirar`, con el mismo gancho, ya está: 19-dic, `posicion-critico`.) Atrapa todo aviso atado a una posición que sobreviva a dejarla.

**Del revisor de ajedrez, v1.51** (causa B):
- **"Sin defender" contra chess.js, al azar**: una prueba en `npm test` que, en partidas al azar, por cada `sinDefensa` de `colgadasDe` juegue con chess.js cada captura de la pieza nombrada y busque una retoma legal; tiene que dar 0. La regla de "después de cada captura" se escribió para el rey (v1.32.1) y nadie la llevó a los otros defensores, y `frases` no lo ve (el motor falso nunca come). Atrapa toda falsa "sin defender" o "a tiro": por clavada, línea tapada, al paso o el rey. Va con el Arreglo "«Queda sin defender» con el defensor clavado por la misma pieza que come" (antes daría rojo).

**Del revisor de UX, v1.51, "acá se te fue"** (causa A):
- **Una partida perdida en `mirar`**: todas las de prueba son ganadas, así que nada de lo que solo aparece al perder (el banderín, "Se te fue en…", y lo que venga, como un Mes de racha perdedora) pasa por las capturas ni por las medidas. Sumar la sintética con negras (u otra perdida) a los mismos anchos que las otras, y que `espacios()` mida también los hijos con posición absoluta contra el elemento de arriba (4 px como mínimo). Atrapa toda marca de perdidas y todo adorno absoluto que cuelgue de un borde ajeno (el banderín quedaba pegado a la tarjeta a 1280 y 1366).
- **Todo enlace a una jugada deja la tarjeta a la vista**: regla en `mono.mjs`: después de todo `irA` que venga de afuera del tablero (Resumen, Mes, planilla), `#veredicto` adentro de la ventana. Tocar "Se te fue en…" en el celu dejaba la pantalla en el Resumen. Atrapa todo enlace a una jugada que se sume en cualquier pantalla.

**Del revisor de UX, 16-dic, sobre las variantes de "jugar la mejor"** (causas A y D):
- **Una maqueta de la tarjeta recorre las tarjetas difíciles**: que `tira.mjs` pueda fijar una tarjeta sacada de `frases-motor.json` (la mala con "Había X", la de dos frases que no entran, el título más largo) y que la maqueta las recorra solas. La variante D se dibujó en la única jugada donde salía "La mejor era" (5 de 24 en la partida falsa). Atrapa todo lo que se cuelgue de un texto que cambia.
- **Un control que no hace nada no promete** (revisor de UX, v1.50, causa G: el cuadrito Mejor inerte respondía hasta la v1.49 y al cambiar de función conservó el puntero, el hover y el Tab): en `mirar`, OJO por cada `button` o `[role=button]` inerte (`.inerte`, `aria-disabled`, `disabled`) que conserve `cursor: pointer`, un hover que cambia algo o `tabindex="0"`. Atrapa todo control que en algún estado pasa a no hacer nada, en toda pantalla.
- **El borde de acento es solo de lo elegido**: en `mirar`, OJO para todo `button` o `[role=button]` con borde del color de `--acento` sin `aria-pressed="true"`, `aria-selected` ni `aria-current`. Atrapa toda marca de "elegido" usada para otra cosa, en toda pantalla.

**Del revisor de código, 9-dic** (causa C: ninguna partida de prueba tiene enroque con jaque ni coronación comiendo que se pierda):
- **Toda pieza nombrada con su casilla está en esa casilla** (antes o después de la jugada), y **la pieza que da el "jaque descubierto" no se movió**: dos reglas en `contradicciones` de `frases-motor`; y `frases` suma una lista fija de jugadas especiales (enroques con y sin jaque, coronación comiendo y a caballo, al paso). Atrapa toda frase que nombre mal una pieza por enrocar, coronar o comer al paso. Va con el Arreglo "La tarjeta cree que la jugada movió una sola pieza".

**De lo que encontró Juan jugando, 9-dic** (causas B y C; nadie pregunta por lo que falta):
- **Cada módulo, una vez, contra "Lo básico de cualquier app de ajedrez"** (`NORTE.md`): la Partida, Posiciones, Armar, el Mes y lo que haya. Por cada renglón de la lista, está, falta (a la hoja, Arreglos si lo que hay se rompe, Relleno o la etapa del módulo si es algo nuevo) o no le hace falta, con el porqué en el traspaso. Atrapa todo lo básico que falta hoy, no solo las cuatro de Posiciones.
- **`mono` recarga**: de vez en cuando, en una pantalla al azar, recarga la página y verifica que vuelve a la misma pantalla con lo que tenía (la partida de Posiciones con sus jugadas, el Mes con su mes, la Partida en su jugada). Atrapa toda pantalla o estado que no sobreviva a recargar, también los que nazcan después. Se prende con "Actualizar lleva siempre al inicio" (Arreglos): antes daría rojo siempre.

**De la v1.41** (revisor de UX; causa A):
- **Toda jugada analizada con su renglón en la tarjeta** (revisor de UX, v1.43, causa A: el estado "libro sin nombre nuevo" no estaba entre los mirados): `mirar` recorre todas las filas de las partidas de prueba y marca OJO si `vSub` y `vExp` quedan vacíos (salvo la inicial). Hacerlo junto con el lavado de "La tarjeta de una jugada de libro" (Relleno): antes, saltaría con lo que ya se sabe.

**De la v1.39** (revisor de UX; causa A):
- **Toda hoja que scrollea, también bajada hasta el fondo**, en `pantallas({ estados })`: el grupo nuevo de Ajustes quedaba fuera de la captura de la hoja abierta y el revisor tuvo que bajarla a mano. Atrapa todo lo que se suma al final de una hoja larga, en cualquier variante.

**De la v1.38** (revisor de UX; causa A):
- **Los botones frecuentes sin atajo, en la compu** (causa B). En `mirar`, a 1366, por pantalla de primer nivel, listar los botones habilitados sin `aria-keyshortcuts` ni atajo en el `title`, y OJO si alguno se toca seguido (marcado con `data-seguido`). Atrapa todo botón frecuente nuevo sin atajo, en cualquier pantalla.
- **Todo botón que cambia de rótulo, con su rótulo más largo.** `mirar` mide la Pista en sus dos escalones; falta lo general: por pantalla, juntar los botones cuyo texto cambia según el estado (Parar/Seguir, Copiar/Copiado, Pista/Ver la jugada) y medir con el más largo puesto, a 386 y 412, que la `y` de cada `.fila` no cambie.

**De la v1.34** (revisor de ajedrez; causa C):
- **`frases` sin motor nunca arma una imprecisión ni "La mejor era X"**: arma cada jugada como buena o como error con `mejor: null`, así que su "0 diferencias" no prueba nada del orden de las categorías ni de la alternativa (lo vio solo la pasada con el motor). Una tercera pasada, como imprecisión, con otra jugada legal como `mejor`.

**De la pasada del revisor de ajedrez del 6-dic** (causas D, C, B y F; atrapan toda frase futura del mismo tipo, en cualquier mecanismo):
- **Una frase de pérdida sobrevive a que el rival coma ahí**: en `contradicciones` de `frases-motor`, para toda frase con verbo de pérdida (queda comible, sigue comible, sin defender, a tiro, Destapa, Pierde material) cuya casilla el motor no come, analizar la mejor captura del rival ahí (guardada en `frases-motor.json`) y OJO si le cuesta ≥ 1 peón contra su mejor; los cuatro FEN del Arreglo a `CASOS`. Va con el Arreglo "La frase de pérdida nombra una pieza que al rival no le conviene comer".
- **"Atrapa" se prueba contra toda respuesta legal**: en la prueba al azar de `npm test` ("lo que la tarjeta afirma de una pieza se cumple"), toda jugada legal del dueño deja a la pieza en peligro (tapar, jaque intermedio, clavar al atacante).
- **Todo logro de la pieza movida lleva `de`**, y la regla de `frases-motor` sobre logros de una pieza que se comen copia `laComen` (sin defensa, o comida por algo que vale lo mismo o menos), con un caso de al paso.
- **Dos frases no nombran la misma pieza rival**: la regla "dice lo mismo dos veces" compara las casillas nombradas aplanando las listas (`sq` de un ataque doble).

**De la tanda del Mes, v1.31** (revisor de UX; causas A, B, C y F):
- **`estirado` que mide el componente y no la pantalla** (C): que compare la
  misma tabla a 1366 y 1920 y marque solo si la distancia crece.

**De la pasada de accesibilidad del 4-dic** (causas C y D):
- **El contraste del texto pintado, en toda pantalla y corte.** Hoy
  `mirar` mide contraste solo en Armar y en `amedias`; la tabla de
  `DISENO.md` mide colores sueltos y contra un mínimo de ícono, aunque
  después esos colores pinten texto. Así quedaron las jugadas del rival a
  2,7–2,9 y grave a 3,9 en la planilla (Relleno, "El texto de las jugadas
  por debajo de 4,5"). Un renglón que, para todo elemento a la vista con
  texto propio, mezcle su color con la opacidad acumulada y lo compare
  contra el fondo que de verdad está detrás (`elementsFromPoint` hasta el
  primer fondo opaco, no los ancestros: el número de la barra de
  evaluación va arriba de un hermano), con 4,5 o 3 según el tamaño, y
  excepciones escritas. Atrapa cualquier color nuevo en cualquier pantalla
  sin que nadie tenga que acordarse de medirlo.

**Del revisor de UX sobre la v1.29** (causa D, el ruido que tapa la señal):
- **`estirados` mide desde la etiqueta más larga de cada tabla**, no desde
  cada renglón: en una columna compartida las etiquetas cortas siempre
  quedan lejos de su número, y a 1920 marca 8 aceptados en cada corrida.
  Así separa "la columna es más ancha que su texto más largo" (el celu
  estirado) de "esta fila tiene un rótulo corto". Atrapa cualquier tabla de
  cualquier pantalla sin el OJO de siempre.

**Del revisor de UX sobre la v1.28** (causa E):
- **Los OJO viejos de lo que se tocó, a la vista.** \`mirar\` imprime hoy
  los OJO nuevos contra la corrida anterior; que imprima también los
  viejos de las pantallas cuyas capturas cambiaron byte a byte en esta
  corrida (guardar el hash de cada captura junto a \`ojos-*.txt\`). Atrapa
  todo problema conocido de una zona que se vuelve a tocar, que por la
  regla del 4-dic se arregla en la tanda si es chico.

**Del revisor de UX sobre la v1.23** (causas F y C):
- **Lo que se mueve no pasa por debajo de nada.** En `mirar`, en cada
  recorrido que dispare una animación con `transform`
  (`document.getAnimations()`), congelarla en el medio y listar los
  elementos pintados después del que se mueve, con opacidad > 0, cuya
  caja corta la del trayecto entero: OJO "lo que se mueve pasa por debajo
  de X". Atrapa todo movimiento futuro tapado, en cualquier pantalla.

**Del revisor de UX sobre la v1.32** (causas C, A y F):
- **Nada visible debajo de un fijo.** En `mirar`, en toda captura de celu
  y a 386 y 412 con 760 y 745 de alto, con el scroll arriba: todo elemento
  visible con texto o borde, fuera de un `position: fixed/sticky`, cuya
  caja se cruce con un fijo (la barra de abajo, una barra pegada) o quede a
  menos de 8 px: OJO. Y `largos.mjs` carga en cada texto variable su valor
  más largo antes de medir. La tarjeta del final con objetivo quedaba bajo
  la barra y solo se medía que nada se moviera (C, A). Atrapa todo pie de
  pantalla tapado: el final de Posiciones, una tarjeta de error larga, el
  Resumen, el Mes.
- **El color del desenlace acompaña a lo que dice.** Por cada captura con
  desenlace, OJO si el texto dice que se logró o se ganó y el contenedor no
  lleva la marca de cumplido, o al revés (F: se juzgó la tarjeta por el
  texto y no por la marca). Atrapa todo desenlace futuro (ejercicios
  resueltos, lecciones).

**Del revisor de ajedrez sobre la v1.32, segunda vuelta** (causa B):
- **Una frase que se apoya en un texto vecino, probada con el vecino de
  esa rama.** "Era para las blancas" se acortó porque "el título ya lo
  dice", y en esa rama el título volvía a "Posición". Que el título de
  Posiciones salga de una función pura y una prueba arme título y renglón
  juntos para cada valor de `objetivoAjeno()`, exigiendo que el objetivo se
  nombre en alguno de los dos. Atrapa toda frase futura que dependa de otra
  que cambia según la rama.

**Del revisor de ajedrez sobre la v1.32** (causas C, D y F):
- **`enPeligro` al azar, con piezas en línea.** Toda pieza que da "a
  salvo" con atacantes tiene retoma legal después de cada captura, en
  posiciones al azar más casos armados con dos piezas en línea (dama y
  torre, peón y alfil). El rey que no podía retomar por una torre detrás de
  la dama no estaba en ninguna partida del repo (C). Atrapa "Defiende",
  "Lleva", las colgadas y `llegaEnPeligro`: todo lo que lee ese criterio.
- **Frase contra frase en `frases`.** OJO cuando una tarjeta nombra la
  misma casilla como perdida ("Pierde material", "queda comible", "colgada")
  y como a salvo ("defendida", "Saca", "Salva", "Defiende"). Qxf7+ decía las
  dos (F: se revisó la frase de salvada sola). Atrapa toda pareja de frases
  que se contradigan sobre la misma pieza.

**Del revisor de rumbo, 5-dic** (causas D y B, repetidas):
- **Un heredoc no escribe archivos** (causa D: la trampa se anotó en
  `CLAUDE.md` tras la v1.26 y volvió en la v1.27 y, de otra forma, en la
  v1.31). Un gancho `PreToolUse` en `.claude/settings.json` que frene todo
  Bash que escriba un archivo desde un heredoc (`<<` con `>` o `tee`).
  **Toca la configuración de permisos de la sesión: la aplica una sesión de
  día con Juan, no la noche.**
- **Cada regla de `contradicciones` dice a qué categorías se aplica desde
  una sola tabla** (causa B: en la v1.30 `fija` copió una regla que miraba
  solo las malas, y "La imprecisión deja «Había»" es la misma causa).
  `frases-motor.mjs` arma buenas, malas e imprecisión desde una tabla única,
  y una prueba exige que cada regla cubra o excluya a propósito cada
  categoría. Atrapa toda categoría futura que una regla se olvide.

**Repaso de las prevenciones viejas, contra la causa** (Juan, 27-nov: lo
anotado antes de esa regla probablemente esté escrito contra el caso). Una
tanda por noche, en este orden, y cada una se borra de acá al terminarla.
En cada prevención se contesta "¿qué otros casos atrapa?"; si solo atrapa
el suyo, se generaliza (la medida a toda pantalla o todo estado, la regla a
principio) o se junta con otra que ya lo cubra. Lo que cambió va al registro
en una línea por tanda y al resumen de la mañana. **Nada de esto cambia la
app**: las capturas del celu tienen que salir idénticas y `npm test` verde.

- [ ] **Lo actual de toda lista con scroll lleva su marca, y `mirar` lo
      mide** (revisor de UX, v1.19; causa A: la última jugada de la planilla
      quedaba cortada a 1000×800 y `fueraDeVista` no la veía porque no
      tenía `.sel` ni `aria-current`). Que lo actual de toda lista
      (`#posJugadas` y las que vengan) lleve `aria-current` y que `npm test`
      avise de toda lista con scroll que pinte "lo último" sin esa marca.

- [ ] **Los menús, probados como se usan** (revisor de UX, v1.19, segunda
      vuelta; causas A, B y E). En `mirar`, en todo botón con
      `aria-expanded`: con su menú abierto, `elementFromPoint` en su centro
      y en el de sus hermanos tiene que dar ellos (OJO "el velo tapa al que
      lo abrió"); su fondo y borde con `true` y `false` no pueden ser
      iguales (OJO "abierto sin marca"); los enfocables del menú, en orden
      de Tab, tienen que ir en el orden en que se ven (OJO "tab fuera de
      orden", atrapa todo `order`, `*-reverse` o grilla reubicada); y si el
      primer texto de lo que se abre es el nombre del botón, OJO "título
      que repite el botón". Y en cada pantalla y lo que se abre desde ella,
      los grupos de botones con el mismo conjunto de textos (blancas |
      negras, 1–8) con clases o altos distintos: OJO "misma elección, dos
      formas". Atrapa todo menú, desplegable o elección repetida que venga.

- [ ] **`pantallas()` y `mirar` cuentan la sobrecarga** (revisión del
      criterio, 29-nov; causa D en la compu, cinco veces en tres días con
      una regla escrita cada vez): en cada variante y cada pantalla de
      monitor, cuántos controles se ven a la vez y en cuántos grupos,
      contra la línea base. OJO si una variante suma más del 50 % de
      controles a la vista, o si algo que se abre muestra más de 12 sin
      separarlos en grupos (umbrales a calibrar con lo de hoy). Es la
      primera medida contra "sobrecargado", que hoy no atrapa ningún
      número; vale para Ajustes, Nueva partida y lo que venga.

- [ ] **Las palabras de las categorías no se usan para otra cosa**
      (revisor de UX, v1.21; causa D: "una marca, un significado" estaba
      escrita para marcas, no para palabras; la fila nueva del Mes salió
      "Tomé otra igual o mejor" y "mejor" ya es la del motor). Un chequeo
      estático en `npm test`: rótulos de tabla, encabezados y opciones de
      select que usen Mejor, Genial, Brillante, Excelente, Error, Grave,
      Omisión, Libro o "la única" fuera de su sentido, con una lista blanca
      ("La mejor era…"). Atrapa toda fila o rótulo futuro.
- [ ] **El mono vigila que lo prometido se cumpla** (revisor de ajedrez,
      v1.9.2; causa B): lo que dice "faltan N", "Seguir con N más" o
      "Analizando n de N" tiene que ser igual a lo que después se analiza.
      Con una variante (960) en el mes falso. Atrapa toda exclusión futura
      de una cuenta.

- [ ] **Los OJO que se repiten suben solos** (revisor de UX, v1.10; causa
      E: Armar centrada a 1920 la marcaba `mirar` hace días y quedaba entre
      los OJO de siempre). Que `mirar` guarde los OJO de cada corrida y el
      resumen diga, por pantalla, los que llevan más de N corridas sin
      ítem en la hoja. Atrapa todo OJO que se volvió ruido de fondo.

- [ ] **Lo que se enfoca se activa con Enter, y lo que se ilumina se toca**
      (revisor de UX, v1.20; causas D y C: las tres mejores tenían Tab y
      Enter no hacía nada, y se iluminaban enteras con una sola palabra que
      respondía). Dos medidas más en `sinEstados` (`tira.mjs`): (a) a todo
      `[role=button]` que no sea un control nativo, con el foco, Enter tiene
      que cambiar algo de la página. **Apretarlo de verdad no sirve**: una
      fila del inicio abre la partida y saca al arnés de la pantalla que
      mide (se probó la noche de la v1.20). Camino posible: interceptar en
      captura el `keydown` sintético y ver si alguien llama
      `preventDefault`, o correr esa parte al final de cada pantalla y
      volver con el camino de `mirar`. (b) Si al pasar el mouse cambia el
      fondo de un ancestro más ancho que lo clickeable, clic en el centro de
      ese ancestro: si no pasa nada, OJO "el hover promete más de lo que se
      toca". Atrapan todo control armado con un span o un div y toda fila o
      tarjeta con tinte de hover, en cualquier pantalla.
- [ ] **Lo que estaba bajo el puntero no se corre por el clic** (revisor de
      UX, v1.20, segunda vuelta; causa A: las tres mejores bajan 21 px al
      probar la primera y el segundo clic cae en otra fila). En el
      recorrido de prendidos de `mirar` (y donde `sinEstados` clickee),
      después de cada clic medir si el clickeable que quedó bajo el puntero
      es el mismo y está en el mismo lugar. Atrapa toda lista o fila que se
      mueva bajo el mouse por lo que uno acaba de hacer.

Después de la cuarta, lo mantiene la revisión del domingo (`TAREA-NOCTURNA.md`,
paso 0).

## Registro

**El explorador de Aprender, v1.55 (19-dic, noche; revisor de ajedrez).** Con las 269 partidas reales de MewoneX: el tope de 24 medias jugadas se decía "ninguna partida siguió" en 241 nodos (causa B: la prueba usaba partidas de 3 jugadas), el título repetía la cuenta del nombre sin el filtro de `aperturaHastaAca` y decía "Variante normal" (causa B: cuenta reescrita en vez de reusada), y entraba una partida con ventaja (causa C: todas las de prueba arrancan de la inicial). Las tres prevenciones, en `npm test` esa misma noche.

**El explorador de Aprender, v1.55 (19-dic, noche; revisor de UX).** Dos tandas de variantes: en la primera, las cuatro de compu eran el celu reubicado (causa D), y en la segunda las capturas "de celu" salieron a 1366 porque la maqueta abrió la app ancha (causa C): el revisor lo vio y no eligió el celu con ellas. Prevención aplicada: `pantallas()` avisa si la captura sin sufijo no sale al ancho del celu. Faltaron el hover, el foco y el final de la rama en los estados (causas A y C): a Prevenciones pendientes, con lo de la carga que no salta.

**Lo que cambia solo, quieto: el momento crítico (19-dic, noche; prevención pendiente, tercer pedazo).** `mirar` juega las blancas de la partida falsa con `critico=si` y `__criticoSiempre` hasta que el motor sale del libro (jugada 14) y la caja se abre sola; `vigilarQuieto` mira mientras: 1 tanda, 0 OJO. Suma la captura `posicion-critico`, que pasa por las medidas de cada noche (era la mitad de "Lo que aparece solo se va con la jugada"). De paso: el falso de Posiciones solo contesta prefijos de su partida, así que una prueba de Posiciones arranca de la inicial y no de un FEN suelto (con uno suelto el motor no juega nunca y la medida no ve nada, que el arnés ya avisa).

**El momento crítico prendido en toda partida (18-dic, de día, v1.54; Juan).** Juan, al preguntar si saltaba siempre: en una partida que solo se juega *"no tiene mucho sentido"*. Causa D (criterio que faltaba): el pedido del 8-dic era practicar pensando en voz alta, y "en el medio solo se frena en los momentos críticos" venía de la propuesta, no de Juan; nadie preguntó si tenía que estar prendido siempre, y los dos revisores juzgaron el criterio y la caja, no cuándo corre → regla en `DISENO.md` §3 (lo que corta una partida para enseñar arranca apagado y se prende por partida), que el revisor de UX lee antes que nada. Atrapa la Pista automática, un aviso de tiempo, un "¿seguro?" y todo lo que interrumpa para enseñar.

**La hoja de Posiciones tapaba el tablero en cuanto creciera una fila (18-dic, de día, v1.54; revisor de UX).** La v1.27 llevó la regla "una hoja que cambia el tablero no lo tapa" a Posiciones solo como "si arranca abajo, sin velo", sin el tope de alto de la Partida, y con cuatro filas entraba de casualidad (causa A) → la misma cuenta que `verAjustes` en `verHojaPos`, y `hojaTapaTablero` en `MEDIDAS_POR_CAPTURA` de `tira.mjs`: toda hoja abierta sin velo ni colgada, con un tablero detrás, arranca 8 o más debajo de él salvo en su mínimo de 180. Atrapa toda hoja que crezca, en cada captura de `mirar` y en cada variante de `pantallas()`.

**Un dato nuevo de la partida, en todos los caminos que arman `R` (18-dic, noche, v1.53; revisor de ajedrez).** `clk` tenía que llegar a cinco lugares (tres de `analizarPartida`, `alParcial` y `RP`) y nada lo exigía → chequeo estático "todo objeto con reloj lleva clk". Atrapa todo camino nuevo que arme la partida sin el dato.

**"Trae X" contra el texto del PGN, en una tabla (18-dic, noche, con la v1.53).** La prevención pendiente del revisor de ajedrez de la v1.23.1 se hizo con el arreglo de la daily: una prueba que, para cada PGN de `pruebas/` y nueve armados (daily con y sin `%clk`, "-", sin TimeControl, "40/7200:3600", "0+1", `[%clk ::]`), compara el estado de Pensó con una cuenta sobre el texto crudo. Atrapa todo "trae reloj" o "no trae" que el código decida distinto de lo que dice el PGN.

**El momento crítico, segunda vuelta del revisor de ajedrez (18-dic, noche).** Tres cosas que se podían ver (causa B las tres): la Pista tocada durante la espera salía junto con la caja (la guarda se leyó donde se calculó y no justo antes de mostrar) → paso en `CLAUDE.md` (Construir); tres reglas y dos cortes de `momentoCritico` sobrevivían como mutantes (orden entre reglas, signo del mate, cortes) → regla en `revisor-ajedrez.md` (el orden, el signo y cada corte con su vecino, siempre); y `POS.criticos` no viajaba con la partida que sobrevive a salir → arreglado, y la prueba general a Prevenciones pendientes.

**El momento crítico, v1.52 (18-dic, noche).** El criterio se fijó primero con el revisor de ajedrez y la forma después, entre cuatro variantes; el revisor de UX eligió la C y vio que la B tapaba el tablero a 1366 y la D pisaba las coordenadas sin que la maqueta lo dijera (causa C: la medida del tablero tapado corre solo para las hojas) → a Prevenciones pendientes, con la regla del `mono` para la caja que tiene que irse al mover. Y una prueba vieja ("en una jugada de libro la fila de cuadritos no cambia de forma") prohíbe la palabra `enLibro` en todo el HTML: el nombre nuevo chocó y se llamó `deLibro`; la prueba mira un texto y no lo que protege, va con su limpieza a cuando se toque.

**Lo que cambia solo, quieto, segunda parte, segundo pedazo (18-dic, noche).** `vigilarQuieto` prendido en `mirar` también en Posiciones, desde que vuelve el toque de Juan (1…e5 con la Najdorf pedida) hasta que el motor contestó y el renglón de la apertura dijo que se salió: 1 tanda, 0 OJO. Es la zona donde va a caer el momento crítico (etapa en curso), que también aparece sin que Juan toque nada; cuando exista, se mide ahí mismo. El reloj de Posiciones todavía no existe ("Jugar con reloj", etapa 4): queda nombrado para cuando nazca.

**"Acá se te fue", v1.51 (17-dic, noche).** El revisor de UX eligió la D entre cuatro, pero las variantes de compu estaban incompletas: la B no mostraba su renglón a 1366 y la D quedaba detrás de la pestaña Resumen cerrada (causa A: no se miró que lo nuevo estuviera en cada tamaño). Prevención aplicada: `pantallas()` acepta `nuevo` (un selector o `v => selector`) y marca OJO en cada tamaño y estado donde no se ve; probado con las mismas variantes, marca justo esos casos. En la revisión final, dos cosas que se podían ver: el banderín pegado a la tarjeta a 1280 y 1366, y tocar "Se te fue en…" en el celu dejaba la tarjeta fuera de la vista (causa A las dos; quedaron como prevenciones pendientes: una partida perdida en `mirar` y la regla del `mono`).

**Lo que cambia solo, quieto, segunda parte, primer pedazo (17-dic, noche).** `vigilarQuieto` prendido en `mirar` también mientras se completan solas las jugadas encadenadas de la variante y mientras la barra pasa de en vivo a firme, con un solo `ojosQuieto` que imprime igual en los tres lugares (y el mes). La primera corrida dio **0 tandas** en la barra: la medida se prendía dos cuadros después del toque y una animación la seguía corriendo hasta que se leía, así que no midió nada y no lo decía. Dos cosas: `leerQuieto` compara al final lo que quedó sin comparar por una animación, y una medida que no vio ningún cambio ahora es OJO ("la medida llegó tarde"). Contra la causa: atrapa toda medida de secuencia que se prenda tarde, en cualquier lugar donde se use. Falta el aviso de instalar, la nube, los "faltan N", el reloj y el dictado de Posiciones y el encadenar con flecha en toda zona fija.

**Jugar la mejor con un toque, v1.50 (16-dic, noche).** Siete variantes en dos tandas (la primera, ninguna: ver arriba). En la revisión final, el cuadrito Mejor inerte seguía con puntero, hover y Tab, cuando desde ahora inerte quiere decir que no hace nada (causa G: cambió la función y no se repasaron sus estilos) → arreglado (`cursor: default`, el hover con `:not(.inerte)`, `aria-disabled`) y la medida general a pendientes. Lo vio `mirar` y no el revisor: el ▸ en el texto hacía que la partida a medias y la terminada dijeran distinto, y la flecha diagonal no es un ícono universal en la compu → el ▸ pasó a CSS y la compu dice "↗ Flecha".

**Las variantes de "jugar la mejor", primera tanda (16-dic, noche).** El revisor de UX no eligió ninguna de cuatro. Dos (el cuadrito con un botoncito en la esquina, la pastilla en el valor) repetían la "chinche en la esquina" descartada en la v0.117 (causas E/F: lo descartado estaba en el traspaso y no se buscó) → paso en `CLAUDE.md` (Decidir la forma): grepear el traspaso por el id del componente antes de dibujar. La de la tarjeta se dibujó en la única jugada donde sale "La mejor era" (causa A) y la pastilla llevaba el borde de "elegido" (causa D) → dos medidas a pendientes.

**El mono saltó 11 de 30 por una regla vieja (16-dic, noche).** "No cuadra: el progreso de la partida y las jugadas prendidas" decía "Analizando 26 de 36 contra 36 de 36". No era la app: desde la v1.43 las jugadas pendientes de la tira también llevan `data-i` (se tocan para ver su tablero), y la regla usaba `data-i` como marca de "prendida" (causa B: una marca que pasó a decir otra cosa y nadie buscó quién la leía; la v1.43 no corrió la tanda larga del mono). Se vio igual con la v1.43 y la v1.48, nunca con algo roto en la pantalla. Arreglado: la regla cuenta las que no son `.pend`. Prevención contra la causa: al cambiar qué lleva un atributo o una clase de la app, grepear `pruebas/` por ese atributo; va como paso en `CLAUDE.md` (Construir).

**Lo que cambia solo, quieto, primera parte (16-dic, noche).** Prevención pendiente del revisor de rumbo (12-dic; causa A tres veces en una semana, y cada medida miraba solo su zona). `vigilarQuieto(pg)` y `leerQuieto(pg)` en `tira.mjs`: un `MutationObserver` sobre todo el documento que, después de cada tanda de cambios (dos cuadros quietos, sin animaciones corriendo), compara la caja de todo lo que está a la vista con la anterior, y marca OJO si algo que no es lo que cambió se corre más de 4 px o si un texto que cambió salta más de 24 px; de lo que se corre junto nombra el de más afuera. No sabe de ninguna pantalla. Prendido en la última partida sola (`ultima.mjs`, pausado mientras cambia el ancho) y en el análisis del mes de varias partidas (`mirar`). Se probó contra un renglón que se alarga a propósito arriba de la lista: marca la tarjeta del mes y la lista. Hoy, 0 OJO en las dos. Atrapa todo lo que se actualice solo donde se prenda; lo que falta prender, en su segunda parte.

**El reloj y la profundidad para el profe, v1.48 (14-dic, de día).** Dos cosas que se podían ver, del revisor de ajedrez (ok con dos arreglos). El paréntesis "las jugadas dudosas, a 18" del barrido, con las cifras del mismo texto a 13 (causa B: se probó que la frase saliera bien armada, no que fuera cierta frente a las cifras que rotula) → regla en `revisor-ajedrez.md` y en `CLAUDE.md` ("Construir"): un rótulo de procedencia se coteja con de dónde salen sus cifras, en cada rama. Atrapa cualquier rótulo escrito aparte de lo que rotula. Y "18…Kg8 se jugó con 1 segundo" en `PROFE.md`, que se leía como apuro cuando tardó 57 s (causa A: un renglón sumado a un ejemplo sin cotejarlo con el comentario del mismo ejemplo; la regla de la v1.38 ya existía y se escapó: no se suma otra). Y una del arnés, que no vio nadie: el ejemplo de la v1.47 se escribió del lado de Santico26 porque `abrirApp` entra con el nombre de las blancas; lo vio el profe. Un ejemplo para otro lector se arma ahora fuera del arnés, con el usuario real de la partida (`TRASPASO.md`, v1.48).

**Copiar para el profe en la Partida, v1.47 (13-dic, de día).** El revisor de UX eligió entre cuatro lugares y marcó tres cosas de las variantes. La D (en la hoja de la tuerca) no podía ganar: la hoja es "cómo se ve" y copiar se lleva la partida afuera; la regla del alcance existía (v1.6) y no se aplicó al dibujar (causa D). Arreglado: `CLAUDE.md`, "Decidir la forma", pide escribir el alcance de la zona antes de dibujar cada variante del lugar y descartar la que no coincide; atrapa toda variante nacida de "esconderlo en lo que ya existe". Las otras dos (el redondo que salió elipse, causa B; el botón tapado al pie de un panel con scroll propio, causa A) son medidas de código y quedan en Prevenciones pendientes.
El revisor de ajedrez pidió corregir el texto dos veces, todo código nuevo: el "Tardé" en primera persona sin saber el color (causa A: la prueba sin color iba sin tiempos; arreglado con un caso sin color y con reloj que exige ningún "Tardé"), la cabecera FEN copiada cruda (causa B; arreglado: la prueba vuelve a leer el PGN del texto con chess.js desde un FEN sucio y exige el mismo arranque y las mismas jugadas, para todo texto que arme un PGN), el color cambiado a mitad y el "Yo" de un PGN de la app pegado (causas A/F y B; casos de unidad por origen de la partida), y dos frases de `PROFE.md` sobre categorías y el reloj que no cotejaban todas las ramas (causa B/D; arreglado: regla en su archivo y en `CLAUDE.md`, "Construir": toda frase para otro lector que resume un criterio se prueba contra cada rama de la función que lo decide). Atrapa toda paráfrasis de un criterio del análisis.

**Las tres mejores quietas, v1.46.1 frenada (12-dic, noche).** Para que la lista no bajara 18 px en la compu, las dos tarjetas reservaban lo mismo, y el revisor de UX frenó: el veredicto quedaba con un renglón que nunca se llena, visible en toda jugada (causa E: lo vi y lo acepté como costo de un ajuste, con la forma nueva ofrecida en el propio ítem; y D: no estaba escrito que una reserva imposible de llenar es un hueco por construcción). Se volvió atrás y el ítem pasa a ser el lavado de la tarjeta con variantes. Prevención: la regla en `CLAUDE.md` (Construir) y dos medidas a pendientes (la reserva que no se llena, el número repetido en una tarjeta).

**Las notas para el profe, v1.46 (12-dic, noche).** Los dos revisores pidieron corregir, todo de código nuevo. Del de UX, causa A tres veces: (1) no se podía parar el análisis de Copiar (en Posiciones no se ve Parar, y el segundo toque no contestaba): se miró el rótulo y no qué pasa al tocar otra vez → aviso con Parar en el segundo toque y en Analizar; la medida general, a pendientes. (2) "Copiado" igual con el motor y sin él: el desenlace tenía dos salidas y se miró una → "Copiado sin el motor", y la regla en `CLAUDE.md` (Construir): un final que puede salir distinto lleva su rótulo, y se mira cada uno. (3) El botón cambiaba de ancho en cada paso: se midieron tres rótulos fijos y no la secuencia → cifras de ancho fijo y piso de ancho; la medida general, a pendientes. Del de ajedrez, causa B dos veces y A una: (4) un mate distinto del elegido salía "la mejor era…" y la de libro también: se recalculó "la mejor" con `f.mejor` en vez de la categoría, y la prueba armaba filas a mano → la frase sale de la categoría, y una prueba pasa `motorDeLaFila` por todas las filas de verdad de `frases-motor.json` con el libro (atrapa todo desacuerdo entre categoría y frase). (5) La rama "es mate" no corría nunca (lo esperado se inventó) → `f.remate`, en la misma prueba. (6) El ejemplo de `PROFE.md` con cifras inventadas y contradiciendo su renglón de apertura → cifras del motor del repo, y la regla en `CLAUDE.md`: un ejemplo para otro lector sale de correr el motor y se coteja con el resto del ejemplo.

**El dato más largo de todo texto variable, no solo los nombres (12-dic, noche).** Prevención pendiente de la tanda del Mes (v1.31, causa A: "10 min (40)" se miró con contadores de una cifra, y la pasada de `largos.mjs` solo agrandaba los nombres). `largos.mjs` suma una tercera pasada que abre la app con todos los extremos a la vez: los nombres de 25 letras, la apertura de nombre más largo del libro ya traducida (buscada en `aperturas.json` con `aperturaEs` y su camino más corto dentro del libro, no escrita a mano: si el libro o la traducción cambian, sigue siendo la más larga; hoy "Gambito vienés, con defensa Max Lange: gambito Hamppe-Allgaier"), la cadencia de nombre más largo de chess.com ("45 | 45"), una jugada pensada 12 minutos, el mes más largo (septiembre) y 120 partidas, para que todo contador llegue a tres cifras; y barre la Partida, el inicio y el Mes a 386 y en cada `COMPU` con las mismas medidas (corte sin "…", tinta afuera, de costado, el registro por captura). `partidaFalsa` acepta `pgn` y `mes` para eso; las capturas no cambian. Y avisa si la lista no llegó a las 120 filas, para que la pasada no dé verde sin haber medido. En la primera corrida no encontró nada nuevo: solo lo que la pasada de nombres ya marcaba. Atrapa todo dato nuevo que crezca en cualquier pantalla de las tres.

**La nota de cada jugada, v1.45 (11-dic, noche).** El revisor de UX pidió corregir cinco cosas de la A ya construida. (1) Abrir una nota vieja mientras se dictaba dejaba el micrófono grabando a ciegas: A (los estados se miraron de a uno y no cruzados) → abrir una vieja para el dictado; la tabla cruzada, a pendientes. (2) En la compu el clic en una jugada con nota repetía en la caja lo que la planilla ya mostraba: B (se decidió que la nota vive en la planilla y se heredó entero el gesto del celu) → en la compu el clic no abre nada; la medida general, a pendientes. (3) Una nota larga se iba bajo el pliegue mientras se dictaba: A (se probaron dos renglones) → la caja con tope y que se corre sola. (4) La N no estaba en la ayuda de `?`: F (§1.12 sin medida) → el renglón, y la prueba a pendientes. (5) El aviso "Sin micrófono" tapa las letras del tablero en la compu: C → a pendientes. Además, mía: `mirar` tocaba todo prendible, también detrás del velo de una hoja abierta, y la corrida se colgaba con Nota (G: el arnés suponía que todo prendible a la vista se puede tocar) → solo los que `elementFromPoint` alcanza; atrapa cualquier prendible nuevo en una pantalla con hojas.

**Todo tramo de ancho, no solo el del ítem (11-dic, noche).** Prevención pendiente de la tanda del Mes (v1.31, causa B: se arregló 1920 y de 1110 a 1699 seguía centrado, porque el vacío a los costados se medía solo en los monitores del ítem). `tramosDeAncho()` en `tira.mjs` lee los cortes de `@media` de todo `src/*.css` de 1000 para arriba y devuelve cada corte a los dos lados y el medio de cada tramo (hoy 999, 1000, 1350, 1699, 1700 y 1810); `mirar` mide `vacioALosCostados` en cada uno, en cada pantalla de la pasada de monitores, con la misma vara que en 1366 y 1920 (ni el Mes ni donde el tablero toma el alto). No nombra ningún corte: uno nuevo en el CSS entra solo. En la primera corrida encontró uno que ya estaba: Posiciones y Armar a 999 son la columna del celu centrada, con 26 a 30 % vacío a cada lado (a Relleno). Atrapa toda pantalla que quede centrada o topada en un tramo que ningún monitor de `COMPU` pisa.

**La última partida, sin pedirla, v1.44 (10-dic, noche).** El revisor de UX frenó dos veces. (1) Las cuatro variantes se dibujaron con el mes de prueba de una partida, donde no hay botón del mes ni Estadísticas que se escondan, y así no se veía que la A (la que estaba escrita) rearmaba la zona bajo el dedo al arrancar y al terminar: A (un solo estado de los datos; todas las capturas del inicio en el celu son de un mes de una partida) → `partidaFalsa({ cuantas })` arma un mes de N partidas con rivales de largo variado, y `ultima.mjs` corre con cuatro y mide la fila y el botón del mes al arrancar y al terminar. Atrapa todo lo que dependa de la lista (botón, tarjeta, saltos) en las maquetas que lo pidan. (2) Con la C, al terminar la primera del mes aparecía Estadísticas y empujaba la fila 81 px; `ultima.mjs` lo marcó en la pasada de `mirar` pero se midió solo después de mandar las capturas: A (se miraron las capturas antes que la salida del arnés) → la medida espera la pantalla quieta, y lo general (todo lo que arranca o termina solo, medido asentado) va a pendientes. (3) La barra de la compu caía a la altura del texto: D (se confió en el comentario "al pie de su celda" y nadie midió dónde cae ese pie) → `ultima.mjs` mide pie contra pie a 1366 y 412; atrapa toda marca "al pie de" cuya referencia sea la caja de otro elemento en esa fila.

**Un aire que dependía de algo que se esconde (10-dic, noche).** Prevención pendiente de la tanda del Mes (v1.31, causa A): al esconder `#capMes` el plegable quedó a 0 px de los selects, y `espacios` lo decía entre los `pegados`, sin OJO y perdido entre cientos de renglones. `pegadosACero` en `tira.mjs`, en el registro de medidas por captura (toda la página, en cada captura de `mirar`, `largos` y `pantallas()`) y dentro de todo `espacios()`: dos hermanos bloque uno encima del otro a menos de medio píxel, con un control o dibujo en alguno, ninguno con caja propia (fondo, borde, sombra) y que no sean de una misma serie ni de un mismo control. La primera corrida sobre toda la app dio 89 capturas de ruido (el título en dos renglones, las pestañas sobre su panel, las columnas de la grilla) y se ajustó contra la causa, no contra cada caso: hace falta un control o dibujo en alguno, ninguno con caja propia, ninguno un renglón de texto y un padre que no sea grilla. Con eso da {} en toda la app. Probada con el caso de vuelta (`#capMes` escondido sin su regla: "div.fila ~ details.quemide"). Atrapa todo aire que dependía de algo que se esconde o se muda, en cualquier pantalla.

**Lo que falta no sale en ninguna captura (9-dic, día).** Juan jugó una partida entera contra el motor en Posiciones y encontró cuatro faltas que no estaban en la hoja: abandonar, navegar las jugadas sin deshacer, que la partida sobreviva a salir y que recargar deje en la misma pantalla. B (Posiciones nació como ejercicio del profe, donde Deshacer alcanza; cuando Posición inicial la volvió partida entera, se la siguió revisando como ejercicio) y C (`mirar` y `mono` levantan la app de cero y nunca recargan ni salen a mitad de partida); de fondo, todos los revisores juzgan lo que está en la pantalla, y lo básico no lo pide nadie porque se da por hecho. → la lista de lo básico en `NORTE.md`, la regla en `CLAUDE.md` ("Decidir la forma": un módulo que cambia para qué sirve se repasa contra ella) y dos pendientes: la pasada única de cada módulo y `mono` que recarga. Se descartó una pasada semanal de uso de punta a punta: cara, y repetiría lo mismo. Atrapa lo que falte en cualquier módulo que nazca o cambie de uso.

**El mono "no para" en falso (9-dic, noche, tanda larga del miércoles).** Saltó una vez en 30 con la máquina cargada (corrían `mirar` y el revisor de código) y no se repitió en tres corridas con la semilla. La causa era del arnés: al cerrar miraba una sola vez si Parar estaba a la vista, y un "Analizar el mes" tocado justo antes todavía no había arrancado; nadie lo paraba y a los 15 s seguía. C (la regla suponía que lo tocado ya arrancó) → el cierre toca Parar la primera vez que aparece y pide 2 s seguidos sin Parar; si reaparece después de tocarlo, no se toca de nuevo y la regla salta como antes. Atrapa todo arranque tardío del cierre, con cualquier botón que lance trabajo, sin tapar un Parar que no para.

**La v1.39, abrir desde el Compartir (9-dic, noche).** El revisor de UX vio un estado sin probar: la app instalada pero abierta en una pestaña de Chrome volvía a ofrecer instalarla. A (se miró con dedo y sin dedo, instalada y no, pero no la combinación de todos los días) → `ofreceInstalar` sale como función sola y `npm test` prueba su tabla entera; la regla, contra la causa: lo que se muestra según el entorno (dedo, hover, modo instalada, lo que venga) se prueba con la tabla de todas las condiciones cruzadas, no de a una. Va como paso en `CLAUDE.md` (Construir).

**Un rótulo, un sentido por captura (9-dic, noche).** Prevención pendiente de la v1.31 (causa F, repetida unas ocho veces: se renombra midiendo un lugar y no se lee dónde más vive la palabra). `rotulosDobles` en `tira.mjs`, en el registro de medidas por captura: junta los rótulos a la vista (una a tres palabras comunes sin cifras: `.et`, `th`, `dt`, renglones chicos), el número que los acompaña (el `th`, el de su columna; los demás, el de su padre), le da una clase (porcentaje y cuenta juntos, tiempo, evaluación con signo, decimal) y dice OJO si la misma palabra lleva dos clases en la misma captura. Probada con el caso de la v1.31 armado a mano ("Pérdida" 0,42 en un cuadro y −1,8 en la tarjeta): da OJO. En la primera corrida dio dos falsos, y se ajustó contra la causa y no contra el caso: un nombre de usuario no es un rótulo (palabras comunes, sin mayúsculas al medio), y "Malas 5" con "Malas 12 %" es el mismo sentido. Atrapa todo rótulo que se repita con otro sentido en cualquier pantalla, también en `largos.mjs` y en cada variante de `pantallas()`.

**La Pista, v1.38 (8-dic, noche).** El revisor de UX vio dos cosas que se podían ver. (1) La variante B de la maqueta salió con dos "Pista" y la fila partida, y `pantallas()` dio "medidas limpias": C (medía empuje, pegados y lo que queda fuera, no un control repetido ni una fila que pasa de renglón) → `filasDeBotones` en `tira.mjs`, contra la línea base en cada variante, estado y ancho; atrapa todo control duplicado y toda fila que se parte según el ancho o el texto de un estado. Probada con la B: da OJO. (2) Lo ya escrito en `src/` partía la fila al pasar a "La jugada" (Analizar caía abajo, 56 px de salto): A (se miró el rótulo corto, no el largo, ni 386) → `mirar` toca la Pista en sus dos escalones a 412 y 386 y dice OJO si algo se mueve. Pendiente lo general: todo botón que cambia de rótulo (Prevenciones pendientes). Y el revisor de ajedrez, dos B y una A: (3) "Pista: coronar torre", cuando Posiciones corona siempre a dama (en Saavedra, seguirla era ahogado) → la pista busca entre lo que Juan puede jugar, una prueba pasa cada sugerencia por la conversión del toque, y una regla en `revisor-ajedrez.md`; atrapa toda sugerencia futura que nombre algo que la interfaz no deja hacer. (4) `{con pista}` guardado por número de jugada caía en otra línea tras deshacer más atrás → por arranque y jugadas, con la prueba de esa rama, y la regla en su archivo; atrapa toda marca futura guardada por número. (5) El ejemplo de `PROFE.md` con una pista después del mate → la misma regla: un renglón nuevo se coteja con su ejemplo. Y en la segunda vuelta del de UX, A: (6) con la pista que retoma, la punta verde caía sobre la azul de la jugada del motor; se midió que nada se moviera y no que dos marcas se taparan → `flechasEncimadas` en el registro de medidas por captura (cada flecha de `dibujar` lleva `data-flecha`); atrapa la jugada contra la mejor, la probada contra la mejor y toda flecha nueva, en toda pantalla. (7) Posiciones sin atajos (B, §1.12 no se recorrió cuando entró Deshacer) → a Relleno, y su prevención a pendientes.

**El registro de medidas por captura, segunda parte (8-dic, noche).** Prevención pendiente del 6-dic: las medidas de `MEDIDAS_POR_CAPTURA` corren también en `largos.mjs` y en `pantallas()` (contra su línea base). Atrapa toda medida del registro en los estados que solo esas dos pasadas arman (nombres de 25 letras, la barra vertical de fábrica, cada variante). En la primera corrida no trajo nada nuevo: repitió lo del aviso sobre los botones de la Partida a 1366 y 1920, ya en Relleno.

**Mis posiciones sin variantes, y por qué (8-dic, con Juan).** Juan preguntó por qué la entrada (la D) no ganó de entrada en la v1.36. B, por segunda vez: la v1.1 (Posiciones, de día) salió sin variantes porque "el ítem hablaba de lo que hace y no de cómo se ve", y la prevención se escribió en `TAREA-NOCTURNA.md` y en `revisor-ux.md`, que las sesiones de día no leen hasta que el revisor mira lo ya hecho; y el disparador era "pantalla nueva", así que una lista sumada a un menú existente no lo prendía, ni de día ni de noche (v1.32 y v1.34, nocturnas, sumaron renglones sin variantes). Además E: la alternativa estaba anotada ("Lavado de cara: Posiciones vacía") y se pateó sin mostrarla. Una auditoría de las 272 versiones lo midió: los lavados de cara salen con variantes y las funciones nuevas no. Prevención contra la causa: las reglas de quien programa se mudan a `CLAUDE.md` ("Cómo trabaja quien programa"), que lee toda sesión, con el disparador nuevo "algo nuevo que necesita un lugar" (variantes del lugar, una que lo haga pantalla propia y una que resuelva lo abierto de la hoja sobre esa pantalla); `revisor-ux.md` no aprueba algo nuevo ubicado en una pantalla existente sin variantes del lugar; el revisor de rumbo vigila que ninguna regla de quien programa viva solo en la tarea; y lo pensado queda escrito, exigido por `estaticos`: `- **Decisiones**:` en cada entrada de versión del traspaso y `Diseño:` en el commit que sube la versión, donde "sin variantes" pasa solo con comportamiento, ajuste o texto. De la auditoría salieron dos lavados a Relleno (la partida de Posiciones después de las sumas, y el aviso de un toque en el celu, sumado al ítem de la compu).

**Mis posiciones como entrada, v1.37 (7-dic, día).** El revisor de UX frenó dos cosas, y esta vez se esperó antes de subir. (1) Con el mes analizándose, el renglón del estado y su barra caían sobre la cabecera de la pantalla nueva: F (la regla "en Posiciones no se ve `#zonaEstado`" vivía atada a cada pantalla por su clase, `enPosicion` y `enArmar`, y la nueva no la heredó) y C (la captura lo mostraba, pero nada medía texto sobre texto) → `textoPisado` en `MEDIDAS_POR_CAPTURA` de `tira.mjs`: todo renglón de texto o `.barra` que se cruza con otro renglón sin nada opaco entre los dos, en cada captura de `mirar`, sin nombrar zonas; probada con el caso de vuelta. (2) La partida de un link guardado salía dos veces, en "Seguís jugando" y en la lista: A (la entrada se fotografiaba solo sin jugadas, y en el celu ese estado no existía) → `mirar` saca `posiciones-sigue` con la partida a medias; lo general, que lo que una pantalla muestra según un estado se fotografía prendido y apagado, queda escrito en ese bloque.

**Mis posiciones, v1.36.1 (7-dic, día).** La v1.36 salió antes de que terminaran los revisores (el gancho de cierre pidió subir) y los dos frenaron cosas. Del de ajedrez, causa B dos veces: (1) cambiar de color y dar mate con el otro anotaba "Con blancas · Ganaste", porque la guarda del color de la v1.32 vivía adentro de `objetivoAjeno`, atada al objetivo, y el dato nuevo (el resultado sin objetivo) no pasaba por ahí; la prueba no cruzó con/sin objetivo × color igual/ajeno/cambiado × Otra vez · `colorAjeno` sale suelta y todo lo que se guarde de un final pasa por `anotacionMis`, probada con el producto entero contra literales; atrapa cualquier dato que se saque de un final después (estadísticas de Posiciones, el texto para el profe sin objetivo). (2) La prueba del guardado buscaba texto en `src/` y daba verde con la guarda mal puesta (la regla de la v1.23.1) · reemplazada por la de comportamiento; regla en `revisor-ajedrez.md`. Del de UX, causas A y C: con 13 guardadas el menú de la compu (columna flexible con alto tope) aplastaba Otra vez y compañía a 2 px, y `mirar` abría 9 links, que todavía entraban · `mirar` abre 16 más antes de `posicion-nueva` y `posicion-menu` (toda lista que crece se fotografía con muchas), y `aplastados`, que ya corría en cada captura, lo atrapa con la lista larga. Y causa D: el tablerito de 32 en la compu no se leía (casillas de 4 px) · `tableritos` en el registro de `tira.mjs`: todo tablero dibujado con casillas de menos de 6 px, en cualquier captura (atrapa las miniaturas de Práctica y Lecciones). De paso, `dedo` (§1.12) dejó de contar el alto que viene de un dibujo: un botón de 44 por su ícono de 20 sigue contando.

**La variedad del motor, v1.35 (7-dic, día).** Antes de escribirla, medir cuánto variaba el motor destapó que el nivel 8 de Posiciones cambiaba de jugada ante la misma posición solo por lo que quedaba en la memoria de la búsqueda anterior (sin `ucinewgame` desde la v1.1): D (nadie había escrito que una búsqueda del motor que juega tiene que dar lo mismo ante lo mismo) y C (ninguna prueba pedía la misma jugada dos veces) → toda búsqueda de `MOTOR_POS` limpia la memoria, y una prueba mira cada llamada a `MOTOR_POS.analizar` del pedazo: atrapa también la que se sume (la Pista). Y la primera versión de la fila decía "sin variedad" en el texto del profe en el nivel 4, donde el motor varía igual (lo vio el revisor de ajedrez; B: el ítem decía "no|poca|mucha" y se escribió la frase para los tres sin mirar dónde actúa) → la frase y la hoja dicen dónde actúa, con prueba por estado. El revisor de UX levantó dos más: el botón que abre la hoja seguía diciendo "Nivel y color" desde la v1.25 (F: se renombró la hoja y no el botón, que en la compu es lo único que nombra el menú) → `estaticos` exige que todo botón con `aria-controls` hacia un diálogo lleve en `aria-label` y `title` el título de ese diálogo (probado con el caso de vuelta); y el grupo de pastillas se llamaba "VariedadCuenta solo en el nivel 8", sin actualizarse (G: `pastillasDe` daba por hecho que el rótulo era solo texto) → `nombresPegados` en `tira.mjs`, en el registro de medidas por captura: en todo diálogo abierto, un nombre accesible con una minúscula pegada a una mayúscula (probado con el `pastillasDe` viejo).

**La v1.34 (7-dic, noche).** El revisor de ajedrez frenó la apertura del link con cuatro cosas de código nuevo, todas causa B (se probó el caso que se pensó): (1) un FEN con "-" donde el libro tiene un al paso que se puede comer daba una candidata ilegal y el motor quedaba colgado → las candidatas se filtran por las legales de la posición de verdad, y una prueba recorre todo al paso del libro escrito de las dos maneras (atrapa cualquier diferencia entre el libro y el FEN: enroques, al paso); (2) la línea que transpone a la apertura la abandonaba → prueba con línea × apertura (sigue el libro, transpone, sale del libro, Juan se aparta); (3) "el motor salió" con una jugada de Juan tras cambiar de color → la frase es impersonal; (4) tres cosas falsas en `PROFE.md` (la Londres en tres, un ejemplo, "todavía no se puede" con lo que ya se puede) → una prueba coteja todo nombre de `PROFE.md` y toda lista con el libro, y que "lo que no se puede" no nombre un parámetro que la app lee. Y el revisor de UX: el renglón pasaba de uno a dos renglones entre jugadas y bajaba Deshacer 20 px (A: se miraron los dos estados y no el paso de uno al otro; el alto 20 contra 40 salía en el resumen sin OJO) → dos renglones reservados, y `mirar` mide que los botones y el tablero de Posiciones no se muevan entre jugadas de Juan (atrapa todo texto de la pantalla que cambie de largo entre jugadas: el objetivo, la pista, un aviso). Y uno mío: la pasada del tablero de la hoja en `mirar` iba a un puerto fijo y en la nube cortaba la corrida antes del resumen (C: se probó en la compu de Juan, donde ese puerto respondía) → usa el de la app. De la prevención del registro de medidas: las tres del tablero de la hoja corrieron en toda la app y dieron {}; `costado` marcó la tira de jugadas de Posiciones, que se desliza a propósito, y aprendió a reconocer toda tira así (un renglón, sin barra), no ese id.

**El tablero de la hoja (7-dic, día).** Dos. (1) El chequeo de ayer reconocía solo títulos en negrita, y un ítem de Relleno seguía diciendo que "Armar una posición a mano" (hecho en la v1.4, sin negrita) era lo que seguía en la etapa 4 (C: el chequeo no tenía el caso) → `estaticos` lee la hoja con `leer-hoja.js`, que reconoce también los títulos sin negrita, el mismo lector del tablero. (2) En el tablero nuevo, los títulos de las tarjetas quedaron con 0 de alto en una columna flexible; se vio en la captura y no en la medida (C: `recortados` mira solo lo que no entra de costado) → `aplastados()` en `tira.mjs`, todo texto visible cuya caja mide menos que un renglón; la usa `mirar` en el tablero, y sirve para cualquier pantalla de la app. (3 y 4, revisor de UX sobre el tablero) La hoja del detalle se estiraba hasta arriba con poco texto (A: la medida miraba que no cortara, no que sobrara) → `hojaDeMas()`; y a 1366 los filtros quedaban fuera del alcance del mouse en una fila con la barra escondida (C: se medía el scroll de la página, no el de una caja) → `trabados()`. Las dos en `tira.mjs`, generales.

**La hoja nombraba lo hecho (6-dic, día).** Juan preguntó por la hoja y salieron dos menciones de ítems ya hechos: "«Saca»…" en la tanda de la tarjeta (tachado en Arreglos por la v1.32) y "«Sin reloj»…" en Sueltos (hecho en la v1.23.1; el rumbo del 5-dic tocó ese renglón y no lo vio). F: un ítem vive en su lugar y se lo nombra por su título en otro (tandas, Sueltos, la compu, "Lo que ya estaba"), y se tachaba solo donde vive → `estaticos` falla con toda mención abierta que sea el título de un ítem tachado (acá o en lo hecho) sin decir al lado que se hizo, con toda mención de una lista de ítems que no apunta a ninguno, y con un Estado cuyo "sigue" no es el primero abierto de la etapa. Atrapa cualquier lista nueva que nombre ítems y cualquier ítem que se renombre, no solo estas dos.

**La planilla en la notebook, v1.33.2 (6-dic, noche).** El revisor de UX vio que con el piso nuevo la lista todavía se pasaba 13 px a 1366×657, la notebook con el navegador; el barrido de "pasa del pie" de `largos.mjs` arrancaba en 720 y sin 1280, aunque `mirar` ya medía 657 en otro lado (A: cada barrido elegía su alto mínimo) → `ALTOS_COMPU` en `tira.mjs`, una sola lista de altos desde 657, que usa el barrido (con 1280 sumado). Atrapa cualquier forma del panel o pantalla que entra a 720 y no en la notebook; los barridos que vengan la importan. Pendiente chico: que el `sobra657` de `mirar` la use también.

**La pasada del revisor de ajedrez sobre MewoneX (6-dic, domingo).** Cinco errores que ya estaban, en 829 tarjetas de las 14 partidas de diciembre: la frase de pérdida que nombra una pieza que al rival no le conviene comer (D y C: la regla "toda frase de material sobrevive a la respuesta" se aplicó solo al cambio de un peón y al desempate por valor; si el motor no come, nada juega la captura nombrada), "Atrapa" con una tapada (D y B: `seComeAlQueAtrapa` pensó una sola salida), "pasado" de un peón que se pierde (B y F: la guarda `cuelga` de la v0.163 no llegó a "pasado", que tampoco lleva `de`), ataque doble y "Atrapa" sobre la misma torre (D: la regla de lo repetido compara `sq` exactos) y "se llevaba" lo que la jugada también se llevó (B: "lo mismo se compara por material" no llegó a la alternativa) → los cinco a Arreglos y sus prevenciones a pendientes (son código en `frases-motor` y en la prueba al azar; no entraron en la noche).

**El texto para el profe, v1.33.1 (6-dic, noche).** `nivel=2.5` en el link dejaba al motor sin jugar desde la v1.1 (C y D: el link se probó siempre bien formado o sin el parámetro) → `nivelDelLink` y una prueba con una tabla de valores raros para cada parámetro del link (nivel, objetivo, fen), con lo esperado como literal; y `npm test` exige que todo parámetro que la app lee esté en `PROFE.md`. Atrapa cualquier parámetro nuevo (apertura, variedad) que entre sin normalizar o sin explicarle al profe.

**Prevención de la v1.19, aplicada el 6-dic (noche).** `pantallas()` fotografía cada variante en todos sus estados: recibe `estados: [{ clave, antes, despues }]` (`antes` y `despues` en Node, con `pg`), saca cada variante en cada estado y en cada tamaño con su línea base propia, y vuelve a llevar la app al estado al cambiar de ventana. Era la medida general de la causa A, que salió once veces en la semana (revisor de rumbo, 5-dic). Atrapa toda tanda de cualquier pantalla: el estado que no se dibuja es el que no se pide, y ahora se pide en una línea. El paso 3 de `TAREA-NOCTURNA.md` lo pide.

**v1.32.1, la tanda de Limpieza de código (5-dic, día).** Dos que ya estaban, encontrados al hacerla. `juntar` se negaba a juntar en cuanto se sumaba un pedazo a `ORDEN`: el chequeo del último commit lo armaba con el `ORDEN` nuevo (C: la guarda del 25-nov se probó editando y con espacios en la ruta, nunca sumando un pedazo) → el commit se arma con su propio `ORDEN` (`HEAD:juntar.mjs`): vale para sumar, sacar o mover cualquier pedazo. El primer arreglo (contar como vacío el que faltaba) atrapaba solo el caso que lo destapó, y lo marcó el revisor de código (B, la regla de escribir contra la causa). Y `espejar` de `tira.mjs` no entraba en reglas anidadas, que la tanda estrenó en `estilos-compu.css` (G: el andamio conocía @media y nada más) → recorre toda regla con hijas, sea cual sea la hoja, y las escribe adentro de la de afuera.

**v1.32, el objetivo en el link y «Saca» (5-dic, noche).** El revisor de
ajedrez encontró que con el color cambiado el veredicto juzgaba al otro lado
("Lo lograste" ganando con negras un objetivo de blancas) y que "Lo mide el
motor…" se colaba en el texto del profe (B: la regla de la v1.28, "lo
cambiable a mitad no se afirma de toda la partida" y "un texto para otro
lector, en todo estado", no se pasó al dato nuevo) → prueba del producto de
estados (color igual, cambiado antes y a mitad, por cada estado de la
medida) en `npm test`, que atrapa cualquier dato nuevo del link o medida
asincrónica. Y que "defendida" mentía con el rey como único defensor y una
torre detrás de la dama (C, D) y que Qxf7+ decía "Pierde material… Lleva tu
dama a f7, donde queda defendida" (F): arreglados en la versión; las dos
medidas (`enPeligro` al azar, frase contra frase), a pendientes. El de
UX: la tarjeta del final quedaba debajo de la barra de abajo a 386 con los
textos de dos o tres renglones (C, A, F: la captura lo mostraba y no se la
recorrió entera), "Lo lograste" repetía "Ganaste", las tablas logradas sin
la marca de cumplido y el título que contradecía a la tarjeta con el color
cambiado y vuelto → textos de un renglón con una prueba que lo exige en
todo estado; las dos medidas de `mirar` (nada debajo de un fijo, el color
del desenlace), a pendientes. Segunda vuelta de los dos: el texto del color
ajeno, acortado, perdió qué objetivo era (B/F: se midió el largo y no el
contenido) → prueba que exige ganar o tablas en el renglón donde el título
no lo nombra.

**5-dic, noche: capturas viejas para el revisor (causa G, de la v1.31).** `mirar` anota la versión que dibujó la app en `capturas/version.txt` y la imprime; sale OJO si algo de `src/` cambió durante la corrida o si `src/registro.js` ya dice otra versión. Atrapa toda captura de cualquier pantalla pasada al revisor después de un cambio, no solo las del Mes.

**5-dic, revisor de rumbo.** La hoja volvió a 98 KB en una semana y una regla
nueva de "Cómo entra lo nuevo" (5-dic) mandaba Relleno a la etapa en curso
(causa B: la regla de las tandas cerradas se escribió sin cotejarla con la
del 20-nov). Corregido en la hoja; prevención: el rumbo coteja cada regla
nueva de la hoja contra `TAREA-NOCTURNA.md` paso 5 (`revisor-rumbo.md`,
punto 7). Además: la causa A se repitió once veces y su medida general sube
al primer lugar de las pendientes; la trampa del heredoc, tres veces con
regla escrita, pasa a pendiente como gancho; la pendiente de "los hermanos
de una fila" se reescribió contra la causa; y las pendientes pasan a una
por noche (`TAREA-NOCTURNA.md`, 3bis).

**v1.31, la tanda del Mes (4-dic, de día; quien programa y los dos
revisores).** El de ajedrez encontró que "1 que no es tuya" mentía en el
único caso real (un cambio de nombre: la lista sale del archivo del
usuario) y que las analizadas sin jugadas tuyas no entraban ni en los
números ni en "afuera" (F: se revisó la fórmula de "afuera" y no qué
filtraba antes `conMias`; C: ninguna partida de prueba lo tenía) → prueba
que corre `delMesBruto` y exige entra + afuera = todas, que atrapa
cualquier filtro nuevo. El de UX, "Pérdida" contra la de la tarjeta (F), el
select que bajaba de renglón con un mes de 40 (A), el plegable pegado al
esconder el renglón (A) y el Mes centrado entre 1110 y 1699 (B): arreglados
en la versión, y sus prevenciones de `mirar` quedan pendientes (arriba).
Y una trampa de herramienta: **Edit y Write convierten un escape de barra
con cuatro cifras en el carácter**, en el texto viejo y en el nuevo, y
`sed` se come la barra; costó unos diez minutos de idas y vueltas →
`CLAUDE.md`, junto a la del heredoc: para dejar la barra, `node -e` con
`String.fromCharCode(92)`. "Pérdida típica" se había descartado con una
medida mal leída (`scrollWidth == clientWidth` es que entra): medir con
`Range`, como dice `CLAUDE.md`.

**v1.30, la explicación no pasa de lo reservado (5-dic, de día).** Juan
vio en una partida suya que con 11… Qc7 la tarjeta crecía un renglón y
empujaba el tablero (causas C y G: la reserva de dos renglones de la
v0.149 se midió con las frases de la partida de prueba a 386, y nada
medía en renglones lo que llegaba después: "habla … masLarga" cuenta
caracteres, y la prevención que lo hubiera atrapado estaba pendiente
desde la v1.21). Arreglado en la app contra la causa: la tarjeta saca la
última frase hasta que entre, a cualquier ancho. Prevención: la medida
pendiente, hecha (arriba): todo el corpus con motor de `frases`, en la
tarjeta de verdad, a cada ancho de celu, a los dos lados de cada
`@media` y en la compu. Atrapa toda frase nueva, todo corte nuevo de la
hoja de estilos y lo que no se puede sacar (lo `fija`), que es la señal de
repensar la tarjeta. Dos más de los revisores sobre la versión:
- **La medida atrapaba el caso y no la causa** (revisor de UX; causas A
  y C): miraba solo `#vExp`. Prevención: `reservaPasada` (`tira.mjs`), en
  cada captura de `mirar`, toda regla con `min-height` en `lh`, sin
  nombrar ids. Atrapa toda reserva de renglones nueva.
- **Una imprecisión perdía lo que la explicaba** al recortar (revisor de
  ajedrez; causa B: `fija` copió la regla de `frases`, que mira solo las
  malas). Arreglado con `fija` en imprecisión, mérito de Brillante y
  Genial y tablas. Prevención: regla en `contradicciones`
  (`frases-motor.mjs`): todo lo que explica la categoría viene `fija`.
  Atrapa toda categoría o frase definitoria que se sume sin marcar.

**v1.29 [PC], las tablas del Mes (4-dic, tarea nocturna).** La lista de
"Partida por partida" scrolleaba de costado a 1000 con nombres normales
(revisor de UX; causa A: la medida `costado` corría solo en la pasada
de nombres largos, y el ítem decía "con nombres largos"). Prevención:
`costado` vive en `tira.mjs` y `mirar` la corre en cada pantalla y
cada corte (a cada lado de 1000 y de 1280) con los nombres de siempre
(línea `de costado:`). Atrapa toda caja que esconda algo de costado en
cualquier pantalla y ancho, no solo con el dato más largo.

**v1.28, Copiar para el profe (4-dic, tarea nocturna).** Lo que vieron
los revisores sobre lo que yo podía ver:
- **El aviso de "Copiado" tapaba el final de la partida** en el celu y caía
  sobre el tablero en la compu, lejos del clic (revisor de UX; causa A: se
  midió el botón quieto, con hover y foco, y no lo que aparece al tocarlo).
  Arreglado con la confirmación en el mismo botón. Prevención contra la
  causa: \`avisoTapa\` (\`tira.mjs\`), que en cada captura de \`mirar\`, de
  celu y de monitor, muestra un aviso de prueba y lista con qué se cruza
  (botones, casillas, desenlaces con \`aria-live\`). Atrapa todo aviso contra
  lo que haya abajo, en cualquier pantalla y estado, aunque nazca mañana.
- **El texto copiado hablaba en dos personas** ("Jugué…", "Ganaste", "Vos")
  y **afirmaba un solo color y nivel** cuando se pueden cambiar a mitad
  (revisor de ajedrez; causa B: frases de la tarjeta reusadas para otro
  lector; y la prueba fijaba "Ganaste" como esperado, bendiciendo el
  error). Arreglado en \`textoProfe\` (primera persona, "En el medio: …",
  el PGN con "Yo y el motor" si cambió el color). Prevención: la prueba
  recorre ocho desenlaces y exige que no aparezca ni "Ganaste", ni
  "Perdiste", ni "Vos"; y dos reglas en \`revisor-ajedrez.md\` (un texto
  para otro lector se lee desde ese lector en todo desenlace; lo que se
  cambia a mitad no se afirma de toda la partida).
  En la segunda vuelta, el link del arranque llevaba el color y el nivel
  del final (la prueba escribía `cambios` a mano y no miraba el link):
  ahora la prueba juega con `anotarCambio` de verdad y compara el link
  con un literal, y una tercera regla en `revisor-ajedrez.md` (un dato
  que sale dos veces se prueba donde los dos difieren).
- **Un OJO viejo de la zona tocada no se ve** (revisor de UX; causa E: el
  hueco de Posiciones al panel sale en cada corrida y el resumen solo
  muestra los nuevos). Va a pendientes: es código en \`mirar\`.

**Noche del 4-dic, la pendiente de la v1.27 (causa C).** Ninguna regla
de los arneses se saltea en silencio: en el mono, una regla que tira
(casi siempre porque su elemento ya no existe), la base que no se pudo
leer, el navegador sin `layout-shift`, un "conteo vs botón" que no vio
el "Analizando" y toda fila de "no cuadra" que no se aplicó en ningún
recorrido salen en un renglón final, `mono: se salteó — …`. Probada en
los dos lados: limpio no dice nada; con un id roto en una regla y en una
fila, nombra las dos. `mirar.mjs` no tiene ningún `catch` que saltee una
medida (el único es el de `localStorage` en incógnito); lo que sí puede
pasar ahí es una medida que devuelve `[]` porque no encontró su elemento,
y eso no lo atrapa esta: queda dicho para el domingo.

**v1.27, la tanda del inicio y el celu (4-dic; quien programa).** Lo que
ya estaba o se coló, con su porqué y lo que lo evita:
- **La fila apretada asomaba por las esquinas** (revisor de UX, v1.9.2,
  visto en una captura y no medido; causa A: la lista se juzgaba en
  reposo). `asomaEnEsquinas` (`tira.mjs`) aprieta el primero y el último
  hijo de toda caja redondeada cuyas filas se tocan, en el inicio y el Mes,
  arriba y al fondo. No nombra ids: atrapa cualquier lista o menú de filas.
- **El anillo de foco en "Listo"** se había arreglado dos veces caso por
  caso (los menús colgados de la compu, con `ENTRADA === "mouse"`) y
  seguía en toda hoja del celu (causa F: no se miró dónde más vive lo
  mismo). Arreglo en la causa: todo `pointerdown` suelta el foco de teclado.
- **"No marcan el foco" en pantallas enteras era la medida, no la app**
  (`sinEstados`, v1.20; ya estaba en el inicio, la Partida, el Mes y
  Armar). Enfocaba con `focus({ focusVisible: true })`, que Chrome no lee,
  con el mouse como última entrada: la misma heurística del anillo en
  "Listo", al revés. El arreglo del anillo lo destapó en dos pantallas más,
  y por eso se vio (causa D: no estaba escrito que el foco por código
  depende de la última entrada). Ahora aprieta una tecla antes de enfocar,
  como llega el teclado.
- **El toque de Girar "llegaba al borde de la pantalla"** según su
  comentario, y le faltaban 6 px (causa C: `toques` lo marcaba chico y
  nadie lo cruzó con lo que decía el comentario). La excepción escrita en
  `toques` exige que llegue al borde: si el comentario vuelve a mentir,
  salta.
- **La regla 6bis del mono se salteaba en silencio** con el cambio de esta
  misma tanda (la cabecera plegada esconde Buscar, y la regla esperaba
  Buscar con un `catch` que devolvía null). Lo vi leyendo el mono antes de
  correrlo, no corriéndolo: en verde no se notaba (causa C). Ahora esa
  regla dice cuando no encuentra su punto de entrada; las demás, en
  "Prevenciones pendientes".
- **Lo que el revisor de UX encontró sobre la tanda**, ya arreglado y con
  la prevención aplicada. Los avisos de antes del módulo seguían en el
  renglón del estado (causa B: la regla nueva no se buscó en el script
  clásico; `estaticos` lo ataja). La cabecera de la hoja acortada se iba
  con el scroll (causa A: no se miró bajada adentro; `mirar` la baja hasta
  el fondo en toda hoja). El aviso flotaba sobre la barra escondida (causa
  A: no se miró con el scroll abajo; `mirar` mide todo lo fijo arriba y
  abajo). "Tocá Parar" con Parar fuera de la ventana (causa F: el texto se
  llevó a otro lugar y no se leyó desde ahí; la 3bis del mono pide el
  botón en la ventana). La hoja de Posiciones con velo (causa B: la regla
  se aplicó solo donde nació; `mirar` mide el velo en toda hoja).
- **La tercera trampa de Windows, otra vez**: la medida del velo se
  escribió con un `.mjs` en un heredoc, y las barras invertidas de su
  expresión regular no llegaron. Marcaba velo donde no había, y por eso
  se vio; al revés, habría dado verde sin medir nada. Una medida nueva se
  prueba contra los dos lados (con el error y sin él) antes de la corrida
  entera, como se hizo con las otras tres de esta tanda.
- **Una medida que deja rastro ensucia las capturas que siguen**: la
  primera versión de `asomaEnEsquinas` soltaba el mouse afuera (para que no
  fuera clic) y dejaba texto seleccionado; lo vi en la captura de la sonda
  antes de la corrida entera. Toda medida que aprieta, arrastra o abre
  algo deja la página como estaba (ya era la regla de `elegir`).

**v1.26, cuánto tardó (Juan, 4-dic: "me llamó la atención la duración";
quien programa; causa D).** Cuatro ítems llevaron unas dos horas y
media, del primer cambio al push. Nadie lo había medido, así que no
saltaba. Por dónde se fue el tiempo, y lo que se cambió contra cada cosa:
- **~50 min en rehacer un arreglo hecho sobre un supuesto sin medir.**
  El primer `Motor` daba por hecho que Stockfish encola todo lo que le llega
  mientras piensa. El falso y la prueba se escribieron desde ese mismo
  supuesto, así que todo en verde solo lo confirmaba. El "chequeo" con el
  motor de verdad usó un caso que justo andaba. El revisor de ajedrez midió
  que no es así (`position` se ejecuta en el acto, y un `go` encimado lo
  cuelga), y hubo que rehacer `Motor`, los dos falsos y las pruebas (D).
  Ya estaba la regla del §10 ("un motor de mentira se escribe midiendo al
  de verdad") y la prueba `motor de verdad: …`. Esa regla atrapa también lo
  que todavía no pasó: cualquier imitación de algo de afuera (el motor, la
  red, IndexedDB, el reloj del celu) se mide antes de construir encima, con
  un caso pensado para romper el supuesto y no para confirmarlo.
- **~30 min en una prevención que no rompía la versión vieja.** La regla 13
  salía limpia con la v1.25, y se corrieron mono enteros, de a uno, hasta
  sospechar del falso. Una sonda dirigida (una escena, una semilla, el
  motor lento) lo mostró en la primera corrida. Contra la causa, en el §10:
  si una prevención no rompe la versión vieja, primero una sonda dirigida
  que reproduzca el caso, y recién después el mono entero.
- **~30 min en arreglar en la tanda cosas que ya estaban** ("Seguir" al
  lado de Parar, dos Mes a la vez, el cierre del mono). Al principio se
  anotó que tendrían que haber ido a Arreglos. Juan lo puso en duda y,
  mirado de nuevo, los tres entraban igual. Dos eran la misma guarda que
  faltaba en "Usar este PGN", que sí era de la tanda, y el tercero tapaba la
  validación. Ese tiempo no se perdió: dejarlos solo lo pasaba a otra
  sesión, que tendría que redescubrirlos. Lo que faltaba era un criterio
  escrito, y quedó en la hoja, en "Tandas". Se arregla en la tanda lo que
  es la misma causa, lo que tapa la validación y lo que ya está
  diagnosticado y es chico; va a Arreglos lo que es de otra zona, pide
  diseño o no se entiende. Y en el mensaje se cuenta aparte, "de yapa".
- **~1 h de corridas largas en fila**: unos quince mono de 1 a 5 min, cinco
  `npm test` de ~2 y tres `mirar` de 2 a 3, cada una esperando a la
  anterior. El mono ya tenía `--puerto`, y nadie lo usaba para correr varios
  a la vez. En el §10: las corridas largas van en segundo plano y en
  paralelo (`npm run juntar` una vez, y después `node pruebas/mono.mjs
  --puerto N` con un puerto distinto por proceso); mientras se itera corre
  la prueba que toca, y el `npm test` entero una vez antes del commit.
- **~10 min en escapes rotos al editar desde Windows** (`…` y `\n`
  adentro de un heredoc de Python que se los comió). En `CLAUDE.md` se suma
  una tercera trampa de la compu de Juan.
- **Y que nadie mirara la duración.** Una tanda que se alarga es lo mismo
  que una etapa que se alarga, solo que más chico, y para eso existe el
  revisor de rumbo. En "Tandas": cada tanda anota en su entrada del
  traspaso cuánto tardó y, si pasó de una hora y media, por qué.

**v1.26, la tanda del motor y el progreso (quien programa; causas C y F).**
La prevención pendiente "el motor de mentira se porta como el de verdad"
se hizo primero, y con la regla 13 del mono puesta la v1.25 salía limpia
igual, en diez recorridos. El falso ya hacía cola, pero contestaba en
~12 ms: cuando se pedía algo después de Parar los motores ya estaban
libres y el cruce no podía pasar (C, otra vez, ahora por el lado del
tiempo). Una sonda con todas las posiciones a 400–800 ms lo mostró en la
primera corrida (15 evaluaciones corridas en la caché). Contra la causa:
uno de cada tres recorridos del mono usa un falso lento de punta a punta
(300 a 700 ms, lo del celu) y abre con "analizar el Mes, parar, pedirlo de
nuevo enseguida"; así la v1.25 rompe la regla 13 en el primer recorrido.
Y la regla 13 destapó un agujero en el arreglo antes del push: `cortar`
cortaba solo el último pedido del motor y el "stop" le llegaba al de
adelante, que se quedaba con una cifra a medio pensar (F: se arregló el
caso de un pedido por motor sin mirar que puede haber dos). La misma
sonda encontró "Usar este PGN" sin la guarda de las filas: dos análisis a
la vez. El progreso "N de M" contaba lo calculado y la tira muestra lo
pintado cada 400 ms: decía 14 con 8 prendidas (B: el ítem decía "contar
jugadas" y eso solo no alcanzaba); ahora sale del mismo repintado, y
`CUADRAN` del mono compara el texto con la tira (con la v1.25 salta: "3
de 37 contra 2 de 36"). Y la regla 1 ("nada dice que trabaja sin
trabajo") lee también el `aria-label` de todo `role=status` a la vista:
las filas fantasma de "Tres mejores" decían "Pensando…" solo ahí (C),
con la acción "tres mejores" sumada; esta no se validó contra la v1.25.
El revisor de UX encontró el aviso "…, o tocá Parar" colgado 2,4 s después
de tocar Parar (A: Parar se miró sin el aviso, que es justo cuando el aviso
invita a tocarlo); prevención en el mono, la regla 3bis: todo "tocá X" a la
vista tiene un botón X a la vista. Y "Esperá que termine esta" llevado a
"Usar este PGN" sin releerlo desde ahí (F); prevención en
`revisor-ux.md` y §10: los deícticos se cotejan con lo recién tocado. El
mono lento destapó además "Seguir con N más" al lado de Parar (ya estaba,
C: con el motor rápido la partida terminaba antes de llegar al Mes), y la
tarjeta "Estadísticas" que largaba un segundo Mes encima del primero (C,
igual). Las tres guardas que faltaban ("Usar este PGN", "Seguir" y la
tarjeta) son la misma causa: cada entrada nueva a un trabajo repetía su
propia guarda o se la olvidaba; ahora `correrMes` la lleva adentro, y el
mono lento con su escena las recorre.
Y lo más grave, del revisor de ajedrez: el primer arreglo y las dos
pruebas que lo certificaban (el falso y el motor de la prueba de unidad)
salían de un modelo del protocolo ("un go por vez, lo demás espera") que
nadie contrastó con el wasm del repo, que ejecuta `position` en el acto y
se cuelga con un `go` encimado (B y C: la regla de verificar contra el
Stockfish de verdad existía para las posiciones, no para la conversación
con el motor; y yo mismo lo "verifiqué" con un caso que justo andaba).
Prevención contra la causa: una prueba de unidad corre `Motor` sobre el
Stockfish del repo en node (encimado y tras Parar da lo mismo que de a
uno), y los dos motores de mentira copian el envoltorio de verdad (un
`go` encimado los cuelga, y el mono lo ve como trabajo que no termina).
Atrapa cualquier camino que encime pedidos: Posiciones, la Comparación,
lo que venga. La regla, en §10 del traspaso: un motor de mentira se
escribe midiendo al de verdad, no desde el protocolo.

**v1.25, el menú de nivel, color y sonido sin captura de compu (revisor
de UX; causa A).** La fila "Sonido al mover" pasó a seis pastillas y quien
programó le mandó al revisor las capturas `ancho-*-posicion-menu` creyendo
que eran ese menú: eran el de Nueva partida. `mirar` abría `btnPosAjustes`
en la compu solo para medir si pisaba algo, nunca lo fotografiaba. Se mira
un solo estado de la zona (A). Prevención en `mirar`, contra la causa:
`fotoM` anota cada `[role=dialog]` que sale abierto en una foto de
monitor, y al final sale OJO por todo diálogo de la app que no apareció
en ninguna. Atrapa cualquier hoja o menú que se sume mañana, en cualquier
pantalla, sin listar ids a mano. Y se suma `ancho-*-posicion-ajustes`.

**v1.24, la Partida en tres columnas (revisor de UX; causas D, C y A).**
Tres cosas que ya estaban:
- **El hueco del tablero a su panel era 43 y no 32 en tableros grandes**
  (D): el comentario decía 32, pero se medía la caja del SVG y no la
  casilla; con el tablero de más de ~683 el `max(4px, …)` se clavaba en 4
  y el margen de las coordenadas seguía creciendo. Arreglado en la
  versión. Prevención en `mirar` (`huecoTablero` de `tira.mjs`): en toda
  pantalla con tablero, a 1000, 1366 y 1920, desde el borde de las
  casillas hasta lo más cercano a la derecha, OJO si no da 32 ± 2. Atrapa
  toda pantalla nueva con tablero, y el primer día marcó Posiciones y
  Armar (32 + el margen del SVG, 54 a 75; a Relleno).
- **A 1920 el Resumen de la v1.22 se salía del panel con nombres largos**
  (C): adentro de `#resAncho`, que scrollea, y ni `seSale` (salta las
  cajas con overflow) ni `cortes` (busca texto propio) lo veían. Se fue con
  la forma nueva. Prevención en `largos.mjs`: toda caja a la vista que
  scrollea de costado más de 1 px, salvo la tira. El primer día marcó tres
  que ya estaban (la planilla con reloj a 1000, el Resumen del celu y la
  lista del Mes con nombres largos), a Relleno.
- **Con un nombre cortado, el "…" quedaba 9 px corrido de sus números**
  (C): `largos.mjs` medía que se cortara con "…", no que siguiera
  alineado. Arreglado con el Resumen repartido. Prevención en
  `largos.mjs`: en toda tabla, el borde que alinea del texto visible del
  encabezado contra el de la primera fila, ± 2.
Y una de quien programó (A): la condición de las tres columnas se probó
con la partida sin reloj y la barra horizontal, que es como salen las
capturas de monitor de `mirar` (`abrirApp` arranca a 412); con la barra vertical, la de
fábrica en la compu, y reloj, a 1920×1080 faltaban 0,3 px y volvía el
panel de pestañas. Arreglado (el área se redondea). Prevención en
`largos.mjs`: su pasada usa la partida con reloj y, de 1000 para arriba,
la barra vertical; con eso marcó además el número de la barra que se pasa
1,4 px de su caja.
En la segunda vuelta el revisor encontró dos más, de esta versión:
- **Con el análisis terminando en vivo, la curva quedaba vieja** (A): se
  calculaba con el Resumen todavía escondido y el Resumen colgaba debajo
  del tablero hasta la primera jugada. Toda medida analiza a 412 y después
  agranda, y ese cambio de ventana recalcula. Arreglado (`mostrar` llama a
  `altoCurva`). Prevención: `layoutViejo` de `tira.mjs` —dispara un
  `resize` y mira qué se mueve— en cada monitor de `mirar`, y `largos.mjs`
  abre ya a 1920×1080 y lo mide apenas termina. Atrapa toda ubicación por
  JS a la que le falte un disparador (Girar, las tres mejores, la curva
  abajo, lo que venga en Posiciones o el Mes).
- **Con las tres mejores y la ventana baja, el Resumen se pasaba del pie
  de las casillas** (A): se miró a 1080 y 900. Arreglado (`--altRes`, con
  scroll). Prevención en `largos.mjs`: altos de 720 a 1080 de a 40, a
  1366, 1600 y 1920, con cada botón prendido y apagado; nada del panel
  pasa del pie de las casillas (o de la columna del tablero, con la curva
  abajo). El primer día marcó la planilla en pestañas (a Relleno).
- **El número pegado en la barra** (C): "entero" medía que no se cortara,
  no el aire. Arreglado (barra a 36); `mirar` pide 2 px de cada lado.
Y la barra a 36 dejó a 1920×1080 con lo de fábrica en el panel de
pestañas, por 4 px, sin que ninguna medida lo marcara (lo vio quien
programó, de casualidad, en la pasada que abre a 1920): ahora el tablero
da hasta 8 px, y `largos.mjs` pide la forma de tres columnas a 1920×1080.
Y esos 8 px del tablero, cambiados adentro del ResizeObserver del tablero,
tiraban "ResizeObserver loop" al abrir una partida a 1920 con la barra
vertical: lo atrapó `mirar` ("errores en el recorrido"), que es la medida
que tenía que atraparlo. Arreglado de raíz: ese observador ubica en el
cuadro siguiente, así ninguna cuenta futura que cambie el tablero puede
volver a tirarlo.

**v1.23.3, el contraataque (revisor de ajedrez; causas B y C).** La frase
nueva de la v1.23.2 afirmaba "del alcance de X" y "colgado" sin medirlos: se
probó con los casos que la pidieron y con `frases`, que no tiene ataques
mutuos, varios atacantes ni piezas colgadas pero defendidas (C); y debajo,
`comoSeSalva` ya decía "saca" con la pieza movida a una casilla que el
atacante sigue mirando, probado en una sola rama (B). Se aplicó, contra la
causa: una prueba al azar en `npm test` que verifica con chess.js toda
afirmación sobre el estado de una pieza (fuera de alcance, colgada, sin
defender), con las posiciones del revisor adentro para probar que atrapa; y
"Saca" a Arreglos, con su chequeo para sumar a la misma prueba.

**v1.23.2, "Ataca" lo que ya se ganaba (Juan, en la captura; causa B).**
17...Rb8 decía "Ataca el alfil de b7, que está sin defender" con el alfil de
c8 que ya se lo comía: la regla "lo que ya estaba no lo causó esta jugada"
se escribió para las colgadas (v0.133) y nunca se llevó a lo atacado, ni
cuando la v1.21 sumó el ataque a lo que está sin defender. Se aplicó: `yaEstaba`
en las amenazadas, y en `contradicciones` la regla "un ataque a lo que ya se
ganaba", medida aparte con chess.js para toda frase que diga que la jugada
ataca algo; corrida sobre la v1.21 atrapa 23.Be4 ("Había Qxd5… En cambio,
ataca la dama de d5"), que nadie había visto.
**v1.23.1, "sin reloj" (revisor de ajedrez; causa B).** El arreglo cubrió
"trae `%clk`" pero no su cruce con "la cadencia se puede leer": una daily
de chess.com trae `%clk` en cada jugada y dice "sin reloj" (ya pasaba; a
Arreglos). Y la prueba nueva de ese cruce comparaba contra una expresión
que repetía el código, así que pasaba con cualquiera. Regla en
`revisor-ajedrez.md`: toda frase "trae / no trae X" se prueba contra el
PGN crudo en cada combinación de sus condiciones, y lo esperado de los
bordes va como literal (la prueba quedó con literales). Atrapa "sin
cadencia", la apertura no reconocida y todo "no trae" futuro. La prueba
de tabla que lo hace solo (cada PGN de `pruebas/` y los casos armados
contra una cuenta independiente sobre el texto), a pendientes.

**v1.23, el motor de Posiciones (revisor de UX; causas F y C).** La
flecha de la jugada, dibujada encima de las piezas, tapaba a la pieza del
motor durante todo el deslizamiento, y ya decía adónde iba antes de que
llegara. Quien programó lo tenía en su propia captura a mitad de la
animación y miró que la pieza se moviera, no lo que tenía encima (F); y
`mirar` no mira nada en movimiento (C). Arreglado en la versión (la flecha
aparece cuando la pieza llega). La prevención, a pendientes, contra la
causa: en `mirar`, todo lo que se anima con `transform` se congela en el
medio y se listan los elementos pintados después, con opacidad, que
cortan la caja del trayecto: "OJO: lo que se mueve pasa por debajo de X".
Atrapa la animación general de la Partida bajo flechas, marcas o el
flotante, y toda hoja que suba por debajo de una barra fija. Y una que se
aplicó esa noche: la espera sorteada del motor quedaba a la vista de las
capturas, así que `abrirApp` la fija (`window.__esperaPos`); vale para
todo sorteo futuro que pase por la app: se fija en el arnés, en un lugar.

**3-dic, las cuatro prevenciones del revisor de UX sobre la v1.22 (causas
A, F y B).** Ninguna nombra un id; las tres medidas nuevas viven en
`tira.mjs` y la pasada nueva en `largos.mjs`, que `mirar` corre con su
propio navegador después de las capturas (las del celu, idénticas al byte).
(1) **Quieto al encadenar** (`quietoAlEncadenar`): en la Partida, a 412,
1000, 1366 y 1920, de fábrica y con cada prendido, todo grupo de
clickeables hermanos (misma clase bajo el mismo dueño con id) se toca en
serie y, ya quieto, se mide el dueño y el tablero; OJO si se mueven entre
un toque y el siguiente. Atrapa toda lista o fila que salte bajo el dedo
por lo que dice lo tocado (hoy: tres mejores, planilla, tira, botones de
pasar; mañana lo que venga). (2) **El hover no copia lo elegido**
(`hoverComoElegido`): en toda lista o tabla con algo elegido (`.sel` o
`aria-*`), `:hover` forzado por CDP en un hermano y comparado por tipo de
marca (fondo, subrayado, sombra adentro de cada lado, borde de cada lado)
con la de lo elegido; dos fondos cuentan solo si son de la misma familia de
color (el 10 contra 20 % de la v0.82 sí; el gris del hover contra el tinte
del acento del riel, no). Probada al revés: con el subrayado de la v1.22 en
la planilla da OJO. (3) **El dato más largo**: `partidaFalsa({ nombres })`
con dos jugadores de 25 letras anchas, y la Partida (cada pestaña), el
inicio y el Mes a 386 y en cada `COMPU`: OJO si un texto se corta sin "…",
si el "…" deja ver menos de 110 px (la vara del rival, v1.9.2) o si la
tinta se sale de su caja; atrapa todo lugar nuevo donde aparezca un
nombre. (4) **Estirado** (`estirados`): en cada monitor y estado de la
compu, un número a más de 240 px del texto con letras más cercano de su
renglón, medido sobre la tinta y pasando por los números del medio;
probada estirando la tabla del Resumen. Al estrenarse marcaron cuatro cosas
reales (hallazgos para Arreglos de la hoja de ruta): las tres mejores a
1366 se corren 18 px entre la segunda y la tercera (la explicación de dos
renglones que el revisor ya había visto); a 1000 el Resumen deja ver 92 px
de cada nombre largo; a 1920 las tres mejores dejan la evaluación a 658 px
de su jugada (y una a 351 a 1366), y en el Mes "Cómo terminaron" y "Por
ventaja antes de mover" dejan los números a 290–414 px de su rótulo a 1366
y a 1920. Y un ruido que se ajustó al estrenarla: el número de la barra
contra una jugada de la planilla, con el tablero en el medio.

**v1.22, la tanda de la Partida en la compu (quien programa; causa C).**
"La Partida no entra en la notebook" se dio por la columna del tablero
desde la v1.11 (el revisor lo escribió así en el ítem) y lo único que
quedaba afuera a 1366×657 era el renglón de la versión con los 60 de
relleno de abajo, que son de la barra del celu: el arnés decía cuánto había
que bajar y no qué, y se adivinó. Se aplicó en `mirar.mjs`: cuando
`sobra657` da más de 0, `abajo657` nombra las hojas visibles que pasan el
borde (sin contar lo que corta un contenedor con scroll propio, como la
planilla) o, si no hay ninguna, el relleno del body. Vale para toda
pantalla de monitor y por cualquier cosa que se pase; probada al revés
(devolviendo la versión al pie dice `#verPie`, y sin ella, el relleno).
El revisor de UX encontró después cinco más (causas F, C, B y A): sacar
los 10 de margen de abajo del tablero dejó el panel 10 más corto que las
casillas (F y C: se midió cuánto había que bajar y no qué sostenía ese
margen); la versión no estaba en el riel en la Partida, el inicio ni
Posiciones (B: la regla nació para `conRiel` y el riel también se muestra
con `conBarra`; A: se miró solo Armar); la variante seguía saltando 19 con
una explicación de dos renglones (A); el mouse de la planilla quedó con la
misma marca que la elegida (F), y los nombres largos se cortaban (A). Se
aplicaron en `mirar.mjs` las dos primeras: `alto` (en toda pantalla con
tablero y panel al lado, cuánto se pasa o le falta el panel contra las
casillas, con OJO si es más de 2) y "la versión en el riel" (en cada ancho,
un solo lugar en todas las pantallas y adentro del riel). Las otras cuatro,
a pendientes. Y `pisa` separa lo que tapa el panel (dato) del resto (OJO).

**v1.21, la tanda de la tarjeta (revisores de ajedrez y de UX; causas B,
G, D y C).** El de ajedrez encontró que apagar el mecanismo en las buenas
apagó también "queda comible" (G: una regla puesta para un caso, Nxh7, sin
mirar qué más leía ese campo); que "sin defender" se decía de lo que el
rival come gratis con algo igual (B: el predicado miraba defensores y no
atacantes); que `comioIgual` comparaba bruto contra neto (D: dos medidas de
lo mismo en dos unidades); y que "ganaba la calidad" cubría solo el caso que
lo destapó (C). El de UX, la palabra "mejor" usada en una fila del Mes que no
es la del motor (D) y la reserva de renglones medida en un ancho que ya no es
el angosto (C y G). Se aplicó: tres reglas nuevas en `contradicciones` de
`pruebas/frases-motor.mjs` (logro de la pieza que el rival se come, mala con
el rumbo para arriba, cambio nombrable dicho en peones), que miran toda
tarjeta y no el caso; y dos a pendientes (las palabras de las categorías, la
reserva medida con los textos más largos).

**v1.20, hover y foco (revisor de UX, primera vuelta; causas D, A, F y C).**
`sinEstados` daba por bueno cualquier foco que cambiara algo, y el anillo
fino del navegador cambia algo: lo que señala la frase, las tres mejores, el
cuadrito y los títulos del Mes salían con él (D). Corrió solo en la pantalla
de base y las pestañas, no con "Ocultar" prendido, que pintaba su fondo con
un id (A). Un OJO de Armar nacido en la versión quedó entre los de siempre
(F): el contraste de la paleta dio 1 porque el hover nuevo devolvía
`color(srgb …)` y cada medida tenía su parser. Y las tres mejores se
iluminaban enteras y se tocaban en una palabra (C). Se aplicó: `sinEstados`
exige el contorno de §1.7 (`focoAjeno`), mide lo abierto y corre también en
cada prendido; `window.__aRgb` en `abrirApp`, un lector de colores para
todas las medidas (`mirar` y `amedias`); y `mirar` guarda sus OJO en
`capturas/ojos-<partida>.txt` y dice al final cuáles son nuevos desde la
corrida anterior. En la regla (§1.10): el foco de §1.7 en todo lo enfocable
y no solo en los controles nativos, el 8 % sobre el relleno que tenga (un
fondo de componente con clase, no con id) y lo que se ilumina entero se toca
entero. A pendientes: Enter en todo lo que se enfoca, y el hover que promete
más de lo que se toca.

**v1.19, Posiciones de escritorio (revisor de UX, primera vuelta; causas A
y F).** Las variantes se dibujaron en un solo estado (a mitad, menú
cerrado), y en la C los botones de la barra pasaban a dos renglones a 1000
sin que `disposicion` lo dijera. Se aplicó: `disposicion` suma `partido`
(todo botón con texto en más de un renglón, en toda pantalla y ancho); y
la planilla se miró en todos los estados y en 1000, 1366×650, 1366 y 1920
antes de la segunda vuelta. A pendientes: los estados en `pantallas()` y la
marca de lo actual en toda lista con scroll. Y `disposicion` dejó de marcar
como paso desparejo el corte de grupo a propósito (el principal empujado a
la punta, como Jugar), que saltaba en Armar. En la segunda vuelta, el
revisor encontró lo que solo se ve usando el menú (el Tab en otro orden que
el que se ve, el fondo que tapaba al otro botón, el abierto sin marca, el
título que repetía el botón) y la misma elección con dos formas: corregido,
y las medidas a pendientes.

**2-dic, prevenciones pendientes de la v1.9 y la v1.15 (causas A, D y G).**
Una sola medida nueva en `tira.mjs`, `disposicion`, que barre todo envase
flex o grid a la vista sin nombrar ids y la usan `mirar` (en cada monitor y
a 386, 699, 700, 999 y 1000, los dos lados de cada corte) y `pantallas()`
(solo lo que la variante agrega): la fila que pasa de renglón con más aire
adentro que afuera, el huérfano contra otro borde, el paso desparejo entre
controles hermanos (midiendo el control, no la celda), el número a menos de
32 del texto de la columna siguiente, y el encabezado del alto de una fila.
Y `recorte()`, la foto de un pedazo que avisa si el foco visible o lo que
tiene el mouse encima queda afuera; la usan `tira()` y `mirar`. Probadas
sobre una página armada para que salte cada una. Con la app de hoy saltan
dos, que van a Relleno: el encabezado "Precisión" a 24 de "Apertura" en la
tabla del inicio de la compu y los segundos de la planilla a 28 de la
jugada siguiente.

**2-dic, revisor de código: un pedido al motor se podía quedar con la
respuesta del anterior** (causas C y F). Tras Parar, los motores siguen
calculando, y el pedido siguiente tomaba el primer `bestmove` que llegara:
cifras corridas un lugar, guardadas en la caché. El falso no lo podía
mostrar (contesta al instante, C) y el mismo cruce ya se había arreglado en
Posiciones sin buscar dónde más vivía (F). El arreglo, a Arreglos; la
prevención, a pendientes.

**v1.17, la partida a medias decía cinco cosas que al terminar no decía
(revisores de ajedrez y de UX, antes del push; causas A, B, C y F).** La
prueba de unidad garantizaba que las filas a medias son las finales, y la
medición en Chrome comparó las cifras al terminar: nadie comparó la
PANTALLA a medias con la terminada (C). Así se colaron los puntos de la
curva ubicados contra la caja entera y no contra el dibujo angostado (15.
Qh5+ corrido 47 px), "Juegan las blancas" en una partida que arranca con
negras mientras no había filas (`filaDeArranque` sacaba el turno de la
primera fila, con "w" de respaldo; A, el estado sin filas no existía antes)
y el "·" de "no se midió" en el tiempo de las pendientes, que ya está en el
PGN (F). Y dos de UX: el gris de las pendientes se comparó con el de la
variante y no con el que ya significaba otra cosa en la misma tira (el
rival a .55), así que lo que terminaba de analizarse se apagaba (B); y la
pestaña Resumen apagada solo con `pointer-events` se elegía con el teclado
(A). Prevenciones, contra la causa: `pruebas/amedias.mjs`, que `mirar` corre
al final, analiza con el motor de mentira demorado (la primera posición más
lenta, para leer la inicial sin filas), corta a medias y compara cada pieza
de cada jugada ya analizada —tarjeta, cuadritos, barra, celda de la tira y
de la planilla con el tiempo, x de cada marca de la curva, la inicial—
contra la misma jugada al terminar, con reloj y desde un FEN con negras
(`partida-negras.pgn`, nueva; el motor de mentira ahora arranca desde el
FEN); probado metiendo de vuelta cada uno de los tres errores. En la misma
pasada mide el contraste efectivo: nada que no se toca más claro que algo
que sí. Y `apagadosATeclado()` (tira.mjs), que `mirar` corre también en el
inicio y en la Partida, avisa de todo botón que se ve apagado y no toca con
el mouse sin `disabled` ni `aria-disabled`. La regla de fondo: lo que dibuja
una posición sin fila saca turno y número del FEN, nunca de `R.filas[0]`.

**v1.15, la final no se podía comparar con la variante (Juan, 1-dic;
causas B y C).** "¿Por qué se ve tan distinta la tabla de la A de la que
quedó?": la tira se dibujó con 32 partidas inventadas y la captura final
salió de la app con 12 copias de la misma partida, así que la diferencia
de datos tapaba la de diseño. Puestas lado a lado con los mismos datos se
vio lo que ninguna medida marcó: con la apertura como última columna
elástica y nombres cortos, la mitad derecha queda vacía (el vacío a un
costado no lo ve porque las rayas de las filas llegan al borde). Prevención:
paso en `TAREA-NOCTURNA.md` (paso 3): lo que quedó se fotografía con los
mismos datos que las variantes y en la misma imagen que la que ganó. Atrapa
todo ajuste posterior a la elección que cambie la forma, en toda pantalla.

**v1.15, el inicio como tabla (revisor de UX, dos vueltas).** (1) La
variante A llegó con un tope de 1240 y 576 vacíos a la derecha a 1920:
la regla ya estaba en DISENO §2, pero `pantallas()` no medía el ancho y la
medida de `mirar` solo veía columnas centradas a 1920 (causa D en
apariencia, C de verdad). Prevención aplicada: `vacioALosCostados()` en
`tira.mjs`, que `pantallas()` corre por variante y `mirar` por monitor: OJO
si más del 20 % del ancho útil queda vacío de un lado. Atrapa toda pantalla
topada, centrada o corrida, en todo tamaño (ya marca Armar a 1920, que
estaba en otro OJO). (2) A 1000 la franja de la A se partía con Estadísticas
huérfana; (3) en la segunda vuelta, Analizar y Estadísticas a 49 con gap de
16 y el encabezado en 40 en vez de 32 por especificidad; (4) una captura
recortada que no mostraba el foco que se describía. Las cuatro medidas son
código que no entra esta noche: a pendientes, arriba. Y lo que vio quien
programa: partir "prec. 85" en dos piezas le corría el interletrado un píxel
en el celu (lo atrapó la comparación byte a byte, que para eso está); el
número de la tabla sale de `data-n`.

**Repaso, tanda 4: el mono y `npm test` (1-dic).** Las reglas del mono ya
eran casi todas de causa ("sin trabajo nada dice que trabaja", "lo que se
repite cuadra", "nada se mueve solo"); las cuatro de la v1.12 y la v1.13
(pantalla y sonido, dos por recurso) pasan a dos sobre `__tomados`: "queda
tomado sin trabajo" y "trabaja sin tomar", que vigilan cualquier recurso
nuevo que se cuente ahí. En `estaticos.mjs` los chequeos 7bis a 7nonies y
los de la tarjeta buscan el código exacto de una decisión: guardan lo que
Juan eligió y quedan así; pero los dos de "la tarjeta no cambia de alto" y
el "modo mejores" de `mirar` eran contra el caso, y su causa (algo de la
Partida que crece según la jugada) pasa a una medida: `quietoAlPasar()` en
`mirar` recorre la partida entera y mide el alto de toda caja hasta tres
niveles adentro de la Partida y el lugar del tablero, en el celu y en cada
monitor. Atrapa toda tarjeta, cabecera o renglón que cambie de alto, también
los que no existen. `analisis.test.mjs` son pruebas de unidad de casos de
ajedrez: el caso ES la prueba, no se toca.

**v1.14.1, cambiar de mes con el Mes corriendo lo rompía, y el mono lo
tenía tapado (causas B y E).** El mono saltaba con "error en la consola:
Failed to fetch" en uno de cada tres recorridos en la compu de Juan, y en la
sesión del 30-nov y 1-dic se lo dio por "ruido de la compu" sin investigar,
porque salía igual con la versión vieja (E). Era la app: al recargar, los
pedidos en vuelo se cortan y `mostrarError` los anotaba como errores de
verdad. Sacado ese ruido, en la primera tanda saltó un error real que
estaba abajo: "mes: Cannot read properties of null". La v0.177.1 había
decidido que otro mes no se elige mientras se analiza y apagó los meses
del selector de las estadísticas, pero no `#meses`, el de la entrada, que
es el mismo estado (B: la regla se aplicó solo donde nació). Prevenciones,
contra la causa: (1) en la app, nada que corte la propia salida de la
página cuenta como error (`registro.js`, desde `pagehide`); (2) en el
traspaso (§2, el mono) y en `CLAUDE.md`, **una regla del mono que salta
"por el entorno" se investiga ese mismo día**, aunque salga igual con la
versión vieja: si el ruido queda, tapa cualquier error real que rompa la
misma regla, en cualquier pantalla; (3) "cartel de error falso" dice qué
línea `ERR` del registro lo prendió, porque con el cartel vacío no se podía
diagnosticar.

**chess.com bloqueado dos noches por una errata del entorno (Juan, 1-dic;
causa D).** El 29-nov Juan cargó a mano el sitio en el entorno y quedó
`api.chees.com`; nadie lo probó en el momento, porque se supuso que una
sesión de día no prueba lo que ve la tarea nocturna. Es al revés: la red es
del entorno, y las dos corren en "Analizador ajedrez". Y la tarea, que no ve
el entorno, adivinó la causa ("el entorno viejo") en vez de decir lo que el
403 sí dice. Prevenciones: en `CLAUDE.md`, todo cambio de entorno se prueba
con el pedido real desde una sesión en ese entorno; en `TAREA-NOCTURNA.md`,
un 403 del proxy se reporta con su renglón y se pide revisar la lista, sin
suponer. Atrapan cualquier sitio, variable o script de arranque nuevo, no
solo chess.com.

**v1.11, la barra bajo el tablero (revisor de UX; causas A y G).** Los
atajos al pie del menú salían también desde la tuerca del inicio, donde no
hacen nada: el mismo menú se abre desde dos tuercas y se miró desde una.
Prevención en `mirar` (`atajosQueAndan`): toda ayuda `.atajos` a la vista,
en cualquier menú, prueba cada tecla con el menú cerrado y avisa si no
cambia nada; probada con el error de vuelta. Y el ítem de 1366×657 "va con
este" se daba por resuelto sin medir (sigue en 103): paso en
`TAREA-NOCTURNA.md` (al cerrar un ítem, todo ítem que diga "va con" él se
mide ahí mismo). Atrapa toda promesa de la interfaz o de la hoja que no se
coteja con lo que pasa.

**v1.10, revisión de la C (revisor de UX; causas D y B).** El eslabón
"Análisis" salió en minúsculas dentro del rótulo en mayúsculas del Mes (un
`<button>` no hereda `text-transform` ni `letter-spacing`), y el título de
la Partida quedaba 10 a la derecha de las casillas por el `<h2>` vacío del
"‹" escondido (se alineó a lo que decía el CSS, sin medir). Prevenciones en
`mirar`, en cada pantalla de monitor: todo botón dentro de un renglón (con
texto propio o en línea) lleva la letra del renglón —probada: con el error
reproducido, salta—, y toda cabecera contra la columna a del tablero de su
pantalla, OJO de 1 a 12 px. Los OJO que se repiten, a pendientes.

**Variantes de la navegación (v1.10; revisor de UX, causas B y C).** La C
ponía un título grande en el Mes y pisaba lo que Juan eligió en la v0.109
(el ítem decía "el camino es el título" y no se cotejó §2); la A cortaba el
pie de la Partida a 1366×768 y ninguna medida lo decía. Prevenciones: paso
en `TAREA-NOCTURNA.md` (antes de dibujar, grepear §2 por la zona), y
`pantallas()` dice por variante y tamaño cuántos px más deja fuera de la
ventana, contra la línea base (OJO). Atrapan toda variante que toque una
zona ya elegida y toda variante que sume alto, en cualquier pantalla.

**v1.9.2: el arreglo era contra el caso** (revisores de ajedrez y UX; causas
B, C, A y D). Se arregló "Chess960" y la causa era suponer que todo lo que
baja de chess.com es ajedrez normal (3-Check se analizaba, crazyhouse
dejaba "faltan 1"); se corrigieron dos de las tres cuentas de pendientes;
un límite conocido se anotaba como ERR y destapaba el diagnóstico; y un
texto nuevo en la fila le robaba lugar al rival, invisible con los nombres
cortos del falso. Prevenciones: un solo predicado (`varianteRara`) con su
prueba por cada `rules` de chess.com; paso en `TAREA-NOCTURNA.md` ("contra
lo que supone el código", y grepear todas las cuentas de lo mismo);
`mirar` mide que ningún camino esperado prenda `hubo-error` y que al rival
de toda lista le queden 110 px a 386 con un nombre de 25 letras y cada
texto posible al lado; el mono que compara lo prometido con lo analizado,
a pendientes.

**Pasada de ajedrez del domingo 29-nov** (chess.com dio 403 desde la
sesión: 4 partidas reales y 10 armadas con el motor, 848 tarjetas). Causa D
repetida en dos criterios que miran una casilla en vez de material
(`esRecaptura`, `tomoConOtra`): principio nuevo en `revisor-ajedrez.md`
("lo mismo se compara por material"). Causas E y C en Genial con cruce
hacia abajo (aceptado en §8 sin probar la bajada): la medida de
contradicciones de `frases`, a pendientes.

**Repaso, tanda 3, segunda parte (`mirar.mjs`, 29-nov).** Lo que tenía
nombre pasa a valer para todo: la hoja que tapa el tablero se mide en toda
pantalla con tablero, desde todo botón que abre un diálogo (atrapó Ajustes
de la Partida en el celu, que tapa 333 px: a Relleno); "Deshacer no se
mueve" pasa a "ningún botón a la vista ni el tablero se mueve" entre la
partida vacía, a medias y terminada; el título al ras y el riel, en cada
módulo del riel y cada tamaño de compu; "no entra en la notebook", en toda
pantalla con tablero y no en tres nombres; lo que cuelga, también menús,
listas y popovers; y los botones prendibles sin id se dicen en vez de
saltearse callados (revisión del criterio).

**Revisión del criterio, domingo 29-nov.** `revisor-ux.md` junta "toda
regla se barre" y "¿dónde más vive esto?" en un principio (causas B y F),
deja de mandar "dudas con captura" (contradecía la regla de no preguntarle a
Juan), cambia "¿existiría así en lichess?" —que empujaba a copiar, causa D de
la v1.8— por "¿se usa como app de escritorio?" y "¿lo que se ve a la vez es
lo que se usa a la vez?", suma que una variante de compañía no cuenta y que
un rótulo que repite la forma es ruido, y deja en una línea lo que ya mide
el arnés (la marca de lo elegido, lo que cuelga). `revisor-ajedrez.md`: un
desempate duplicado fuera, y la cuenta independiente al azar (v1.9.1) pasa
de caso a método. La medida de sobrecarga, a pendientes.

**Ningún push con `npm test` en rojo** (28-nov, ok de Juan; causa C: la
v1.8.1 y un commit de la v1.8 salieron con dos pruebas rojas porque el paso
estaba escrito y nada lo controlaba). Gancho `pre-push` versionado en
`pruebas/ganchos/`, prendido por el SessionStart de `.claude/settings.json`
con `core.hooksPath`. Atrapa todo push rojo, de día y de noche, de
cualquier cambio, sin depender de que alguien se acuerde.

**Los casos juntos, en principios** (tanda 1 del repaso, 27-nov). Las
reglas de `revisor-ux.md` ya no nombran el caso, salvo como ejemplo:
(1) un grupo junta lo de igual alcance; (2) lo principal de cada pantalla se
lleva el lugar que sobra; (3) todo texto que promete algo se coteja con lo
que hace; (4) una marca, un significado en toda la app; (5) toda regla nueva
se barre por todas las pantallas, y la de compu por los dos monitores; (6)
lo que mide el arnés atrapa lo conocido: un número que rompe una regla es
hallazgo sin OJO; (7) la zona en todos sus estados, incluidos todo
prendido/apagado, cero/pocas/muchas, empezar/mitad/terminada, cada corte
del CSS y el medio de cada tramo, y un estado nuevo con lo que ya estaba;
(8) un camino nuevo hacia una pantalla vieja se mira en celu y compu; (9) el
desenlace de cualquier cosa pesa; (10) las variantes con la configuración de
fábrica de cada ancho.

**Tanda 2 del repaso** (28-nov): en `revisor-ajedrez.md`, siete reglas
pasan a cuatro principios —todo criterio en cada rama y con dos piezas
haciendo lo mismo; la pieza que nombra la frase contra lo que come el
motor, probada donde los atajos difieren; un barrido en cero solo prueba
lo que mira; toda entrada de afuera por la misma limpieza—; en
`revisor-codigo.md`, "¿si borro lo que cuida, se pone roja?" para toda
prueba, medida o regla del mono, y el código muerto de cualquier opción
descartada (no solo la de la v0.160); `revisor-rumbo.md` ya estaba escrito
contra la causa. En `TAREA-NOCTURNA.md` y `pruebas/tira.mjs`, la que estaba
contra el caso: las variantes de compu salían a 1000 y 1280, y desde el
27-nov se miran también los monitores de 1366 y 1920; ahora `pantallas()`
y `mirar` toman los tamaños de un solo lugar (`COMPU`).

Una línea por caso: qué se escapó, en qué versión se hizo y en cuál se vio,
la causa y qué se cambió. Los catorce primeros salieron del análisis del
22-nov-2026 sobre los lavados de cara de la etapa 1 (9 de 14 son A, B o F: la
zona se juzgaba en el único estado, ancho o pantalla que traía el arnés).

- **Los encabezados de la planilla corridos hasta 100 px, y una columna
  entera de "·"** · maqueta de la v1.8 (revisor de UX, mismo día) · B y C:
  se miró que el encabezado existiera, no que cayera sobre lo suyo, y la
  partida de prueba no traía reloj · `mirar` mide en toda tabla con thead
  y toda grilla con `data-encabeza` que cada encabezado caiga a 4 px de un
  texto de su celda, y avisa de columnas de puro relleno. Atrapa las
  tablas del Mes, el Resumen, Estadísticas y las que vengan.
- **La cabecera partida en dos con las tres mejores abiertas** · v1.8
  (revisor de UX, mismo día) · A: se midió el alto en tres estados, todos
  con las mejores cerradas · `mirar` avisa de toda pieza partida (mismo
  borde de color, hueco o radio en la unión) y prende, fotografía y apaga
  todo `[aria-pressed]` a la vista, como con las pestañas. Atrapa la
  tarjeta de la variante, Posiciones y todo botón que se prenda.
- **Las citas de renglón de la hoja de ruta, apuntando a nada** · la
  partición del 25-nov, lo vio el revisor de rumbo el 28-nov · G: la
  partición corrió toda la numeración y nadie revisó las referencias ·
  regla en "Cómo entra lo nuevo" (un ítem cita pedazo y función) y chequeo
  en `npm test` sobre los ítems abiertos. Atrapa cualquier referencia que
  corra un cambio futuro, no solo estas.
- **La v1.7 amontonaba los componentes del celu, y escondía los ceros para
  que entrara** · v1.7, lo vio Juan el 28-nov (*"no me gusta ninguna… se
  trató de amontonar todo"*) · D por tercera vez en dos días sobre la
  compu (la Partida y Posiciones el 27-nov) y B: las cuatro variantes
  reubicaron piezas del celu sin que nadie preguntara cómo serían si
  hubieran nacido en la compu; E: sacar los ceros se aceptó para que
  entrara la tabla · la regla ya estaba en `revisor-ux.md` y `DISENO.md`
  §3 (v1.7.2), pero la ve solo quien juzga; ahora también un paso en
  `TAREA-NOCTURNA.md` (3) para quien dibuja: antes de dibujar, cómo lo
  resuelve una referencia de escritorio, y una variante sale de ahí.
  Atrapa Ajustes, el inicio, Posiciones y todo ítem de compu que venga.
- **El arreglo de la tarjeta que calza con la posición del ítem y falla en
  otra** · v1.2.2 (h4) y v1.7.1 (Bxa7), B repetida · la regla del revisor
  de ajedrez nombraba el desempate; ahora un paso en `TAREA-NOCTURNA.md`
  (4) para quien programa: todo arreglo de la tarjeta se prueba en otra
  posición y con otro mecanismo antes del revisor. Atrapa toda frase que
  se arregle, no solo los desempates.
- **Empezar de nuevo y Armar adentro de las perillas de nivel y color** ·
  v1.2 y v1.4, lo vio Juan el 27-nov (la v1.6 lo arregló) · D: el criterio
  del revisor ubicaba los controles por frecuencia ("lo de una vez, a la
  hoja") y no por alcance (ajustar la partida o tirarla) · regla en
  `revisor-ux.md` y `DISENO.md` §3: un botón agrupa lo que tiene el mismo
  alcance; el ícono promete uno solo.
- **El tablero de Posiciones en la compu, chico con media pantalla vacía** ·
  v1.1.1 y v1.2.1, lo vio Juan el 27-nov (la v1.6.1 lo arregló; además
  estaba en Relleno desde la v1.1 sin tomarse) · D y E: se cuidó que
  entrara sin scroll con el final, y nadie preguntó qué es lo único que hay
  en la pantalla; la columna de dos quedó "para otra noche" · regla en
  `revisor-ux.md`: en la compu, si el tablero es lo único que importa,
  toma el alto entero y lo demás va al costado; y `mirar` mide el lado a
  1280 × 800 (OJO por debajo de 700).
- **La cabecera de la columna de Posiciones corrida 21–42 px del tablero**
  · v1.6.1 (revisor de UX, mismo día) · B: se dio por bueno el
  `margin-top` escrito sin medirlo, y una regla del celu más específica le
  ganaba · `mirar` mide `alineaCab` (OJO si pasa de 2) y que un menú
  abierto se cierre al cambiar la ventana.
- **El "+" de Posiciones con 34 de toque** · v1.6 (revisor de UX, mismo
  día) · C y E: `mirar` imprimía "chicos btnPosNueva 34×34" sin OJO y no
  se leyó · "toque, posición" avisa con OJO si hay chicos o pegados.
- **"Desde esta posición" no hacía lo que decía** · v1.6 (revisor de UX,
  mismo día; se le había escapado también al elegir la C) · D y B: el
  rótulo de la variante se copió sin mirar `deNuevoPos`, y la hoja se miró
  con la posición terminada (el botón apagado) · regla en `revisor-ux.md`:
  el rótulo se coteja con la función que llama y una hoja de opciones se
  mira con todas prendidas.
- **"Se planta" callado también en el puesto de manual** · v1.5.1 (revisor
  de ajedrez, misma noche) · C: en las partidas de prueba ninguna jugada
  tranquila de caballo llega a un puesto con cambio parejo, así que
  `frases` daba las mismas 11 con los dos criterios · la prueba de unidad
  fija la frontera (Nd5 apoyado en e4 contra un Nf6 se planta; Nxd7 Nfxd7
  no). Cuando `frases` no distingue dos criterios, se arma la posición de
  la frontera a mano.
- **Las comidas de la compu contadas contra el juego completo en una
  partida desde una posición** · v1.5 (revisor de UX, misma noche) · A y C:
  la Partida nueva se miró solo en el celu, donde las comidas no se ven, y
  `mirar` no llevaba esa Partida a la compu · `mirar.mjs` suma "partida
  desde una posición" a 1280 contando las piezas de #cArriba/#cAbajo (OJO si
  no dan 0), y regla: una partida que entra a la Partida por un camino nuevo
  se mira también en la compu.
- **El FEN de la cabecera de un PGN llegaba al motor sin limpiar** · v1.5
  (revisor de ajedrez, misma noche) · B: la limpieza de la v1.1 vivía en
  Posiciones y el FEN de afuera entró por un camino nuevo; C: todas las
  partidas de prueba arrancan de la inicial · `limpiarFen` pasa al bloque de
  análisis y `prepararPartida` la usa; prueba de unidad con "KQkq" sin
  torres; regla en `revisor-ajedrez.md` (todo FEN nuevo hacia el motor, por
  `limpiarFen`).
- **Un revisor vació el scratchpad compartido** · v1.5 · D: la regla decía
  "borrá tus andamios" sin decir cuáles · regla en `revisor-ux.md` y
  `revisor-ajedrez.md`: se borra por nombre, nunca la carpeta.
- **"Atrapa…" callado con dos atacantes comibles por separado** · v1.4.1
  (no salió) · D: "con dos atacantes y uno solo comible, la trampa sigue"
  se escribió como "si todos son comibles, se calla"; C: ninguna partida de
  prueba tiene una trampa con dos atacantes · la prueba de unidad suma
  Bd8 en `8/7k/8/1p1n1p2/2P1P2B/P5P1/1P3P2/6K1 w`, y regla en
  `revisor-ajedrez.md`: lo que "el rival puede deshacer" se verifica
  jugando la respuesta y con dos atacantes.
- **Armar posición: la columna de la compu fuera de la pantalla, el "‹" y
  las piezas a 386 sin 48 de toque, y la pieza elegida igual al foco** ·
  v1.4 (no salió) · A y C: el arnés miraba 999 y 1000, no el medio del
  tramo nuevo (768–999, donde el body mide 700 como mucho), y `toques()`
  corría solo a 412; C: "chicos" se imprimía y el OJO no lo miraba; D: el
  revisor pidió para la elegida el anillo del foco · `mirar` mide Armar a
  cada lado de cada corte y en el medio, el margen derecho del último
  control, los toques también a 386, frena con los chicos, y compara la
  elegida con el foco; regla en `revisor-ux.md` ("Lo elegido no se parece
  al foco"). Para quien programa: un número del resumen que no está en la
  condición del OJO no está aprobado.
- **La Partida corrida sin riel en la compu, y el título de Posiciones 4 px
  adentro** · v1.3.1 y v1.3 (no salieron) · F: se miró la pantalla que
  tenía el riel y no las que se corrían sin tenerlo; C: "bordes en la
  compu" mide que abran en el mismo x, no si el corrimiento tiene motivo;
  G: al sacar el "‹" quedó su margen · `mirar` mide que la Partida de la
  compu no tenga riel a 1000, 1110 y 1270, y el título de Posiciones al ras
  de Deshacer por Range. Y una mía: probé el riel en la Partida con la
  evaluación horizontal porque la maqueta arrancaba en el celu, y la de
  fábrica en la compu es la barra (A: estado no mirado); `mirar` sí la usa.
- **Las variantes de la barra de módulos, solo de celu y con un mes de una
  partida** · maqueta del 26-nov (no salió) · B+F: el ítem hablaba del celu
  y nadie dibujó PC (abajo, a 1280, la barra no servía); A+C: "el inicio al
  fondo" con una sola fila no scrollea · `pantallas()` fotografía cada
  variante también a 1000 y 1280 sin que se lo pidan; `mirar` mide la barra
  con un mes largo al fondo y que a 1000 sea vertical (con la v1.3).
- **El descuento de "queda comible" sin la coronación, y `frases` ciego a
  `colgada`** · v1.2.3 (no salió) · B: el descuento se escribió de nuevo en
  vez de copiar el de `cambio` (lo comido más lo coronado); C: `frases` arma
  la fila a mano y nunca calculaba `colgada`, así que "0 diferencias" no
  probaba nada · `frases` calcula `colgada` en la pasada [error]; regla en
  `revisor-ajedrez.md` ("un descuento de material se copia de `cambio`").
- **Bxa7 nombra el alfil y no la dama que destapa** · ya estaba; lo vio el
  revisor de ajedrez en la v1.2.3 · B: la regla "lo que el motor come dice
  qué se pierde" de la v1.2.2 se aplicó solo a `siguen` · regla en
  `revisor-ajedrez.md` (vale para toda pieza que come `mejorRival`); el
  arreglo, a Arreglos.
- **"Tu peón queda comible" con la dama colgada al lado** · ya estaba;
  lo vio el revisor de ajedrez en la v1.2.2 · B+C: el ítem se encuadró
  sobre h4, el único caso sin otro mecanismo, y `frases` no puede verlo (el
  falso nunca come una pieza que venía colgada) · pruebas de g4, Ba6, Rb1 y
  c3, y regla en `revisor-ajedrez.md` ("lo que el motor come dice qué se
  pierde").
- **La hoja de Posiciones a 3 px del tablero a 745, "Otra vez" sin nada
  que hacer y el final a 22/600** · v1.2 (no salió) · A+C: el arnés medía
  la hoja a un solo alto (760) y entraba al final siempre jugando; D: nada
  comparaba la tipografía contra §1.4 · renglones "hoja sobre tablero",
  "llega terminada" y "títulos" en `mirar`.
- **La variante D tapaba Deshacer al terminar** · maqueta del 26-nov (no
  salió) · A: el final se dibujó como un estado aparte y no como la misma
  zona con algo sumado · `mirar` mide la fila y el tablero con 0 jugadas, a
  mitad, con mate y con ahogado (dos posiciones de una jugada al final del
  arnés, porque `mirar mate` se cae antes).
- **Prevención de Posiciones hecha** · 26-nov · `mirar` abre el link, juega
  la partida de prueba contra el falso (que ahora contesta `position … moves`)
  y mide: Deshacer no se mueve con 36 jugadas (0 y 0), nada se corta a 386,
  en la compu entra sin scroll. Y un renglón "toque" en las cuatro pantallas
  del celu. Lo primero que mostró: los botones de Posiciones miden 44 de
  alto (al lavado de cara) y cinco controles viejos no llegan a 48 (a
  Relleno).
- **Posiciones se armó sin variantes y se ve armada, no diseñada** · v1.1 →
  lo vio Juan el 26-nov ("los botones están raros") · D+F: el ítem hablaba
  de lo que hace y no de cómo se ve, así que no lo traté como forma nueva;
  el revisor juzgó medidas (toque, espacios, pliegue) y aprobó sin
  preguntarse si la pantalla se veía pensada · regla en `TAREA-NOCTURNA.md`
  (pantalla nueva = variantes antes del código) y en `revisor-ux.md` (sin
  variantes no se aprueba).
- **Posiciones con FEN imposibles de contenido** · v1.1 (no salió) · D+C:
  creí que chess.js validaba el FEN y solo valida la forma; probé solo FEN
  bien formados · pruebas de unidad con los imposibles (enroque sin torre,
  peón en la octava, al paso sin peón) y regla en `revisor-ajedrez.md`.
- **El al paso que `limpiarFen` deja pasar** · v1.1.2 (leve, a Arreglos) ·
  D: el revisor pidió una condición incompleta y no se comparó con la de
  Stockfish · regla en `revisor-ajedrez.md`: copiar la condición de
  Stockfish y compararla con su `d`.
- **La triple repetición sin historia** · v1.1 (no salió) · D: los estados se
  probaron desde una sola posición · prueba de unidad con la repetición.
- **Posiciones: botones de 36, que se corrían, y el final sin peso** · v1.1
  (no salió) · A+C+F: se miró con 0–2 jugadas, `mirar` no pasa por ahí y
  §1.7 no se mide · regla de peso en `revisor-ux.md`; la pasada de `mirar`
  con 40 jugadas y el toque medido, pendientes.
- **Fundido de la lista solo abajo** · v0.179 → v1.0 · A+B: el ítem decía
  "el borde de abajo" y el arnés fotografía la lista solo arriba de todo; el
  revisor eligió las variantes en ese único estado · los estados de la zona
  en `revisor-ux.md` y la lista bajada en `mirar.mjs`.
- 1 · [PC] La barra horizontal no se alineaba con la columna · v0.125 →
  v0.132 · A: se midió con la vertical, la de fábrica · estados de la zona
  (cada opción de Ajustes).
- 2 · [PC] El inicio corrido a la izquierda · v0.122 → v0.145 · G: la Partida
  se rehízo después y nadie comparó bordes · bordes entre pantallas en
  `mirar.mjs`.
- 3 · [PC] La banda del hover en los títulos del Mes · → v0.146 · A+C: el
  arnés nunca hace hover ahí · hover en `mirar.mjs`.
- 4 · "48 %" y "48.0%" en la misma pantalla · v0.156 → v0.157 · D · regla
  nueva obliga a barrer (`TAREA-NOCTURNA.md`).
- 5 · [PC] La lista cortada a mitad de fila · v0.135 → v0.149 · E: "medio
  renglón se acepta" · lo aceptado vence (`revisor-rumbo.md`).
- 6 · [PC] "la juga…" a 1000 · v0.125 → v0.150 · A: el corte se movió a 1000
  y a 1000 justo no se midió · anchos de corte en los estados; chequeo de "…"
 .
- 7 · Los bordes de la tira en "la lista abajo" · → v0.160 · A+C: opción
  que no era de fábrica · estados de la zona; dial en `mirar.mjs`.
- 8 · [PC] La caja vacía de las tres mejores · v0.150 → v0.151 · E: se vio
  vacía y se aceptó · lo aceptado vence.
- 9 · [PC] El "·" suelto en las filas sin reloj · → v0.179 · F · "¿dónde más
  vive esto?" en `revisor-ux.md`.
- 10 · [PC] "Partida por partida" estirada a 640 · v0.148.1 → v1.0 · F: la
  maqueta se armó solo sobre el inicio y la fila es la misma en el Mes ·
  "¿dónde más vive esto?".
- 11 · El renglón técnico de la cabecera del Mes · v0.108 → v1.0 · E · lo
  aceptado vence.
- 12 · La precisión "84.6" y "85" · v0.158 → v1.0 · B: el barrido de las
  tasas no tocó la precisión · regla nueva obliga a barrer.
- 13 · "Mediana 0.00" sin decir de qué · v0.174 → v1.0 · F: cambió el cálculo
  y no se miró el rótulo · "¿dónde más vive esto?".
- 14 · [PC] La barra y la curva brillan más que la tarjeta · → v0.179 · B: la
  regla era de la barra de progreso y no se aplicó a las otras · regla nueva
  obliga a barrer.
- **Prevenciones de los casos 1–3, 6, 7, 9, 10, 13 y v0.179, hechas** ·
  22-nov · `mirar.mjs` suma las capturas y medidas de los estados que
  faltaban y el Mes de cinco partidas (§2 del traspaso, "Los estados que
  faltaban"). El caso 7 ya tenía la suya (`prueba-forma-abajo`). Lo primero
  que mostró: la Partida no abre en el borde del Mes (a Relleno).
- **Qxf6 "queda comible" en un cambio de damas, y "Atrapa la dama" con el
  alfil comible** · ya estaban; los vio el revisor de ajedrez en la v1.0.2
  · D: no había regla de que la frase sobreviva a la respuesta del rival ni
  de que se descuente lo comido · regla en `revisor-ajedrez.md` (jugar la
  respuesta obvia y la del motor; recorrer todas las legales de las PGN
  antes y después) y los dos a Arreglos con sus FEN.
- **[PC] La Partida no abre en el borde del Mes y el inicio** · el inicio
  se alineó con el Mes en la v0.145/v0.154 y la Partida nunca entró en esa
  comparación → lo mostró el arnés el 22-nov · F+B: la regla "mismo borde"
  se aplicó a las dos pantallas donde nació y no se buscó dónde más valía
  (la Partida tiene su propia grilla, 680 + 380) · el renglón "bordes en la
  compu" de `mirar.mjs`, que además avisa con OJO si a un mismo ancho las
  tres pantallas difieren en más de 2 px; el arreglo, en Relleno.
- **"Defiende" cuando se comió al atacante, y en el enroque** · v1.0.4 (antes
  de salir) → revisor de ajedrez · A+C: la frase nueva se probó solo en las
  posiciones que pensó quien la escribió (Bh6, Bb5, d3), y Bxd4 —que come al
  peón que atacaba al caballo— estaba entre las legales de la partida de
  prueba; el revisor lo vio recorriendo todas las legales contra la versión
  anterior · `npm run frases` hace ese recorrido en un comando (2.312
  jugadas, ~25 s) y lista lo que la tarjeta dice distinto; paso nuevo en
  `TAREA-NOCTURNA.md` (4) antes de pasar al revisor de ajedrez.
- **"Defiende… a tiro de un peón" en cxd4** · v1.0.4, segunda vuelta → el
  mismo revisor de ajedrez en la tercera · B: el arreglo que propuso ("sigue
  atacada") no se cruzó con el motivo "menor", y las partidas del repo no
  tienen ese caso, así que el recorrido no podía verlo · regla en
  `revisor-ajedrez.md`: los criterios de "sigue atacada" se prueban con cada
  motivo y con el atacante comido mientras queda otro; y la prueba de unidad.
- **"Te quedás con la pareja de alfiles" con el otro alfil colgado** · ya
  estaba; lo vio el revisor de ajedrez en la v1.0.6 (antes de salir) · B+C:
  el ítem (escrito por el mismo revisor) hablaba del alfil que comió y el
  arreglo miró solo ese; Nxc4 decía lo mismo antes y después, así que
  `npm run frases`, que lista diferencias, no podía mostrarlo · `--frase` en
  `frases.mjs` (todas las jugadas donde sale la frase), paso en
  `TAREA-NOCTURNA.md` (4), regla en `revisor-ajedrez.md` (las frases de estado
  se prueban contra todas las piezas que las sostienen) y la prueba de unidad.
  "Se planta", con la misma falla, a Arreglos.
- **El cartel rojo falso con la red lenta** · ya estaba → visto el 25-nov
  (revisor de código) · C: el mono frena la API y el motor, pero los
  archivos de la app llegan siempre al toque · el mono demora `chess.js` 7 s
  en uno de cada cuatro recorridos y vigila el cartel (regla 11); nació en
  rojo con la semilla 1.
- **Dos funciones muertas (`entregaMaterial`, `atacadaPor`)** · v0.134 y
  antes → 25-nov · G: el uso se mudó a otra función y la vieja quedó; una
  prueba exigía que existiera · chequeo 6bis de `estaticos.mjs` (toda función
  de nivel superior tiene quien la llame), y las dos fuera en la v1.0.8.
- **"Destapa" cuando la jugada desclavaba al atacante** · v1.0.7 → visto en
  la misma noche (revisor de ajedrez) · D+B: la regla se pensó para la línea
  abierta del ítem y "antes nadie atacaba" no distingue cómo apareció el
  ataque · regla en `revisor-ajedrez.md` (una frase de mecanismo se prueba
  contra los otros mecanismos) y la prueba de unidad con Be2.
- **`npm run frases` no veía las frases de la jugada mala** · v1.0.4 → v1.0.7
  · C: la fila iba sin pérdida, y "no cambia nada" se leyó como cobertura en
  el traspaso · `frases.mjs` dice cada jugada como buena y como error.
- **El mapa del §3 mandaba el arrastre a `tablero.js`** · etapa 2 → visto la
  misma noche (revisor de código) · F: la fila se escribió con el encabezado
  y las funciones de cada pedazo, sin buscar dónde se enganchan los eventos ·
  chequeo 0bis de `estaticos.mjs`: cada nombre de una fila del mapa tiene que
  estar en ese pedazo (y una fila por pedazo: la primera versión daba verde
  sin encontrar el mapa; una prueba se prueba también quitándole lo que lee).
- **Le pedí al revisor juzgar un texto que en modo simple no se ve** · v1.0.9
  · A: miré el cambio en el código y no la pantalla en el modo de Juan ·
  paso en `TAREA-NOCTURNA.md` (4): la captura de un cambio se saca en modo
  simple y se dice si lo cambiado se ve ahí.
- **Buscar no responde mientras carga el módulo** · ya estaba → v1.0.9
  (revisor de UX) · C: nadie tocó nada antes de `MODULO_OK` · prevención
  pendiente en el mono; el arreglo, a Arreglos · las dos hechas en la
  v1.0.10 (regla 6bis del mono: toca Buscar antes de `MODULO_OK`).
- **El arreglo de Buscar repetía todos los botones** · v1.0.10 (primera
  vuelta, no salió) · A+F: probé un solo botón (Buscar) y el oyente era para
  todos los `button[id]`; no me pregunté dónde más vive · la regla 6bis toca
  un botón al azar y vigila que al arrancar no se abra nada, no haya diálogo
  ni descarga.
- **El aviso de Buscar prometía con el módulo roto, y el guardado pisaba lo
  escrito** · v1.0.10 (segunda vuelta, no salió) · A: probé solo el camino
  feliz (módulo lento, sin usuario guardado); el arnés arranca sin usuario
  guardado y el revisor dejó el caso roto sin mirar en la primera · la regla
  6bis escribe otro nombre y mira a quién se pide, y uno de cada tres
  recorridos lentos rompe `chess.js` y mira el aviso.
- **La app en la compu, una de celu acomodada** · Juan, 27-nov, usándola un
  día en la PC · C: el arnés miraba la compu solo a 1280×800, donde no se ve
  ni la columna centrada de 1920 ni la Partida que no entra a 1366×768; D:
  "PC aprovechada" no decía qué era aprovechar, y se leyó como "que entre y no
  se rompa"; E: "Juan no usa la compu" bajó la vara en cada decisión de PC; B:
  la regla de la v1.6.1 (en la compu, menú y no hoja) se aplicó solo en
  Posiciones · `mirar` saca y mide los dos monitores con cuatro OJO (ancho,
  tablero, hojas, botones de dedo), `DISENO.md` §1.12 dice qué es aprovechar
  la compu, y el revisor de UX juzga contra eso, se pregunta si existiría así
  en lichess de escritorio y barre cada regla de compu nueva por todas las
  pantallas.
- **El desempate de lo que come el motor comparaba contra la pieza movida**
  · `siguen` desde la v1.2.2, copiado a `nuevas` en la v1.7.1 (no salió) ·
  B: el ítem se encuadró sobre Bxa7, donde la pieza que cuelga no tiene
  defensa y "lo que vale la movida" es "lo que se lleva el rival"; C:
  `frases` nunca come lo que la jugada deja colgada · `cambio` expone `neto`
  y los dos desempates lo usan; prueba de unidad con Rbxd5 y Rcxd5 (cambio
  con recaptura y el motor comiendo otra torre); regla en
  `revisor-ajedrez.md`: todo desempate así se prueba con un cambio con
  recaptura. Atrapa los dos bloques y los desempates que vengan.
- **La jugada elegida fuera de vista en la planilla** · v1.7, primera
  vuelta (no salió; se le pasó también al revisor en la maqueta) · A: se miró
  la foto de la zona nueva y no si "la elegida a la vista" seguía valiendo
  con otro alto de lista o con la lista escondida · `mirar` mide en toda
  captura de monitor que lo elegido adentro de algo con scroll propio caiga
  en su caja visible, y pasa jugadas con la otra pestaña puesta antes de
  volver. Atrapa también la lista del Mes, la de Posiciones, cualquier menú
  con la opción elegida y la vuelta de toda pestaña.
- **Las pestañas de la Partida dibujadas en un solo estado** · maqueta de la
  v1.7 (no salió) · A: la variante D se fotografió con la pestaña Jugadas y
  con la de Resumen, pero se midió solo la primera; en la otra "‹ ›"
  desaparecían y la tabla quedaba cortada sin aviso · `mirar` toca todo
  `[role=tab]` a la vista en cualquier pantalla de compu, con foto y medida,
  y avisa si un botón de afuera del contenido conmutado deja de verse o si
  algo con scroll propio no entra sin fundido ni barra. Atrapa también las
  pestañas que vengan en Posiciones, Ajustes o el Mes, y cualquier lista o
  menú con scroll propio cortado, haya o no pestañas.
- **Repaso contra la causa, tanda 1 (el registro y `revisor-ux.md`)** ·
  27-nov · siete reglas escritas contra su caso pasan a principio (arriba,
  "Los casos juntos"): el rótulo de un botón → todo texto que promete algo;
  lo elegido y el foco → una marca, un significado; Posiciones en la compu →
  lo principal de cada pantalla; "999 y 1000, 1109 y 1110" → cada corte del
  `@media` y el medio del tramo; el resultado de Posiciones → todo
  desenlace; la hoja de opciones apagada → todo prendido y todo apagado; y
  se suman tres que el registro tenía solo para quien programa (el número
  sin OJO, el camino nuevo, las variantes con la de fábrica de cada ancho).
- **Posiciones sin OJO y todavía de celu** · Juan, 27-nov, el mismo día de la
  prevención de arriba · D otra vez: las cuatro medidas nuevas eran los
  síntomas de la Partida (un botón con nombre, Ajustes), no el criterio, y
  Posiciones y Armar no estaban en el recorrido de monitores (C) · `mirar`
  mide en toda pantalla de compu los botones de dedo, los de solo ícono no
  universal, el "Listo" adentro de lo que se abre y la columna vacía al lado
  del tablero, y recorre el menú de Nueva partida y Armar; `DISENO.md` §1.12
  suma las filas de botones con ícono, menús y panel, y dice que cero OJO no
  es aprobado. *Regla general*: una prevención se escribe contra la causa,
  no contra el caso que la destapó.
- **`npm test` rojo en `main` desde la v1.8.1** · 28-nov, noche · dos
  chequeos que saltaban sin error de verdad (`filaPeon` contenía el rastro
  `aPeon`; "~240 vacíos" pasaba por cita de renglón) y nadie los vio
  porque se pusheó sin correrlo (C: el paso estaba escrito, nada lo
  controlaba) · las dos pruebas buscan la forma y no el pedazo de texto
  (la palabra entera; un número pegado a un archivo o a "renglón"), lo que
  atrapa también los nombres y medidas que vengan; y el gancho pre-push,
  pendiente del permiso de Juan.
- **Las dos prevenciones de la v1.8, hechas** · 28-nov, noche ·
  `recortados()` en `tira.mjs` barre toda la página (no un id) y lo usan
  `pantallas()` contra su línea base en cada tamaño y `mirar` en los cinco;
  `abrirApp()` vigila toda la sesión el anillo de foco que deja un clic, en
  todo elemento, para `mirar` y toda maqueta. Lo primero que atrapó es de
  verdad: Esc y volver a abrir con el mouse deja el anillo en "Listo"
  (a Relleno).
- **Ajustes de la compu (v1.9), tres cosas que se escaparon** · 28-nov,
  noche · (1) la maqueta inventó una segunda marca de lo elegido (18 % sin
  peso) existiendo la de la app (D: la regla estaba y nadie la medía) →
  `mirar` junta los fondos de todo lo elegido y avisa si hay más de dos;
  (2) el menú se midió contra el tablero y no contra los vecinos de la otra
  tuerca, y pisaba la lista del inicio (F) → `mirar` mide lo que cuelga
  contra todo vecino, desde las dos tuercas, y `revisor-ux.md` lo pide para
  todo botón que abra algo; (3) las alturas de compu se miraban a 768 y la
  notebook real deja 657 (C) → `mirar` mide `sobra657` en toda pantalla de
  monitor (lo primero que atrapó: la Partida y Armar, a Relleno); y la
  proximidad (renglones de una fila tan separados como las filas, D) →
  regla en `revisor-ux.md`, y la medida queda pendiente. Se propone a Juan
  sumarla a `DISENO.md` §1.5 (no se cambia el sistema de noche).
- **La repetición con el al paso clavado** · 28-nov, noche, primera vuelta
  de la v1.9.1 · el arreglo copió la condición de Stockfish de donde carga
  un FEN (`set`) y no de donde juega (`do_move`), y se probó solo sin
  comedor y con un comedor libre, no la rama "puede comer pero es ilegal"
  (B) · regla en `revisor-ajedrez.md` (la condición del lugar donde se usa,
  comparada contra `d` después de jugar) y una prueba que compara
  `juegoPos` contra una cuenta independiente por jugadas legales en 600
  partidas al azar, que atrapa cualquier diferencia futura con el
  reglamento y no solo estas posiciones.
- **La tira de variantes de compu, ilegible otra vez** · Juan, 28-nov
  (segunda vez) · `pantallas()` componía toda captura a 412 de ancho, el
  del celu, así que una pantalla de 1366 quedaba a un tercio; y las fotos
  de cada tamaño de compu salían con el menú cerrado, porque la app lo
  cierra al cambiar la ventana (C: el andamio nació para el celu y nadie
  miró la tira que se manda) · cada captura va a su ancho CSS de verdad,
  de a dos por fila en compu, a 2x la que se manda, más una comparación
  por cada tamaño de compu (`-juntas-1366`, …), y la variante se vuelve a
  aplicar después de cada cambio de tamaño. Atrapa toda maqueta de compu
  y todo estado abierto, no solo Ajustes.
- **La comida desaparecía al arrancar la jugada** · revisor de UX, 5-dic,
  sobre la v1.33 (ya estaba en la pieza del motor de la v1.23) · al
  redibujar con la posición nueva la comida ya no está, y la que come
  viajaba a una casilla vacía; en la v1.23 y en el primer bloque "el
  movimiento" de `mirar` se probó una sola jugada, que no come (C y A) ·
  arreglado con una copia de la comida que se ve mientras dura; en
  `mirar`, cada clase de jugada que se desliza (normal, comiendo, enroque,
  y al paso en Posiciones), para adelante y para atrás, pausada a los
  45 ms: OJO si alguna casilla ocupada antes de la jugada, salvo de donde
  salen la pieza y la torre, no muestra una pieza. Probada con el error de
  vuelta (marca la comida de exd4 y el peón del al paso). Atrapa toda pieza
  que parpadea o se pierde a mitad de cualquier movimiento, en los dos
  tableros y en los que vengan.
- **El número de la barra saltaba de punta a punta mientras pensaba** ·
  revisor de UX, 9-dic, sobre la v1.41 antes del push · con la barra en
  vivo, las cifras de cada profundidad cruzan el cero en una posición
  pareja y el número, que va en la punta del que gana, cruzaba la barra
  entera varias veces por segundo; las variantes se dibujaron en un solo
  cuadro de un estado que es una secuencia (A) · arreglado con `ladoVivo`
  (en vivo se queda del lado donde apareció, salvo fuera de la franja
  40–60); el motor falso manda ahora parciales que cruzan el cero, y
  `mirar` anota cuadro a cuadro la posición del número mientras piensa una
  jugada de la variante: OJO si se corre más de 24 px sin que nadie toque
  nada. Probada con el arreglo apagado (2 saltos en el celu y 2 en la
  compu). Atrapa todo lo de la barra que se actualiza solo dentro de una
  jugada; la misma anotación sirve para el reloj, los contadores y la
  tarjeta cuando llega la fila, el día que se actualicen solos.
- **La barra de una pendiente saltaba al encadenar** · revisor de UX,
  9-dic, sobre la v1.43 antes del push · sin cifra propia, el relleno
  tomaba el de la última posición evaluada antes, y encadenando con la
  flecha pasaba de lo que se veía (el vivo, −0.20) a una cifra de varias
  jugadas atrás; se miró cada estado quieto y no la secuencia (A, **la
  misma causa que el número de la v1.41, el mismo día**) · arreglado
  dejando el relleno quieto donde estaba; `amedias.mjs` encadena ahora con
  la flecha a través de la última analizada y marca OJO si el relleno se
  mueve entre dos posiciones sin cifra propia. Probada con el arreglo
  apagado. Atrapa cualquier zona fija que se repinte con datos de otra
  posición mientras se encadena. Que A se repita en un día dice que la
  secuencia hay que medirla siempre que algo se actualiza o se encadena,
  no solo mirarla: ya está en Prevenciones pendientes (lo general de
  "todo lo que se actualiza solo"), se le suma este caso.
- **La curva no llevaba a las pendientes** · revisor de UX, 9-dic, sobre
  la v1.43 antes del push · se cambió adónde se puede ir y se probó por la
  tira y la planilla, no por cada camino que recorre la partida (B/F) ·
  arreglado (a medias, la curva cuenta sobre la caja y la partida
  enteras); `amedias.mjs` mide que la tira, Fin, el teclado y la curva
  lleguen a la misma última jugada. Probada con el arreglo apagado (la
  curva caía en la 10). Atrapa cualquier camino que se quede atrás cuando
  cambia hasta dónde se navega: las pendientes, el libro, el final.
- **Posiciones no salía en el tablero** · quien programaba, 10-dic, al
  contarle a Juan qué etapas hay · el tablero tomaba Más adelante como "lo
  escrito abajo de la etapa en curso", y al pausar Posiciones (8-dic) quedó
  escrita arriba; el orden de verdad vivía en otro lado, en los "después
  de…" de los títulos (G: un cambio en la hoja dejó mal al tablero; D: no
  había regla de dónde vive el orden) · arreglado; `estaticos` exige que
  todo ítem abierto de Arreglos para abajo sea una tarjeta, que la etapa en
  curso sea la primera después de Arreglos y que ningún título de etapa
  diga "después de". Probado con la hoja vieja (seis avisos). Atrapa
  cualquier sección nueva o mudada que el tablero no sepa poner en una
  columna, y que el orden de las etapas vuelva a escribirse en dos
  lugares.
- **"Mover a…" abierto tapaba su propio botón** · revisor de UX, 10-dic,
  sobre la prioridad del tablero antes del push · el estado abierto se
  fotografió pero no se midió (A) · arreglado (scrollea solo la lista);
  `abiertoTapado` en `tira.mjs`, en el registro de medidas por captura y en
  el bloque del tablero de `mirar`: todo `[aria-expanded=true]` a la vista
  sigue adentro de la parte visible de cada caja que lo contiene y
  scrollea. Atrapa cualquier plegable o menú, de la app o del tablero, que
  al abrirse se lleve fuera de la vista el botón que lo cierra.
- **Dos Subir seguidos decían lo mismo** · revisor de UX, 10-dic · el arnés
  apretaba Subir una vez (C) · arreglado (la línea dice dónde quedó);
  `mirar` aprieta Subir dos veces y exige que la línea de estado cambie.
  Atrapa cualquier aviso de resultado que diga lo que se pidió y no lo que
  pasó.
- **Enlaces y la × del tablero de menos de 40** · revisor de UX, 10-dic ·
  la medida de toque del tablero era una lista de clases y lo nuevo no
  estaba en ella (C) · arreglado; `bajos40` en `mirar` mide todo botón,
  enlace o campo a la vista (salvo enlaces dentro de un texto corrido), en
  el tablero, la ficha conectada, después de guardar y en Conectar. Atrapa
  cualquier control nuevo del tablero sin tener que nombrarlo.
- **Conectar desde una ficha no volvía a ella** · revisor de UX, 10-dic ·
  no se recorrió el camino entero, ficha → conectar → pegar → volver (A/F)
  · arreglado; `mirar` hace ese camino sin clave y exige terminar en la
  misma ficha con los botones. Atrapa cualquier desvío que deje lejos de lo
  que se estaba haciendo.
- **67 fichas del tablero empezaban con ":" o "."** · revisor de UX,
  10-dic; ya estaba desde el 7-dic y se le pasó también a él · el arnés
  mide cajas y no lo que dice la ficha (C/F) · arreglado; `textoDeFicha` en
  `leer-hoja.js` la usan el tablero y `pruebas/hoja.test.mjs`, que exige
  que ningún ítem de la hoja de verdad empiece con puntuación. Atrapa
  cualquier forma nueva de escribir el origen o el título en la hoja.
- **La × del tablero quedó más baja que el título** · revisor de UX,
  10-dic, segunda vuelta · estaba bien hasta que el arreglo del toque la
  agrandó, y la medida de toque mira el alto y no dónde cae (G) ·
  arreglado (margen negativo arriba y a la derecha); `cruzCorrida` en el
  bloque del tablero de `mirar` compara el centro de la × con el del
  primer renglón del título, con un título de un renglón (Conectar) y uno
  de dos (la ficha). Atrapa cualquier control que cambie de tamaño al
  lado del texto que encabeza una hoja o un panel del tablero.
