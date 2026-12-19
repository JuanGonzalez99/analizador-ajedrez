# Resumen de la noche (19-dic)

**Versiones nuevas: v1.55 y v1.55.1**

**Qué hice**
1. **Aprender, un módulo nuevo en la barra de abajo** (v1.55), con el gorro de graduado. Su entrada es el explorador de aperturas armado con tus partidas. Arriba elegís Blancas o Negras, abajo va el tablero grande, y después el nombre de la apertura con su código (por ejemplo "Defensa siciliana B27") y las jugadas hasta ahí, que se pueden tocar para volver. Al final, una tabla con cada jugada que se jugó desde esa posición en tus partidas: en cuántas y cuántos puntos sacaste, con las tablas como ½. Si tocás una fila, bajás a esa jugada. Captura `v155-variantes-y-ganadora.png`.
2. Las partidas salen de tu chess.com: todas, de todos los meses y de todas las cadencias, sin las 960 ni las que arrancan con ventaja. Mientras se leen, el tablero ya está y una barra dice "Leyendo tus partidas de chess.com: 4 de 14 meses" (`v155-carga-412.png`). Se mira hasta la jugada 12 y, cuando llegás ahí, lo dice (`v155-tope-386.png`).
3. **En la compu** el tablero ocupa todo el alto y el panel queda a la derecha. Si pasás el mouse por una fila, su jugada se dibuja en el tablero. Con ← volvés una jugada, y con ↑ ↓ y Enter recorrés la tabla. Capturas `v155-compu-variantes-y-ganadora.png` y `v155-compu-1366-foco.png`.
4. **Lo que juega la gente (lichess) todavía no está.** Desde la nube los tres sitios de lichess dan "no permitido" (abajo, en Necesito de vos). La tabla está pensada para sumarle esa columna al lado sin rehacerla.
5. **Los nombres largos ya no corren las tablas de costado** (v1.55.1). En el celu, el Resumen de una partida con dos nombres de 25 letras se salía de la pantalla: ahora el nombre se corta con "…". En la compu a 1000, la planilla con reloj y el Resumen tampoco se salen. Con nombres normales no cambia nada.
6. (No se ve) El arnés ahora vigila que nada se corra cuando se abre sola la caja del momento crítico. No encontró nada.

**Qué elegí por vos**
7. **El lugar salió de cuatro variantes**, y el revisor eligió el módulo "Aprender" con el tablero grande y la tabla de números. Las otras tres eran colgarlo del inicio de Análisis (pero eso es "tu mes"), ponerlo como botón de Posiciones (que arranca partidas, no te lleva a estudiar) o un módulo "Aperturas" con barras de frecuencia (las barras repetían el número con lo más brillante de la pantalla). Se llama "Aprender" para que, cuando lleguen las lecciones, entren ahí sin renombrar nada. Si no te copa, se da vuelta.
8. **La compu llevó una segunda tanda**, porque en la primera las cuatro eran el celu reacomodado. Ganó la del tablero alto con el panel libre al lado. Las otras eran el panel como tarjeta, todo dado vuelta o el nombre arriba a todo el ancho.
9. **Se cuenta por orden de jugadas, no por posición.** Si llegás a la misma posición por dos caminos, son dos filas. En tus partidas casi no pasa en las primeras jugadas.
10. **Las cadencias van juntas**, sin filtro. Si querés ver solo las de 10 minutos, se suma.
11. **Atrás del celu sale del módulo** y no vuelve una jugada: para eso están las jugadas de arriba, que se tocan.
12. **El rumbo propuso cambiar las instrucciones de la tarea y de `CLAUDE.md`, y no lo apliqué.** Son tres cosas: que lo que gasta la noche no sea motivo para saltear el segundo ítem; que si un domingo la tarea no corre, la revisión del criterio se haga la primera noche que corra; y que lo de "403 del proxy" sea regla de cualquier hora y no solo de la noche. Son las reglas con las que trabajo y prefiero que las confirmes vos. Si te copan, decí "el 12".

**El rumbo**
13. La semana fue muy buena: once versiones y dos etapas terminadas (el análisis después de jugar y pensar en voz alta). Ahora va el Explorador.
14. Lo primero del Explorador estaba trabado por la red y nadie lo había anotado. Por eso se dio vuelta el orden: primero la pantalla con tus partidas (lo de hoy), y los números de la gente cuando sumes los sitios. Además se limpió la hoja: lo hecho se pasó al archivo de lo hecho, salió un ítem repetido y "adiviná la jugada" pasó a Relleno, porque es una idea y no algo que pediste.
15. Los arreglos se juntaron (hay 12) porque el segundo ítem de la noche se salteó varias veces. Las prevenciones pendientes también son muchas (56): mañana, domingo, la revisión del criterio las tiene que juntar.

**Lo que aprendimos**
16. El revisor de ajedrez probó el explorador con tus 269 partidas reales y encontró tres cosas, ya arregladas. Al llegar al tope de 12 jugadas, decía "ninguna partida tuya siguió desde acá", y era falso en 241 lugares. Después de 2…Nc6 el título decía "Variante normal", porque la cuenta del nombre se reescribió en vez de reusar la de la tarjeta. Y entraba una partida tuya de 2021 que arrancó con ventaja. Quedó una prueba para cada una.
17. El revisor de UX vio que mis capturas "de celu" de la segunda tanda en realidad eran de compu. Ahora el arnés avisa si eso pasa.
18. También vio que con el teclado la fila elegida no dibujaba su jugada en el tablero, como sí lo hace el mouse. Ya está arreglado. Queda pendiente una medida que compare el foco con el hover en toda lista.

**Lo que vieron los revisores** (a Relleno)
19. A Aprender le falta copiar la posición o abrirla en Posiciones para jugarla, y que al recargar quedes en la misma línea.
20. En la compu, cuando hay pocas jugadas, la mitad de abajo del panel queda vacía. La va a llenar la columna de la gente.
21. Las partidas con ventaja sí cuentan en el Mes y en la precisión del inicio, porque se decidió así hace tiempo. Tenés una sola, de 2021. Hay que decidir si van aparte, como en el explorador.

**Necesito de vos**
22. **Que sumes `explorer.lichess.ovh`, `database.lichess.org` y `lichess.org` a los sitios del entorno "Analizador ajedrez"** (Configuración del entorno, en claude.ai/code). Hoy dan 403 del proxy. Sin eso, el resto del Explorador (lo que juega la gente, el motor que juega como la gente) no puede avanzar. Después hay que probarlo desde una sesión con el pedido real.

**Segundo ítem: esta noche fue de compu** (los nombres largos). La próxima toca uno de Arreglos.

**Lo que sigue** la próxima noche: es domingo, así que van la revisión del criterio (que tiene que juntar las 56 pendientes) y la pasada del revisor de ajedrez sobre tus partidas. Lo que queda del Explorador espera a lichess, así que el primer ítem es el primero de Relleno ("El texto de las jugadas por debajo de 4,5"). De segundo, el primero de Arreglos: "De qué lado jugás sale de dos fuentes".

Para contestar o pedir algo, abrí una sesión nueva y decile "el 4": ya sabe leer este resumen. Acá solo preguntas sobre lo que hice esta noche.
