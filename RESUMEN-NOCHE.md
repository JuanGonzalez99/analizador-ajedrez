# Resumen de la noche (18-dic)

**Versiones nuevas: v1.52 y v1.53**

**Qué hice**
1. **El momento crítico** (v1.52, a prueba). En Posiciones, cuando el motor juega y te deja una posición donde hay una sola jugada que sirve, o un mate en 3 o menos, la caja de la Nota se abre sola. Arriba dice "Momento crítico: ¿qué ves?" en ámbar, y adentro, en gris, "Contalo antes de jugar la 12". No dice qué hay y no te traba el tablero. Si querés dictar, tocás Nota como siempre. Cuando movés, desaparece. Captura `v152-variantes-y-ganadora.png` (a la derecha, cómo quedó en el celu) y `v152-compu-1366.png`.
2. Cuándo frena lo fijó primero el revisor de ajedrez, antes de dibujar nada. Es la misma cuenta del "Genial, era la única" de la tarjeta, pero hecha antes de que juegues. Si la encontrás, la tarjeta te lo va a decir así. No frena si la jugada es recapturar lo que te acaban de comer, ni con la partida ya decidida, ni en el libro, ni si pediste la Pista. Frena como mucho dos veces por partida, con tres jugadas de distancia entre una y otra. En partidas armadas de nivel club sale unas 0,6 veces por partida, y en 6 de cada 10 partidas no frena nunca.
3. Con esto se cierra la etapa **Pensar en voz alta**. La que sigue es el **Explorador de aperturas**.
4. **Una partida daily ya no dice "Pensó: sin reloj"** (v1.53). Era falso, porque el PGN sí trae reloj. Ahora dice "diaria". Si una partida trae reloj pero su ritmo no se puede leer, dice "sin medir". Captura `v153-diaria.png`.
5. (No se ve) El arnés ahora vigila que nada se corra en Posiciones mientras el motor piensa y contesta. No encontró nada.

**Qué elegí por vos**
6. La forma salió de **cuatro variantes** (la tira, en la captura), y ganó la C con ajustes: que se abra la caja de la Nota con la pregunta. La A cambiaba el renglón de arriba, que dice tu color y el nivel, y además compartía lugar con la Pista. La B era una tarjeta nueva que empujaba los botones justo cuando los ibas a tocar. La D reemplazaba la tira de jugadas y le ponía un marco al tablero. Si no te copa, se da vuelta.
7. **No traba el tablero.** Trabarlo se siente como un castigo, y la caja abierta ya te frena. Si movés sin escribir nada, no queda ninguna nota.
8. No arranca el micrófono solo y no suena: el navegador pide igual que toques algo, y un segundo sonido encima del de la jugada lo elegirías vos.
9. Si volvés con Deshacer a la misma posición, no frena de nuevo: ya la viste.

**Esperan tu respuesta** (quedan anotadas en la hoja; mientras tanto sigue así)
10. Hoy frena solo cuando hay **una única** jugada buena. Si una pieza se puede ganar de dos maneras distintas, no frena, y eso es lo que más se escapa en el club. Recomiendo verlo primero en uso.
11. Para el mate usa "mate en 3 o menos" fijo, y no tu ajuste "Mate a la vista". Recomiendo que use tu ajuste.

**Lo que aprendimos**
12. El revisor de ajedrez encontró que, si tocabas Pista mientras el motor pensaba, salían juntas la pista y la caja del momento crítico. Ya está arreglado. La regla nueva: lo que se decide en segundo plano se vuelve a revisar justo antes de mostrarlo.
13. Las pruebas del criterio seguían pasando aunque rompiera tres de sus reglas: el orden entre ellas, el signo del mate y los cortes. Sumé esos casos, y desde ahora el revisor de ajedrez prueba siempre esas tres cosas.
14. El revisor de UX vio que el texto gris de la caja salía en el gris del navegador, que casi no se lee. Ya está arreglado. Quedaron pendientes dos medidas para el arnés: el color de esos textos de ayuda, y si un aviso nuevo tapa el tablero.

**Lo que vieron los revisores** (a Arreglos y Relleno)
15. Arreglos: en el celu, "Ver la jugada" se sale del botón Pista (ya estaba antes de hoy).
16. Relleno: el texto para el profe todavía no dice en qué jugadas frenó la app, ni si dejaste nota ahí.

**Ojo**
17. Hoy chess.com sí contestó. El revisor bajó partidas de una cuenta pública para probar lo de la daily. Ayer no andaba, y por eso el criterio de "acá se te fue" se armó con partidas inventadas. Ahora se puede medir con las tuyas.

**Segundo ítem: esta noche fue de Arreglos** (la daily). La próxima toca uno de compu.

**Lo que sigue** la próxima noche: de la etapa, "De dónde salen los números" (Explorador de aperturas). De segundo, el primero de la compu: "Las tres mejores todavía se corren con una explicación de dos renglones".

Para contestar o pedir algo, abrí una sesión nueva y decile "el 4": ya sabe leer este resumen. Acá solo preguntas sobre lo que hice esta noche.
