# Resumen de la noche (30-dic)

**Versión nueva: v1.68.1**

**Qué hice**
1. **En Posiciones ya podés elegir a qué corona el peón** (v1.68). Antes coronaba siempre dama. Ahora, al tocar la casilla de coronación, baja sobre ella una columna con dama, caballo, torre y alfil, y el resto del tablero se oscurece. Tocás la pieza y se juega. Si tocás cualquier otra cosa, se cancela y el peón queda donde estaba. En la compu es igual, y también anda con teclado: flechas, Enter y Escape. Foto: `v168-para-juan.png` (las cuatro variantes y, a la derecha, lo que quedó).
2. **La Pista te avisa si conviene coronar otra cosa** (v1.68). Antes la Pista solo buscaba entre las coronaciones a dama. Ahora busca entre todas, y si la mejor es coronar torre dice "Pista: esa jugada, coronando torre". Pasa en el estudio de Saavedra, donde coronar dama es ahogado.
3. **La tarjeta ya no dice "tu caballo queda comible" cuando comerlo le sale caro al rival** (v1.68.1). Lo mismo con "sin defender", "a tiro" y "Destapa". Ahora la frase sale solo si el rival come ahí con la mejor jugada o con la segunda, y la segunda cuenta solo si no le cuesta un peón. Por ejemplo, en 8.Nb5 ya no dice que el caballo queda comible, porque cxb5 pierde por Qh5+. En 39...Rxg2 ya no habla de un peón sin defender y dice "El rival tiene c7", que es la coronación que de verdad gana. En las partidas de prueba cambian 15 tarjetas, y ninguna se contradice con el motor.
4. **"La torre entra en la séptima" ya no se dice de una torre que ya estaba en la séptima** (v1.68.1). Pasaba en la mitad de las jugadas de torre que lo decían.
5. (No se ve) El arnés de capturas ahora avisa cuando una tanda de variantes no dibuja alguno de los estados de siempre: vacío, cargando, falló, a mitad, lleno y abierto. Antes esto era una regla escrita, y se escapó siete veces en una semana.

**Qué elegí por vos**
6. Para coronar hubo cuatro variantes. La A es la columna sobre la casilla, como en lichess. La B es una fila debajo del tablero. La C es una hoja que sube desde abajo. La D corona dama sin preguntar y después avisa para cambiarla. El revisor eligió la A: la decisión queda donde está el dedo, y es la única que en la compu queda igual de bien. La columna tapa un pedazo del tablero, y vos dijiste que no te gusta que se tape. La elegí igual porque dura un toque, la abrís vos y el velo deja ver la posición. Si no te copa, la B es la que no tapa nada.
7. En la tarjeta, cuando no se sabe si comer la pieza le conviene al rival, preferí callar antes que decir algo falso. El arreglo de fondo, que es analizar la posición después de comer, sigue abierto en el ítem.

**Lo que aprendimos**
8. Al revisar lo construido, el revisor encontró que tocar la esquina de la casilla de una pieza cancelaba la coronación en vez de elegirla. Era porque el toque lo recibía solo el círculo. Ahora lo recibe la casilla entera. Para que no vuelva a pasar, quedó pendiente una medida que compara lo que recibe el toque con lo que se ve tocable.
9. En la primera versión del arreglo de la tarjeta afirmé de memoria que la dama de d3 "caía igual", y no era cierto. El revisor de ajedrez lo vio en el tablero. Además, uno de los casos del propio ítem seguía igual y no apareció en la lista, porque la lista solo muestra lo que cambia. Las dos cosas se arreglaron esta noche. Para que no se repita, quedó pendiente que cada caso de la hoja diga qué no tiene que decir la tarjeta.

**Lo que vio el revisor de código** (los miércoles)
10. En la Partida y en Posiciones, las flechas aparecen antes de que la pieza termine de moverse. Lo que las escondía mientras viaja dejó de encontrarlas en la v1.38. Es un cambio chico y va a Arreglos.
11. El archivo del tablero puede adelgazar unos 6.000 tokens: los dibujos de las piezas a un archivo propio, restos de una opción de la planilla que ya no existe, el corte de la compu escrito en un solo lugar y comentarios viejos. Va a Relleno.

**El mono** (tanda larga de los miércoles)
12. Fueron 30 recorridos y se rompió una regla en uno. Si recargás dos veces seguidas mientras el Mes analiza, Parar a veces no termina de parar. Lo repetí y sale una de cada tres veces. Va a Arreglos con los pasos. Puede ser lo mismo que sospechaba el mono anoche, la partida parada que vuelve a analizarse al recargar.

**Lavados de cara que vieron los revisores** (a Relleno)
13. Probar una jugada en la Partida todavía corona siempre dama. Falta llevarle la misma columna.
14. "Toma la columna abierta" se dice aunque una pieza tuya tape la columna.
15. "La mejor era Ra1. En cambio, la torre entra…": cuando la mejor también es de torre, "la torre" se confunde con la de la mejor. Va con "tu".

**Necesito de vos**
16. Siguen esperando las de las noches anteriores. Para el color "poco tiempo" en el sistema de diseño, alcanza con un "dale". Para el renglón de "estás acá" de la planilla, "dale con la A". Para los criterios del revisor de ajedrez, "dale con las recomendaciones".

**Segundo ítem: esta noche fue de Arreglos.** Tocaba compu, pero lo único de esa lista que se puede hacer de noche espera tu ok. Cuenta como su turno, así que la próxima noche toca Arreglos.

**Lo que sigue** la próxima noche: "[PC] Posiciones con teclado", con la prevención "El alto de las filas repetidas, igual entre estados" antes, y de segundo, de Arreglos, lo de fondo de "La frase de pérdida" (analizar la posición después de comer).

(Al margen: el navegador de las pruebas intenta conectarse a `redirector.gvt1.com` y el entorno no lo deja: `connect_rejected, HTTP 403 (this session's network settings don't allow this host)`. Es Chromium buscando sus propias actualizaciones, no la app. No hace falta sumarlo.)

Para contestar o pedir algo, abrí una sesión nueva y decile "el 4": ya sabe leer este resumen. Acá solo preguntas sobre lo que hice esta noche.
