# Resumen de la noche (17-dic)

**Versión nueva: v1.51**

**Qué hice**
1. **"Acá se te fue"** (v1.51, a prueba). Cuando abrís una partida que perdiste y ya estaba analizada, se abre directo en la jugada donde se te fue. El título de la tarjeta lo dice: "21... Rh6 — Error · acá se te fue". Sobre la curva aparece un banderín chiquito que marca esa jugada. Y el Resumen arranca con "Se te fue en 21... Rh6 ›", que te lleva ahí con un toque. Captura `v151-variantes-y-ganadora.png` (a la derecha, cómo quedó en tu celu) y `v151-compu-1366.png`.
2. Cuál es esa jugada lo decidió primero el revisor de ajedrez, antes de dibujar nada. No es la caída más grande de la partida. Es la peor jugada tuya entre la última vez que estabas bien (−1 o mejor) y el momento en que quedó perdida (−3, sin volver). Además tiene que ser Error, Omisión o Error grave. Si la partida se fue de a poco, si la perdiste por tiempo estando bien o si nunca estuviste bien, no marca nada. Tampoco marca nada en las ganadas ni en las tablas.
3. Con esto se cierra la etapa "El análisis después de jugar". La que sigue es **Pensar en voz alta**, y lo primero es "El momento crítico".
4. (No se ve) El arnés ahora vigila que nada se corra mientras se completan solas las jugadas que encadenás en la variante, y mientras la barra pasa de "en vivo" a firme. No encontró nada. De paso apareció que una de esas medidas llegaba tarde y no medía nada sin avisarlo: ahora lo dice.

**Qué elegí por vos**
5. La forma salió de **cuatro variantes** (la tira, en la captura). Ganó la D con ajustes. A, una raya roja en la curva, no se entendía sin texto. B, un renglón fijo entre la curva y los cuadritos, ocupaba lugar en toda la partida para algo que se usa una vez. C, la curva pintada de rojo desde esa jugada, tapaba la evaluación. Si no te copa, se da vuelta.
6. **Lo grande: la tira de jugadas no lleva marca**, aunque la hoja lo pedía. En el celu la tira muestra unas cinco jugadas, así que la marca casi nunca estaría a la vista. Además, una raya sobre la jugada elegida se confunde con el subrayado de "estás acá". Lo marcan la curva, la tarjeta y el Resumen.
7. El banderín es blanco y no rojo. Esa jugada puede ser un Error (naranja), y el rojo es solo de Error grave.
8. "Se te fue en…" no lleva cifras. Las cifras, contadas desde tu lado, contradecían el signo de la barra, que las cuenta desde las blancas.
9. La primera vez que analizás una partida, la app no salta sola a la jugada cuando termina: a esa altura ya estás mirando otra cosa. Aparecen el banderín y el renglón del Resumen.
10. En la compu, la curva quedó 8 px más abajo de la tarjeta (entre 1280 y 1366, y en tres columnas), para que el banderín tenga aire. Lo hice en todas las partidas, así la curva no cambia de lugar según la partida.
11. En la compu, entre 1000 y 1280 de ancho, si el título de la jugada es muy largo "· acá se te fue" no entra y no se muestra. Preferí eso a que la tarjeta crezca. Lo siguen diciendo el banderín y el Resumen.
12. Algo que vio el revisor de ajedrez y dejé así mientras esto está a prueba: la marca y la frase "pasa de parejo a perdiendo" a veces caen en jugadas distintas de la misma partida. Las dos son ciertas, pero cuentan dos historias. Si te choca, decilo.
13. **El segundo ítem de la noche no lo tomé.** Tocaba uno de compu ("Las tres mejores todavía se corren…"), pero la noche ya iba por encima de lo que gasta una normal. Igual cuenta como su turno: la próxima noche toca uno de Arreglos.

**Lo que aprendimos**
14. Elegí entre variantes de compu que no mostraban lo que se decidía: el renglón de la B no aparecía a 1366, y la D quedaba detrás de la pestaña Resumen cerrada. Ahora el arnés avisa cuando lo nuevo de una variante no se ve en algún tamaño. Lo probé con esas mismas variantes y marca justo esos casos.
15. El revisor de UX vio dos cosas que se podían ver antes. En la compu, el banderín quedaba pegado a la tarjeta. En el celu, tocar "Se te fue en…" dejaba la pantalla en el Resumen, sin la tarjeta a la vista. Ya están arregladas. Quedaron pendientes dos prevenciones: una partida perdida en las capturas de todas las noches (hoy son todas ganadas, así que nada de esto pasa por el arnés) y una regla en el "mono" que use la app sola.
16. Las pruebas del criterio pasaban igual con el código roto en cinco reglas. Sumé un caso por regla, y el revisor de ajedrez ahora prueba cada criterio rompiéndolo a propósito.

**Lo que vio el revisor de ajedrez** (a Arreglos y Relleno)
17. Error que ya estaba, más visible desde hoy porque es la tarjeta que ves al abrir una perdida: "Tu dama de f5 queda sin defender" cuando sí está defendida, por un peón clavado por la misma dama que come. Pasa en el 2 % de esas frases. Fue a Arreglos, con un caso parecido: "se llevaba el peón" cuando lo que se pierde es un caballo.
18. Falta una frase para el ataque doble que tu jugada le deja al rival (Relleno).

**Ojo**
19. chess.com contestó "Archive crawl was too heavy" cuando pedí tus partidas de noviembre y diciembre. El modo automático frenó un segundo intento, un pedido de la terminal a chess.com hecho de otra forma, así que no lo hice. El criterio se fijó con 12 partidas armadas contra el motor y no con las tuyas. Esas partidas se pierden casi siempre de un golpe, y en el club se pierde más de a poco. Cuántas partidas tuyas quedan sin marca se mide cuando la API vuelva a responder. Si querés que la noche pueda reintentar, se cambia en la tarea.

**Segundo ítem: esta noche era de compu** (no se tomó, ver el 13). La próxima toca uno de Arreglos.

**Lo que sigue** la próxima noche: de la etapa, "El momento crítico" (Pensar en voz alta). De segundo, el primero de Arreglos: la daily que dice "Pensó: sin reloj".

Para contestar o pedir algo, abrí una sesión nueva y decile "el 4": ya sabe leer este resumen. Acá solo preguntas sobre lo que hice esta noche.
