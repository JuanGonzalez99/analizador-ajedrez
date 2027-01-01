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

**Estado (29-dic-2026).** La etapa en curso es **Posiciones (etapa 4)**,
retomada el 24-dic, y sigue "Lo que ya estaba de Posiciones y Armar", lo último
(Abandonar se hizo el 26-dic, v1.64, Navegar el 27-dic, v1.65, y Jugar con
reloj el 28-dic, v1.66). "Lo que
ya estaba de Posiciones y Armar" se toma de yapa cuando la etapa pasa por
su pantalla, o al final. Las cuatro etapas cerradas en diciembre (el
análisis después de jugar, pensar en voz alta, un rival que juegue como una
persona y el explorador de aperturas) están en `HOJA-DE-RUTA-HECHO.md`.
Noche por medio, el segundo ítem es de compu ("Tandas"); cuando esa lista
queda vacía, va el de Arreglos todas las noches. Arreglos y Relleno se
hacen también de día, por tandas. Lo ya hecho vive en
`HOJA-DE-RUTA-HECHO.md` y no se lee cada noche.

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
  18-nov): lo que cambió en la semana y una zona que rota. **Próxima zona: 8,
  interfaz** (`src/revision.js`, `src/gestos.js` y `src/variante.js`; la 7,
  `tablero.js`, se miró el 30-dic; la 6, `tablas.js` y `mes-pintar.js`, se
  miró el 23-dic; la 5, `motor.js`, se miró
  el 16-dic; la 1, el CSS, se miró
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
  se pisen. **Un segundo que no se toma igual cuenta como su turno**
  (revisor de rumbo, 12-dic: el de compu se salteó tres noches seguidas, 8
  al 10-dic, por tamaño, y Arreglos no avanzó esas noches): la noche
  siguiente va el de la otra lista. Y **un ítem de compu salteado dos
  noches sale de la lista de las noches** y queda solo en su tanda de día.
  **Lo gastado no es motivo para saltear el segundo** (Juan, 22-dic, a
  propuesta del rumbo): si preocupa, se propone mover una perilla.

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
      X» cuando la jugada también comió): "Dos frases sobre la misma
      pieza, en una" y "La clavada vieja que la jugada cobra", que quedó
      afuera de la primera (Relleno). Y lo de la pasada del 6-dic: "La frase
      de pérdida nombra una pieza que al rival no le conviene comer",
      "Ataque doble y
      «Atrapa» sobre la misma torre" (Arreglos), y "Lo que la pasada del 6-dic propuso para la
      tarjeta" (Relleno). Y del revisor de código del 9-dic: "La tarjeta
      cree que la jugada movió una sola pieza" (Arreglos). Y de la pasada
      del 20-dic: "Ataque doble con una pieza que se pierde en el cambio",
      "«Es una recaptura» disculpa una mala", "Una jugada que deja mate en
      una no lo nombra" (Arreglos) y "En una mala sin «Había», lo que tiene
      el rival antes que el rumbo" (Relleno). Y de la pasada del 27-dic:
      "«Pasa de A a B» con la segunda en la misma banda", "Un mate soltado
      fuera de la vista no se nombra", "«Le quedan 1 jugadas»" (Arreglos) y
      "«En cambio,» delante de un aviso" (Relleno).
- [ ] **La Partida, segunda vuelta** (5-dic: lo que levantaron la v1.22 y
      la v1.24; es también la lista de compu de las noches, abajo; la planilla
      que se pasaba en pestañas se hizo en la v1.33.2): "[PC] La planilla de las pestañas no es la misma pieza que a
      1920", "[PC] Las tres mejores todavía se corren con una explicación de
      dos renglones", "El blanco de
      la evaluación en el celu", "Los chevrones de la tira, a veces sin medir
      al abrir la Partida", "[PC] Dos pies de ‹ › para dos planillas" (Relleno), "[PC] La variante adentro de la planilla baja los símbolos de 4,5" (Arreglos), "[PC] El renglón de "estás acá" de la
      planilla baja las jugadas de 4,5" (Arreglos). Los tres que scrollean de costado
      con nombres largos se hicieron juntos en la v1.55.1.
- [ ] **Limpieza de código, segunda vuelta** (9-dic, del revisor de
      código; invisible, capturas iguales al byte): "Recortar el relato de los
      comentarios de la tarjeta", "`npm run mirar -- --celu`", "Partir
      `src/posicion.js`", "Un solo armado de \"la pieza que queda a tiro\"",
      "Un tablero por posición en `observarJugada`" (Relleno). Del 16-dic:
      "La prueba «el barrido no toca el motor» no cuida el motor", "Un
      solo armado de lo que devuelve `analizarPartida`", "Una prueba de
      «cuánto me quedaba» leído de un PGN de verdad" y "Restos chicos en
      `motor.js`" (Relleno). Del 23-dic: "Sacar los respaldos muertos de
      «Todo lo analizado»", "Comentarios despegados y uno que miente en las
      tablas" y "Las filas de Mecanismos se arman dos veces" (Relleno).
      Del 30-dic: "Sacar los dibujos de las piezas a un pedazo propio",
      "Borrar la forma «una por renglón» de la lista de jugadas", "Que el
      corte de la compu se diga en un solo lugar", "Que una sola función
      diga a qué profundidad se mira la Partida" y "Comentarios viejos en
      el tablero" (Relleno).
- [ ] **Animaciones, segunda mitad**: lo que queda de "Que se sienta bien"
      (el tablero que sigue al dedo, que se juzga en el celu de Juan, y las
      hojas de Posiciones que suben).
- **Posiciones y Armar no son tanda**: lo que ya estaba es "Lo que ya
  estaba de Posiciones y Armar" (etapa 4, en curso desde el 24-dic); lo
  nacido después del 2-dic va a Sueltos.
- **Sueltos**, cuando sobre una sesión (sumados antes: "[celu] El primer
  cuadro con usuario guardado no dice que algo viene" y "[PC] Dónde aparece
  el aviso de un toque en la compu"): "La variante también elige la pieza
  al coronar" (30-dic), "«Toma la columna abierta» con la columna tapada
  por piezas propias" y "«La torre» del logro, cuando la mejor también es
  de torre" (30-dic), y "«Queda aislado» nunca nombra a los peones que la
  captura deja atrás" (1-ene), "El cierre de la tira", "La lista
  de cuentas de entrenador", "`mirar mate` y `mirar ahogado` se caen en la
  pasada de la compu"; y de Posiciones, nacidos después del 2-dic: "[PC] El botón
  «Nivel 4 · blancas» esconde el sonido", "[PC] La columna de Posiciones,
  vacía mientras se juega" y "[PC] Posiciones y Armar dejan 54 a 75 px del
  tablero al panel" y "[celu] La tarjeta del final de Posiciones vive de 40
  px"; y "[PC] La cabecera de Posiciones dice el color dos veces" (v1.34);
  y del 29-dic: "La elección de color tiene dos caras en el celu", "El
  color no elegido se ve como un botón de acción", "[PC] El panel de Armar
  a 1366, ~300 px vacíos bajo «Mueven»" y "Sin micrófono, la caja de la
  Nota solo se cierra jugando";
  y de Mis posiciones (v1.36.1): "Un apertura= que no está en el libro,
  medio traducido en Mis posiciones" y "Mis posiciones: filas que no se
  distinguen"; y de la v1.63: "[PC] Mis posiciones a 1920, una tira de
  tableritos arriba y el resto vacío", "El esqueleto de la tabla de
  Aprender no tiene el alto de lo que llega" y "[PC] «Editar» de Mis
  posiciones pasa a decir «Listo» en la compu" y "Ofrecer tablas en
  Posiciones" (26-dic); y de la v1.69: "[PC] Con `?`, el menú de Posiciones corta el
  grupo de arriba"; y de la Pista (v1.38): "El texto para el profe repite un
  número de jugada"; y de Juan, 9-dic: "Actualizar lleva siempre al inicio"
  (v1.66.2, Arreglos); y del 11-dic: "[PC] Posiciones y Armar a 999, la columna del
  celu centrada"; y de la v1.47 (revisor de ajedrez): "Los links «Antes de» también en el texto
  de Posiciones"; y de la v1.52: "El profe no sabe dónde frenó el momento
  crítico"; y de la v1.55: "Aprender: lo básico que falta", "¿Las partidas con
  ventaja cuentan en el Mes y en el inicio?" (la mitad de abajo del panel
  la resolvió la v1.60, 27-dic); y del revisor de código del
  23-dic, del Mes: "Los porcentajes de las tablas del Mes se redondean dos
  veces" (Arreglos) y "La ayuda del margen da un ejemplo con otro formato y
  dice algo falso" (Relleno); y de la v1.61: "El detalle de en qué jugada
  te equivocás, al tocar el renglón" y "El explorador salta al bajar por
  una jugada que solo juega la gente" (Relleno); y de la v1.62: "La gente
  de Posiciones no encuentra un FEN con los enroques en «-»" (Arreglos),
  "Con `linea` sola, que la gente siga cuando la línea termina" y "La
  gente sin link: un control en «Cómo se juega»" (Relleno); y del 24-dic:
  "El Mes salta 30 px mientras se analiza, con la máquina cargada"
  y "El Mes vacío" (Relleno), y "«Todo lo analizado» descarta partidas sin
  contarlas" (Arreglos); y de la v1.66: "[PC] El final de Posiciones pasa
  a dos renglones en el panel" y "[PC] El aviso tapa las letras del
  tablero de Posiciones a 1366", "[PC] El panel de Posiciones, después de
  las sumas", "El aviso «Sin micrófono» tapa Abandonar en el celu" y "El
  momento crítico, la gente y Maia gastan reloj fuera del tope del motor"
  (Relleno).

**La compu, lo que quedó** (la lista del segundo lugar de las noches, una
noche sí y otra no). Lo de la primera vuelta está hecho: la Partida y la
versión que cambiaba de lugar en la v1.22, la Partida a 1920 en la v1.24,
«Precisión» pegada a «Apertura» en la v1.27, las tablas del Mes a su ancho
en la v1.29; dónde viven lo global y la cuenta y el tema como muestras
esperan con el menú de Ajustes ⏸. **Desde el 12-dic**, en este orden (el de Aprender, v1.55, lo resolvió la v1.60; 27-dic): "[PC] El renglón de "estás acá" de la planilla baja las jugadas de 4,5" (Arreglos, v1.57). "[PC] La planilla de las pestañas no es la misma pieza que a 1920" se salteó tres noches por tamaño (8 al 10-dic): queda para la tanda de día "La Partida, segunda vuelta". "[PC] Las tres mejores todavía se corren con una explicación de dos renglones" se frenó el 12-dic y se salteó el 17-dic: también queda para esa tanda (regla de los dos salteos). "[PC] Dónde aparece el aviso de un toque en la compu" tuvo dos tandas de variantes sin ganadora (21 y 23-dic): queda para una sesión de día, con la D corregida (el ítem lo dice). Si una sesión de día hace la tanda, las
noches siguen desde donde quedó. Los [PC] de Posiciones y Armar no van acá:
son de la etapa 4 (en curso) o de Sueltos.

---

## Arreglos

Errores verificados de lo que la app dice o hace. Como mucho uno por noche
(perilla "Por noche"), el primero de la lista.

- [x] ~~**Actualizar lleva siempre al inicio** (Juan, 9-dic: *"si le doy a
      actualizar en mis posiciones, vuelve al inicio, en vez de quedarse
      ahí"*). La pantalla se anota en `history.state` (`irAPantalla` en
      `src/motor.js`, y `src/posicion.js`) sobre la misma dirección, a
      propósito para que recargar no dé 404 en GitHub Pages; solo cambia
      el `#fen=` de una posición abierta desde un link. Al arrancar, nada
      lee esa anotación y la app abre el inicio (`history.state` sobrevive
      a recargar en Chrome, o se anota en el hash o en `?`, que no dan 404). Recargar tiene que dejar
      en la misma pantalla, con lo que tenía (la partida de Posiciones ya
      vuelve desde la v1.49, y desde la v1.63 cada una en su fila; el Mes, con su mes;
      la Partida, en su jugada). Y de la v1.63: con la app instalada, abrirla desde el ícono después de
      que Android la mató va al inicio y la partida queda en su fila; es la
      misma suposición (al arrancar, nada lee dónde estaba), así que el
      arreglo cubre las dos. **Hecho en parte en la v1.64.1** (26-dic):
      Mis posiciones, Armar con su tablero y Aprender con su camino vuelven
      al recargar (`volverADondeEstaba`, prueba en `pruebas/recargar.mjs`).
      **El ícono de la app instalada, hecho en la v1.66.1** (28-dic): vuelve
      a la última pantalla (`volverDesdeElIcono`, prueba en
      `pruebas/recargar.mjs`). Falta: la Partida en su jugada y el Mes con
      su mes, que necesitan bajar el mes y leer la caché antes de
      mostrarse. Comportamiento, sin variantes; con su
      prueba en `mono` (Prevenciones pendientes).~~ Hecho en la v1.66.2 (29-dic): la Partida vuelve en su jugada y su lado si estaba analizada, y el Mes con su mes (`volverConDatos`; traspaso, v1.66.2).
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
      tarjetas; en 6 comer cuesta ≥ 1,5. Pasada del 27-dic: 16 de 53 malas
      con frase de pérdida, ni la primera ni la segunda del motor comen
      ahí; la peor, `Q7/p5pk/2P3p1/7p/8/2K5/r5PP/8 b - - 8 39` 39...Rxg2
      (Grave) "Tu peón de a7 queda sin defender", y lo que pasa es que c7
      corona. Recomendado: analizar una posición
      más (la de comer lo nombrado, solo en esas tarjetas) y decir la frase
      solo si comer no cuesta ≥ 1 peón; cambia lo que se analiza, así que
      pasa por `nube/comparar.mjs`. Mientras, callarla si ni la primera ni
      la segunda del motor comen ahí. Va con su regla en `frases-motor`
      (Prevenciones pendientes). **Hecho en parte en la v1.68.1** (30-dic): lo de
      "mientras" (callarla si ni la primera ni la segunda del motor comen
      ahí, y la segunda solo si no le cuesta 1 peón; salvo con un jaque de
      entrada; traspaso, v1.68.1). Falta lo de fondo: analizar la
      posición de comer lo nombrado.
- [x] ~~**"Atrapa" una pieza que se salva tapando el ataque** (revisor de
      ajedrez, 6-dic; ya estaba). `r6k/pb1qbr1p/2p2p2/8/3N2pP/3PB1Q1/PPP2PP1/2KR3R b - - 1 19`
      19...Bd6 "Atrapa la dama de g3: no tiene salida", y Bf4 tapa (la
      mejor; la evaluación no cambia) y la tarjeta siguiente dice "Tapa el
      ataque a tu dama". `estaAtrapada`/`seComeAlQueAtrapa`
      (`src/analisis-posicion.js`) solo prueban mover la pieza o comer al
      atacante: atrapada solo si ninguna respuesta legal del dueño la deja
      fuera de peligro. **Y otro escape** (revisor de ajedrez, 20-dic):
      `N4b1r/pp3kpp/3p4/3npp2/4n3/BP5P/P1P2PP1/R3R1K1 b - - 1 18`
      18...Be7 "Atrapa el caballo de a8: no tiene salida", y c4 contraataca
      al caballo de d5 que cuida c7: Be7 c4 Rxa8 cxd5 queda parejo (el motor,
      −1,04, no una pieza). Probar respuestas del dueño no alcanza: decirlo
      solo si el motor gana al menos el valor de la pieza (regla en
      `frases-motor`: "Atrapa X" con una ganancia menor que X da OJO).
      Caso nuevo (pasada del 27-dic): `rn1qkbnr/pp2pppp/2p5/3p1b2/6P1/1P2P3/PBPP1P1P/RN1QKBNR b KQkq g3 0 4`
      4...Be4 "Atrapa la torre de h1", y f3, Nf3 o Bg2 la salvan (Nf3, la
      mejor, +0,33).~~ Hecho en la v1.69.1 (31-dic): tapar o defender con otra pieza es salida (`seSalvaConOtra`), y "Atrapa" se dice solo si el motor gana lo del cambio (`elMotorGanaLaPieza`); la regla de `frases-motor`, a pendientes (traspaso, v1.69.1).
- [x] ~~**"Tu peón queda pasado" sobre un peón que se pierde enseguida**
      (revisor de ajedrez, 6-dic; ya estaba). `2r2rk1/5ppp/p3pb2/5b2/1NpP4/1PN5/P1P2PPP/R4RK1 w - - 1 17`
      17.bxc4 (Rxc4 lo come) y `8/4Q3/7p/2p4k/6p1/3P4/PPP2P2/2K4b w - - 0 36`
      36.f4 (gxf3 al paso). En `partesDeLaExplicacion` `o.pasado` no tiene
      la guarda `!cuelga` de los otros logros, y `esPasado` no mira el al
      paso. Callarlo si el rival lo come sin perder (al paso incluido), y la
      frase con `de`.~~ Hecho en la v1.70.1 (1-ene): `sePierde` calla el pasado, y el aislado y los doblados de ese peón, si la mejor del rival lo come y no se retoma con peón; el al paso lo corta `observarJugada` (traspaso, v1.70.1).
- [ ] **Ataque doble y "Atrapa" sobre la misma torre, y el jaque
      descubierto afuera** (revisor de ajedrez, 6-dic; ya estaba).
      `1nrqkbnr/4p2p/pppp2P1/7Q/3P1B2/2N5/PPP2P1P/R3K1NB w Qk - 0 14` 14.g7+
      dice el ataque doble y "Atrapa la torre de h8", y no que el jaque lo
      da la dama de h5. En `partesDeLaExplicacion`, si el ataque doble ya
      nombra a la atrapada, "Atrapa" sale y entra "Es un jaque descubierto:
      lo da la dama de h5".
- [ ] **Un apertura= que no está en el libro, medio traducido en Mis
      posiciones** (revisor de UX, v1.36.1). `#apertura=Queens_Gambit_Declined`
      (sin el apóstrofo) o "Sicilian Defense Najdorf Variation" salen en la
      fila como "Gambito Queens rehusado": `nombreApMis` pasa por
      `aperturaEs` sin saber si el libro la reconoce (el mapa baja después).
      Si el motor no la encuentra, la fila no la nombra (o la nombra como
      vino, entre comillas, como el renglón "No encontré la apertura «X»").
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

- [ ] **"Queda sin defender" con el defensor clavado por la misma pieza que
      come** (revisor de ajedrez, v1.51; ya estaba). `enPeligro` cuenta los
      defensores con el tablero de antes de la captura: lo hace bien para el
      rey (`reyRetoma`), no para un defensor clavado o tapado por el que
      come. `3r1r2/p3R1kp/1p4p1/5q2/2b3Q1/2P4N/PP3PPP/3R2K1 b - - 2 27`
      27...Bf7 dice "Tu dama de f5 queda sin defender" y gxf5 retoma (la
      dama de g4 clava al peón, pero al comer sale de la columna). Mínimo:
      `8/6k1/6p1/5q2/6Q1/8/8/6K1 w`. Otra del mismo mecanismo:
      `Rn3r2/4k3/3p2p1/1p3Q2/1p1pBpp1/3P4/5N2/1N1K2R1 w` (Qxf4 destapa la
      torre de f8). Contra chess.js en 119.309 posiciones al azar, 2,2 % de
      las marcas de "sin defender" son falsas. Mirar los defensores después
      de cada captura, como `reyRetoma`. Pesa más desde la v1.51: es la
      tarjeta que Juan ve al abrir una perdida. Y de la misma familia: con
      más atacantes que defensores no hay motivo ("Había Nxf3, que se
      llevaba el peón" cuando se pierde el caballo de e5:
      `2k1r3/pp2r2p/2p2n1B/4Nb2/8/1P3pP1/PKP2P1P/R3R3 w - - 3 26`,
      26.Bd2; debería decir "Tu caballo de e5 sigue a tiro"). Va con su
      prevención (Prevenciones pendientes).

- [ ] **"Ver la jugada" se sale del botón Pista en el celu** (revisor de
      UX, v1.52; ya estaba): en el segundo escalón el texto pasa el borde
      (`scrollWidth`/`clientWidth` 122/118 a 412, 118/109 a 386). Probar
      `gap: var(--e-1)` o sacar el ícono en ese escalón cuando no entra;
      el rótulo no cambia. Medido a 386. Va con su prevención (el rótulo
      más largo, también desbordado; Prevenciones pendientes).

- [ ] **Ataque doble con una pieza que se pierde en el cambio** (revisor
      de ajedrez, pasada del 20-dic sobre MewoneX; ya estaba).
      `r2qr1k1/pbpp1ppp/1p1b1n2/8/4P3/P1NQ1N2/1PPP1PPP/R1B2RK1 w - - 2 12`
      12.e5 dice "Es un ataque doble: el alfil de d6 y el caballo de f6", y
      la mejor del rival es Bxe5: e5 tiene dos atacantes y un defensor, y
      después de Bxe5 Nxe5 Rxe5 las blancas quedan con un peón menos (la app
      misma lo sabe: `cambio.neto` = 1). En `partesDeLaExplicacion`
      (`src/analisis-explicacion.js`) `laComen` compara el valor de la
      primera pieza que come y no lo que el rival se lleva en el cambio: con
      `cambio.neto` > 0 en la casilla de llegada, el ataque no se dice. La
      regla de `frases-motor` usa el mismo atajo: las dos con `cambio.neto`,
      y una prueba de una horquilla que se come con dos atacantes. Va con su
      prevención (Prevenciones pendientes).
- [ ] **"Es una recaptura" disculpa una mala** (revisor de ajedrez, 20-dic;
      ya estaba). `8/5k2/1p4R1/1Pp5/p3K3/8/7p/7R b - - 0 58` 58...Kxg6, Error
      (1,80): "La mejor era a3. En cambio, es una recaptura: el material ya
      estaba perdido". Retomar era el error, y fue un cambio parejo de
      torres. 4 de 89 malas del mes (también 24.Qxh5, 18...Kxd3 y 23.exd4).
      Nace en el `merito` de `esRecaptura` (`partesDeLaExplicacion`): en
      una mala no se dice; en una buena, "Es una recaptura: recuperás lo que
      te comieron". Sumar "Es una recaptura" a `ELOGIO` de `frases-motor`.
      Caso nuevo (pasada del 27-dic), en una Omisión: `1rr5/1p3k1p/p5pP/3p1pP1/2P2N2/P2n4/3K4/R4B2 b - - 0 33`
      33...dxc4 "Había Nxf4, que se llevaba el caballo. En cambio, es una
      recaptura": el caballo de f4 estaba gratis. 5 de 267 malas (también
      40.Rxh4, 27.Kxf1, 23...fxg6, 25...Bxb5).
- [ ] **Una jugada que deja mate en una no lo nombra** (revisor de
      ajedrez, 20-dic; ya estaba). `Q7/3r4/7b/6pP/5p2/1NBP2k1/1PK3P1/R6R b - - 0 47`
      47...Rc7 dice "Clava el alfil de c3 contra el rey. La mejor era Kg4.",
      y viene Qf3# (4 de las 18 legales lo evitan). Mate en 5 contra mate en
      1 da pérdida 0 y la clavada le gana el lugar a "El rival tiene Qf3#".
      En `partesDeLaExplicacion`: si el rival tiene mate en una, eso va
      primero. La categoría (sale Excelente) espera a Juan ("Mate contra
      mate", en Esperan a Juan). Va con su prevención.
- [ ] **[PC] El renglón de "estás acá" de la planilla baja las jugadas de
      4,5** (revisor de UX, v1.57; ya estaba). En la planilla de la compu el
      renglón de la elegida (`.jugadas > div.aca`, `src/estilos.css`) lleva
      un tinte del 7 % de `--texto` sobre `--superficie`, y la otra jugada
      de ese renglón, en el color de su categoría, queda debajo de 4,5 en
      siete de once: brillante 3,97, genial 3,80, mejor 3,84, libro 3,88
      («Bc4» en `ancho-eval-barra` y `ancho-alternativas`), error 4,14,
      omisión 3,91, grave 3,79. Los `--ct-` de la v1.56 se calibraron "sobre
      la superficie, que es lo más claro donde caen", y `.aca` es más claro;
      al rival se lo compensó ahí (`--rival` al 90 %), a las categorías no.
      Con grave a 4,59 sobre la superficie no entra ningún tinte: se decide
      con variantes cómo marca la planilla el renglón donde estás sin
      aclarar el fondo, o si hace falta ahora que la elegida va en
      `--texto`, negrita y subrayada (§1.10, v1.22). Va con su prevención
      (Prevenciones pendientes: "Todo fondo con tinte donde cae una jugada").
      **Variantes del 27-dic (noche)**: cuatro sobre la planilla a 1280 (A
      sin tinte, B raya tenue a la izquierda, C el número encendido, D tinte
      oscuro de `--fondo`); las cuatro pasan 4,5 y hoy da 3,88. El revisor
      de UX eligió la A con ajustes: borrar `.jugadas > div.aca` (el fondo y
      su `--rival` compensado, `src/estilos.css`), que la elegida sea la
      única marca (§1.10 desde la v1.22); sin tinte las once quedan entre
      4,59 y más. B choca con la raya que ya dice "elegido" y la categoría;
      C son dos marcas; D oscurece al revés de toda la app. **No se aplicó
      de noche** porque cambia la fila "lo elegido" de `DISENO.md` §1.10
      ("y el renglón tenue dice dónde estás"), que es el sistema de diseño:
      espera el ok de Juan (resumen del 27-dic). Tira en
      `capturas/mq-aca-tira-2x.png` (la maqueta no se commitea).

- [ ] **Los porcentajes de las tablas del Mes se redondean dos veces**
      (revisor de código, 23-dic; ya estaba desde la v0.158). En
      `src/tablas.js`, `textoPct` y `porCiento` hacen `enteroPct(+pct(f), …)`
      y `pct` ya viene cortado a un decimal: 5 de 11 (45,45 %) sale "46 %",
      13 de 17 "77 %", 11 de 170 "7 %"; distinto de `enteroPct(100*k/n)` en
      3.933 de los pares k < n ≤ 400 (~5 %). Se ve en "La mejor" y "Malas"
      por pieza, tramo y ventaja, en Mecanismos y en los titulares; el
      reparto y el explorador redondean desde el número crudo, así que la
      app redondea la misma cuenta de dos maneras (`titularTasas` también
      compara contra el cortado). Una función numérica junto a `pct` y que
      las tasas lleguen crudas a `enteroPct`; la prueba estática que exige
      el texto `enteroPct(+pct(f), f.malas, f.total)` deja fijo el error y
      se cambia por una de unidad: k y n hasta 200, `textoPct` igual a
      `enteroPct(100*k/n, k, n)`, y lo mismo `porCiento` (causa D: "un
      porcentaje se redondea una sola vez, desde el número crudo"). Con el
      revisor de ajedrez y `npm run frases`.

- [ ] **La gente de Posiciones no encuentra un FEN con los enroques en
      «-»** (revisor de ajedrez, v1.62). Con `gente=si` y
      `rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b - - 0 1` (la
      posición más jugada del archivo, escrita sin enroques) el renglón
      dice "La gente de 800 a 1400 casi no llega a esta posición": la
      clave (`claveGente`) lleva los enroques del FEN. Si no está, probar
      la clave con los enroques que las piezas permiten (`planGente` en
      `src/posicion.js`), o decirlo; y con apertura, si la gente no bajó o
      no llega, el renglón calla y queda "El motor la sigue." (`textoGente`
      devuelve el del libro): que lo diga, como sin apertura.

- [ ] **"Todo lo analizado" descarta partidas sin contarlas** (revisor de
      ajedrez, v1.62.1; ya estaba). `juntarTodo` (`src/mes.js`) saltea las
      partidas cuyas evaluaciones no coinciden con la partida
      (`evs.length !== fens.length`) o que tiran al prepararse, y no las
      cuenta en ningún lado: ni en los números ni en "afuera". Que entren
      al desglose de "afuera" con su motivo. No se verificó si pasa con
      partidas reales.

- [ ] **«Pasa de A a B» con la segunda en la misma banda** (revisor de
      ajedrez, pasada del 27-dic sobre MewoneX). 6 de 6 "Genial" por cruzar
      el ±2 son ruido entre dos búsquedas (se mueven 0,04 a 0,24), y la
      frase lo hereda: `3r1r2/pp3ppk/3b4/3NpN2/8/8/PPP1RPPP/6K1 b - - 0 19`
      19...g6 "La posición pasa de parejo a ganando" (mejor 1,99, segunda
      1,96), y la tarjeta anterior, 19.Nxd5, "pasa de perdiendo a parejo".
      También 20.Nxc5 (`1r3rk1/3q1ppp/b3p3/p1ppR3/N2P4/2P2Q2/PP3PPP/R5K1 w - - 0 20`)
      y 7...Nf5. En una buena, "La posición pasa de A a B" solo si la
      segunda de la misma búsqueda queda en una banda peor
      (`partesDeLaExplicacion`); la categoría espera a Juan ("Genial por
      cambio de banda"). Las tres posiciones a `CASOS` de `frases-motor`, y
      su regla (Prevenciones pendientes).
- [ ] **Un mate soltado fuera de la vista no se nombra** (revisor de
      ajedrez, 27-dic). `rn1B3r/p4Qpp/k1p5/3pP3/p2P4/8/2P2PPP/5RK1 w - - 0 24`
      24.Be7, Grave: "La mejor era Rb1. En cambio, saca tu alfil de d8, que
      estaba sin defender", y Rb1 era mate en 5. "Había mate" sale solo con
      `oportunidad`, que pasa por `MATE_A_LA_VISTA` (3). Decir "Había mate
      en 5, con Rb1" aunque esté fuera de la vista, como hace `mateContra`
      (`partesDeLaExplicacion`); la categoría espera a Juan ("Mate fuera de
      la vista"). A `CASOS`, y su regla (Prevenciones pendientes).
- [ ] **«Le quedan 1 jugadas»** (revisor de ajedrez, 27-dic).
      `8/8/8/8/8/2k5/6r1/K7 b - - 16 68` 68...Kb3: "Al rival le quedan 1
      jugadas: ojo con el ahogado". Con una: "Al rival le queda una sola
      jugada: ojo con el ahogado" (el aviso de ahogado de
      `partesDeLaExplicacion`); prueba de unidad con 1 y con 2, lo esperado
      como literal.

- [ ] **[PC] La variante adentro de la planilla baja los símbolos de 4,5**
      (revisor de UX, 27-dic, al elegir el renglón de "estás acá"; ya
      estaba). `div.var` lleva un tinte del 6 % de `--inventada` y los
      símbolos van en `--c-<clave>` (`src/variante.js`): grave 3,54, forzada
      3,56, mejor 3,88, genial 4,06, libro 4,27, omisión 4,30, brillante 4,37
      (cuenta con los tokens; las jugadas en violeta pasan, 4,85). Se cierra
      con la prevención "Todo fondo con tinte donde cae una jugada", que va
      a dar rojo apenas se escriba; y `#posJugadas .j.aca` de la compu
      (acento al 14 %) entra en la misma medida.
- [ ] **Las flechas aparecen antes de que llegue la pieza** (revisor de
      código, 30-dic; ya estaba desde la v1.38). `deslizar`
      (`src/tablero.js`, lo llama `moverPiezas` desde la Partida y desde
      Posiciones) esconde las flechas durante el viaje con
      `:scope > path:not(.galon)`, y desde la v1.38 `dibujar` mete cada una
      en un `<g data-flecha>`: el selector no encuentra ninguna. Con el
      movimiento prendido, 6 de 6 jugadas pasadas con → tuvieron la flecha a
      la vista y sin animar mientras la pieza viajaba (contra la regla de la
      v1.23: tapa la pieza y anticipa adónde va). Buscarlas por su marca,
      `:scope > [data-flecha]`. Las capturas no cambian (salen sin
      movimiento). Va con su prevención (Prevenciones pendientes: "Lo que se
      mueve, medido con el movimiento prendido").
- [ ] **Recargar mientras el Mes analiza deja algo que Parar no para**
      (el mono, tanda larga del 30-dic). Regla "no para": 15 s después de
      tocar Parar, la app sigue ocupada. Semilla 854455 (`npm run mono --
      --semilla 854455`; sale una de cada tres, el reloj mete ruido). Pasos
      de las dos veces que saltó: analizar el mes, volver del Mes,
      estadísticas, recargar, recargar, esperar, Parar; y abrir con
      usuario guardado, tocar la fila 11, recargar dos veces seguidas,
      esperar, recargar, esperar, Parar. Las dos con dos recargas pegadas,
      y desde la v1.66.2 recargar en el Mes vuelve con su mes
      (`volverConDatos`): sospecha, sin confirmar, de que lo que vuelve
      arranca después de Parar, o de que Parar no ve lo que arrancó la
      recarga. Va con la sospecha del 29-dic (lo parado se guarda solo en
      memoria y la recarga lo vuelve a analizar). Con `REGISTRO=1` el mono
      imprime el registro de la app junto a la falla.

## Etapa 4 · Posiciones, y el puente con el profe — primer módulo nuevo · etapa en curso

**El primer módulo nuevo, después de partir `index.html`** (reordenamiento
del 20-nov). La etapa 3 (animaciones) pasó a Relleno: los números quedan como
estaban para no romper las referencias de otros documentos. Es el más chico de los cuatro, sirve
desde el primer día (el profe hoy manda links de lichess) y es la base de
Práctica y Lecciones, que también son "jugar desde una posición".

- [x] ~~**Abandonar** (Juan, 9-dic: *"no hay botón de abandonar"*). Desde
      que Posiciones juega desde la posición inicial es una partida entera,
      y hoy solo termina por mate, ahogado o tablas (`finPos`). Abandonar
      la termina como perdida, con su tarjeta del final, y cuenta para el
      objetivo del link y para `PROFE.md` como abandono. Forma nueva, con
      variantes sobre la pantalla de la partida (`pantallas()`): una resuelve
      "[celu] La tarjeta del final de Posiciones vive de 40 px", que es donde
      cae el desenlace, y si no gana se patea mostrándolo (variantes del
      lugar, `CLAUDE.md`). El lavado entero ("Lavado de cara: la partida de
      Posiciones después de las sumas") no entra acá: sigue en "Lo que ya
      estaba".~~ Hecho en la v1.64 (26-dic): un renglón "Abandonar" al pie, donde cae la tarjeta del final, desde la primera jugada; Deshacer lo devuelve (la B de cuatro; traspaso, v1.64). "Ofrecer tablas" quedó en Relleno.
- [x] ~~**Navegar las jugadas de la partida** (Juan, 9-dic: *"si quiero ver
      qué pasó antes tengo que deshacer"*; le parece básico). Tocar una
      jugada de la planilla, o ‹ ›, muestra esa posición sin deshacer, y la
      partida sigue desde la última; la Partida ya navega así. Mientras se
      mira atrás, el tablero no deja mover (o mover arma una variante, a
      decidir con el revisor de ajedrez). Forma nueva, con variantes;
      resuelve de yapa el aviso de que hay jugadas atrás (un difuminado de 24 a
      la izquierda cuando `scrollLeft > 0`; revisor de UX, v1.1.2).~~ Hecho en la v1.65 (27-dic): ‹ › a los lados de la tira (en la compu, al pie de la planilla), tocar una jugada la muestra, mirando atrás el tablero no mueve y tocarlo vuelve; el fundido, solo con jugadas escondidas a la izquierda (la A de cuatro; traspaso, v1.65).
- [x] ~~**Jugar con reloj** (Juan, 7-dic: *"me parece algo lógico, hasta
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
      `PROFE.md`.~~ Hecho en la v1.66 (28-dic): la cadencia en Nueva partida y en el link (`reloj=5+3`), en el celu una fila debajo del tablero y en la compu el rival arriba y Juan abajo del panel (B y A de cuatro); el motor piensa con un tope de tiempo sin cambiar de fuerza, la memoria se sigue limpiando, se gana por tiempo y Deshacer vuelve el reloj (traspaso, v1.66).
- [ ] **Lo que ya estaba de Posiciones y Armar** (Juan, 2-dic: entran a la
      etapa en vez de esperar en Relleno). Se toman cuando la etapa pase
      por la pantalla que tocan, o al final si no: "Lavado de cara: la partida de Posiciones
      después de las sumas", "[PC]
      Posiciones y Armar de 1000 a ~1280 desperdician el alto", "Un PGN pegado
      con un arranque imposible", "Un PGN de 960 pegado sin la cabecera
      `Variant`" (Relleno). Se tachan donde viven.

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
      salen las jugadas cuando queda poco reloj? `relojesDe`
      (`src/analisis-evaluacion.js`) ya calcula `restan`, y desde la v1.48 lo
      usa el texto para el profe. Dos trampas medidas: una sola cadencia (como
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

- [ ] **Llevar la frase del modo dev a Ajustes**, con el revisor de UX.
      Depende del ⏸ de "La nube" (Esperan a Juan): no se toma hasta que la
      primera corrida de verdad muestre que sirve.

---

## Esperan a Juan

Nada de esto se toma de noche. Cuando Juan conteste, pasa a la etapa en curso,
a Arreglos o a Relleno según lo que sea.

### Lo que propuso el revisor de ajedrez (20-dic)

- [ ] ⏸ espera a Juan · **Mate contra mate**: 47...Rc7 sale Excelente
      porque mate en 5 contra mate en 1 da pérdida 0. Recomendado: una
      jugada que deja mate en una, si había cómo evitarlo, es Grave.
- [ ] ⏸ espera a Juan · **Genial por comerse una torre colgada**: 19...Nxa1
      sale "Genial, era la única". Recomendado: no Genial si la jugada solo
      cobra un error del rival (queda Mejor).

### Lo que propuso el revisor de ajedrez (27-dic)

- [ ] ⏸ espera a Juan · **Genial por cambio de banda**: 6 de 6 en la
      semana eran ruido (la evaluación se movió menos de un cuarto de peón
      alrededor del ±2). Recomendado: el cambio de banda se mide dentro de
      una sola búsqueda, la mejor contra la segunda ("sin esta jugada, la
      banda sería peor"); salen 0 de las 6. Cambia los conteos de Genial
      del Mes.
- [ ] ⏸ espera a Juan · **Mate fuera de la vista**: con la vista en 3,
      soltar un mate en 5 sale Grave aunque quede +6,5. Recomendado: fuera
      de la vista, la pérdida contra la segunda que no sea mate, sin el
      tope de 10, y la tarjeta nombra el mate igual.

### La variante (de "probar jugadas", 18-nov)

- [ ] ⏸ a prueba con Juan (18-nov: *"eso no sé, lo voy probando y
      vemos"*) · **El cuadrito Mejor y la flecha verde en la
      variante**: hoy la mejor de la posición que se ve (la respuesta
      del rival, decisión de la v0.94); el revisor de UX propone "la
      que había en vez de la probada", como afuera (gusto de la v0.139).
      Medio contestado por la v1.50: el cuadrito ahora juega la mejor, y
      adentro de la variante juega la siguiente del motor, lo mismo que
      "›" al final de la línea; con "la que había en vez de la probada"
      el cuadrito y "›" dirían dos cosas distintas.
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
      (Revisor de UX, 16-dic: con la v1.50 se entra a la variante a un
      toque desde el cuadrito Mejor, y en la compu la lista y la tira
      siguen marcando la jugada de la partida mientras se recorre la línea
      del motor: lo de "dos «estás acá»" se ve más.)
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

### El momento crítico (v1.52, 18-dic)

- [ ] ⏸ espera a Juan · **¿Ganar material que se gana de dos maneras
      también frena?** (revisor de ajedrez, v1.52). Hoy frena solo cuando
      hay una sola jugada que sirve: de 93 posiciones sintéticas donde la
      mejor gana 2 o más, frenan 16, y 40 no porque la segunda también gana
      (`8/1p3pkp/1qp2pn1/p2prP1P/P5Q1/1P1B2P1/2P5/3R1K2 w - - 1 36`: fxg6 y
      hxg6 comen el caballo). Es lo que más se escapa en el club. La
      recomendación es esperar a verlo en uso y, si hace falta, sumar "el
      motor acaba de dejar algo" (que la evaluación cambie entre el turno de
      Juan y el anterior). Con eso, medir también el umbral y el tope con
      sus partidas y sus notas (hoy salen de partidas sintéticas: ~0,6 por
      partida).

- [ ] ⏸ espera a Juan · **¿El momento crítico sigue tu "Mate a la vista"?**
      (revisor de ajedrez, v1.52). Hoy frena con mate en 3 o menos fijo
      (`MATE_A_LA_VISTA`), no con el ajuste "Mate a la vista" (`MATE_VISTA()`):
      con "solo en 1", frena en un mate en 3 que después el análisis no te
      marca como omitido. Recomendación: que siga tu ajuste (pasarlo por
      `ctx`).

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
### La configuración (5-dic)

- [ ] ⏸ espera a Juan · **Un gancho que frene los heredocs que escriben
      archivos** (revisor de rumbo, 5-dic; causa D repetida en la v1.26,
      v1.27 y v1.31; vino de Prevenciones pendientes el 26-dic): un
      `PreToolUse` en `.claude/settings.json` que frene todo Bash que
      escriba un archivo desde un heredoc (`<<` con `>` o `tee`). Toca los
      permisos: lo aplica una sesión de día con Juan.

## Relleno

Lavados de cara, retoques, limpiezas e ideas. **De noche no pasan adelante
de la etapa en curso** (ver "Cómo entra lo nuevo"), salvo los [PC] de "La
compu, lo que quedó". **De día se hacen por tandas** (arriba, "Tandas"). El
revisor de rumbo los ordena y archiva los que pierden sentido.

### Retoques y lavados de cara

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

- [x] ~~**Posiciones: elegir la pieza al coronar** (v1.1). Hoy va siempre a
      dama. Una fila de cuatro piezas sobre la casilla, como lichess.~~ Hecho en la v1.68 (30-dic): una columna de cuatro sobre la casilla, con velo; tocar afuera cancela (la A de cuatro; traspaso, v1.68).
- [x] ~~**[PC] Posiciones con teclado** (revisor de UX, v1.1; desde la v1.65
      ← → navegan las jugadas, Inicio y Fin van a las puntas y Deshacer es
      Ctrl/Cmd+Z, con su `title`): Tab se saltea
      el tablero; el resto de la app se juega con teclado desde la v0.153.
      Y (revisor de UX, v1.38): Posiciones no tiene ningún atajo, ni
      Deshacer ni la Pista (en `gestos.js` las teclas solo atienden la hoja);
      §1.12 pide atajo para lo que se hace seguido, y que se vea. ¿Qué teclas
      (Deshacer, Pista, Otra vez) sin pisar las de la Partida, y dónde se
      muestran (el título al pasar el mouse, la ayuda con `?`)?~~ Hecho en la v1.69 (31-dic): Tab llega al tablero, las flechas mueven un cursor y Enter toca; P pide la Pista; `?` abre "Cómo se juega" bajado hasta sus atajos, y un renglón bajo el tablero con el foco (la A con la D, de cuatro; traspaso, v1.69).
- [x] ~~**Arrastrar piezas en Posiciones y en Armar**:
  - **Posiciones: arrastrar la pieza** (v1.1). Hoy es tocar y tocar; el
        arrastre de la Partida está atado a `#tablero`.
  - **Arrastrar piezas al armar una posición** (revisor de UX, v1.4),
        como en lichess: arrastrar para mover, soltar afuera para sacar, y de
        la paleta al tablero. Hoy mover una pieza son tres toques. Juan quiso
        el arrastre en la Partida porque "se siente como un tablero de
        verdad".~~ Hecho en la v1.70 (1-ene): las dos mitades, con el arrastre de la Partida compartido (`arrastrarEn`) y una pieza en el aire suelta; en Armar se muda, se saca soltando afuera y se arrastra de la paleta (traspaso, v1.70).
- [ ] **[celu] La tarjeta del final de Posiciones vive de 40 px** (revisor
      de UX, v1.32; desde la v1.37 la partida es hija y no lleva la barra
      de abajo, así que hay ~60 px más, pero la pregunta sigue): se apila debajo de tres filas (jugadas, Deshacer y
      Analizar, Copiar para el profe) y a 760 le sobran ~40 px hasta la
      barra de abajo; cualquier dato nuevo del final la tira debajo. (v1.64:
      Abandonar lo pateó sin empeorarlo, la tarjeta ocupa el alto que ya
      tenía su renglón; con la partida terminada Pista y Nota siguen
      viéndose prendidas, va a la misma pregunta.) Al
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
      Y en la v1.58, Rival y Rating y la caja de Maia (con variantes, pero
      sobre la pantalla como estaba).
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
      Y (v1.58, se aceptó): a 760, el alto del celu de Juan, la hoja de
      Nueva partida se baja adentro; con Abandonar y el reloj por sumarse,
      se decide acá.
- [x] ~~**[celu] «Mueven» de Armar con pastillas** (revisor de UX,
      v1.19): en la compu ya va así lo segundo; lo primero espera porque
      cambiar el HTML mueve el celu. Una sola forma en los dos anchos.
      **El orden, hecho en la v1.36** (con Mis posiciones, que tocaba la
      hoja igual): queda "Mueven" de Armar con pastillas en el celu.~~ Hecho en la v1.67 y la v1.67.1 (29-dic): no con pastillas sino con los dos botones de «Jugaste con» de Aprender, en el celu y en la compu (la C de cuatro; traspaso, v1.67).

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
      cuerpo del panel: se decide junto, que es la misma columna. Con reloj
      (v1.66) los dos relojes ocupan arriba y abajo de la planilla; sin
      reloj sigue igual.

- [ ] **[PC] Las tres mejores todavía se corren con una explicación de dos
      renglones** (revisor de rumbo, 19-dic: su tercera dirección, la
      variante como el mismo veredicto en otro estado, es la pregunta de
      «[PC] Lavado de cara (revisor, v0.171)», que espera a Juan: las
      variantes no la deciden de costado) (lo marcó `quietoAlEncadenar` al estrenarse, 3-dic; el
      revisor de UX ya lo había visto en la v1.22): a 1366 la lista baja
      18 px entre el segundo y el tercer toque. Que la tarjeta de la
      variante reserve lo que pida el texto más largo, o que lo que crece
      quede debajo de la lista. (9-dic, `largos.mjs`: sigue en la v1.42, a
      1366 y a 1920, `#altLista div.alt` de [857,242] a [857,260]; ver qué
      cambia de alto arriba, el título "En lugar de…" en dos renglones o la
      cabecera. Va contra "nada hace saltar lo fijo mientras uno encadena".)
      **12-dic: reservar no alcanza, es un lavado con variantes.** Se probó
      (v1.46.1, frenada por el revisor de UX y no subida): que las dos
      tarjetas guarden lo mismo deja quieta la lista, pero el veredicto queda
      con un renglón vacío que nunca se llena (`encajarExplicacion` recorta a
      `--rExp`) y se ve en todas las jugadas. La causa es de forma: la
      variante tiene un renglón que el veredicto no tiene (`#pSub`, cuyo
      "pierde 10.33" además repite el cuadrito Pérdida de abajo; lo nuevo es
      solo "en la partida Qh5+ pierde 4.66"), y se parte en tres piezas
      (tarjeta punteada, cuadritos sueltos y la lista con el borde del
      veredicto) mientras el veredicto es una sola. La pregunta del
      rediseño: cómo tienen las dos los mismos renglones para que la lista
      no se mueva sin reservar nada. Direcciones: la comparación con lo
      jugado adentro de un valor (el cuadrito Pérdida, o la fila de la
      jugada de la partida en la lista); lo que crece debajo de la lista,
      con la lista pegada al título; la variante como el mismo veredicto en
      otro estado. No pisar (§2): "La tarjeta que no cambia de alto" y "Las
      tres mejores son las que había en lugar de la jugada que se mira".
      3 o 4 variantes, en la tanda de día "La Partida, segunda vuelta" (salió de las noches por dos salteos); hasta entonces queda el
      salto de 18 (pasa una vez; el hueco se vería siempre).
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
      **Variantes del 21-dic (noche), solo compu, no aplicadas**: A hoy; B
      abajo a la derecha; C arriba; D colgada del botón. Medidas en partida,
      posición, aprender, inicio y mes a 1000, 1280, 1366 y 1920: C tapa el
      tablero de Posición y Aprender, D se sale de la columna y en el Mes
      tapa la tabla (y "Esperá…" lo dispara una fila, no un botón). El
      revisor eligió B con ancho al texto (344 a 480), pero con el aviso más
      largo ("La app todavía está arrancando…", 465 px) B cae sobre las
      últimas filas de la planilla de 1000 a 1366: en la Partida, abajo a la
      derecha es la planilla. Falta una variante que no tape ni los
      controles ni la planilla (¿arriba de la tarjeta, dentro de la columna
      de la derecha? ¿el renglón de estado de la cabecera?), medida con el
      texto más largo y con acción. La mitad del celu sigue sin variantes.
      **Segunda tanda, 23-dic (noche), ninguna, no aplicada**: A hoy, B
      abajo a la derecha, E arriba a la derecha, G abajo a la izquierda,
      en la Partida, Aprender y Posiciones a 1000, 1280, 1366×768,
      1366×657 y 1920. Ninguna esquina sirve: cada una tapa en alguna
      pantalla el botón que dispara el aviso (B, `#posAnalizar` y
      `#posProfe` a 1366, que dicen "tocá de nuevo"; E, el botón de copiar
      para el profe en la Partida). Lo que propone el revisor para una sesión de
      día: **la D corregida**, el aviso colgado del disparador, adentro de
      su columna y con su ancho, del lado que tiene lugar, sin tapar nunca
      el tablero ni el disparador; lo que no tiene ancla (el arranque), la
      B alineada a la columna principal. Medido por pantalla con su aviso
      más largo de verdad ("La app todavía está arrancando" sale solo en
      el inicio y sin acción), y en el Mes con el aviso de una fila.
      Cambia la regla de `DISENO.md` §1 ("al pie de la ventana"): se
      propone, no se aplicó de noche. Sale de la lista de las noches
      (dos tandas sin forma): queda para la tanda de día.
      **Desde el 24-dic `mirar` dispara cada aviso desde su botón**
      (`AVISOS_DE_BOTON` de `tira.mjs`) **y con su texto más largo**, y
      suma lo que la medida vieja no veía, también en el celu: la fila
      del inicio que queda abajo de todo (386 a 1920, con "Esperá que
      termine la otra" y el aviso de una variante) y la de Mis posiciones
      ("No se pudo abrir esa posición") quedan a menos de 8 px de su
      aviso; y con el aviso más largo de cada pantalla, `#posArmar` en la
      hoja de Nueva partida y `.ayuda` en una sección del Mes. Lo que se
      decida tiene que dar la línea `aviso encima:` vacía.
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
- [ ] **[PC] Posiciones y Armar a 999, la columna del celu centrada**
      (`tramosDeAncho` de `mirar`, 11-dic; ya estaba): de 700 a 999 las dos
      pantallas son la columna del celu en el medio, con 261 a 300 px vacíos
      a cada lado (26 a 30 % del ancho útil, §1.12), mientras la Partida a
      ese ancho sí usa el costado. Es una ventana angosta de notebook o una
      tableta acostada. Decidir con variantes si ese tramo toma la
      disposición de la compu (tablero y panel) o una propia; va con "[PC]
      La columna de Posiciones, vacía mientras se juega".
- [ ] **Las notas de Posiciones en la tarjeta de la Partida** (revisor de
      rumbo, 12-dic; lo que la v1.45 dejó para "Las notas para el profe" (v1.46), que no lo trajo):
      al analizar una partida dictada, la nota de cada jugada a la vista en
      la Partida. Forma nueva: variantes.

- [ ] **"Se te escapó el triunfo"** (revisor de ajedrez, v1.51): el mismo
      mecanismo de "acá se te fue" (`seTeFue`) para las tablas que venían
      de ganadas: "ganada" en +3 o más y el final entre −1 y +1. No entró
      en la v1.51 porque mezclar los dos casos le cambia el sentido a la
      marca. Se toma como cualquier Relleno; si Juan dice que no usa la de las
      perdidas, se archiva.

- [ ] **El ataque doble que el rival tiene después de la jugada**
      (revisor de ajedrez, v1.51): 8...Qxg5 en una partida de prueba dice
      "Tu peón de c7 queda sin defender", y lo que pasa es Nxc7+, jaque y
      torre de a8. Falta una frase para el doble que la jugada le deja al
      rival.

- [ ] **El profe no sabe dónde frenó el momento crítico** (revisor de UX,
      v1.52). El texto de Copiar para el profe no dice en qué jugadas frenó
      la app (`POS.criticos`), ni si Juan dejó nota ahí o movió sin
      escribir: es justo lo que el profe quiere mirar. Criterio con el
      revisor de ajedrez (cómo se dice, una línea por momento).
- [ ] **A prueba: adiviná la jugada** (del Explorador de aperturas; revisor de
      rumbo, 19-dic: es una idea, no un pedido de Juan). Desde una apertura, Juan adivina la
      respuesta más jugada en cada paso. Se cuenta con captura y Juan dice si
      lo usa.
- [ ] **Aprender: lo básico que falta** (v1.55, repaso contra "Lo básico
      de cualquier app de ajedrez"): copiar la posición (FEN) o abrirla en
      Posiciones para jugarla, y que recargar deje la línea en la que
      estabas (va con "Actualizar lleva siempre al inicio" (v1.64.1 y v1.66.2),
      de Arreglos).
- [ ] **¿Las partidas con ventaja cuentan en el Mes y en el inicio?**
      (revisor de ajedrez, v1.55). El explorador saca las partidas que no
      arrancan de la inicial (`initial_setup` distinto o `[SetUp "1"]`,
      `partidaExpl`); el Mes y la precisión del inicio las cuentan, por
      decisión de `varianteRara` ("odds chess es ajedrez normal desde una
      posición"). Juan tiene una (2021, sin torre ni caballo). Verificar
      corriendo las tablas con ella y decidir si van aparte, como en el
      explorador.
- [x] ~~**[PC] Aprender: la mitad de abajo del panel, vacía con pocas filas**
      (revisor de UX, v1.55): a 1366 quedan ~130 px y más en el final de
      una rama. No llenarla con cualquier cosa: la va a ocupar la columna
      de la gente; si ese ítem tarda, qué tiene que estar a la vista en el
      panel de una pantalla de estudio.~~ Resuelto por la columna de la gente (v1.60) y el renglón de dónde te equivocás (v1.61): medido el 27-dic en `ancho-1366-aprender` y `-seva`, el panel llega al pie del tablero (las notas terminan a la altura de las coordenadas). Sin cambios.


- [ ] **El detalle de en qué jugada te equivocás, al tocar el renglón**
      (revisor de UX, v1.61). La D de las variantes (una tablita Jugada /
      Partidas / Con, con todas las jugadas donde cayó el primer error) como
      lo que aparece al tocar el renglón del resumen de Aprender, igual que
      Juan pidió el detalle del porcentaje (22-dic). Y, del revisor de
      ajedrez, "¿esta jugada que tocaste fue la mala?" al bajar por una fila
      (lo que se pierde al contar desde acá). Forma nueva, con variantes.

- [ ] **El explorador salta al bajar por una jugada que solo juega la
      gente** (v1.61, midiendo la prevención de "la tabla al bajar por la
      línea"; ya estaba desde la v1.60). En una posición sin partidas tuyas
      el resumen de arriba ("Desde acá sacaste…", la barra y su leyenda)
      no está, y la tabla sube unos 80 px bajo el dedo (632 → 552 a 412):
      `pintarExpl` deja `#explRes` vacío con `a.total` en 0. Que esa zona
      no cambie de forma según la jugada (§2, "lo fijo queda fijo"): con
      variantes (el resumen en esqueleto quieto con "Ninguna partida tuya
      pasó por acá", o el subtítulo); y sumar esa posición a la medida de
      `mirar`.

- [ ] **El Mes salta 30 px mientras se analiza, con la máquina cargada**
      (`mirar`, 24-dic; ya estaba): en una corrida con otro proceso pesado
      al lado, "quieto, el mes, mientras se analiza solo" dio 22 tandas de
      cambios y 21 OJO (las secciones, la lista y los títulos de las tablas
      bajan 30 px: algo de arriba crece a mitad del análisis); con la
      máquina libre, 3 tandas y 0. En el A54 el análisis es lento como en
      la corrida cargada. Encontrar qué renglón de arriba aparece a mitad
      (`pintarMes`, `src/mes-pintar.js`) y que su lugar no cambie; y que
      `mirar` lo mida también con la CPU frenada (CDP
      `Emulation.setCPUThrottlingRate`).
- [ ] **El Mes vacío** (revisor de UX, v1.62.1; ya estaba). Cuando no entra
      ninguna partida pesa el andamio del Mes lleno: "Cómo terminaron"
      abierta y en blanco (~45 px), cinco plegables de "Jugada por jugada"
      que se abren a nada, "Cómo se leen estos números" vacío, y "Partida
      por partida · 1 partida, 85 de precisión" debajo de "no entra en los
      números", que se lee como contradicción; el porqué (`#capMes`) es un
      renglón gris chico, y en la compu la columna derecha son títulos sin
      nada. ¿Qué es lo único que importa en un Mes sin números? Con
      variantes: el porqué como mensaje principal, las secciones vacías
      escondidas y la lista como lo único con datos (`pintarMes`,
      `src/mes-pintar.js`). Desde el 1-ene `npm run mirar` lo arma solo
      (`pruebas/vacio.mjs`: capturas `mes-vacio` y `ancho-mes-vacio`), y la
      medida "abierto vacío" grita en las dos hasta que se lave: tiene que
      quedar en {} Grita también "aviso encima" (`.ayuda` a 412): un aviso de
      prueba taparía la ayuda de una sección vacía.
- [ ] **Con `linea` sola, que la gente siga cuando la línea termina**
      (revisor de ajedrez, v1.62): hoy `jugadaDeGente`
      (`src/posicion.js`) no juega sin `apertura` y el rival sigue por su
      cuenta; con `apertura` la gente sí sigue. Con su renglón
      (`textoGente`, hoy devuelve el del libro: "Se terminó la línea…; el
      motor juega por su cuenta") y `PROFE.md`.
- [ ] **La gente sin link: un control en "Cómo se juega"** (v1.62): hoy
      `gente=si` solo llega en un link del profe. Si Juan quiere practicar
      contra la gente desde Nueva partida, es forma nueva (variantes en la
      hoja `#hojaPos`), con `datosSigue` y Copiar para el profe.
- [ ] **[PC] Mis posiciones a 1920, una tira de tableritos arriba y el
      resto vacío** (revisor de UX, v1.63). Con 5 filas son tableritos de
      64 arriba de todo y tres cuartos de pantalla sin nada. Una posición
      se reconoce por cómo se ve: ¿en la compu la lista va como tarjetas
      con el tablero de protagonista (~160 de lado, el título abajo)?
      Forma nueva, con variantes; va con "Mis posiciones: filas que no se
      distinguen".
- [ ] **El esqueleto de la tabla de Aprender no tiene el alto de lo que
      llega** (`mirar`, 25-dic; no se sabe desde cuándo): `explTabla` pasa
      de 277 a 326 al llegar las filas, así que lo de abajo salta 49 px.
      El esqueleto, con el alto de las filas que van a llegar.

- [ ] **[PC] "Editar" de Mis posiciones pasa a decir "Listo" en la
      compu** (lo vio `mirar` el 26-dic, con la pasada nueva que prende los
      modos en la compu; v1.63). A 1366 y 1920 el arnés marca un "Listo" de
      hoja de celu adentro de lo que se abre (§1.12): en la compu los
      cambios se aplican solos y "Listo" es el cierre de las hojas del
      celu. Decidir con el revisor de UX si en la compu el modo se apaga con
      otro rótulo (o con el mismo "Editar" marcado) o si la medida tiene que
      dejar pasar un botón de modo, y escribir lo legal al lado de la medida.

- [ ] **Ofrecer tablas en Posiciones** (v1.64, la otra mitad de
      "Terminar" de lo básico de `NORTE.md`; Abandonar entró solo). Contra
      el motor no hay una persona que acepte: haría falta un criterio (por
      ejemplo, que acepte si la evaluación está entre −0,5 y +0,5 o la
      posición es de tablas teóricas), con el revisor de ajedrez, y un lugar
      al lado de Abandonar. Contra Maia podría aceptar según su rating.
      Antes de construir, decir si hace falta: en lichess contra el motor
      no se ofrecen tablas.

- [ ] **[PC] Dos pies de ‹ › para dos planillas** (revisor de UX, v1.65).
      Al pie de la planilla de la Partida van botones con borde a todo el
      ancho; al pie de la de Posiciones (`#posTiraFila`, navegar), pastillas
      de 56×32 sin borde, centradas. Cada uno medido, pero la misma función
      se ve distinta según la pantalla: ¿cuál es el pie de una planilla en
      la compu, y lo comparten las dos? Con variantes.

- [ ] **[PC] El final de Posiciones pasa a dos renglones en el panel**
      (revisor de UX, v1.66; ya estaba): a 1000 y a 1366 "Perdiste" con su
      subtítulo largo ("Se te acabó el tiempo", "Abandonaste en la jugada
      23") se parte porque "Otra vez" le come el ancho en 335, y a 1000
      esos 28 px son los que le faltan a la planilla. ¿El desenlace en un
      renglón con el botón debajo, o al costado? Con variantes.
- [ ] **[PC] El aviso tapa las letras del tablero de Posiciones a 1366**
      (revisor de UX, v1.66; ya estaba): "Empezaste de cero" es opaco y cae
      de 700 a 743 sobre unas coordenadas que llegan a 705. Confirmar fuera
      de una maqueta; lo que va encima del tablero no lo pisa (va con
      "Nada tapa al tablero ni a lo fijo", Prevenciones pendientes).

- [ ] **[PC] El panel de Posiciones, después de las sumas** (revisor de
      UX, v1.66): ya son 9 filas de grilla, y cada cosa nueva (Abandonar,
      Copiar para el profe, los dos relojes) le saca alto a la planilla, lo
      único que estira; a 1000 con reloj y la Nota abierta el panel ya
      crece debajo del tablero. ¿Qué tiene que estar siempre a la vista
      mientras se juega y qué puede ir a un menú o aparecer en su momento
      (Copiar para el profe y Analizar se usan al terminar)? Con variantes;
      va con "Lavado de cara: la partida de Posiciones después de las
      sumas" (Lo que ya estaba).
- [ ] **El aviso «Sin micrófono» tapa Abandonar en el celu** (revisor de
      UX, v1.66; ya estaba): a 412 cae sobre el renglón de Abandonar con la
      Nota abierta, y en la compu sobre la parte de abajo del tablero (va
      con "Nada tapa al tablero ni a lo fijo").
- [ ] **El momento crítico, la gente y Maia gastan reloj fuera del tope del
      motor** (revisor de ajedrez, v1.66): el tope ya descuenta lo que pasó
      desde que le tocó, pero el momento crítico (a 12, MultiPV 2), la
      gente por la red y Maia no se acotan. Medirlo en el celu en 3+2.

- [ ] **La elección de color tiene dos caras en el celu** (revisor de UX,
      v1.67; ya estaba). "Jugás con" de la hoja de Posiciones es un select
      y "Jugaste con" de Aprender y "Mueven" de Armar son dos botones
      (`.explSeg`, `.armSeg`). ¿Una elección de dos opciones se ve igual en
      toda la app, o una hoja donde todo es select es el caso legal? Con
      variantes sobre la hoja. Va con su prevención (Prevenciones
      pendientes: "La misma elección, la misma cara").
- [ ] **El color no elegido se ve como un botón de acción** (revisor de
      UX, v1.67; ya estaba en Aprender). En `.explSeg` y `.armSeg` la
      opción no elegida lleva el mismo `--elevada` sin borde que Vaciar e
      Inicial, 12 px abajo: un conmutador y una acción se ven iguales.
      Probar borde `--borde-campo` en la no elegida (vale para las dos
      pantallas). Va con su prevención ("La misma elección, la misma cara").
- [ ] **[PC] El panel de Armar a 1366, ~300 px vacíos bajo «Mueven»**
      (revisor de UX, v1.67; ya estaba, la v1.19 lo aceptó como cuerpo del
      panel). ¿Qué ocupa el lugar que sobra: una paleta más grande, o las
      acciones pegadas a lo que usan? Con variantes; va con "[PC]
      Posiciones y Armar de 1000 a ~1280 desperdician el alto". Y desde
      la v1.70 (revisor de UX): ahora que la paleta es de donde se
      arrastra, sus piezas a un sexto de una casilla no se leen como
      "piezas para agarrar"; una variante son piezas de repuesto pegadas al
      tablero, del tamaño de una casilla, como las filas del editor de
      lichess, que además llenan el hueco.
- [ ] **Recargar vuelve a analizar sola la última partida que paraste**
      (lo vio el mono, 29-dic, semilla 126466; no se repite con la misma
      semilla, y ya había saltado en la v1.12). `SOLAS_PARADAS`
      (`src/inicio.js`) vive en memoria: al recargar, `intentarSola` vuelve
      a largar la que Juan había parado. Y la regla "recargar pierde" del
      mono mira "quieto" solo por Parar escondido. Verificar la hipótesis
      con una prueba que pare la sola y recargue; si es eso, guardar las
      paradas (con la partida) y que la regla espere a la sola.
- [ ] **Sin micrófono, la caja de la Nota solo se cierra jugando** (lo vio
      `mirar`, 29-dic; ya estaba). Sin dictado, "Nota" abre un campo para
      escribir y tocarla otra vez solo le devuelve el foco
      (`$("posNota").onclick`, `src/posicion.js`): si Juan la abrió sin
      querer, queda abierta hasta la próxima jugada. Que tocarla con la
      caja vacía la cierre (como "Parar" sin haber dicho nada), o decir por
      qué no.

- [ ] **La variante también elige la pieza al coronar** (revisor de UX,
      v1.68). En la Partida, probar una jugada corona siempre a dama:
      `src/variante.js` filtra `!x.promotion || x.promotion === "q"` en los
      dos toques (sin prueba abierta y con ella). Con la columna de
      Posiciones (`dibujarCorona` y `teclaCorona`, `src/posicion.js`), que
      habría que mudar al tablero para que la usen los dos. Ahí el tablero
      puede no estar girado: negras que coronan en la fila 1 abajo, la
      columna sube (`dibujarCorona` ya lo calcula, sin dibujar): ese estado
      se dibuja cuando se haga. Y el arrastre de la Partida abre la columna
      donde se suelta.

### Limpieza de código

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
- [ ] **Partir `src/posicion.js`** (revisor de código, 16-dic: en la
      semana pasó de 89 KB a 118 KB, ~32.000 tokens; hacen falta dos
      cortes). MIS POSICIONES, LA PARTIDA EN CURSO y ARMAR (~23 KB) a
      `mis-posiciones.js`, y todo lo del profe (de "ANALIZAR LO JUGADO" a
      "COPIAR, CON LO QUE DIJO EL MOTOR": `pgnDePos`, `textoProfe`,
      `textoProfePartida`, `textoProfundidad`, el botón `posProfe`, ~25 KB)
      a `profe.js`; `ORDEN`: `posicion.js`, `profe.js`,
      `mis-posiciones.js`. Actualizar el mapa del §3 y los `tomar(...)` de
      `analisis.test.mjs`. Verificación: `npm run juntar` y `index.html`
      idéntico al byte, `npm test` verde.
- [ ] **Un solo armado de "la pieza que queda a tiro"** en
      `partesDeLaExplicacion`: el árbol destapa / a tiro / sin defender (y
      "sigue comible") está tres veces, y la cuenta `valeMec` también, ya
      con listas distintas. Dos funciones chicas (`fraseDeAmenazada`,
      `valorDelMecanismo`). Verificación: `npm run frases` sin diferencias.
- [ ] **Un tablero por posición en `observarJugada`**: arma cuatro veces
      el de después y unas siete el de antes, y al rival lo llama de tres
      maneras. Verificación: `npm run frases` sin diferencias.

Del revisor de código, 16-dic (zona 5, `motor.js`, y la semana de la v1.43 a la v1.49):
- [ ] **La prueba "el barrido no toca el motor" no cuida el motor**
      (`pruebas/analisis.test.mjs`, sobre `barrerCache` de `src/mes.js`): la
      lista de nombres prohibidos tiene `"grupo"`, el nombre viejo del
      conjunto de motores (hoy `pool`). Con `await pool.asegurar(1, 2, 16)`
      metido en `barrerCache`, `npm test` sigue verde. Cambiar a `"pool."` y
      `".analizar("`. Prevención contra la causa: un paso de
      `estaticos.mjs` que, para toda lista de nombres que una prueba exige
      que NO aparezcan, pida que cada nombre exista en algún lado de
      `index.html` (una guardia que apunta a un nombre que no existe está
      muerta). Verificación: con el arreglo, la misma mutación da rojo.
- [ ] **Un solo armado de lo que devuelve `analizarPartida`** (`src/motor.js`,
      las salidas de la caché, de `avisar` y la normal, y el `RP` de
      `analizarElegida` en `src/inicio.js`): la lista `cab, jugadas, fens,
      cadencia, tiempos, quedan, reloj` está copiada en cinco lugares (la
      v1.48 sumó `quedan` en los cinco). Sacando `quedan` de la salida de la
      caché, o la línea que repone `revs`, `npm test` sigue verde y el texto
      para el profe de una partida abierta desde la caché perdería "me
      quedaban 8,7 s". Guardar una vez lo de `prepararPartida` y repartirlo
      (`{ ...prep, filas, … }`); `MODO()` en lugar de los dos
      `$("modo").value`. Verificación: `npm test` y capturas del celu
      iguales al byte, abriendo dos veces la partida con reloj.
- [ ] **Una prueba de "cuánto me quedaba" leído de un PGN de verdad**
      (`relojesDe` en `src/analisis-evaluacion.js`): las pruebas de la v1.48
      pasan `quedan` escrito a mano; borrando `quedan[i] = restan`, `npm
      test` sigue verde. Sobre `pruebas/partida-reloj.pgn`: la primera de
      cada lado con el reloj entero, una del medio igual a su `%clk`, y una
      sin `%clk` en null. Verificación: la misma mutación da rojo.
- [ ] **Restos chicos en `motor.js`**: `sanDeLaMejor` repite a `sanDeUci`
      con otras salidas al fallar (su único uso, en `pintarRevision`, pasa a
      `sanDeUci(fenDeLaJugada(IDX), f.mejor) || f.mejor`); `const log` no lo
      llama nadie; el comentario de `pintarExplicacion` sobre `tocable` habla
      de una forma del dial que se fue en la v0.160; recortar el relato de
      "EL AVISO DE UN TOQUE FLOTA ABAJO" y de la barra que se escondía. ~1.000
      tokens por lectura. Verificación: `npm test` y `npm run frases` sin
      diferencias.

- [ ] **Sacar los respaldos muertos de "Todo lo analizado"** (revisor de
      código, 23-dic). En `src/mes-pintar.js`, `deTodoBruto` lleva
      `TODO.cadencias || …`, `TODO.relojes || …`, `TODO.desenlaces || …` y
      `TODO.mesesDe || null`, y `datosDeTablas` cae a `TODO.meses` sin
      `mesesDe`: `TODO` solo lo arma `barrerCache` y siempre trae los cinco.
      Si un día no devuelve `mesesDe`, el respaldo vuelve callado al error
      de la v1.60.1 con `npm test` en verde (ninguna prueba lo mira, y la de
      la v1.60.1 mira `origenCorto` y no `origenLargo`). Y la cadencia de
      una partida se lee de dos maneras (`pintarLista` con
      `leerCadencia(r.cab)` de respaldo, `delMesBruto` sin él). Borrar los
      respaldos, un solo lector, y una prueba estática: cada arreglo
      declarado en `barrerCache` está en su `return` y en `deTodoBruto`, sin
      `||` (causa F). `npm test`, capturas iguales al byte, `mono -- --n 3`.
- [ ] **Comentarios despegados y uno que miente en las tablas** (revisor
      de código, 23-dic). `tablas.js` es 57 % comentario. El de "CÓMO
      TERMINÓ LA PARTIDA" (de `comoTermino`) está sobre
      `pintarCabPartida`; el de "La fila que cierra la tira" (de
      `cierreDeLaTira`) sobre `tiempoCorto`; el de "De qué lado jugaba el
      usuario" (de `ladoEnJuego`) sobre `partidaExpl`, y dice que
      `ladoDelUsuario` mira el PGN, al revés del código desde la v1.56.1
      (causa G); "un mecanismo contra su propia tasa base" suelto sobre
      `textoDesglose`, que nombra un `textoOrigen` que ya no existe; tres
      encabezados apilados en `origenCorto` (`mes-pintar.js`). Resumir a
      una línea con su referencia "Antes de la v0.46…" (`censoCadencias`)
      y el "NO lleva DEF_MALA" doble de `tablaReparto`; el porqué de Wilson
      y del reparto sin mínimo se quedan. Diff solo de comentarios.
- [ ] **Las filas de Mecanismos se arman dos veces** (revisor de código,
      23-dic). `pintarDetalle` (`src/mes-pintar.js`) llama dos veces a
      `contraste(todas, f => f.colgada, "Dejé comible la pieza que moví")` y a
      `tasa(trasMala)`, para la tabla y para el titular, con los nombres a
      mano en los dos: armarlas una vez y pasarlas a los dos. Capturas
      iguales al byte.
- [ ] **Sacar los dibujos de las piezas a un pedazo propio** (revisor de
      código, 30-dic; causa E). `PIEZAS` y `LADO_PIEZA` de `src/tablero.js`
      (11,4 KB en un renglón, unos 4.500 tokens que nadie lee y la trampa
      que avisa `CLAUDE.md`) a un `src/piezas.js` sumado a `ORDEN` de
      `juntar.mjs` justo antes de `tablero.js`. `index.html` tiene que salir
      igual al byte (`cmp`); actualizar el mapa del §3 y los "23 pedazos"
      de `CLAUDE.md`.
- [ ] **Borrar la forma «una por renglón» de la lista de jugadas** (revisor
      de código, 30-dic; causa E). Desde la v0.160 queda solo la planilla,
      y siguen `FORMAS_JUGADAS`, `FORMA_JUGADAS` y `formaJugadas`
      (`src/tablero.js`), la rama `else` de unos 12 renglones en
      `pintarRevision` (`src/revision.js`), la clase `solaTira` con su regla
      en `estilos-compu.css`, y la prueba "el dial de las jugadas tiene las
      dos formas y el apagado", que fija lo que no puede pasar (y el
      `includes` de `varEnLista`). Unos 60 renglones; `npm test` con las dos
      pruebas fijando la planilla, capturas iguales al byte.
- [ ] **Que el corte de la compu se diga en un solo lugar** (revisor de
      código, 30-dic; causa D). `CORTE_ANCHO` y `AJ_COMPU` (`src/tablero.js`)
      son la misma pregunta, y `"(min-width: 1000px)"` está copiado a mano
      en `src/inicio.js` (`buscarAperturas`), `src/posicion.js`
      (`NOTA_EN_PLANILLA`, `CAMINO_POS`) y `src/motor.js` (`barraFija`).
      `AJ_COMPU = () => matchMedia(CORTE_ANCHO).matches`, los demás desde
      `CORTE_ANCHO`, y una prueba estática: `min-width: 1000px` en el JS de
      `src/` solo en su definición.
- [ ] **Que una sola función diga a qué profundidad se mira la Partida**
      (revisor de código, 30-dic; causa D). `R.profBase || +$("prof").value
      || 16` está cinco veces (`claveAlt` y `pedirAlternativas` en
      `src/tablero.js`, `textoPrueba` en `src/revision.js`, `src/variante.js`,
      y `pintarResumen` en `src/mes.js` sin el `|| 16`); en las tres mejores
      la llave de la caché y la profundidad del cálculo salen de copias
      distintas. Una `profDeLaPartida()` y la prueba estática "solo la dueña
      lee `R.profBase`". `npm test` y `npm run frases` sin diferencias; si
      cambia un valor, con el revisor de ajedrez.
- [ ] **Comentarios viejos en el tablero** (revisor de código, 30-dic;
      causa G). En `src/tablero.js`: el párrafo de las marcas del usuario
      que dice que "LA PUNTA" las distingue (desde la v0.101 las distingue
      el color), a borrar; "EL INTERRUPTOR DE DÓNDE VA LA EXPLICACIÓN
      VIVIÓ…" y "LAS ZONAS DE TOQUE DE LOS GALONES SE FUERON EN LA v0.66…",
      a una línea con su referencia (el segundo conserva el criterio: el
      toque sobre una pieza no tiene otro camino); el "tiene que quedar
      DESPUÉS de TEMAS" a arriba de `iniciarTema`, y el de "`prueba` es lo
      que agrega la v0.65" a `dibujar`. El del dial de `FORMAS_PRUEBA` no
      se toca (espera a Juan). Diff solo de comentarios.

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
- [ ] **En una mala sin "Había", lo que tiene el rival antes que el rumbo**
      (revisor de ajedrez, pasada del 20-dic sobre MewoneX): en 17 de 89
      malas la tarjeta solo dice "La posición pasa de A a B. La mejor era
      X", que repite la categoría. Así salió "acá se te fue" en 35...b6 sin
      nombrar Rd7, que es lo que pasa. Si no hay pérdida armada ni "Había",
      "El rival tiene X" va antes que el rumbo (`partesDeLaExplicacion`).

- [ ] **La ayuda del margen da un ejemplo con otro formato y dice algo
      falso** (revisor de código, 23-dic). `AYUDA_RANGO` (`src/tablas.js`)
      explica con "14.3% (5–35)" y la tabla muestra "14 % (5–35)" desde la
      v0.158; y dice que el 14.3 "es apenas el centro", cuando el rango de
      Wilson no se centra en lo observado (3 de 21: centro ~20). Reescribirla
      con el ejemplo sacado de `textoPct`, y una prueba de que el ejemplo es
      `textoPct` de sus k y n (hoy la prueba exige la palabra "centro"; causa
      G). Con los revisores de ajedrez y de UX.

- [ ] **«En cambio,» delante de un aviso** (revisor de ajedrez, pasada del
      27-dic). `enCambio` (`partesDeLaExplicacion`) lo pone delante de todo
      `esLogro`, y `menor` está adentro: "La mejor era Qd3. En cambio, al
      rival le quedan 2 jugadas: ojo con el ahogado" (7 veces), "En cambio,
      pierde el enroque largo" (12.Ke2), "En cambio, el peón de c4 queda
      aislado". Recomendado: en una mala, los `menor` que avisan o empeoran
      van sin "En cambio". Con su regla en `frases-motor`.
- [ ] **Un Grave que no dice qué se pierde** (revisor de ajedrez, 27-dic;
      amplía "En una mala sin «Había», lo que tiene el rival antes que el
      rumbo"). `8/8/5r2/3p4/pk1K4/5Bp1/6P1/8 w - - 0 49` 49.Ke5: "Había Bxd5…
      En cambio, ataca la torre de f6 con el rey", y viene Rxf3 y el peón
      corona. En una mala, "El rival tiene X" va antes que los logros. Y de
      la misma pasada, un OJO falso de `frases-motor`: la regla "un logro de
      la pieza que el rival se come" marca la clavada con "…pero puede
      comerse a la que clava" (42.Kg1 en `8/8/p4p2/1p6/6P1/P7/1kr2K1R/8 w - - 2 42`);
      tiene que dejar pasar `comeAlQue`.

- [ ] **"Toma la columna abierta" con la columna tapada por piezas
      propias** (revisor de ajedrez, v1.68.1; ya estaba). En 23...Rxe2
      (`2b1k3/p4np1/1q6/1N2bp2/P2p4/6P1/1P1BP1r1/1K1R3R b - - 1 23`) el
      alfil propio está en e5; en 34.Rb7 (`r7/2R2b2/4pk1p/6p1/1KB5/p6P/P4PP1/4R3 w - - 8 34`),
      el rey en b4. Ciertas por definición (sin peones), pero la torre no
      recorre la columna. Decirla solo si ve al menos dos casillas libres
      por ella (`observarJugada`, `src/analisis-posicion.js`), mirando
      `npm run frases -- --frase "columna abierta"`; un caso de unidad con
      una pieza propia delante (causa B).
- [ ] **"La torre" del logro, cuando la mejor también es de torre** (revisor
      de UX, v1.68.1). "La mejor era Ra1. En cambio, la torre entra en la
      séptima" se lee como la de Ra1. Cuando la mejor mueve una pieza del
      mismo tipo que el logro, el logro va con "tu"; grepear en `src/`
      dónde se arma cada frase de logro que nombra la pieza con artículo.
- [ ] **"Queda aislado" nunca nombra a los peones que la captura deja
      atrás** (revisor de ajedrez, v1.70.1; ya estaba). `observarJugada`
      (`src/analisis-posicion.js`) mira solo el peón que movió ("los demás
      ya lo estaban"), y una captura de peón cambia de columna: 24...bxa4
      bxa4 deja aislado a6 y 12...exd4 Qxd4 deja aislado d7 (verificado con
      chess.js). Desde la v1.70.1 esas tarjetas ya no dicen nada de la
      estructura. Mirar también el vecino de la columna de salida; prueba
      de unidad con una captura que deja aislado al vecino, y en `frases`
      los aislados contra una cuenta independiente de todos los peones
      propios.

### Que se sienta bien (la vieja etapa 3: animaciones)

- [ ] El tablero sigue al dedo al deslizar. Va solo, en el celu de Juan: es
      un gesto continuo, convive con el arrastre de piezas, y una captura no
      dice cómo se siente (el halo de la v0.169, `DISENO.md`).
- [ ] Las hojas de Posiciones suben (nivel y color, Nueva partida;
      `verHojaPos`). La de Ajustes del celu ya no es hoja desde la v1.27
      (va debajo del tablero); la de la compu espera con el menú de Ajustes
      ⏸. (Lo de la tarjeta que cambia de alto pasó a la etapa 1 como lavado
      de cara, v0.148: no es animarlo, es que el tablero no se mueva.)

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
- [ ] **Los links «Antes de» también en el texto de Posiciones** (revisor
      de ajedrez, v1.47): el de la Partida trae un link a la posición de
      antes de cada momento crítico; el de Posiciones (`textoProfe`), no.
      Que los dos digan lo mismo, y `PROFE.md` en un solo lugar.
- [ ] **El porcentaje del explorador con pocas partidas** (revisor de
      ajedrez, v1.59): el 96 % de las filas de Juan (4976 de 5185) son de
      una partida y dicen "100 %" o "0 %" al lado de filas de 14 con
      "61 %". Juan eligió el porcentaje para comparar filas, o sea como una
      tasa, y §5.2 pide margen siempre. Forma nueva, con variantes: el rango
      de Wilson tenue como en el Mes ("61 % (36–82)"), solo en el título y
      el resumen, o las filas de una partida aparte.
- [ ] **A 1920, prender Nota en Posiciones no cambia la captura**
      (`capturasRepetidas`, 22-dic; ya estaba): en la pasada de botones
      prendibles de `mirar`, `ancho-1920-posicion-posNota` sale idéntica
      al byte a `ancho-1920-posicion` (a 1366 no). O la caja de la nota
      cae fuera de la ventana a 1080 de alto, o el toque no llega. Mirar
      cuál: si es la app, a Arreglos; si es el arnés, que espere la caja.
- [ ] **El explorador pasado el tope, con tiempos perdidos** (revisor de
      ajedrez, v1.60; ya estaba en parte). Desde que lo tuyo se cuenta por
      posición, un camino con jugadas de ida y vuelta (`Nf3 Nc6 Ng1 Nb8`…)
      llega a 24 medias jugadas y una partida que llegó ahí antes sigue
      dando fila, así que se puede bajar más hondo que el tope. Y el renglón
      de la gente dice "menos de 20 partidas" cuando puede ser que el
      archivo no mira tan hondo (llega a la jugada 12). Que `finGente`
      distinga los dos casos con el largo del camino, y ver si `irExpl`
      tiene que cortar en el tope.
- [ ] **[PC] Con `?`, el menú de Posiciones corta el grupo de arriba**
      (revisor de UX, v1.69). `?` abre "Cómo se juega" bajado hasta "Atajos
      de teclado" (`#posAtajos`, desde el `keydown` de `gestos.js`); a
      1366×768 el menú no puede bajar tanto y arriba quedan las pastillas de
      "Variedad" sin su rótulo. Que baje hasta el comienzo de un grupo y no
      a la mitad, sin cortar la lista de atajos abajo.
