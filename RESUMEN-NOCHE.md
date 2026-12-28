# Resumen de la noche (28-dic)

**Versión nueva: v1.66.1**

**Qué hice**
1. **Jugar con reloj en Posiciones** (v1.66). En "Nueva partida" hay una fila nueva, "Reloj": Sin reloj (de fábrica), 3 + 2, 5 + 3, 10 + 0, 10 + 5, 15 + 10 o 30 + 0. Si todavía no jugaste nada vale para esa partida; si no, para la próxima. También puede venir en el link del profe (`reloj=5+3`).
2. En el celu, los dos relojes van en una fila debajo del tablero: el del rival a la izquierda y el tuyo a la derecha. El que corre se ve blanco y el otro tenue. Cuando te queda poco (en 5 + 3, desde 37 segundos) se pone rojo, y debajo de 10 segundos muestra las décimas. Sin reloj no aparece nada y el tablero no se mueve. Fotos: `v166-reloj-para-juan.png` (las cuatro variantes y lo que quedó).
3. En la compu, como en lichess: el reloj del rival arriba del panel, el tuyo abajo, arriba de Deshacer, y la planilla en el medio. Foto: `rl-mitad-1366.png`.
4. Si se te acaba el tiempo, perdés ("Perdiste · Se te acabó el tiempo"). Si se le acaba al motor, ganás. Si al otro no le alcanza el material para dar mate de ninguna manera, son tablas, y la tarjeta dice de quién fue el tiempo.
5. El motor piensa según lo que le queda. Con tiempo de sobra juega igual de fuerte que sin reloj; apurado, juega más rápido y más flojo.
6. Deshacer te devuelve el reloj como estaba en esa posición. Si perdiste por tiempo, no saca jugadas: te devuelve el tiempo con el que llegaste, igual que con Abandonar.
7. Tu reloj se frena mientras está abierto el momento crítico, al salir de Posiciones, al cambiar de pestaña o al bloquear el celu. Con una hoja abierta o mirando jugadas atrás, sigue corriendo.
8. El texto para el profe dice la cadencia y cómo terminó ("Perdí (se me acabó el tiempo)"). El PGN lleva el reloj de cada jugada, así que Analizar te dice cuánto pensaste cada una.
9. **La app instalada vuelve donde estabas** (v1.66.1). Cuando Android la cierra y la abrís desde el ícono, vuelve a Mis posiciones, Armar, Aprender o la partida de Posiciones, y "‹" te lleva por el camino de siempre. Si pasaron más de 12 horas, arranca en el inicio. La Partida y el Mes todavía no vuelven: quedan en el ítem.
10. (No se ve) El arnés de capturas avisa cuando un final no ofrece ningún botón para seguir (la prevención de la v1.64).

**Qué elegí por vos**
11. Hubo cuatro variantes para los relojes. A: uno arriba y otro abajo del tablero, como lichess. B: los dos en una fila debajo. C: en el renglón del título. D: solo el que corre, grande. El revisor eligió la B en el celu y la A en la compu. La A en el celu bajaba el tablero 32 px y dejaba la tarjeta del final pegada al borde. La C ponía el reloj chiquito y lejos, y la D escondía el del motor. Así, celu y compu no ordenan igual los relojes. Si no te copa, se da vuelta.
12. La cadencia va en "Nueva partida" y no en "Cómo se juega": es de la partida que arranca, y esa hoja ya está al tope de alto. Los dos "Otra vez" usan la cadencia elegida, y un link con reloj la deja elegida.
13. Tu primera jugada y la primera del rival no gastan reloj, como en lichess.
14. Para que no cambie su fuerza, el motor sigue con la memoria limpia en cada jugada y con la profundidad de su nivel. El reloj solo lo corta cuando está apurado.
15. En la compu, a 1000 de ancho, la planilla ya no baja de tres renglones: si no entra, el panel crece hacia abajo.

**Lo que aprendimos**
16. El revisor de diseño frenó dos vueltas. Las causas: faltaban estados, la fila no estaba alineada a las casillas sino al dibujo entero del tablero (lo mismo que pasó en noviembre), la planilla quedaba cortada a 1000 y, al terminar, el reloj en cero seguía "encendido". Se arreglaron todas. Ahora una prueba fija que al terminar no corre ninguno, y las otras medidas quedaron pendientes.
17. El revisor de ajedrez frenó cuatro cosas, y se arreglaron todas:
    - La regla de "no alcanza para mate" daba tablas en siete posiciones donde hay mate posible.
    - Analizar decía "sin reloj" de una partida jugada con reloj.
    - Deshacer después de perder por tiempo sacaba una jugada que no tenía la culpa.
    - Tu reloj podía quedar frenado para siempre después de un momento crítico.
18. Encontré algo yo: si el reloj del motor llegaba a cero justo cuando jugaba, la jugada pasaba igual. Ahora pierde por tiempo.

**Lavados de cara que vio el revisor** (a Relleno)
19. En la compu, el panel de Posiciones ya tiene nueve filas, y cada cosa nueva le saca alto a la planilla. Habría que decidir qué tiene que estar siempre a la vista.
20. En la compu, el final de Posiciones se parte en dos renglones porque "Otra vez" le come el ancho.
21. El aviso "Sin micrófono" tapa Abandonar en el celu, y en la compu otro aviso tapa las letras del tablero. Ya pasaba antes.
22. El momento crítico, la gente y Maia gastan reloj fuera del tope de tiempo del motor. Hay que medirlo en el celu con 3 + 2.

**Necesito de vos**
23. Propongo sumar un color "poco tiempo" al sistema de diseño: el rojo de los errores graves, con nombre propio, para que no se confunda con una categoría. Hoy lo usa solo el reloj, por su cuenta. Cambiar el sistema de diseño de noche no se hace. Si decís "dale", se suma.
24. Sigue esperando lo de anoche: el renglón de "estás acá" de la planilla ("dale con la A") y los criterios del revisor de ajedrez ("dale con las recomendaciones").

**Segundo ítem: esta noche fue de Arreglos.** La próxima toca compu.

**Lo que sigue** la próxima noche: la etapa 4 queda en "Lo que ya estaba de Posiciones y Armar". Arranca por "[celu] «Mueven» de Armar con pastillas", con la prevención "Un estado del arnés que no llega es un error" antes. De segundo va el primero de la compu.

Para contestar o pedir algo, abrí una sesión nueva y decile "el 4": ya sabe leer este resumen. Acá solo preguntas sobre lo que hice esta noche.
