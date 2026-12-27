# Resumen de la noche (27-dic)

**Versión nueva: v1.65**

**El criterio del revisor** (la revisión del domingo; si algo no te copa, se da vuelta)
1. El error que más se repitió en la semana fue mirar una pantalla sin todos sus estados: siete veces, con dos reglas escritas que ya lo pedían. Deja de ser regla y pasa a ser una medida que el arnés de capturas tiene que hacer: avisar cuando falta un estado.
2. El revisor de diseño ahora también juzga el paso de un estado al otro: si unas filas saltan o cambian de alto al abrir un modo, es un problema aunque cada estado por separado esté bien.
3. Tenía dos reglas que se contradecían ("un salto al cambiar de modo se tolera" contra lo que él mismo frenó en la v1.63). Ahora se tolera que algo se corra, no que la zona cambie de forma.
4. Un final siempre te ofrece qué hacer después: "Perdiste" sin "Otra vez" es un problema, salvo en una posición que ya llegó terminada.
5. Un rótulo se lee contra todo lo que está a la vista: el título y el contador de su pantalla, los botones de al lado (que no haya dos "Deshacer") y el estado vecino.
6. Los números del arnés se leen enteros y con su unidad antes de darlos por chicos (el "0,106 px" de anoche eran 106 px).
7. Lo de la compu que vive en dos archivos de estilos se mira junto.
8. Cuando una causa ya tenía regla escrita y se repite, se pide una medida y no otra regla; y toda medida nueva dice también qué no tiene que marcar.
9. El revisor de ajedrez juntó tres reglas en una: lo que ya decide una parte del código se lee de ahí y no se vuelve a calcular.
10. Al de código y al de rumbo les tocaron ajustes chicos: que una medida calle cuando todo está bien, y avisar con el número cuando las prevenciones pendientes pasan del tope.
11. Las prevenciones pendientes eran 30 y quedaron 18, juntadas en principios; no se archivó ninguna.

**Qué hice**
12. **Navegar las jugadas en Posiciones** (v1.65). En la partida de Posiciones, tocar una jugada de la tira, o las flechas ‹ › que ahora están a los dos lados de la tira, te muestra esa posición sin deshacer nada. Arriba dice "Después de 3.Bc4" (o "La posición de arranque"), la jugada que mirás va subrayada y la flecha marca cómo se llegó. Fotos: `v165-navegar-para-juan.png` (las cuatro variantes y la elegida) y `posicion-atras.png`.
13. Mientras mirás atrás no se puede mover: tocar el tablero te devuelve a la última, quieto, y ahí jugás. Pista, Nota y Abandonar también te devuelven a la última antes de actuar. Si el motor contesta mientras mirás atrás, no te arrastra.
14. La tira se desliza al pasar de jugada, como la de la Partida, y se esfuma de cada lado solo cuando hay jugadas escondidas de ese lado (antes el esfumado de la izquierda tapaba la primera jugada aunque no hubiera nada atrás).
15. En la compu, las flechas ‹ › van al pie de la planilla, como en la Partida, y la planilla se toca. Con el teclado, ← y → pasan de a una jugada, e Inicio y Fin van a las puntas.
16. (No se ve) El arnés de capturas ahora vigila en todas las pantallas que nada se mueva solo sin que nadie toque. Antes lo hacía solo en las zonas donde se lo prendía. En toda la app no encontró nada.
17. El ítem de compu de Aprender ("la mitad de abajo del panel, vacía") ya estaba resuelto por la columna de la gente: a 1366 el panel llega al pie del tablero. Lo taché sin cambios.

**Qué elegí por vos**
18. Para navegar hubo cuatro variantes y el revisor eligió la A: las flechas pegadas a la tira, igual que en el pie de la Partida. La B las metía en la fila de Deshacer, Pista y Nota, y la partía en dos renglones. La C no tenía flechas, solo un "Volver a la última" que corría los botones cada vez que aparecía. La D cambiaba la fila de botones mientras mirabas atrás. La tira ahora mide 40 de alto en vez de 24, así que todo lo de abajo bajó 16 px. Si no te copa, se da vuelta.
19. **En la compu, ← ya no deshace: ahora pasa a la jugada anterior, como en la Partida.** Para deshacer está Ctrl+Z, y al pasar el mouse por Deshacer te lo dice.
20. Mirando atrás, el primer toque de Deshacer solo te devuelve a la última y no deshace nada. Deshacer una jugada que no estabas viendo hacía saltar el tablero. No hice "seguir desde acá" (cortar la partida en la jugada que mirás): cambia para qué sirve el botón. Si lo querés, decilo.
21. Con el revisor de ajedrez: mirando atrás no se arma una variante. La partida contra el motor cuenta una sola línea, y para probar otras jugadas está Analizar.

**Lo que vio el revisor de ajedrez** (26 partidas tuyas del 21 al 26-dic, 1.558 tarjetas)
22. La app te puso "Genial" en tres jugadas donde la evaluación casi no se movió, y dijo que la posición había mejorado cuando no había cambiado nada (19…g6, 20.Nxc5, 7…Nf5). La frase va a Arreglos. El criterio de cuándo dar "Genial" lo decidís vos (abajo).
23. En 24.Be7 tenías mate en 5 con Rb1. La app marcó la jugada como grave pero no dijo que había mate. A Arreglos.
24. "Le quedan 1 jugadas": un error de gramática en el aviso del ahogado. A Arreglos.
25. A veces pone "En cambio" delante de un aviso, como si fuera un logro ("En cambio, pierde el enroque largo"). Y en 49.Ke5 te habla de atacar la torre en vez de avisarte que el rival cambia y corona. Las dos, a Relleno.
26. Tres casos nuevos de errores ya anotados: 4…Be4 "atrapa la torre" que se salvaba tapando, 33…dxc4 "es una recaptura" cuando el caballo de f4 estaba gratis, y 39…Rxg2, que avisa por un peón que nadie iba a comer en vez de decir que el de c7 corona.

**Lo que aprendimos**
27. El revisor de diseño frenó la primera vuelta de navegar por cinco cosas: la tira saltaba en vez de deslizarse, la jugada que mirás tenía la manito sin hacer nada, la planilla de la compu cortaba renglones por la mitad, a la derecha la tira cortaba en seco y las flechas pesaban más que las jugadas. Se arreglaron las cinco. Las medidas para que no se repitan quedaron pendientes.
28. El de ajedrez encontró que si saltaba el momento crítico mientras mirabas atrás, el tablero quedaba en la posición vieja pero se jugaba en la última. Arreglado.
29. La primera corrida de la maqueta sacó las capturas "de compu" con el ancho del celu, y nada avisó. Ahora el arnés avisa cuando un estado le cambia el tamaño a la ventana.

**Lavados de cara que vio el revisor**
30. En la compu, las dos planillas tienen el pie de ‹ › distinto: la de la Partida con botones con borde y la de Posiciones con pastillas. A Relleno.
31. La variante abierta adentro de la planilla de la compu deja algunos símbolos debajo del contraste mínimo, como grave a 3,5. Ya estaba. A Arreglos.

**Necesito de vos**
32. **El segundo ítem (compu) no lo apliqué.** Era "el renglón de estás acá de la planilla baja el contraste de las jugadas". Hubo cuatro variantes y el revisor eligió la A: sacar el sombreado del renglón donde estás y dejar como única marca la jugada elegida, que ya va en blanco, negrita y subrayada. Así todas las jugadas pasan 4,5. Pero eso cambia una regla escrita del sistema de diseño (§1.10 dice "el renglón tenue dice dónde estás"), y de noche eso se propone y no se toca. La tira está en `mq-aca-tira-2x.png`. Si decís "dale con la A", se aplica.
33. Del revisor de ajedrez, dos criterios para vos, cada uno con su recomendación. "Genial por cambio de banda": medirlo dentro de una misma búsqueda, la mejor contra la segunda, para que no salga por ruido. "Mate fuera de la vista": que soltar un mate en 5 no sea Grave si quedás +6,5, pero que la tarjeta nombre el mate igual. Siguen además los cuatro del 18 y el 20-dic. Si decís "dale con las recomendaciones", se aplican.

**Segundo ítem: esta noche fue de compu.** La próxima toca Arreglos.

**Lo que sigue** la próxima noche: "Jugar con reloj" (Posiciones), con variantes, que es lo último de la etapa. Antes, la primera prevención pendiente; de segundo, el primero de Arreglos ("Actualizar lleva siempre al inicio", lo que falta).

Para contestar o pedir algo, abrí una sesión nueva y decile "el 4": ya sabe leer este resumen. Acá solo preguntas sobre lo que hice esta noche.
