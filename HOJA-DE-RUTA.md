# Hoja de ruta

De dónde sale lo que hace cada noche la tarea programada (`TAREA-NOCTURNA.md`).
El norte está en `NORTE.md`; esto es el orden. **Se toma siempre el primer
ítem sin tachar de la etapa en curso** que no esté marcado `⏸ espera a Juan`
(y, como mucho uno por noche, el primero de "Arreglos"). Al terminar uno se
tacha acá, en el mismo commit. **Las etapas van en el orden en que están
escritas** (10-dic): la primera después de Arreglos es la etapa en curso y,
cuando cierra, pasa a serlo la de abajo; ningún título dice "después de…".
Juan ordena ítems y etapas desde el tablero (`tablero.html`), que reescribe
este archivo.

**Estado (8-dic-2026).** La etapa en curso es **El análisis después de
jugar** (Juan, 8-dic: pasa adelante de lo que quedaba de Posiciones), y
sigue "Las notas para el profe" (abrir desde el Compartir de chess.com, hecho en la v1.39, la barra en vivo en la variante, en la v1.41, toda la partida a la vista mientras se analiza, en la v1.43, y la última partida sin pedirla, en la v1.44, y la nota de cada jugada, en la v1.45). **Posiciones (etapa 4)**
queda en pausa con sus ítems abiertos ("Lo que ya estaba de Posiciones
y Armar", "Jugar con reloj" y, desde el 9-dic, guardar la partida, Abandonar y Navegar) y se retoma después de **Pensar en voz alta**
y del **Explorador de aperturas**, que entraron el 9-dic detrás del
análisis (Juan: pensar en voz alta es *"justo lo que necesito"*; los
retoques de Posiciones no lo traen de vuelta); ya tenía la espera del motor (v1.23), el sonido (v1.25) y Copiar para el
profe (v1.28), "El objetivo en el link" (v1.32), el texto para el profe (v1.33.1) la apertura del motor desde el link (v1.34) la variedad del motor (v1.35) y Mis posiciones (v1.36) y la Pista (v1.38). De las
tandas, hechas la Limpieza de código (v1.32.1) y la primera mitad de
Animaciones (v1.33); la Partida, segunda vuelta, arrancó con la v1.33.2. La compu cerró con la v1.20
(2-dic). "Velocidad del análisis" cerró con la v1.18 (1-dic), que dejó hecha
también la etapa 7 salvo lo que espera a Juan. Noche por medio, el segundo
ítem es de compu ("Tandas"). Arreglos y Relleno se hacen también de día, por
tandas. Lo ya hecho vive en `HOJA-DE-RUTA-HECHO.md` y no se lee cada noche.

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
  a una "segunda vuelta" de esa zona (se abre si no existe) o a "Sueltos",
  y un [PC], además, a "La compu, lo que quedó". **Nunca a la etapa en
  curso**: lo de Posiciones que nazca después del 2-dic va a Sueltos. "Lo
  que ya estaba de Posiciones y Armar" es la lista que eligió Juan el 2-dic
  y no crece; si la etapa pasa por esa pantalla, lo toma de yapa con la
  regla del 4-dic (revisor de rumbo, 5-dic). (5-dic: ~20 ítems de las tandas del 2 al 4-dic
  quedaron sueltos porque sus tandas ya estaban cerradas.)
- **Lo que pide Juan** va donde él diga; si no dice, donde recomiende quien lo
  anota, y se cuenta en el resumen.
- **Un ítem cita pedazo y función, nunca un número de renglón** (revisor
  de rumbo, 28-nov): la partición del 25-nov dejó a varios apuntando a
  nada, y cualquier cambio corre los renglones. `npm test` lo controla.
- **Al tachar un ítem, se saca también de donde se lo nombra** (una
  tanda, "Sueltos", la lista de la compu, "Lo que ya estaba"), o se dice al
  lado que se hizo (6-dic: dos menciones de ítems hechos quedaron vivas).
  `npm test` lo controla, y también que el "sigue" del Estado sea el
  primero abierto de la etapa.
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
  18-nov): lo que cambió en la semana y una zona que rota. **Próxima zona: 5,
  motor, caché y `analizarPartida`** (`src/motor.js`; la 1, el CSS, se miró
  el 18-nov, la 2, el script clásico, el 25-nov, la 3,
  `analisis-evaluacion.js`, el 2-dic, y la 4, `analisis-explicacion.js` y
  `analisis-posicion.js`, el 9-dic) (el orden está en `.claude/agents/revisor-codigo.md`).
  La pregunta de Juan del 3-dic (una pantalla sola en `mirar`) la contestó
  el 9-dic: por pantalla no, pero sí `-- --celu` (en Relleno).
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

- [ ] **La tarjeta, segunda vuelta** (5-dic: lo que nació después de la
      v1.21; con el revisor de ajedrez y `npm run frases`; «Saca» ya salió
      en la v1.32, y en la v1.34 la imprecisión con «Había» y «La mejor era
      X» cuando la jugada también comió): "Una daily dice «Pensó: sin
      reloj» y el PGN trae reloj" (Arreglos); "Dos frases sobre la misma
      pieza, en una" y "La clavada vieja que la jugada cobra", que quedó
      afuera de la primera (Relleno). Y lo de la pasada del 6-dic: "La frase
      de pérdida nombra una pieza que al rival no le conviene comer",
      "«Atrapa» una pieza que se salva tapando el ataque", "«Tu peón queda
      pasado» sobre un peón que se pierde enseguida", "Ataque doble y
      «Atrapa» sobre la misma torre" (Arreglos), y "Lo que la pasada del 6-dic propuso para la
      tarjeta" (Relleno). Y del revisor de código del 9-dic: "La tarjeta
      cree que la jugada movió una sola pieza" (Arreglos).
- [ ] **La Partida, segunda vuelta** (5-dic: lo que levantaron la v1.22 y
      la v1.24; es también la lista de compu de las noches, abajo; la planilla
      que se pasaba en pestañas se hizo en la v1.33.2): "[PC] La planilla de las pestañas no es la misma pieza que a
      1920", "[PC] Las tres mejores todavía se corren con una explicación de
      dos renglones", "[PC] La planilla con reloj scrollea de costado a
      1000", "[PC] El Resumen deja ver 92 px de un nombre largo a 1000", "El
      Resumen del celu scrollea de costado con nombres largos", "El blanco de
      la evaluación en el celu", "Los chevrones de la tira, a veces sin medir
      al abrir la Partida" (Relleno). Los tres que scrollean de costado
      con nombres largos son la misma causa: juntos.
- [x] ~~**Limpieza de código**~~ (hecha en la v1.32.1, 5-dic) (invisible: las capturas del celu y de la
      compu, iguales al byte): "Partir `src/revision.js`", "Recortar los
      comentarios de historia del CSS", "Limpieza de comentarios y restos
      (interno)", "Limpiezas del revisor de código (2-dic)".
- [ ] **Limpieza de código, segunda vuelta** (9-dic, del revisor de
      código; invisible, capturas iguales al byte): "Recortar el relato de los
      comentarios de la tarjeta", "`npm run mirar -- --celu`", "Partir
      `src/posicion.js`", "Un solo armado de \"la pieza que queda a tiro\"",
      "Un tablero por posición en `observarJugada`" (Relleno).
- [x] ~~**Animaciones, primera mitad**~~ (hecha en la v1.33, 5-dic; Juan
      eligió la mitad: "el 1, hacela"): la pieza que se mueve, la tira que
      se centra y `prefers-reduced-motion` en todas, de "Que se sienta
      bien".
- [ ] **Animaciones, segunda mitad**: lo que queda de "Que se sienta bien"
      (el tablero que sigue al dedo, que se juzga en el celu de Juan, y las
      hojas de Posiciones que suben).
- **Posiciones y Armar no son tanda: entran a la etapa 4**, que es la que
  sigue (último ítem de la etapa).
- **Sueltos**, cuando sobre una sesión (sumados el 5-dic, de la tanda del
  Mes: "De qué lado jugás sale de dos fuentes", "«de N meses» cuenta meses sin
  partidas de la cadencia elegida" y "«Ninguna de estas partidas es de ese
  usuario.» cuando todas son asistidas"; y antes, "[celu] El primer
  cuadro con usuario guardado no dice que algo viene" y "[PC] Dónde aparece
  el aviso de un toque en la compu"): "El cierre de la tira", "La lista
  de cuentas de entrenador", "`mirar mate` y `mirar ahogado` se caen en la
  pasada de la compu"; y de Posiciones, nacidos después del 2-dic: "[PC] El botón
  «Nivel 4 · blancas» esconde el sonido", "[PC] La columna de Posiciones,
  vacía mientras se juega" y "[PC] Posiciones y Armar dejan 54 a 75 px del
  tablero al panel" y "[celu] La tarjeta del final de Posiciones vive de 40
  px"; y "[PC] La cabecera de Posiciones dice el color dos veces" (v1.34);
  y de Mis posiciones (v1.36.1): "Un apertura= que no está en el libro,
  medio traducido en Mis posiciones" y "Mis posiciones: filas que no se
  distinguen"; y de la Pista (v1.38): "El texto para el profe repite un
  número de jugada"; y de Juan, 9-dic: "Actualizar lleva siempre al inicio"
  (Arreglos); y de la v1.44: "[PC] La fila marcada se corre 3 px en la tabla
  del inicio"; y del 11-dic: "[PC] Posiciones y Armar a 999, la columna del
  celu centrada".

**La compu, lo que quedó** (la lista del segundo lugar de las noches, una
noche sí y otra no). Lo de la primera vuelta está hecho: la Partida y la
versión que cambiaba de lugar en la v1.22, la Partida a 1920 en la v1.24,
«Precisión» pegada a «Apertura» en la v1.27, las tablas del Mes a su ancho
en la v1.29; dónde viven lo global y la cuenta y el tema como muestras
esperan con el menú de Ajustes ⏸. **Desde el 5-dic**, en este orden (cuánto
se siente): los [PC] de "La Partida, segunda vuelta" (la planilla que se pasaba en pestañas, hecha en la v1.33.2; sigue la planilla que no es
la misma pieza, las tres mejores que se corren, y los tres que scrollean de
costado, juntos), después "[PC] Dónde aparece el aviso de un toque en la
compu" ("[PC] El Mes a 1920" se hizo en la v1.31, tanda del Mes), y
"[PC] La fila marcada se corre 3 px en la tabla del inicio" (v1.44). Si una sesión de día hace la tanda, las
noches siguen desde donde quedó. Los [PC] de Posiciones y Armar no van acá:
son de la etapa 4.

---

## Arreglos

Errores verificados de lo que la app dice o hace. Como mucho uno por noche
(perilla "Por noche"), el primero de la lista.

- [x] ~~**"Saca" a una casilla que el atacante sigue mirando**~~ (hecho en la v1.32: "Lleva… donde queda defendida", el peón "Avanza"; de yapa, el rey que no puede retomar y la pieza que va a perderse no "se salva") (revisor de
      ajedrez, v1.23.2; leve, impreciso y no falso). `comoSeSalva` dice
      "saca" siempre que la pieza se movió: `6k1/8/8/8/3q4/1P6/8/R6K w`,
      1.Ra4 dice "Saca tu torre de a1, que estaba sin defender" y la dama
      sigue mirando a4 (la torre quedó defendida por b3, no fuera de alcance).
      Ahí lo cierto es otro verbo ("Lleva tu torre a una casilla defendida", a
      decidir con el revisor). La prueba al azar de `npm test` ("lo que la
      tarjeta afirma de una pieza se cumple") suma entonces el chequeo de
      "Saca": ninguno de los que la ponían en peligro llega a la casilla nueva.

- [x] ~~**La imprecisión deja «Había» detrás de los logros**~~ (hecho en la v1.34: `ordenMala`; de yapa, «En cambio» también después de «La mejor era X.») (revisor de
      ajedrez, v1.30; ya estaba). 33.Re7+ de la armada 7 (imprecisión, con
      oportunidad Rxb5) dice "Pierde material en el cambio… Saca tu torre
      de e5…" y "Había Rxb5, que se llevaba la torre." no entra: en
      `partesDeLaExplicacion` (`src/analisis-explicacion.js`) la
      imprecisión usa el orden de las buenas. Darle el de las malas (lo
      que se pierde, lo que había, después los logros) y sumar
      "imprecision" a la regla de "Había" de `pruebas/frases-motor.mjs`
      (hoy da 1, este). Correr `npm run frases` y mirar todo lo que cambia.
      Por qué no se vio: causa B, la regla miraba solo las malas.
      (5-dic, v1.32: en 33.Re7+ ya entra "Había Rxb5", porque la frase de
      la torre que se iba a perder dejó de ocupar la ranura; el orden de la
      imprecisión sigue siendo el de las buenas, y eso es lo que falta.)
- [x] ~~**Armar dice "Lista para jugar" con el que mueve en mate o ahogado**~~ (hecho en la v1.45.1: "Las negras están en jaque mate" o "…ahogadas", y Jugar apagado)
      (revisor de UX, v1.19; ya estaba). Llevar a Armar la posición del
      final (mate en f7, mueven negras) deja Jugar prendido:
      `problemaArmado` (`src/posicion.js`) no mira si el que mueve no tiene
      jugadas. Decir "Las negras están en jaque mate" o "…ahogadas" y
      apagar Jugar, con su prueba (mate y ahogado, de cada color).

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

- [ ] **La frase de pérdida nombra una pieza que al rival no le conviene
      comer** (revisor de ajedrez, pasada del 6-dic sobre MewoneX; ya
      estaba). En `partesDeLaExplicacion` (`src/analisis-explicacion.js`)
      "queda comible", "sin defender", "a tiro" y "Destapa" se dicen aunque
      comer ahí le cueste al rival: solo se cambia de pieza si el motor come
      algo que vale más. Casos: `rn1qkbnr/p2pp1pp/1pp5/5P2/3P4/2N5/PPP2P1P/R1BQK1NB w Qkq - 0 8`
      8.Nb5 "Tu caballo queda comible en b5" (cxb5 deja al rival en -3,37 por
      Qh5+; lo perdido era Qh5+); `5rk1/5p2/p3p1pP/7P/2p1Q3/2q5/r1P2P2/3R1RK1 b - - 0 26`
      26...Qh3 "Tu peón de c4 queda sin defender" (Qxc4: -3,17);
      `r4rk1/pR3ppp/4p3/1N1p1nPP/5P2/7B/P7/5RK1 b - - 4 26` 26...Rab8 "Tu peón
      de a7…" (Rxa7: 0,00 contra +3,11); `5rk1/8/p3pppP/7P/2pQ4/7q/r1P2P2/3R1RK1 w - - 0 28`
      28.hxg6 "Destapa tu peón de h6" (Qxh6: +0,08 contra +4,24). 12 de 829
      tarjetas; en 6 comer cuesta ≥ 1,5. Recomendado: analizar una posición
      más (la de comer lo nombrado, solo en esas tarjetas) y decir la frase
      solo si comer no cuesta ≥ 1 peón; cambia lo que se analiza, así que
      pasa por `nube/comparar.mjs`. Mientras, callarla si ni la primera ni
      la segunda del motor comen ahí. Va con su regla en `frases-motor`
      (Prevenciones pendientes).
- [ ] **"Atrapa" una pieza que se salva tapando el ataque** (revisor de
      ajedrez, 6-dic; ya estaba). `r6k/pb1qbr1p/2p2p2/8/3N2pP/3PB1Q1/PPP2PP1/2KR3R b - - 1 19`
      19...Bd6 "Atrapa la dama de g3: no tiene salida", y Bf4 tapa (la
      mejor; la evaluación no cambia) y la tarjeta siguiente dice "Tapa el
      ataque a tu dama". `estaAtrapada`/`seComeAlQueAtrapa`
      (`src/analisis-posicion.js`) solo prueban mover la pieza o comer al
      atacante: atrapada solo si ninguna respuesta legal del dueño la deja
      fuera de peligro.
- [ ] **"Tu peón queda pasado" sobre un peón que se pierde enseguida**
      (revisor de ajedrez, 6-dic; ya estaba). `2r2rk1/5ppp/p3pb2/5b2/1NpP4/1PN5/P1P2PPP/R4RK1 w - - 1 17`
      17.bxc4 (Rxc4 lo come) y `8/4Q3/7p/2p4k/6p1/3P4/PPP2P2/2K4b w - - 0 36`
      36.f4 (gxf3 al paso). En `partesDeLaExplicacion` `o.pasado` no tiene
      la guarda `!cuelga` de los otros logros, y `esPasado` no mira el al
      paso. Callarlo si el rival lo come sin perder (al paso incluido), y la
      frase con `de`.
- [ ] **Ataque doble y "Atrapa" sobre la misma torre, y el jaque
      descubierto afuera** (revisor de ajedrez, 6-dic; ya estaba).
      `1nrqkbnr/4p2p/pppp2P1/7Q/3P1B2/2N5/PPP2P1P/R3K1NB w Qk - 0 14` 14.g7+
      dice el ataque doble y "Atrapa la torre de h8", y no que el jaque lo
      da la dama de h5. En `partesDeLaExplicacion`, si el ataque doble ya
      nombra a la atrapada, "Atrapa" sale y entra "Es un jaque descubierto:
      lo da la dama de h5".
- [x] ~~**"La mejor era X, que se llevaba la dama" cuando la jugada también
      se la llevó**~~ (hecho en la v1.34, de yapa del de arriba: a secas, y sin repetir la que ya nombró la pérdida) (revisor de ajedrez, 6-dic; leve, ya estaba).
      `1r2r1k1/p5pp/2p2p2/3p4/P2P3b/1PRK3P/2P3P1/4Q3 b - - 0 25` 25...Rxe1
      ("La mejor era Bxe1, que se llevaba la dama"); igual 5.Qxd3 con cxd3.
      `queHacia` no mira `f.tomoConOtra` ni `f.comioIgual`: con cualquiera,
      "La mejor era Bxe1." a secas.
- [ ] **Un apertura= que no está en el libro, medio traducido en Mis
      posiciones** (revisor de UX, v1.36.1). `#apertura=Queens_Gambit_Declined`
      (sin el apóstrofo) o "Sicilian Defense Najdorf Variation" salen en la
      fila como "Gambito Queens rehusado": `nombreApMis` pasa por
      `aperturaEs` sin saber si el libro la reconoce (el mapa baja después).
      Si el motor no la encuentra, la fila no la nombra (o la nombra como
      vino, entre comillas, como el renglón "No encontré la apertura «X»").
- [ ] **Las tres mejores se corren 18 px al pasar jugadas en la compu**
      (`largos.mjs`, visto el 9-dic corriendo `mirar` para la v1.43; ya
      estaba en la v1.42, no lo trajo esa versión): a 1366 y a 1920, con
      "Tres mejores" prendido, al tocar en serie `#altLista div.alt` baja 18
      px entre dos toques (`[857,242]` → `[857,260]`). Ver qué cambia de alto
      arriba (el título "En lugar de…" en dos renglones, o la cabecera) y
      fijarlo. Va contra "nada hace saltar lo fijo mientras uno encadena".
- [ ] **Actualizar lleva siempre al inicio** (Juan, 9-dic: *"si le doy a
      actualizar en mis posiciones, vuelve al inicio, en vez de quedarse
      ahí"*). La pantalla se anota en `history.state` (`irAPantalla` en
      `src/motor.js`, y `src/posicion.js`) sobre la misma dirección, a
      propósito para que recargar no dé 404 en GitHub Pages; solo cambia
      el `#fen=` de una posición abierta desde un link. Al arrancar, nada
      lee esa anotación y la app abre el inicio (`history.state` sobrevive
      a recargar en Chrome, o se anota en el hash o en `?`, que no dan 404). Recargar tiene que dejar
      en la misma pantalla, con lo que tenía (la partida de Posiciones, con
      "La partida contra el motor sobrevive a salir"; el Mes, con su mes;
      la Partida, en su jugada). Comportamiento, sin variantes; con su
      prueba en `mono` (Prevenciones pendientes).

## El análisis después de jugar (pedido de Juan, 8-dic) · etapa en curso

Juan, 8-dic: hace un tiempo que no usa la app. Al terminar una 10+5 en la
app de chess.com tiene que cambiar de app y esperar el análisis, y termina
usando el analizador de chess.com: *"lo que falta es analizar distinto, y
menos fricción al cambiar de app"*. Cómo lo usa, en sus palabras: *"voy
directo a una jugada que me dolió, o a entender en qué momento se me fue la
partida, y por qué"*; si la perdió salta al error que se acuerda y prueba
alternativas, si la ganó la recorre entera *"viendo cómo fue evolucionando
la barra de evaluación jugada a jugada"*; la mejor sugerida *"la juego para
ver qué pasaba después"*, y si una jugada era buena o mala *"lo veo en base
a cómo se mueve la barra"*. La curva y el Coach de chess.com son premium: no
los tiene. Sobre los cinco: los dos primeros *"son fundamentales"*, los
dos "A prueba" *"no sé si son necesarias, podemos probar"*, y la última
partida sin pedirla *"podría andar"*. Entró después de Posiciones y el mismo
día pasó a etapa en curso, adelante de lo que quedaba de Posiciones (Juan:
*"en principio diría que sí, o después de «lo que ya estaba»"*; *"el reloj
seguro que puede esperar"*): sin esto no usa la app, y lo de Posiciones son
retoques de un módulo que no lo trae de vuelta.

Medido el 8-dic: con sus ~40 jugadas, unas 80 posiciones, el análisis tarda
~37 s en su celu (49 posiciones en 22,0 s con 4 motores, v1.17.2) y se
navega desde el primer momento (v1.17). chess.com publica la partida en el
archivo del mes enseguida (`max-age=5`; una terminada hacía 8 minutos ya
estaba). La nube no acerca a "terminé y ya está": su cron de cada hora
corre una o dos veces por día (GitHub demora los `schedule`), así que queda
para el Mes ("La nube", en Esperan a Juan).

- [x] ~~**Abrir desde el Compartir de chess.com**~~ (hecho en la v1.39: instalar desde Ajustes › La app; Juan lo probó compartiendo de verdad el 9-dic: *"anduvo"*). Que la app se instale en el
      celu (manifest e íconos; Chrome de Android instala desde el menú sin
      service worker desde la 108, el aviso de instalar sí lo pide) y
      aparezca entre las apps del botón compartir (`share_target`, GET).
      chess.com manda texto: *"Observa esta partida de #chess: A vs B -
      https://www.chess.com/live/game/ID"*. Se lee el número (también
      `/game/live/ID`), se busca en el mes del usuario guardado y, si no es
      suya, en el de los dos nombres del texto, y se abre y analiza como si
      se la hubiera tocado en la lista. Lo que no se reconoce cae al inicio
      con un renglón que diga qué llegó. Cómo se ofrece instalarla es forma
      nueva: variantes. La prueba final es compartir de verdad desde su celu:
      se le pide en el resumen.
- [x] ~~**La barra en vivo**~~ (hecho en la v1.41 para la variante; lo de la partida a medias pasó a "Toda la partida a la vista mientras se analiza", abajo). Que la evaluación se mueva mientras el motor
      piensa, tenue hasta la profundidad de la partida y firme al llegar,
      en la variante sobre todo (hoy espera ~1,25 s de mediana por jugada en
      su celu, más en posiciones complicadas) y en la partida mientras se
      analiza. `Motor.analizar` (`src/motor.js`) ya lee las `info` de cada
      profundidad y solo contesta al final: que avise las parciales a quien
      pidió. Lo provisional no entra a la caché, ni a la categoría, ni a la
      tarjeta (números de distinta profundidad no se comparan, §5.3); lo
      guardado no cambia y `nube/comparar.mjs` tiene que dar la misma huella.
- [x] ~~**La última partida, sin pedirla**~~ (hecho en la v1.44: se analiza sola en su fila, "analizando…" con la barra al pie, sin salir del inicio; eligió el revisor la C de cuatro). Al abrir la app o volver a ella,
      si la partida más nueva del usuario terminó hace poco y no está en la
      caché, se analiza sola: solo esa, solo con la app a la vista, y se para
      si Juan toca otra. Es la versión chica de "Analizar sin que se lo
      pidan" (Esperan a Juan), que sigue esperando para el resto del mes.
      Sirve cuando entra desde el ícono; desde "Compartir" ya arranca sola.
- [x] ~~**Toda la partida a la vista mientras se analiza**~~ (hecho en la v1.43) (lo que quedó de "La barra en vivo"
      (v1.41); Juan eligió, 9-dic, que se pueda ir a todas y no solo a la
      que se piensa: *"por qué solo una más, y no todas?"*). En la partida
      a medias hoy solo se puede parar en las jugadas que ya tienen sus dos
      evaluaciones: las de más adelante no se pueden abrir y la barra en
      vivo no tiene dónde verse. Que se pueda ir a cualquiera: el tablero
      con la jugada, la tarjeta diciendo que todavía no está analizada, y en
      la que piensa algún motor, la barra en vivo de esa posición
      (`alInfo` de `evaluarPosiciones`, como la variante). Cuando el
      análisis llega, la tarjeta se completa sola. El motor sigue su orden:
      que vaya adonde está Juan es otro paso, si hace falta. Es forma nueva
      (un estado de la tarjeta y de la tira): variantes. Sirve cuando Juan
      recorre la partida antes de que termine el análisis (~37 s en su
      celu).
- [x] ~~**La nota de cada jugada**~~ (hecho en la v1.45: un botón Nota en la fila de jugar, la caja debajo de todo, globito en la tira y en la compu la nota en la planilla; eligió el revisor la A de cuatro; falta guardarla con la partida y llevarla a Analizar). En una partida de Posiciones, un botón de
      micrófono dicta la nota de la jugada que se va a hacer (Web Speech
      API en `es-AR`, `continuous` con resultados parciales a la vista, y
      `unspokenPunctuation` donde exista); también se puede escribir. Queda
      pegada a la jugada, se ve al repasar la partida, sobrevive a Deshacer
      como las demás jugadas y se guarda con la partida. Forma nueva:
      variantes (dónde va el botón en una pantalla que ya está al tope,
      cómo se ven las notas en la partida, si se prende como modo).
- [ ] **Las notas para el profe**. "Copiar para el profe" lleva cada nota
      como comentario del PGN junto a lo que dijo el motor (la mejor y la
      evaluación), y marca los momentos críticos. `PROFE.md` explica cómo
      leerlas: vienen sin signos y con casillas mal oídas que la posición
      aclara, y lo que se busca es el patrón de pensamiento (qué no mira, en
      qué se apura), no la jugada suelta.
- [ ] **A prueba: jugar la mejor con un toque, y seguir la línea del
      motor**. Tocar la jugada mejor la juega en una variante, y "siguiente"
      sigue la línea que esperaba el motor, de los dos lados (el `pv` ya
      viene en la salida). Hoy el cuadrito "Mejor" solo prende la flecha
      (`alternarMejor`, `src/gestos.js`). Se dibuja junto con "La variante
      como modo" y "El cuadrito Mejor y la flecha verde en la variante"
      (Esperan a Juan). A prueba: se cuenta con captura y Juan dice si lo usa.
- [ ] **A prueba: "acá se te fue"**. Marcar en la curva y en la tira la
      jugada donde la partida se dio vuelta y, si la perdió, abrirla ahí. El
      criterio, con el revisor de ajedrez antes de dibujar (no es la caída
      más grande si ya estaba perdida: es cuando dejó de estar bien). A
      prueba, como el anterior.

## Pensar en voz alta (pedido de Juan, 8-dic)

Juan, 8-dic, después de mirar mychesscoach.app: *"algo que me ayudaría
mucho, principalmente a aprender principios, identificar la raíz de mis
errores, y demás, es algo que me imagino deben hacer los profes en la vida
real: jugar con el alumno, y que el alumno explique su proceso de
pensamiento"*. Lo veía en un chat con Claude, pero la espera de cada
respuesta lo hacía incómodo. La propuesta que le copó (*"creo que es justo
lo que necesito, y metido adentro de la app"*): **la app junta y Claude
corrige al final, una sola vez**. Juan juega contra el motor en Posiciones
y antes de cada jugada dicta una línea; la nota queda pegada a la jugada.
Lo de corregir en el momento o al final: se corrige al final, como hacen los
profes (cortar en cada jugada rompe la partida y termina pensando el profe),
y en el medio solo se frena en los momentos críticos. El plan de estudio
del profe (objetivo, diagnóstico, ritmo) se afina con Juan aparte (*"me
copa, lo vamos afinando"*): no es de la app.

**El dictado, medido en su A54 el 8 y 9-dic** con una página de prueba
suelta (ya borrada), las mismas frases de ajedrez en todas. El dictado de
Chrome adentro de la página (Web Speech API) es el que mejor entiende: dos
de cuatro frases sin un error en las casillas, al instante y sin trabar
nada; erra cosas que la posición aclara ("de dos" por e2, "en roco").
Chrome pone signos solo con `unspokenPunctuation` desde la 151, pero en
Android (Chrome 158) no lo trae; en la compu sí. Whisper corriendo en el
celu (transformers.js, modelo base) pone mejor los signos pero entiende peor
(casillas en una de cuatro), tarda 13–15 s por cada 8–10 s de audio con el
procesador, traba la pantalla 400–700 ms por nota, y con dos modelos
cargados cuelga la pestaña. El teclado escribe de corrido igual que Chrome.
Armar los signos con reglas (punto en cada pausa, pregunta si arranca con
"qué") no alcanza: no sabe dónde termina una pregunta. **Juan eligió (9-dic)
guardar las notas como salen, sin signos, y que Claude las ordene al
leerlas**, con la posición al lado. Ponerles signos con un modelo de
lenguaje adentro de la app, con una clave suya, quedó afuera por ahora
(*"no sé si me cierra"*).

- [ ] **El momento crítico**. La app frena antes de que Juan mueva cuando
      hay algo que mirar: la mejor le saca mucho a la segunda. Pide que
      piense (y dicte) sin decir qué hay. Primero el criterio con el revisor
      de ajedrez: el umbral, cuántas veces por partida como mucho, y que no
      salte en las de libro ni con la partida ya decidida.

## Explorador de aperturas (pedido de Juan, 8-dic)

Juan, 8-dic, sobre la pestaña Explore de mychesscoach.app (el nombre y el
ECO, el tablero con flechas a las respuestas más jugadas, y una fila por
jugada con cuánto se juega y la barra blancas / tablas / negras, de partidas
de jugadores de 1000 a 1800): *"me copa esto de las aperturas, creo que es
una forma útil y sencilla de aprenderlas. de hecho, cuando planteé lo de que
el motor juegue una apertura predeterminada, apuntaba un poco a esto"*. La
apertura del motor desde el link (v1.34) sigue el libro; lo que faltaba es
qué juega la gente de su nivel.

- [ ] **De dónde salen los números**. Dos caminos, a decidir con números
      antes de dibujar: el explorador de lichess en vivo (lo más completo;
      confirmar si contesta sin cuenta y desde el navegador) o un archivo
      propio armado de la base pública de lichess, las primeras 10 a 12
      jugadas para una franja de rating, partido como `aperturas.json`
      (anda sin internet y no depende de nadie; medir cuánto pesa).
- [ ] **La pantalla**. Tocar una jugada baja un nivel; arriba el nombre de
      la apertura (de `aperturas.json`). Forma nueva: variantes, celu y
      compu, y una que la haga entrada de Lecciones.
- [ ] **Tus partidas al lado**. En cada posición, además de lo que juega la
      gente, lo que le jugaron a Juan y cómo le fue (puntos, con las tablas
      como ½, nunca mezclados con el porcentaje de victorias), y en qué
      jugada se le suele ir la evaluación en esa apertura.
- [ ] **El motor juega lo que juega la gente**. En Posiciones, la apertura
      del link puede seguir las frecuencias en vez del libro, para practicar
      contra las respuestas que se va a cruzar. Criterio con el revisor de
      ajedrez (cuánto azar, hasta qué jugada); va también en `PROFE.md`.
- [ ] **A prueba: adiviná la jugada**. Desde una apertura, Juan adivina la
      respuesta más jugada en cada paso. Se cuenta con captura y Juan dice si
      lo usa.

## Etapa 4 · Posiciones, y el puente con el profe — primer módulo nuevo · en pausa desde el 8-dic

**El primer módulo nuevo, después de partir `index.html`** (reordenamiento
del 20-nov). La etapa 3 (animaciones) pasó a Relleno: los números quedan como
estaban para no romper las referencias de otros documentos. Es el más chico de los cuatro, sirve
desde el primer día (el profe hoy manda links de lichess) y es la base de
Práctica y Lecciones, que también son "jugar desde una posición".

- [x] ~~**El objetivo en el link**~~ (hecho en la v1.32: en el título mientras se juega y un renglón en la tarjeta del final, lo no cumplido medido con el motor sobre el arranque, del color del link; en Copiar para el profe) (revisor de ajedrez y Juan, 26-nov):
      `ganar` o `tablas` (contra la máquina y sin reloj, ganar es dar mate:
      no son dos objetivos). Al terminar, "Lo lograste" o "Era ganado y
      quedó tablas", siempre medido con el motor. Definir el formato junto
      con el texto para el profe. Va antes que la Pista: la pista ayuda
      hacia un objetivo. (Los de "encontrá cómo ganar material", que pueden
      ser varias jugadas, van en Práctica.)
- [x] ~~**El texto para el profe**~~ (hecho en la v1.33.1: `PROFE.md`, y `npm test` exige cada parámetro del link ahí; de yapa, el nivel del link solo entero): el formato del link (posición, objetivo)
      explicado para su proyecto de claude.ai. Se rehace en una línea cada
      vez que el link sume algo (apertura, variedad). Es el corte mínimo del
      módulo: con el objetivo y el texto, el profe ya manda links a la app
      en vez de a lichess (revisor de rumbo, 5-dic).
- [x] ~~**La apertura que juega el motor, desde el link**~~ (hecho en la v1.34: `apertura=` y `linea=`, con el criterio del revisor de ajedrez; el nivel no rige dentro de la apertura; un renglón la cuenta) (Juan, 26-nov). El
      profe dice qué apertura va a intentar el motor (por nombre, contra
      `aperturas.json`, o por jugadas) y el motor la sigue mientras pueda,
      reaccionando a lo que juega Juan: si Juan se va de la línea, elige
      entre las jugadas que siguen dentro de esa apertura y, si ya no
      queda ninguna, juega por su cuenta. Primero el criterio con el
      revisor de ajedrez (qué es "seguir intentando" una apertura cuando el
      rival se desvía).
- [x] ~~**Variedad del motor, configurable**~~ (hecho en la v1.35: con el criterio del revisor de ajedrez, solo actúa en el nivel 8 y en la apertura, porque del 1 al 7 el motor ya varía solo; memoria limpia en cada búsqueda) (revisor de ajedrez y Juan,
      26-nov). Que entre jugadas de evaluación parecida elija distinto cada
      vez, para que repetir una posición no sea repetir una línea. Se
      elige en la pantalla y puede venir en el link (`&variedad=no|poca|
      mucha`). De fábrica, poca.
- [x] ~~**Mis posiciones**~~ (hecho en la v1.36: en la hoja de Nueva partida, con el tablerito, el objetivo y "Lograda", que queda aunque se pierda después) (revisor de ajedrez, 26-nov; Juan: "me sirve"). Cada link que se abre queda guardado solo, con la fecha y,
      si tiene objetivo, si se logró, para volver sin buscar el mensaje del
      profe. Que muestre lo logrado y no solo lo pendiente. Después del
      objetivo.
- [x] ~~**Pista**~~ (hecho en la v1.38: dos escalones, la pieza y después la jugada, con el criterio del revisor de ajedrez; Deshacer y Pista arriba, Analizar y Copiar chicos abajo, la A del revisor de UX con ajuste; el lavado de la pantalla quedó aparte, abajo) (Juan, 26-nov): un botón que ayuda sin dar la jugada
      entera. Primero el criterio con el revisor de ajedrez (¿la pieza que
      se mueve, la casilla, la idea?), después se dibuja.
      Con la fila de tres acciones (Deshacer, Pista, Analizar) en un solo
      renglón a 386: variantes junto con la Pista (revisor de UX, v1.5).
      Se dibuja junto con el "Lavado de cara: la partida de Posiciones
      después de las sumas" (Relleno, 8-dic): la Pista es la sexta cosa que
      se le suma a esa pantalla, y el lugar del botón es la pregunta.
- [ ] **Lo que ya estaba de Posiciones y Armar** (Juan, 2-dic: entran a la
      etapa en vez de esperar en Relleno). Se toman cuando la etapa pase
      por la pantalla que tocan, o al final si no: "Armar dice «Lista para
      jugar» con el que mueve en mate o ahogado" (v1.45.1, hecho; era de Arreglos); "[celu] El menú Nueva
      partida en el orden Otra vez, Desde la inicial, Armar…",
      "Posiciones: elegir la pieza al coronar", "Posiciones: avisar que hay
      jugadas atrás", "[PC] Posiciones con teclado", "Arrastrar piezas en
      Posiciones y en Armar", "Lavado de cara: la partida de Posiciones
      después de las sumas", "[PC]
      Posiciones y Armar de 1000 a ~1280 desperdician el alto", "Un PGN pegado
      con un arranque imposible", "Un PGN de 960 pegado sin la cabecera
      `Variant`" (Relleno). Se tachan donde viven.
- [ ] **Jugar con reloj** (Juan, 7-dic: *"me parece algo lógico, hasta
      obvio"*; va al final de la etapa porque es donde se juega contra el
      motor, y Juan dijo "eventualmente"). Una partida con tiempo para los
      dos, como en lichess: Juan elige la cadencia, que también puede venir
      en el link, y el motor piensa según su reloj en vez de hasta una
      profundidad fija. Antes de dibujar, tres cosas: (1) cómo piensa por
      tiempo sin que el nivel cambie de fuerza (hoy el nivel es Skill
      Level más una profundidad tope, `NIVELES` en `src/posicion.js`);
      (2) la memoria del motor: por tiempo, conservarla dentro de la
      partida sí lo hace más fuerte, pero con Deshacer la variedad
      "ninguna" deja de ser fija (v1.35, que la limpia en cada búsqueda):
      criterio con el revisor de ajedrez; (3) dónde va: la hoja de
      Posiciones quedó al tope a 745 de alto (revisor de UX, v1.35), así
      que entra con variantes, no como una fila más. Con reloj también se
      gana por tiempo: cambia cómo se juzga el objetivo del link (v1.32) y
      `PROFE.md`.
- [ ] **La partida contra el motor sobrevive a salir** (Juan, 9-dic:
      *"si salís no se guarda"*). "Seguís jugando" vive solo en memoria
      (`POS`, `src/posicion.js`): `localStorage` guarda la posición de cada
      link (`MIS_POS`, `guardarMis`), nunca las jugadas, así que cerrar la
      pestaña, recargar o que Android mate Chrome borra la partida, y desde
      la posición inicial ni queda el link. Guardar la partida en curso
      (arranque, jugadas, color, nivel, objetivo, las marcas de Deshacer y
      Pista) en cada jugada y levantarla al abrir. Resuelve también lo que
      esperaba a Juan desde la v1.37 ("Posición inicial y Armar tiran la
      partida de «Seguís jugando»", revisor de UX: los dos botones de la
      entrada la reemplazaban sin preguntar): se tomó la recomendación, que
      la partida quede guardada y no pida confirmación (Juan, 10-dic: *"me
      parece bien"*). **Y se puede borrar** (Juan, 10-dic: *"no dejaría
      afuera la posibilidad de «borrar» una partida"*): una guardada que ya
      no interesa se saca a mano, sin esperar a que la tape otra. Hoy
      tampoco se puede sacar un link de Mis posiciones (solo se va el más
      viejo al pasar `TOPE_MIS`): el mismo gesto sirve para las dos, y
      deshacible un rato (un aviso con Deshacer) mejor que pedir
      confirmación. Falta decidir, con variantes porque se ve, si quedan
      varias a medias (una entrada más de la lista) o una sola, y cómo se
      borra (deslizar la fila, un "⋯" en la fila, un modo editar).
- [ ] **Abandonar** (Juan, 9-dic: *"no hay botón de abandonar"*). Desde
      que Posiciones juega desde la posición inicial es una partida entera,
      y hoy solo termina por mate, ahogado o tablas (`finPos`). Abandonar
      la termina como perdida, con su tarjeta del final, y cuenta para el
      objetivo del link y para `PROFE.md` como abandono. Forma nueva: entra
      con variantes, junto con el lavado de la partida de Posiciones si
      toca la misma fila.
- [ ] **Navegar las jugadas de la partida** (Juan, 9-dic: *"si quiero ver
      qué pasó antes tengo que deshacer"*; le parece básico). Tocar una
      jugada de la planilla, o ‹ ›, muestra esa posición sin deshacer, y la
      partida sigue desde la última; la Partida ya navega así. Mientras se
      mira atrás, el tablero no deja mover (o mover arma una variante, a
      decidir con el revisor de ajedrez). Forma nueva, con variantes;
      resuelve de yapa "Posiciones: avisar que hay jugadas atrás".
- [ ] **La tarjeta cree que la jugada movió una sola pieza** (revisor de
      código, 9-dic; ya estaba). `observarJugada` (`src/analisis-posicion.js`)
      supone que la jugada lleva una pieza de `deDonde` a `donde` sin
      cambiarla. El enroque con jaque sale "jaque descubierto":
      `5k2/8/8/8/8/8/8/4K2R w K - 0 1` O-O+ dice "Es un jaque descubierto: lo
      da la torre de f1" (igual O-O-O+ en `3k4/8/8/8/8/8/8/R3K3 w Q - 0 1`). Y
      la coronación que se pierde: `rk6/1P6/8/8/8/8/2P5/6K1 w - - 0 1`
      bxa8=Q+ como error dice "El peón de a8 queda aislado" (en a8 hay una
      dama; `aislado` mira la casilla de llegada). Una sola función "qué movió
      la jugada" (salida y llegada de cada pieza, y la pieza que queda) para
      el descubierto, la descubierta, `pasado` y `aislado`; prueba de unidad
      con las dos posiciones y `npm run frases` sin otras diferencias. Va
      con su prevención en `frases-motor` (Prevenciones pendientes).

## La tarjeta cuenta ideas (pedido de Juan, 15-nov)

Juan lo pidió el 15-nov como trabajo aparte (*"se anota y no se empieza"*) y
el 2-dic eligió cuándo: después de Posiciones y antes de las estadísticas del
Mes. Hasta entonces esperaba a Juan. Que la tarjeta cuente intenciones y no
solo lo que pasó: "amenaza mate", qué amenaza el rival, como las amenazas de
chess.com. Es lo más difícil de la tarjeta, porque decir "la idea era…" pide
entender la táctica y no solo comparar evaluaciones: **primero el criterio**.
Todo va con revisor de ajedrez, y `npm run frases` después de cada cambio.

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

## Estadísticas del Mes (pedidos de Juan, 20-nov)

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

- [x] ~~Probar que una acción de GitHub puede correr Stockfish y cuánto tarda
      una partida.~~ (hecho en la v1.18: el mismo wasm en Node, cifras idénticas)
- [x] ~~El formato de los resultados y que la app los lea en vez de analizar.~~ (hecho en la v1.18: cifrado en la rama datos, traerDeLaNube)
- [ ] **Llevar la frase del modo dev a Ajustes**, con el revisor de UX.
      Depende del ⏸ de "La nube" (Esperan a Juan): no se toma hasta que la
      primera corrida de verdad muestre que sirve.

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

### La nube (1-dic)

- [ ] ⏸ espera a Juan: cargar los secretos `CHESS_USUARIO` y
      `FRASE_NUBE`, correr el workflow a mano con su mes de noviembre y
      cargar la frase en el celu (fila del modo dev). Ver en el registro
      de la corrida si chess.com contestó y cuánto tardó. Es para el Mes,
      no para la partida recién terminada (Juan, 8-dic: *"se ejecuta una
      vez por hora, no cuando termino la partida"*; medido el 8-dic, el
      cron corre una o dos veces por día). Lo de recién terminada va en "El
      análisis después de jugar".

### Analizar en segundo plano (1-dic)

- [ ] ⏸ espera a Juan (*"no estoy seguro"*) · **Analizar sin que se lo
      pidan**: mientras está a la vista la lista del inicio, la app analiza
      sola las últimas partidas que no estén en la caché, con uno o dos
      motores, y cuando se toca una ya está lista. En la compu no tiene
      contra; en el celu gasta batería, así que ahí iría apagado o solo con
      el cargador puesto (la API de batería existe en Chrome y no en
      Safari). Si se hace la acción de la etapa 7, esto importa menos. La
      versión chica, solo la última partida y con la app a la vista, entró
      en "El análisis después de jugar" (Juan, 8-dic: *"podría andar"*).

### Mis posiciones (7-dic)

- [x] ~~**"Lograda" con Deshacer de por medio**~~ (hecho en la v1.36.2: Juan eligió la 2, "Lograda con Deshacer" y una limpia al mismo nivel la reemplaza) (revisor
      de ajedrez, v1.36.1). Hoy perder, deshacer y ganar da "Lograda" igual:
      para practicar sirve. ¿Se marca "Lograda con Deshacer", y una limpia
      después la reemplaza? Es lo que un profe querría saber; es criterio
      de Juan.

### Ajustes en la compu (28-nov)

- [ ] ⏸ espera a Juan · **El menú de Ajustes de la compu** (v1.9, la B con
      pastillas). Juan: *"no sé si me copa el menú así. Por ahora dejalo, más
      adelante vemos qué hacemos"*. Cuando lo retome, se le llevan variantes
      a 1366 (las de la v1.9 están descritas en `TRASPASO.md`, v1.9). Va
      junto con los grupos de Ajustes y el tema como muestras.
- [ ] **[PC] Dónde viven en la compu lo global y la cuenta** (no entró en la tanda del inicio, v1.27: mover la tuerca al riel es decidir dónde vive Ajustes en la compu, y eso espera con el menú ⏸) (revisor de UX,
      v1.15): en el inicio, "usuario · cambiar" y la tuerca se llevan un
      renglón de 52 para algo que se toca una vez. Si la tuerca es de toda
      la app, quizás va en el riel, y la franja de cada pantalla queda solo
      para esa pantalla.
- [ ] **[PC] El tema como muestras en el menú de Ajustes** (revisor de UX,
      v1.9): casillas de dos colores en vez de "Torneo" o "Nogal", que hay
      que conocer. No frena: con el menú al costado el tablero ya hace de
      muestra. Va con los grupos de Ajustes (⏸, el dial).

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

- [ ] **Posiciones: elegir la pieza al coronar** (v1.1). Hoy va siempre a
      dama. Una fila de cuatro piezas sobre la casilla, como lichess.
- [ ] **Posiciones: avisar que hay jugadas atrás** (revisor de UX,
      v1.1.2; celu). El renglón de jugadas, corrido al final, arranca justo
      en el borde y puede cortar una jugada a la mitad. Un difuminado de 24
      a la izquierda cuando `scrollLeft > 0`.
- [ ] **[PC] Posiciones con teclado** (revisor de UX, v1.1): Tab se saltea
      el tablero; el resto de la app se juega con teclado desde la v0.153.
      Y (revisor de UX, v1.38): Posiciones no tiene ningún atajo, ni
      Deshacer ni la Pista (en `gestos.js` las teclas solo atienden la hoja);
      §1.12 pide atajo para lo que se hace seguido, y que se vea. ¿Qué teclas
      (Deshacer, Pista, Otra vez) sin pisar las de la Partida, y dónde se
      muestran (el título al pasar el mouse, la ayuda con `?`)?
- [ ] **Arrastrar piezas en Posiciones y en Armar**:
  - **Posiciones: arrastrar la pieza** (v1.1). Hoy es tocar y tocar; el
        arrastre de la Partida está atado a `#tablero`.
  - **Arrastrar piezas al armar una posición** (revisor de UX, v1.4),
        como en lichess: arrastrar para mover, soltar afuera para sacar, y de
        la paleta al tablero. Hoy mover una pieza son tres toques. Juan quiso
        el arrastre en la Partida porque "se siente como un tablero de
        verdad".
- [ ] **[celu] La tarjeta del final de Posiciones vive de 40 px** (revisor
      de UX, v1.32; desde la v1.37 la partida es hija y no lleva la barra
      de abajo, así que hay ~60 px más, pero la pregunta sigue): se apila debajo de tres filas (jugadas, Deshacer y
      Analizar, Copiar para el profe) y a 760 le sobran ~40 px hasta la
      barra de abajo; cualquier dato nuevo del final la tira debajo. Al
      terminar, ¿qué de lo de arriba deja de hacer falta (Deshacer, la fila
      de jugadas) para que el desenlace tome su lugar en vez de sumarse
      abajo? ¿Otra vez tiene que ir al costado, comiéndole la mitad del
      ancho al texto? Con variantes. En la v1.32 se salió con textos de un
      renglón.
- [ ] **Lavado de cara: la partida de Posiciones después de las sumas**
      (auditoría de variantes, 8-dic). Se lavó con variantes en la v1.2 y
      después se le sumaron cinco cosas sin opciones de lugar: Analizar al
      lado de Deshacer (v1.5), el título del objetivo y su renglón en la
      tarjeta del final (v1.32, noche), lo de la apertura (v1.34, noche), la
      fila Variedad en la hoja, que pasó a "Motor, color y sonido" (v1.35), y
      Copiar para el profe (v1.28, con variantes pero solo de sí mismo).
      Pantalla entera con `pantallas()`, en todos sus estados (vacía, a
      mitad, terminada con y sin objetivo, con la hoja abierta) y en la
      compu. Las variantes resuelven o dicen por qué no: "[celu] La tarjeta
      del final de Posiciones vive de 40 px", "[PC] La columna de Posiciones,
      vacía mientras se juega", "[PC] Posiciones y Armar dejan 54 a 75 px del
      tablero al panel" y "[PC] La cabecera de Posiciones dice el color dos
      veces". La Pista ya entró (v1.38) sin este lavado: entre sus variantes
      la B liberaba ~50 px para la tarjeta del final y perdió (se leía como
      la barra de los módulos); los dos renglones quedaron por alcance
      (Deshacer · Pista; Analizar · Copiar). Y (revisor de UX, v1.38) [PC]:
      el panel mide 301 a 1366 y a 1920, con ~100 px libres a la derecha a
      1366 y un hueco grande entre la planilla y los botones: ¿el panel toma
      el ancho que sobra (§1.12) y qué llena su alto además de la planilla?
- [x] **Lavado de cara: Posiciones vacía** (revisor de UX, v1.3). **Hecho
      en la v1.37**: desde la barra se entra a Mis posiciones, con Desde la
      inicial y Armar arriba (Juan eligió la variante D). Desde la
      barra, sin link y sin nada jugado, la pantalla es la posición inicial,
      "Todavía no se jugó nada." y un Deshacer apagado: es la primera
      impresión del módulo. ¿Qué ve Juan la primera vez que entra sin link?
      (la última posición, un "pegá un link o armala a mano", o Armar).
      Desde la v1.4 "Armar" existe, pero solo se llega por la hoja: el
      revisor pidió que el estado vacío tenga también un acceso directo. Y
      la hoja se titula "La partida", y armar una posición no es un ajuste
      de la partida: decidir por dónde se llega (revisor de UX, v1.4).
- [ ] **[celu] El menú Nueva partida en el orden Otra vez, Desde la
      inicial, Armar, y "Mueven" de Armar con pastillas** (revisor de UX,
      v1.19): en la compu ya va así lo segundo; lo primero espera porque
      cambiar el HTML mueve el celu. Una sola forma en los dos anchos.
      **El orden, hecho en la v1.36** (con Mis posiciones, que tocaba la
      hoja igual): queda "Mueven" de Armar con pastillas en el celu.

- [ ] **[PC] Posiciones y Armar de 1000 a ~1280 desperdician el alto**
      (revisor de UX, v1.19; ya estaba): a 1000×800 el tablero mide 504 y
      sobran ~280 abajo, porque el panel fijo de 336 se come el ancho. ¿En
      ese tramo el panel se angosta (la planilla entra en ~260) o cambia de
      forma para que el tablero tome el alto?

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
      Y el hueco de Armar entre «Mueven» y el pie, aceptado en la v1.19 como
      cuerpo del panel: se decide junto, que es la misma columna.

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
      columnas de jugada y tiempo se reparten el ancho con sentido? Y
      (revisor de UX, v1.33.2): a la altura de la notebook, la tarjeta con
      las tres mejores (~250 px) se come la columna y la planilla queda en 3
      o 4 renglones; ¿dónde van las tres mejores cuando el panel no tiene
      alto para ellas y para la planilla a la vez?
- [x] ~~**[PC] En pestañas, con las tres mejores y la ventana baja, la
      planilla se pasa del tablero**~~ (hecho en la v1.33.2: el piso de la lista, de 300 a 174; era de cuando las tres mejores vivían en la lista) (revisor de UX, v1.24; lo marca la
      medida nueva de `largos.mjs`): 45 a 1366×720, 8 a 1366×760 y a
      1600×760 (el `min-height` de 300). Va con la de arriba: qué cede
      cuando el alto no da.

- [ ] **[PC] Dónde aparece el aviso de un toque en la compu** (revisor de
      UX, v1.28, lavado de cara): `#aviso` sale abajo al centro de la
      ventana sin importar la pantalla, y en Posiciones y la Partida cae
      sobre las coordenadas y las casillas del tablero, lejos del botón que
      lo disparó; en el celu, sobre la tarjeta del final de Posiciones. La
      v1.27 lo llevó a más pantallas. ¿Cuelga de la columna o del botón que
      lo disparó, o hay un lugar fijo que no tape el tablero en ninguna
      pantalla? Y en el celu (auditoría de variantes, 8-dic): el cartel
      nació en la tanda de la v1.27 sin variantes; el lavado lo mira en los
      dos anchos. `mirar` lo mide desde la v1.28 (línea `aviso encima:`): en
      la Partida de la compu taparía la barra de controles bajo el tablero
      (1366 y 1920), y en Posiciones del celu, el final y "Otra vez".
- [ ] **Los chevrones de la tira, a veces sin medir al abrir la Partida**
      (v1.33, comparando capturas; ya estaba): `medirTira` (`interfaz.js`)
      mide una sola vez y se saltea mientras la zona está oculta; si después
      no llega un repintado visible, `--galon` y `--jgArriba` quedan sin
      poner y "‹ ›" caen ~2 px por debajo del centro de la mayúscula hasta la
      primera jugada. Medido abriendo la Partida: vacío en 1 de 4 con la
      v1.32.1 y en 1 de 5 con la v1.33. Por qué no se vio: depende de cuándo
      termina de abrir, y la comparación byte a byte salía igual por suerte
      (causa C: el arnés no medía que se hubiera medido). Qué lo evita:
      medir en el primer cuadro visible (no en la pintada) y que `mirar`
      diga OJO si `--galon` sigue vacío en "revision-inicio".
- [ ] **[PC] La cabecera de Posiciones dice el color dos veces** (revisor de
      UX, v1.34, lavado de cara; ya estaba): "Te toca con negras" en el
      subtítulo y "Nivel 4 · negras" en la pastilla, y desde la v1.34 con
      apertura suma un tercer bloque de texto arriba de la planilla. ¿Qué
      dato del estado va en el subtítulo y cuál en la pastilla, sin repetir?
      ¿La apertura podría ser el subtítulo cuando el profe eligió una? Con
      variantes.
- [x] **La noche lee la hoja de ruta entera y pesa un quinto** (hecho el 8-dic: `npm run hoja`) (medido
      con `uso.mjs` la noche del 8-dic: releer `HOJA-DE-RUTA.md` fue el 21 %
      de ~6 M, más que cualquier otra cosa; se lee al arrancar, ~30k tokens, y
      queda en cada paso). Que `TAREA-NOCTURNA.md` pida leer solo lo que
      decide el trabajo (el Estado, las Perillas, la etapa en curso, Arreglos
      y la lista de compu) y grepear Relleno por el nombre cuando haga falta;
      `npm test` podría imprimir esas secciones juntas.
- [ ] **El texto para el profe repite un número de jugada** (revisor de
      ajedrez, v1.38; leve, no falso): pista en la jugada 2 de una línea,
      deshacer, y pista en la jugada 2 de otra: "Pedí la pista 3 veces
      (jugadas 1, 2 y 2; en la 2, la jugada entera)". `textoPistasProfe`
      (`src/posicion.js`): "jugadas 1 y 2 (la 2, en dos líneas
      distintas)", con ese caso en la prueba.
- [ ] **`mes-varias` y `encadenadas` cambian unos píxeles arriba entre corridas** (6-dic, comparando capturas; ya estaba): en tres corridas seguidas de `mirar`, `mes-varias` salió distinta cada vez en una franja de ~34×6 (2x) arriba al centro, y `encadenadas` una vez en 2×10 arriba, sin cambios que lleguen al celu. Ensucia la comparación byte a byte, que es la que prueba que lo de la compu no se filtró. Ver qué se pinta ahí (¿algo que todavía se mueve o carga al sacar la foto?) y fotografiar quieto, como `__sinMovimiento`.
- [ ] **Mis posiciones: filas que no se distinguen** (revisor de UX,
      v1.36.1). Con links sin objetivo salen varios "Con blancas · Sin
      terminar · hoy" seguidos, y a 48 px un peón en b2 o en c2 no se ve.
      Con el revisor de ajedrez: qué texto corto identifica una posición sin
      apertura (el material, "T+P contra T", el número de jugada), o un
      tablerito más grande en las que repiten título. El revisor de UX lo
      volvió a ver en la v1.37, ahora que la lista es la entrada: a 48 px
      (casillas de 6, justo en el límite de `tableritos`) un final de rey y
      torre son dos puntitos. ¿Qué distingue un link de otro de un vistazo?
- [x] **[celu] La hoja de Nueva partida en dos lenguajes** (revisor de UX,
      v1.36.1; **resuelto por la v1.37**: la lista se mudó a la entrada del
      módulo y la hoja quedó con los tres botones): tres botones rellenos de 44 arriba y una lista de filas
      transparentes abajo. Se lee bien, pero en la compu las tres ya son
      filas: ¿también en el celu, para que la hoja sea una lista con dos
      grupos? Con variantes.
- [ ] **[celu|PC] La tarjeta de una jugada de libro, con el segundo
      renglón vacío** (revisor de UX, v1.43; ya estaba antes): "7. Nc3 —
      Libro", "8. O-O", "8... Bxc3", "9. d5" y "9... Bf6" dejan vacío el
      renglón de abajo también con el análisis terminado, y solo "7... Nxe4"
      dice "Jugada de apertura conocida."; la tarjeta reserva dos renglones
      y queda la mitad vacía y despareja entre jugadas vecinas. ¿Qué dice la
      tarjeta en una jugada de libro cuando el nombre de la apertura no
      cambia (el nombre de siempre, la frase genérica, otra cosa)? Las de
      libro tienen que verse parejas. Ojo con DISENO.md §2 (v0.148, v0.159,
      v0.173: lo que Juan eligió para la tarjeta de libro). Prevención
      pendiente: `mirar` marca OJO en toda jugada analizada con la tarjeta
      sin renglón (APRENDIZAJES, Prevenciones pendientes).
- [ ] **[PC] La fila marcada se corre 3 px en la tabla del inicio**
      (revisor de UX, v1.44; ya estaba): `.lista > div.sel` (`estilos.css`)
      pone `border-left: 3px` y `padding-left: 9px`, que en la tabla de la
      compu no descuenta el borde del relleno de la fila: el rival queda en
      x≈124 contra 121 en las otras. Desde la v1.44 se ve más seguido (la
      última partida analizada sola queda marcada). En `estilos-compu.css`,
      el relleno izquierdo de `.sel` igual al de la fila menos 3.
- [ ] **[PC] Posiciones y Armar a 999, la columna del celu centrada**
      (`tramosDeAncho` de `mirar`, 11-dic; ya estaba): de 700 a 999 las dos
      pantallas son la columna del celu en el medio, con 261 a 300 px vacíos
      a cada lado (26 a 30 % del ancho útil, §1.12), mientras la Partida a
      ese ancho sí usa el costado. Es una ventana angosta de notebook o una
      tableta acostada. Decidir con variantes si ese tramo toma la
      disposición de la compu (tablero y panel) o una propia; va con "[PC]
      La columna de Posiciones, vacía mientras se juega".

### Limpieza de código

- [x] ~~**Recortar los comentarios de historia del CSS**~~ (hecho en la v1.32.1, de una vez: 123 comentarios de más de tres renglones a una o dos líneas, 35 KB menos; el CSS sin comentarios, idéntico), en tres noches por
      tramos (renglones 6–500, 500–1000 y el bloque de PC) (revisor de
      código, 18-nov; interno). De los 107 KB del CSS, 65 son comentarios
      (~16.000 tokens) y 48 KB cuentan cómo se llegó (versión, "Juan dijo",
      variantes descartadas). Cada uno queda en una línea con el porqué
      medido y "§7, v0.X"; si el número no está en el traspaso, se muda
      antes de borrar. Verificación: el CSS sin comentarios idéntico antes y
      después, `npm test` y capturas byte a byte. Ahorro: 6.000–8.000 tokens
      por lectura del CSS.

- [x] ~~**Limpieza de comentarios y restos (interno)**~~ (hecho en la v1.32.1: los cuatro):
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

- [x] ~~**Limpiezas del revisor de código (2-dic)**~~ (hecho en la v1.32.1; del selector largo quedan 12, los que comparten regla con `#mesLista`: anidados, el Mes los perdería), todas internas:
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

Del revisor de código, 9-dic (zona 4, la segunda mitad del bloque de análisis):
- [ ] **Recortar el relato de los comentarios de la tarjeta**:
      `src/analisis-explicacion.js` (`partesDeLaExplicacion`, 54 % de
      comentarios) y `src/analisis-posicion.js` (`enPeligro`,
      `estaClavada`, `estaAtrapada`, las clavadas de `observarJugada`, 44 %):
      dejar la regla, el ejemplo y "(revisor, v0.X)". Unos 4.000–5.000
      tokens por lectura. De paso, dos comentarios que contradicen el código:
      `columnaAbierta` ("la semiabierta no la decimos") y "PERO NO SE DICE si
      comerlo no le cuesta nada" sobre `comeAlQue`. Verificación: el bloque
      sin comentarios idéntico, `npm test`.
- [ ] **`npm run mirar -- --celu`** (la respuesta a la pregunta de Juan del
      3-dic): todo lo que saca capturas del celu y las medidas por captura,
      salteando los nombres largos (209 s acá, 130 s en la compu de Juan),
      la sección de monitores y la barrida de hojas contra el tablero. Por
      pantalla no conviene: `mirar` es un guion donde cada sección arranca
      donde dejó la anterior. Verificación: entera y `--celu` sobre la misma
      versión dan las mismas capturas del celu, iguales al byte.
- [ ] **Partir `src/posicion.js`** (88 KB, ~25.000 tokens): la sección MIS
      POSICIONES (17 KB) a `mis-posiciones.js`, en `ORDEN` después de
      `posicion.js`. Verificación: `npm run juntar` y `index.html` idéntico.
- [ ] **Un solo armado de "la pieza que queda a tiro"** en
      `partesDeLaExplicacion`: el árbol destapa / a tiro / sin defender (y
      "sigue comible") está tres veces, y la cuenta `valeMec` también, ya
      con listas distintas. Dos funciones chicas (`fraseDeAmenazada`,
      `valorDelMecanismo`). Verificación: `npm run frases` sin diferencias.
- [ ] **Un tablero por posición en `observarJugada`**: arma cuatro veces
      el de después y unas siete el de antes, y al rival lo llama de tres
      maneras. Verificación: `npm run frases` sin diferencias.

### La tarjeta y las tablas (revisor de ajedrez)

- [ ] **Dos frases sobre la misma pieza, en una** (Juan, 3-dic: eligió
      primero el contraataque, hecho en la v1.23.2, y "después vemos" esto):
      "Defiende tu peón de a4 y clava el caballo de c6" en vez de dos
      oraciones sueltas, cuando las dos partes las logra la pieza movida
      (`de` igual) y juntas no pasan del largo de la tarjeta. Medir con
      `frases` cuántas tarjetas lo tienen antes de escribir la regla; revisor
      de ajedrez y de UX.

- [ ] **La clavada vieja que la jugada cobra** (quedó afuera de la tanda de la tarjeta, v1.21: pide ver DOS jugadas, y la fila trae solo la primera de la línea del motor. Regla propuesta: guardar la segunda jugada de la línea del rival —el `pv` ya viene en la salida del motor—, y decirla si la clavada vieja sigue y, tras esa respuesta, la clavada o la de atrás quedan en `colgadasDe`. Cambia lo que guarda la caché: se decide con `nube/comparar.mjs`) (revisor de ajedrez, v0.178).
      Hoy solo se dicen las clavadas nuevas. En `7k/8/4qr2/8/3Bn3/8/8/4Q1K1 w`,
      Bxf6+ cobra la clavada del caballo de e4 (que ya estaba: tras cualquier
      respuesta cae el caballo o la dama), y la tarjeta solo dice "El rival
      tiene Qxf6", que suena a que se pierde el alfil. Decir "el caballo de e4
      sigue clavado y cae" cuando la jugada la aprovecha. Revisor de ajedrez sí.

- [ ] **Que la tarjeta priorice las ideas según quien juega** (Juan, 4-dic:
      *"podríamos hacer que la app priorice según el usuario, pero eso sería
      para más adelante"*). Entre dos ideas, el criterio hace ganar a la que
      aparece en la línea del motor (`TRASPASO.md` §4quindecies, "La tarjeta cuenta ideas:
      el criterio"); Juan rechazó meter de fábrica lo que más se le pasa a él
      (`DISENO.md`, No le copa). Sería algo de la app, que valga para
      cualquiera. Más adelante: a propósito, sin tanda.

- [ ] **Lo que la pasada del 6-dic propuso para la tarjeta** (revisor de
      ajedrez, sobre MewoneX): (1) el ataque doble con jaque lo dice ("Es un
      ataque doble con jaque: la torre de f1 y la dama de c2"; 3 de 5 del
      mes); (2) "Coronás" antes que "Ataca" (15.gxh8=Q decía primero el
      ataque al caballo); (3) "El rival erró y lo cobraste" solo si la
      jugada come; si no, "El rival erró y jugaste la que lo aprovecha" (7 de
      23); (4) si todo pierde contra un mate en una, "No había defensa: el
      rival tiene Qxh2#" (20.exd5 decía "queda pasado"); (5) interno: la
      regla `yaSeGanaba` de `frases-motor` es estática y marcó un OJO falso
      (8...a6 "Ataca el caballo de b5", `rn1qkbnr/p2pp1pp/1pp5/1N3P2/3P4/8/PPP2P1P/R1BQK1NB b Qkq - 1 8`):
      que use la cuenta de la app (`loQueDeja` de `cambioEn`).

### Que se sienta bien (la vieja etapa 3: animaciones)

- [x] ~~La pieza que se mueve al pasar de jugada~~ (hecho en la v1.33:
      `moverPiezas` en `tablero.js`, en la Partida, la variante y
      Posiciones, también la jugada de Juan).
- [ ] El tablero sigue al dedo al deslizar. Va solo, en el celu de Juan: es
      un gesto continuo, convive con el arrastre de piezas, y una captura no
      dice cómo se siente (el halo de la v0.169, `DISENO.md`).
- [x] ~~La tira se centra con movimiento~~ (hecho en la v1.33: `moverTira`
      en `interfaz.js`).
- [ ] Las hojas de Posiciones suben (nivel y color, Nueva partida;
      `verHojaPos`). La de Ajustes del celu ya no es hoja desde la v1.27
      (va debajo del tablero); la de la compu espera con el menú de Ajustes
      ⏸. (Lo de la tarjeta que cambia de alto pasó a la etapa 1 como lavado
      de cara, v0.148: no es animarlo, es que el tablero no se mueva.)
- [x] ~~`prefers-reduced-motion` en todas~~ (v1.33: las de CSS ya lo
      tenían desde la v0.104; las de JS, la pieza y la tira, preguntan con
      `sinMovimiento`).

### Sueltos del traspaso (20-nov, rescatados de §4 y §8)

Pendientes que estaban anotados solo en el traspaso.

- [ ] **La jerga en las frases** (§4octodecies): "los chanchos en la séptima"
      y compañía. Tanda propia, con su mirada en el celu. El "hasta dónde" lo
      fija el revisor de ajedrez con una regla: jerga solo donde nombra un
      concepto que se reconoce en otros lados, y nunca en una frase que
      lleva un número. Se aplica y se cuenta en el resumen. Revisor de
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

- [x] ~~**Partir `src/revision.js`**~~ (hecho en la v1.32.1: `gestos.js`, con el Resumen subido a `revision.js`) (revisor de código, 25-nov; el 2-dic ya pasa los ~25.000 tokens, arriba del umbral de ~20.000): es el
      pedazo más grande (~20.000 tokens) y casi la mitad de abajo son gestos y
      teclado (desde el arrastre hasta las teclas): un `gestos.js` aparte, sumado a `ORDEN`. Interno, armado
      idéntico al byte.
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

- [ ] **Un PGN de 960 pegado sin la cabecera `Variant`** (revisor de
      ajedrez, v1.9.2): sin enroque se analiza con los enroques borrados
      por `limpiarFen`; con enroque dice "no pude leer ese PGN. Fijate que
      las jugadas estén en notación algebraica", que es falso. Con un FEN
      que no es la inicial, si falla un O-O o el campo de enroque es X-FEN
      ("GEge"), decir "parece de Chess960". Raro: lichess manda la cabecera.
