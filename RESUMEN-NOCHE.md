# Resumen de la noche (10-dic)

**Versión nueva: v1.44**

**Qué hice**
1. Tu última partida se analiza sola. Terminás en chess.com, abrís la app desde el ícono (o volvés a ella si ya estaba abierta) y, si la partida más nueva del mes es tuya, terminó hace menos de 6 horas y todavía no está analizada, arranca sola sin sacarte del inicio.
2. Mientras se analiza, lo único que cambia es su fila: donde decía "sin analizar" dice "analizando…", con la barra verde al pie de la fila. No aparece nada arriba y nada se corre de lugar. Al terminar, en ese mismo lugar aparece "prec. 85".
3. Si la tocás mientras se analiza, se abre a medias, como siempre. Si tocás otra, cambiás de mes, vas al Mes o a Posiciones, se para. Si te vas de la app también se para, y al volver sigue. Si la paraste vos, no vuelve a arrancar sola hasta que cierres la app.
4. Al volver a la app, el mes se baja de nuevo, así que la partida que terminaste recién aparece sin tener que recargar. Si empezó un mes nuevo, lo busca.
5. (No se ve) Una medida nueva marca OJO cuando dos bloques quedan pegados a 0 px porque se escondió lo que les daba aire (como pasó en el Mes cuando se fue el renglón de arriba). Corre en todas las capturas y en la app no encontró nada.

**Qué elegí por vos**
6. Dónde se ve que se está analizando: hubo cuatro variantes (captura `ultima-variantes.png`). A era el renglón de estado arriba con Parar, B lo mismo pero con la fila diciendo "analizando…", C todo en la fila y D abrir la partida directamente, como desde Compartir. El revisor de UX eligió la **C**. La A y la B esconden "Analizar el mes" y ponen Parar justo donde ibas a tocar, y la lista salta al empezar y al terminar. La D te cambia de pantalla sin que lo pidas, también cuando volvés a la app por otra cosa. Si no te copa, se da vuelta.
7. La que se analiza sola no tiene botón Parar: es una partida de menos de un minuto, y cualquier otra cosa que toques la para.
8. El plazo de 6 horas lo elegí yo. Alcanza para "terminé y abro la app" y deja afuera la de anoche cuando abrís a la mañana (esa queda para el Mes). Se cambia con un número.
9. Mientras corre sola no suena el audio mudo que evita que Android congele la app. Como se para cuando te vas, no hace falta, y así no te pausa la música.

**Lo que aprendimos**
10. Las variantes se dibujaron con un mes de una sola partida, y así no se veía que la A hacía saltar la lista. Ahora el arnés puede armar un mes de varias partidas con nombres largos, y la prueba de esta función mide que nada se mueva.
11. Al terminar la primera partida analizada del mes aparecía la tarjeta Estadísticas y empujaba la fila 81 px. Ahora aparece la próxima vez que se pinte el inicio. La prueba mide con la pantalla quieta, y quedó pendiente hacer esa medida para todo lo que aparece sin que se toque nada.
12. En la compu, la barra caía a la altura del texto y se veía como un guion. Ahora cae al pie de la fila, y la prueba mide pie contra pie.

**Lavados de cara que vio el revisor**
13. En la tabla del inicio de la compu, la fila marcada se corre 3 px a la derecha (ya estaba). Va a Relleno.

**Segundo ítem: tocaba uno de compu, y por tercera noche no lo tomé.** "La planilla que no es la misma pieza…" pide variantes en cuatro tamaños de compu con sus revisores, y la sesión ya iba por 273k de contexto. Se haría mejor de día ("hacé la tanda La Partida, segunda vuelta"). La próxima noche toca Arreglos.

**Necesito de vos**
14. Probalo de verdad: terminá una partida en chess.com y abrí la app desde el ícono. Desde la nube no puedo ver cuánto tarda en tu celu, ni si Chrome mantiene la app abierta cuando volvés de chess.com. En los dos casos tendría que arrancar igual.

Capturas: `ultima-variantes.png` (las cuatro), `ultima-corre.png` y `ultima-corre-386.png` (a mitad, en tu celu), `ultima-lista.png` (terminada) y `ancho-1366-ultima-corre.png` (la compu).

**Lo que sigue** la próxima noche: de la etapa, "A prueba: jugar la mejor con un toque, y seguir la línea del motor". De segundo, el primero de Arreglos (Armar dice "Lista para jugar" con mate o ahogado).

**Lo que gastó la noche**: 128 pasos, ~4,0 M. Lo que más pesó fue releer el resumen de anoche, inicio.js y un comando suelto (14 % cada uno), y después el traspaso (12 %).

Para contestar o pedir algo, abrí una sesión nueva y decile "el 4": ya sabe leer este resumen. Acá solo preguntas sobre lo que hice esta noche.
