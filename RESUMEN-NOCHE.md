# Resumen de la noche (1-ene-2027)

**Versión nueva: v1.70.1**

**Qué hice**
1. **En Posiciones ya se pueden arrastrar las piezas** (v1.70), con el dedo o con el mouse, como en la Partida. Agarrar una pieza la elige y prende sus destinos, y soltarla en una casilla juega ahí. Si soltás en la casilla de un peón que corona, se abre la columna para elegir la pieza. Si la soltás afuera o en su misma casilla, queda elegida. Solo se agarran tus piezas, en tu turno. Con el dedo, el círculo violeta marca dónde va a caer. Foto: `v170-posiciones-dedo.png`.
2. **En Armar, arrastrar mueve las piezas** (v1.70), como en lichess. Una pieza del tablero se arrastra a otra casilla, y soltarla afuera del tablero la saca (foto: `v170-armar-afuera-dedo.png`). Las piezas de la paleta también se arrastran al tablero (foto: `v170-armar-paleta-dedo.png`). Tocar sigue funcionando igual que antes.
3. **La pieza que arrastrás ya no se corta en el borde del tablero** (v1.70), tampoco en la Partida. Antes desaparecía al salir, y en Armar no se veía qué estabas sacando. Con el mouse, mientras arrastrás, el puntero es una mano cerrada.
4. **La tarjeta ya no dice "Tu peón queda pasado" de un peón que el rival se come en la jugada siguiente** (v1.70.1). Por ejemplo, 17.bxc4 con Rxc4, o 36.f4, que se come al paso. Tampoco dice "queda aislado" ni "peones doblados" de ese peón. Sí lo dice si lo retomás con otro peón, porque ahí lo que la frase decía vuelve a ser cierto. En las partidas de prueba cambian 21 tarjetas, todas ciertas en el tablero, y ninguna se contradice con el motor.
5. (No se ve) El arnés de capturas arma ahora el Mes vacío, y avisa cuando algo se abre a nada: una sección, una ayuda o una hoja. Hoy avisa en el Mes vacío, que ya estaba anotado para lavar.

**Qué elegí por vos**
6. El arrastre fue sin variantes, porque es el mismo gesto de la Partida en dos tableros más y no suma ningún lugar ni botón. El revisor estuvo de acuerdo.
7. En Posiciones solo se agarran tus piezas. En la Partida se agarra cualquiera porque abre la variante, pero acá una pieza del rival no tiene nada que hacer.
8. En Armar, arrastrar no deja elegida la pieza en la paleta: mueve la que está. La pieza elegida en la paleta sigue sirviendo para poner muchas iguales tocando.
9. El revisor decidió no poner el círculo con el mouse (el puntero ya se ve), no avisar que soltar afuera saca, y no sumar Deshacer a Armar, porque volver a poner una pieza es un toque.
10. De segundo tocaba compu, pero lo único que queda en esa lista espera tu ok para el sistema de diseño (el renglón de "estás acá"). Así que fue de Arreglos. Salteé otra vez "La frase de pérdida", por lo mismo que anoche: lo que falta cambia lo que se analiza y conviene hacerlo de día. Tomé el siguiente.

**Lo que aprendimos**
11. El revisor de UX frenó la primera versión del arrastre. En Armar, la pieza que sacabas desaparecía al cruzar el borde del tablero, porque el tablero la recortaba. Pasaba igual en la Partida desde que existe el arrastre, pero nadie lo vio porque ahí soltar afuera cancela. Se arregló esta noche, y quedó una medida en el arnés: con el puntero afuera del tablero, lo que sigue al dedo tiene que verse entero.
12. El revisor de ajedrez pidió corregir dos veces la prueba del peón pasado. Primero, los casos de prueba ya quedaban callados por la regla vieja, así que no probaban nada nuevo. Segundo, se callaba "doblados" aunque la retoma con peón los volviera a dejar doblados. Las dos cosas se arreglaron, y el revisor sumó a su archivo una regla: lo que se calla porque el rival come la pieza se prueba con la retoma y con la pieza defendida.

**Lavados de cara que vio el revisor** (a Relleno)
13. En la compu, la paleta de Armar: ahora que se arrastra, sus piezas chiquitas no parecen piezas para agarrar, y debajo queda un hueco de unos 320 px. Lo sumé al ítem que ya estaba ("El panel de Armar a 1366").
14. "Queda aislado" nunca nombra al peón que una captura deja solo atrás. Por ejemplo, en 24...bxa4 bxa4 queda aislado el de a6.

**Necesito de vos**
15. Siguen esperando las de noches anteriores. Para el color "poco tiempo" en el sistema de diseño alcanza con un "dale". Para el renglón de "estás acá" de la planilla, "dale con la A": es también lo único que queda en la lista de compu de las noches. Para los criterios del revisor de ajedrez, "dale con las recomendaciones".

**Segundo ítem: esta noche fue de Arreglos** (la lista de compu espera tu ok). La próxima noche toca compu; si sigue esperando, otra vez Arreglos.

**Lo que sigue** la próxima noche: es sábado, así que primero la revisión de rumbo. Después, de la etapa, "Lavado de cara: la partida de Posiciones después de las sumas", y de segundo, el siguiente de Arreglos ("Ataque doble y «Atrapa» sobre la misma torre").

Para contestar o pedir algo, abrí una sesión nueva y decile "el 4": ya sabe leer este resumen. Acá solo preguntas sobre lo que hice esta noche.
