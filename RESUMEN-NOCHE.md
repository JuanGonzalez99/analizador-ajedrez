# Resumen de la noche (25-dic)

**Versión nueva: v1.63.2** (pasa por la v1.62.2, la v1.63 y la v1.63.1)

**Qué hice**
1. **Cada posición guarda su partida a medias** (v1.63). Ya no hay una sola partida en "Seguís jugando" que se pisa al abrir otro link. Ahora cada fila de Mis posiciones tiene la suya: la fila dice "Jugada 14 · le toca al motor" y tocarla sigue esa partida. La partida desde la inicial y las armadas también son filas ("Con blancas · Desde la inicial", "Armada"). La lista va ordenada por la última que tocaste. Captura `v163-mis-posiciones.png`: la lista, Editar y recién borrada.
2. **Se puede borrar**: "Editar", a la derecha de "Mis posiciones", pone una ✕ en cada fila. Al borrar sale "Borraste «…» · Deshacer", y Deshacer la devuelve a su lugar con su partida y sus notas. Mientras editás, tocar la fila no abre nada.
3. Si tocás Posición inicial (o Jugar de Armar) y esa posición tenía una partida a medias, empieza una nueva y avisa "Empezaste de cero · Recuperarla". El mismo link del profe sigue la partida; un link con otro nivel o con `critico=si` empieza de cero, con el mismo aviso.
4. "Sin terminar" ahora dice "Sin empezar": es un link que abriste y no jugaste.
5. **Compu, segundo ítem de la noche** (v1.63.2): en la tabla del inicio y en "Partida por partida", la fila marcada ya no corre el rival 3 px a la derecha.
6. Un texto (v1.62.2): con apertura y gente, cuando la gente deja de llegar dice "después de 3.Bxa6 la gente casi no llega", igual que sin apertura. Antes decía "la gente se terminó".
7. (No se ve) La primera prevención pendiente: una prueba exige que los renglones que nacen del mismo corte usen el mismo verbo. Es la que encontró el texto del 6.

**Qué elegí por vos**
8. De cuatro variantes eligió el revisor la C, con ajustes. En la C la partida vive en la fila de su posición, hay una sola lista y está "Editar". Tira `v163-variantes.png` (A: "⋯" en cada fila; B: varias en "Seguís jugando" y deslizar para borrar; C; D: una pantalla para elegir y borrar). Perdieron así: A, seis "⋯" a la vista para algo que se hace un par de veces al mes; B, el gesto no se ve y la misma posición salía dos veces; D, demasiado pesada. Se fue la sección "Seguís jugando": la partida a medias queda arriba de todo en su fila. Si no te copa, se da vuelta.
9. Varias a medias, una por posición, sin tope aparte (manda el de 60 posiciones). Mientras una fila tiene partida a medias dice la jugada y no "Lograda": lo logrado vuelve al terminarla.
10. Borrar avisa con Deshacer en vez de pedir confirmación, como dijiste el 10-dic. La ✕ va en gris y no en rojo.
11. Quedó sin hacer: con la app instalada, abrirla desde el ícono después de que Android la cerró va al inicio, y la partida queda arriba en su fila. Si preferís que abra derecho en la partida, es un cambio chico.

**Lo que aprendimos**
12. El revisor frenó la primera vuelta por tres cosas, todas arregladas. En la compu, "Editar" mostraba una pastilla al pasar el mouse y la ✕ era de 48 (ahora 32). Y el aviso decía "Deshacer" justo debajo del Deshacer de la jugada (ahora "Recuperarla"). No se vio porque el arnés no saca la compu con Editar prendido: van a Prevenciones pendientes.
13. Un error mío que agarró el arnés antes de que te llegara: la v1.63 seguía la partida vieja aunque el link fuera otro. No lo vi porque leí la salida del arnés cortada. Arreglado en la v1.63.1; ahora la salida se lee entera.
14. En las variantes, entrar a Editar hacía saltar las filas en la compu, y el rótulo decía "Mis partidas" bajo "5 posiciones". Hay una regla nueva para quien programa (el rótulo de una sección se coteja con el título de su pantalla) y una medida pendiente.
15. Una medida nueva en el arnés, `marcadaCorrida`: una fila marcada no puede correr lo que tiene adentro. Atrapó el error de los 3 px y da cero con el arreglo.
16. Las Prevenciones pendientes son 28 y el tope es 20. Las junta la revisión del domingo.

**Lavados de cara que vio el revisor**
17. En la compu, Mis posiciones a 1920 es una tira de tableritos arriba y el resto vacío. Se pregunta si conviene armarla en tarjetas con el tablero más grande. Va a Relleno.
18. El arnés vio que en Aprender la tabla salta 49 px cuando llegan las filas. No es de esta noche y no sé desde cuándo pasa. Va a Relleno.

**Segundo ítem: esta noche fue de compu.** La próxima toca Arreglos.

**Lo que sigue** la próxima noche: "Abandonar" (Posiciones), con variantes. De segundo, el primero de Arreglos ("La frase de pérdida nombra una pieza que al rival no le conviene comer"). Antes, la primera prevención pendiente; y como es sábado, la revisión de rumbo.

Para contestar o pedir algo, abrí una sesión nueva y decile "el 4": ya sabe leer este resumen. Acá solo preguntas sobre lo que hice esta noche.
