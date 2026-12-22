# Resumen de la noche (22-dic)

**Versión nueva: v1.60.1**

**Qué hice**
1. **En Aprender, lo que juega la gente al lado de tus partidas** (v1.60). Cada jugada de la tabla tiene dos grupos de números: Vos (Partidas, Sacaste) y La gente (La juega, y "Blancas sacan" o "Negras sacan" según tu color). Los números de la gente salen de un millón de partidas de lichess de 800 a 1400, y se bajan la primera vez que entrás a Aprender. Captura `v160-gente-celu.png`.
2. Aparecen también las jugadas que la gente hace seguido (3 % o más) aunque vos nunca las hayas jugado, con "0" y "—". Se pueden tocar para bajar. Por ejemplo, después de 1.e4 e5 ahora está 2.Qh5.
3. Abajo de la tabla dice de cuántas partidas sale lo de la gente ("La gente: 23.606 partidas pasaron por acá"). Si en esa jugada son menos de 10, "sacan" va "—", porque con tan pocas el porcentaje no dice nada.
4. Cuando la gente se termina (pasada la jugada 6 u 8 casi siempre), las columnas quedan con "—" y un renglón dice que la gente no llega hasta acá. Si no se pudo bajar, lo dice y prueba de nuevo cuando volvés a Aprender. Captura `v160-gente-fallo.png`.
5. **Tus partidas ahora se cuentan por posición, no por orden de jugadas.** Si llegaste a la misma posición por otro camino (1.c4 e6 2.d4 Nf6 en vez de 1.d4 Nf6 2.c4 e6), cuenta igual.
6. En la compu, el recuadro del teclado en una fila de esa tabla ahora rodea justo su fondo. Antes el fondo se salía 6 px por los costados. Captura `v160-foco-1366.png`.
7. **Arreglo, el segundo ítem de la noche:** en el Mes, con "Todo lo analizado", el "de N meses" de arriba cuenta solo los meses que tienen partidas de la cadencia elegida (v1.60.1). Antes nombraba meses sin ninguna partida de esa cadencia.
8. (No se ve) El arnés avisa si dos capturas con nombres distintos salen idénticas, señal de que el estado que se quería fotografiar no llegó. En su primera corrida encontró una foto repetida de más y un caso para mirar (el 12).

**Qué elegí por vos**
9. Para la tabla dibujé cuatro formas: una columna más, dos grupos (Vos y La gente), dos renglones por fila, y la gente en una tabla aparte. El revisor eligió los dos grupos: es la única que deja todos los números en columna para comparar de un vistazo. La tabla aparte iba contra lo que pediste ("en la misma fila"). Captura `v160-gente-variantes.png` (las cuatro, y a la derecha cómo quedó) y `v160-gente-variantes-1366.png` en la compu. Si no te copa, se da vuelta.
10. El revisor de ajedrez frenó la primera versión por cuatro cosas, y las cuatro se arreglaron: el conteo por posición (el 5), el "de cuántas partidas" (el 3), que en la jugada del rival "Sacan" se leía como lo que saca el que la juega (de ahí "Blancas sacan"), y que el corte en 5 % dejaba afuera 2.Qh5.
11. Queda para otra noche la otra mitad del ítem: en qué jugada se te suele ir la evaluación en cada apertura. Sale de tus partidas analizadas y necesita su propia forma.

**Lo que aprendimos**
12. La prevención nueva encontró que en la compu, a 1920, prender Nota en Posiciones sale igual que sin prenderla. Va a Relleno para ver si es la app o el arnés.
13. Las formas de la tabla se dibujaron con "bajando" y sin "falló". Ahora el arnés avisa si una maqueta tiene un estado de carga y ninguno de falla.
14. Tus partidas se contaban por orden de jugadas, y eso se había aceptado a sabiendas en la v1.55. Al poner al lado algo que cuenta por posición, salían frases falsas. Ahora hay una prueba con dos órdenes de jugadas, y una regla: lo aceptado se relee cuando entra algo que cuenta lo mismo de otra manera.
15. Quedaron cuatro prevenciones pendientes: la tabla a 386 con lo más largo, el porcentaje de afuera mirado en lo hondo, el recuadro de foco contra el fondo en toda la compu, y una prueba del título de la fila. La lista quedó en 23, más que el tope de 20; la junta la revisión del domingo.

**Segundo ítem: esta noche fue de Arreglos.** La próxima toca compu.

**Lo que sigue** la próxima noche: la otra mitad de "Tus partidas al lado de la gente" (en qué jugada se te va la evaluación), con variantes. De segundo, el primero de compu, "Dónde aparece el aviso de un toque en la compu". Antes, la primera prevención pendiente.

Para contestar o pedir algo, abrí una sesión nueva y decile "el 4": ya sabe leer este resumen. Acá solo preguntas sobre lo que hice esta noche.
