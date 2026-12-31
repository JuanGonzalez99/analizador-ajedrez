# Resumen de la noche (31-dic)

**Versión nueva: v1.69.1**

**Qué hice**
1. **En la compu, Posiciones ya se juega con el teclado** (v1.69). Con Tab llegás al tablero. Las flechas mueven un cuadrito verde de casilla en casilla, y Enter toca la casilla igual que el mouse: elegís la pieza, elegís adónde va, y si corona se abre la columna para elegir la pieza. Escape suelta la pieza elegida. Si jugás con el mouse, ← → siguen pasando jugadas como antes.
2. **La P pide la Pista** (v1.69), como la N ya abría la Nota. Al pasar el mouse por el botón, dice "Pista (P)".
3. **Con `?` ves todos los atajos de Posiciones** (v1.69). Se abre "Cómo se juega" bajado hasta una lista al pie, igual que en la Partida. Mientras el tablero tiene el foco del teclado, debajo de las letras aparece un renglón chico: "Flechas: elegís la casilla · Enter: la tocás · Esc: soltás la pieza · ?: todos los atajos". Foto: `v169-para-juan.png` (arriba las cuatro variantes; abajo lo que quedó, con los mismos datos, y el cuadrito sobre la pieza elegida).
4. **La tarjeta ya no dice "Atrapa…: no tiene salida" de una pieza que se salva** (v1.69.1). Antes solo miraba si la pieza podía escaparse o comer al que la ataca. Ahora también mira si otra pieza puede tapar el ataque o defenderla. Ejemplos: en 19...Bd6, Bf4 tapa a la dama, y en 4...Be4, f3 tapa a la torre. Además, "Atrapa" se dice solo si el motor de verdad gana la pieza. En 18...Be7, c4 contraataca y queda parejo, así que ya no se dice. En las partidas de prueba cambian 5 tarjetas, todas ciertas en el tablero, y ninguna se contradice con el motor.
5. (No se ve) El arnés de capturas avisa cuando una fila de una lista cambia de alto entre dos estados de la misma pantalla. Por ejemplo, un título que pasa a dos renglones al entrar a Editar.

**Qué elegí por vos**
6. Para la ayuda de atajos hubo cuatro variantes. La A la pone al pie de "Cómo se juega", como en la Partida. La B es un renglón fijo al pie del panel. La C es una hoja propia en el medio. La D es un renglón bajo el tablero cuando lo enfocás. El revisor eligió la A y le sumó el renglón de la D. Así `?` hace lo mismo en las dos pantallas, no tapa el tablero, y el renglón avisa que con el foco en el tablero las flechas ya no pasan jugadas. Si no te copa, la B es la que está siempre a la vista.
7. Para la Pista elegí la P, aunque en la Partida la "p" va al error anterior. Son pantallas distintas, y con la N ya pasaba lo mismo. "Otra vez" quedó sin atajo, porque se usa una vez por partida.
8. De segundo tocaba el primero de Arreglos, "La frase de pérdida". Lo salteé y tomé el siguiente. A ese le falta solo la parte de fondo, que es analizar una posición más. Eso cambia lo que se analiza y lo que se guarda en la nube, y anoche quedó medido que lo que hoy se calla le costaba al rival casi dos peones o más. Para una noche vale poco y es mucho riesgo. Sigue primero en la lista, y conviene hacerlo de día.

**Lo que aprendimos**
9. El revisor de UX frenó la primera versión del teclado por tres cosas. Al coronar con teclado se perdía el foco y había que volver con cuatro Tab. El cuadrito verde casi no se veía sobre las casillas oscuras. Y sobre la pieza elegida se pegaba al marco violeta. Las tres se arreglaron esta noche: el foco vuelve al tablero, el cuadrito lleva una raya oscura por dentro y el marco violeta se corre. Quedaron pendientes tres medidas para el arnés: adónde va el foco después de cerrar algo, el contraste del aro de foco contra lo que tiene al lado, y las marcas encimadas en una casilla.
10. El revisor de ajedrez frenó la primera versión de "Atrapa" por tres cosas. Daba por salvada una pieza tapada con un peón que el mismo atacante se come, y eso renueva la trampa. Comparaba contra lo que vale la pieza y no contra lo que se gana en el cambio, así que se callaba una trampa que gana la calidad. Y faltaba la prueba de la regla nueva. Las tres se arreglaron esta noche. Quedó pendiente una regla para el barrido de frases que lo controle con la jugada del motor.

**Lavados de cara que vio el revisor** (a Relleno)
11. Al abrir los atajos con `?`, el menú baja tanto que arriba quedan las pastillas de "Variedad" sin su título.

**Necesito de vos**
12. Siguen esperando las de las noches anteriores. Para el color "poco tiempo" en el sistema de diseño, alcanza con un "dale". Para el renglón de "estás acá" de la planilla, "dale con la A". Para los criterios del revisor de ajedrez, "dale con las recomendaciones".

**Segundo ítem: esta noche fue de Arreglos.** La próxima noche toca compu.

**Lo que sigue** la próxima noche: de la etapa, "Arrastrar piezas en Posiciones y en Armar", con la prevención "Lo abierto que no tiene nada" antes. De segundo, el de compu.

Para contestar o pedir algo, abrí una sesión nueva y decile "el 4": ya sabe leer este resumen. Acá solo preguntas sobre lo que hice esta noche.
