# Resumen de la noche (16-dic)

**Versión nueva: v1.50**

**Qué hice**
1. **Jugar la mejor con un toque** (v1.50, a prueba). En una jugada, tocás el cuadrito **Mejor** (el que dice "Bb5 ▸") y la app abre la variante con esa jugada en lugar de la tuya. Es lo mismo que tocar la primera de las tres mejores, pero sin abrirlas. El ▸ tenue aparece solo cuando hay algo para jugar. Si tu jugada ya era la mejor, o el motor todavía está pensando, el cuadrito queda quieto como antes.
2. **"›" sigue la línea del motor.** En la variante, cuando llegás al final, "›" (o deslizar, o la flecha del teclado) juega la que esperaba el motor, de los dos lados. Mientras piensa la última, "›" queda apagado un momento hasta que llega.
3. **La flecha verde tiene su propio botón.** Ya no se prende tocando el cuadrito Mejor. En el celu es un botoncito ↗ al costado del tablero, arriba a la derecha, a la altura de la fila 8. Girar sigue abajo, a la altura de la fila 1. Prendido se ve verde. En la compu va en la barra de abajo del tablero, como "↗ Flecha", con la tecla **m**. Captura `v150-antes-despues.png`: antes y ahora en tu celu.
4. (No se ve) El arnés ahora vigila que nada se corra cuando algo cambia solo, sin que toques nada: la última partida que se analiza sola y el análisis del mes. Hoy no encontró nada.
5. (No se ve) La hoja ahora dice cuánto gasta una noche normal: entre 120 y 170 pasos y entre 4 y 7 M. Esa línea del resumen va a salir solo cuando una noche se pase.

**Qué elegí por vos**
6. Cómo se toca la mejor salió de **siete variantes en dos tandas** (tiras `mq-mejor-412-tira-device.png` y `mq2-412-device.png`). En la primera, el revisor no eligió ninguna. Dos repetían el botoncito en la esquina del cuadrito que ya se había descartado en noviembre. Otra escondía el toque en la punta de la flecha. Y la de "Jugarla" en el texto de la tarjeta servía en pocas jugadas, porque "La mejor era…" sale en 5 de cada 24. En la segunda ganó la **E**: el cuadrito juega y la flecha se va al costado del tablero. Así cada cosa queda a un toque, y ni la tarjeta ni el tablero se mueven entre jugadas. Si no te copa, se da vuelta.
7. **Lo grande: la flecha ya no se prende desde el cuadrito**, como era desde noviembre. Ahora está al costado del tablero (captura `v150-antes-despues.png`). Si preferís cómo era antes, decilo.
8. En la compu el botón dice "Flecha" además del ícono: una flecha en diagonal sola no se entiende.
9. Al arrancar una partida, el costado derecho del tablero llega a tener tres cosas (la flecha arriba, el › en el medio y Girar abajo). Lo acepté, porque Girar se va después de la apertura.
10. **El segundo ítem de la noche no lo tomé.** Tocaba uno de Arreglos (la partida diaria que dice "Pensó: sin reloj"), pero la noche ya estaba en el tope de lo que gasta una normal, y ese arreglo necesitaba también al revisor de ajedrez. Igual cuenta como su turno: la próxima noche toca uno de compu.

**Lo que aprendimos**
11. Dos de las primeras variantes repetían una forma ya descartada, porque no busqué lo que se había decidido sobre ese cuadrito. Ahora, antes de dibujar sobre algo que ya existe, se busca en el traspaso lo que se descartó ahí.
12. El mono avisó 11 veces de 30 que el progreso de una partida no cuadraba con las jugadas pintadas. No era la app: desde la v1.43 las jugadas que esperan al motor también se pueden tocar, y el arnés las contaba como analizadas. Ya cuenta bien, y hay un paso nuevo: si cambia qué lleva una marca de la app, se busca quién la lee en las pruebas.
13. Cuando el cuadrito Mejor no tenía nada para jugar, en la compu seguía pareciendo tocable (con la manito y el borde al pasar el mouse). Quedó arreglado, y la medida general para todo botón que en algún estado no hace nada quedó pendiente.

**Lo que vio el revisor de código**
14. Dos pruebas que no cuidaban lo que decían cuidar: una apuntaba a un nombre que ya no existe. Además, lo del reloj en el texto para el profe se podía perder sin que nadie se enterara, y el archivo de Posiciones creció un tercio en la semana: conviene partirlo en tres. Todo eso fue a Relleno, en la tanda de limpieza de código. No encontró errores de la app.

**El mono**
15. 30 recorridos. Lo único que saltó fue la regla vieja del 12: la app no rompió nada.

**Segundo ítem: esta noche era de Arreglos** (no se tomó, ver el 10). La próxima toca uno de compu.

Capturas: `v150-antes-despues.png` (antes y ahora en tu celu), `v150-celu-412.png` (una jugada con error, la flecha prendida y después de tocar Mejor), `v150-flecha-1366.png` (la compu, con "Flecha" prendida) y las dos tiras de variantes.

**Lo que sigue** la próxima noche: de la etapa, "A prueba: «acá se te fue»". De segundo, el primero de compu: "Las tres mejores todavía se corren con una explicación de dos renglones".

Para contestar o pedir algo, abrí una sesión nueva y decile "el 4": ya sabe leer este resumen. Acá solo preguntas sobre lo que hice esta noche.
