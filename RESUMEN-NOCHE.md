# Resumen de la noche (20-dic)

**El criterio del revisor** (revisión del domingo)
1. Algo que corta una partida para enseñar (frena, pregunta, avisa) arranca apagado y se prende por partida. Antes de aprobar algo que aparece siempre, el revisor pregunta quién lo pidió. Sale de lo que pasó con el momento crítico, y lo tienen los revisores de UX y de ajedrez.
2. Lo que va al lado del tablero se juzga en su tamaño máximo: entrar de casualidad no cuenta. En la semana se tapó el tablero tres veces aunque la regla ya estaba escrita, así que pasa a ser una medida que corre en toda captura.
3. Una variante que no se ve en todos sus tamaños y estados no se juzga: el revisor contesta "faltan estados" en vez de elegir. Y una que repite algo ya descartado tiene que decir qué cambió.
4. Cuando algo cambia de función, cambia todo lo que promete (el puntero, cómo se ilumina, el Tab). Y el contraste se mide en la pantalla, no por cómo lo describe quien programó.
5. Un arreglo hecho para una pieza (el rey) se lleva a todas las que cumplen el mismo papel, y un dato que viaja por varios caminos tiene que llegar por todos.
6. Si una prevención lleva más de tres noches hecha por pedazos, el revisor de rumbo propone el corte mínimo.
7. Las prevenciones pendientes eran 56 y quedaron 18, juntadas en principios. No se archivó ninguna.

**Versiones nuevas: v1.56 y v1.56.1**

**Qué hice**
8. **Las jugadas de la tira y de la planilla se leen mejor al sol** (v1.56). Las del rival se apagaban con transparencia y quedaban muy por debajo del mínimo de contraste. Ahora tienen un gris medido: siguen más quietas que las tuyas, pero se leen. El error grave volvió a ser un rojo bien rojo, y el mejor y la forzada tienen un poco más de luz, siempre del mismo color. Captura `v156-tira-celu.png` (antes y ahora).
9. En la compu pasa lo mismo en la planilla, y la primera de las tres mejores también tiene el verde un poco más claro. Captura `v156-planilla-1366.png`.
10. **De qué lado jugaste sale de un solo lugar** (v1.56.1). Si alguna vez te cambiaste el nombre en chess.com, la fila podía decir "jugaste con blancas" mientras la partida quedaba afuera de los números del Mes, y el tablero se podía abrir del lado equivocado. Ahora todo sale de tu nombre de hoy. Con tu nombre de siempre no cambia nada.
11. (No se ve) El arnés ahora mide el contraste de todo texto en cada captura, tal como queda pintado. También avisa si un contador cambia de ancho mientras cuenta solo.

**Qué elegí por vos**
12. El ítem daba tres salidas: subir la luz de los colores solo donde pintan una jugada, apagar al rival con un color, o dejarlo como estaba y escribirlo. Hice las dos primeras. Si lo dejaba como estaba, la jugada del rival seguía ilegible al sol, y si cambiaba los colores de siempre, también cambiaban el borde de la tarjeta y la marca del tablero que ya sabés leer. Si no te copa, se da vuelta.
13. La primera vuelta la frenó el revisor de UX. Para darles luz, mezclé los colores con blanco, y eso los lavaba: el grave quedaba del mismo salmón que la omisión, y la forzada del mismo gris que el rival. La segunda vuelta les da luz sin lavarlos, y él la aprobó.
14. Quedó afuera la jugada en la que estás parado (la de fondo de color), que sigue un poco baja. Arreglarla cambia cómo se marca "estás acá", y en la compu se cruza con lo que hace el mouse, así que va con variantes. Es la primera de Relleno.
15. Dejé escrito en el sistema de diseño que la jugada escrita usa una versión de cada color con más luz. Los colores de siempre no cambian. El revisor dice que eso aplica la regla de contraste que ya estaba y no cambia el sistema.

**Lo que vio el revisor de ajedrez** (8 partidas tuyas de diciembre, 573 tarjetas; a Arreglos)
16. Festejaba un ataque doble con un peón que el rival se come gratis (12.e5, después de Bxe5 quedás con un peón menos).
17. En una jugada mala decía "Es una recaptura: el material ya estaba perdido", como si eso la disculpara (58...Kxg6, y tres más en el mes).
18. Decía "Atrapa el caballo de a8" y el caballo se salvaba con un contraataque (18...Be7, después de c4). Se sumó al ítem de "Atrapa" que ya estaba.
19. Marcaba Excelente una jugada que te dejaba mate en una (47...Rc7, viene Qf3#), y la tarjeta no lo nombraba.
20. A Relleno: cuando la mala no tiene "Había", la tarjeta a veces dice solo "La posición pasa de A a B". Primero tendría que decir lo que tiene el rival.
21. Que salga Excelente con mate en una, y "Genial, era la única" por comerse una torre colgada, son decisiones de categoría. Quedaron esperándote: lo recomendado es que dejar mate en una sea Grave, y que comerse algo colgado no sea Genial.
22. El explorador de Aprender, comparado con tus 157 partidas de noviembre y diciembre, no tuvo ni una diferencia. Y "acá se te fue" marca bien en tus 4 perdidas.

**Lo que aprendimos**
23. La jugada del rival estuvo un mes por debajo del mínimo porque el contraste se medía color contra color, sin la transparencia ni el fondo de verdad. Ahora se mide en cada captura, tal como se ve.
24. La primera vuelta de los colores se midió contra el fondo y no contra los colores vecinos. Ahora una prueba exige que cada color de jugada se distinga de los otros y del rival.
25. El arreglo del lado cubrió las dos fuentes que nombraba el ítem y se le escapó una tercera: el giro del tablero. Ahora una prueba frena cualquier lugar que vuelva a decidir el lado por su cuenta.
26. Lo que encontró el revisor de ajedrez quedó juntado en una sola prevención pendiente: la tarjeta se compara con la cuenta del motor, no con atajos.

**Necesito de vos**
27. Siguen faltando los sitios de lichess en el entorno "Analizador ajedrez": `explorer.lichess.ovh`, `database.lichess.org` y `lichess.org`. Esta noche `lichess.org` y `explorer.lichess.ovh` dieron 403 del proxy otra vez. Sin eso, lo que queda del Explorador no puede avanzar.

**Segundo ítem: esta noche fue de Arreglos** (el del lado). La próxima toca uno de compu.

**Lo que sigue** la próxima noche: lo de lichess sigue trabado, así que el primero de Relleno, "La jugada elegida y las pendientes, por debajo de 4,5", que va con variantes. De segundo, el primero de compu: "[PC] Dónde aparece el aviso de un toque en la compu". Antes, otro pedazo de la primera prevención pendiente.

Para contestar o pedir algo, abrí una sesión nueva y decile "el 4": ya sabe leer este resumen. Acá solo preguntas sobre lo que hice esta noche.
