# Resumen de la noche (2-ene-2027)

**Versión nueva: v1.71.1**

**Qué hice**
1. **En Posiciones, al terminar la partida, la tarjeta del final sube al lugar de Deshacer · Pista · Nota** (v1.71, en el celu). Pista y Nota ya no servían con la partida terminada y se veían apagadas. Deshacer sigue, como un ↶ chico al lado de Analizar, y solo aparece si hay algo que deshacer. Antes, con reloj, la tarjeta quedaba a unos 20 px del borde de abajo; ahora le sobran 125. En la compu no cambió nada. Foto: `v171-final-posiciones.png` (las cuatro variantes y, a la derecha, cómo quedó).
2. **La tarjeta ya no nombra dos veces la misma pieza en un ataque doble** (v1.71.1). En 14.g7+ decía "Es un ataque doble: el alfil de f8 y la torre de h8. Atrapa la torre de h8: no tiene salida." Ahora dice "…y la torre de h8, que no tiene salida. Es un jaque descubierto: lo da la dama de h5." Así aparece lo que antes se callaba: que el jaque lo da la dama. Con el motor de verdad cambia solo esa tarjeta, y ninguna se contradice.
3. (No se ve) El arnés de capturas arma ahora una partida perdida, en el celu y en la compu. Así se mira todo lo que solo aparece al perder, como el banderín de "se te fue". También mide lo que cuelga fuera de su caja. En su primera corrida encontró algo real, que va en el punto 11.

**Qué elegí por vos**
4. Para el final de Posiciones dibujé cuatro variantes en seis estados: como estaba, la que quedó, la tarjeta en un renglón y la tarjeta debajo del tablero en lugar del reloj. El revisor eligió la que quedó. La de un renglón cortaba el texto, y la del tablero escondía el reloj, que es justo lo que explica una derrota por tiempo. Si no te copa, se da vuelta.
5. El ↶ va sin texto porque con "Deshacer" escrito la fila no entra en el ancho del celu.
6. Lo de la hoja de Nueva partida a 760 de alto sigue abierto. Salía igual en las cuatro variantes, así que va en la próxima.
7. La primera versión del punto 2 solo callaba "Atrapa". El revisor de ajedrez decidió conservar "no tiene salida" adentro de la frase del ataque doble, porque es lo que define la jugada.
8. De segundo fue Arreglos: la lista de compu de las noches quedó vacía (ver el punto 9).

**El rumbo**
9. Posiciones está casi terminada. Esta semana sumó abandonar, mirar jugadas atrás, reloj, elegir la pieza al coronar, teclado y arrastrar. Le falta ordenar la pantalla de la partida (hoy se hizo la parte del celu) y dos avisos al pegar un PGN. Después arranca "la tarjeta cuenta ideas".
10. La hoja quedó ordenada. Lo hecho pasó al archivo de lo hecho, y tres retoques de contraste salieron de Arreglos. "La frase de pérdida" pasó a Relleno, para una sesión de día. "Ofrecer tablas" se archivó: contra el motor no hay quien acepte, y Abandonar ya cubre terminar. Lo que no baja es la lista de correcciones: quedan unas 15. Si un día decís "hacé la tanda La tarjeta, segunda vuelta", salen varias de una.

**Lo que aprendimos**
11. La medida nueva del arnés encontró que **en el Mes de la compu, la barra de progreso tacha el renglón "Análisis › Estadísticas"**. Va a Relleno.
12. Un aviso del arnés salía en cada corrida y era falso: comparaba el final de Posiciones contra otra pantalla, con el reloj guardado de antes. Un aviso que siempre sale enseña a no leer los avisos. Ahora cada final se compara contra su misma pantalla.
13. El revisor de ajedrez vio que la misma repetición del punto 2 pasa con la clavada y con "Descubre" junto a un ataque doble. Va a Arreglos, con una prueba pendiente que va a avisar cuando una casilla aparezca en dos frases de la tarjeta.
14. Una de las dos corridas del arnés dio dos capturas de la compu idénticas (Ajustes y la ayuda de atajos, a 1920). En la otra corrida no pasó. Parece un tema de tiempos del arnés y no de la app: quedó anotado en la hoja para investigarlo.

**Lavados de cara que vio el revisor** (a Relleno)
15. La tarjeta no avisa cuando la jugada amenaza mate en una (por ejemplo, Nd6 con Rxe8#).

**Segundo ítem: esta noche fue de Arreglos** (la lista de compu está vacía; desde ahora va Arreglos todas las noches).

**Lo que sigue** la próxima noche: es domingo, así que primero la revisión del criterio de los revisores y la pasada del revisor de ajedrez sobre tus partidas. Después, de la etapa, la otra mitad del lavado de Posiciones (la hoja de Nueva partida a 760, y la compu). De segundo, el siguiente de Arreglos ("Un apertura= que no está en el libro").

Para contestar o pedir algo, abrí una sesión nueva y decile "el 4": ya sabe leer este resumen. Acá solo preguntas sobre lo que hice esta noche.
