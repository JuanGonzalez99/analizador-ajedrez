# Hoja de ruta · lo hecho

Archivo de `HOJA-DE-RUTA.md`. **No se lee cada noche**: se consulta cuando
hace falta saber cómo se llegó a algo. Lo mudó acá el reordenamiento del
20-nov-2026 y, desde ahí, el revisor de rumbo de los sábados.

---

## Desde el reordenamiento (20-nov-2026)

Lo que el revisor de rumbo mudó los sábados, tal cual estaba en la hoja.

### Mudado el 2-ene (revisor de rumbo)

#### Arreglos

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
- [x] ~~**La frase de pérdida nombra una pieza que al rival no le conviene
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
      posición de comer lo nombrado.~~ Hecho en la v1.68.1 (30-dic) lo que era falso: se calla si ni la primera ni la segunda del motor comen ahí. Lo de fondo pasó a Relleno ("La frase de pérdida, de fondo", rumbo 2-ene).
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

#### Etapa 4 · Posiciones, y el puente con el profe — primer módulo nuevo · etapa en curso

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

#### Retoques y lavados de cara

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
- [x] ~~**[celu] «Mueven» de Armar con pastillas** (revisor de UX,
      v1.19): en la compu ya va así lo segundo; lo primero espera porque
      cambiar el HTML mueve el celu. Una sola forma en los dos anchos.
      **El orden, hecho en la v1.36** (con Mis posiciones, que tocaba la
      hoja igual): queda "Mueven" de Armar con pastillas en el celu.~~ Hecho en la v1.67 y la v1.67.1 (29-dic): no con pastillas sino con los dos botones de «Jugaste con» de Aprender, en el celu y en la compu (la C de cuatro; traspaso, v1.67).
- [x] ~~**[PC] Aprender: la mitad de abajo del panel, vacía con pocas filas**
      (revisor de UX, v1.55): a 1366 quedan ~130 px y más en el final de
      una rama. No llenarla con cualquier cosa: la va a ocupar la columna
      de la gente; si ese ítem tarda, qué tiene que estar a la vista en el
      panel de una pantalla de estudio.~~ Resuelto por la columna de la gente (v1.60) y el renglón de dónde te equivocás (v1.61): medido el 27-dic en `ancho-1366-aprender` y `-seva`, el panel llega al pie del tablero (las notas terminan a la altura de las coordenadas). Sin cambios.

#### Archivado de Retoques

- [ ] **Ofrecer tablas en Posiciones** (v1.64, la otra mitad de
      "Terminar" de lo básico de `NORTE.md`; Abandonar entró solo). Contra
      el motor no hay una persona que acepte: haría falta un criterio (por
      ejemplo, que acepte si la evaluación está entre −0,5 y +0,5 o la
      posición es de tablas teóricas), con el revisor de ajedrez, y un lugar
      al lado de Abandonar. Contra Maia podría aceptar según su rating.
      Antes de construir, decir si hace falta: en lichess contra el motor
      no se ofrecen tablas.
      Archivado (rumbo, 2-ene): contra el motor y contra Maia no hay una persona que acepte, lichess no ofrece tablas contra la máquina y Abandonar ya cubre "Terminar" de lo básico (NORTE.md). Posiciones no lo necesita; va al traspaso como "por qué este módulo no lo necesita".

### Mudado el 26-dic (revisor de rumbo)

#### Arreglos

- [x] ~~**De qué lado jugás sale de dos fuentes** (revisor de ajedrez, v1.31;
      ya estaba). La fila usa `ladoEnJuego` sobre los nombres del JSON de
      chess.com (`r.meta`) y los números `ladoDelUsuario` sobre White/Black
      del PGN (`r.cab`). Con JSON "juan" y PGN "juanviejo" la fila dice
      "jugaste con blancas", Precisión dice "analizada" y la partida no entra
      en los números (verificado con node). Que difieran de verdad (un cambio
      de nombre) no se pudo verificar sin la API. Una sola fuente, y la
      prueba que pide la regla de `revisor-ajedrez.md` ("un dato que sale dos
      veces se prueba donde los dos difieren"): JSON y PGN con nombres
      distintos, y la fila y los números diciendo lo mismo.~~ Hecho en la v1.56.1 (20-dic): manda el JSON (traspaso, v1.56.1).
- [x] ~~**"de N meses" cuenta meses sin partidas de la cadencia elegida**
      (revisor de ajedrez, v1.31; leve, ya estaba): en "Todo lo analizado",
      `mesesConDatos` de `barrerCache` se cuenta antes del filtro de
      cadencia, así que con 10 min elegido puede nombrar meses donde no hay
      ninguna de 10 min. Desde la v1.31 es lo único técnico a la vista arriba
      de los cuadros: contarlo después de filtrar (un mes por partida, en
      paralelo a `cadencias`).~~ Hecho en la v1.60.1 (22-dic): los meses salen de las partidas elegidas (traspaso, v1.60.1).
- [x] ~~**"Ninguna de estas partidas es de ese usuario." cuando todas son
      asistidas** (revisor de ajedrez, v1.31; leve, ya estaba): el aviso del
      Mes vacío lo dice también si lo que hay son partidas con asistencia
      (o, desde la v1.31, sin jugadas tuyas). Que diga lo que pasó, con las
      palabras del desglose de "afuera". **Y con partidas por correspondencia**
      (revisor de código, 23-dic): sin cadencia (`TimeControl` "1/259200")
      `elegidasDeCadencia` devuelve el censo vacío y `pintarMes` cae en la
      misma frase, con la lista de abajo mostrando esas partidas, el
      selector de cadencia del mes anterior y sin "partidas afuera"; pasa
      también a mitad del análisis de cualquier mes si las primeras son de
      correspondencia. Contra la suposición: la rama de vacío supone una
      sola causa y hay cuatro (asistidas, sin jugadas tuyas, sin cadencia
      comparable, nada a esa profundidad). Una función pura que diga por
      qué quedó vacío, con las palabras de `origenLargo`, el selector
      pintado también ahí, y una prueba con la tabla de las cuatro.~~ Hecho en la v1.62.1 (24-dic): `porQueVacio` (traspaso, v1.62.1).

#### Etapa 4 · Posiciones, y el puente con el profe — primer módulo nuevo · etapa en curso

- [x] ~~**La partida contra el motor sobrevive a salir** (Juan, 9-dic:
      *"si salís no se guarda"*). Hasta la v1.49 "Seguís jugando" vivía solo
      en memoria (`POS`, `src/posicion.js`), y cerrar la pestaña, recargar
      o que Android matara Chrome borraba la partida; desde ahí se guarda
      una sola. Guardar la partida en curso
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
      borra (deslizar la fila, un "⋯" en la fila, un modo editar). (Lo
      mínimo se hizo en la v1.49: una sola guardada con sus notas, en
      `localStorage.posEnCurso`; esto parte de ahí. Con la app instalada,
      abrirla desde el ícono después de que Android la mató va al inicio y
      la partida queda en "Seguís jugando": si Juan prefiere que abra
      derecho en la partida, va acá.)~~ Hecho en la v1.63 (25-dic): cada posición guarda su partida a medias en su fila, y "Editar" las borra con Deshacer (la C de cuatro; traspaso, v1.63). Queda, si Juan lo pide: abrir derecho en la partida desde el ícono de la app instalada.

#### Retoques y lavados de cara

- [x] ~~**La jugada elegida y las pendientes, por debajo de 4,5** (v1.56,
      la medida `textoSinContraste`). La elegida (`.jg.sel`) va sobre un
      fondo del 20 % de su propio color y queda en 3,5 a 3,9 (Kxh7 3,49,
      Qh5+ 3,84 en la partida falsa), en negrita de 12,5-14 px. Las
      pendientes (`.jg.pend`) van con `opacity: .4` sobre `--tenue`.
      Arreglarlo cambia cómo se marca "estás acá" y se cruza con el hover
      de la planilla (que enciende el texto): que el revisor de UX elija
      entre bajar el fondo, pasar la jugada elegida a `--texto` con el
      símbolo en su color, o escribir la excepción con su porqué.
      Primera de Relleno (revisor de UX, v1.56): en el celu es la jugada
      que más se lee. Se mide con los `--ct-` de la v1.56.~~ Hecho en la v1.57 (21-dic): la jugada en `--texto`, el fondo al 10 % y las pendientes en `--rival` (traspaso, v1.57).
- [x] ~~**El texto de las jugadas por debajo de 4,5** (pasada de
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
      horizontal y la animación se apaga con "reducir movimiento".~~ Hecho en la v1.56 (20-dic): el rival con `--rival` y las cuatro con `--ct-` (traspaso, v1.56). Lo que quedó, en "La jugada elegida y las pendientes, por debajo de 4,5" (hecho en la v1.57).
- [x] ~~**[PC] El Resumen deja ver 92 px de un nombre largo a 1000** (lo
      marcó la pasada de nombres de 25 letras, 3-dic): por debajo de la
      vara de 110 del rival. Con el Resumen repartido de la v1.24 deja 96.~~ Hecho en la v1.55.1 (19-dic): la columna de las categorías cede a 100 entre 1000 y 1099; cada nombre deja ver 112.
- [x] ~~**[PC] La planilla con reloj scrollea de costado a 1000** (lo
      marcó la medida nueva de `largos.mjs`, v1.24, "scrollea de costado";
      ya estaba): sus columnas fijas miden 368 y el panel, 340, así que
      quedan 21 px escondidos con una barra de costado. Causa C: ninguna
      medida miraba las cajas con `overflow` que esconden algo.~~ Hecho en la v1.55.1 (19-dic): las columnas de las jugadas ceden (`minmax`) cuando el panel no llega.
- [x] ~~**El Resumen del celu scrollea de costado con nombres largos** (lo
      marcó la misma medida, v1.24; ya estaba): a 386 la tabla mide 483 en
      358.~~ Hecho en la v1.55.1 (19-dic): el nombre corta con "…" a 112, como en la compu.
- [x] ~~**[PC] La fila marcada se corre 3 px en la tabla del inicio**
      (revisor de UX, v1.44; ya estaba): `.lista > div.sel` (`estilos.css`)
      pone `border-left: 3px` y `padding-left: 9px`, que en la tabla de la
      compu no descuenta el borde del relleno de la fila: el rival queda en
      x≈124 contra 121 en las otras. Desde la v1.44 se ve más seguido (la
      última partida analizada sola queda marcada). En `estilos-compu.css`,
      el relleno izquierdo de `.sel` igual al de la fila menos 3.~~ Hecho en la v1.63.2 (25-dic): el relleno de la marcada descuenta el borde (traspaso, v1.63.2).

### Mudado el 24-dic (la noche, al cerrar la etapa)

#### Explorador de aperturas (pedido de Juan, 8-dic) · cerrada el 24-dic

Juan, 8-dic, sobre la pestaña Explore de mychesscoach.app (el nombre y el
ECO, el tablero con flechas a las respuestas más jugadas, y una fila por
jugada con cuánto se juega y la barra blancas / tablas / negras, de partidas
de jugadores de 1000 a 1800): *"me copa esto de las aperturas, creo que es
una forma útil y sencilla de aprenderlas. de hecho, cuando planteé lo de que
el motor juegue una apertura predeterminada, apuntaba un poco a esto"*. La
apertura del motor desde el link (v1.34) sigue el libro; lo que faltaba es
qué juega la gente de su nivel.

- [x] ~~**La pantalla, con tus partidas primero**. Tocar una jugada baja un
      nivel; arriba el nombre de la apertura (de `aperturas.json`). Mientras
      los números de la gente esperan la red (el ítem de abajo), cada fila
      sale de las partidas de Juan que la app ya baja de chess.com: cuántas
      veces se jugó y los puntos (las tablas como ½, nunca mezclados con el
      porcentaje de victorias). La columna de la gente se suma después sin
      rehacer la forma. Forma nueva: variantes, celu y compu, y una que la
      haga entrada de Lecciones. Con esto Juan ya lo usa: se cuenta con
      captura (revisor de rumbo, 19-dic: el primer ítem quedó trabado por la
      red).~~ Hecho en la v1.55 (19-dic): el módulo
      Aprender, con el explorador de tus partidas (traspaso, v1.55).
- [x] ~~**De dónde salen los números**: un archivo propio, armado de la base
      pública de lichess (el explorador en vivo pide cuenta).~~ Hecho el
      22-dic, sin versión (la app todavía no lo usa): `gente.json`, un millón
      de partidas de 800 a 1400, 42.665 posiciones, 987 KB comprimido
      (traspaso, "El archivo de la gente").
- [x] ~~**Tus partidas al lado de la gente**: con los números de la gente, lo
      de Juan y lo de la gente en la misma fila, y en qué jugada se le suele
      ir la evaluación en esa apertura. Los números están en `gente.json`;
      se leen con `claveGente` y `leerGente` (`gente/clave.mjs`, que pasan a
      `src/`). Se baja al entrar a Aprender, no al abrir la app (casi 1 MB).
      Entre las variantes, qué dice la pantalla cuando la gente se termina:
      a la jugada 6 llega el 30 % de las partidas de Juan, a la 8 el 3 %.
      **La primera mitad, hecha en la v1.60** (22-dic): lo tuyo y lo de la
      gente en la misma fila (la B de cuatro, dos grupos), y lo que dice
      cuando la gente se termina o no baja (traspaso, v1.60). **Falta** en
      qué jugada se le suele ir la evaluación en esa apertura: sale de las
      evaluaciones guardadas de sus partidas (la caché del análisis), así
      que solo de las analizadas; forma nueva, con variantes.~~ Hecho en la v1.60 (22-dic) y la v1.61 (23-dic): en qué jugada te
      equivocás, un renglón en el resumen de "desde acá" (traspaso, v1.61).
- [x] ~~**El motor juega lo que juega la gente**. En Posiciones, la apertura
      del link puede seguir las frecuencias en vez del libro, para practicar
      contra las respuestas que se va a cruzar. Criterio con el revisor de
      ajedrez (cuánto azar, hasta qué jugada); va también en `PROFE.md`.~~
      Hecho en la v1.62 (24-dic): `gente=si` en el link (traspaso, v1.62).

### Mudado el 21-dic (de día, al cerrar la etapa)

#### Un rival que juegue como una persona (pedido de Juan, 21-dic) · cerrada el 21-dic

Juan, 21-dic: *"me gustaría usarla para decir lo que pienso mientras juego,
pero me choca mucho que no juegue como humano. los errores que comete no son
realistas"*. Hoy le manda al profe audios de cómo pensó la partida y después
el análisis de la app, y no la usa para nada más: es lo que lo traería de
vuelta, y por eso va antes que el Explorador (que ese día además esperaba la red).
Stockfish con el nivel bajado juega perfecto y cada tanto regala algo que
nadie regalaría. **Maia-3** (CSSLab, Toronto; AGPL-3.0) predice qué jugaría
una persona de cada rating de lichess, de 600 a 2600, y corre en el
navegador. Juan la jugó a 600 en maiachess.com: *"me pareció bastante
razonable"*.

- [x] ~~**La prueba en
      el celu**: `prueba-maia.html`, con dos versiones, la chica (5M, 11 MB)
      y la oficial de maiachess.com (46 MB). Medido en la compu, un hilo, 59
      posiciones: 33 ms por jugada contra 106; misma primera jugada en 51 de
      59 a 600 y 50 de 59 a 1500, y el reparto entero coincide en un 86 a
      88 %. **En el A54** (21-dic, una partida con cada una a 600, ganó las
      dos): la chica arranca en 2,2 s y tarda 83 ms por jugada (222 la peor);
      la oficial, 1,8 s y 259 ms (315). Ninguna traba la pantalla (23 ms).
      **Recomendada: la chica.** Con las dos partidas pasadas por Stockfish y
      por las dos versiones, los errores tienen casi la misma probabilidad en
      una que en la otra, y casi todos eran de las jugadas más probables a
      ese rating. Al cerrar se borran la página y la versión que no quede.~~ Hecha
      el 21-dic (Juan: *"dale, metela"*): quedó la chica.
- [x] ~~**Maia como rival en
      Posiciones**. Se elige un rating en vez del nivel 1 a 8, con la nota de
      cada jugada y el texto para el profe como están. Stockfish se queda
      para los links con objetivo (ganar o tablas): ahí hace falta un rival
      que se defienda bien. A decidir: cómo conviven los dos en la hoja de
      Posiciones y en el link (`nivel=`; va en `PROFE.md`), con variantes;
      la demora (que no conteste al instante) y el sorteo de la jugada, con
      el revisor de ajedrez (la prueba sortea según el reparto y corta la
      cola del 5 %); la bajada, una vez y con aviso; y la licencia a la
      vista.~~ Hecho en la v1.58 (21-dic; traspaso, v1.58).

### Mudado el 19-dic (revisor de rumbo)

De Arreglos:

- [x] ~~**Una daily dice "Pensó: sin reloj" y el PGN trae reloj** (revisor
      de ajedrez, v1.23.1; ya estaba): las daily de chess.com vienen con
      `[TimeControl "1/259200"]` y `%clk` en cada jugada, pero
      `leerCadencia` da null a propósito, así que `tieneReloj` da false.
      Un estado propio cuando hay `%clk` y la cadencia no se lee: "Pensó:
      diaria" (lo eligió el revisor); `"-"`, sin TimeControl con `%clk`,
      "40/7200:3600" o "0+1", "sin medir". La planilla sigue sin columna de
      tiempo. Cambia el literal de la prueba "con reloj es que el PGN trae
      %clk" (`analisis.test.mjs`). Leve: `[%clk ::]` pasa `HMS` y se lee
      como 0:00 (chess.com y lichess no lo generan).~~ Hecho en
      la v1.53 (18-dic): "diaria" con TimeControl 1/N, "sin medir" con otra
      cadencia que no se lee, y `[%clk ::]` ya no pasa.

De "Sueltos de los revisores":

- [x] ~~**Cuánto le quedaba en los momentos críticos**~~ (hecho en la
      v1.48: "Tardé 57 s, me quedaba 1 s.", con "Donde más pensé" arriba,
      propuesta del profe, y la profundidad del análisis en los dos textos)
      (revisor de ajedrez, v1.47): sumar "me quedaban N s" al "Tardé N s" del texto para el
      profe de la Partida. El `restan` ya estaba en `relojesDe`
      (`src/analisis-evaluacion.js`).

### Mudado el 18-dic (la noche, al cerrar la etapa)

La etapa entera, tal cual estaba en la hoja, al tachar su último ítem
(v1.52): la que sigue tiene que ser la primera después de Arreglos.

#### Pensar en voz alta (pedido de Juan, 8-dic) · cerrada el 18-dic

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

- [x] ~~**El momento crítico**. La app frena antes de que Juan mueva cuando
      hay algo que mirar: la mejor le saca mucho a la segunda. Pide que
      piense (y dicte) sin decir qué hay. Primero el criterio con el revisor
      de ajedrez: el umbral, cuántas veces por partida como mucho, y que no
      salte en las de libro ni con la partida ya decidida.~~ Hecho en la
      v1.52, a prueba (18-dic): la caja de la Nota se abre con "Momento
      crítico: ¿qué ves?" cuando hay una sola jugada que sirve o mate en 3.

### Mudado el 17-dic (la noche, al cerrar la etapa)

La etapa entera, tal cual estaba en la hoja, al tachar su último ítem
(v1.51): la que sigue tiene que ser la primera después de Arreglos.

#### El análisis después de jugar (pedido de Juan, 8-dic) · cerrada el 17-dic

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

- [x] ~~**Las notas para el profe**~~ (hecho en la v1.46: Copiar analiza antes y lleva cada nota con lo que dijo el motor, y los errores como momentos críticos; Analizar lleva las notas). "Copiar para el profe" lleva cada nota
      como comentario del PGN junto a lo que dijo el motor (la mejor y la
      evaluación), y marca los momentos críticos. `PROFE.md` explica cómo
      leerlas: vienen sin signos y con casillas mal oídas que la posición
      aclara, y lo que se busca es el patrón de pensamiento (qué no mira, en
      qué se apura), no la jugada suelta. Analizar lo jugado (`pgnDePos`)
      lleva las mismas notas en el PGN (lo que la v1.45 dejó para acá).
      Mostrarlas en la tarjeta de la Partida no es de este ítem: va al final
      de Relleno.
- [x] ~~**Copiar para el profe desde la Partida**~~ (hecho en la v1.47,
      13-dic, de día; pedido de Juan con una pregunta del profe): una
      partida de chess.com analizada se copia con sus momentos críticos,
      un link a la posición de antes de cada uno y el tiempo que pensó. En
      el celu al pie del Resumen; en la compu en la cabecera. Es la mitad
      de "Llevársela" de `NORTE.md` (el PGN pelado y el FEN sueltos no).
- [x] ~~**La partida en curso y sus notas sobreviven a salir (lo mínimo)**~~
      (hecho en la v1.49, 15-dic: se guarda en cada cambio y al tapar la
      app, con la nota a medio dictar; recargar o volver a Chrome la abre, y
      abrir la app a secas la deja en "Seguís jugando")
      (revisor de rumbo, 12-dic: la v1.45 dejó la nota sin guardar porque
      "va con «La partida contra el motor sobrevive a salir»", que está en
      la etapa 4, en pausa detrás de dos etapas; con lo que sigue, Juan va
      a dictar partidas enteras, y que Android mate Chrome a mitad se lleva
      todo). Guardar en `localStorage` la partida de "Seguís jugando" en
      cada jugada (arranque, jugadas, color, nivel, objetivo, las marcas de
      Deshacer y Pista, y `POS.notas`) y levantarla al abrir, en el
      "Seguís jugando" de Mis posiciones que ya existe. Una sola guardada;
      empezar otra la reemplaza, como hoy. Varias a medias y borrarlas
      siguen en "La partida contra el motor sobrevive a salir" (etapa 4),
      que parte de esto. Comportamiento, sin variantes (no suma lugar).
      Prueba de unidad con negras y con nota en la última jugada.
- [x] ~~**A prueba: jugar la mejor con un toque, y seguir la línea del
      motor**~~ (hecho en la v1.50, 16-dic, noche: el cuadrito Mejor juega
      la mejor en una variante, la flecha se prende con su botón al costado
      del tablero o en la barra de la compu, y "›" al final de la variante
      sigue la línea del motor; a prueba, Juan dice si lo usa). Tocar la jugada mejor la juega en una variante, y "siguiente"
      sigue la línea que esperaba el motor, de los dos lados (el `pv` ya
      viene en la salida). Hoy el cuadrito "Mejor" solo prende la flecha
      (`alternarMejor`, `src/gestos.js`). Se dibuja sobre la variante como
      está hoy, sin esperar a "La variante como modo" ni a "El cuadrito
      Mejor y la flecha verde en la variante" (los dos ⏸): si Juan elige
      ahí algo que lo cambia, se rehace con eso. A prueba: se cuenta con captura y Juan dice si lo usa.
- [x] ~~**A prueba: "acá se te fue"**~~ (hecho en la v1.51, 17-dic, noche:
      la perdida abre en la jugada donde dejó de estar bien, con un
      banderín sobre la curva, "· acá se te fue" en la tarjeta y "Se te
      fue en …" primero en el Resumen; la tira quedó sin marca, ver la
      entrada del traspaso; a prueba, Juan dice si lo usa). Marcar en la curva y en la tira la
      jugada donde la partida se dio vuelta y, si la perdió, abrirla ahí. El
      criterio, con el revisor de ajedrez antes de dibujar (no es la caída
      más grande si ya estaba perdida: es cuando dejó de estar bien). A
      prueba, como el anterior.

### Mudado el 12-dic (revisor de rumbo)

Tal cual estaba en la hoja.

#### Tandas (Juan, 2-dic) · para sesiones de día, y la lista de compu de las noches

- [x] ~~**Limpieza de código**~~ (hecha en la v1.32.1, 5-dic) (invisible: las capturas del celu y de la
      compu, iguales al byte): "Partir `src/revision.js`", "Recortar los
      comentarios de historia del CSS", "Limpieza de comentarios y restos
      (interno)", "Limpiezas del revisor de código (2-dic)".
- [x] ~~**Animaciones, primera mitad**~~ (hecha en la v1.33, 5-dic; Juan
      eligió la mitad: "el 1, hacela"): la pieza que se mueve, la tira que
      se centra y `prefers-reduced-motion` en todas, de "Que se sienta
      bien".

#### Arreglos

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
- [x] ~~**"La mejor era X, que se llevaba la dama" cuando la jugada también
      se la llevó**~~ (hecho en la v1.34, de yapa del de arriba: a secas, y sin repetir la que ya nombró la pérdida) (revisor de ajedrez, 6-dic; leve, ya estaba).
      `1r2r1k1/p5pp/2p2p2/3p4/P2P3b/1PRK3P/2P3P1/4Q3 b - - 0 25` 25...Rxe1
      ("La mejor era Bxe1, que se llevaba la dama"); igual 5.Qxd3 con cxd3.
      `queHacia` no mira `f.tomoConOtra` ni `f.comioIgual`: con cualquiera,
      "La mejor era Bxe1." a secas.

#### El análisis después de jugar (pedido de Juan, 8-dic) · etapa en curso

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

#### Etapa 4 · Posiciones, y el puente con el profe — primer módulo nuevo · en pausa desde el 8-dic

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

#### Etapa 7 · Análisis automático

- [x] ~~Probar que una acción de GitHub puede correr Stockfish y cuánto tarda
      una partida.~~ (hecho en la v1.18: el mismo wasm en Node, cifras idénticas)
- [x] ~~El formato de los resultados y que la app los lea en vez de analizar.~~ (hecho en la v1.18: cifrado en la rama datos, traerDeLaNube)

#### Mis posiciones (7-dic)

- [x] ~~**"Lograda" con Deshacer de por medio**~~ (hecho en la v1.36.2: Juan eligió la 2, "Lograda con Deshacer" y una limpia al mismo nivel la reemplaza) (revisor
      de ajedrez, v1.36.1). Hoy perder, deshacer y ganar da "Lograda" igual:
      para practicar sirve. ¿Se marca "Lograda con Deshacer", y una limpia
      después la reemplaza? Es lo que un profe querría saber; es criterio
      de Juan.

#### Retoques y lavados de cara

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
- [x] ~~**[PC] En pestañas, con las tres mejores y la ventana baja, la
      planilla se pasa del tablero**~~ (hecho en la v1.33.2: el piso de la lista, de 300 a 174; era de cuando las tres mejores vivían en la lista) (revisor de UX, v1.24; lo marca la
      medida nueva de `largos.mjs`): 45 a 1366×720, 8 a 1366×760 y a
      1600×760 (el `min-height` de 300). Va con la de arriba: qué cede
      cuando el alto no da.
- [x] **La noche lee la hoja de ruta entera y pesa un quinto** (hecho el 8-dic: `npm run hoja`) (medido
      con `uso.mjs` la noche del 8-dic: releer `HOJA-DE-RUTA.md` fue el 21 %
      de ~6 M, más que cualquier otra cosa; se lee al arrancar, ~30k tokens, y
      queda en cada paso). Que `TAREA-NOCTURNA.md` pida leer solo lo que
      decide el trabajo (el Estado, las Perillas, la etapa en curso, Arreglos
      y la lista de compu) y grepear Relleno por el nombre cuando haga falta;
      `npm test` podría imprimir esas secciones juntas.
- [x] **[celu] La hoja de Nueva partida en dos lenguajes** (revisor de UX,
      v1.36.1; **resuelto por la v1.37**: la lista se mudó a la entrada del
      módulo y la hoja quedó con los tres botones): tres botones rellenos de 44 arriba y una lista de filas
      transparentes abajo. Se lee bien, pero en la compu las tres ya son
      filas: ¿también en el celu, para que la hoja sea una lista con dos
      grupos? Con variantes.

#### Limpieza de código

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

#### Que se sienta bien (la vieja etapa 3: animaciones)

- [x] ~~La pieza que se mueve al pasar de jugada~~ (hecho en la v1.33:
      `moverPiezas` en `tablero.js`, en la Partida, la variante y
      Posiciones, también la jugada de Juan).
- [x] ~~La tira se centra con movimiento~~ (hecho en la v1.33: `moverTira`
      en `interfaz.js`).
- [x] ~~`prefers-reduced-motion` en todas~~ (v1.33: las de CSS ya lo
      tenían desde la v0.104; las de JS, la pieza y la tira, preguntan con
      `sinMovimiento`).

#### Sueltos de los revisores (25 al 28-nov)

- [x] ~~**Partir `src/revision.js`**~~ (hecho en la v1.32.1: `gestos.js`, con el Resumen subido a `revision.js`) (revisor de código, 25-nov; el 2-dic ya pasa los ~25.000 tokens, arriba del umbral de ~20.000): es el
      pedazo más grande (~20.000 tokens) y casi la mitad de abajo son gestos y
      teclado (desde el arrastre hasta las teclas): un `gestos.js` aparte, sumado a `ORDEN`. Interno, armado
      idéntico al byte.

### Mudado el 5-dic (revisor de rumbo)

Tal cual estaba en la hoja.

#### Velocidad del análisis (Juan, 1-dic) · en una sesión en la compu de Juan, no de noche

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

#### La compu, hecha para la compu (Juan, 27-nov) · etapa en curso, antes de seguir con Posiciones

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

#### Tandas (Juan, 2-dic) · para sesiones de día, y la lista de compu de las noches (tachados)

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

#### Arreglos (tachados)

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
- [x] ~~**[PC] La tarjeta crece entre 1000 y ~1045 de ancho**~~ (hecho en la v1.30, con el arreglo del celu que pidió Juan: `encajarExplicacion` saca la última frase si no entra, medido en la tarjeta a cualquier ancho; y la medida de `mirar` en `largos.mjs`) (revisor de
      UX, v1.21; ya estaba). Ahí la columna de la compu le deja al texto de
      la tarjeta 312 a 327 px, menos que el celu más angosto (330 a 386), y
      algunas frases ocupan tres renglones en "media" (8 a 1000, 1 a 1040):
      la tarjeta crece 18 px y `#jugadas` salta al pasar jugadas. Desde 1050
      no pasa. Que esa columna le dé al texto 330 px como mínimo, o que lo
      reservado (`--rExp`) salga del ancho que de verdad tiene la tarjeta.
      Con la medida de `mirar` de "Lo reservado en renglones" (pendiente de
      `APRENDIZAJES.md`).

#### Etapa 4 · Posiciones, y el puente con el profe — primer módulo nuevo (tachados)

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

#### La tarjeta cuenta ideas (pedido de Juan, 15-nov) · después de Posiciones (tachados)

- [x] ~~**El criterio, con el revisor de ajedrez**~~ (hecho el 4-dic, sin
      código: `TRASPASO.md` §4quindecies, "La tarjeta cuenta ideas: el
      criterio"; con un aporte del profe y casos de la partida de Juan del
      3-dic, verificados con chess.js y el motor. El revisor de ajedrez se
      cortó a los 26 min sin firmar; Juan eligió seguir. Los pasos de abajo
      sí van con revisor.)

#### Retoques y lavados de cara (tachados)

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
- [x] ~~**[PC] La versión cambia de lugar entre Posiciones y Armar**~~ (hecho en la v1.22, tanda de la Partida en la compu: en toda pantalla de la compu va al pie del riel)
      (revisor de UX, v1.19): centrada bajo el tablero en una, a la
      izquierda en la otra; con el tablero ahora en el mismo lugar, es lo
      único que salta. Que vaya igual en las dos.
- [x] ~~**[PC] La lista del Mes scrollea de costado a 1000**~~ (hecho en la v1.31, tanda del Mes: el resumen cede hasta 356 antes que la lista) (la misma
      medida, v1.24; ya estaba): `#mesLista` mide 501 en 448, **también con
      nombres normales** (medido el 4-dic; el revisor de UX la vio cortada,
      sin "Fecha" a la vista). A 1100 ya entra (548 en 548).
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

#### La tarjeta y las tablas (revisor de ajedrez) (tachados)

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

#### Sueltos de los revisores (25 al 28-nov) (tachados)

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
- [x] ~~**[celu] Ajustes de la Partida tapa el tablero**~~ (hecho en la v1.27: la hoja arranca 8 debajo del tablero, se baja adentro y sin velo) (lo atrapó `mirar`
      la primera noche que midió toda hoja y no solo las de Posiciones,
      29-nov): a 412×745 la hoja que abre la tuerca empieza 333 px arriba
      del borde de abajo del tablero, así que el tema y las piezas se
      eligen casi sin verlos. En Posiciones la regla es "la hoja no tapa ni
      pega al tablero" (revisor, v1.2). Línea `hojas sobre el tablero:` de
      `mirar`. Pide forma (una hoja más corta, o con lo que cambia el
      tablero arriba), con variantes; el celu no se toca a ciegas.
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
- [x] ~~**[PC] Al probar la primera de las tres mejores, la lista baja 21 px**~~ (hecho en la v1.22, tanda de la Partida en la compu: la tarjeta de la variante mide lo mismo; si la explicación probada pide dos renglones, crece uno)
      (revisor de UX, v1.20; leve, ya estaba): `#altLista` pasa de y 248 a
      269 al entrar en la variante probada, y después no se mueve más.
      Desde la v1.20 la fila entera se toca, así que un segundo clic sin
      mover el mouse cae en la fila de arriba y prueba otra jugada. Que lo
      que aparece arriba al entrar en la variante tenga su lugar reservado,
      o que aparezca debajo de la lista.

### Mudado el 28-nov (revisor de rumbo)

## Para cerrar la etapa 1 · v1.0

La identidad visual está hecha y aplicada en toda la app (56 ítems, en
`HOJA-DE-RUTA-HECHO.md`). Antes de cerrarla, Juan pidió terminar los errores
de lo que dice la app y los retoques que quedaban (20-nov). Quedan tres ítems y el cierre (lo demás salió en la v0.177 y la v0.178);
cuenta estimada: 2 o 3 noches. **Si un lavado de acá termina dos tandas con
el revisor en "ninguna", se tacha "sin cambio, ver Relleno" y lo que se
intentó va al final de Relleno: no frena la v1.0.** Lo que se levante mientras
tanto va a Arreglos o a Relleno, **no acá**.

- [x] ~~**[PC] Lavado de cara: cómo termina la lista de jugadas cuando no
      entra entera**~~ (hecho en la v0.179: un fundido de 32 abajo) (revisor, v0.149; ya estaba). A 1600×900 la lista se
      corta a mitad de una fila contra el borde de abajo (asoma la 14). Variantes:
      cortar en una fila completa, un fundido, una sombra que diga "hay más".
- [x] ~~**[PC] Lavado de cara: la caja vacía de las tres mejores debajo de la
      curva**~~ (hecho en la v0.180: sin caja, el revisor eligió entre cuatro) (Juan, 17-nov, sobre la v0.150; revisor, v0.151). Sin pedirlas
      son ~115 px de tarjeta con un rótulo y un botón suelto: se lee como un
      hueco. **No se calculan solas** (Juan: *"dudo que uno quiera ver las 3
      mejores de cada movimiento"*; lo tentaba solo el cuadro vacío).
      Variantes: las tres filas en tenue en vez del botón suelto (la del
      revisor), una caja que solo reserva el alto sin borde, y otra cosa de la
      jugada mientras no se piden. Sin que la lista ni "‹ ›" salten. Con variantes.
- [x] ~~**Tres retoques chicos, sin variantes**~~ (hechos en la v0.182, v0.182.1 y v0.182.2) (una versión para el celu y otra
      para la compu, como siempre: PC en commits separados):
  - [x] ~~**Retoque: cómo empieza y termina la tira de la variante en "la
        lista abajo"**~~ (hecho en la v0.182) (revisor, v0.160; celu). Junto a "‹" asoma un pedazo
        cortado de la jugada anterior y la elegida queda pegada a "›". Ya
        estaba, pero ahora es la forma que Juan usa.
  - [x] ~~**[PC] El orden de Tab en la Partida**~~ (hecho en la v0.182.1) (revisor, v0.153). Salta por
        la pantalla: volver (arriba) → tuerca → Girar (abajo de todo) → "Ver
        las tres mejores" → lista → "›" → cuadrito Mejor (arriba). Tendría que
        seguir el de lectura: volver, tuerca, Mejor, las tres mejores, lista,
        "‹ ›", Girar. Sin `tabindex` positivos; si hay que mover nodos que
        comparte el celu, cuidar la comparación byte a byte.
  - [x] ~~**[PC] El cuadrito "Mejor" corta "la juga…"**~~ (hecho en la v0.182.2) (revisor, v0.150; leve,
        ya estaba). Cuando la jugada fue la mejor, a 1000 de ancho el valor del
        cuadrito sale con puntos suspensivos. Una palabra cortada no se lee:
        un texto más corto ("esta") o que entre entero. Arreglo chico, sin
        variantes.
- [x] ~~**Cierre: v1.0.**~~ (hecho el 22-nov: el revisor no marcó errores; cinco retoques a Relleno) Cuando lo de arriba esté tachado: una pasada del
      revisor de UX sobre la app entera, celu y PC (como la de la v0.104),
      y lo que marque va a Relleno salvo que sea un error. La versión que
      sale esa noche es la **v1.0** (Juan lo decidió el 20-nov; es la única
      vez que la tarea de la noche sube el número mayor). En el resumen, con
      capturas de las cuatro pantallas.


### Arreglos tachados
- [x] ~~**La dama recién coronada que se pierde habla de un peón**~~ (hecho en
      la v0.178.4, con la subcoronación y la defendida que igual se pierde) (Juan,
      20-nov, sobre la v0.178). En `3r3k/2P5/8/8/8/8/8/6K1 w`, c8=Q (Rxc8 y
      no hay recaptura) dice "Tu peón queda comible en c8. Coronás: el peón
      vuelve como dama.": nombra un peón que ya no está y festeja una
      coronación que se pierde. Juan propuso "tu peón coronado": **"Tu peón
      coronado queda comible en c8."**, y sin la frase de "Coronás" cuando la
      pieza coronada cuelga o se pierde en el cambio. Revisor de ajedrez sí.
- [x] ~~**El cambio no ve las clavadas contra la dama**~~ (hecho en la v0.180.1) (revisor de ajedrez,
      v0.178; Juan lo pasó a Arreglos el 20-nov). `cambioEn` (y `quedaComible`,
      de antes) cuenta como buena una recaptura con una pieza clavada contra
      su propia dama: un peón de e6 que recaptura y deja la dama de e8 a tiro
      de la torre de e1. Hoy lo frena el corte de pérdida ≥ 0,5 del motor;
      primero buscar con chess.js un caso que llegue a la tarjeta, y que la
      recaptura que entrega la dama no cuente como recaptura. Si no aparece
      un caso que llegue a la tarjeta, se anota en §8 del traspaso y pasa a
      Relleno. Si entran juntos, va en la misma versión que el de abajo (los
      dos son `cambioEn`).
- [x] ~~**La cuenta del cambio no ve lo que deja la pieza que recaptura**~~ (hecho en la v1.0.2)
      (Juan, 20-nov, sobre la v0.178.1). `cambioEn` solo mira la casilla: en
      `r1b1k1nr/pppp1pQp/2n2q2/8/2B1P3/8/PPP2PPP/RNB1K2R w`, Bh6 Nxh6 da "pierdo
      el alfil", pero el caballo cuidaba la torre de h8 y sigue Qxh8+ (igual
      Bxf7+ Qxf7 Qxh8+). Mirar, después de cada recaptura, si quedó colgado lo
      que esa pieza defendía. Con esto hecho: volver a decir el caso sin nada
      del rival ("queda comible", que la v0.178.1 calló) y bajar el corte de
      dos peones a uno (medido en §6, v0.178.1: el corte casi no cambia nada).
      Revisor de ajedrez sí.
- [x] ~~**"Salva" exagera cuando la jugada solo defiende**~~ (hecho en la v1.0.4) (Juan, 20-nov,
      sobre la v0.178.1). Hoy toda pieza que deja de estar en peligro sin
      moverse sale "Salva tu X de Y, que estaba sin defender", aunque siga
      atacada y el rival pueda cambiarla (Bh6 en
      `r1b1k1nr/pppp1pQp/2n2q2/8/2B1P3/8/PPP2PPP/RNB1K2R w`: el alfil cuida la
      dama de g7, pero Qxg7 Bxg7 cambia damas). Distinguir por cómo se salva:
      si la pieza movida ahora cuida esa casilla, **"Defiende tu dama de g7,
      que estaba sola."**; si se interpuso, **"Tapa el ataque a tu dama de
      g7."**; si la pieza se fue, "Saca…" como hoy. Con "a tiro de" (atacada
      por algo que vale menos) la cola sigue siendo esa. Revisor de ajedrez sí.
- [x] ~~**"Se queda con la pareja de alfiles" a mitad de un cambio**~~ (hecho en la v1.0.6, también con el otro alfil colgado) (revisor
      de ajedrez, pasada del 22-nov sobre las partidas del repo). En
      `r1bqk2r/ppp1nppp/3p1b2/3P2B1/2B1R3/5N2/PP3PPP/R2Q2K1 b kq - 1 12`,
      Bxg5 lo dice, pero sigue Nxg5 y quedan uno y uno. `hayPareja` mira solo
      la posición de después: que no lo diga si el alfil que comió puede ser
      recapturado (o que mire después de `mejorRival`). Revisor de ajedrez sí.
- [x] ~~**"Queda sin defender" cuando nunca tuvo defensa**~~ (hecho en la v1.0.7, también con la clavada que se suelta) (revisor de
      ajedrez, 22-nov). En `r1bqk1nr/pppp1ppp/8/4n3/2BQP3/8/PPP2PPP/RNB1K2R b KQkq - 0 6`,
      Nc6 da "El peón de g7 queda sin defender": no tenía defensores antes
      ni después; lo nuevo es que el caballo destapó la dama (Qxg7). Si antes
      no tenía defensores: "Destapa el peón de g7: queda a tiro de la dama."
- [x] ~~**La grave que no nombra la dama que se pierde**~~ (hecho en la v1.2.2, también cuando la jugada cuelga algo más chico) (revisor de ajedrez,
      22-nov). En `1nbqkbnr/1pQpppp1/7r/7p/8/4P3/PPPP1PPP/RNB1KBNR w KQk - 1 5`,
      h4 (pérdida 10,4) dice "Había Qxb8, que se llevaba el caballo." y nada
      de la dama de c7, que sigue colgada (Qxc7). Si una pieza ya colgada
      sigue colgada y la pérdida es grande: "Tu dama sigue comible en c7."
      primero. Misma familia que el de la pareja: la tarjeta mira una sola
      posición y no lo que sigue.
- [x] ~~**"Queda comible" en un cambio parejo**~~ (hecho en la v1.2.3, también con la coronación que come) (revisor de ajedrez, 22-nov,
      ya estaba). En `r1b1k1nr/pppp1pQp/2n2q2/8/2B1P3/8/PPP2PPP/RNB1K2R w KQkq - 0 1`,
      Qxf6 (pérdida 0,81) dice "Tu dama queda comible en f6.", y es Qxf6
      Nxf6: un cambio de damas. `colgada` (`quedaComible`) no descuenta lo
      que la jugada comió: que exija que el cambio menos lo comido sea ≥ 1,
      con su prueba. Revisor de ajedrez sí.
- [x] ~~**"Atrapa la dama" con la pieza que atrapa comible**~~ (hecho en la v1.4.1) (revisor de
      ajedrez, 22-nov, ya estaba). En `r1bqk2r/pppp1ppp/2n5/8/2BPn3/2b2N2/PP3PPP/R1BQ1RK1 w kq - 0 9`,
      Bg5 dice "Atrapa la dama de d8: no tiene salida.", y Nxg5 se come el
      alfil. Que no se diga si se puede comer la pieza que atrapa (sin
      perder en el cambio), con su prueba. **Segundo caso** (revisor, v1.2.3):
      en `1nbqkbnr/1pQpppp1/7r/7p/8/4P3/PPPP1PPP/RNB1KBNR w KQk - 1 5`, Qxd8+
      dice "Atrapa el alfil de c8: no tiene salida." y Kxd8 es forzada: la
      dama que atrapa se la come el rey. Revisor de ajedrez sí.
- [x] ~~**"Se planta" a mitad de un cambio**~~ (hecho en la v1.5.1) (revisor de ajedrez, v1.0.6; ya
      estaba). En `r4rk1/pppbbppp/q4n2/4N3/8/3B4/PP3PPP/RNB1K2R w KQ - 0 1`,
      Nxd7 dice "El caballo de d7 se planta" y sigue Nfxd7. El `cuelga` de la
      tarjeta solo calla lo logrado si la pieza queda comible o pierde en el
      cambio, no en un cambio parejo. Mismo arreglo que la pareja
      (`seLaLlevan`), y mirar con `npm run frases -- --frase planta`.
      Revisor de ajedrez sí.
- [x] ~~**Con señal mala, Buscar no responde y no avisa**~~ (hecho en la v1.0.10) (revisor de UX,
      v1.0.9; ya estaba). Mientras el módulo carga (con mala señal, ~10 s) el
      campo y "Buscar" se ven listos, pero el manejador se engancha recién al
      arrancar: el toque no hace nada. Que el toque se guarde y corra al
      arrancar, o que el botón diga que carga; no volver a mostrar `#diag` en
      modo simple. Pasa por el revisor de UX.
- [x] ~~**La pieza chica que cuelga le gana a la dama que destapa**~~ (hecho en la v1.7.1, también con el cambio con recaptura) (revisor
      de ajedrez, v1.2.3; ya estaba). En `r3r1k1/p4ppp/8/8/8/4B3/4Q1PP/6K1 w - - 0 1`,
      Bxa7 (pierde 7,9) dice "Tu alfil queda comible en a7." y el motor
      juega Rxe2: la dama no tiene recaptura. Tendría que decir "Tu dama de
      e2 queda a tiro de una torre." Extender a `nuevas` el desempate que la
      v1.2.2 hizo para `siguen`: si `mejorRival` come una pieza que vale más
      que la que nombra la frase, va esa. Revisor de ajedrez sí.
- [x] ~~**Con señal mala, un cartel rojo de "el módulo no arrancó" falso que
      no se va**~~ (hecho en la v1.0.9; adelantado a los otros arreglos
      porque la prevención del mono pedía hacerlo junto con su regla) (revisor de código, 25-nov; ya estaba). Script clásico, el
      temporizador de 6 s (~1674–1686) y `mostrarError` (~1650). Si el módulo
      tarda más de 6 s (medido con Playwright: a 200 kbps arranca a los
      10,7 s), pide los tres archivos y llama a `mostrarError` aunque
      respondan 200: aparece la caja `#errores` (también en modo simple), y
      cuando el módulo arranca no se borra. Además baja `aperturas.json`
      entero (942 KB) compitiéndole al módulo. Arreglo: la línea dice "el
      módulo tarda…", los archivos se piden con `{ method: "HEAD" }`, y
      `mostrarError` solo si `!r.ok` o el tipo no es javascript/json (si no,
      `LOG.add("!", …)`). Verificar a 200 kbps o con chess.js demorado 7 s
      (caja oculta, sin `hubo-error`) y con chess.js en 404 (la caja sale y
      nombra el archivo). Pasa por el revisor de UX.

## Etapa 2 · Partir `index.html`

El motivo es **tokens y orden**, no algo que Juan vaya a notar (lo aclaró él).
Las dos formas ahorran lo mismo: en las dos las sesiones leen archivos chicos
de `src/` y nunca el `index.html` armado. Lo que las separa es solo la caché del
celu, y por eso la recomendación es juntarlos al pushear.

Hoy cada sesión paga ~103.000 tokens en leerlo por partes, y cada módulo nuevo
lo agranda. Va **sola en su tanda**, como pide el traspaso (§2).

**Recomendación:** fuentes partidas en `src/` (estilos, tablero, análisis,
vistas…) y un paso que las **junta en el `index.html` de siempre** antes de
pushear. Así las sesiones leen archivos chicos y el teléfono sigue recibiendo un
solo archivo, que es lo que evita el problema de la caché de GitHub Pages con
módulos de versiones distintas (§2). (La v1.0 pasó a ser el cierre de la etapa 1, 20-nov.)

**Por qué va antes del primer módulo** (20-nov): cada módulo nuevo agranda el
archivo, y partirlo después cuesta más y cada noche de módulo paga la lectura
entera. Es una o dos noches y Juan no ve nada distinto. Antes, una noche de
limpieza: lo que está muerto no se parte.

- [x] ~~**Limpieza antes de partir, en una o dos versiones**~~ (hecha: v1.0.1, v1.0.3, v1.0.5 y las pruebas del 25-nov) (revisor de código,
      18-nov; interno, sin cambios que se vean):
  - [x] ~~**Sacar los restos de "la lista adentro" de la v0.160**~~ (hecho en la v1.0.1) (revisor de
        código, 18-nov; interno). `tiraDeLaVariante()`, la rama
        `fp.lista === "adentro"`, el `<div id="pLinea">`, el CSS `.vlinea` /
        `.vj` / `#pLinea`, el campo `reemplaza` de `FORMAS_PRUEBA` (siempre
        true) y `listaAdentro` en `mirar.mjs`: ninguna forma pide la lista
        adentro desde la v0.160. ~1.200 tokens. Reescribir la prueba "con una
        prueba abierta la tarjeta real se esconde" (protege el renglón muerto
        palabra por palabra). Capturas de la variante byte a byte.
  - [x] ~~**Sacar las marcas de la curva que ya no se usan ("punto" y "raya")**~~ (hecho en la v1.0.3)
        (revisor de código, 18-nov; interno). `MARCAS_CURVA`, `MARGEN_MARCA`,
        la rama `modo === "raya"` y el `aro` del punto grande en
        `dibujarCurva`: Juan eligió "punto chico" en la v0.160. ~1.300 tokens.
        Ojo: las pruebas de analisis.test.mjs ~1496, 1528 y 1542–1559 usan esa
        rama como límite; se reescriben en el mismo cambio.
  - [x] ~~**CSS muerto en la fila de Girar**~~ (hecho en la v1.0.5) (revisor de código, 18-nov;
        interno). `.soloAncho` (nadie la lleva desde la v0.160),
        `.acciones > button.prendido`, el `:not(.revcab)`, `.acciones`
        declarada dos veces seguidas, y comentarios que hablan de "Siempre la
        mejor", que ya no está. ~800 tokens. Las pruebas que buscan
        `.colLista, .soloAncho { display: none; }` pasan a `.colLista`. La
        regla de `max-width: 359px` que esconde el ícono NO se toca.
  - [x] ~~**Dos pruebas que no prueban lo que dicen**~~ (hecho el 25-nov, sin versión: solo pruebas) (revisor de código,
        18-nov; interno). La del Escape de Ajustes (analisis.test.mjs ~2632)
        busca `tecla === "Escape"`, que está en tres lugares: tiene que buscar
        el renglón entero de `verAjustes(false)`. La de `data-sq="` (~2162)
        matchea también las marcas de la explicación: buscar la del tablero.
- [x] ~~Partir y armar el paso que junta; `npm test` y `mirar` idénticos al byte.~~
      (hecho el 25-nov, sin versión: el `index.html` armado es idéntico al
      byte; 19 pedazos en `src/`, `npm run juntar`)


### Otros tachados (compu, etapa 4, Relleno)
- [x] ~~**La Partida a la medida de la ventana.**~~ (hecho en la v1.7: pestañas Jugadas | Resumen, la D del revisor entre cuatro) Sacar el tope de 1110 de
      ancho; el tablero al alto de la ventana, como Posiciones (v1.6.1); que
      entre sin scroll de 1366×768 a 1920×1080 con una sola disposición (hoy
      a 1920×1080 la curva y las mejores se van abajo del tablero y a 1280 no);
      el panel aprovecha el ancho que sobra (más jugadas a la vista, curva más
      ancha) y el Resumen tiene lugar sin bajar.
- [x] ~~**Lavado de cara de Posiciones, con variantes**~~ (hecho en la v1.2: el revisor eligió D, lo de una vez en una hoja) (Juan, 26-nov, sobre
      la v1.1.2: *"los botones están raros"*; no quiso decir qué haría,
      quiere ver el criterio). Hoy es tablero y debajo controles apilados
      como un formulario. 3 o 4 disposiciones dibujadas sobre la app, al
      menos una que cambie la estructura. Lo que se toca jugando (Deshacer)
      separado de lo que se elige una vez (nivel, color, empezar de nuevo).
      Emparentada con la Partida (la fila de botones bajo el tablero, los
      chips). El resultado de la partida con peso. Sin texto suelto en
      tenue. En el resumen, con la tira de todas y cuál ganó.
- [x] ~~**La barra de navegación abajo, con los módulos**~~ (hecho en la v1.3 y la v1.3.1: el revisor eligió la C entre cuatro; en la compu, un riel a la izquierda) (Juan, 7-nov: eligió
      esta opción). Cuando llegue el segundo módulo, una barra fija abajo con
      ícono y texto (Análisis, Posiciones, y después Práctica y Lecciones), que
      **se esconde al deslizar para arriba y vuelve al deslizar para abajo**,
      así no tapa la fila de botones de la jugada. Adentro de Análisis sigue el
      caminito de la v0.110 (Partidas → Partida → Mes, con "‹"). Es la variante
      A de la estructura, que a Juan le encantó; se descartó para Partidas /
      Partida / Mes porque esas no son pestañas independientes.
- [x] ~~Abrir una posición desde un link (`…/#fen=…`) y jugarla contra el motor,
      con el nivel elegible.~~ (hecho en la v1.1; se adelantó a la barra de
      abajo, que pide el segundo módulo ya hecho)
- [x] ~~Armar una posición a mano en el tablero.~~ (hecho en la v1.4: el revisor eligió la A entre cuatro, la paleta en dos filas abajo)
- [x] ~~**Analizar lo que jugaste contra el motor**~~ (hecho en la v1.5: un botón Analizar al lado de Deshacer) (Juan, 26-nov): al
      terminar (o cuando quieras), pasar la partida jugada desde la
      posición al análisis de siempre, con la tarjeta y la curva.
- [x] ~~**[PC] La Partida no abre en el borde del Mes y el inicio**~~ (sin objeto desde la v1.7: la Partida usa el ancho de la ventana, §1.12, y el Mes tiene ancho de lectura) (arnés,
      22-nov: lo mostró el renglón nuevo "bordes en la compu"). A 1280 el Mes
      y el inicio van de 99 a 1171; la Partida, de 88 a 1192 con la barra
      vertical (la de fábrica) y de 108 a 1172 con la horizontal. Pasar de una
      pantalla a otra corre el borde. ¿Mismo ancho total, o la Partida es otra
      grilla a propósito? Que lo juzgue el revisor con las tres capturas.
- [x] ~~**[PC] Posiciones en dos columnas**~~ (hecho en la v1.6.1, pedido por Juan el 27-nov: el tablero a todo el alto) (revisor de UX, v1.1). A 1280 la
      columna mide 490 de 1280. De 1000 para arriba, como la Partida:
      tablero a la izquierda con su `--ladoTab` y un panel de ~320 con las
      jugadas en planilla, Deshacer / Empezar y Nivel / Jugás con. El revisor
      ya lo decidió; quedó para otra noche.

- [x] ~~**[PC] Armar a 1920×1080, centrada y con el tablero topado en 640**~~ (resuelto en la v1.19: Armar con el mismo tablero en el mismo lugar que Posiciones; medido el 5-dic, tablero 1016 y sin botones de dedo, igual que Posiciones)
      (revisor de UX, v1.10; ya estaba, `mirar` lo marca: "armar 1920: usa
      1008"): 350 vacíos abajo, ~450 a la izquierda del tablero y tres
      botones de dedo (Blancas, Negras, Jugar). Va con "Posiciones y Armar,
      de escritorio": el tablero toma el alto entero, como Posiciones desde
      la v1.6.1, con la paleta y los controles en una columna al costado.

### Archivados de Relleno (5-dic, revisor de rumbo)

Juan juega en chess.com; de lichess solo llegan posiciones por link del
profe, sin reloj.

- [ ] **El Berserk de lichess en "Pensó"** (revisor de ajedrez, v1.11.1;
      viene de antes, prioridad baja: Juan juega en chess.com): con Berserk
      el reloj de la primera arranca en la mitad del inicial y
      `segundosPensados` lo toma como medido (90s en un 3+0). Leer el
      reloj de arranque de cada lado en vez de suponer `cad.base`.

### Archivados de Relleno (28-nov, revisor de rumbo)

- [ ] **El otro mate y la tabla de capturas** (revisor de ajedrez, v0.177;
      casi no pasa). Con el motor eligiendo Rxa8# y jugada Rd8#
      (`n5k1/5ppp/8/8/8/8/5PPP/R2R2K1 w`), cuenta como "La vi y la tomé"
      sin capturar. Antes contaba una omisión falsa, que era peor.
      *Archivado: casi no pasa y no dice nada falso.*
- [ ] **"Tapa el ataque" sin decir de quién** (revisor de ajedrez, v1.0.4;
      opcional). Con g6 en
      `r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3`
      el peón de f7 lo atacan la dama y el alfil: "Tapa el ataque de la dama
      a tu peón de f7" dice cuál se cortó.
      *Archivado: el mismo revisor la marcó opcional.*
- [ ] **Otros sets de piezas para elegir** (§4bis): la costura está
      (`#cb-<color><tipo>`); falta elegir sets y verificarle la licencia a
      cada uno, y el selector va en Ajustes.
      *Archivado: nadie lo pidió desde §4bis; vuelve si Juan lo pide.*
- [ ] **El cambio que entrega la dama no la resta** (revisor de ajedrez,
      v0.180.1; borde). `entregaLaDama` deja pasar la captura que vale la
      pena, pero `cambioEn` no descuenta la dama que destapa: en
      `4qk2/8/4p3/3Q4/8/2N5/8/4R1K1 b`, d5 da neto 8 (exd5 Nxd5, "tu dama por
      un peón") y en el tablero, con Rxe8+ Kxe8 Nxd5, es 4. No es falso en
      d5, pero cuenta la mitad.
      *Archivado: un borde que no llega a la tarjeta como algo falso.*

### Cierre de la etapa 1 (mudado el 21-nov)

- [x] ~~**Dos frases y un veredicto, en una versión**~~ (hecho en la v0.177):
  - [x] **Con dos mates en 1, el que no es el del motor sale "Excelente"**
        (revisor de ajedrez, v0.168; ya venía de antes). En
        `6k1/5ppp/8/8/8/8/5PPP/R2R2K1 w`, Ra8# con la del motor Rd8# y
        pérdida 0 sale Excelente y no Mejor: un mate es un mate. Revisor de
        ajedrez.
  - [x] **El orden de las frases fuertes** (revisor de ajedrez, v0.163; leve).
        En `4k3/3q4/8/8/P7/8/8/4KB2 w` f1b5 sale primero "Salva tu peón de a4"
        y después "Clava la dama de d7 contra el rey", que gana la dama. La que
        gana más va primero.
- [x] ~~**Con algunas jugadas que dan jaque, la tarjeta no ve nada**~~ (v0.178:
      no era un error —la clavada ya estaba—, pero el jaque sí inventaba
      clavadas que se comen al que clava, y eso se arregló) (revisor de
      ajedrez, v0.163; ya estaba). En `7k/8/4qr2/8/3Bn3/8/8/4Q1K1 w`, d4f6
      (Bxf6+), `observarJugada` devuelve todo vacío: ni la clavada nueva del
      caballo de e4. La misma jugada sin jaque (rey en g8) sí la detecta, y
      con Nc7+ anda. Buscar la causa.
- [x] ~~**Lo que se pierde en el cambio y la mejor marcada Error**~~ (hecho en
      la v0.178) (revisor de
      ajedrez; si no entran juntos, son dos versiones de la misma noche):
  - [x] **"Pierde material en el cambio" como mecanismo** (revisor de ajedrez,
        v0.163). Con Qe1 Rxe1 Kxe1 (`4k3/8/8/8/4r3/8/5K2/Q7 w`, a1e1) la dama no
        queda "comible" porque hay recaptura, así que la tarjeta de un grave
        dice "Toma la columna abierta e." y no que se cambia dama por torre.
        Hace falta decir lo que se pierde cuando `quedaComible` da falso por la
        recaptura y aun así el cambio pierde.
  - [x] La jugada que era la mejor y sale marcada Error (falla de la v0.95, ya
        diagnosticada en §8 del traspaso). Ya estaba hecha desde la v0.134.

### Arreglos (mudado el 21-nov)

- [x] ~~**Elegir "Todo", otro mes o mover el dial de mate MIENTRAS se analiza el
      mes**~~ (hecho en la v0.177.1) (revisor, v0.109; leído en el código, no probado): `juntarTodo`
      hace su propio `ocupado(true/false)`, así que esconde "Detener", prende
      los botones y la barra parpadea; y otro mes en el selector lanzaría un
      segundo análisis encima del primero. O se apagan `#fuente` y `#mateVista`
      mientras se trabaja, o `juntarTodo` no toca `ocupado` si ya había algo
      corriendo.

### Esperan a Juan · lo que ya estaba hecho (mudado el 21-nov)

- [x] ~~Las frases chicas que no mueven números: el ataque doble que nombra
      dos veces la misma pieza, "Ataca… con un peón" después de coronar, y el
      eco "lo cobraba / Había X".~~ Hecho en la v0.133.1.
- [x] ~~Los que mueven las tablas: H1, H2 y H4.~~ Hechos en la v0.134.

---

## Etapa 1 · Identidad visual (copia tal cual al 20-nov-2026)

Los ítems sin tachar de esta copia se mudaron a la hoja nueva: al cierre de la
etapa 1, a Arreglos, a Relleno o a "Esperan a Juan".


La app se ve "medio baqueteada, medio feucha". Primero una visión global; todo
lo demás se dibuja contra ella.

- [x] Auditoría y tres direcciones dibujadas sobre la app de verdad: A Noche,
      B Papel, C Material (5-nov).
- [x] Juan eligió: **oscuro** (usa el celu así), le copa **A**, y **B "tiene su
      encanto"**: pidió una mezcla (5-nov).
- [x] Dos mezclas oscuras revisadas por el revisor: **M1 · Noche con libro**
      (la noche fría de A, títulos Georgia, tablero de madera) y **M2 · Noche
      cálida** (marrón tinta, acento ámbar). El revisor recomienda M1: el ámbar
      de M2 tiene el mismo tono que libro, imprecisión y error, y el botón
      principal quedaría del color de "error". El CSS de las dos está abajo,
      en "Las mezclas".
- [x] **Juan eligió A · Noche, tal cual** (5-nov), no las mezclas. Pidió que
      al hacerlo lo vea el revisor, que mencione lo que encuentre para
      arreglar, y que quien programa **juzgue si cada cosa aplica o no**.
- [x] Escribir el sistema de diseño en `DISENO.md` §1 a partir de la elegida:
      color, tipografía, escala de espacios, formas, botones, movimiento.
      **Con lo que el revisor pidió resolver ahí.** Lo revisó sobre M1 y M2;
      con A elegida, juzgar cada uno (los dos marcados *(M1)* no aplican a A
      tal cual, porque A no tiene tablero de madera ni serif):
      - las piezas negras comidas no se ven sobre el fondo oscuro (1,2:1):
        pastilla del color claro del tablero o contorno claro;
      - la curva es un bloque crema que encandila: la parte "blancas" sale de
        un color del sistema, no del blanco;
      - grave `#c0392b` y omisión `#d0453b` no llegan a 3:1 en oscuro: pasar a
        `#e5534b` y `#ef6a5e`, y ver cómo se distinguen entre sí;
      - *(M1)* "libro" `#b08d63` desaparece sobre la casilla oscura de
        madera: sobre el tablero, contorno o ícono, no relleno. Con el tablero
        verdoso de A, medir de nuevo;
      - bordes de los campos a 3:1 (`#6b6f75`);
      - *(M1)* serif solo en h1 y h2 de 15 px para arriba; Android no trae
        Georgia: no aplica, A usa `system-ui`;
      - la jugada elegida en la tira, con subrayado de 2 px del acento.
      **Claro y oscuro:** Juan decidió **siempre oscuro** por ahora (5-nov);
      la clara queda escrita en `DISENO.md` §1.3 para sumarla después.
      **Hecho el 5-nov**: cada punto del revisor está juzgado en §1.9.
- [x] Llevarlo al código como variables en `:root` de `index.html`, sin
      cambiar todavía nada que se vea (v0.95.2, 6-nov). Ojo: `--linea`,
      `--tenue`, `--c-grave` y `--c-omision` NO se cambiaron, porque son
      globales; van en la primera pantalla (el comentario en `:root` lo dice).
- [ ] Aplicarlo pantalla por pantalla, una versión cada una, con revisor.
      **Esto es lo de la tarea nocturna** (lo pidió Juan el 6-nov), cada
      pantalla es un ítem y vale la regla de "Por noche", arriba. En orden:
  - [x] **Entrada y listado** (v0.96, 6-nov). Es la primera, así que trae lo global: pasar
        a `color-scheme: dark` siempre (decisión de Juan, `DISENO.md` §1.3),
        el fondo de la página, y `--linea`, `--tenue`, `--c-grave` y
        `--c-omision` a sus valores nuevos. Eso se ve en toda la app: el
        revisor mira todas las pantallas, no solo esta.
  - [x] **Revisión** (v0.97 celu, v0.97.1 compu, 6-nov): tarjeta, tablero
        (casillas de A como tema por defecto), tira, curva y barras,
        cuadritos, piezas comidas. Flechas con aro oscuro (v0.99, Juan).
  - [x] **Vista del mes y sus tablas** (v0.98, 6-nov). Los `h2` pasaron a 18
        en toda la app.
  - [x] **Hoja de ajustes** (v0.103, 6-nov).
- [x] Repaso final del revisor sobre la app entera, celu y PC (v0.104, 6-nov).
- [x] Lo que dejó el repaso (v0.105, 6-nov): **[PC]** el número de la barra vertical
      (`.evalbar .num`) está a 9,5 y el mínimo es 11; a 11 "+10.00" no entra
      en la barra, así que va con un solo decimal de 10 para arriba ("+10.0").
      Y **mirar el Mes** con los campos nuevos de 44: ninguna partida de prueba
      lo muestra, hace falta una con mes.
- [x] **Lavado de cara de la fila de abajo de la vista de la jugada** (v0.106, 6-nov: la D, misma grilla de cuatro): los
      cuatro cuadritos (Mejor / Pérdida / Caída / Pensó) y los tres botones
      (Mostrar la mejor / Girar tablero / Pintar las dos). Juan, 6-nov: *"medio
      raros… no siento que sea cuestión de agrandar o ajustar algo"*. Son dos
      filas que no comparten columnas y tres botones de anchos distintos. Va
      con variantes (`TAREA-NOCTURNA.md`, paso 3); la pantalla no puede crecer
      (la fila termina en 733 de 760).
- [x] **[PC] La barra vertical lejos del tablero a 1000×700** (v0.107, 7-nov: pegada a 8 de 413 a 1109; revisor,
      v0.105; no lo causó esa versión): la barra queda en x 164–204 y el
      tablero de 360 arranca en 344, a 140 px. A 1280 y 1500 está a 8. Es el
      mismo error que la v0.86 arregló a 1280, en un ancho intermedio que
      `mirar` no mide: pegar barra y tablero como un bloque, a 8, en cualquier
      ancho, y sumarle a la línea "barra vertical:" de `mirar` el caso 1000×700.
- [x] **Lavado de cara de la cabecera del Mes** (v0.108, 7-nov: la C, el selector del mes hace de título; revisor, v0.105): dice
      "Estadísticas" y "El mes seleccionado", pero no **qué mes**: ese está en
      `#meses`, arriba en la entrada, que con el scroll ya no se ve; y la línea
      de resumen repite la cadencia del select de al lado. Pregunta a
      contestar: ¿qué tiene que decir la cabecera para saber, sin subir, de qué
      mes, de qué cadencia y de cuántas partidas son los números? Con variantes.
- [x] **Lavado de cara de la estructura: cuáles son las pantallas y cómo se
      pasa de una a otra** (v0.110, 7-nov: tres pantallas, inicio + Partida + Mes con "‹ Partidas"; revisor, v0.105). Hoy es una sola página larga con
      zonas apiladas (entrada, Mes, Partidas, Revisión, Resumen) y al Mes se
      llega scrolleando. Con práctica y lecciones en camino (`NORTE.md`), ¿qué
      es la pantalla principal y cómo se va de una a otra en el celu sin
      scrollear por las demás? Es grande: va con variantes y a la mañana como
      duda.
      El revisor (v0.108) suma: el contexto activo —usuario, mes, cadencia— no
      tiene un lugar común; ¿una barra fija que lean todas las vistas, en vez de
      que cada una lo repita? Con la v0.108 el mes se elige en dos lugares
      (la entrada y Estadísticas), sincronizados.
- [x] **Lavado de cara: dónde viven las preferencias del tablero** (v0.113, 7-nov: la A, la misma fila con ícono y texto; revisor,
      v0.106). "Siempre la mejor", "Girar" y "Rival" son ajustes de cómo se ve
      el tablero que siguen entre jugadas, y están metidos entre los datos de
      la jugada; además ya hay hoja de ajustes. ¿Van pegados al tablero
      (íconos en su borde, como chess.com), en la hoja o en esta fila?
      Juan (7-nov): la D quedó bien, y de la C le coparon los botones con ícono y texto, *"sobre
      todo en la de rotar"* (`DISENO.md` §2). Que haya variantes con ícono y
      texto; el revisor juzga si suman. Juan eligió esperar a este ítem y no
      ponerle el ícono a "Girar" antes.
- [x] **"Siempre la mejor" se lleva mucho protagonismo** (v0.117, 7-nov: la C, el cuadrito Mejor es el interruptor y la fila se fue; Juan, v0.114). Sola
      en la fila de abajo es el botón más grande de la pantalla para algo que es
      una preferencia. ¿Más chico, otro lugar (pegado al cuadrito Mejor, que
      hace lo mismo para una jugada), o que el cuadrito mismo sea el
      interruptor? Con variantes.
- [x] **[PC] Lavado de cara: los anchos del medio, de 700 a 1109** (v0.118, 8-nov: A + B por rangos, el tablero crece de 700 a 949 y dos columnas desde 950; revisor,
      v0.107). Todo bien medido, pero no aprovecha la pantalla: el tablero queda
      fijo en 360 en una columna de 672, con ~160 px vacíos de cada lado, y recién
      en 1110 salta al diseño de compu. A 1000×900 podría andar por 570. Pregunta:
      ¿ese rango es "un celu grande" o "una compu chica"? ¿El tablero crece con el
      alto, como desde 1110, o el corte se corre más abajo? Con variantes.
- [x] **[PC] Lavado de cara: el Mes con el ancho de la compu** (v0.119, 9-nov: la C, resumen fijo a la izquierda y secciones a la derecha; revisor,
      v0.108). La tabla de jugadas del Mes se estira a todo el ancho (1080 a
      1280): "Total" queda a ~680 px de las etiquetas y el ojo se pierde en el
      renglón. ¿Ancho máximo de lectura, o dos tablas/secciones en columnas?
      Con variantes.
- [x] **Lavado de cara del inicio: elegir, bajar y apretar** (v0.120, 10-nov: la C con sus ajustes; revisor, v0.110).
      Con un mes real de 30 a 60 partidas, "Analizar la partida" queda debajo
      de toda la lista. Ahora que la Partida es el detalle de la lista, lo
      esperable (chess.com, Material) es tocar la fila y entrar, analizando si
      hace falta. ¿Y entonces dónde viven Modo, Mate a la vista y "Analizar el
      mes"? Va con la duda de Modo y Mate de abajo, y con la otra pregunta del
      revisor: cuando lleguen práctica y lecciones, ¿el inicio es una entrada a
      módulos o el analizador sigue siendo la pantalla principal? Con variantes.
      **Variantes dibujadas el 9-nov** (mes de 40 partidas, a 412×760): A tocar
      y entrar con Modo y Mate a la tuerca; B igual con Modo y Mate plegados en
      el inicio; C la entrada se pliega a "santico26 · cambiar" y el mes hace de
      título. Filas a la vista: hoy 8, A 7, B 6, C 12. **El revisor eligió C
      con ajustes**; no se construyó esa noche porque pide otra vuelta de
      dibujo antes (2 y 5) y cambia el flujo principal: mejor entero la noche
      siguiente. Lo que pidió:
      1. **Las filas entran en este lavado**: rival (16, elipsis) · "Ganada /
         Perdida / Tablas" (14, sin color) · la precisión de Juan si está
         analizada, si no "sin analizar" (12,5 tenue) · fecha "4 oct" a la
         derecha (12,5 tenue; hoy sale 9/4/2025, formato de EE.UU.). El ritmo
         sale de la fila. Un renglón, sin subir el alto. La marca de la última
         vista queda.
      2. La tarjeta "Estadísticas ›" va entre el renglón resumen y la lista, a
         todo el ancho, 12 arriba y 12 abajo. **Volver a dibujar C con
         `HAY.mes = true`** y mirarla entera antes de construir.
      3. El estado del inicio solo mientras se analiza el mes, en el lugar del
         botón ("Analizando 12 de 40 · Parar"); lo de la última partida sobra.
      4. Volver de la Partida devuelve la página a la misma altura de scroll
         (la lista ya no scrollea sola).
      5. PC: dibujar C a 1280 antes; tope de lectura de 640 para la columna
         del inicio (el lado a lado es el ítem de PC del inicio).
      Y decidió: los tres renglones chicos en uno ("40 partidas · 18 ganadas ·
      0 tablas · 22 perdidas", 12,5 tenue, 12 y 12); sin la pista "Tocá una
      partida…"; el botón dice "Analizar el mes · faltan 40" y no va si no
      falta ninguna; "cambiar" despliega la entrada en el lugar, con toque de
      48, y sin usuario guardado se arranca con la entrada abierta como hoy;
      una sola hoja de ajustes, con el grupo nuevo "El análisis" (Modo, Mate);
      tocar una partida sin analizar entra en seco a la Partida.
- [x] **[PC] Lavado de cara: el inicio con el ancho de la compu** (v0.122, 10-nov: la B, el mes fijo a la izquierda y la lista a la derecha; revisor,
      v0.110). A 1280 es una columna de cosas chicas sobre 1082 de ancho: el
      select del mes mide 140 y la tarjeta de Estadísticas estira el "›" a
      ~1000 px del título. ¿Lista y análisis lado a lado, o un ancho máximo de
      lectura? Pariente del ítem del Mes de arriba. Con variantes.
      **v0.121 (10-nov):** ya tiene un tope de lectura de 640 a la izquierda (el
      borde del Mes). Lo que queda, según el revisor: qué va en los ~540 px
      vacíos de la derecha —la Partida o las estadísticas al lado de la lista,
      o nada— y el hueco largo entre la precisión y la fecha de cada fila.
- [x] **Lavado de cara de la cabecera de la Partida** (v0.123, 10-nov: la B, barra de título con la apertura de subtítulo; y v0.123.1 [PC], el tablero recupera los 21 px; revisor, v0.111). Lo que
      dice qué partida es quedó partido: la apertura arriba, recostada contra
      la tuerca (se lee como si fuera de ella), y rival y resultado abajo, con
      un hueco grande en el medio. ¿Qué identifica la partida de un vistazo
      (rival, resultado, apertura) y en qué renglón vive todo junto, dejando el
      de arriba para navegar y para el estado? Con variantes.

- [x] **Que la Partida arranque en la posición inicial**, antes de la primera
      jugada (v0.124, 11-nov: tarjeta "Posición inicial / Juegan las blancas",
      sin galón ni "‹" para atrás; de paso se fue el salto de 2 px de la
      tarjeta; pedido de Juan, 7-nov). Hoy abre en la jugada 1 (`IDX = 0` es
      `R.filas[0]`): no existe una vista del tablero sin jugadas. Toca la tira,
      la curva, la tarjeta, las flechas y la navegación, así que va en su propia
      tanda. Surgió al discutir Girar en la tarjeta: la posición inicial sería
      el lugar natural para elegir de qué lado verla.
- [x] **[PC] Lavado de cara de la Partida en la compu, entera** (v0.125, 11-nov:
      la D, tablero a la izquierda y un panel a la derecha, sin tira; Juan, 9-nov,
      sobre la v0.118: *"horrible"*; junta dos lavados del revisor de la
      v0.118, que por la regla de "no se parcha lo que hay que rehacer" no van
      por separado). Desde 950: la curva cruza todo el ancho y **queda
      colgando** —arriba a la derecha no tiene nada, la lista termina antes, y
      abajo los cuadritos ocupan solo la izquierda—; la barra vertical es un
      bloque crema alto que pesa más que el tablero; las jugadas aparecen dos
      veces (tira y lista); y desde 1110 la columna de las piezas comidas
      queda vacía en la apertura. Pregunta: ¿cómo se arma esa pantalla para
      que se lea como un todo? ¿Hace falta la tira con la lista a la vista?
      ¿La curva va con la principal? ¿Dónde van las comidas? Con variantes
      miradas **enteras y a tamaño real** (`DISENO.md` §3, v0.118). El revisor
      suma (v0.123.1): a 1280×800 y 1500×800 la fila Mejor / Pérdida / Caída /
      Pensó asoma cortada por el borde de abajo; ¿entra en la primera pantalla o
      es un detalle que se ve bajando y no asoma? Juan eligió
      dejar la v0.118 como está hasta que llegue esto, en vez de volverla atrás.
- [x] **Lavado de cara de la entrada desplegada** (v0.126, 11-nov: la A, el PGN como enlace debajo del campo; v0.126.1 [PC] bordes; revisor, v0.120). Con
      "cambiar" (o sin usuario guardado) el renglón tiene campo de 44, "Buscar"
      de 44 y "o pegar un PGN" de 36: tres alturas y dos pesos. En la v0.120,
      con "cambiar", el PGN no aparece porque no entraba en un renglón.
      Pregunta: ¿cambiar de usuario y pegar un PGN son la misma acción? ¿El PGN
      va en el mismo renglón, en la hoja, o en un "más" del campo? Con variantes.
- [x] **El color de la barra de progreso** (11-nov: propuesta escrita en `DISENO.md` §1.10, el acento; Juan la aprobó y se aplicó en la v0.127; revisor, v0.120). Es `--texto`, casi
      blanca: mientras corre el mes es lo más luminoso de la pantalla y le gana
      al botón principal. §1.1 no dice qué color tiene el progreso; va a
      `DISENO.md` como propuesta (es sistema de diseño: no se cambia de noche
      sin Juan, se propone).
- [x] **Lavado de cara: la lista "Partidas" del Mes** (v0.128, 11-nov: la A,
      una sección más, "Partida por partida", cerrada y con las filas del inicio;
      revisor, v0.119; celu y PC). Es el título más grande de la pantalla (h2 de 18 contra 14 de las
      secciones) y está al fondo de todo: con las secciones abiertas, a ~1560
      px. Repite el texto del volver ("‹ Partidas"), así que hay dos "Partidas"
      que significan cosas distintas, y abrir una partida desde acá es
      probablemente lo que más se toca. ¿Es la salida principal del Mes (y va
      antes de las secciones, o a un toque) o un apéndice (y lleva título de
      sección)? ¿Cómo se llama para no chocar con el volver? No va a la columna
      izquierda de la compu: con 30 partidas rompe el resumen fijo. Pariente del
      lavado del inicio. Con variantes.
- [x] **[PC] La fila de la lista a 1280: ¿necesita 640?** (v0.128.1, 11-nov:
      la B, el rival con tope de 15em y el resultado pegado; sigue en 640; revisor, v0.122).
      Con las columnas de la v0.122, entre el nombre y "Ganada" quedan ~390 px
      vacíos y el resultado flota a mitad de la tarjeta. No frenó (es tabla,
      chess.com hace lo mismo). Pregunta: ¿con ~520 la fila se lee más junta, y
      el sobrante va a la columna izquierda? Con variantes, si se reabre el
      inicio de la compu.
      **Desde la v0.128 vale también para la lista del Mes** ("Partida por
      partida"), que usa la misma fila: arreglando una se arreglan las dos.
- [x] **Lavado de cara: la precisión en la fila de la lista** (v0.129, 12-nov: la D, "prec. 89", y el "—" del Mes se fue; revisor; Juan, 11-nov,
      sobre la v0.128; celu y PC, vale para el inicio y el Mes). El número
      suelto después del resultado ("Ganada 89") no se entiende como
      precisión. Que se entienda sin invadir la pantalla. Variantes a dibujar:
      la pastilla neutra como el archivo de chess.com, "89%", una palabra
      corta ("prec. 89") y un ícono chico delante; a 386 de ancho, que al
      rival no le falte lugar. Con variantes.

- [x] **Lavado de cara: el idioma de las aperturas** (v0.130, 13-nov: la B, familia y variante en castellano, y si no entra solo la familia, nunca "…"; revisor, v0.123; celu y
      PC). Desde la v0.123 la apertura es el subtítulo de cada partida, y los
      nombres de `aperturas.json` están en inglés ("Italian Game: Giuoco Piano,
      Therkatz-Herzog Variation") en una app que habla en castellano. ¿Nombres
      en castellano como chess.com en español (Giuoco Piano, Defensa
      Siciliana), y hasta dónde: familia y variante, o completo?
      **Juan (10-nov):** no sabe si le copa la apertura de subtítulo, *"sobre
      todo cuando el nombre es muy largo"* (hoy se corta con "…"). Que las
      variantes prueben también el largo: solo la familia, un nombre corto, o
      la apertura en otro lugar.

- [x] **Lavado de cara: la fila de datos cuando no hay jugada** (v0.131, 14-nov: la C sin caja, Mejor y una leyenda suelta; Pensó sin reloj dice "sin reloj"; revisor,
      v0.124; celu). En la posición inicial Pérdida, Caída y Pensó dicen "—" y
      solo Mejor dice algo: tres cuadritos vacíos con protagonismo. ¿Qué
      muestra la fila cuando no hay jugada que juzgar: los cuatro en "—", solo
      Mejor, o nada? De paso: en la última jugada de la partida de prueba
      Pensó dice "·" y no "—" (puede ser que esa partida no traiga relojes).
      Con variantes.

- [x] **[PC] Lavado de cara: dónde van las piezas comidas** (v0.132, 14-nov: la B, arriba y abajo del tablero como chess.com, Girar de 32 abajo a la derecha; revisor, v0.125).
      Con la partida recién empezada la columna de las comidas está vacía y
      queda una calle de ~120 px entre el tablero y el panel, con Girar solo en
      el medio. ¿Reservan su columna desde la jugada 1, o viven en otro lado
      —arriba y abajo del tablero, junto a cada jugador, como chess.com—? Con
      variantes.
- [x] **[PC] La Partida en ventanas angostas y altas** (v0.135, 15-nov: la E del revisor, una quinta: solo la curva baja debajo del tablero cuando sobra alto, y la lista se estira; revisor, v0.125). De
      1000 a 1100 de ancho con 900 de alto el tablero lo manda el ancho y
      quedan ~390 px vacíos abajo. **Remedido en la v0.132** (las casillas
      pasaron de ~437 a 496 sin la columna de las comidas): 258 px a
      1000×900 y 194 a 1100×900, con la barra vertical. Mejoró, pero sigue. ¿Otra disposición en ese rango (curva o
      cuadritos debajo del tablero)? Con variantes.
- [x] **[PC] La barra horizontal no se alinea con el tablero** (v0.136, 15-nov: de la columna a al borde del panel, y el título de la cabecera con ellas; revisor,
      v0.132; leve, ya estaba). A 1280 va de x 113 a 1167 y las casillas
      arrancan en 139 (los números de fila en ~127). ¿La barra mide el ancho de
      la página o el del tablero? Con la vertical, la de fábrica, no pasa.
- [x] **[PC] El Resumen al ancho del grupo** (v0.137, 15-nov: de la columna a al borde del panel, como la barra y la curva, y adentro la tabla traspuesta —una fila por jugador—, la D entre cuatro del lavado de cara que pidió el revisor al ver el marco; revisor, v0.125; leve). Debajo
      de la Partida el Resumen mide 1082 centrado y el grupo de arriba otra
      cosa: dos cajas centradas de anchos distintos (a 1600, 27 px corrido).
- [x] **Lavado de cara: la cabecera del inicio con "cambiar"** (v0.138, 15-nov: la B entre cuatro — la cabecera se queda, "cambiar" pasa a "cancelar" y el campo va debajo; revisor,
      v0.126; celu). Con la entrada abierta por "cambiar" no hay cómo volver
      sin buscar (Nielsen 3: falta un "cancelar"), y la cabecera es otra que la
      de la primera vez: el título se va y la tuerca se mete en la fila del
      campo. ¿El renglón del enlace junta las salidas ("o pegar un PGN ·
      cancelar")? ¿La tuerca vive siempre en el mismo lugar del inicio, con
      usuario o sin él? Con variantes.
- [x] **[PC] Revisión de todo lo que responde al mouse y al teclado** (v0.144, 15-nov: seis fallas arregladas — la previa que aparecía sola, la pieza pegada al mouse, el texto pintado de azul, Alt+← comido, las flechas y la rueda con la variante abierta, y el arrastre de la tira; Juan,
      15-nov, después de la v0.139: *"quizás valga la pena una revisión a
      fondo"*). La rueda y las tres mejores estaban mal desde la v0.82 y la
      v0.89 y pasaban el arnés: se midieron ahí y nunca con un mouse de verdad.
      Repasar con esa sospecha: rueda (tablero y tira), previa, arrastre de
      piezas, marcas con clic derecho, `n`/`p` y flechas, los `:hover`, y qué
      pasa con cada uno con la variante abierta.
- [x] **[PC] La tuerca sola arriba a la derecha del inicio** (v0.145, 15-nov: la A entre cuatro — la cabecera entra a la columna del mes, la tuerca termina en el borde del select y la lista sube; revisor, v0.126).
      A 1280 la fila del campo termina en 399 y la tuerca queda sola en 1071,
      sobre la lista. ¿Qué ocupa el ancho de arriba, o la tuerca va en una
      cabecera propia? Pariente del lavado de arriba.
- [x] **Lavado de cara: el Mes como pila de siete secciones iguales**
      (v0.146, 15-nov: la A entre cinco con un ajuste del revisor — arriba lo de partidas, "Cómo terminaron" abierta y "Partida por partida" segunda; abajo, bajo el rótulo "Jugada por jugada" (v0.147, Juan; nació como "Las jugadas malas"), las cinco de consulta; la lista sigue al ritmo; revisor, v0.128; celu). Todas pesan lo mismo, de "Cómo terminaron" a
      "Partida por partida", y la única abierta es la tabla de categorías.
      ¿Cuáles se miran cada vez que uno entra al Mes y cuáles son de consulta?
      Las primeras, a la vista o arriba; las otras, juntas y más abajo. De
      paso: "Partida por partida" lista todas las partidas del mes cargado, de
      cualquier ritmo, mientras las secciones de alrededor siguen al selector
      de ritmo y al de fuente (la ayuda lo dice; ¿la lista debería seguir el
      mismo filtro?). Con variantes.
- [x] **Lavado de cara: qué dice la tarjeta en una jugada de libro** (v0.148, 16-nov: la B entre cuatro — en libro no habla el motor: una frase de lo que se ve en el tablero, o la frase fija; pasaba con partidas de verdad; revisor,
      v0.130; celu y PC). En 3. Bc4, jugada de libro, la tarjeta dice "La mejor
      era Nd4. El rival tiene Rb8.": un "la mejor era" contradice a la
      categoría. Puede ser cosa del motor de mentira de la partida de prueba;
      primero ver si pasa con una partida de verdad, y si pasa, qué tiene que
      decir la tarjeta en el libro. Con variantes si pide forma.
- [x] **[PC] Lavado de cara: la fila de la lista como dos islas** (v0.148.1, 16-nov: la C entre cuatro — rival, resultado y prec. en columnas pegadas, la fecha sola al borde; revisor,
      v0.129; inicio y Mes). A 1280, entre el resultado (columna 2) y la
      precisión ("prec. 89", pegada a la fecha) quedan ~200 px y la fila se lee
      como dos islas. ¿A ≥700 la lista necesita cinco columnas repartidas en
      640, o va el renglón del celu (rival · resultado · prec. · fecha)? La
      v0.128.1 ya achicó el hueco una vez: esto pide forma, no otro número. Con
      variantes.
- [x] **Lavado de cara: el alto de la tarjeta del veredicto** (v0.149, 17-nov: la B entre tres — la frase a todo el ancho, el símbolo en la línea del título, y lugar reservado para dos renglones, tres con "larga"; revisor,
      v0.148; celu, y PC en menor medida). A 386, el ancho de Juan, la tarjeta
      pasa de 61 a 80 y el tablero baja 19 px cada vez que la frase no entra en
      un renglón: en libro, 4 jugadas de 27 (eran 16 antes de la v0.148), con
      una palabra viuda en el segundo renglón; fuera del libro, con cualquier
      par de frases (14… Kxh7 también a 412). En PC el tablero no se mueve
      pero el panel baja 19. El ítem de la etapa 3 lo planteaba como animación
      ("cambia de alto sin parpadeo") y la pregunta es otra: **¿cómo dice la
      tarjeta una o dos frases sin que cambie la posición del tablero?** Con
      variantes, a 386 y con la frase más larga, sin perder "todo lo de la
      jugada sin scrollear". **Juan (16-nov): *"es medio molesto"*; por eso va primero.**
- [x] **[PC] Lavado de cara: qué más merece estar a la vista en la compu
      cuando sobra alto** (v0.150, 17-nov: la D entre cuatro con tres ajustes — la caja de las tres mejores baja debajo de la curva si entra entera, alto fijo, al pie de "‹ ›"; revisor, v0.135; leve). Con la curva abajo siguen
      sobrando ~190 px a 1000×900, con las dos columnas cerradas a la misma
      altura (no se ve armada con pedazos). Si se quiere usar ese alto, la
      pregunta es qué otra cosa de la partida va a la vista —¿las tres
      mejores desplegadas en vez del botón?—, no estirar lo que ya está.

- [x] **La tarjeta de la variante cambia de alto y hace saltar el tablero** (v0.164, 17-nov: mide 101 en todos los estados, como la del veredicto de la v0.149; queda un salto de 21 px al entrar y al salir, duda para Juan)
      (Juan, 17-nov, probando "la lista abajo": *"la tarjeta cuando se
      prueban jugadas no se revisaron, y tienen los saltos de tablero con el
      cambio de tamaño"*). Es el ítem de la etapa 3 ("La tarjeta que se achica
      al probar…", con la nota del revisor de la v0.152), subido acá porque lo
      vio usando la app. La tarjeta del veredicto ya reserva su alto desde la
      v0.149; la de la variante ("Probando…", "pierde 5.46 · en la partida
      Qh5+ pierde 4.66", "No se pudo evaluar") no. Mirar las dos formas que
      quedan ("sin la lista" y "la lista abajo").
- [ ] **Lavado de cara funcional: probar jugadas** (Juan, 18-nov, después
      de probar la v0.164: *"creo que merece un lavado de cara funcional"*).
      Lo que dijo: **al probar jugadas la barra de evaluación no se mueve**,
      *"capaz estaría bueno"*; y *"otras cosas que ahora me estoy olvidando"*.
      Ojo: el revisor de la v0.164 anotó que la barra sí se actualiza con la
      variante, así que primero medir cuál no se mueve (la horizontal de
      arriba, la vertical, el número) y en qué momento (pensando, con
      resultado, al recorrer la variante). Después, recorrer el camino entero
      de probar —tocar, jugar, encadenar, recorrer con ‹ › y la tira, volver—
      como alguien que juega, con el revisor de UX y el de ajedrez (lo que
      dice la tarjeta en la variante), y armar la lista de lo que falta o
      molesta. Lo que Juan recuerde se suma acá. Con variantes donde pida
      forma nueva.
      **Hecho**: la barra sigue a la variante (v0.165), cuadritos y "la
      mejor era" de la probada (v0.166), "…" pensando, el arranque en un
      renglón y dos bordes (v0.167). **Lo que trajo el recorrido (18-nov) y
      falta**, chico primero:
      - [x] **Cinco arreglos chicos de la variante, en UNA versión** (v0.168,
            18-nov; con tres correcciones del revisor de ajedrez: las tablas
            por material y por 50 jugadas también dicen por qué, una Omisión
            de mate que ahoga dice qué mate había, y la forzada que ahoga lo
            dice) (Juan,
            18-nov: *"son muy chicas, no se pueden unificar?"*; cuenta como un
            ítem de la noche, con los dos revisores al final):
            1. Jugar la jugada que ya está avanza en vez de abrir o cortar:
               la de la partida sin variante avanza la partida; la siguiente
               de la línea, adentro de la variante, avanza sin cortar ni
               llamar al motor (hoy compara "bxa8=Q pierde 0.00 · en la
               partida bxa8=Q").
            2. El "atrás" de Android cierra primero la variante (hoy sale de
               la Partida entera) y n/p no hacen nada con una abierta
               (saltaban de jugada y la tiraban; las flechas ya se
               arreglaron en la v0.144).
            3. Con "la lista abajo", el símbolo de cada probada en el color
               de su categoría y la jugada en `--inventada` (hoy todo
               violeta).
            4. La jugada que da mate dice "Jaque mate." y el ahogado "Ahoga
               al rey: tablas." (también en la tarjeta de la partida;
               `partesDeLaExplicacion`). Revisor de ajedrez.
            5. Probar la misma jugada de la partida dice "· es la de la
               partida" en vez de comparar dos números que con Stockfish
               real pueden no coincidir (con el 1, solo queda el caso de
               "probar otra en su lugar").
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
      - [x] **Arrastrar piezas con el dedo** (v0.169, 18-nov; con un halo
            violeta debajo del dedo que dice dónde cae, pedido del revisor)
            (Juan, 18-nov: *"uhh esa estaría
            buena"*). Hoy solo tocar y tocar. Choca con deslizar sobre el
            tablero para pasar jugadas: si el gesto arranca sobre una pieza
            que puede mover, arrastra; si no, desliza (propuesta del revisor).
            Tocar y tocar sigue andando. Va después de lo chico.
      - [x] [PC] La variante adentro de la planilla, debajo de la jugada de
            donde sale, con sangría (como lichess). Con variantes. (**v0.171**, 19-nov: la B entre cuatro — un párrafo con sangría
            y punteado violeta; la tira del pie queda con "‹ ›" solos)
      - [ ] [PC] Lavado de cara (revisor, v0.171): con una variante abierta,
            el panel dice "estás en una variante" tres veces y de tres
            maneras (la tarjeta punteada, "En lugar de…" y el párrafo de la
            planilla). ¿Dónde vive eso en un solo lugar? Va con "la variante
            como modo", que espera a Juan: se le llevan dibujadas juntas.
      - Propuestas del revisor de ajedrez para más adelante: qué amenaza el
        rival en la posición de la variante; la evaluación como número en la
        tarjeta de la variante con el modo "en la tarjeta"; la línea corta del
        motor; resumen de la variante contra la partida; aviso de confianza
        cuando la variante se alarga.
- [ ] **Pantalla propia de "Acerca de"** (Juan, 15-nov, al mudar los créditos
      a Ajustes en la v0.143: la pensaba así, "más a futuro"). Hoy la
      atribución de las piezas vive al pie de la hoja de Ajustes y alcanza.
      Se hace cuando haya qué poner al lado: la ayuda, las licencias de lo
      que se sume (los puzzles de lichess de la etapa 5), el link del profe.
      Antes de eso es una pantalla para tres líneas que no se leen nunca.
- [x] **[PC] Lavado de cara: ¿la barra horizontal es de la cabecera o del
      tablero?** (v0.151, 17-nov: la C entre cuatro con ajuste — la barra arriba del panel, en el renglón de las comidas; casillas y panel arrancan juntos; revisor, v0.136; leve, venía de antes). Queda a 12 px del
      subtítulo y a 36 de las casillas y del panel: se agrupa con el título
      pero habla del tablero, y ahora que comparte bordes con lo de abajo se
      nota más. Mover solo ese valor no alcanza: el panel arranca con la
      primera fila de casillas y se movería todo. De paso: a 1000 de ancho el
      panel arranca 4 px arriba de las casillas (104 contra 108). Con variantes.
- [x] **Lavado de cara: la "variante vacía"** (v0.152, 17-nov: la B entre cuatro — tocar una pieza solo la marca, la variante arranca al jugar; revisor, v0.144; celu y PC).
      Un toque suelto en el tablero ya es un modo: tarjeta "Probá otra
      jugada" o "Elegiste a8", "‹ ›" grisados, y hay que tocar "Volver" para
      seguir pasando jugadas. ¿Elegir una pieza tiene que abrir un modo, o la
      variante empieza recién al jugar la primera jugada? Con variantes.
- [x] **[PC] Lavado de cara: el teclado fuera de la Partida** (v0.153, 17-nov: la app entera — Tab llega a las filas, no se escapa de Ajustes, ↑ ↓ Inicio Fin en la lista; revisor,
      v0.144). En el inicio Tab no llega a las filas de partidas; con Ajustes
      abierto se escapa de la hoja a los botones de atrás; la lista de jugadas
      no es enfocable, y ↑/↓ e Inicio/Fin no hacen nada. ¿La app entera se
      puede usar sin mouse, o el teclado es solo para pasar jugadas?
- [x] **[PC] Lavado de cara: el inicio corrido a la izquierda** (v0.154, 17-nov: la C entre cuatro — 400 + 640, los mismos bordes que el Mes; revisor,
      v0.145; ya estaba). A 1280 el bloque va de 99 a 1071: 99 de aire a la
      izquierda y 209 a la derecha (209 y 319 a 1500), y la Partida llega
      hasta 1167. Se nota más desde que la tuerca no marca el borde derecho.
      ¿La lista crece hasta el borde de la página, o el bloque se centra?
      Centrarlo mueve el borde izquierdo respecto del Mes, que es lo que se
      descartó en la v0.122. Con variantes.
- [x] **[PC] Lavado de cara: el hover de los títulos de sección del Mes** (v0.155, 17-nov: la B entre cuatro — sin banda, se aclara la flecha)
      (revisor, v0.146; leve, ya estaba). La banda va de borde a borde de la
      columna y el texto arranca al ras de su borde izquierdo, sin aire.
      ¿El hover necesita banda, o alcanza con el cursor y la flecha?
- [x] **Lavado de cara: que cada sección cerrada del Mes adelante su dato** (v0.156, 17-nov: la A entre tres — un renglón gris debajo del título, solo cerrada; nombra una fila solo si se aparta de verdad)
      (la C de las variantes de la v0.146; revisor: sirve, pero es otro ítem).
      Un titular por tabla bajo el título ("viste 3 de 4"), para leer la pila
      sin abrirla. Hay que definir qué dice cada una. Con variantes.
- [x] **Lavado de cara: el nombre de la apertura "hasta acá"** (v0.159, 17-nov: en la tarjeta de las jugadas de libro; "cuando cambia" de fábrica y "en cada jugada" en Ajustes, elegido con Juan) (revisor,
      v0.148; celu y PC). Ver que con 3. Bc4 ya es la Italiana y con 3… Bc5 el
      Giuoco Piano enseña, pero el dato no tiene dónde vivir: en la tarjeta no
      entra (un renglón, ~45 caracteres a 386) y en la cabecera ya está el
      nombre final. ¿Hace falta ver cómo se afina jugada a jugada, o alcanza el
      final? Si hace falta, ¿dónde, sin tocar el alto de la tarjeta ni la
      cabecera? ¿Qué se muestra en las posiciones sin nombre y con "Variante
      normal" (2… Nc6)? Con variantes.
- [x] **Lavado de cara: los cuadritos en una jugada de libro** (v0.172, 19-nov: la C entre tres; **vuelta atrás en la v0.173**, Juan: *"me parece una banda cambiar toda esa parte de la UI cuando es apertura"*; la fila queda como siempre) (revisor,
      v0.148; celu y PC). La tarjeta dice "5. d4 — Libro" y ya no habla el
      motor, pero la fila de abajo sigue diciendo Mejor "Bb5 ↗", Pérdida
      "1.20", Caída "11.0 pt": la misma contradicción, un piso más abajo.
      ¿Qué contestan los cuatro cuadritos cuando la jugada es de libro? Es
      duda para Juan (abajo): dato crudo que a veces interesa, o se callan.
- [x] **La precisión de la partida sin las jugadas de libro** (v0.174, 20-nov: `precisionMedia` en los cuatro lugares, "solo libro" si no salió; la mediana acompaña, pedido de los dos revisores) (revisor de
      ajedrez, v0.172; Juan, 20-nov: *"no sé, lo que vos digas"*, y se eligió
      sacarlas). `precisionDe` promedia todas las propias, las de libro
      incluidas; las tablas del Mes las sacan (`fueraDeLibro`): que las dos
      digan lo mismo. Ojo: los otros lugares que promedian `x.precision` (el
      del análisis, cerca de "precision: mias.reduce", y el de la caché)
      tienen que cambiar juntos, o el inicio y la Partida dirían números
      distintos. Una partida que no salió del libro queda sin precisión: que
      diga eso y no "0" ni "NaN". Revisor de ajedrez. Va en la versión menor.
- [ ] **[PC] Lavado de cara: cómo termina la lista de jugadas cuando no
      entra entera** (revisor, v0.149; ya estaba). A 1600×900 la lista se
      corta a mitad de una fila contra el borde de abajo (asoma la 14). ¿Se
      corta en una fila completa, o sigue con un fundido o una sombra que diga
      "hay más"? Con variantes.
- [ ] **[PC] Lavado de cara: la caja vacía de las tres mejores debajo de la
      curva** (Juan, 17-nov, sobre la v0.150; revisor, v0.151). Sin pedirlas
      son ~115 px de tarjeta con un rótulo y un botón suelto: se lee como un
      hueco. **No se calculan solas** (Juan: *"dudo que uno quiera ver las 3
      mejores de cada movimiento"*; lo tentaba solo el cuadro vacío). La
      pregunta es la forma: ¿las tres filas marcadas en tenue en vez del
      botón suelto (lo que propuso el revisor)? ¿una caja que solo reserva
      el alto, sin borde? ¿otra cosa de la jugada mientras no se piden?
      Sin que la lista ni "‹ ›" salten. Con variantes.
- [x] **Lavado de cara: las tablas de "Jugada por jugada" solo cuentan
      malas** (v0.157, 17-nov: la columna "La mejor" al lado de Malas, el renglón dice primero lo bueno, Mecanismos al final; propuesta aprobada por Juan) (Juan, 17-nov, sobre la v0.156: *"me hace ruido que los textos
      estén muy centrados en 'jugadas malas'… arrastrado de cómo se armaron
      las tablas"*). Franja, Capturas, Mecanismos, Pieza y Tramo miden todas
      "qué parte sale mala" (pierde 3+), y el renglón de la v0.156 lo hereda.
      Va contra `NORTE.md` ("no gira alrededor de los errores"). Es cambiar
      qué pregunta contesta cada tabla (grande): ¿qué cuentan también —la
      precisión por tramo o por pieza, las veces que jugaste la mejor, dónde
      te va mejor—, sin perder lo que §5 exige (margen, contraste, no
      afirmar lo no medido)? Primero proponer qué mide cada una; después la
      forma. Con variantes.
- [x] **Lavado de cara: cómo se escribe una tasa en toda la app** (v0.158, 17-nov: entero con espacio duro, "25 %"; "<1 %" y ">99 %") (revisor,
      v0.157; ya estaba; celu y PC). El renglón de la sección dice "48 %"
      (entero, con espacio) y la tabla, para la misma cifra, "48.0%". Y el
      decimal promete una precisión que el rango desmiente: "100.0%" sobre 3
      jugadas, con rango 21–100. ¿Una sola forma, y cuándo vale el decimal?
- [x] **Lavado de cara: los diales de "elegilo usando la app" en Ajustes** (v0.160, 17-nov: repasada con Juan — se fueron Marcas de la curva y Las jugadas de al lado, Al probar queda con dos formas)
      (revisor, v0.159; celu). En La explicación, dos de tres filas son
      diales temporales ("Cuánto habla", marcado "SE VA cuando esté
      elegida", y "Nombre de la apertura"), más "Al probar una jugada" en la
      otra sección. Se ven igual que los ajustes de verdad y la hoja ya pide
      scroll. ¿Dónde viven para no confundirse con lo permanente, y cuándo
      se retiran?
- [ ] **Lavado de cara: los grupos de la hoja de Ajustes** (revisor, v0.160;
      celu y PC). "El tablero" tiene un solo renglón, "Cómo se ve la partida"
      dos, y "La explicación" queda vacía cuando se elijan los diales a prueba.
      Un título con raya para un renglón pesa más de lo que vale. ¿Grupos, una
      lista corta sin títulos, o dos grupos como mucho? Cuando se vayan los
      diales.
- [ ] **Lavado de cara: cómo empieza y termina la tira de la variante en "la
      lista abajo"** (revisor, v0.160; celu). Junto a "‹" asoma un pedazo
      cortado de la jugada anterior y la elegida queda pegada a "›". Ya
      estaba, pero ahora es la forma que Juan usa.
- [ ] **Con algunas jugadas que dan jaque, la tarjeta no ve nada** (revisor de
      ajedrez, v0.163; ya estaba). En `7k/8/4qr2/8/3Bn3/8/8/4Q1K1 w`, d4f6
      (Bxf6+), `observarJugada` devuelve todo vacío: ni la clavada nueva del
      caballo de e4. La misma jugada sin jaque (rey en g8) sí la detecta, y
      con Nc7+ anda. Buscar la causa.
- [ ] **"Pierde material en el cambio" como mecanismo** (revisor de ajedrez,
      v0.163). Con Qe1 Rxe1 Kxe1 (`4k3/8/8/8/4r3/8/5K2/Q7 w`, a1e1) la dama no
      queda "comible" porque hay recaptura, así que la tarjeta de un grave
      dice "Toma la columna abierta e." y no que se cambia dama por torre.
      Hace falta decir lo que se pierde cuando `quedaComible` da falso por la
      recaptura y aun así el cambio pierde.
- [ ] **El orden de las frases fuertes** (revisor de ajedrez, v0.163; leve).
      En `4k3/3q4/8/8/P7/8/8/4KB2 w` f1b5 sale primero "Salva tu peón de a4"
      y después "Clava la dama de d7 contra el rey", que gana la dama. La que
      gana más va primero.
- [ ] **[PC] El orden de Tab en la Partida** (revisor, v0.153). Salta por
      la pantalla: volver (arriba) → tuerca → Girar (abajo de todo) → "Ver
      las tres mejores" → lista → "›" → cuadrito Mejor (arriba). Tendría que
      seguir el de lectura: volver, tuerca, Mejor, las tres mejores, lista,
      "‹ ›", Girar. Sin `tabindex` positivos; si hay que mover nodos que
      comparte el celu, cuidar la comparación byte a byte.
- [ ] **[PC] El cuadrito "Mejor" corta "la juga…"** (revisor, v0.150; leve,
      ya estaba). Cuando la jugada fue la mejor, a 1000 de ancho el valor del
      cuadrito sale con puntos suspensivos. Una palabra cortada no se lee:
      un texto más corto ("esta") o que entre entero. Arreglo chico, sin
      variantes.
- [ ] **Con dos mates en 1, el que no es el del motor sale "Excelente"**
      (revisor de ajedrez, v0.168; ya venía de antes). En
      `6k1/5ppp/8/8/8/8/5PPP/R2R2K1 w`, Ra8# con la del motor Rd8# y
      pérdida 0 sale Excelente y no Mejor: un mate es un mate. Revisor de
      ajedrez.
- [ ] **Sacar los restos de "la lista adentro" de la v0.160** (revisor de
      código, 18-nov; interno). `tiraDeLaVariante()`, la rama
      `fp.lista === "adentro"`, el `<div id="pLinea">`, el CSS `.vlinea` /
      `.vj` / `#pLinea`, el campo `reemplaza` de `FORMAS_PRUEBA` (siempre
      true) y `listaAdentro` en `mirar.mjs`: ninguna forma pide la lista
      adentro desde la v0.160. ~1.200 tokens. Reescribir la prueba "con una
      prueba abierta la tarjeta real se esconde" (protege el renglón muerto
      palabra por palabra). Capturas de la variante byte a byte.
- [ ] **Sacar las marcas de la curva que ya no se usan ("punto" y "raya")**
      (revisor de código, 18-nov; interno). `MARCAS_CURVA`, `MARGEN_MARCA`,
      la rama `modo === "raya"` y el `aro` del punto grande en
      `dibujarCurva`: Juan eligió "punto chico" en la v0.160. ~1.300 tokens.
      Ojo: las pruebas de analisis.test.mjs ~1496, 1528 y 1542–1559 usan esa
      rama como límite; se reescriben en el mismo cambio.
- [ ] **CSS muerto en la fila de Girar** (revisor de código, 18-nov;
      interno). `.soloAncho` (nadie la lleva desde la v0.160),
      `.acciones > button.prendido`, el `:not(.revcab)`, `.acciones`
      declarada dos veces seguidas, y comentarios que hablan de "Siempre la
      mejor", que ya no está. ~800 tokens. Las pruebas que buscan
      `.colLista, .soloAncho { display: none; }` pasan a `.colLista`. La
      regla de `max-width: 359px` que esconde el ícono NO se toca.
- [ ] **Dos pruebas que no prueban lo que dicen** (revisor de código,
      18-nov; interno). La del Escape de Ajustes (analisis.test.mjs ~2632)
      busca `tecla === "Escape"`, que está en tres lugares: tiene que buscar
      el renglón entero de `verAjustes(false)`. La de `data-sq="` (~2162)
      matchea también las marcas de la explicación: buscar la del tablero.
- [ ] **Recortar los comentarios de historia del CSS**, en tres noches por
      tramos (renglones 6–500, 500–1000 y el bloque de PC) (revisor de
      código, 18-nov; interno). De los 107 KB del CSS, 65 son comentarios
      (~16.000 tokens) y 48 KB cuentan cómo se llegó (versión, "Juan dijo",
      variantes descartadas). Cada uno queda en una línea con el porqué
      medido y "§7, v0.X"; si el número no está en el traspaso, se muda
      antes de borrar. Verificación: el CSS sin comentarios idéntico antes y
      después, `npm test` y capturas byte a byte. Ahorro: 6.000–8.000 tokens
      por lectura del CSS.

---

## Dudas dadas por aceptadas (20-nov-2026)

Todas las que había el 20-nov-2026. Juan: *"no le suelo dar bola a los 'no sé
si esto te copa'. Cuando me levanto veo el chat, y si veo algo raro se lo
digo"*. Desde ese día no se guardan más dudas en la hoja de ruta.
Si algo de esto no le copa, lo dice y se da vuelta.

- **A prueba (v0.174):** la precisión y la mediana sin las jugadas de libro.
  Juan, 20-nov: *"no sé si me copa dejar afuera las jugadas de libro. Pero
  por ahora dejalo así"*. Queda como está, y las malas del Mes siguen
  contando las de libro (tampoco se tocan). No se le vuelve a preguntar: si
  no le copa, lo dice él, y la vuelta atrás es que `precisionMedia` y
  `medianaFuera` no filtren.
- **No sé si esto te copa (v0.169):** si apoyás el dedo sobre una pieza que
  puede mover y arrastrás para scrollear o pasar jugadas, la mueve y abre una
  variante (se cierra con Volver o el atrás). Es como chess.com y lichess.
  (1) Así. (2) Que el arrastre con el dedo arranque recién después de un
  toque largo (~150 ms quieto), y el gesto rápido siga siendo scroll o
  deslizar (más lento para jugar).
- **No sé si esto te copa (v0.168):** con una variante abierta, la flecha ‹
  de arriba ahora primero cierra la variante y te deja en la partida, igual
  que el atrás del celu; para irte al inicio, dos toques. (1) Así, que
  recomiendan los revisores: el atrás y la flecha hacen siempre lo mismo.
  (2) Que la flecha te saque siempre al inicio.
- **Lo apunto (v0.168):** adentro de una variante, volviendo con ‹ al
  arranque y jugando la de la partida, la variante sigue abierta y dice "es
  la de la partida"; afuera, esa misma jugada avanza. Si molesta: cerrar la
  variante y avanzar.

- **No sé si esto te copa (v0.156/v0.157):** el renglón gris de cada sección
  cerrada del Mes; desde la v0.157 dice primero lo que sale bien ("Con el
  caballo: 48 % la mejor, contra tu 35 %"). La otra forma era el dato corto a
  la derecha, sin alargar la página.
- **A prueba (v0.159):** el nombre de la apertura en la tarjeta. Juan no se
  decidió entre "cuando cambia" (de fábrica) y "en cada jugada"; quedaron las
  dos en Ajustes → La explicación → "Nombre de la apertura". Cuando elija,
  se saca el ajuste y queda una.
- **A prueba (v0.155, compu):** el hover de los títulos del Mes, solo la
  flecha. Juan: *"es re sutil… dejala así"*; si al usarlo no le gusta, la C
  (banda suave con aire y puntas redondeadas).
- **A prueba (v0.149):** Juan duda entre la B que quedó (el símbolo en la
  línea del título y la frase a todo el ancho) y la A (el símbolo en su
  columna, como antes, con el mismo lugar para dos renglones). Dijo *"por
  ahora dejémoslo así, lo voy usando y vemos qué onda"* (17-nov). No se toca
  hasta que diga; si elige la A, es volver la tarjeta a flex y dejar la
  reserva de renglones (§7 del traspaso, v0.149).
- **No sé si esto te copa (v0.146):** "Partida por partida" subió de última a
  segunda, debajo de "Cómo terminaron", y ahora muestra solo las partidas del
  ritmo elegido arriba (antes, todas las del mes). La otra: al fondo, con su
  rótulo "LAS PARTIDAS".
- **No sé si esto te copa (v0.144, compu):** con una variante abierta (probaste
  una jugada), las flechas del teclado y la rueda sobre el tablero ahora la
  recorren, igual que los botones "‹ ›", y Escape sale. Antes las flechas la
  cerraban sin avisar y pasaban de jugada en la partida, y la rueda no hacía
  nada. La otra: que flechas y rueda sigan siendo siempre "la partida".
- **No sé si esto te copa (v0.138):** en el inicio, "cambiar" ahora deja la
  cabecera donde está, pasa a decir "cancelar" y el campo aparece debajo.
  Antes el renglón con tu nombre se iba y la tuerca saltaba a la fila del
  campo, y no había cómo salir sin buscar. Ganó la B de cuatro (las otras:
  "cancelar" abajo junto a "o pegar un PGN", un "‹" al lado del campo, o con
  el título de la primera vez arriba).
- **No sé si esto te copa (v0.137, compu):** el Resumen debajo de la Partida
  es ahora una tabla dada vuelta: una fila por jugador (nombre, precisión,
  mediana y los diez recuentos al lado) y las categorías de cabecera. En el
  celu sigue como siempre. Ganó la D de cuatro.
- **No sé si esto te copa (v0.130):** la apertura sigue de subtítulo de la
  Partida, ahora en castellano y sin cortarse nunca ("Apertura italiana: Giuoco
  Piano"; si no entra, "Apertura italiana"). La otra es la barra de un renglón
  y la apertura solo en el Resumen. Tira de las cuatro variantes en el resumen
  del 13-nov.
- **Pendiente de Juan, para cuando quiera (9-nov):** revisar lo que cambió en
  el criterio del revisor el domingo 8-nov (commit `1af4576`, "principios en
  vez de casos"). No lo quiso ver todavía; hasta entonces queda aplicado.


- **No sé si esto te copa:** la barra verde a la izquierda de la partida elegida
  en la lista (alternativa: fondo `--elevada` sin barra).
- **No sé si esto te copa:** en la fila del usuario, "Buscar" (alto normal) y "o
  pegar un PGN" (chico) quedan algo desparejos; se resuelve al hacer la
  pasada de botones.
- Del revisor, para toda la app: los "?" de ayuda de cada sección se tocan en
  21 px, lejos de los 48 de §1.7.
- **Tablero de fábrica:** pasó a "Noche" (el verde de A). Si tenías madera
  porque era la de fábrica, ahora ves Noche; si la querés, está en ajustes.
- **No sé si esto te copa (v0.110):** la app pasó de una página larga a
  pantallas. Inicio con usuario, mes y lista; la partida y las estadísticas en
  pantalla entera con "‹ Partidas" arriba, y el gesto de volver del celu hace
  lo mismo. Se descartaron las pestañas fijas abajo o arriba porque cortaban la
  fila de botones de la jugada.
- **No sé si esto te copa (v0.120):** Modo y Mate a la vista viven ahora solo
  en la hoja de ajustes, al fondo (hay que scrollear la hoja para verlos). Si
  los cambiás seguido, se suben al principio de la hoja; si los ponés una vez,
  quedan bien ahí.
- **No sé si esto te copa (v0.117):** el cuadrito Mejor ahora prende la flecha
  en todas las jugadas hasta que lo volvés a tocar; ya no existe el vistazo de
  una sola jugada (la mejor igual está escrita en el cuadrito y en el
  veredicto), y "Siempre la mejor" se fue de abajo. Si extrañás el vistazo, la
  otra es la D: el cuadrito vuelve a ser vistazo y "siempre" pasa a la tuerca.
- **Pendiente de Juan, para revisar (10-nov):** la apertura de subtítulo en
  la cabecera de la Partida (v0.123): *"no sé si me copa, sobre todo cuando el
  nombre es muy largo"*. Por ahora queda así; se mira junto con el lavado del
  idioma de las aperturas (etapa 1).
- **No sé si esto te copa (v0.123):** arriba de la partida ya no dice "‹
  Partidas": dice "‹ MewoneX 601 · Ganada" y debajo, chiquita, la apertura. La
  flecha y el gesto de atrás te siguen llevando a la lista. La otra: que vuelva
  "Partidas" al lado de la flecha, con el título en un segundo renglón (la
  tarjeta y el tablero bajan ~20).
- **No sé si esto te copa (v0.122, compu):** el inicio en la compu pasa a
  tener el mes a la izquierda (el mes, el botón de analizar, Estadísticas) y la
  lista a la derecha, como ya está el Mes. La otra era todo en una columna
  centrada.
- **No sé si esto te copa (v0.124):** la partida abre en la posición inicial,
  con la tarjeta "Posición inicial · Juegan las blancas." y la mejor jugada en
  el cuadrito Mejor. La otra: que siga abriendo en la jugada 1 y la inicial
  quede a un toque de "‹".
- Del revisor (v0.124), para el lavado de las preferencias del tablero: Girar
  al costado mide 27×44 a 386 de ancho, lejos de los 48 de toque, y ahora se ve
  en la primera pantalla de cada partida.
- **No sé si esto te copa (v0.125, compu):** la partida en la compu es ahora
  el tablero grande a la izquierda (680 en una pantalla de 800 de alto, era
  512) y un panel a la derecha con todo lo de la jugada: tarjeta, cuadritos,
  curva, las mejores y la lista, con "‹ ›" abajo de la lista. **La tira de
  jugadas no está en la compu** (la lista ya está a la vista) y "sin la
  lista" se fue de los ajustes. La otra: dejar la tira abajo del tablero (la A
  de las variantes; el tablero queda en 632).
- **No sé si esto te copa (v0.126):** "o pegar un PGN" es ahora un enlace
  verde debajo del campo, y solo aparece con la entrada abierta (la primera vez
  o después de "cambiar"). La otra: sumarlo al renglón plegado, "Santico26 ·
  cambiar · pegar PGN", para tenerlo a un toque.
- **No sé si esto te copa (v0.128):** la lista de partidas del fondo del Mes
  es ahora una sección más, "Partida por partida", cerrada, con las mismas
  filas del inicio. ¿Abrís partidas desde el Mes, o siempre desde el inicio?
  Si nunca desde el Mes, la otra es sacarla del todo (para abrir una partida
  volvés con "‹ Partidas", que es la misma lista) y pasar la marca de
  "asistida" a la fila del inicio. No se sacó de noche porque es borrar algo
  que capaz usás.
- **Girar al costado del tablero (v0.114, idea de Juan):** si a los días no lo
  usás, se saca.
- Del revisor, para toda la app: los botones chicos (~37) todavía no tienen el
  área de toque invisible de 48 de `DISENO.md` §1.7.

---

## Las mezclas (5-nov-2026)

Para no depender de la maqueta, que no se commitea. Todas oscuras, radio de
campos 10 y de tarjetas 12, cuerpo `system-ui`.

| | fondo | superficie | texto | tenue | línea | acento | sobre acento | títulos | botón | tablero claro/oscuro |
|---|---|---|---|---|---|---|---|---|---|---|
| A · Noche | `#1d1f22` | `#272a2e` | `#e9e7e3` | `#a4a19b` | `#3a3d42` | `#7cbf5a` | `#13210c` | system-ui 22 | radio 10, `#2f3337` | `#e6e1d3` / `#7f9466` |
| M1 · Noche con libro | igual que A | | | | | | | Georgia 25 | igual que A | `#ead9bb` / `#a9825a` |
| M2 · Noche cálida | `#1f1b17` | `#2a251f` | `#efe7da` | `#ab9f8e` | `#3d362e` | `#e0a24a` | `#2a1c08` | Georgia 25 | radio 8, `#322c25` | `#ead9bb` / `#a9825a` |

Contrastes medidos por el revisor: texto/fondo 13,4 (A, M1) y 13,9 (M2);
tenue/superficie 5,6 y 5,8; texto sobre acento 7,6 y 7,4.
