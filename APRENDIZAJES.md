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
quedan en el registro. **Tope: 20.** Si pasan, la revisión del domingo las
junta en principios o archiva las que perdieron sentido, con el porqué. Las nuevas van al final de la lista o dentro del principio que les toca, nunca arriba de "Primero" (revisor de rumbo, 26-dic: las ocho de la semana quedaron arriba de este párrafo y "la de más arriba" tomaba siempre la última que entró).

**Juntadas el 20-dic** (revisión del criterio): eran 56, sueltas por versión,
y muchas eran la misma medida pedida para otro caso. Quedan 18, cada una un
principio con sus casos entre paréntesis (la versión y la causa, para
buscarlos en el registro). Las que nombra un ítem de `HOJA-DE-RUTA.md` ("va
con su prevención") conservan su nombre en **negrita** adentro del
principio. El texto de cada una tal como estaba sigue en el historial de git
(`git show 73b19d4:APRENDIZAJES.md`). El "Repaso de las prevenciones viejas,
contra la causa" (27-nov, una tanda por noche) se cierra acá: las ocho que
le quedaban se reescribieron hoy como principios y se juntaron abajo.

**Juntadas otra vez el 27-dic** (revisión del criterio): eran 30 y quedan 18. Las sueltas de la semana entraron al principio que les toca, con su nombre en negrita adentro; los estados (seis) y el contraste (dos) quedaron arriba, donde el revisor de rumbo había puesto las de la v1.64, y ninguna se archivó: todas siguen sin hacer y con sentido. El texto de antes, en el historial de git (el commit de la revisión del 27-dic y su padre).

**Primero** (revisión del criterio, 6-dic: la causa A se repitió unas doce veces en la semana, y el patrón que queda es que **cada medida corre solo en la pasada donde nació**: `costado` solo con nombres largos, v1.29; `reservaPasada` solo en `#vExp`, v1.30; el aviso medido quieto, v1.28; lo fijo solo con el scroll arriba, v1.27). Hechas: la segunda parte del registro (8-dic), "Un rótulo, un sentido por captura" (9-dic), "Un aire que dependía de algo que se esconde" (10-dic), "Todo tramo de ancho, no solo el del ítem" (11-dic), "El dato más largo de todo texto variable, no solo los nombres" (12-dic), y "Todo lo que cambia sin que Juan toque nada, quieto" en cuatro pedazos (16 al 19-dic: la medida, la última partida y el mes; las encadenadas y la barra de vivo a firme; Posiciones mientras contesta el motor; el momento crítico, con su captura `posicion-critico`). Sigue el resto:

- **El contraste, contra lo que de verdad está detrás** (causas A, C, D y F). Juntadas el 27-dic dos que eran la misma medida calibrada contra un solo fondo:
  - **El texto pintado, en toda pantalla y corte** (4-dic y v1.52; causas C, D y A). Para todo elemento a la vista con texto propio, su color mezclado con la opacidad acumulada contra el fondo que de verdad está detrás (`elementsFromPoint` hasta el primer fondo opaco), 4,5 o 3 según el tamaño, con excepciones escritas; y todo `::placeholder` visible tiene que ser un token del sistema y dar 4,5. La primera parte ya es `textoSinContraste` (v1.56, en el registro); falta el placeholder, que quedó en el gris de Chrome en el momento crítico, aprobado por la descripción.
  - **Todo fondo con tinte donde cae una jugada** (revisor de UX, v1.57; no se toma hasta que se aplique de día la A de "estás acá": daría rojo). `elegidaEnCadaCategoria` midió la elegida en cada categoría y no la vecina de su renglón: el `.aca` de la planilla deja siete de once debajo de 4,5, porque la v1.56 calibró los `--ct-` contra `--superficie` suponiendo que era lo más claro donde caen. Generalizarla: por cada fondo con tinte donde puede caer una jugada (`.aca`, `.sel`, el hover de la fila, `--elevada`, `div.var`), pintar las once, el rival y la pendiente como jugada común y medir en el píxel; y en `analisis.test.mjs`, cada `--ct-` contra el fondo más claro de esa lista. Va con el arreglo ("[PC] El renglón de "estás acá" de la planilla baja las jugadas de 4,5"): hoy daría rojo.
  Atrapa todo tinte nuevo de renglón, todo token calibrado contra un solo fondo y todo texto apagado sobre una superficie más clara, en toda pantalla.

- **Los casos del ítem, en `CASOS` con lo que no tienen que decir** (juntadas por el revisor de rumbo, 2-ene: la causa B se repitió en los tres arreglos de tarjeta seguidos —v1.68.1, v1.69.1 y v1.70.1—, los casos del ítem no probaban lo nuevo, y 10 de los 15 Arreglos que quedan son de la tarjeta). Era **«Un caso de la hoja dice lo que no tiene que decir, y una frase de estado que dura, contra una cuenta independiente»** (revisor de ajedrez, v1.68.1; causas B y C). 26...Rab8, uno de los casos del ítem, seguía diciendo "Tu peón de a7 queda sin defender" y no salió en `npm run frases` porque esa tarjeta no cambió: el barrido lista solo lo que cambia. Y "entra en la séptima" se decía de una torre que ya estaba en la séptima (la guarda de "ya estaba" de la columna no se llevó a la séptima). En `frases-motor`: cada entrada de `CASOS` con `noDice: "a7"` (lo que no tiene que decir), verificado en `npm test`; y la regla "una frase de pérdida que se sostiene solo en una respuesta que le cuesta al rival 1 peón o más" da OJO. En `npm test`, toda frase de estado que dura ("entra", "toma", "se planta") contra una cuenta independiente en las jugadas de `pruebas/*.pgn`, como la de la séptima de la v1.68.1. Atrapa todo caso de la hoja que un arreglo deja sin resolver y toda frase dicha sobre una pieza que ya estaba ahí. Y era **«Atrapa», contra la jugada del motor y en `CASOS`** (revisor de ajedrez, v1.69.1; causas B y C: el ítem pedía una regla de `frases-motor` que repetía la cuenta de la guarda, y los tres casos del ítem no estaban en `CASOS`, así que la pasada con motor no los veía). En `contradicciones` de `frases-motor.mjs`: "Atrapa X" y, jugada la `mejorRival`, X sigue en el tablero y fuera de peligro, OJO (habría atrapado 19...Bd6 y 4...Be4). Y a `CASOS`, con sus evaluaciones, los tres FEN del ítem, la trampa de calidad (`6k1/5ppp/8/8/8/3b4/PP5P/6KR b`, ...Be4) y el peón que tapa y se renueva. Lo legal, al lado: la pieza que se pierde igual en la línea del motor no grita. Atrapa todo "Atrapa", "Tapa" o "Salva" que la mejor del rival desmiente.

- **Ninguna casilla sale en dos frases de la tarjeta** (revisor de ajedrez, v1.71.1; causa B: la fusión del ataque doble con "Atrapa" tapó ese mecanismo y no la clavada ni "Descubre"). Una prueba de unidad y una regla de `frases-motor` (OJO en `npm run frases` y en la pasada con el motor): por tarjeta, las casillas de piezas rivales en `sq` de sus frases, y OJO si una sale en dos; lo legal, al lado: las marcas que repiten por diseño ("Tapa el ataque"). Atrapa toda repetición entre el ataque doble, la clavada, atrapar, descubrir, "de paso" y lo que se sume.

**Lo que se ve, medido en toda captura** (causas A y C; van en `mirar` y en
`pantallas()` de `tira.mjs` a la vez, en cada ancho, para que ninguna
corra solo en la pasada donde nació; los estados y el contraste, de arriba,
también son de acá):

- **Nada tapa al tablero ni a lo fijo, en toda captura y toda variante.**
  Una sola medida en `MEDIDAS_POR_CAPTURA`: todo elemento visible y opaco
  cuya caja se cruce con las casillas o las coordenadas del tablero (salvo
  la hoja con `data-velo`), con una barra fija o pegada (o quede a menos de
  8 px, a 386 y 412 con 760 y 745 de alto), o con el fundido o el borde
  visible de una caja con scroll propio que tenga un botón adentro: OJO; y
  en todo recorrido con una animación de `transform`, congelada en el
  medio, lo pintado encima del trayecto. Hoy la del tablero corre solo para
  las hojas. Se repitió tres veces pese a la regla escrita (v1.47 el botón
  detrás del fundido del Resumen a 1280 y 1366; v1.52 la B tapaba la
  primera fila y la D las letras a 1366; v1.54 la hoja de Posiciones entraba
  de casualidad con cuatro filas), y antes la tarjeta del final bajo la barra
  (v1.32), el aviso de prueba (v1.45) y lo que se mueve (v1.23). Atrapa
  avisos, tarjetas, hojas, paneles y movimientos nuevos.
- **Todo texto que cambia, con su valor más largo y sin desbordar.** Por
  pantalla, los botones cuyo rótulo cambia según el estado (Parar/Seguir,
  Copiar/Copiado, Pista/Ver la jugada), los campos de texto libre (60
  palabras: notas, nombres guardados) y la tarjeta con sus textos difíciles
  sacados de `frases-motor.json` (la mala con "Había X", dos frases que no
  entran, el título más largo, que `tira.mjs` pueda fijarlas en una
  maqueta): con el más largo puesto, a 386 y 412, OJO si la `y` de cada
  `.fila` cambia, si `scrollWidth > clientWidth` (**el rótulo más largo,
  también desbordado**: con `nowrap` y `min-width: 0` se sale sin mover
  nada) o si lo último queda fuera de la ventana. Y al revés, **una reserva
  que nunca se puede llenar**: todo `min-height` en `lh` que supere el
  máximo de renglones que el código deja escribir ahí es OJO. (v1.38, v1.45,
  v1.46.1, v1.52, 16-dic; causas A, D y E.) **Y lo que flota** (revisor de UX, 21-dic, variantes del aviso; causa A): la B del aviso salió "no tapa nada" medida con un texto de un renglón y con el más largo tapaba la planilla; `avisoTapa` y la línea `aviso encima:` de `mirar` miden con el texto más largo de los `avisar("…")` de `src/` (grep al correr, no a mano) y con acción, y OJO si en la compu pasa de un renglón.
- **Una marca o una palabra dice una sola cosa** (era "Una marca dice lo
  que es"; el 27-dic absorbió "La acción de un aviso no se llama como un
  botón de su pantalla" y "Los rótulos reservados": la causa B de rótulos
  se repitió cuatro veces en la semana —"se te fue" de la v1.61, que ya era
  `seTeFue`; "Mis partidas" bajo "5 posiciones" y "Deshacer" dos veces en
  la v1.63; "se terminaron" contra "no llega" en la v1.62— pese a la regla
  escrita de grepear `src/`). En `mirar`, por pantalla, OJO para todo
  botón o `[role=button]`: inerte (`.inerte`, `aria-disabled`, `disabled`)
  que conserve `cursor: pointer`, un hover que cambia algo o `tabindex="0"`
  (v1.50, causa G); con borde de `--acento` sin `aria-pressed="true"`,
  `aria-selected` ni `aria-current` (16-dic); con `border-radius` de 50 % o
  más y ancho distinto del alto, o con el círculo con borde de la tuerca
  sin ser la tuerca (v1.47, causa B); un desenlace que dice "se logró" sin
  la marca de cumplido, o al revés (v1.32); un número con decimales dos
  veces en los textos de la misma tarjeta (v1.46.1). **La acción de un
  aviso no se llama como un botón de su pantalla** (revisor de UX, v1.63;
  causa B: "Deshacer" del aviso de empezar de cero caía debajo del Deshacer
  de la jugada): en `tira.mjs`, con un aviso abierto (`AVISOS_DE_BOTON`),
  OJO si el texto de su acción es igual al de un botón visible fuera del
  aviso; lo legal, al lado: "Deshacer" de "Borraste «…»" en la lista, donde
  no hay otro. En `npm test`, las palabras de las categorías (Mejor,
  Genial, Brillante, Excelente, Error, Grave, Omisión, Libro, "la única")
  en rótulos, encabezados y opciones fuera de su sentido, con lista blanca
  (v1.21); y **los rótulos reservados** (revisor de UX, v1.61): una tabla
  chica de rótulos que nombran una medida (Pérdida, Se te fue, Sacaste,
  Precisión…) con el pedazo de `src/` dueño de cada uno, que falla si el
  rótulo aparece en un texto armado en otro pedazo; lo legal, al lado: el
  mismo rótulo en un comentario o en el pedazo dueño no grita. Atrapa toda
  marca, palabra, rótulo o acción reusados para otra cosa, en toda pantalla
  y todo aviso nuevo.
  **La misma elección, la misma cara** (revisor de UX, v1.67; causas F y D: la v1.19 miró "Mueven" de Armar contra el menú de la compu y no contra las otras elecciones de color de la app, y en el celu quedaron tres formas para blancas o negras). En `mirar`, por pantalla y ancho, los grupos de `[aria-pressed]` y los `select` con el mismo conjunto de rótulos (blancas/negras, sí/no, los niveles): su forma (tag, `border-radius`, alto, el elegido con fondo o con borde), y OJO si en el mismo ancho hay más de una. Lo legal, al lado: un select en una zona donde todos los controles son select (la hoja de Posiciones). Y de la segunda vuelta (causa F): OJO si la opción no elegida de un grupo con `aria-pressed` tiene el mismo relleno y borde que un botón de acción de la pantalla a menos de 24 px; lo legal, lo elegido distinguido por algo más que el relleno o sin acciones cerca. Atrapa toda elección repetida con otra cara y todo conmutador que se confunde con una acción.
- **La compu medida como compu** (causa D, la más repetida en la compu).
  En `pantallas()`, OJO cuando a 1366 todas las variantes tienen el mismo
  orden de bloques (v1.55: el celu reubicado); en `mirar`, OJO cuando a
  1366 un tablero que es lo único grande mide menos del 80 % del alto útil
  (v1.1.1); cuántos controles se ven a la vez y en cuántos grupos, contra
  la línea base, OJO si una variante suma más del 50 % o algo que se abre
  muestra más de 12 sin grupos (29-nov, sobrecarga); y `estirados` mide
  desde la etiqueta más larga de cada tabla y compara 1366 con 1920,
  marcando solo si la distancia crece (v1.29, v1.31: hoy da 8 aceptados en
  cada corrida y tapa la señal).

**Lo que se toca hace lo que promete** (causas A, C y D; en `mirar` y en
`sinEstados` de `tira.mjs`):

- **Mouse, teclado y toque prometen lo mismo y cumplen.** En toda fila o
  lista con hover, el foco dibuja lo mismo y del mismo ancho, y si el hover
  cambia algo afuera (el tablero) el foco también (v1.55); todo
  `[role=button]` no nativo con el foco responde a Enter (interceptando el
  `keydown` sintético: apretarlo de verdad saca al arnés de la pantalla,
  v1.20); si el hover tiñe un ancestro más ancho que lo clickeable, un clic
  en su centro tiene que hacer algo (v1.20); después de cada clic, lo que
  quedó bajo el puntero es lo mismo y en el mismo lugar (v1.20, las tres
  mejores bajaban 21 px); en todo botón con `aria-expanded`, con el menú
  abierto, el velo no tapa al que lo abrió ni a sus hermanos, abierto y
  cerrado no se ven iguales, el Tab va en el orden en que se ve y el título
  no repite el botón; dos grupos con los mismos textos (blancas | negras)
  no tienen dos formas (v1.19); lo actual de toda lista con scroll lleva
  `aria-current` (v1.19); y a cada clic de un monitor, OJO si aparece en
  otra caja un texto que ya se veía (v1.45). El 27-dic absorbió tres
  sueltas, con su nombre:
  **el anillo de foco, la misma caja que el fondo** (revisor de UX, v1.60;
  causa A, con la regla en dos archivos: el fondo se estiró en
  `estilos-compu.css` y el foco vive en `estilos.css`): en `mirar`, en cada
  ancho de compu, dar foco con el teclado a todo elemento con fondo de
  hover y comparar la caja del anillo (caja más `outline-offset` y ancho, o
  la de sus `box-shadow` de anillo) con la del fondo pintado (la celda más
  sus `box-shadow` de extensión), OJO si difieren en más de 2 px; lo legal,
  al lado: un botón sin fondo estirado con `outline-offset: 2px` no grita.
  **El hover de los textos tocables** (revisor de UX, v1.63; la otra mitad,
  los modos de `data-modo` en la compu, se hizo el 26-dic): `hoverSinAire`
  en `tira.mjs`, todo `button` de fondo transparente que con `pg.hover` se
  rellena y tiene relleno horizontal menor a 4 es OJO; lo legal, al lado:
  los que anulan el hover (`.enlace`, `.avisoAccion`, `.volver`) y los
  íconos redondos con su ancho. Y **los atajos, completos**: en `npm test`,
  cada `aria-keyshortcuts` de `cuerpo.html` tiene su tecla en la ayuda de
  `?` (v1.45); en `mirar`, a 1366, OJO por cada botón marcado
  `data-seguido` sin atajo (v1.38); y OJO cuando un texto de ayuda nombra
  algo que no está en la pantalla (v1.55). Atrapa todo control, fila,
  menú, atajo, texto que se toca o lista nuevos, en cualquier pantalla.
- **Nada vivo sin salida.** En `npm test`, la tabla de la nota (escuchando,
  escribiendo, abierta, terminada) × (Nota, tocar la tira, Deshacer, jugar):
  el micrófono nunca queda prendido si la caja no muestra lo que se dicta, y
  cada camino se empieza desde algo visible (v1.45); en `mirar`, con
  `QUE_CORRE`, en toda pantalla donde se arranca un trabajo (`ocupado(true)`),
  tocar el que lo arrancó y los demás: OJO si ninguno da un aviso con Parar
  ni se ve `#detener` (v1.46). Y **nada que espera al motor queda colgado
  cuando otro lo cancela** (era "La Pista no queda colgada", v1.58, causa
  A): el mono toca Reintentar o Parar con un trabajo del motor en curso (la
  Pista, las tres mejores, la jugada del rival), y una regla: ningún
  "Buscando…" o "Pensando…" dura más que el motor. Atrapa todo modo con
  algo vivo (motor, Pista, análisis) que otra acción tapa o cancela sin
  soltarlo ni mirar quién lo estaba usando.
- **El mono vigila lo que la app promete.** Reglas en `mono.mjs`: lo que
  dice "faltan N", "Seguir con N más" o "Analizando n de N" es igual a lo
  que se analiza, con una variante (960) en el mes falso (v1.9.2); después
  de todo `irA` que venga de afuera del tablero, `#veredicto` en la ventana
  (v1.51); y con `__criticoSiempre` de vez en cuando, después de toda jugada
  de Juan no queda `#posNotaCaja.critico` (v1.52). Atrapa toda cuenta,
  enlace o aviso atado a una posición que se sume.
- **Todo estado sobrevive a salir y a recargar.** Una prueba que arme un
  `POS` con cada campo que decide algo, lo pase por `datosSigue` y
  `posDeDatos` y compare, con una lista de excepciones con su porqué
  (v1.52, causa B); y **`mono` recarga**: de vez en cuando, en una pantalla
  al azar, recarga y verifica que vuelve a la misma pantalla con lo que
  tenía (9-dic; se prende con "Actualizar lleva siempre al inicio", antes
  daría rojo). Atrapa todo campo o pantalla nuevos.

**Lo que dice la app, contra el tablero y contra sus fuentes** (revisor de
ajedrez y de código; causas B, C y D; en `npm test` y `frases-motor`):

- **Toda frase de peligro se prueba jugando la respuesta.** En partidas al
  azar más casos armados con dos piezas en línea (dama y torre, peón y
  alfil), contra chess.js: **"sin defender" contra chess.js, al azar** (por
  cada `sinDefensa` de `colgadasDe`, cada captura de la pieza nombrada y
  buscar una retoma legal, tiene que dar 0; v1.51), toda pieza "a salvo"
  con atacantes tiene retoma después de cada captura (`enPeligro`, v1.32),
  y "Atrapa" resiste toda respuesta legal del dueño (tapar, jaque
  intermedio, clavar al atacante; 6-dic). Y en `contradicciones`, **una
  frase de pérdida sobrevive a que el rival coma ahí**: si el motor no come
  esa casilla, la mejor captura del rival ahí (guardada en
  `frases-motor.json`) no le cuesta ≥ 1 peón; los cuatro FEN del Arreglo a
  `CASOS` (6-dic). Atrapa toda falsa "sin defender", "a tiro", "atrapa" o
  "pierde", por clavada, línea tapada, al paso o el rey.
- **Las frases coinciden entre sí y con el tablero.** En `contradicciones`:
  **toda pieza nombrada con su casilla está en esa casilla** (antes o
  después de la jugada) y la que da el "jaque descubierto" no se movió, con
  una lista fija de jugadas especiales en `frases` (enroques con y sin
  jaque, coronación comiendo y a caballo, al paso; 9-dic); todo logro de la
  pieza movida lleva `de`, y la regla de logros que se comen copia `laComen`
  (6-dic); dos frases no nombran la misma pieza rival (aplanando las `sq`
  de un ataque doble; 6-dic); y una tarjeta no nombra la misma casilla como
  perdida y como a salvo (v1.32, Qxf7+). Y una frase que se apoya en otro
  texto se prueba con el texto de esa rama: el título de Posiciones sale de
  una función pura y una prueba arma título y renglón para cada valor de
  `objetivoAjeno()` (v1.32). Atrapa toda pareja de frases o de textos que
  se contradigan.
- **Cada categoría pasa por cada regla y cada barrido.** `frases-motor.mjs`
  arma buenas, malas e imprecisión desde una tabla única y una prueba exige
  que cada regla de `contradicciones` cubra o excluya a propósito cada
  categoría (5-dic: `fija` copió una regla de solo malas); y `frases` sin
  motor suma una tercera pasada como imprecisión con otra jugada legal como
  `mejor` (v1.34: su "0 diferencias" no probaba nada de la alternativa).
  Atrapa toda categoría futura que una regla o un barrido se olvide.
- **Un logro o una frase se cotejan con la cuenta del motor, no con un
  atajo** (revisor de ajedrez, pasada del 20-dic; causas C y D). Cuatro
  reglas en `contradicciones` de `frases-motor`: un ataque o un logro de
  una pieza que se pierde en el cambio da OJO (con `cambio.neto` de la
  casilla de llegada, no con el valor de la primera que come; la regla de
  logros copiaba el atajo de `laComen`); "Atrapa X" con una ganancia del
  motor menor que el valor de X da OJO (atrapa todo escape: tapar,
  contraatacar, jaque intermedio); si el rival tiene mate en una y la
  tarjeta no lo nombra, OJO; y "Es una recaptura" entra a `ELOGIO` (una
  mala que solo disculpa). Va con los Arreglos "Ataque doble con una pieza
  que se pierde en el cambio", "«Es una recaptura» disculpa una mala" y
  "Una jugada que deja mate en una no lo nombra" (antes darían rojo).
- **Una cifra que viene de afuera, mirada donde es chica** (era "Un
  porcentaje que viene de afuera, mirado en lo hondo"; revisor de ajedrez,
  v1.60; causa D). Para toda fuente externa (hoy `gente.json`), una prueba
  que la recorra desde la inicial hasta lo hondo y cuente las filas que se
  muestran con menos de su mínimo (`POCAS_GENTE`): todas tienen que salir
  "—" y con su n en el título. Antes de fijar un corte de filas, listar lo
  que queda entre el 1 % y el corte en las posiciones con n ≥ 3.000. Y el
  título de la fila en `mirar`, con cada situación de la fuente (posición y
  jugada, posición sin la jugada, sin la posición), con fila tuya y sin
  ella, y en tu jugada y en la del rival (segunda vuelta: "casi no la
  juega" salía también sin la posición; causa A). Atrapa toda cifra de una
  fuente externa, todo corte elegido por el largo de la tabla y toda frase
  que lea un dato de afuera sin mirar si llegó.

**Del método** (causas B, D y E):

- **Los OJO no se vuelven ruido, ni se leen viejos.** `mirar` guarda los
  OJO de cada corrida; imprime también los viejos de las pantallas cuyas
  capturas cambiaron byte a byte (hash junto a `ojos-*.txt`, v1.28), y el
  resumen dice, por pantalla, los que llevan más de N corridas sin ítem en
  la hoja (v1.10: Armar centrada a 1920 quedó días entre los de siempre).
  Y (revisor de UX, v1.63; las c-*-1366 que vio el revisor decían v1.62.2)
  que `mirar` avise si en `capturas/` hay PNG de maquetas más viejos que el
  último `juntar`. Atrapa todo OJO que se acostumbra y toda captura vieja
  que se juzga como nueva.
- **Cada módulo, una vez, contra "Lo básico de cualquier app de ajedrez"**
  (`NORTE.md`; Juan jugando, 9-dic): la Partida, Posiciones, Armar, el Mes y
  lo que haya (Aprender ya se repasó en la v1.55: el ítem "Aprender: lo
  básico que falta" de la hoja). Por renglón, está, falta (a la hoja) o no
  le hace falta, con el porqué en el traspaso.

- **Las reglas de `frases-motor` de la pasada del 27-dic** (revisor de ajedrez; causas D, C y B). Cuatro reglas y una prueba: OJO si hay "Genial por cruce" o "pasa de A a B" en una buena con la segunda en la misma banda (atrapa todo cruce de banda, en las dos direcciones); OJO si la evaluación de antes es mate a favor, la de después no y la tarjeta no dice "mate" (todo mate soltado, con cualquier vista); OJO a "En cambio," seguido de un aviso o una pérdida (todo `menor` nuevo); OJO a una mala con logro cuya respuesta del rival come algo que no se nombra. Y una prueba de unidad del aviso de ahogado con 1 y 2 jugadas legales, lo esperado como literal (todo plural armado con un número). Lo legal, al lado: la clavada con "…pero puede comerse a la que clava" no grita. Las posiciones reales de la pasada, a `CASOS`.

- **La jugada actual, entera a la vista, y el tablero dibujado igual al que se juzga** (navegar, v1.65; revisores de UX y de ajedrez; causas A y F). `mirar` lo mide solo en la tira de Posiciones ("navegar:"). Generalizarlo en `tira.mjs`, en el registro de medidas por captura: en todo contenedor con scroll de jugadas (la tira de la Partida y la de Posiciones, las planillas de la compu, el explorador), la jugada actual (`.aca`, `.sel`, o la última si no hay marca) entera dentro de su rectángulo visible; lo legal, al lado: la tira vacía no grita. Y una regla del `mono`: después de cada acción, el FEN dibujado en `#posTablero` es `POS.fens[vistaPos()]`, y sin mirar atrás, la última (atrapa todo lo async que cambia qué se ve y repinta a medias: el crítico, la apertura que baja, Maia que llega tarde). Y en `npm test`, cada tecla que atiende `gestos.js` en una vista tiene un `aria-keyshortcuts` o un `title` "(tecla)" en `cuerpo.html` (causa C: Deshacer no lo tuvo desde la v1.2.1; atrapa todo atajo que nadie dice). Y de la segunda vuelta del revisor de UX: (1) en `mirar`, después de un paso de a una con el movimiento prendido, todo contenedor que scrollea y cambió: si llegó entero en el primer cuadro, OJO (causa D/F: §1.8 nombra la tira y la medida quedó atada a `#tiraSc`; atrapa toda tira, planilla o lista que se centre sola); (2) en `tira.mjs`, todo `aria-current` o `.sel` con `cursor: pointer` cuyo clic no cambia nada, OJO (causa A; atrapa cuadritos inertes, jugadas vistas y pestañas activas); (3) en `recortados()`, el primer y el último hijo visible de un contenedor con scroll vertical, partidos más de un tercio, OJO, con `ancho-1366-posicion-atras` en el recorrido (causa A; atrapa toda lista que se posiciona sola). Lo legal, al lado: con `prefers-reduced-motion`, en seco no grita.

- **Lo que va pegado al tablero, alineado a las casillas** (revisor de UX, variantes de la v1.66; causas E y D: la fila del reloj de la maqueta se alineó a la caja del `svg.tab` y no a las casillas, que es lo que el traspaso anotaba desde la v0.93 —"va a volver"—). Un `bordeTablero()` en `tira.mjs` que dé el rectángulo de las casillas, y en `MEDIDAS_POR_CAPTURA` OJO por todo lo que esté pegado arriba o abajo del tablero (a 16 px o menos) con su borde izquierdo o derecho entre 2 y 24 px afuera de las casillas. Lo legal, al lado: lo que va a todo el ancho de su columna y lo centrado. Atrapa toda fila que se alinee al tablero (reloj, comidas, la Nota, la tira, Abandonar) en Partida, Posiciones y Armar.
- **Una maqueta sobre código a medio hacer no duplica un rótulo** (revisor de UX, v1.66; causas B y C: la maqueta sumó una fila "Reloj" falsa en Nueva partida cuando la de verdad ya estaba en `src/` y quedó tapada abajo). `pantallas()` corre `rotulosDobles` en cada estado y ancho, y OJO si un texto de lo `nuevo` repite un rótulo visible o tapado de la misma pantalla. Lo legal, al lado: el mismo rótulo en dos pantallas distintas. Atrapa toda maqueta dibujada sobre un `src/` a medias.
- **Lo que se aplasta en el alto más chico, en cada variante** (revisor de UX, v1.66; causas A y C: con los dos relojes de 44 y la tarjeta del final, la planilla de la A a 1000 cortaba "4. O-O" por la mitad, y no lo dijo nada). `pantallas()` corre `recortados()` (ya existe) en cada estado y cada tamaño de `COMPU`, con OJO. Lo legal, al lado: una lista con scroll propio donde lo cortado es solo la fila del pie y la primera visible está entera. Atrapa toda zona flexible que se aplasta.

- **Lo que estira en un panel de alto fijo, con su piso medido** (revisor de UX, v1.66, segunda vuelta; causas A y C: la planilla a 1000 con reloj y la Nota abierta quedó en 24 px, lo había marcado en la primera vuelta y `mirar` no lo mide, así que se volvió a escapar). En `mirar`, en cada tamaño de `COMPU` y en `ALTOS_COMPU` a 1000, en Posiciones y en la Partida, con todo lo que se abre en el panel abierto (Nota, reloj, el final): `#posJugadas` y `#jugadas` con alto ≥ 3 renglones enteros. Lo legal, al lado: la partida sin jugadas (`.vacia`) y los anchos sin panel. Atrapa toda fila nueva que se sume a un panel de alto fijo.
- **Cada botón que arranca "la próxima", con cada preferencia "para la próxima"** (revisor de UX, v1.66; causas B y F: los dos "Otra vez" arrancaban con cadencias distintas y el select decía "Desde la próxima partida"). Una prueba de unidad que recorra los botones que arrancan una partida (`posOtraVez`, `posReiniciar`, `posInicial`, Jugar de Armar) contra cada preferencia "para la próxima" (reloj, rival, color): todos arrancan con lo que muestra la hoja. Lo legal, al lado: el link que trae su propia cadencia, que coincide con el select después de cargar. Para eso, `deNuevoPos` y `arrancarReloj` sin DOM.
- **Un campo de `POS` que se prende y solo lo apaga una jugada, leído por su guarda** (revisor de ajedrez, v1.66; causa B: el freno del reloj copió `!POS.critico` en vez de leer `criticoAca`, y Deshacer con la caja abierta lo dejaba viejo; arreglado en la noche con la misma guarda). Toda guarda nueva sobre `POS.critico`, `POS.pista` o `POS.notaAbierta` pasa por la función que ya decide (`criticoAca`, `clavePista`), y la prueba de `npm test` suma el estado "caja abierta y después Deshacer, Otra vez y apagar". Lo legal, al lado: la guarda que lee la función no grita. Atrapa todo campo que se prende y que solo apaga una jugada.
- **Las reglas de reglamento contra una cuenta independiente, y Deshacer y el reloj como funciones puras** (revisor de ajedrez, v1.66; causa B: `puedeDarMate` se probó solo contra el rey solo, donde el atajo acierta; Deshacer sin tiempo y `anotarReloj` no tienen prueba y un mutante que saque `ucis.length >= 2` pasa en verde). Posiciones al azar con poco material, mate de ayuda buscado con chess.js, contra `puedeDarMate`; la decisión de Deshacer (cuánto saca y qué reloj deja) en una función pura con literales para abandono, sin tiempo de Juan, sin tiempo del motor y la primera jugada; `anotarReloj` (la primera de cada lado no gasta, el incremento desde la segunda). Lo legal, al lado: los casos sin mate de la búsqueda acotada no gritan si la función dice tablas. Atrapa toda regla de reglamento (material, ahogado, repetición) probada en el caso fácil.

- **Lo que se mueve, medido con el movimiento prendido; y lo que se busca en el SVG, por su atributo** (revisor de código, 30-dic; causas G y C: `deslizar` buscaba las flechas por su forma, `:scope > path`, y la v1.38 las envolvió en `<g data-flecha>`; nada lo vio porque `mirar` saca todo con `__sinMovimiento = true`). En `mirar`, una pasada con el movimiento prendido: pasar una jugada con → y exigir que cada `[data-flecha]` a la vista tenga su animación de opacidad mientras viaja la pieza. Lo legal, al lado: con el movimiento apagado, al saltar varias jugadas o al redibujar la misma posición, no hay animación. Y una prueba estática: en `src/`, ningún `querySelector` sobre el tablero por `path`, `line` o `g` a secas. Atrapa todo selector armado por la estructura del dibujo (la flecha de la señal, la de la variante, un tablero nuevo que use `dibujar`).

- **Lo que flota sobre el tablero, en el arnés, con lo de abajo apagado; y toda coronación, por cada camino** (revisor de UX, variantes de la v1.68; causas A y B). En las tres variantes que no tapaban, el punto de destino de a8 y el marco de la elegida seguían prendidos debajo de la elección (A: no se miró lo que ya estaba en la zona en ese estado); y la dama estaba forzada en cinco lugares de `posicion.js` y dos de `variante.js` (B). En `mirar`: el estado "columna de coronación abierta" a 412 y 1366, y una medida en `MEDIDAS_POR_CAPTURA`: OJO si hay un punto de destino o un marco de elegida a la vista debajo de algo que flota sobre el tablero (la columna, la Pista, el momento crítico, un aviso). Lo legal, al lado: la marca de la última jugada. Y en `npm test`, una subpromoción por cada camino (el toque, la carga con `datosSigue`, Copiar para el profe, Analizar lo jugado) con la SAN guardada en "=N". Atrapa todo lo que flote sobre el tablero y todo camino nuevo que vuelva a escribir `|| "q"`.

- **Lo que recibe el toque, medido contra lo que se ve tocable** (revisor de UX, v1.68; causas D y B: la columna de coronación recibía el toque solo en el círculo, y la esquina de la casilla caía en el velo y cancelaba; el traspaso midió el toque sobre la casilla y no sobre el elemento que recibe el `click`). `toqueQueCancela` en `tira.mjs`, en `MEDIDAS_POR_CAPTURA`: por cada tocable a la vista (`button`, `[role=button]`, `[tabindex="0"]`), nueve puntos de su caja 2 px adentro con `elementFromPoint`; OJO si alguno cae en una capa que cierra o cancela (velo, `::backdrop`, `[class*=Velo]`) o en un hermano tocable con otra acción. Lo legal, al lado: un botón redondo cuyas esquinas caen en el fondo inerte o en su padre sin acción. Probarla con el error metido (el círculo solo: OJO en las cuatro) y con la tuerca (cero). Necesita que `mirar` abra la columna (la de arriba). Atrapa todo círculo o pastilla sobre un velo o pegado a otra acción.

- **Adónde va el foco después de cerrar, elegir o repintar** (revisor de UX, v1.69; causas G y A: la coronación de la v1.68 devolvía el foco al svg y, al elegir, se perdía en `<body>`, porque suponía un tablero que no se enfocaba; nadie recorrió con teclado el paso de "columna abierta" a "cerrada"). En `sinEstados` de `tira.mjs`, por cada control que abre o cierra algo o que repinta lo que tiene el foco: Enter y Escape con el teclado, y OJO si después `document.activeElement` es `BODY` o un elemento que no atiende las teclas de su zona. Lo legal, al lado: cambiar de pantalla, donde el foco va al título de la nueva. Atrapa menús colgados que cierran con Esc, la Nota, Nueva partida, las hojas y toda lista que se repinta con `innerHTML` con el foco adentro.
- **El aro de foco, contra lo que tiene al lado de verdad** (revisor de UX, v1.69; causa D: el foco de §1.7 se pensó sobre `--fondo` y el cursor del tablero daba 1,49:1 sobre la casilla oscura). En `mirar`, por cada aro de foco que se dibuja, el píxel del aro contra el de al lado (no `--fondo`), OJO por debajo de 3:1. Lo legal: el aro separado 2 px sobre `--fondo` o `--superficie` (7:1 o más). Atrapa el foco de la paleta de Armar, de `.coronaPz` y de todo lo que se enfoca sobre un relleno de color. Va con "El contraste, contra lo que de verdad está detrás".
- **En las maquetas de tablero, el cursor sobre la pieza elegida** (revisor de UX, v1.69; causa F: el cursor se miró solo y no junto con las marcas que viven en su casilla, y quedó pegado al marco violeta). En `pantallas()`, para las zonas con tablero, un estado "marcas encimadas" (cursor, pieza elegida, última jugada y pista en la misma casilla) en la lista de los de siempre. Atrapa toda marca nueva de casilla que se pise con otra.

- **Lo que aparece según un modo, también en los finales** (revisor de UX, v1.69; causa A: el renglón de ayuda del tablero se miró a mitad de partida y salía con la partida terminada, prometiendo un Enter que no toca nada). En `pantallas({ estados })`, todo texto que aparece según un modo (una ayuda, un aviso, un rótulo de foco) se fotografía también en "terminada" y en "mirando atrás". Lo legal, al lado: un texto que en un final dice el final. Atrapa toda ayuda o aviso que promete una acción que en ese estado no corre. Y lo que quedaba de **«Lo que solo aparece en un estado que ninguna partida de prueba trae»** (la partida perdida en `mirar` y lo que cuelga fuera de su caja se hicieron el 2-ene; el resto lo junta acá la revisión del domingo, rumbo 2-ene, misma causa A): `pantallas({ estados })` suma solos toda hoja que scrollea bajada hasta el fondo (v1.39), el mouse sobre la primera fila clickeable y el foco con ↓ cuando hay filas (v1.55), y sugiere el final de una rama sin continuaciones en toda pantalla que se recorre bajando un nivel (v1.55); y **toda jugada analizada con su renglón en la tarjeta**: `mirar` recorre todas las filas y marca OJO si `vSub` y `vExp` quedan vacíos (v1.41, v1.43; se prende con el lavado de "La tarjeta de una jugada de libro", antes saltaría con lo ya sabido). Y **el texto más largo, como estado** (revisor de UX, v1.71; causa A: el "lleno" de la maqueta del final de Posiciones no traía la tarjeta más larga): `pantallas({ estados })` pide, en toda zona con texto que cambia, un estado "más largo" o su excusa en `sin`, como hoy grita por vacío o falló; lo legal, una zona sin texto variable excusada.

## Registro

**El ataque doble y «Atrapa», v1.71.1 (2-ene, noche; revisor de ajedrez).** Aprobada con una decisión: la primera versión callaba "Atrapa" y el revisor vio que en la del caballo "no tiene salida" es lo que define la jugada; entró adentro de la frase del ataque doble. Y vio la misma suposición (cada frase fuerte nombra algo distinto) en la clavada y en "Descubre" junto al ataque doble (causa B: el arreglo tapó un mecanismo y no los otros dos que cumplen el mismo papel; las fusiones de la v0.162 y del 2-dic se escribieron para el ataque simple). Prevención pendiente: "Ninguna casilla sale en dos frases de la tarjeta".

**Prevención aplicada: la línea de base, de la misma pasada (2-ene, noche; revisor de UX, v1.71; causa E).** La OJO "el final con objetivo movió…" salía en cada corrida desde antes de la v1.71 y era del arnés: `mirar` comparaba el final contra `fijo0`, tomado al entrar a Posiciones la primera vez, y el reloj que la app guarda a propósito (`localStorage.relojPos`) quedaba puesto de la pasada anterior y bajaba la tira 40 px. Un OJO que siempre sale enseña a no leer los OJO. Ahora las pasadas del final (mate, tablas y las dos del objetivo) toman su línea de base justo antes de la jugada que termina, como ya hacía Abandonar. Probada dos veces: con el reloj guardado da cero (contra `fijo0` daba posAnt, posSig y posFin) y con la tarjeta corrida 18 px a propósito grita ("posFin 530/512"); lo legal, en el comentario. Atrapa toda comparación antes y después con una línea de base de otra pasada y una preferencia guardada entre medio (reloj, sonido, nivel, nota abierta).

**El final de Posiciones, v1.71 (2-ene, noche; revisor de UX).** Aprobada en la primera vuelta. Al elegir, el revisor vio que el estado "lleno" de la maqueta no traía la tarjeta más larga (objetivo "ganar" y ganado deja `#posFinObj` vacío; causa A: el estado máximo no se dibujó); no cambió la elección, y en la construida se midió: 125 px libres con reloj. La prevención que propuso (que `pantallas({ estados })` pida un estado "más largo" en toda zona con texto que cambia) va a Prevenciones pendientes, dentro de "Lo que aparece según un modo, también en los finales", que junta la revisión del domingo.

**Prevención aplicada: la partida perdida en `mirar`, y lo que cuelga fuera de su caja (2-ene, noche; revisor de UX, v1.51; causa A).** El banderín de "se te fue" quedó pegado a la tarjeta a 1280 y 1366 y lo vio el revisor de casualidad: ninguna partida de `mirar` se pierde (entra con el de las blancas), y `espacios()` saltea a un hijo contra su padre, así que nada medía lo que cuelga con `position: absolute` afuera de su caja. Ahora `pruebas/perdida.mjs` levanta la app entrando con el de las negras, con un golpe de más en el motor de mentira (`partidaFalsa({ golpes })`: con las evaluaciones de siempre las negras pierden en el libro y no hay jugada a quien culpar), y saca `perdida`, `ancho-1280-perdida` y `ancho-1366-perdida`, al llegar y parada en la jugada donde se fue (tocando la curva debajo del banderín), con todas las medidas de cada captura. Y `colgados` ("colgado", en `MEDIDAS_POR_CAPTURA` de `tira.mjs`) mide la tinta de todo lo que sale de la caja de su `offsetParent` contra lo que se pinta afuera de ese padre (hojas y cajas con fondo o borde, recortadas por lo que scrollea, un SVG por sus dibujos): OJO si se encima o queda a menos de 4 px. Probada dos veces: con el error metido (el aire del banderín a 8 y 12 px a 1366: "a 3.0 px de div.metricas" y "encima de div.metricas") y con lo legal (el de hoy, 4 px justos, las comidas de abajo en la fila de Girar, las de arriba en el margen del tablero y una fila de la planilla scrolleada fuera: cero). La primera versión medía cajas y daba tres falsos (el contenedor del tablero a 412, la fila de las comidas, una fila escondida por el scroll): se ajustó contra la causa, lo que se ve. Atrapa toda marca, globo o insignia que se salga de su caja, y todo lo que solo aparece al perder, en toda captura.

**«Queda pasado» de un peón que se pierde, v1.70.1 (1-ene, noche; revisor de ajedrez).** La primera vuelta pidió corregir dos cosas. La prueba de unidad no separaba el arreglo de lo que ya había: sus casos eran de un peón sin defensa, que `cuelga` ya callaba, y cuatro mutantes seguían en verde (causa B: no se eligió el caso donde el criterio viejo y el nuevo difieren, y no se corrieron mutantes; ya estaba escrito en `revisor-ajedrez.md`, "un mutante por regla"). Y "peones doblados" se callaba aunque el que jugó retomara con peón y los rehiciera (causa B: se probó contra la respuesta del rival y no contra la línea). Se corrigieron las dos (`seRehace`, y el peón defendido que la dama come como caso). Prevención aplicada como regla en `revisor-ajedrez.md`: lo que se calla porque el rival come la pieza se prueba con la retoma que lo rehace y con la pieza defendida. Queda como regla y no como medida porque la medida sería un barrido de mutantes por predicado, que no entra en la noche: a "Prevenciones pendientes" si se repite.

**Arrastrar en Posiciones y en Armar, v1.70 (1-ene, noche; revisor de UX).** La primera vuelta frenó: en Armar, la pieza que se saca soltándola afuera desaparecía al cruzar el borde del tablero, porque volaba el `<use>` y el `<svg>` la recortaba (pasaba también en la Partida desde la v0.84, donde soltar afuera cancela). Causas A y C: de "soltar afuera" se miró cómo termina y no el gesto, y la prueba medía que la pieza "se corre" por su `transform`, no que se viera. Se corrigió con una pieza en el aire suelta, fija a la ventana, para los tres tableros y la paleta. Prevención aplicada en la misma noche, como medida y no como regla: `cuantoSeVe` en `pruebas/arrastre.mjs` (la corre `mirar`), con el puntero a 20 px afuera de cada borde, lo que sigue al puntero tiene que verse en un 90 % de su caja contando todo ancestro que recorta; probada con la pieza metida en una caja que recorta (grita: 0 % abajo y a la derecha) y con la de ahora (100 % en los cuatro). Atrapa todo dibujo que siga al puntero adentro de algo que recorta, en cualquier pantalla.

**Prevención aplicada: lo abierto que no tiene nada, y toda pantalla con datos también con cero (1-ene, noche; revisor de UX, v1.62.1; causa A).** `mirar` nunca armaba un Mes vacío, y la regla "cero, pocas y muchas" no se aplicaba a las tablas del Mes. Ahora `pruebas/vacio.mjs` levanta la app con la partida de prueba pasada a correspondencia, analiza el mes y saca `mes-vacio` y `ancho-mes-vacio` con todas las medidas de cada captura, y `abiertosVacios` ("abierto vacío", en `MEDIDAS_POR_CAPTURA` de `tira.mjs`) da OJO a todo `details[open]` o `[aria-expanded="true"]` con lo que abre cuyo contenido no tenga texto o mida menos de 8 px. Probada dos veces: con el Mes vacío grita en las siete secciones (es el lavado "El Mes vacío" de Relleno, y tiene que quedar en {} cuando se haga) y con el Mes lleno de `mirar` da cero; lo legal, al lado, en su comentario. Atrapa toda sección, ayuda u hoja que se abra a nada, en toda pantalla y captura; la próxima pantalla con datos que no tenga su cero se suma en `vacio.mjs`.

**«Atrapa» que se salva tapando, v1.69.1 (31-dic, noche; revisor de ajedrez).** La primera vuelta frenó: tapar con un peón "que vale 3 menos" contaba como salida aunque el mismo atacante se lo comiera y volviera a la línea (causa B: se contaron valores en vez de jugar la respuesta, y la prueba nueva fijaba el error leyendo al revés su propia posición), el umbral del motor era el valor de la pieza y no lo que se gana en el cambio (B, desde el texto del ítem: callaba la trampa de calidad) y la función nueva no tenía prueba de unidad (C). Las tres arregladas en la misma versión, con pruebas en otra posición (el peón defendido que sí tapa, la torre defendida que se gana por la calidad, el signo y el mate de cada lado). La regla independiente de `frases-motor` y los casos, a pendientes.

**Posiciones con teclado, v1.69 (31-dic, noche; revisor de UX).** La primera vuelta frenó: el foco se perdía al cerrar o elegir la coronación con teclado (causas G y A: la v1.68 suponía un tablero que no se enfocaba), el cursor de `--acento` daba 1,5:1 sobre las casillas (D: el foco de §1.7 nunca se midió sobre el tablero) y se pegaba al marco violeta de la pieza elegida (F: se miró solo). Arreglado en la misma versión (`focoAlTableroPos`, la raya de `--fondo` adentro del aro, el violeta corrido 4 px con el cursor encima), probado con un recorrido de teclado a 1366. Las tres prevenciones, a pendientes.

**Prevención aplicada: el alto de las filas repetidas, igual entre estados (31-dic, noche; revisor de UX, variantes de la v1.63; causa A).** En la C a 1366 los títulos de Mis posiciones pasaban a dos y tres renglones al entrar a Editar, y cada estado se miró por separado. Ahora `pantallas({ estados })` de `tira.mjs` anota en cada variante, a celu y en cada tamaño de compu, el alto de toda fila de un grupo de hermanos visibles de la misma etiqueta y clase (`altosDeFilas`), con una llave que es el padre, la clase y el primer texto propio de la fila (sin el de sus botones, para que el control que suma un modo no la cambie), y `filasQueCambianDeAlto` da OJO si la misma fila mide distinto en dos estados (más de 1 px). Lo legal, al lado: una fila de dos renglones en los dos estados, una que está en un solo estado, una abierta a propósito (`[open]`, `[aria-expanded=true]`) y lo medido en otro tamaño no gritan. Probada con el error metido (una página con un "Borrar la posición" que parte el título: grita, 18 contra 39) y con lo legal (cero); sobre la Partida de verdad, el mismo estado dos veces da cero. Prueba de unidad en `npm test`. Atrapa toda fila que gana un control al abrir un modo, un hover que suma un botón o una insignia que aparece, en toda maqueta.

**La frase de pérdida, v1.68.1 (30-dic, noche; revisores de ajedrez y de UX).** El de ajedrez frenó la primera vuelta: 26...Rab8, un caso del propio ítem, se seguía diciendo por una segunda del motor que le costaba 3 al rival (causa C: el barrido de `frases` solo lista lo que cambia); una excepción ("come antes algo 5 más barato") se apoyaba en algo falso que no se verificó en el tablero (causa B: lo dije de memoria, que la dama de d3 caía igual, y había Qd6); y al callar la pérdida en 39...Rxg2 apareció "la torre entra en la séptima", falso desde a2 (causa B, de antes: la guarda de "ya estaba" no llegó a la séptima). Las tres se arreglaron esa noche, con pruebas; la séptima, contra una cuenta independiente. Las prevenciones (`noDice` en `CASOS`, la regla de la segunda que cuesta), a pendientes.

**Elegir la pieza al coronar, v1.68 (30-dic, noche; revisor de UX).** Al elegir la A, el revisor vio que en las otras tres el punto de destino y el marco de la elegida seguían prendidos debajo de la elección (causa A) y que la dama estaba forzada en siete lugares (causa B): las dos medidas, a pendientes. En la revisión de lo construido, que la esquina de la casilla de cada pieza cancelaba en vez de elegir: el toque lo recibía solo el círculo (causas D y B). Arreglado en la misma versión (un `rect` transparente de casilla entera por pieza; probado tocando las cuatro esquinas a 386) y la medida `toqueQueCancela`, a pendientes.

**Prevención aplicada: los estados de siempre, que falte uno grita (30-dic, noche; causa A, siete veces del 20 al 26-dic).** Las dos reglas escritas sobre estados (la de `CLAUDE.md`, "Decidir la forma", y la de `revisor-ux.md`) no alcanzaron: cada tanda dibujaba los que se le ocurrían. Ahora `pantallas()` de `tira.mjs` lee `ESTADOS_DE_SIEMPRE` (vacío, cargando, falló, a mitad, lleno, abierto) y los modos con botón prendible a la vista (`[aria-pressed]`, `[role=switch]`), y da OJO "falta el estado X" por cada uno que la tanda no dibuje (por la clave o el nombre del estado) ni excuse con `sin: { falló: "por qué" }`. Lo legal, al lado: una pantalla sin carga que lo excusa no grita; una excusa vacía no vale. Probada en `npm test` con lo ilegal (solo "a mitad": cinco OJO; sin estados: seis; dos modos sin dibujar: dos) y lo legal (cero). Las dos reglas escritas quedan como puntero al arnés. Atrapa toda maqueta de toda pantalla, también de lo que no existe todavía.

**Prevención aplicada: un estado del arnés que no llega es un error (29-dic, noche; v1.64, causa A).** La OJO de capturas idénticas quedaba al final de la salida de `mirar`, una más, y `ancho-1920-posicion-posNota` salía igual al byte que `ancho-1920-posicion` sin que nadie lo frenara. Ahora, si dos capturas de la app (no las `mq-` ni los pares de `iguales`) salen iguales, `mirar` termina con código de error y lo dice en el último renglón. Y se encontró la causa del caso: sin micrófono, "Nota" abre un campo para escribir y tocarla otra vez no lo cierra (se cierra al jugar), así que la pasada de la compu dejaba la caja abierta para el ancho siguiente. La pasada de prendibles compara qué hay a la vista antes de prender y después de apagar, y da OJO si no vuelve; lo legal al lado, `CIERRAN_DISTINTO` (la Nota, que se cierra con `window.__navPos.cerrarNota`). Probada con el error real (la corrida anterior: una repetida) y sin él (cero, salida 0). Atrapa todo estado de `mirar` que no se pinta y todo prendible que deja la pantalla cambiada para las fotos que siguen.

**Jugar con reloj, v1.66 (28-dic, noche; revisor de UX).** En la primera vuelta de variantes el revisor frenó por estados que faltaban (la Nota abierta, Maia, "Ganaste por tiempo", el final con objetivo, un "piensa" coherente: causa A otra vez, que ya tiene su medida pendiente "Los estados de siempre"), por la fila del reloj alineada al `svg` y no a las casillas (causas E y D), por la planilla cortada a 1000 (A y C), por una fila duplicada en la maqueta (B y C) y porque en el final el reloj en cero seguía "encendido" (D: faltaba el criterio "al terminar, nada corre"). Lo último se aplicó en la misma noche como función pura con su prueba: `relojQueCorre` da null terminada, por tiempo, abandonada, sin reloj y antes de la segunda jugada (`npm test`, "se acaba el tiempo"); atrapa todo indicador de turno que sobrevive al desenlace. Las otras tres medidas, a Prevenciones pendientes. Y uno mío: el motor que jugaba en la misma décima en que su reloj llegaba a cero pasaba la jugada; `moverPos` da por perdido al que mueve con el reloj en cero (lo encontró la prueba de comportamiento, no el ojo). En la segunda vuelta, el revisor de UX volvió a encontrar la planilla cortada a 1000, ahora con la Nota abierta (causa A, el estado que se escapa por segunda vez porque `mirar` no lo mide), y dos "Otra vez" con cadencias distintas (B y F); el de ajedrez, que la regla de material no era 6.9 (siete posiciones con mate de ayuda daban tablas), que Analizar decía "sin reloj" de una partida con reloj porque el PGN no llevaba `%clk` (B: nadie pasó ese PGN por el análisis; aplicada en la noche: la prueba lo pasa por `prepararPartida`) y que Deshacer sin tiempo sacaba una jugada que no era la culpable. Todo arreglado; las prevenciones de código, a pendientes.

**Prevención aplicada: todo desenlace tiene salida (28-dic, noche; v1.64, causa A).** El final de Abandonar se capturó y se miró como forma (dónde caía la tarjeta) y no como qué le ofrecía a Juan. Ahora el código marca con `data-desenlace` donde termina algo (`#posFin`; la caja de Maia cuando falló) y `desenlacesSinSalida` de `tira.mjs`, en `MEDIDAS_POR_CAPTURA` ("sin salida"), da OJO por todo desenlace a la vista sin ningún botón prendido adentro. Lo legal, al lado: con motivo escrito en el atributo ("llegó terminada") no grita. Probada con el error metido (grita) y con lo legal (cero); en `mirar`, cero. Atrapa todo final, ejercicio resuelto o carga que falló que se olvide de ofrecer qué sigue, en `mirar` y en toda maqueta (v1.65.1).

**Prevención aplicada: un estado que cambia la ventana (27-dic, noche; navegar, v1.65, causa C).** La primera corrida de la maqueta de navegar sacó las cuatro capturas "de compu" a 412: el `antes` de los estados volvía al ancho del celu y `pantallas()` solo avisaba si la captura de celu salía ancha, no al revés. Ahora `reestado` compara la ventana antes y después del `antes`: si cambió, OJO y vuelve a la del tamaño con el estado puesto. Probado con un `antes` que pone 412 (dos OJO, a 386 y a 1000) y con uno que no toca la ventana (cero). Atrapa todo estado de toda maqueta que cambie el tamaño.

**Navegar las jugadas, v1.65 (27-dic, noche; revisores de UX y de ajedrez).** El revisor de UX vio que en la A la tira no mostraba la última jugada en el estado "en la última": se centró antes de que las flechas angostaran la tira (causa A: se miró sobre todo "mirando atrás"); arreglado con un `ResizeObserver` que recentra, y la medida general a Prevenciones pendientes. Y que Deshacer no tenía atajo a la vista desde la v1.2.1 (causa C). El de ajedrez vio que el momento crítico, saltando mirando atrás, ponía `POS.mira` en null y repintaba solo la tira: el tablero quedaba en la posición vieja y el toque se jugaba en la última (causas A y F); arreglado repintando entero, y el invariante del `mono`, a Prevenciones pendientes. En la segunda vuelta, el de UX vio que la tira saltaba en seco al pasar de jugada (§1.8 pide que se deslice, como en la Partida), que la jugada vista tenía manito y hover sin hacer nada, que la planilla de la compu centrada al píxel cortaba renglones y que a la derecha la tira cortaba en seco sin fundido (causa B: el ítem decía "a la izquierda" y se copió). Arreglados los cuatro; las medidas, a Prevenciones pendientes.

**La pasada del revisor de ajedrez sobre MewoneX (27-dic, domingo).** 26 partidas del 21 al 26-dic y 1.558 tarjetas con el Stockfish del repo; `frases-motor` da 4 OJO en partidas reales y 0 en las del repo. Tres errores nuevos (a Arreglos): "pasa de A a B" con la segunda en la misma banda (causa D: el ruido entre dos búsquedas se razonó para la bajada y no para la subida), un mate en 5 soltado sin nombrarlo (causa D: el dial de la vista decide la categoría y también apaga la frase), "le quedan 1 jugadas" (causa C: ninguna partida de prueba deja una sola jugada); dos mejoras a Relleno; tres casos nuevos de ítems ya anotados; y dos criterios a Esperan a Juan. Las prevenciones, a Prevenciones pendientes como una sola entrada.

**Prevención aplicada: lo que cambia solo, quieto, de fábrica (27-dic, noche; la última parte de "Todo lo que cambia sin que Juan toque nada", causa A).** `vigilarQuieto` corría solo donde se lo prendía, zona por zona (16 al 21-dic). Ahora `abrirApp` de `tira.mjs` prende el mismo vigilante en toda página que levanta (`mirar`, `recargar`, `ultima`, `compartido`, `largos`, toda maqueta), desde que carga hasta `cerrar`, que imprime "quieto, de fábrica" con sus OJO. Lo que pasa en los 400 ms después de un toque es del toque: toque es todo lo que hace el arnés (cada `evaluate`, clic, tecla, `goto`, cambio de ventana o de tema, envueltos en `abrirApp`) y todo evento de entrada o scroll en la página; mientras corre uno por zona, el de fábrica calla. El corazón es una sola función (`crearQuieto`) para los dos. Probado con un salto metido a propósito sin toque (grita: "se corre 60 px en vertical") y con la pantalla de entrada quieta (cero); en la corrida entera de `mirar`, cero OJO falsos. Lo legal, al lado: lo que mueve un toque, aunque tarde hasta 400 ms. Atrapa todo lo que se actualice solo, también lo que nazca (el reloj, la nube). Lo que quedaba del principio se cierra como decía: la nube espera a que corra, lo que se carga ya lo mide `esqueletosQueSaltan`, y el encadenar con flecha queda en "Mouse, teclado y toque".

**La revisión del criterio del 27-dic (domingo).** Las Prevenciones pendientes eran 30 y quedaron 18, ninguna archivada: las sueltas de la semana entraron al principio que les toca, con su nombre en negrita adentro. **La causa que más se repitió pese a su prevención fue la A, los estados** (siete veces del 20 al 26-dic con dos reglas escritas: v1.58, v1.60, v1.61, v1.62.1, v1.63 dos veces, v1.64): sus seis pendientes quedaron juntas en "Todo estado que existe, en las capturas, y que falte uno grita", arriba, como medida y no como regla; y `revisor-ux.md` suma que se aprueba también el paso de un estado al otro y que, si falta uno, no lo arma en silencio: frena y pide la medida. Segunda, **la B de rótulos** (cuatro: "se te fue", "Mis partidas" bajo "5 posiciones", dos "Deshacer", "se terminaron" contra "no llega"): dos pendientes al principio "Una marca o una palabra dice una sola cosa", y en `revisor-ux.md` el rótulo se lee contra el título, el contador, los botones y el estado vecino de su pantalla. Tercera, **la B de "lo que ya se resolvió en otro lado"** (v1.56.1 el lado de Juan, v1.61 la caché sin otra profundidad, v1.62 quién jugó), con regla escrita desde la v1.2.3: en `revisor-ajedrez.md` tres reglas (reusar la cuenta, la misma limpieza para toda entrada, lo que deja afuera la caché) pasan a una, y con `revisor-codigo.md` piden la prueba estática "solo la dueña lo decide", como la de `ladoDelUsuario`. Se resolvió una contradicción en `revisor-ux.md`: "un salto al cambiar de modo se tolera" chocaba con lo que el mismo revisor frenó en la v1.63 (filas que cambian de alto al entrar a Editar); ahora se tolera que algo se corra, no que la zona cambie de forma. Sobraba "lo de celu que mide el arnés es hallazgo", repetido en dos párrafos: quedó en uno, con "la salida entera con `grep OJO`" y "cada cifra con su unidad" (v1.64, el 0,106). Contra el caso, reescritas contra la causa: "La Pista no queda colgada" (ahora todo lo que espera al motor), "Un porcentaje que viene de afuera" (toda fuente externa, hoy `gente.json`), "el Mes vacío en el arnés" (toda pantalla con datos, también con cero) y, en `revisor-ajedrez.md`, el final de Posiciones y `cache.leer(` dentro de sus principios. "El contraste del texto pintado" decía que se medía solo en Armar: estaba viejo desde la v1.56 (`textoSinContraste`); queda lo que falta, el placeholder. Y al de rumbo: avisar con el número cuando las pendientes pasan de 20; al de código: una medida del arnés también se pregunta si calla ante lo legal (v1.59).

**Prevención aplicada: las cifras de "quieto" sin coma (26-dic, noche; v1.64, causa B).** `vigilarQuieto` decía "se corre 0,106 px": el revisor de UX y yo lo leímos como un decimal (0,1 px, "subpíxel, se acepta") y eran 0 px en horizontal y 106 en vertical: el renglón de Abandonar baja cuando se abre la caja del momento crítico arriba suyo. Ahora dice "se corre 106 px en vertical y 0 en horizontal". Atrapa toda lectura de esa medida (en castellano la coma es la del decimal). Y la v1.64 frenada una vez por mostrar Abandonar antes de la primera jugada (causa A; pendiente "Todo desenlace tiene salida").

**Prevención aplicada: todo modo de una pantalla, también en la compu (26-dic, noche; primera parte de "Lo que se prende con un botón de la pantalla", v1.63, causa A).** La pasada de compu de `mirar` prendía solo `[aria-pressed][id]`, y "Editar" de Mis posiciones no lo lleva (su rótulo pasa a "Listo"): ahora recorre también `[data-modo][id]`, que llevan `misEditar` y `btnGirar`, y `btnAlts` lleva su `aria-pressed` desde el HTML. `npm test` ("todo botón de modo lo recorre la compu") exige uno de los dos atributos en todo botón cuyo `onclick` da vuelta una variable (`X = !X`). Probada con el error metido (sacarle `data-modo` a `misEditar` da rojo, y al principio dio rojo con `btnAlts` y `btnGirar`, que tampoco se recorrían) y con lo legal (con los atributos, verde; un botón que abre una hoja o navega no se mira). Atrapa todo modo nuevo que se prenda con un botón. Falta lo del hover y los PNG viejos (siguen en pendientes).

**Prevención aplicada: una fila marcada no corre lo que tiene adentro (25-dic, noche; del "[PC] La fila marcada se corre 3 px", v1.44, causa A).** `marcadaCorrida` en `MEDIDAS_POR_CAPTURA` de `tira.mjs`: el hijo que arranca más a la izquierda de toda fila `.sel`, `.aca`, `[aria-current]` o `[aria-selected]` contra el de su hermana apilada sin marcar. Con el error (sin el arreglo de `estilos-compu.css`) dice ".rival a 19 contra 16" a 1000, 1366 y 1920; con el arreglo, cero, y cero en el celu, donde el resultado y la precisión fluyen después del rival y arrancan según su largo (lo legal, escrito al lado; la primera versión de la medida los marcaba). Atrapa todo estado de fila que sume borde o sangría.
**Prevención aplicada: los estados de un mismo umbral, con el mismo verbo (25-dic, noche; la de la v1.62, causa B).** En `analisis.test.mjs`, una tabla `umbrales`: por cada predicado que decide un renglón de estado, todas sus ramas comparten el verbo ("menos de 20 partidas" de `planGente`, sin apertura y con ella: "casi no llega"; "no bajó el archivo", de la gente y del libro: "No pude bajar"). Con el texto viejo da rojo: la rama con apertura decía "la gente se terminó en 3.Bxa6", el mismo corte que "casi no llega", y se cambió a "después de 3.Bxa6 la gente casi no llega" (v1.62.2). Lo legal, al lado: "dejó la apertura" y "Se terminó el libro" son dos cortes del libro y pueden decir cosas distintas. Atrapa todo renglón de estado nuevo que nombre la misma medida de dos maneras: al sumar una función de estado, se suma su grupo a la tabla.

**Seguir por clave en vez de por link, v1.63 (25-dic, noche; lo vio `mirar`, no un revisor).** La v1.63 hizo que un link siguiera la partida guardada de su posición aunque el link fuera otro (otro nivel, `critico=si`): la v1.49 seguía solo con el mismo `#…`. La OJO "la caja del momento crítico no se abrió" salió en la corrida de la v1.63 y no la vi: leí la salida de `mirar` con `tail -60`, que la cortó (causa E: se leyó una parte de lo que el arnés dice). Arreglado en la v1.63.1. Prevención: en `CLAUDE.md` (Construir), la salida de `mirar` se lee entera con `grep OJO`, nunca con `tail`; y al cambiar cuándo se reusa algo guardado, se repasa la condición vieja (aquí, `abreLaGuardada`) y se la conserva o se dice por qué no.

**Las variantes de la partida guardada, v1.63 (25-dic, noche; revisor de UX).** En la C, a 1366, entrar a Editar pasaba los títulos a dos y tres renglones y la grilla saltaba (causa A: cada estado se miró por separado, no si la zona cambia de forma entre estados; prevención pendiente "El alto de las filas repetidas, igual entre estados"; en la construida se midió a mano: 58 y 78 en los dos estados). Y la maqueta rotulaba "Mis partidas" bajo "5 posiciones" (causa B: el rótulo no se cotejó con el título de su pantalla; regla en `CLAUDE.md`, "Decidir la forma", junto a la de grepear rótulos).

**El Mes vacío, v1.62.1 (24-dic, noche; revisores de ajedrez y de UX).** La frase nueva juntaba "Ninguna de las 3 analizadas" con "Hay 2 a otra profundidad", y el total no era el de todas (causa B: se probó cada mitad sola; la prueba ahora tiene el producto). Con una sola repetía el "1" ("La analizada…: 1 es"), y el Mes vacío entero se abre a nada, un estado que `mirar` nunca armó (causa A; prevención pendiente: el estado en el arnés y la medida "abierto vacío").

**El rival como la gente, v1.62 (24-dic, noche; revisores de ajedrez y de UX).** El renglón decía "El motor jugó 2.Nf3" y después de cambiar de color a mitad le adjudicaba al rival una jugada de Juan (causa B: `textoApertura` ya había resuelto ese eje con "La partida dejó"); "como la gente" cuando la jugada la eligió el libro; ">99 %" con k y n inventados para `enteroPct`; un ejemplo de `PROFE.md` escrito de memoria (dos de cada tres, y eran tres de cuatro: causa B, regla de la v1.47); en la segunda vuelta, el corte de elegir usado para contar negaba 2.f4, que `mucha` acababa de jugar; y "se terminaron las partidas" para lo que el estado de al lado y Aprender llaman "no llega". Prevenciones aplicadas en la prueba de `textoGente`: una línea entera sin que ninguna frase diga "jugó", el reparto de `PROFE.md` recalculado, "toda la gente" con n de n, y un sorteo en cada variedad que exige que el renglón de después no diga "casi no" (probada con el corte metido de nuevo: da rojo). Pendiente: los estados de un mismo umbral con el mismo verbo.

**Prevención aplicada: una respuesta a un toque no tapa lo tocado (24-dic, noche; la del aviso de la compu del 23-dic, causas D y A).** `AVISOS_DE_BOTON` en `tira.mjs`: cada botón (o fila) que dispara un aviso, con todos los textos que puede decir ahí. `avisoTapa` (la línea `aviso encima:` de `mirar`) dispara cada uno con su texto más largo y con el botón de adentro si lo lleva, y da OJO si su caja, con 8 px de aire, cruza ese botón; y mide lo que tapa con el aviso más largo de esa pantalla, no con un texto de prueba que no sale nunca. `npm test` exige que todo texto que `src/` le pasa a `avisar(` esté en la tabla. Probada con el error metido (un `avisar` nuevo en `mes.js` da rojo; la fila del inicio de abajo de todo y la de Mis posiciones dan OJO, de verdad, sumadas al ítem del aviso) y con lo legal (`#posAnalizar` y `#posProfe` lejos de su aviso a 386 no gritan; el aviso armado de la variante, sin texto fijo, no cuenta en la prueba). Atrapa todo lugar futuro del aviso y todo aviso nuevo.

**El aviso de un toque en la compu, segunda tanda (23-dic, noche; revisor de UX).** El 21-dic se eligió B sin ver que en Posiciones tapa `#posProfe`, el botón que dispara "tocá de nuevo" (causa D: faltaba "una respuesta a un toque no tapa lo tocado"; el cruce lo listaba como un nombre más). Y la maqueta de hoy midió con el aviso más largo de la app, que en esas pantallas no sale (causa A). Pendiente: la medida en `mirar` (Prevenciones pendientes).

**Dónde te equivocás, v1.61 (23-dic, noche; revisor de UX, segunda vuelta).** El renglón elegido iba arriba de la tabla y aparecía, desaparecía o cambiaba de alto según la posición: las filas saltaban hasta 75 px bajo el dedo al bajar por la línea (causa A: se miró una posición, no el recorrido; y C: nada medía la tabla del explorador al encadenar). Y el esqueleto salía sin que viniera nada (causa C: `mirar` lo prendía a mano y solo contaba que hubiera un `<i>`). Prevención aplicada: en `mirar`, "la tabla al bajar por la línea", el borde de arriba de la tabla en cinco posiciones con y sin analizadas; probada con el renglón metido arriba (632 → 703 y de vuelta: grita) y con lo legal (todo en 632). `quietoAlEncadenar` no servía: cuenta como movimiento el alto del grupo, que cambia con las filas. Al medirla apareció un salto que ya estaba (la jugada que solo juega la gente, sin resumen: a Relleno). Atrapa todo renglón condicional arriba de una lista tocable.

**Dónde te equivocás, v1.61 (23-dic, noche; revisor de ajedrez).** Cinco frases, tres falsas: "hasta la jugada 12 no te equivocaste" justo después de la jugada mala (la cuenta arranca en la posición; causa B: la prueba miró cada rama del texto y no el texto en el hijo de la jugada que cuenta); con tres jugadas empatadas nombraba dos (causa B: el empate se probó con dos); "ninguna analizada" con partidas analizadas a otra profundidad (causa B: la lectura de la caché se escribió de nuevo sin el `otraProf` del Mes); y dos leves, "antes que nada" con todas distintas y la numeración con una transposición en otro ply (causa B: solo se probó en el mismo ply). Prevenciones aplicadas: en `npm test`, el hijo de la jugada mala, tres empatadas, otra profundidad, la transposición dos plies después y la que llega en el ply 24; y dos reglas en `revisor-ajedrez.md` (la frase en el hijo y con N+1 empatados; toda lectura de la caché dice lo que deja afuera). Atrapan todo rótulo de alcance que cuenta desde un nodo, todo máximo que nombra una cantidad fija y toda lectura nueva de la caché.

**Dónde te equivocás, v1.61 (23-dic, noche; revisor de UX, al elegir la forma).** Las cuatro variantes rotulaban "se te fue", que en el Resumen de la Partida es `seTeFue`, otra cuenta (solo perdidas; causa B: se tomó la palabra del ítem como rótulo). La frase de la A atribuía las 6 veces de la jugada 6 a Be2, que eran 3, y decía "antes de la 12" cuando el criterio la incluye (causa D: no había prueba de la frase contra la cuenta). Y faltaba el estado pasada la jugada 12 (causa A). Prevenciones aplicadas: la regla en `CLAUDE.md`, "Decidir la forma" (grepear en `src/` las palabras de un rótulo que nombra una medida); la frase como función pura (`fraseSeVa`) con una prueba por rama, la mala justo en la 12 y pasada la 12 incluidas; y en `mirar`, el renglón en sus seis salidas y pasada la 12. Pendiente: la prueba de rótulos reservados (Prevenciones pendientes). Atrapan todo rótulo repetido con otra cuenta y toda frase que resume una cuenta.

**Prevención aplicada: la tabla que se ensancha, a 386 con lo más largo (23-dic, noche; la de la v1.60, causa A).** `tablaAncha` en `tira.mjs`, y `pantallas()` la corre a 386 en cada variante (con su captura `-386-css`), contra la línea base a 386, después de `masLargo`, la opción nueva con la que la maqueta pone el dato más largo que conoce; si hay una tabla y no se pasó, lo dice en una nota. Mide toda `table` y toda fila hecha con grid de tres celdas con texto: OJO si la tabla es más ancha que su caja o que la ventana, y si el texto de dos celdas vecinas de un renglón queda a menos de 8 px. Probada con el error metido (una tabla de 493 en 370, dos números a 2 px, y en la app una columna de más en el explorador: grita) y con lo legal (una tabla que entra con aire, una celda vacía, y el explorador de hoy con `exd8=Q+` y 140: callada). Atrapa toda tabla o fila que crece de costado, en cualquier pantalla.

**La gente al lado, v1.60 (22-dic, noche; revisor de UX, segunda vuelta).** En la compu el anillo de foco de las filas del explorador no rodeaba el fondo estirado 8 px: sobresalía 6 px por los costados (ya estaba desde la v1.55; causa A, con la regla en dos archivos: el fondo se estiró en `estilos-compu.css` sin mirar el foco, que vive en `estilos.css`). Arreglado en el [PC] de la noche (el anillo con sombras sobre el borde del fondo). Pendiente: la medida en `mirar` (Prevenciones pendientes).

**La gente al lado, v1.60 (22-dic, noche; revisor de ajedrez).** Lo de Juan se contaba por secuencia y lo de la gente por posición, y en una transposición la fila decía "0" y "Nunca la jugaste" de algo que jugó (causas E y G: la v1.55 lo aceptó a sabiendas y la v1.60 sumó al lado algo que cuenta lo mismo con otro criterio sin releer esa aceptación). "Sacan" se mostró sin cuántas partidas lo respaldan (causa D: las pruebas miraron la cabecera del árbol, donde n es enorme) y en la jugada del rival se leía como del que juega (causa B). El corte de 5 % dejaba afuera 2.Qh5 (causa D: se eligió por el largo de la tabla). Prevención aplicada: la prueba de la transposición en `npm test` (gambito de dama y London por dos órdenes: misma fila y mismo final), y la regla en `CLAUDE.md` (Construir): un "se acepta" se relee cuando entra un vecino que cuenta lo mismo con otro criterio. Atrapa toda columna que junte dos universos en la misma fila.

**La gente al lado, v1.60 (22-dic, noche; revisor de UX).** Las variantes se dibujaron con "bajando" y sin "falló" (causa A: los estados se listaron por lo que muestra la pantalla, no por todo lo que la cambia; la regla de "a mitad, listo y falló" estaba en `CLAUDE.md` y no se aplicó), y la tabla más ancha no se miró a 386 con la jugada más larga (causa A). Prevención aplicada: `pantallas()` de `tira.mjs` avisa si hay un estado de carga y ninguno de falla (probada con el error metido, y callada sin estados de carga y con los dos). Pendiente: el 386 con lo más largo en `pantallas()`. Su propuesta de exigir el singular con 1 en todo contador no se tomó: "tablas" es invariable en ajedrez, y lo demás ya pasa por `cuantas`.

**Prevención aplicada: dos estados, dos capturas (22-dic, noche; la de la v1.58, causa C).** `capturasRepetidas` en `tira.mjs`: toda PNG escrita en `capturas/` en la corrida se compara byte a byte con las demás, y dos nombres con el mismo contenido son OJO. Corre al salir de toda maqueta (lo prende `abrirApp`) y `mirar` la llama antes de contar los OJO nuevos. Probada con el error metido (dos copias de la misma captura: grita) y con lo legal (la misma pantalla a 2x y a escala CSS no es igual al byte; los pares en `iguales` no gritan). En la primera corrida de `mirar` dio siete: cinco son la misma pantalla a propósito y quedaron en `iguales` con su porqué, `prueba-2-elegida` era una foto de más desde la v0.152 y se fue, y una es de verdad: a 1920, prender Nota en Posiciones da la misma captura que sin prender (a Relleno). Atrapa todo estado que se cree fotografiado y no lo está, en `mirar` y en toda maqueta.

**El explorador en porcentaje, v1.59 (22-dic, de día; revisores de UX y de ajedrez).** El rótulo "2 tablas" iba centrado al medio y caía entero bajo el tramo de ganadas (causa D: no había regla de que el rótulo de una parte cae sobre esa parte). La barra decía "19" con "19 ganadas" 4 px abajo (causa B: la regla de la v1.32 se aplicó a frases y no a cifras). El esqueleto de la tabla era 4 px más bajo que lo que llega desde la v1.55, porque `mirar` lo fotografiaba sin medirlo (causa C). Una partida terminada en un nodo con filas se contaba en el resumen y no en la tabla, sin que nada lo dijera (causa B: "terminaron" se miró solo al final de la rama). Un mutante que contaba las perdidas como tablas pasaba, porque el lote no tenía perdidas donde se miraba (causa B). Y un `const textoPct` nuevo chocó con la `function textoPct` de las tablas, y ninguna prueba lo vio porque cada bloque se prueba por separado (causa C). Prevenciones aplicadas: `leyendaFuera` y `cifrasDobles` en `MEDIDAS_POR_CAPTURA` (con la convención `data-de`) y `esqueletosQueSaltan` en `tira.mjs`, que `mirar` corre al cargar el explorador; en `npm test`, que ningún nombre suelto se declare en dos pedazos de `src/`, el lote del árbol con resultados mezclados y sus cuentas en cada nodo, y `finExpl` para lo que terminó ahí. Atrapan toda leyenda bajo un gráfico, toda cifra repetida al lado, todo esqueleto, todo choque de nombres entre pedazos y toda cuenta del resumen que no salga de la tabla, sin nombrar pantallas. Las tres del arnés se probaron con el error metido a propósito. En la segunda vuelta, el revisor de UX vio que `leyendaFuera` daba dos OJO falsos (una parte en cero, un rótulo acotado contra su vecino): causa A, la medida se probó contra el error y no contra lo legal de su regla. Se arregló, y quedó la regla en `CLAUDE.md`, "Aprender": toda medida nueva, también contra lo legal.

**Maia de rival, v1.58 (21-dic, de día; revisor de UX).** La maqueta traía un segmentado y un − / + donde la app usa selects (causa D), y con la hoja abierta no se veía que la bajada había fallado, aunque la captura estaba (causa A; el pedido había nombrado solo "bajando"). La captura "pensando" era idéntica a "jugando" porque el arnés pone la espera en 0 (causa C). Prevención aplicada: dos reglas en `CLAUDE.md`, "Decidir la forma". Atrapan todo control nuevo dibujado de memoria y toda carga que nace en una hoja o un menú.

**Maia de rival, v1.58 (21-dic, de día; revisor de ajedrez).** Lo logrado se pensó con el link que pide motor y se juega con Maia, y no al revés: decía "Lograda contra Maia 1000" sin que Maia moviera, y un logro pisaba al otro (causa B). Una falla al pensar, y no al bajar, dejaba la partida muda; y cambiar de rival con la partida terminada le mentía al profe, desde los niveles (causa A). `PROFE.md` decía "el motor" en lo que ya valía para los dos (causa F). Prevención aplicada: tres pruebas en `npm test` (qué pide el link × quién movió × lo ya logrado; un Worker de mentira que falla en cada paso; el cambio después del final) y la regla de recorrer cada frase que nombra al de antes.

**El aviso de la compu, variantes sin ganadora (21-dic, noche; revisor de UX).** El revisor eligió B (abajo a la derecha) sobre medidas hechas con un solo texto corto, y al medir el más largo B tapaba las últimas filas de la planilla de 1000 a 1366 (causa A: el valor más largo de un texto que cambia; la prevención se sumó al principio "Todo texto que cambia, con su valor más largo"). Y el ítem tiene una mitad de celu que las variantes no cubrían (causa G): `CLAUDE.md` (Construir) pide releer el ítem entero antes de tacharlo. No se aplicó nada.

**La elegida en cada categoría (21-dic, noche, v1.57; revisor de UX).** Las variantes de la jugada elegida se midieron con tres categorías de once (grave, mejor y rival), y la B se dio por "todo ≥ 4,5" cuando el símbolo de varias bajaba de 4,5 con el fondo al 20 % (causa A: se midió con un ejemplo). Prevención aplicada: `elegidaEnCadaCategoria` en `tira.mjs`, que `mirar` corre a 412, 386, 850 y 1366 pintando una jugada de la tira y una de la planilla con cada categoría, el rival y la pendiente; y la prueba de tokens de `analisis.test.mjs` suma la elegida sobre su tinte. Encontró en su primera corrida la elegida de la planilla de la compu (3,8 a 4,1, ya estaba). Atrapa todo lo que se pinte según la categoría en la jugada escrita cuando cambie un token o una regla.

**El aviso de instalar, quieto (21-dic, noche; prevención pendiente, pedazo de la segunda parte de "Lo que cambia solo, quieto").** Chrome manda `beforeinstallprompt` cuando quiere, y el grupo "La app" aparece en Ajustes sin que Juan toque nada. `mirar` dispara el evento de verdad (el escuchador y `ofrecerInstalar` de la app, con un dedo de mentira en `matchMedia` porque el arnés arranca sin dedo) con la hoja de Ajustes arriba y al fondo, y `vigilarQuieto` mira: 1 tanda, 0 OJO cada una. Atrapa todo lo que el grupo empuje si un día cambia de lugar o crece. Falta: lo que llega de la nube, los "faltan N", el dictado de la nota y el encadenar con flecha en toda zona fija.

**La pasada del revisor de ajedrez sobre MewoneX (20-dic, domingo).** 8 partidas de diciembre y 573 tarjetas con el Stockfish del repo, y el explorador de Aprender contra una cuenta propia en 157 partidas (0 diferencias). Cuatro errores que ya estaban: el ataque doble con una pieza que se pierde en el cambio (causa D: el atajo del valor de la primera que come quedó escrito a propósito, y la regla de `frases-motor` lo copió), "Es una recaptura" como disculpa de una mala (causa C: `ELOGIO` no la tenía), "Atrapa" con un escape por contraataque (causa B: para el arreglo pendiente se miró solo tapar) y una jugada que deja mate en una sin nombrarlo (causa D: nadie miró mate contra mate). A Arreglos, y la prevención, a Prevenciones pendientes como un solo principio ("con la cuenta del motor, no con un atajo").

**Texto por debajo de 4,5, medido sobre lo pintado (20-dic, noche, v1.56).** La pasada de accesibilidad del 4-dic midió a mano la jugada del rival en 2,9 y nadie lo había visto en un mes porque el contraste se medía en la paleta, token contra token (causa B: la opacidad y el fondo de verdad no entraban). Prevención aplicada: `textoSinContraste` en `MEDIDAS_POR_CAPTURA` de `tira.mjs`, que en cada captura de `mirar` y de `pantallas()` compone el color con su alfa y la opacidad de los antepasados contra lo que está pintado atrás (`elementsFromPoint`), y pide 4,5 (3 a un símbolo sin letras o a texto grande). Atrapa todo texto apagado con opacidad, toda categoría usada como texto y todo texto sobre una superficie más clara, en toda pantalla.

**Una tercera fuente del lado (20-dic, noche, v1.56.1; revisor de ajedrez).** El ítem nombraba la fila y los números, y el arreglo unificó esas dos: el giro del tablero seguía leyendo el PGN en tres lugares (causa B: se arregló contra las dos fuentes nombradas y no contra la suposición de que hay una sola). Prevención aplicada: prueba estática en `npm test`, ninguna comparación de `cab.White`/`cab.Black` contra `USUARIO` fuera de `ladoDelUsuario`. Atrapa el giro, una cabecera y todo lugar que vuelva a decidir el lado por su cuenta.

**Un color aclarado contra sus vecinos (20-dic, noche, v1.56; revisor de UX).** La primera vuelta del arreglo de contraste sumó `--texto` a grave, forzada, mejor y genial, y midió cada una contra su fondo: el grave quedó del salmón de la omisión y la forzada del gris del rival (causa B: se midió contra el fondo y no contra los vecinos; `textoSinContraste` tampoco lo ve). Prevención aplicada: la prueba "las jugadas escritas pasan 4,5 y no se juntan con sus vecinas" en `npm test` lee los tokens de `estilos.css` y exige 4,5 contra cada fondo y un ΔE76 entre cada par de categorías y contra el rival de al menos la menor entre 12 y la que tenían los `--c-`. Atrapa todo aclarado futuro, el tema claro y un `--rival` que suba.

**Un contador que no tiembla (20-dic, noche; prevención pendiente, pedazo de la segunda parte de "Lo que cambia solo, quieto").** `vigilarQuieto` anota además el ancho de todo texto con números que cambió solo, y da OJO si cambia de ancho en dos cuentas seguidas. Atrapa todo "Analizando N de M", los contadores del Mes y lo que venga, donde sea que la vigilancia esté prendida; reemplaza al `anchoEstable(pg, sel)` que pedía la v1.46, que nombraba el selector.

**La revisión del criterio del 20-dic (domingo).** Las Prevenciones pendientes eran 56 y quedaron 18: se juntaron en principios (lo que se ve, medido en toda captura; lo que se toca hace lo que promete; lo que dice la tarjeta, contra el tablero; del método), ninguna se archivó, y el repaso viejo "contra la causa" (27-nov) se cerró porque sus ocho quedaron reescritas como principios. La causa que más se repitió en la semana pese a su prevención fue **el tablero tapado** (v1.47, v1.52, v1.54, con la regla escrita desde la v1.27): pasa de regla a una sola medida en toda captura y toda variante, segunda en el orden. Otras tres repetidas: variantes juzgadas sin todos sus estados o tamaños (v1.51, v1.55), lo prendido de fábrica sin preguntar quién lo pidió (v1.52, Juan el 18-dic) y un dato o un arreglo que llega a un camino y no a los otros (v1.51 el rey y los demás defensores, v1.52 `POS.criticos`, v1.53 `clk`): las tres van como principio a los revisores (`revisor-ux.md`, `revisor-ajedrez.md`, `revisor-codigo.md`), y una prevención que va por pedazos más de tres noches, al de rumbo.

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
