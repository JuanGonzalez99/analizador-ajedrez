# Hoja de ruta

De dónde sale lo que hace cada noche la tarea programada (`TAREA-NOCTURNA.md`).
El norte está en `NORTE.md`; esto es el orden. **Se toma siempre el primer
ítem sin tachar de la etapa en curso** que no esté marcado `⏸ espera a Juan`
(y, como mucho uno por noche, el primero de "Arreglos"). Al terminar uno se
tacha acá, en el mismo commit.

**Estado (2-dic-2026).** La etapa 1 cerró con la v1.0 (22-nov) y la etapa 2
el 25-nov. "La compu, hecha para la compu" (Juan, 27-nov) cerró con la v1.20
(2-dic). **La etapa en curso es Posiciones (etapa 4)**; noche por medio, el
segundo ítem es de compu ("Tandas"), y Arreglos y Relleno se hacen también
de día, por tandas. Aparte, y fuera de la tarea
nocturna, estuvo "Velocidad del análisis" (1-dic), hecha entera el mismo
día en una sesión en la compu de Juan (v1.12 a v1.17.2). Lo ya hecho, con todo su
detalle, vive en `HOJA-DE-RUTA-HECHO.md`: no se lee cada noche.

## Cómo entra lo nuevo (Juan, 20-nov-2026)

La etapa 1 tardó porque **cada lavado de cara que levantaban los revisores
entraba a la etapa en curso**, y la tarea de la noche siempre toma el primero
sin tachar: mientras hubiera uno, la app no sumaba nada nuevo. Juan: *"no
avanzamos más, nos quedamos en correcciones de lo hecho"*. La regla:

- **Un error de lo que la app dice o hace** (algo falso en la tarjeta, un
  veredicto mal puesto, algo que se rompe), verificado y no supuesto → al
  final de **"Arreglos"**.
- **Un lavado de cara, un retoque, una limpieza de código o una idea** →
  al final de **"Relleno"**. De noche, Relleno no pasa adelante de la etapa
  en curso: se toma solo si todo lo que queda de la etapa espera a Juan, o
  si el revisor de rumbo sube un ítem (como mucho uno por semana, diciendo
  por qué). Desde el 2-dic, los [PC] tienen su lugar noche por medio ("La
  compu, lo que quedó"), y **de día se hace por tandas** ("Tandas"): lo
  nuevo se suma también a la tanda que le toque, nombrado por su título,
  **en el mismo commit en que se anota**. Si esa tanda ya está tachada, va
  a una "segunda vuelta" de esa zona (se abre si no existe), o a
  "Posiciones y Armar" de la etapa 4, o a "Sueltos"; y un [PC], además, a
  "La compu, lo que quedó". (5-dic: ~20 ítems de las tandas del 2 al 4-dic
  quedaron sueltos porque sus tandas ya estaban cerradas.)
- **Lo que pide Juan** va donde él diga; si no dice, donde recomiende quien lo
  anota, y se cuenta en el resumen.
- **Un ítem cita pedazo y función, nunca un número de renglón** (revisor
  de rumbo, 28-nov): la partición del 25-nov dejó a varios apuntando a
  nada, y cualquier cambio corre los renglones. `npm test` lo controla.
- **Las decisiones que serían de Juan no se guardan como preguntas** (Juan,
  20-nov: *"no le suelo dar bola a los 'no sé si esto te copa'. Cuando me
  levanto veo el chat, y si veo algo raro se lo digo"*). Se toma la
  recomendación, se aplica y se cuenta en el resumen; él la da vuelta si no
  le gusta. Solo se le pregunta lo marcado `⏸`, y eso vive en "Esperan a
  Juan".
- **A la etapa en curso solo entra lo que ella misma rompe o deja a medias**:
  si el revisor frena un cambio porque es un parche sobre lo que el ítem
  construye, el lavado se hace dentro del ítem. Si es sobre otra zona, va a
  Relleno.

## Perillas

- **Revisor:** después de cada cambio.
  *(La otra opción es "una vez al final de la noche". Se pasa a esa si el
  consumo se come el tope semanal; lo dice Juan o lo propone la mañana.)*
- **Revisor de ajedrez:** después de cada cambio que toque lo que la app dice
  de una partida (explicación, categorías, cuadritos, tablas, análisis), y una
  pasada sobre partidas reales los domingos (Juan, 17-nov).
- **Revisor de código:** los miércoles, desde la tarea nocturna (Juan,
  18-nov): lo que cambió en la semana y una zona que rota. **Próxima zona: 4,
  el bloque de análisis, segunda mitad** (`analisis-explicacion.js`,
  `analisis-posicion.js`; la 1, el CSS, se miró el 18-nov, la 2, el script
  clásico, el 25-nov, y la 3, `analisis-evaluacion.js`, el 2-dic) (el orden está en `.claude/agents/revisor-codigo.md`).
  **Pregunta de Juan para el próximo miércoles** (3-dic): `npm run mirar`
  tarda ~7 min en su compu (98 capturas en el celu y cuatro monitores,
  hover y foco en todo lo clickeable, ~185 esperas fijas, y 130 s solo en
  la pasada de nombres largos). ¿Conviene una opción que corra una
  pantalla sola (por ejemplo `-- --solo posicion`) para los cambios
  chicos, y dejar la corrida entera para antes de subir? Lo que no puede
  perder: la comparación byte a byte de las capturas del celu contra la
  versión anterior, que necesita todas. Que la conteste con lo que
  ahorraría medido, y si sí, entra a Relleno.
- **Revisor de rumbo:** los sábados, desde la tarea nocturna (Juan, 20-nov):
  mira la hoja de ruta, el norte y estos documentos con mirada global, y los
  ordena (`.claude/agents/revisor-rumbo.md`).
- **Por noche: hasta dos ítems** (decisión de Juan, 6-nov). Pasa al segundo
  solo si el primero terminó **aprobado por el revisor**, con o sin
  correcciones en el medio. Si después de las dos vueltas de corrección el
  revisor sigue sin aprobar, para ahí y lo cuenta en el resumen.
  Nunca se deja nada a medio hacer sin commitear: mejor uno solo y entero que
  dos a medias. **El primero es de la etapa en curso** (20-nov), para que
  los arreglos no vuelvan a frenar lo nuevo. **El segundo se alterna**
  (Juan, 2-dic): una noche el primero de "Arreglos", la siguiente el
  primero de "La compu, lo que quedó" (abajo, en "Tandas"), y así. Cuál
  tocó la última vez lo dice el último resumen; si la lista que toca está
  vacía, se toma de la otra. **Si el de compu es de la misma pantalla que
  el de la etapa de esa noche, se toma el siguiente de compu**, para que no
  se pisen.

## Tandas (Juan, 2-dic) · para sesiones de día, y la lista de compu de las noches

Arreglos y Relleno crecían más rápido de lo que se vaciaban: Relleno se toma
solo cuando la etapa espera a Juan, y llegó a 55. Juan, 2-dic: *"no hace
falta esperar que lo haga todo la tarea nocturna"*. Estas tandas juntan lo
que cae en el mismo código o la misma pantalla, para hacerlo **en una sesión
de día por tanda** (una sesión con todo se queda sin contexto a mitad):
Juan abre una sesión nueva y dice "hacé la tanda X". Cada tanda es una
versión, con sus revisores y sus capturas, y tacha sus ítems donde viven
(Arreglos o Relleno). Los ítems se nombran por su título en negrita; el
detalle está en el ítem. Lo que se suma después a Arreglos o Relleno va a la
tanda que le corresponda, o a "Sueltos". **Orden sugerido**: la tarjeta, la
Partida en la compu, el motor, el inicio y el celu, el Mes; el resto cuando
se pueda.

**Lo que aparece a mitad de una tanda y ya estaba** (Juan, 4-dic, después
de la v1.26): primero se prueba la misma semilla contra la versión anterior
(`--html`), para saber si es de la tanda o ya estaba. Si ya estaba, **se
arregla en la tanda** cuando es la misma causa que algo de la tanda (dejar
las hermanas es la causa F), cuando tapa la validación (con el mono en rojo
por algo viejo no se sabe si lo nuevo está limpio) o cuando ya está
diagnosticado y es chico (después habría que redescubrirlo). **Va a
Arreglos**, con su semilla, cuando es de otra zona, pide una decisión de
diseño o todavía no se entiende. En los dos casos, el mensaje de la versión
lo cuenta aparte, como "de yapa", para que se vea qué fue de la tanda y qué
no. La tanda ya es un paquete de Arreglos: mandar ahí un arreglo con el
contexto caliente para que vuelva a otra tanda es una vuelta de más. **Y
cada tanda anota cuánto tardó** (del primer cambio al push) en su entrada
del traspaso; si pasó de una hora y media, por qué. Así una tanda que se
alarga se ve, igual que una etapa.

- [x] ~~**La tarjeta**~~ (hecha en la v1.21, 2-dic; afuera la clavada vieja, que pide dos jugadas, y la jerga, que espera) (lo que dice mal o a medias; con el revisor de
      ajedrez y `npm run frases` antes y después de cada familia).
      De Arreglos: "Las frases engañosas de la tarjeta", "H3: «Genial, era
      la única» con la segunda ganando igual", "«Genial» que dice «La
      posición pasa de ganando a parejo»", "En un error grave, lo que lo
      define queda afuera de las dos frases", "«Había X, que se llevaba el
      peón» cuando tu jugada comió lo mismo o más", "«Era la única… El rival
      erró y lo cobraste» en un cambio de damas". De Relleno ("La tarjeta y
      las tablas" y sueltos): "La clavada que no funciona, dicha con su
      matiz", "El orden de las frases con lo que de verdad gana la clavada",
      "La clavada vieja que la jugada cobra", "Atacar una pieza sin defensa
      con algo que vale igual o más", "«El rival tiene Kg8.» cuando es su
      única jugada legal", "«Ganaba 2 peones en el cambio» cuando es la
      calidad", "«Destapa» también cuando la pieza destapada es más cara que
      su atacante", "La clavada de un peón", "«Se planta» con un caballo en
      la columna a". "La jerga en las frases" va al final y espera la
      respuesta que pide. Y la prevención pendiente de `APRENDIZAJES.md`
      "`frases` avisa cuando la tarjeta se contradice", primero.
- [x] ~~**La Partida en la compu**~~ (hecha en la v1.22, 3-dic; las dos ideas de Juan siguen en Relleno, "no para ahora"; 1920 vuelve a Relleno como "la nacida en la compu", con variantes) (es también la cabeza de "La compu, lo que
      quedó"): "[PC] La Partida y Armar no entran en la notebook de verdad",
      "[PC] La tabla del Resumen no entra a 1366", "[PC] La pantalla de la
      Partida a 1920", "[PC] La planilla a 1920 con ~300 vacíos a la
      derecha", "[PC] La jugada elegida en la planilla lleva dos marcas",
      "[PC] La barra de evaluación y la curva pesan más que la tarjeta",
      "[PC] Al probar la primera de las tres mejores, la lista baja 21 px".
      Las ideas de Juan "El tiempo por jugada como gráfico" y "[PC] El reloj
      chiquito al lado de las piezas comidas" se miran al rediseñar el
      panel, pero él dijo "no para ahora".
- [x] ~~**El motor y el progreso**~~ (hecha en la v1.26, 3-dic; de yapa, "Usar este PGN" con el motor ocupado arrancaba un segundo análisis encima) (con `mono -- --n 3`): "Un pedido al motor
      se puede quedar con la respuesta del anterior" (con la prevención
      pendiente "El motor de mentira se porta como el de verdad", primero),
      "Parar en una partida dice «No se pudo: cancelado»", "«Analizando 16 de
      37» cuenta posiciones, no jugadas", "A verificar: «Tres mejores» deja
      renglones «Pensando…» durante el análisis".
- [x] ~~**El inicio y el celu**~~ (hecha en la v1.27, 4-dic; afuera "el tema como muestras" y "dónde viven lo global y la cuenta", que van con el menú de Ajustes de la compu ⏸; de yapa, los avisos de Posiciones que no se veían y el toque de Girar que no llegaba al borde): "[celu] La fila tocada pinta su fondo fuera
      del redondeado", "El inicio con usuario guardado mientras la app
      arranca", "[celu] El estado del inicio aparece arriba de la lista y la
      empuja", "[celu] Ajustes de la Partida tapa el tablero", "[PC]
      «Precisión» a 24 de «Apertura» en el encabezado de la tabla del
      inicio", "[PC] Dónde viven en la compu lo global y la cuenta", "Dónde
      vive la versión" (solo el celu: en la compu va al pie del riel desde
      la v1.22), "El anillo de foco en «Listo» después de un Esc",
      "El toque de 48 en lo que ya estaba", "[PC] El tema como muestras en el
      menú de Ajustes".
- [x] ~~**El Mes**~~ (hecha en la v1.31, 4-dic; la etapa "Estadísticas del Mes" no se juntó: es otra versión) (se puede juntar con la etapa "Estadísticas del Mes"):
      "La precisión del Mes, entera en todos lados", "«Mediana 0.00» del Mes
      no dice de qué", "El renglón técnico de la cabecera del Mes", "[PC] La
      fila de «Partida por partida» estirada a 640", "Las partidas donde no
      jugás, en la tabla". Sumados el 5-dic: "[PC] El Mes a 1920" y "[PC] La
      lista del Mes scrollea de costado a 1000".
- [ ] **La tarjeta, segunda vuelta** (5-dic: lo que nació después de la
      v1.21; con el revisor de ajedrez y `npm run frases`): "«Saca» a una
      casilla que el atacante sigue mirando" y "Una daily dice «Pensó: sin
      reloj» y el PGN trae reloj" (Arreglos); "Dos frases sobre la misma
      pieza, en una" y "La clavada vieja que la jugada cobra", que quedó
      afuera de la primera (Relleno).
- [ ] **La Partida, segunda vuelta** (5-dic: lo que levantaron la v1.22 y
      la v1.24; es también la lista de compu de las noches, abajo): ~~"[PC] La
      tarjeta crece entre 1000 y ~1045 de ancho"~~ (hecho en la v1.30) (Arreglos); "[PC] En
      pestañas, con las tres mejores y la ventana baja, la planilla se
      pasa", "[PC] La planilla de las pestañas no es la misma pieza que a
      1920", "[PC] Las tres mejores todavía se corren con una explicación de
      dos renglones", "[PC] La planilla con reloj scrollea de costado a
      1000", "[PC] El Resumen deja ver 92 px de un nombre largo a 1000", "El
      Resumen del celu scrollea de costado con nombres largos", "El blanco de
      la evaluación en el celu" (Relleno). Los tres que scrollean de costado
      con nombres largos son la misma causa: juntos.
- [ ] **Limpieza de código** (invisible: las capturas del celu y de la
      compu, iguales al byte): "Partir `src/revision.js`", "Recortar los
      comentarios de historia del CSS", "Limpieza de comentarios y restos
      (interno)", "Limpiezas del revisor de código (2-dic)".
- [ ] **Animaciones**: la sección "Que se sienta bien" entera, con la
      pieza que se mueve de "Que el motor no conteste al instante" (etapa
      4), que la necesita.
- **Posiciones y Armar no son tanda: entran a la etapa 4**, que es la que
  sigue (último ítem de la etapa).
- **Sueltos**, cuando sobre una sesión (sumados el 5-dic, de la tanda del
  Mes: "De qué lado jugás sale de dos fuentes", "«de N meses» cuenta meses sin
  partidas de la cadencia elegida" y "«Ninguna de estas partidas es de ese
  usuario.» cuando todas son asistidas"; y antes, "[celu] El primer
  cuadro con usuario guardado no dice que algo viene" y "[PC] Dónde aparece
  el aviso de un toque en la compu"): "El cierre de la tira", "La lista
  de cuentas de entrenador", "`mirar mate` y `mirar ahogado` se caen en la
  pasada de la compu", "El Berserk de lichess en «Pensó»", "«Sin reloj» en
  una partida con reloj de una jugada por lado".

**La compu, lo que quedó** (la lista del segundo lugar de las noches, una
noche sí y otra no). Lo de la primera vuelta está hecho: la Partida y la
versión que cambiaba de lugar en la v1.22, la Partida a 1920 en la v1.24,
«Precisión» pegada a «Apertura» en la v1.27, las tablas del Mes a su ancho
en la v1.29; dónde viven lo global y la cuenta y el tema como muestras
esperan con el menú de Ajustes ⏸. **Desde el 5-dic**, en este orden (cuánto
se siente): los [PC] de "La Partida, segunda vuelta" (la planilla que se pasa en pestañas, la planilla que no es
la misma pieza, las tres mejores que se corren, y los tres que scrollean de
costado, juntos), después "[PC] Dónde aparece el aviso de un toque en la
compu" ("[PC] El Mes a 1920" se hizo en la v1.31, tanda del Mes). Si una sesión de día hace la tanda, las
noches siguen desde donde quedó. Los [PC] de Posiciones y Armar no van acá:
son de la etapa 4.

---

## Velocidad del análisis (Juan, 1-dic) · en una sesión en la compu de Juan, no de noche

Juan pidió propuestas para que el análisis tarde menos y eligió estas. **Las
hace una sesión que corre en su compu**, para medirlas en su navegador y no
en el Chromium del contenedor, cuyos tiempos no son los suyos: **la tarea
nocturna no las toma**. La regla para las cuatro: **ninguna puede cambiar una
cifra**. Antes y después se corre la misma partida y la precisión, la mediana
y los veredictos tienen que dar idénticos, que es el control de corrección del
§4.2 del traspaso. Lo que sí cambia, el tiempo, se lee en el registro
(`N posiciones a profundidad P en X ms`, `partida i: … en X ms`,
`motor N arrancó en X ms`) y se anota en el traspaso con las cifras de antes y
de después. Lo descartado en la misma charla está en el §4.5 del traspaso.

- [x] ~~**Que el celu no corte el análisis**~~ (v1.12, la Wake Lock, que
      no alcanzó: Juan se va a otra app y ahí Chrome congela igual. v1.13:
      el plazo del motor no cuenta el rato congelado, cada posición se
      guarda y se retoma, y un sonido inaudible para que Android no congele
      la pestaña, que en el celu de Juan funcionó: 19 partidas analizadas con
      él en otra app, 1-dic) (Juan: *"lo necesito ya"*; va
      primero). Hoy, si la pantalla se apaga o se cambia de app en medio del
      Mes, Android congela los Workers: parece lento y en realidad está parado.
      Pedir la Wake Lock de pantalla (`navigator.wakeLock.request("screen")`)
      cuando hay trabajo del motor en curso y soltarla al terminar o con
      Parar. El lugar natural es `ocupado()` (`src/inicio.js`), que ya prende y apaga
      `TRABAJANDO`. Dos detalles: el navegador la suelta solo
      cuando la pestaña se esconde, así que hay que volver a pedirla en
      `visibilitychange` si el análisis sigue; y donde no exista la API no
      tiene que pasar nada. Se prueba en el celu: arrancar el Mes, dejarlo
      quieto más tiempo que el apagado de pantalla y ver que siga avanzando.
      Que `mono` vigile que no quede pedida sin trabajo en curso.
- [x] ~~**Prender los motores al abrir la app.**~~ (hecho en la v1.14: en el
      celu arrancaban en ~2 s; en la compu se ahorró lo medido, ~0,45 s) Hoy `pool.asegurar`
      (`src/motor.js`) crea los Workers recién con el primer análisis, y
      cada uno carga el WASM de 7 MB en ese momento. Arrancarlos cuando la
      app termina de cargar, con la cantidad y el Hash de la pantalla, sin
      frenar nada de lo que se dibuja. Medir antes cuánto da
      `motor N arrancó en X ms` en el celu: si son décimas, no vale la pena y
      se tacha diciendo eso. Ojo con `variante.js` y `inicio.js`, que también
      llaman a `pool.asegurar` y le pueden cambiar el MultiPV.
- [x] ~~**Que el Mes no frene entre partida y partida.**~~ (hecho en la v1.16:
      −37% en un mes de prueba de partidas cortas, cifras idénticas) Hoy `correrMes`
      (`src/mes.js`) analiza las partidas de a una: `analizarPartida` termina
      cuando termina su posición más lenta, y mientras tanto los demás
      motores esperan sin hacer nada. Al final de cada partida se pierde
      eso, y en un mes son decenas de veces. La idea: una sola cola de
      posiciones para varias partidas (`repartir`, en
      `src/analisis-evaluacion.js`, ya reparte a demanda), para que los
      motores libres empiecen con la partida siguiente mientras termina la
      anterior. Cada partida se sigue guardando en la caché y pintando
      cuando están todas sus posiciones. Como cada posición arranca con la
      memoria limpia (§4.1), el resultado no puede cambiar. Calculado a ojo,
      entre un 5 y un 15% menos en el Mes: medirlo con un mes entero sin
      caché, antes y después. Parar y el progreso ("Analizando 3 de 20")
      tienen que seguir andando: correr `mono -- --n 3`.
- [x] ~~**El análisis en la nube**~~ (hecho en la v1.18: GitHub Actions con el
      mismo motor, cifras idénticas, cifrado) (Juan, 1-dic). Quedan:
      - [ ] ⏸ espera a Juan: cargar los secretos `CHESS_USUARIO` y
        `FRASE_NUBE`, correr el workflow a mano con su mes de noviembre y
        cargar la frase en el celu (fila del modo dev). Ver en el registro
        de la corrida si chess.com contestó y cuánto tardó.
      - [ ] Llevar la frase del modo dev a Ajustes, con el revisor de UX,
        cuando se vea que la nube sirve.
- [x] ~~**Cuántos motores en el celu**~~ (medido por Juan el 1-dic: se quedan
      4, porque 6 y 8 tardan lo mismo; v1.17.2) (sumado el 1-dic). En la
      compu quedó medido y aplicado en la v1.17.1: hasta 8 motores, −36% en
      el mes de prueba con las cifras idénticas. En el celu la sugerida sigue
      con techo 4. Juan corre en su celu, con `?dev=1`, una de sus partidas y
      "Cuántos motores rinden" (en el inicio, la fila de botones del modo dev), y manda la tabla; con
      eso se decide el techo del celu (`src/inicio.js`, la sugerida). Si la
      última fila tarda bastante más que la primera, el celu se calentó: se
      repite con el celu frío.
- [x] ~~**Que la partida se vea mientras se analiza**~~ (hecho en la v1.17:
      el tablero a los 0,3 s en vez de a los 5,8 s, cifras idénticas) (a Juan le copa). Hoy
      la vista Partida aparece cuando están todas las posiciones. Mostrar
      las jugadas a medida que tienen sus dos evaluaciones (la de antes y la
      de después) y, las demás, como pendientes. Es velocidad que se siente,
      no que se mide. Va con revisor de UX (celu y PC) y de ajedrez: un
      número que todavía no tiene todo lo que necesita, como la precisión o
      las medianas, no se muestra hasta que lo tenga, o se marca que es
      parcial.

---

## Arreglos

Errores verificados de lo que la app dice o hace. Como mucho uno por noche
(perilla "Por noche"), el primero de la lista.

- [ ] **"Saca" a una casilla que el atacante sigue mirando** (revisor de
      ajedrez, v1.23.2; leve, impreciso y no falso). `comoSeSalva` dice
      "saca" siempre que la pieza se movió: `6k1/8/8/8/3q4/1P6/8/R6K w`,
      1.Ra4 dice "Saca tu torre de a1, que estaba sin defender" y la dama
      sigue mirando a4 (la torre quedó defendida por b3, no fuera de alcance).
      Ahí lo cierto es otro verbo ("Lleva tu torre a una casilla defendida", a
      decidir con el revisor). La prueba al azar de `npm test` ("lo que la
      tarjeta afirma de una pieza se cumple") suma entonces el chequeo de
      "Saca": ninguno de los que la ponían en peligro llega a la casilla nueva.
- [x] ~~**Posiciones: el al paso con la casilla de origen ocupada**~~ (hecho en la v1.8.1, con la condición entera de Stockfish) (revisor
      de ajedrez, v1.1.2; leve). `4k3/4p3/8/3Pp3/8/8/8/4K3 w - e6 0 1`:
      `limpiarFen` deja e6 aunque e7 está ocupada; chess.js ofrece dxe6 y
      Stockfish no. Pedir también la casilla de origen del doble paso vacía,
      con el FEN sumado a la prueba de `limpiarFen`.
- [x] ~~**Posiciones: una triple repetición que chess.js no cuenta**~~ (hecho en la v1.9.1) (revisor
      de ajedrez, v1.1.2; leve, nunca dice algo falso: falta el "Tablas").
      Desde `4k3/4p3/8/8/8/8/8/4K1N1 b - - 0 1`, e5 Nf3 Kd8 Ng1 Ke8 Nf3 Kd8
      Ng1 Ke8: chess.js compara la casilla de al paso que dejó e5 aunque
      nadie pueda comer; Stockfish sí ve la repetición. Contar con `POS.fens`
      limpiados del al paso, comparando los cuatro primeros campos.

- [x] ~~**Las partidas Chess960 se analizan como si fueran normales**~~ (hecho en la v1.9.2, para toda variante: el nombre en la fila y un aviso al tocarla)
      (revisor de ajedrez, v1.5). Desde la v1.5 el arranque sale de la
      cabecera FEN, así que una `[Variant "Chess960"]` de chess.com se
      analiza desde su posición, pero el motor contesta enroques de 960
      (`bestmove f1g1` en `bqnbrkrn/…/BQNBRKRN w KQkq`) que chess.js no pasa
      a notación: la tarjeta mostraría el UCI crudo. Decir "Chess960 no se
      analiza" en la fila y al abrirla (lo honesto y chico), o usar
      `UCI_Chess960`. Antes se analizaban desde la inicial, que era peor.

- [x] ~~**El "0s" de la primera jugada de cada lado**~~ (hecho en la v1.11.1: null si el reloj no bajó; "·" en la planilla, "sin medir" en el cuadrito) (§4duotrigies): chess.com
      escribe el reloj inicial intacto y Pensó da 0 aunque se haya pensado; lo
      honesto es "·", como sin reloj. **No está resuelto** (mirado el
      21-nov: el comentario de `segundosPensados` dice que la primera de cada
      lado "da 0 aunque se haya pensado una décima", y el código recorta en
      0). Falta mostrar "·" en esa jugada.

- [x] ~~**Las frases engañosas de la tarjeta**~~ (hecho en la v1.21, tanda de la tarjeta: columna con la pieza que ya estaba, 29 → 0; mérito en las malas, 14 → 4 y segundas; la calidad; la única legal del rival. "Queda comible tras comer igual" ya era 0) (revisión de las evaluaciones,
      14 y 15-nov; números en `TRASPASO.md` §8). Ciertas a medias, que es
      peor que callar: "Toma la columna abierta" con la torre que ya estaba
      ahí (55 de 71); "Tu X queda comible" justo después de comer algo que
      vale lo mismo o más (13: el cambio es parejo o te conviene, no es
      perder la pieza); y una frase de mérito en un tercio de las tarjetas
      de error, que suena a elogio en una jugada mala. Medir de nuevo con
      `npm run frases` antes de tocar: los números son de la v0.133.
      **Sale más seguido** (pasada del domingo 29-nov, 848 tarjetas de 10
      partidas armadas con el motor): "Toma la columna" con la pieza que ya
      estaba, 31 de 73, y ahora también de la dama (21); mérito en las malas,
      64 de 157 (41 %); "ganaba 2 peones en el cambio" cuando es la calidad,
      8 de 13; "El rival tiene X" cuando es su única legal, 4.

- [x] ~~**H3: "Genial, era la única" con la segunda ganando igual**~~ (hecho en la v1.21, tanda de la tarjeta: el hueco en probabilidad, `UNICA_PCT`)
      (revisión de las evaluaciones). El hueco se mide en centipeones: con
      mate y la segunda en +7 dice "Era la única" (4 de 31), y con +7 se
      gana igual. Medirlo en probabilidad de ganar.

- [x] ~~**"Genial" que dice "La posición pasa de ganando a parejo"**~~ (hecho en la v1.21, tanda de la tarjeta: cruce solo hacia arriba, y el rumbo que no contradice a la categoría)
      (pasada del domingo 29-nov, revisor de ajedrez): 3 de 32 Geniales en
      10 partidas. `esGenial` da true en el cruce ganando→parejo porque
      `cruce` solo excluye terminar en "perdiendo", y su comentario dice
      "el cruce a posición ganada". Que el cruce cuente solo hacia una banda
      mejor (perdiendo→parejo/ganando, parejo→ganando). Casos: 24.Rf1 en
      `1r4k1/2p2pp1/1np1b3/4P3/p1Pr1P2/B2PR1NP/P7/R5K1 w`, 11.c4 en
      `r1bqkr2/ppp2p1p/2n1p1p1/1B1n4/1b1QN3/5N2/PP3PPP/R1B2K1R w q`.
      Con su prueba de los seis pasos entre bandas. *Decidido de noche (29-nov) con la recomendación del revisor, sin Juan; si no le copa, se da vuelta.*
- [x] ~~**En un error grave, lo que lo define queda afuera de las dos
      frases**~~ (hecho en la v1.21, tanda de la tarjeta: orden propio de las malas; el jaque del motor que no come) (pasada del domingo 29-nov). 4...Rah6 en
      `1nbqkbnr/1pQpppp1/r7/7p/8/4P3/PPPP1PPP/RNB1KBNR b KQk` (pierde 10)
      dice "El caballo sigue comible en b8. Saca la torre…" y no nombra
      Qxc7, que se llevaba la dama; 23.Nc6 en
      `2rr2k1/p3bpp1/5n1p/Nb2p3/PP1P1B2/3b1N1P/2B2PP1/R5K1 w`, "Defiende el
      peón de b4" le gana a "Había Bxd3"; 40...Bxf3 en
      `3r1n2/4r1pk/7b/1p1b3Q/p2p4/5RP1/2P5/K3R3 b`: el motor contesta Qf5+
      (no come) y cae la torre de e7, y la tarjeta nombra un peón. En
      error, grave y omisión, "Había X" va antes de cualquier mérito; si el
      motor no come de entrada, se nombra lo que más vale entre `siguen` y
      `nuevas`.
- [x] ~~**"Había X, que se llevaba el peón" cuando tu jugada comió lo mismo
      o más**~~ (hecho en la v1.21, tanda de la tarjeta: `comioIgual`, con su fila en la tabla del Mes) (pasada del domingo 29-nov): 8 en 848 tarjetas.
      21...Bxe2 en `rn2r1k1/p4qbp/bppn2p1/3Ppp2/1P1P4/2P4P/P1BNNPP1/1RBQR1K1 b`
      comió un caballo y dice "Había cxd5, que se llevaba el peón";
      `tomoConOtra` solo mira la misma casilla. En "Capturas que estaban
      disponibles", 7 de 11 "Tomé otra" comieron igual o más. Callarlo si
      lo que dejaste no supera lo que comiste, y no contarlo como no visto
      en la tabla. *Decidido de noche (29-nov) con la recomendación del revisor, sin Juan; si no le copa, se da vuelta.*
- [x] ~~**"Era la única… El rival erró y lo cobraste" en un cambio de damas**~~ (hecho en la v1.21, tanda de la tarjeta: `esRecaptura` por material, solo piezas, y `cambioParejo`)
      (pasada del domingo 29-nov): 22.Nxa5 Bxd3 en
      `2rr2k1/p3bpp1/5n1p/Nb2p3/PP1P1B2/3Q1N1P/2B2PP1/R5K1 b`: `esRecaptura`
      exige la misma casilla. Retomar el mismo valor que te acaban de comer
      cuenta como recaptura aunque sea en otra casilla, con prueba de dos
      capturas del mismo valor en casillas distintas, con y sin recaptura
      (vale también para `tomoConOtra`). *Decidido de noche (29-nov) con la recomendación del revisor, sin Juan; si no le copa, se da vuelta.*

- [x] ~~**"Sin reloj" en una partida con reloj de una jugada por lado**~~ (hecho en la v1.23.1: `reloj` del PGN y un solo predicado, `tieneReloj`; la daily, aparte)
      (revisor de ajedrez, v1.11.1; leve): con `1. e4 {[%clk 0:03:00]} e5
      {[%clk 0:03:00]}` todo sale null y el cuadrito dice "sin reloj" y el
      Mes la cuenta entre las que "no traen reloj". Decidir "sin reloj" por
      la presencia de algún `%clk` en la partida, no por algún tiempo
      medido (`revision.js`, `pintarRevision`, y `mes-pintar.js`), con un
      solo predicado para los dos.
- [x] ~~**Parar en una partida dice "No se pudo: cancelado"**~~ (hecho en la v1.26, tanda del motor: se calla como el Mes, y Parar manda "stop" a los motores; el mono ya lo ataja, la acción "parar" sigue la mitad de las veces con otra cosa) (visto al
      probar la v1.12 en Chrome; ya estaba antes). Pegar un PGN, Analizar y
      tocar Parar: el estado queda en "No se pudo: cancelado", el registro
      lo anota como `ERR` y se prende `hubo-error`, que destapa el
      diagnóstico como si hubiera fallado algo. Parar no es un error: el
      `catch` de `analizarElegida` (`src/inicio.js`) tiene que reconocer el
      "cancelado" de `CANCELAR` (`src/motor.js`) y decir lo mismo que el Mes
      cuando se lo para, sin `ERR`. Que `mono` lo ataje: con Parar, la regla
      "cartel de error falso" mire también `hubo-error` (hoy lo mira, pero
      el recorrido casi no para partidas sueltas).
- [x] ~~**[celu] La fila tocada pinta su fondo fuera del redondeado**~~ (hecho en la v1.27: `overflow: clip`; `mirar` aprieta el primero y el último de toda caja redondeada) (revisor
      de UX, v1.9.2, visto en la captura y no medido): la última fila de la
      lista, tocada, lleva el fondo claro hasta el borde de abajo de la
      tarjeta y asoma cuadrado en las esquinas. `overflow: hidden` en la
      tarjeta de la lista o el radio en la última fila; y que `mirar`
      fotografíe y mida cada fila con foco y apretada (causa A).
- [x] ~~**"Analizando 16 de 37" cuenta posiciones, no jugadas**~~ (hecho en la v1.26, tanda del motor: jugadas prendidas de jugadas, texto y barra) (revisor de
      ajedrez, v1.17; leve, ya estaba). Desde la v1.17 la planilla está al
      lado con 36 jugadas y 15 prendidas, y el número no cierra a la vista.
      Contar jugadas con sus dos evaluaciones, que es lo que se prende
      (`analizarElegida`, `src/inicio.js`, con lo que avisa `alParcial`); el
      Mes sigue contando partidas. Un texto de progreso cuenta en la unidad
      que se ve.
- [x] ~~**A verificar: "Tres mejores" deja renglones "Pensando…" durante el
      análisis**~~ (verificado y hecho en la v1.26, tanda del motor: quedaban las tres filas fantasma al terminar; `ocupado(false)` las vuelve a pintar) (revisor de ajedrez, v1.17, leído en el código y no
      probado: su script lo frenó el entorno). Con "Tres mejores" prendido
      de una partida anterior, `pintarAlternativas` no pide nada mientras
      `TRABAJANDO`, y al terminar `pintarRevision` corre antes de
      `ocupado(false)`: el fantasma quedaría hasta navegar. Probarlo con
      `amedias.mjs` y la opción prendida; si es así, pedir las tres mejores
      al soltar el trabajo.

- [x] ~~**Un pedido al motor se puede quedar con la respuesta del anterior**~~ (hecho en la v1.26, tanda del motor: `Motor` con cola propia, un pedido adentro del motor por vez —el de verdad ejecuta "position" en el acto y se cuelga con un "go" encimado, revisor de ajedrez—; Parar saca los de la cola y corta con "stop" al que piensa)
      (revisor de código, 2-dic; verificado con un motor falso de un hilo:
      A, B, C, D dieron 111, 111, 222, 333). `Motor.analizar`
      (`src/motor.js`) toma el primer `bestmove` que llega sin mirar de qué
      pedido es; tras Parar los motores siguen calculando, y si enseguida se
      abre otra partida, se analiza o se prueba una jugada, las cifras quedan
      corridas un lugar y se guardan en la caché y en `posGuardar`. Igual
      con el plazo de 120 s vencido. Que cada motor cuente los `go` y los
      `bestmove` y cada pedido acepte solo las líneas de su número (y
      `stop` al cancelar); el mismo cruce ya se arregló en `src/posicion.js`.
      Con la prueba de dos pedidos encimados, `mono -- --n 3` y
      `node nube/comparar.mjs` con la misma huella. *Recomendación: subirlo
      al primero de Arreglos (guarda cifras falsas para siempre); lo decide
      el revisor de rumbo o Juan.*

- [ ] **La imprecisión deja «Había» detrás de los logros** (revisor de
      ajedrez, v1.30; ya estaba). 33.Re7+ de la armada 7 (imprecisión, con
      oportunidad Rxb5) dice "Pierde material en el cambio… Saca tu torre
      de e5…" y "Había Rxb5, que se llevaba la torre." no entra: en
      `partesDeLaExplicacion` (`src/analisis-explicacion.js`) la
      imprecisión usa el orden de las buenas. Darle el de las malas (lo
      que se pierde, lo que había, después los logros) y sumar
      "imprecision" a la regla de "Había" de `pruebas/frases-motor.mjs`
      (hoy da 1, este). Correr `npm run frases` y mirar todo lo que cambia.
      Por qué no se vio: causa B, la regla miraba solo las malas.
- [x] ~~**[PC] La tarjeta crece entre 1000 y ~1045 de ancho**~~ (hecho en la v1.30, con el arreglo del celu que pidió Juan: `encajarExplicacion` saca la última frase si no entra, medido en la tarjeta a cualquier ancho; y la medida de `mirar` en `largos.mjs`) (revisor de
      UX, v1.21; ya estaba). Ahí la columna de la compu le deja al texto de
      la tarjeta 312 a 327 px, menos que el celu más angosto (330 a 386), y
      algunas frases ocupan tres renglones en "media" (8 a 1000, 1 a 1040):
      la tarjeta crece 18 px y `#jugadas` salta al pasar jugadas. Desde 1050
      no pasa. Que esa columna le dé al texto 330 px como mínimo, o que lo
      reservado (`--rExp`) salga del ancho que de verdad tiene la tarjeta.
      Con la medida de `mirar` de "Lo reservado en renglones" (pendiente de
      `APRENDIZAJES.md`).
- [ ] **Armar dice "Lista para jugar" con el que mueve en mate o ahogado**
      (revisor de UX, v1.19; ya estaba). Llevar a Armar la posición del
      final (mate en f7, mueven negras) deja Jugar prendido:
      `problemaArmado` (`src/posicion.js`) no mira si el que mueve no tiene
      jugadas. Decir "Las negras están en jaque mate" o "…ahogadas" y
      apagar Jugar, con su prueba (mate y ahogado, de cada color).
- [ ] **[celu] El menú Nueva partida en el orden Otra vez, Desde la
      inicial, Armar, y "Mueven" de Armar con pastillas** (revisor de UX,
      v1.19): en la compu ya va así lo segundo; lo primero espera porque
      cambiar el HTML mueve el celu. Una sola forma en los dos anchos.

- [ ] **Una daily dice "Pensó: sin reloj" y el PGN trae reloj** (revisor
      de ajedrez, v1.23.1; ya estaba): las daily de chess.com vienen con
      `[TimeControl "1/259200"]` y `%clk` en cada jugada, pero
      `leerCadencia` da null a propósito, así que `tieneReloj` da false.
      Un estado propio cuando hay `%clk` y la cadencia no se lee: "Pensó:
      diaria" (lo eligió el revisor); `"-"`, sin TimeControl con `%clk`,
      "40/7200:3600" o "0+1", "sin medir". La planilla sigue sin columna de
      tiempo. Cambia el literal de la prueba "con reloj es que el PGN trae
      %clk" (`analisis.test.mjs`). Leve: `[%clk ::]` pasa `HMS` y se lee
      como 0:00 (chess.com y lichess no lo generan).

- [ ] **De qué lado jugás sale de dos fuentes** (revisor de ajedrez, v1.31;
      ya estaba). La fila usa `ladoEnJuego` sobre los nombres del JSON de
      chess.com (`r.meta`) y los números `ladoDelUsuario` sobre White/Black
      del PGN (`r.cab`). Con JSON "juan" y PGN "juanviejo" la fila dice
      "jugaste con blancas", Precisión dice "analizada" y la partida no entra
      en los números (verificado con node). Que difieran de verdad (un cambio
      de nombre) no se pudo verificar sin la API. Una sola fuente, y la
      prueba que pide la regla de `revisor-ajedrez.md` ("un dato que sale dos
      veces se prueba donde los dos difieren"): JSON y PGN con nombres
      distintos, y la fila y los números diciendo lo mismo.
- [ ] **"de N meses" cuenta meses sin partidas de la cadencia elegida**
      (revisor de ajedrez, v1.31; leve, ya estaba): en "Todo lo analizado",
      `mesesConDatos` de `barrerCache` se cuenta antes del filtro de
      cadencia, así que con 10 min elegido puede nombrar meses donde no hay
      ninguna de 10 min. Desde la v1.31 es lo único técnico a la vista arriba
      de los cuadros: contarlo después de filtrar (un mes por partida, en
      paralelo a `cadencias`).
- [ ] **"Ninguna de estas partidas es de ese usuario." cuando todas son
      asistidas** (revisor de ajedrez, v1.31; leve, ya estaba): el aviso del
      Mes vacío lo dice también si lo que hay son partidas con asistencia
      (o, desde la v1.31, sin jugadas tuyas). Que diga lo que pasó, con las
      palabras del desglose de "afuera".

## La compu, hecha para la compu (Juan, 27-nov) · etapa en curso, antes de seguir con Posiciones

Juan la usó un día en la compu: *"es una app de celu adaptada a PC… no
resulta tan cómoda como podría serlo"* (diagnóstico en `DISENO.md`, No le
copa). Va antes que lo que queda de Posiciones porque es lo que él siente al
usarla, y Posiciones en la compu ya se rehizo en la v1.6.1. **Todo es solo de
compu**: las capturas del celu tienen que salir idénticas byte a byte en cada
ítem. Cada uno con variantes dibujadas a **1366×768 y 1920×1080**, además de
1280×800, que hasta hoy era el único tamaño de compu que se miraba. `npm run
mirar` ya los saca (`ancho-1366-*`, `ancho-1920-*`, y la línea `monitores:`).
**Cómo cierra:** cada ítem es una versión con variantes y lleva como mucho
dos tandas. Si el revisor termina las dos en "ninguna", se tacha "sin
cambio, ver Relleno" y lo que se intentó va a Relleno: no frena Posiciones.
Lo que se levante mientras tanto va a Arreglos o a Relleno, **no acá**.
Cuenta estimada: 4 a 6 noches.

- [x] ~~**La Partida de la compu, con componentes de compu**~~ (hecho en la v1.8: la A del revisor entre tres, cabecera de una pieza y planilla con encabezado; C, el comentario a lo lichess, descartada) (Juan, 28-nov,
      sobre la v1.7: *"no me gusta ninguna. siento que se trató de amontonar
      todo… la idea de las pestañas es buena, pero no es suficiente"*). La
      v1.7 dejó el tablero al alto y el Resumen en una pestaña, pero el panel
      sigue siendo los componentes del celu apilados (tarjeta, cuatro
      cuadritos, curva, caja de las mejores, planilla). Rediseñarlos para la
      compu, no reubicarlos: ¿cómo serían la tarjeta y los cuadritos si
      fueran una sola cabecera de la jugada?, ¿la curva, una línea de tiempo
      bajo el tablero o en el panel?, ¿las mejores, una pestaña más?, ¿la
      planilla, con columnas de compu (se suman los tres de Relleno sobre la
      planilla: el "·" suelto, el fundido arriba y las columnas; no suman
      trabajo porque esa zona se rehace igual, y si el rediseño no los
      resuelve, vuelven a Relleno)?
      Variantes que cambien los componentes, no solo dónde van, a 1366 y
      1920. Ceros siempre a la vista en el Resumen.
      **Alcanza con**: la cabecera de la jugada (tarjeta y cuadritos en una
      sola pieza) y la planilla con columnas de compu, en una versión. La
      curva y las mejores se rediseñan solo si una variante lo resuelve de
      paso; si no, quedan como en la v1.7 y lo que falte va a Relleno. Lo
      que se ve con una variante abierta queda como hoy (espera a Juan, "La
      variante como modo").
- [x] ~~**Ajustes como menú colgado de la tuerca**~~ (hecho en la v1.9: la B del revisor entre tres, con las opciones como pastillas a la vista) en la compu, no como hoja
      que sube desde abajo con tirador y tapa el tablero: la regla de
      `DISENO.md` §3 (Posiciones en la compu) aplicada a la otra hoja.
- [x] ~~**Navegar como en una app de escritorio**~~ (hecho en la v1.10: la C del revisor entre tres, el riel en todas y el camino como título; el mes no es eslabón): el riel a la vista también
      en la Partida y en Estadísticas, con lo que hoy es el "‹" como camino
      (Análisis › Octubre › vs MewoneX) y no como única salida. El riel en el
      mismo lugar en el inicio, la Partida y Estadísticas (en la v1.3.1 se
      aceptó el salto de borde).
- [x] ~~**Pasar jugadas con lo que tiene la compu**~~ (hecho en la v1.11: la A del revisor entre tres, la barra bajo el tablero en el renglón de las comidas; los atajos al pie del menú de la tuerca de la Partida): los ‹ › de 48 de alto
      pasan a una barra de controles chica bajo el tablero (principio, ‹, ›,
      final, girar), cada uno con su atajo en el título al pasar el mouse, y
      una tecla `?` que muestra todos los atajos (←/→, Inicio/Fin, n, Esc ya
      andan y no lo dice nada: hay 4 `title` en todo el HTML).
- [x] ~~**El inicio como tabla**~~ (hecho en la v1.15: la A del revisor entre tres, con el mes con flechas de la C; también "Partida por partida" del Mes): la lista de partidas con columnas
      (rival y elo, color, resultado, precisión, apertura, cadencia, fecha),
      encabezados y la fila entera iluminada al pasar el mouse; el mes, el
      botón de analizar y Estadísticas en una franja arriba, a todo el ancho.
      Con su estado antes de buscar (hoy, a 1280, una columna de 400
      pegada a la izquierda).
- [x] ~~**Posiciones y Armar, de escritorio**~~ (hecho en la v1.19: la A del revisor entre tres, el panel de la altura de las casillas con la planilla, menús colgados sin "Listo", Armar con el mismo tablero en el mismo lugar) (Juan, 27-nov: *"se sigue
      sintiendo como una adaptación del celu"*, después de la v1.6.1). Lo que
      `mirar` marca a 1366 y 1920: botones de dedo (Deshacer, Analizar, las
      opciones del menú, blancas/negras, Jugar), el "+" y el de nivel y color
      solo con ícono, el menú de Nueva partida con "Listo" y botones
      apilados, la columna del costado con cuatro cosas arriba (13–19 % del
      alto del tablero) y, en Armar, el tablero en 640 a 1920×1080. La
      columna pasa a ser un panel a la altura del tablero (quién juega, la
      planilla de lo jugado, los controles abajo), como lichess. Criterio
      entero en `DISENO.md` §1.12, no solo los botones.
      Y que al pasar de Posiciones a Armar el tablero no cambie de tamaño ni
      de lugar (se aceptó en la v1.4, con la columna de entonces).
- [x] ~~**Hover y foco en todo lo que se clickea**~~ (hecho en la v1.20: la tabla de estados en `DISENO.md` §1.10, `sinEstados` midiéndolo en toda pantalla de compu, y unos quince arreglos; aprobado por el revisor en la segunda vuelta), que es el estado que
      `DISENO.md` §1.10 deja "para cuando se aplique": se escribe acá y se
      pasa por todas las pantallas.

## Etapa 4 · Posiciones, y el puente con el profe — primer módulo nuevo

**El primer módulo nuevo, después de partir `index.html`** (reordenamiento
del 20-nov). La etapa 3 (animaciones) pasó a Relleno: los números quedan como
estaban para no romper las referencias de otros documentos. Es el más chico de los cuatro, sirve
desde el primer día (el profe hoy manda links de lichess) y es la base de
Práctica y Lecciones, que también son "jugar desde una posición".

- [x] ~~**Que el motor no conteste al instante**~~ (hecho en la v1.23: espera sorteada de 0,5 a 1,5 s, la pieza del motor se desliza en 180 ms con la flecha al llegar, y "Sonido al mover" en la hoja, apagado de fábrica; la jugada de Juan no se anima, lo decide la animación general de "Que se sienta bien") (Juan, 26-nov: *"jugaba
      rapidísimo, pensé que ya estaba consultando una tabla"*). Un tiempo
      mínimo que varíe (del orden de medio segundo a un segundo y medio, lo
      afina el revisor de UX), y la pieza que se mueve animada. El sonido,
      opcional y apagado de fábrica.
- [x] ~~**El sonido, con una grabación de verdad**~~ (hecho en la v1.25: cinco familias A–E cortadas de grabaciones CC0 de freesound, todas elegibles en "Sonido al mover" porque Juan no se decidió, prendido de fábrica con la A; autores en el traspaso) (Juan, 3-dic) · **en una
      sesión en la compu de Juan, no de noche**: la nube no llega a
      freesound (403 del proxy) y desde la compu se llega a cualquier
      sitio. El de la v1.23 (ruido filtrado) y cuatro sintetizados más no
      le copan (`DISENO.md` §2, "No le copa"); los de lichess no sirven:
      "standard" figura como no libre, y los libres son AGPL (obliga a la
      app entera) o no comerciales. Buscar en freesound.org grabaciones
      CC0 de una pieza sobre un tablero de madera, y armar 3 o 4 opciones
      de la misma familia para **mover, comer, jaque y fin de partida** (un
      solo sonido de fin para mate y tablas: el resultado lo dice la
      tarjeta). Se le mandan para escuchar y **elige Juan** (lo que se
      escucha no lo decide un revisor, `DISENO.md` §3). Lo elegido va
      recortado y liviano dentro de la app, con autor y link en el
      traspaso, y **prendido de fábrica** (Juan, 3-dic), con la fila "Sonido
      al mover" para apagarlo.
- [x] ~~**Mandar lo jugado al profe**~~ (hecho en la v1.28: "Copiar para el profe" en su renglón, la D del revisor entre tres; el objetivo entra con su ítem) (Juan, 26-nov; el revisor de ajedrez
      llegó a lo mismo). Un botón que copia la posición, la partida en PGN
      y, si hay objetivo, si se cumplió; Juan lo pega en el proyecto del
      profe. Va después de "Analizar lo que jugaste".
- [ ] **El objetivo en el link** (revisor de ajedrez y Juan, 26-nov):
      `ganar` o `tablas` (contra la máquina y sin reloj, ganar es dar mate:
      no son dos objetivos). Al terminar, "Lo lograste" o "Era ganado y
      quedó tablas", siempre medido con el motor. Definir el formato junto
      con el texto para el profe. Va antes que la Pista: la pista ayuda
      hacia un objetivo. (Los de "encontrá cómo ganar material", que pueden
      ser varias jugadas, van en Práctica.)
- [ ] **La apertura que juega el motor, desde el link** (Juan, 26-nov). El
      profe dice qué apertura va a intentar el motor (por nombre, contra
      `aperturas.json`, o por jugadas) y el motor la sigue mientras pueda,
      reaccionando a lo que juega Juan: si Juan se va de la línea, elige
      entre las jugadas que siguen dentro de esa apertura y, si ya no
      queda ninguna, juega por su cuenta. Primero el criterio con el
      revisor de ajedrez (qué es "seguir intentando" una apertura cuando el
      rival se desvía).
- [ ] **Variedad del motor, configurable** (revisor de ajedrez y Juan,
      26-nov). Que entre jugadas de evaluación parecida elija distinto cada
      vez, para que repetir una posición no sea repetir una línea. Se
      elige en la pantalla y puede venir en el link (`&variedad=no|poca|
      mucha`). De fábrica, poca.
- [ ] **Mis posiciones** (revisor de ajedrez, 26-nov; Juan: "me sirve"). Cada link que se abre queda guardado solo, con la fecha y,
      si tiene objetivo, si se logró, para volver sin buscar el mensaje del
      profe. Que muestre lo logrado y no solo lo pendiente. Después del
      objetivo.
- [ ] **Pista** (Juan, 26-nov): un botón que ayuda sin dar la jugada
      entera. Primero el criterio con el revisor de ajedrez (¿la pieza que
      se mueve, la casilla, la idea?), después se dibuja.
      Con la fila de tres acciones (Deshacer, Pista, Analizar) en un solo
      renglón a 386: variantes junto con la Pista (revisor de UX, v1.5).
- [ ] **Lo que ya estaba de Posiciones y Armar** (Juan, 2-dic: entran a la
      etapa en vez de esperar en Relleno). Se toman cuando la etapa pase
      por la pantalla que tocan, o al final si no: "Armar dice «Lista para
      jugar» con el que mueve en mate o ahogado" y "[celu] El menú Nueva
      partida en el orden Otra vez, Desde la inicial, Armar…" (Arreglos);
      "Posiciones: elegir la pieza al coronar", "Posiciones: avisar que hay
      jugadas atrás", "[PC] Posiciones con teclado", "Arrastrar piezas en
      Posiciones y en Armar", "Lavado de cara: Posiciones vacía", "[PC]
      Posiciones y Armar de 1000 a ~1280 desperdician el alto", "[PC] Armar
      a 1920×1080, centrada y con el tablero topado en 640", "Un PGN pegado
      con un arranque imposible", "Un PGN de 960 pegado sin la cabecera
      `Variant`" (Relleno). Sumados el 5-dic: "[PC] El botón «Nivel 4 ·
      blancas» esconde el sonido", "[PC] La columna de Posiciones, vacía
      mientras se juega" y "[PC] Posiciones y Armar dejan 54 a 75 px del
      tablero al panel". Se tachan donde viven.
- [ ] Que el profe pueda mandar links: un texto para su proyecto de claude.ai
      que le explique el formato.

## La tarjeta cuenta ideas (pedido de Juan, 15-nov) · después de Posiciones

Juan lo pidió el 15-nov como trabajo aparte (*"se anota y no se empieza"*) y
el 2-dic eligió cuándo: después de Posiciones y antes de las estadísticas del
Mes. Hasta entonces esperaba a Juan. Que la tarjeta cuente intenciones y no
solo lo que pasó: "amenaza mate", qué amenaza el rival, como las amenazas de
chess.com. Es lo más difícil de la tarjeta, porque decir "la idea era…" pide
entender la táctica y no solo comparar evaluaciones: **primero el criterio**.
Todo va con revisor de ajedrez, y `npm run frases` después de cada cambio.

- [x] ~~**El criterio, con el revisor de ajedrez**~~ (hecho el 4-dic, sin
      código: `TRASPASO.md` §4quindecies, "La tarjeta cuenta ideas: el
      criterio"; con un aporte del profe y casos de la partida de Juan del
      3-dic, verificados con chess.js y el motor. El revisor de ajedrez se
      cortó a los 26 min sin firmar; Juan eligió seguir. Los pasos de abajo
      sí van con revisor.)
- [ ] **El porqué de la recaptura con otra pieza**: `tomoConOtra` dice
      qué se pierde, no solo con qué se comía. *"La captura iba con el
      caballo de g5: con la dama, el alfil de c8 te la cambia y te quedás
      sin el alfil de h3."* El más barato: va primero.
- [ ] **Qué amenaza el rival y "amenaza mate"**, con jugada nula y las
      condiciones del criterio (≥0,5, nueva, sin jaque, sin libro, no con
      solo reyes y peones; el mate, siempre). En la jugada del rival
      *"Amenaza Ne3, que cambia el caballo por tu alfil de f1."*; en la tuya,
      "El rival tiene X" suma qué hace. La casilla que nadie cubre y el peón
      que avanzó, solo con "Cuánto habla" en larga. Medir antes cuánto cuesta
      la evaluación de más por jugada del rival.
- [ ] **Qué logra la mejor**: `observarJugada` sobre la mejor, solo hechos
      duros (cubre la casilla de la amenaza, deja legal un enroque, ataca una
      pieza sin defensa, descubre). *"La mejor era Qd2: cubre e3 y deja
      libre el enroque largo."*
- [ ] **Por qué funciona el mate, y las piezas que cuidan desde lejos o
      desde atrás** (Juan, 4-dic: *"me copa"*): después de "Jaque mate.",
      quién cuida a la pieza que da mate (si está pegada al rey) o qué le
      tapa la salida (si está lejos); y en "Había mate en 1" y "La mejor
      era…", los defensores, primero los de lejos y los de atrás. Afloja la
      regla de la v0.168 solo en eso: la partida terminada sigue sin
      frases que hablen como si siguiera.
- [ ] **La idea detrás de la pieza que se pierde** (Juan, 17-nov, sobre la
      v0.163): hoy, si la pieza movida queda comible, no se dice nada de lo
      que lograba. Juan: *"está bien que se marque el error primero, pero
      quizás se puede señalar la idea"* — "Tu torre queda comible en e1. La
      idea era clavar el caballo contra la dama."
- [ ] **La coronación que es un sacrificio que funciona** (revisor de
      ajedrez, v0.178.4). Si coronar desvía una pieza y gana, la cuenta del
      cambio la ve "perdida" y la tarjeta calla "Coronás" (bien), pero no dice
      qué gana.

## Estadísticas del Mes (pedidos de Juan, 20-nov) · después de las ideas de la tarjeta

- [ ] **"Por tramo" pasa a etapas: apertura, juego medio y final** (Juan,
      20-nov: *"en vez de 'de la 1 a la 10' se podría poner 'en apertura'"*).
      **Por el tablero, no por número de jugada**: la jugada 10 cae en
      momentos muy distintos según la partida. La regla recomendada es la de
      lichess: el juego medio arranca cuando quedan pocas piezas menores y
      mayores o una primera fila se vació; el final, cuando entre los dos
      quedan seis o menos (sin peones ni reyes); lo anterior es apertura. Sale
      del FEN con chess.js, sin motor. Ojo: "La mejor" no cuenta las de libro
      (v0.157), así que la fila de Apertura mide sobre menos jugadas: decirlo
      en la tabla, no esconderlo. La columna Seg. sigue igual, ahora por
      etapa. Revisor de ajedrez sí (verificar la división en partidas reales).
- [ ] **El apuro: cuánto te quedaba en el reloj** (Juan, 20-nov; idea vieja
      de `TRASPASO.md` §7.8 y §4nonies, nunca pasada acá). Lo que piensa cada
      jugada ya está (Pensó y la columna Seg.); falta la otra pregunta: ¿cómo
      salen las jugadas cuando queda poco reloj? `segundosPensados` ya calcula
      `restan` y no lo emite. Dos trampas medidas: una sola cadencia (como
      toda la vista Mes) y el confundidor de siempre —con poco reloj suelen
      ser posiciones más complicadas—, que se separa estratificando (§8). Una
      tabla más en el Mes, con los mismos cortes de §5. Ojo: en la v0.93 se
      rechazaron ocho maneras de mostrar el reloj alrededor del tablero; esto
      es otra cosa, una tabla, y no reabre eso.

- [ ] **Comparar dos jugadores** (`TRASPASO.md` §7.7): historial cara a
      cara y precisión de los dos, solo sobre las partidas entre ellos. Los
      datos ya están (se descargan enteras y la precisión sale para ambos).
- [ ] **Elo estimado a partir de la precisión** (§7.9), contra el rating de
      los rivales. Siempre con rango y cantidad de partidas, nunca un número
      solo: el rating de chess.com es inestable y contra rivales flojos la
      precisión sube sola.

## Etapa 5 · Práctica

Ejercicios sin tope, ordenados por lo que Juan quiere aprender, no por sus
errores.

- [ ] Banco de ejercicios: la base pública de puzzles de lichess (licencia
      libre), filtrada por tema y nivel y partida en archivos chicos.
- [ ] Elegir tema (mates en dos, clavadas, finales…) y hacer todos los que
      quiera.
- [ ] **Ejercicios de "encontrá cómo ganar"** (Juan, 26-nov): no siempre es
      una jugada; puede ser una simplificación de varias de la que salís
      ganando. El tablero se frena cuando la ventaja queda clara (medida con
      el motor) o cuando Juan se equivoca. Que el profe también los pueda
      mandar por link.
- [ ] Link directo a un tema o a un ejercicio, para el profe.
- [ ] La licencia de los puzzles a la vista, y con ella la pantalla "Acerca
      de" (Juan, 15-nov: la atribución de las piezas, la ayuda, el link del
      profe).

## Etapa 6 · Lecciones

Repetibles, que muestran la idea en vez de explicarla, al estilo de la jaula
del rey.

- [ ] Rey y torre contra rey (la jaula), como primera lección y molde.
- [ ] Finales de torres, de damas.

## Etapa 7 · Análisis automático

**Recomendación: el proceso de afuera**, una acción de GitHub que corre cada
tanto, baja las partidas nuevas de Juan y del amigo, las analiza con Stockfish
y deja los resultados en el repo para que la app los lea. No toca el resto del
stack; la app nativa queda como proyecto aparte.

**Juan, 1-dic: "podríamos probar, pero no quiero depender de eso".** O sea:
la acción adelanta trabajo y nada más. Si no corre, falla o se apaga, la app
analiza sola como hoy, sin avisos ni pantallas distintas. Y tiene que correr
**el mismo Stockfish 18 lite en WASM, en Node**, no uno nativo aunque sea más
rápido: así las evaluaciones son las mismas y entran con la misma clave de
caché (`MOTOR_VER`, `src/motor.js`). Uno nativo daría otras cifras y
dejarían de compararse con lo ya analizado.

- [ ] Probar que una acción de GitHub puede correr Stockfish y cuánto tarda
      una partida.
- [ ] El formato de los resultados y que la app los lea en vez de analizar.

---

## Esperan a Juan

Nada de esto se toma de noche. Cuando Juan conteste, pasa a la etapa en curso,
a Arreglos o a Relleno según lo que sea.

### La variante (de "probar jugadas", 18-nov)

- [ ] ⏸ a prueba con Juan (18-nov: *"eso no sé, lo voy probando y
      vemos"*) · **El cuadrito Mejor y la flecha verde en la
      variante**: hoy la mejor de la posición que se ve (la respuesta
      del rival, decisión de la v0.94); el revisor de UX propone "la
      que había en vez de la probada", como afuera (gusto de la v0.139).
- [ ] ⏸ espera a Juan · **La variante como modo, y que no se pierda**
      (Juan, 18-nov, sobre guardarla: *"en principio no, pero depende de
      cómo quede puede ser. acepto propuestas, llegado el momento"*: no
      se hace sola; cuando toque, se le llevan variantes dibujadas):
      con "sin la lista" la tira y la curva siguen en la partida (dos
      "estás acá"); se tira sin aviso por siete caminos (Volver, Esc,
      la tira, la curva, la lista de la compu…) y no vuelve. Propuesta:
      guardarla por posición de arranque con una marca violeta en la
      tira que la reabre, y que con variante todo hable de la línea. El
      revisor recomienda quedarse con "la lista abajo" del dial.
      **El dial no se le vuelve a preguntar** (Juan, 18-nov: *"estoy
      probando todavía, no me apures"*): lo dice él cuando elija.
- [ ] ⏸ [PC] Lavado de cara (revisor, v0.171): con una variante abierta,
      el panel dice "estás en una variante" tres veces y de tres
      maneras (la tarjeta punteada, "En lugar de…" y el párrafo de la
      planilla). ¿Dónde vive eso en un solo lugar? Va con "la variante
      como modo", que espera a Juan: se le llevan dibujadas juntas. Y
      (revisor de UX, v1.22): con la variante, los cuadritos quedan sueltos
      y la caja de las tres mejores pegada abajo a 0, sin borde arriba y con
      las esquinas rectas, porque está hecha para encastrar en la pieza de
      la jugada. ¿La variante es la misma pieza (tarjeta, datos y mejores)
      con otra marca en el borde?
- [ ] ⏸ va con el dial · **Lavado de cara: los grupos de la hoja de Ajustes** (revisor, v0.160;
      celu y PC). "El tablero" tiene un solo renglón, "Cómo se ve la partida"
      dos, y "La explicación" queda vacía cuando se elijan los diales a prueba.
      Un título con raya para un renglón pesa más de lo que vale. ¿Grupos, una
      lista corta sin títulos, o dos grupos como mucho? Depende de
      "La variante como modo" (⏸, el dial): no se toma hasta que Juan elija.
- [ ] ⏸ va con "la variante como modo" · Propuestas del revisor de ajedrez para más adelante: qué amenaza el
  rival en la posición de la variante; la evaluación como número en la
  tarjeta de la variante con el modo "en la tarjeta"; la línea corta del
  motor; resumen de la variante contra la partida; aviso de confianza
  cuando la variante se alarga.

### Analizar en segundo plano (1-dic)

- [ ] ⏸ espera a Juan (*"no estoy seguro"*) · **Analizar sin que se lo
      pidan**: mientras está a la vista la lista del inicio, la app analiza
      sola las últimas partidas que no estén en la caché, con uno o dos
      motores, y cuando se toca una ya está lista. En la compu no tiene
      contra; en el celu gasta batería, así que ahí iría apagado o solo con
      el cargador puesto (la API de batería existe en Chrome y no en
      Safari). Si se hace la acción de la etapa 7, esto importa menos.

### Ajustes en la compu (28-nov)

- [ ] ⏸ espera a Juan · **El menú de Ajustes de la compu** (v1.9, la B con
      pastillas). Juan: *"no sé si me copa el menú así. Por ahora dejalo, más
      adelante vemos qué hacemos"*. Cuando lo retome, se le llevan variantes
      a 1366 (las de la v1.9 están descritas en `TRASPASO.md`, v1.9). Va
      junto con los grupos de Ajustes y el tema como muestras.

---

## Relleno

Lavados de cara, retoques, limpiezas e ideas. **De noche no pasan adelante
de la etapa en curso** (ver "Cómo entra lo nuevo"), salvo los [PC] de "La
compu, lo que quedó". **De día se hacen por tandas** (arriba, "Tandas"). El
revisor de rumbo los ordena y archiva los que pierden sentido.

### Retoques y lavados de cara

- [ ] **El texto de las jugadas por debajo de 4,5** (pasada de
      accesibilidad, 4-dic; medido sobre lo pintado, con la opacidad y el
      fondo de verdad). `DISENO.md` §1 pide 4,5 para texto, y el arreglo de
      grave se conformó con el mínimo de un ícono (3:1), pero en la tira y en la
      planilla **colorean la jugada misma**, que es texto de 12,5–14 px:
      - **Las jugadas del rival** (`opacity:.55` sobre `--tenue`, en
        `revision.js`): **2,9** en la tira del celu y **2,7** en la planilla
        de la compu. Por debajo hasta de 3:1. El apagado es a propósito
        (dice de quién es la jugada), pero así una jugada del rival cuesta
        leerla al sol.
      - **Grave sobre `--superficie`** (la planilla de la compu): **3,9**.
        **Mejor**, 4,3, y **forzada**, 3,9, ahí mismo.
      - En el celu, sobre `--fondo`: grave 4,46 y forzada 4,49, al pelo.
      Que el revisor de UX decida: subir la luz de esos tres colores solo
      donde pintan texto, apagar al rival con un color en vez de opacidad, o
      dejarlo con la excepción escrita en `DISENO.md` y su porqué. Lo demás de
      la pasada dio bien: todo lo que se toca tiene nombre, los campos tienen
      etiqueta, el zoom no está bloqueado, a 320 de ancho no hay barra
      horizontal y la animación se apaga con "reducir movimiento".

- [ ] **[celu] El primer cuadro con usuario guardado no dice que algo viene**
      (revisor de UX, v1.27): desde la v1.27 se ve "juancito · cambiar" y
      debajo nada, hasta ~10 s con mala señal. Es honesto, pero no dice
      "estoy trayendo tus partidas". ¿Qué se ve en ese rato que no salte
      cuando llega el mes? Por ejemplo, el mismo renglón que después pone el
      módulo. No puede decir "Cargando…", que es del mono.

- [ ] **[PC] El botón "Nivel 4 · blancas" esconde el sonido** (revisor de
      UX, v1.25; viene de la v1.23): el menú que abre trae también "Sonido
      al mover", y el rótulo no lo dice. Con el sonido prendido de fábrica,
      quien lo quiera apagar en la compu tiene que adivinar dónde está.
      ¿El sonido ajusta esta partida, como el nivel y el color, o es una
      preferencia que dura (Ajustes, o su propio botón)?
- [x] ~~**[PC] La barra de evaluación y la curva pesan más que la tarjeta**~~ (hecho en la v1.22, tanda de la Partida en la compu: el blanco de las dos en el tenue, solo en la compu, entre cuatro)
      (revisor, v0.179). En crema casi blanco son lo más luminoso de la
      pantalla, más que el veredicto (la regla de "la barra de progreso casi
      blanca", `DISENO.md`). ¿Cuánto tiene que pesar la evaluación? Con
      variantes; toca el sistema de diseño si cambia el color.
- [x] ~~**La precisión del Mes, entera en todos lados**~~ (hecho en la v1.31, tanda del Mes: también en el Resumen de la Partida) (revisor, v1.0). El
      cuadro dice "84.6" (`prec.toFixed(1)`, en `src/mes.js` o `src/mes-pintar.js`: grep `toFixed(1)`) y "Partida por
      partida" e inicio dicen "85": el mismo dato de dos maneras en la misma
      pantalla. Entera, por §1.4 (no prometer un decimal que no se tiene).
- [x] ~~**"Mediana 0.00" del Mes no dice de qué**~~ (hecho en la v1.31, tanda del Mes: "Pérdida típica", en el cuadro y en el Resumen, y el plegable dice que es la mediana en peones) (revisor, v1.0): solo se
      entiende abriendo "Cómo se leen estos números". ¿Qué palabra la explica?
- [x] ~~**[PC] La fila de "Partida por partida" estirada a 640**~~ (ya resuelto desde la v1.15, que la hizo tabla con columnas; confirmado por el revisor de UX el 4-dic) (revisor,
      v1.0): "Ganada" y "prec. 85" flotan lejos del nombre y la fecha. ¿Ancho
      tope, o columnas alineadas con las tablas de abajo?
- [x] ~~**El renglón técnico de la cabecera del Mes**~~ (hecho en la v1.31, tanda del Mes: las partidas al marcador, la profundidad y el modo al plegable; a la vista solo lo que quedó afuera) (revisor, v1.0; celu):
      "1 partida · 18 jugadas · prof 16 · crítico" arriba de lo que más se
      mira. ¿Hace falta a la vista, o va adentro de "Cómo se leen…"?

- [x] ~~**El inicio con usuario guardado mientras la app arranca**~~ (hecho en la v1.27: un script clásico pliega la cabecera en el primer cuadro) (revisor
      de UX, v1.0.10; celu). Con mala señal se ven ~10 s el campo vacío y
      Buscar, y al arrancar salta a "juancito · cambiar" y busca sola: un
      salto que nadie tocó, y mientras tanto la app parece no acordarse de
      él. ¿El script clásico arma la fila "ya usuario" desde
      `localStorage.usuario` en el primer cuadro y el módulo solo larga la
      búsqueda?

- [ ] **Posiciones: elegir la pieza al coronar** (v1.1). Hoy va siempre a
      dama. Una fila de cuatro piezas sobre la casilla, como lichess.
- [ ] **Posiciones: avisar que hay jugadas atrás** (revisor de UX,
      v1.1.2; celu). El renglón de jugadas, corrido al final, arranca justo
      en el borde y puede cortar una jugada a la mitad. Un difuminado de 24
      a la izquierda cuando `scrollLeft > 0`.
- [ ] **[PC] Posiciones con teclado** (revisor de UX, v1.1): Tab se saltea
      el tablero; el resto de la app se juega con teclado desde la v0.153.
- [ ] **Arrastrar piezas en Posiciones y en Armar**:
  - **Posiciones: arrastrar la pieza** (v1.1). Hoy es tocar y tocar; el
        arrastre de la Partida está atado a `#tablero`.
  - **Arrastrar piezas al armar una posición** (revisor de UX, v1.4),
        como en lichess: arrastrar para mover, soltar afuera para sacar, y de
        la paleta al tablero. Hoy mover una pieza son tres toques. Juan quiso
        el arrastre en la Partida porque "se siente como un tablero de
        verdad".
- [ ] **Lavado de cara: Posiciones vacía** (revisor de UX, v1.3). Desde la
      barra, sin link y sin nada jugado, la pantalla es la posición inicial,
      "Todavía no se jugó nada." y un Deshacer apagado: es la primera
      impresión del módulo. ¿Qué ve Juan la primera vez que entra sin link?
      (la última posición, un "pegá un link o armala a mano", o lo que traiga
      "Armar una posición a mano", que es el ítem que sigue en la etapa 4).
      Desde la v1.4 "Armar" existe, pero solo se llega por la hoja: el
      revisor pidió que el estado vacío tenga también un acceso directo. Y
      la hoja se titula "La partida", y armar una posición no es un ajuste
      de la partida: decidir por dónde se llega (revisor de UX, v1.4).

- [x] ~~**[PC] La pantalla de la Partida a 1920, la nacida en la compu**~~ (hecho en la v1.24: la C del revisor, tres columnas —tablero, planilla a todo el alto, análisis de 400 a 480—; la A se retiró)
      (revisor de UX, v1.22: "variantes: ninguna"). La v1.22 dejó en vivo
      la A —el panel toma el ancho, planilla y Resumen lado a lado, sin
      pestañas (`.resAlLado`)—, mejor que la de antes pero con piezas del
      celu estiradas: la tarjeta y las tres mejores a 826 ("Bb5" a ~700 de
      su "+7.33"), cada dato de la fila a 206, y un hueco en L abajo a la
      derecha mientras la planilla queda en 256×500. Dibujar contra la A una
      C: la planilla como columna a todo el alto pegada al tablero (~24
      filas en vez de 13 a 18) y a su derecha una columna de análisis de
      ~430 con la tarjeta sin estirar, las tres mejores, la curva y el
      Resumen abajo. A 1920×1080 y 1920×900 (el monitor con el navegador),
      con y sin reloj, con nombres largos. No parchear la A antes. (revisor de UX, v1.8). Sigue
      siendo un bloque centrado con ~240 vacíos a cada lado y ~50 sobrantes
      abajo de los botones. ¿El tablero y el panel usan el ancho, o el panel
      crece hasta un tope y el sobrante va al costado del tablero?
- [x] ~~**[PC] La jugada elegida en la planilla lleva dos marcas**~~ (hecho en la v1.22, tanda de la Partida en la compu: queda el subrayado del acento, lo elegido en toda la app) (revisor de
      UX, v1.8; ya estaba): la caja de la categoría y el subrayado del
      acento. ¿Cuál dice "elegida" y cuál "categoría", igual en toda la app?
- [x] ~~**[PC] La tabla del Resumen no entra a 1366**~~ (hecho en la v1.22, tanda de la Partida en la compu: columnas fijas al lado del rótulo; a 1366×768 ya entraba entera desde la v1.8, y a 657 la sigue diciendo el fundido) (revisor de UX, v1.8;
      ya estaba): se corta en "Omisión" y las columnas de los dos jugadores
      quedan tiradas a los bordes, con el sobrante entre el rótulo y los
      números. ¿Dos columnas de categorías, filas de 20, columnas de ancho
      fijo al lado del rótulo? Con los ceros a la vista.

- [x] ~~**[PC] "Precisión" a 24 de "Apertura" en el encabezado de la tabla~~ (hecho en la v1.27, los dos: el aire de la apertura no ganaba nunca; los segundos, a 24) **
      del inicio** (`disposicion` de `mirar`, 2-dic, a 1000, 1366 y 1920):
      las filas tienen aire, el encabezado no (el rótulo es más largo que
      los números). Y **los segundos de la planilla de la compu a 28 de la
      jugada siguiente** ("47s Bc5" se lee como una frase), a 1000, 1366 y
      1920. Mirar las dos con el revisor de UX.

- [ ] **[PC] Posiciones y Armar de 1000 a ~1280 desperdician el alto**
      (revisor de UX, v1.19; ya estaba): a 1000×800 el tablero mide 504 y
      sobran ~280 abajo, porque el panel fijo de 336 se come el ancho. ¿En
      ese tramo el panel se angosta (la planilla entra en ~260) o cambia de
      forma para que el tablero tome el alto?
- [x] ~~**[PC] La versión cambia de lugar entre Posiciones y Armar**~~ (hecho en la v1.22, tanda de la Partida en la compu: en toda pantalla de la compu va al pie del riel)
      (revisor de UX, v1.19): centrada bajo el tablero en una, a la
      izquierda en la otra; con el tablero ahora en el mismo lugar, es lo
      único que salta. Que vaya igual en las dos.

- [ ] **El blanco de la evaluación en el celu** (revisor de UX, v1.22):
      en la compu pasó al tenue porque era lo más luminoso de la pantalla;
      en el celu sigue en el crema `#d9d5cc`. Mirar si la barra y la curva
      del celu también le ganan a la tarjeta y, si es así, un solo valor en
      los dos (una marca, un significado). Con la tira de muestras de la
      v1.22 (`TRASPASO.md` §7).
- [ ] **El tiempo por jugada como gráfico** (Juan, 28-nov, mirando lichess:
      lo rescata; no para ahora). Una barra por jugada (blancas arriba,
      negras abajo) con la línea del reloj que queda, como otra forma de la
      curva (Evaluación | Tiempo) en la compu. Va con "El apuro" de
      Estadísticas del Mes: es lo mismo mirado en una partida.
- [ ] **[PC] El reloj chiquito al lado de las piezas comidas** (Juan,
      28-nov, mirando lichess: *"no molesta ahí"*; no para ahora). Lo que
      quedaba en el reloj en esa jugada, chico, en el renglón de las comidas
      de cada lado. En el celu se rechazó ocho veces (v0.93, `TRASPASO.md`
      §4duotrigies: costaba alto o tapaba piezas); en la compu ese renglón
      ya existe y no tapa nada. Leer §4duotrigies antes de dibujar.

- [ ] **[PC] La columna de Posiciones, vacía mientras se juega** (revisor
      de UX, v1.23; ya estaba): a 1366, con el menú cerrado, entre la lista
      de jugadas y Deshacer/Analizar quedan ~450 px vacíos
      (`ancho-1366-posicion`). ¿Qué tendría que vivir ahí mientras se juega
      (la planilla en serio, lo que queda del objetivo, el nivel a la
      vista), o la columna tiene que ser más angosta? Va con "[PC]
      Posiciones y Armar de 1000 a ~1280 desperdician el alto" (etapa 4).

- [ ] **[PC] Las tres mejores todavía se corren con una explicación de dos
      renglones** (lo marcó `quietoAlEncadenar` al estrenarse, 3-dic; el
      revisor de UX ya lo había visto en la v1.22): a 1366 la lista baja
      18 px entre el segundo y el tercer toque. Que la tarjeta de la
      variante reserve lo que pida el texto más largo, o que lo que crece
      quede debajo de la lista.
- [ ] **[PC] El Resumen deja ver 92 px de un nombre largo a 1000** (lo
      marcó la pasada de nombres de 25 letras, 3-dic): por debajo de la
      vara de 110 del rival. Con el Resumen repartido de la v1.24 deja 96.
- [ ] **[PC] La planilla con reloj scrollea de costado a 1000** (lo
      marcó la medida nueva de `largos.mjs`, v1.24, "scrollea de costado";
      ya estaba): sus columnas fijas miden 368 y el panel, 340, así que
      quedan 21 px escondidos con una barra de costado. Causa C: ninguna
      medida miraba las cajas con `overflow` que esconden algo.
- [ ] **El Resumen del celu scrollea de costado con nombres largos** (lo
      marcó la misma medida, v1.24; ya estaba): a 386 la tabla mide 483 en
      358.
- [x] ~~**[PC] La lista del Mes scrollea de costado a 1000**~~ (hecho en la v1.31, tanda del Mes: el resumen cede hasta 356 antes que la lista) (la misma
      medida, v1.24; ya estaba): `#mesLista` mide 501 en 448, **también con
      nombres normales** (medido el 4-dic; el revisor de UX la vio cortada,
      sin "Fecha" a la vista). A 1100 ya entra (548 en 548).
- [ ] **[PC] Posiciones y Armar dejan 54 a 75 px del tablero al panel**
      (lo marcó `huecoTablero`, v1.24; ya estaba): su grilla tiene
      `column-gap: 32px` y el SVG suma su margen de coordenadas, así que
      desde la casilla quedan 32 + `--mTab` (54 a 1000, 62 a 1366, 75 a
      1920). La Partida lo resuelve desde la v1.24 con un margen negativo
      (`--mDer`); va igual, y con revisor porque mueve las dos pantallas.
- [ ] **[PC] La planilla de las pestañas no es la misma pieza que a 1920**
      (revisor de UX, v1.24, lavado de cara): a 1920 mide 368 apretada; en
      el panel de pestañas (1366 a ~1590) mide 470–480 con ~115 vacíos a la
      derecha de los tiempos. ¿Mide lo mismo que en tres columnas, o las
      columnas de jugada y tiempo se reparten el ancho con sentido?
- [ ] **[PC] En pestañas, con las tres mejores y la ventana baja, la
      planilla se pasa del tablero** (revisor de UX, v1.24; lo marca la
      medida nueva de `largos.mjs`): 45 a 1366×720, 8 a 1366×760 y a
      1600×760 (el `min-height` de 300). Va con la de arriba: qué cede
      cuando el alto no da.
- [x] ~~**[PC] El número de la barra vertical se pasa 1,4 px de su caja**~~ (hecho en la v1.24: la barra de la compu a 36)
      (lo marcó `seSale` al medir con la barra de fábrica de la compu,
      v1.24; ya estaba): "+2.67" en 11 px mide 31,4 en una caja de 30, y
      toca el borde de la barra de 32.
- [x] ~~**[PC] Las tres mejores dejan la evaluación lejos de su jugada**~~ (hecho en la v1.24: columnas compartidas, el número pegado a la jugada, a 1366 y a 1920)
      (lo marcó `estirados`, 3-dic): a 658 px a 1920 y a 351 a 1366. Va
      con "[PC] La pantalla de la Partida a 1920, la nacida en la compu".
- [x] ~~**[PC] Las tablas del Mes con los números lejos de su rótulo**~~ (hecho en la v1.29: la A del revisor entre tres, la etiqueta en 16em y la tabla a su ancho; a 1920 la etiqueta corta queda a ~250 de su número, va con el lavado del Mes a 1920) (lo
      marcó `estirados`, 3-dic): "Cómo terminaron" y "Por ventaja antes de
      mover" los dejan a 290–414 px a 1366 y a 1920. Va con "[PC] La fila
      de «Partida por partida» estirada a 640" (tanda del Mes).

- [x] ~~**[PC] El Mes a 1920**~~ (hecho en la v1.31, tanda del Mes: desde 1700, tres columnas —el resumen, lo de partidas y lo de jugadas—, y el Mes contra el riel en toda compu, no centrado; "Partida por partida" sigue siendo tarjeta) (revisor de UX, v1.29, lavado de cara): un
      bloque centrado de ~1070 con ~330 vacíos a la izquierda y ~420 a la
      derecha, y la columna de las tablas igual que a 1366. ¿Tres columnas
      (resumen, Partida por partida, las secciones) o las secciones en dos?
      Cada tabla a su ancho de componente, como a 1366 desde la v1.29.
      Y la columna derecha apila tres anchos (revisor, v1.29): la tarjeta de
      "Partida por partida" con marco a todo el ancho, las tablas a su
      ancho, y las rayas de sección con el "?" y la flecha en el borde.
      ¿"Partida por partida" es una tarjeta distinta o una tabla más?
- [ ] **[PC] Dónde aparece el aviso de un toque en la compu** (revisor de
      UX, v1.28, lavado de cara): `#aviso` sale abajo al centro de la
      ventana sin importar la pantalla, y en Posiciones y la Partida cae
      sobre las coordenadas y las casillas del tablero, lejos del botón que
      lo disparó; en el celu, sobre la tarjeta del final de Posiciones. La
      v1.27 lo llevó a más pantallas. ¿Cuelga de la columna o del botón que
      lo disparó, o hay un lugar fijo que no tape el tablero en ninguna
      pantalla? `mirar` lo mide desde la v1.28 (línea `aviso encima:`): en
      la Partida de la compu taparía la barra de controles bajo el tablero
      (1366 y 1920), y en Posiciones del celu, el final y "Otra vez".

### Limpieza de código

- [ ] **Recortar los comentarios de historia del CSS**, en tres noches por
      tramos (renglones 6–500, 500–1000 y el bloque de PC) (revisor de
      código, 18-nov; interno). De los 107 KB del CSS, 65 son comentarios
      (~16.000 tokens) y 48 KB cuentan cómo se llegó (versión, "Juan dijo",
      variantes descartadas). Cada uno queda en una línea con el porqué
      medido y "§7, v0.X"; si el número no está en el traspaso, se muda
      antes de borrar. Verificación: el CSS sin comentarios idéntico antes y
      después, `npm test` y capturas byte a byte. Ahorro: 6.000–8.000 tokens
      por lectura del CSS.

- [ ] **Limpieza de comentarios y restos (interno)**:
  - **Recortar el relato en comentarios largos del análisis de esta
        semana**: `cambioEn` (`src/analisis-posicion.js`), "LO QUE SE PIERDE EN EL CAMBIO" (grep,
        que arranca diciendo "desde dos peones" cuando el código pide uno),
        `puedeComer`, "CÓMO SE SALVÓ" y el mecanismo del cambio (grep en
        `src/analisis-*.js`). Quedarse con el porqué medido y los FEN. ~600 tokens; solo
        comentarios (`git diff -w`). Interno.
  - **El script clásico**: dos comentarios que dicen lo mismo (`src/registro.js`)
        y uno falso ("corre en la cabeza": corre al principio del body); la
        rama `e.reason` de `mostrarError`, que no corre nunca; el
        `URL.createObjectURL` de Descargar sin liberar. Interno.
  - (Menor) El redondeo de la precisión repetido en `pintarFilas` y
        `pintarLista`: que viva en `filaDePartida`. Interno.
  - **Comentarios huérfanos que el corte dejó a la vista** (revisor de
        código, 25-nov, sobre la etapa 2). `src/mes.js` termina con "Por debajo
        de esta cantidad de jugadas no se muestra porcentaje…", que ya es falso
        (`tablas.js` abre con "Ya no hay mínimo para los porcentajes (v0.50)");
        y al principio de `tablas.js`, "Una fila por mecanismo…", pegado a otro:
        confirmar si le falta su código antes de borrarlo. Interno.

- [ ] **Limpiezas del revisor de código (2-dic)**, todas internas:
  - **La nube copia la clave y la lectura del motor** (`nube/analizar.mjs`:
        `PROF`, `VARIANTE`, `MOTOR_VER`, `claveDe`, `MotorNode.analizar`,
        contra `cache.clave` y `Motor.analizar` de `src/motor.js`): el día que
        suba `MOTOR_VER`, la nube guarda claves que la app no lee y nadie se
        entera. Pasar la lectura de las líneas al bloque puro (como
        `claveNube`) y una prueba que compare `claveDe(id)` con la clave de la
        app.
  - **El selector de ~80 letras repetido 39 veces** en `src/estilos-compu.css`
        (`body:not(.enVista):not(.enPosicion):not(.enArmar):has(#zonaMeses:not(.oculto))`,
        tabla del inicio y del Mes): anidarlas bajo uno solo. ~900 tokens;
        capturas de compu idénticas.
  - **Comentarios con relato en `src/analisis-evaluacion.js`**: el de
        `entrega` en `derivarFilas` (función borrada en la v1.0.8), "EL MATE
        EN CONTRA" ("Reportado desde el celular…"), el segundo párrafo de
        `cambioEn`, la cabecera de la nube (repite la de `nube/analizar.mjs`);
        y el de "Un mate forzado soltado es Omisión…" en `categorizar`, que va
        pegado a `omiteMate`. ~1.000–1.500 tokens.
  - **`src/tablas.js` filtra `f.cat !== "libro"` a mano** en la tasa de la
        mejor: que use `fueraDelLibro`, como la precisión y la mediana.

### La tarjeta y las tablas (revisor de ajedrez)

- [ ] **Dos frases sobre la misma pieza, en una** (Juan, 3-dic: eligió
      primero el contraataque, hecho en la v1.23.2, y "después vemos" esto):
      "Defiende tu peón de a4 y clava el caballo de c6" en vez de dos
      oraciones sueltas, cuando las dos partes las logra la pieza movida
      (`de` igual) y juntas no pasan del largo de la tarjeta. Medir con
      `frases` cuántas tarjetas lo tienen antes de escribir la regla; revisor
      de ajedrez y de UX.
- [x] ~~**La clavada que no funciona, dicha con su matiz**~~ (hecho en la v1.21, tanda de la tarjeta: "…, pero se puede comer a la que clava", contra el rey) (Juan, 17-nov,
      sobre la v0.163, que la resolvió callando). La pieza clavada puede
      comerse a la que clava (torre contra torre): sigue siendo clavada
      (Juan: *"¿no es clavada igual?"*) y Juan prefiere decirla: "Clava la
      torre… pero puede comerse a la que clava". El revisor de ajedrez fija
      cuándo con casos de chess.js.

- [x] ~~**El orden de las frases con lo que de verdad gana la clavada**~~ (hecho en la v1.21, tanda de la tarjeta: la clavada menos la que clava si está defendida)
      (revisor de ajedrez, v0.177). Hoy la clavada vale lo que la pieza
      clavada; mejor la clavada menos la que clava: en
      `r3k3/1p6/2n5/8/P7/8/8/4KB2 w`, f1b5 sale "Clava el caballo…" antes que
      "Salva tu peón de a4" y el caballo está defendido. Y en las de libro el
      orden viejo sigue (salvar antes que el ataque).

- [ ] **La clavada vieja que la jugada cobra** (quedó afuera de la tanda de la tarjeta, v1.21: pide ver DOS jugadas, y la fila trae solo la primera de la línea del motor. Regla propuesta: guardar la segunda jugada de la línea del rival —el `pv` ya viene en la salida del motor—, y decirla si la clavada vieja sigue y, tras esa respuesta, la clavada o la de atrás quedan en `colgadasDe`. Cambia lo que guarda la caché: se decide con `nube/comparar.mjs`) (revisor de ajedrez, v0.178).
      Hoy solo se dicen las clavadas nuevas. En `7k/8/4qr2/8/3Bn3/8/8/4Q1K1 w`,
      Bxf6+ cobra la clavada del caballo de e4 (que ya estaba: tras cualquier
      respuesta cae el caballo o la dama), y la tarjeta solo dice "El rival
      tiene Qxf6", que suena a que se pierde el alfil. Decir "el caballo de e4
      sigue clavado y cae" cuando la jugada la aprovecha. Revisor de ajedrez sí.

- [x] ~~**Atacar una pieza sin defensa con algo que vale igual o más**~~ (hecho en la v1.21, tanda de la tarjeta: piezas, y no si se pueden comer a la atacante)
      (revisor de ajedrez, 22-nov). 10.Bg5 en
      `r1b1k2r/ppp2p1p/2np1n2/8/2B1P3/2N5/PPP2PPP/R1B1K2R w KQkq - 0 10` solo
      dice "El rival tiene Nd7." (la respuesta a una amenaza que no nombra);
      el caballo de f6 está sin defensa. Ídem 7.Qxg7 con la torre de h8.
      Propuesta: "Ataca el caballo de f6, que está sin defender." Va contra
      la regla de §4octodecies (atacar algo que vale igual o menos es oferta
      de cambio): sin defensa no lo es.
- [x] ~~**"El rival tiene Kg8." cuando es su única jugada legal**~~ (hecho en la v1.21, tanda de la tarjeta: se calla) (revisor de
      ajedrez, 22-nov; tras 15.Qh5+ en
      `r1bq1r2/ppp1nppk/3p4/3P3Q/2B4R/8/PP3PPP/R5K1 b - - 1 15`). Callarla.
- [x] ~~**"Ganaba 2 peones en el cambio" cuando es la calidad**~~ (hecho en la v1.21, tanda de la tarjeta: "ganaba la calidad") (revisor de
      ajedrez, 22-nov). En `1nbqkbnr/1ppppppp/r7/p6Q/8/4P3/PPPP1PPP/RNB1KBNR w KQk - 2 3`
      había Bxa6 (torre por alfil): decir "ganaba la calidad".
- [ ] **Que la tarjeta priorice las ideas según quien juega** (Juan, 4-dic:
      *"podríamos hacer que la app priorice según el usuario, pero eso sería
      para más adelante"*). Entre dos ideas, el criterio hace ganar a la que
      aparece en la línea del motor (`TRASPASO.md` §4quindecies, "La tarjeta cuenta ideas:
      el criterio"); Juan rechazó meter de fábrica lo que más se le pasa a él
      (`DISENO.md`, No le copa). Sería algo de la app, que valga para
      cualquiera. Más adelante: a propósito, sin tanda.

### Que se sienta bien (la vieja etapa 3: animaciones)

- [ ] La pieza que se mueve al pasar de jugada (abre las demás animaciones).
- [ ] El tablero sigue al dedo al deslizar.
- [ ] La tira se centra con movimiento; la hoja de ajustes sube. (Lo de la
      tarjeta que cambia de alto pasó a la etapa 1 como lavado de cara, v0.148:
      no es animarlo, es que el tablero no se mueva.)
- [ ] `prefers-reduced-motion` en todas.

### Sueltos del traspaso (20-nov, rescatados de §4 y §8)

Pendientes que estaban anotados solo en el traspaso.

- [ ] **La jerga en las frases** (§4octodecies): "los chanchos en la séptima"
      y compañía. Tanda propia, con su mirada en el celu; primero contestar
      hasta dónde, sin perder la capacidad de decir un número. Revisor de
      ajedrez sí.
- [ ] **El cierre de la tira** (§6, "Dos pendientes"; lo marcó Juan):
  - **"regla de 50 jugadas · 61 jugadas"** (§6, "Dos pendientes"): "jugadas"
        dos veces con dos significados. De las cuatro salidas dibujadas, la que
        no fuerza nada es callar el largo en ese caso.
  - **Dónde vive "cómo terminó"** (§6, mismo lugar; lo marcó Juan): el
        cierre de la tira solo se ve al final de la lista y repite el largo que
        la lista ya dice un renglón arriba.
- [ ] **La lista de cuentas de entrenador** (§8): tiene un solo nombre.
      Juan (20-nov): *"que se fije si hay alguna manera que lo saque Claude"*.
      Primero investigar, sin tocar la app: la API pública no tiene marca de
      entrenador (`status` solo vale closed, basic, premium, mod o staff),
      pero quizás la haya en otro lado —el perfil web de cada cuenta, el
      directorio de entrenadores de chess.com, algún endpoint de la API que
      no se miró— leído con el navegador del contenedor o con la API. Si sale,
      armar la lista (coincidencia exacta, no por prefijo) y contar de dónde
      salió y cada cuánto hay que refrescarla. Si hace falta permiso de red
      para un host, pedirlo y anotarlo; si no hay manera, decirlo con lo que
      se probó y recién ahí pedirle los nombres a Juan.

### Sueltos de los revisores (25 al 28-nov)

- [ ] **Partir `src/revision.js`** (revisor de código, 25-nov; el 2-dic ya pasa los ~25.000 tokens, arriba del umbral de ~20.000): es el
      pedazo más grande (~20.000 tokens) y casi la mitad de abajo son gestos y
      teclado (desde el arrastre hasta las teclas): un `gestos.js` aparte, sumado a `ORDEN`. Interno, armado
      idéntico al byte.
- [x] ~~**El toque de 48 en lo que ya estaba**~~ (hecho en la v1.27: ‹ ›, el "?" y Listo crecen con su margen invisible; los selects de 44 y Girar quedan como excepción escrita en `toques`) (la medida nueva de `mirar`,
      26-nov; ya estaba). El renglón "toque" marca, a 412: en la Partida
      "‹ ›" de 34×44 y Girar de 33×48; en el Mes los dos selects y el "?"
      de 44–45 de alto; en el inicio el select de meses de 45. §1.7 pide
      48 contando el `::before`/`::after` invisible. Que el revisor diga
      cuáles agrandar (los de la fila de la jugada tienen su excepción de
      40) y que el renglón quede en `[]` o con la excepción escrita.
- [x] ~~**Dónde vive la versión**~~ (hecho en la v1.27: en el celu, al pie de Ajustes; el pie suelto, solo en el riel de la compu) (revisor de UX, v1.2; ya estaba). El
      "v1.2" al pie queda suelto debajo del contenido en todas las pantallas
      del celu (en la compu va al pie del riel desde la v1.22). ¿Al pie de
      la hoja de Ajustes (y de la de Posiciones) en vez de flotar sobre el
      fondo? Ojo: es lo que Juan busca para saber si le
      llegó el cambio; que siga a un toque.
- [ ] **`mirar mate` y `mirar ahogado` se caen en la pasada de la compu**
      (26-nov; ya estaba). Las partidas cortas rompen un `waitFor` de `mirar.mjs` y
      el arrastre (no hay jugada `from`), así que nunca llegan al final
      del arnés. Que salteen lo que pide más jugadas de las que tienen.
      Interno.
- [ ] **Un PGN pegado con un arranque imposible** (revisor de ajedrez,
      v1.5): peón en la octava, sin rey, el que no mueve en jaque.
      `prepararPartida` lo acepta; Stockfish contesta `(none)` y no se
      cuelga, pero el análisis no sirve. Pasarlo por `problemaDelFen` (hoy
      en `posicion.js`) y decir "la posición de arranque no es válida".

- [x] ~~**"Destapa" también cuando la pieza destapada es más cara que su
      atacante**~~ (hecho en la v1.21, tanda de la tarjeta: con el motivo "menor" si la línea pasa por donde estaba la que se movió) (revisor de ajedrez, v1.7.1). `observarJugada` calcula
      `destapada` solo para el motivo "sin defensa"; con el motivo "menor"
      (la dama a tiro de una torre) no. Bxa7 en
      `r3r1k1/p4ppp/8/8/8/4B3/4Q1PP/6K1 w` es una descubierta de libro sobre
      la dama y la tarjeta dice "queda a tiro", que es cierto pero no dice cómo.

- [x] ~~**El anillo de foco en "Listo" después de un Esc**~~ (hecho en la v1.27: todo toque de mouse o dedo suelta el foco de teclado antes de ponerlo) (en la v1.20 sigue,
      con otros nombres: `#btnPosNueva` y `#cerrarNueva`) (lo atrapó `mirar`
      la primera noche que lo midió, 28-nov). Cerrar el menú de Nueva
      partida con Esc y volver a abrirlo con el mouse deja el anillo de
      teclado en "Listo": Chrome hereda el foco visible del botón que ya lo
      tenía, y `verHojaPos` (en `posicion.js`) pasa el foco con `.focus()`.
      Vale para toda hoja que mueva el foco al abrir (`verAjustes`, en
      `tablero.js`). La línea `anillo de foco con mouse` de `mirar` tiene
      que quedar en [].

- [x] ~~**[PC] La Partida y Armar no entran en la notebook de verdad**~~ (hecho en la v1.22, tanda de la Partida en la compu: lo de afuera era el renglón de la versión y los 60 de relleno del celu, no el tablero: la versión al pie del riel) (lo
      midió `mirar` la primera noche, 28-nov). A 1366×657, que es lo que
      deja el navegador en una pantalla de 1366×768, la Partida pide bajar
      103 px y Armar 38 (línea `monitores:`, `sobra657`). El tablero toma
      el alto de la ventana, pero lo de abajo (los botones de pasar
      jugadas, la planilla) no. **La v1.11 no lo resolvió** (sacó los
      botones del panel, pero sigue pidiendo 103): lo que sobra lo pone la
      columna del tablero (comidas arriba, tablero, letras y el renglón de
      abajo), no el panel (revisor de UX, 30-nov).
- [ ] **[PC] El tema como muestras en el menú de Ajustes** (revisor de UX,
      v1.9): casillas de dos colores en vez de "Torneo" o "Nogal", que hay
      que conocer. No frena: con el menú al costado el tablero ya hace de
      muestra. Va con los grupos de Ajustes (⏸, el dial).
- [x] ~~**[celu] Ajustes de la Partida tapa el tablero**~~ (hecho en la v1.27: la hoja arranca 8 debajo del tablero, se baja adentro y sin velo) (lo atrapó `mirar`
      la primera noche que midió toda hoja y no solo las de Posiciones,
      29-nov): a 412×745 la hoja que abre la tuerca empieza 333 px arriba
      del borde de abajo del tablero, así que el tema y las piezas se
      eligen casi sin verlos. En Posiciones la regla es "la hoja no tapa ni
      pega al tablero" (revisor, v1.2). Línea `hojas sobre el tablero:` de
      `mirar`. Pide forma (una hoja más corta, o con lo que cambia el
      tablero arriba), con variantes; el celu no se toca a ciegas.
- [ ] **Un PGN de 960 pegado sin la cabecera `Variant`** (revisor de
      ajedrez, v1.9.2): sin enroque se analiza con los enroques borrados
      por `limpiarFen`; con enroque dice "no pude leer ese PGN. Fijate que
      las jugadas estén en notación algebraica", que es falso. Con un FEN
      que no es la inicial, si falla un O-O o el campo de enroque es X-FEN
      ("GEge"), decir "parece de Chess960". Raro: lichess manda la cabecera.
- [x] ~~**[celu] El estado del inicio aparece arriba de la lista y la empuja**~~ (hecho en la v1.27: el aviso de un toque es un cartel al pie de la ventana, con Parar adentro cuando lo nombra)
      (revisor de UX, v1.9.2): un aviso que nace de tocar una fila ("Las
      partidas de Chess960…", "Esperá que termine…") sale arriba, en dos
      renglones en negrita, y baja Estadísticas y la fila que uno acaba de
      tocar. Pide forma: ¿dónde va un aviso de una fila para leerse al lado
      de lo tocado sin mover la lista bajo el dedo?
- [x] ~~**La clavada de un peón**~~ (hecho en la v1.21, tanda de la tarjeta: solo si el peón tenía una pieza para comer; "tapar" no se mide) (pasada del domingo 29-nov): 15 de las 22
      clavadas de 10 partidas son de peón, todas reales, y casi nunca
      importan ("Clava el peón de f2 contra el rey" en una grave). Decirla
      solo si el peón tenía algo útil para hacer: comer o tapar.
- [x] ~~**"Se planta" con un caballo en la columna a**~~ (hecho en la v1.21, tanda de la tarjeta: ni en la a ni en la h; y el peón "a punto de coronar") (22.Nxa5, pasada del
      domingo 29-nov), y **"Había Bxe7, que se llevaba el peón" sin decir
      que estaba por coronar** (44...Rxe3).
- [ ] **[PC] Armar a 1920×1080, centrada y con el tablero topado en 640**
      (revisor de UX, v1.10; ya estaba, `mirar` lo marca: "armar 1920: usa
      1008"): 350 vacíos abajo, ~450 a la izquierda del tablero y tres
      botones de dedo (Blancas, Negras, Jugar). Va con "Posiciones y Armar,
      de escritorio": el tablero toma el alto entero, como Posiciones desde
      la v1.6.1, con la paleta y los controles en una columna al costado.
- [ ] **El Berserk de lichess en "Pensó"** (revisor de ajedrez, v1.11.1;
      viene de antes, prioridad baja: Juan juega en chess.com): con Berserk
      el reloj de la primera arranca en la mitad del inicial y
      `segundosPensados` lo toma como medido (90s en un 3+0). Leer el
      reloj de arranque de cada lado en vez de suponer `cad.base`.
- [x] ~~**[PC] La planilla a 1920 con ~300 vacíos a la derecha**~~ (hecho en la v1.22, tanda de la Partida en la compu: a su ancho, con el Resumen al lado; la forma definitiva va con "la nacida en la compu", arriba) (revisor de
      UX, v1.11): la columna de las negras termina en ~1428 y el panel
      sigue hasta 1727; es el ancho sobrante entre datos de §1.12. ¿Qué
      ancho le toca a la planilla y qué hace el panel con el resto?
- [x] ~~**Las partidas donde no jugás, en la tabla**~~ (hecho en la v1.31, tanda del Mes: el recuento las cuenta aparte, "1 sin tu usuario", y el Mes las suma a "afuera"; en la compu una raya en "Tu color"; en el Mes "analizada", como en el inicio; el "1-0" se queda, v0.62) (revisor de UX, v1.15):
      la fila "X vs Y" dice "1-0" en Resultado, un glifo al lado de
      "Ganada", y no lleva punto de color; y el recuento la cuenta como
      "sin resultado conocido" aunque el resultado está a la vista (el texto
      contradice la fila). ¿Cómo se muestra una partida ajena en una tabla
      pensada desde tu lado? Puede venir de antes y del celu: mirarlo ahí.
- [ ] **[PC] Dónde viven en la compu lo global y la cuenta** (no entró en la tanda del inicio, v1.27: mover la tuerca al riel es decidir dónde vive Ajustes en la compu, y eso espera con el menú ⏸) (revisor de UX,
      v1.15): en el inicio, "usuario · cambiar" y la tuerca se llevan un
      renglón de 52 para algo que se toca una vez. Si la tuerca es de toda
      la app, quizás va en el riel, y la franja de cada pantalla queda solo
      para esa pantalla.
- [x] ~~**[PC] Al probar la primera de las tres mejores, la lista baja 21 px**~~ (hecho en la v1.22, tanda de la Partida en la compu: la tarjeta de la variante mide lo mismo; si la explicación probada pide dos renglones, crece uno)
      (revisor de UX, v1.20; leve, ya estaba): `#altLista` pasa de y 248 a
      269 al entrar en la variante probada, y después no se mueve más.
      Desde la v1.20 la fila entera se toca, así que un segundo clic sin
      mover el mouse cae en la fila de arriba y prueba otra jugada. Que lo
      que aparece arriba al entrar en la variante tenga su lugar reservado,
      o que aparezca debajo de la lista.
