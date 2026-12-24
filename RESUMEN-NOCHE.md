# Resumen de la noche (24-dic)

**Versión nueva: v1.62.1** (pasa por la v1.62)

**Qué hice**
1. **El rival juega la apertura como la gente de tu nivel** (v1.62). Si el link de Posiciones trae `gente=si`, el motor (o Maia) elige sus jugadas como las elige la gente de 800 a 1400 de lichess. Es el mismo millón de partidas del explorador de Aprender. Si el 61 % juega 2.Nf3, sale casi siempre 2.Nf3; y si a tu nivel se juega mucho 3…Nf6?? en el mate del pastor, también te va a salir. Sigue así hasta que la partida llega a una posición que la gente casi no jugó, casi siempre entre la jugada 4 y la 7, y desde ahí juega por su cuenta. Captura `v162-gente.png`.
2. Debajo de las jugadas, el renglón dice cuánta gente juega la última: "El motor juega como la gente de 800 a 1400: 1.e4 la juega el 66 %." Cuando se termina: "Después de 3.Bxa6 la gente casi no llega: el motor juega por su cuenta."
3. Con una apertura en el link (`apertura=`), la gente elige solo entre las jugadas de esa apertura: "Defensa siciliana. El motor la sigue como la gente: 2.Nf3 la juega el 43 %." `PROFE.md` lo explica para tu profe.
4. Con esto se cierra la etapa del **Explorador de aperturas**. La que sigue es **Posiciones**, empezando por "La partida contra el motor sobrevive a salir".
5. **Arreglos, el segundo ítem de la noche** (v1.62.1): el Mes vacío ya no dice "Ninguna de estas partidas es de ese usuario." cuando la causa era otra. Ahora dice el motivo, por ejemplo "La partida analizada no entra en los números: es por correspondencia, que no tiene reloj comparable.", o junta varios (con asistencia, sin jugadas tuyas, por correspondencia). Y ya no queda el selector de cadencia del mes anterior. Captura `v1621-mes-vacio.png`.
6. (No se ve) Antes de los ítems hice la primera prevención pendiente. Ahora el arnés dispara cada aviso desde el botón que lo hace aparecer, y con su texto más largo. Encontró casos nuevos en los que el aviso tapa lo que tocaste, también en el celu: la fila de abajo de todo en el inicio y en Mis posiciones. Se sumaron al ítem del aviso que espera la tanda de día.

**Qué elegí por vos**
7. Lo de la gente va en el link y no en un botón de "Cómo se juega", porque la práctica la arma el profe, igual que la apertura. Si lo querés sin link, quedó en Relleno ("La gente sin link"). Si no te copa, se da vuelta.
8. El criterio, con el revisor de ajedrez: el rival elige solo entre las jugadas que juega al menos el 3 % de la gente, que son las mismas que ves en Aprender. Con variedad "mucha" entran también las de 1 a 3 %, como 2.f4. Con "ninguna", siempre la más jugada. El nivel no cuenta mientras juega la gente, igual que con el libro.
9. El renglón no dice quién jugó ("1.e4 la juega el 66 %" y no "el motor jugó 1.e4"). Así sigue siendo cierto si cambiás de color a mitad de partida: el revisor de ajedrez frenó la primera versión justo por eso.
10. Los textos los ajustó el revisor de UX: "la gente casi no llega" y no "se terminaron las partidas de la gente", que se leía como partidas terminadas de jugar; y "La partida analizada no entra…" en el Mes.
11. "Jugar con reloj" pasó al final de Posiciones (el ítem ya lo decía) y "Lo que ya estaba de Posiciones y Armar" también, porque se toma de yapa.

**Lo que aprendimos**
12. El revisor de ajedrez frenó la primera vuelta por cuatro frases falsas, todas arregladas: le atribuía al motor una jugada tuya, decía "como la gente" cuando la jugada era del libro, ponía ">99 %" en jugadas que hace todo el mundo, y `PROFE.md` traía un ejemplo hecho de memoria. Ahora una prueba recorre una partida entera y exige que ninguna frase diga quién jugó.
13. Una cuenta del Mes juntaba "ninguna de las 3" con "hay 2 a otra profundidad", y las dos mitades no daban el mismo total. Ahora la prueba tiene esa combinación.
14. Prevenciones pendientes: sumé dos, que los estados de un mismo corte se digan con el mismo verbo y que el arnés arme un Mes vacío para medir lo que se abre sin nada. Saqué la del aviso, que hice hoy.

**Lavados de cara que vio el revisor**
15. El Mes vacío entero: las secciones y "Cómo se leen estos números" se abren sin nada, y la lista dice "85 de precisión" justo debajo de "no entra en los números". Va a Relleno.
16. Otros cuatro a la hoja: el Mes salta 30 px mientras analiza con la máquina cargada (Relleno); "Todo lo analizado" descarta sin contarlas las partidas cuyo análisis no cuadra (Arreglos); un FEN con los enroques en "-" no encuentra la posición de la gente (Arreglos); y que la gente siga después de una `linea` (Relleno).

**Segundo ítem: esta noche fue de Arreglos.** La próxima toca compu.

**Lo que sigue** la próxima noche: "La partida contra el motor sobrevive a salir" (Posiciones), con variantes. De segundo, el primero de "La compu, lo que quedó". Antes, la primera prevención pendiente (los estados de un mismo corte, con el mismo verbo).

Para contestar o pedir algo, abrí una sesión nueva y decile "el 4": ya sabe leer este resumen. Acá solo preguntas sobre lo que hice esta noche.
