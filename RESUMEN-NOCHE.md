# Resumen de la noche (9-dic)

**Versión nueva: v1.39**

**Qué hice**
1. La app se puede instalar en el celu y, una vez instalada, aparece entre las apps del botón **Compartir**. Al terminar una partida en chess.com tocás Compartir, elegís **Analizador**, y la app busca la partida y la analiza como si la hubieras tocado en la lista.
2. Para instalarla: **Ajustes › La app › Instalar** (abajo de todo en la hoja). Si Chrome no abre su aviso, la app te dice cómo: menú ⋮ › Instalar aplicación. Ya instalada, el grupo no aparece más, tampoco si la abrís desde una pestaña de Chrome. En la compu no aparece.
3. Busca la partida en tu mes, en el mes anterior (una del 31 compartida el 1) y, si no es tuya, en los meses de los dos jugadores del texto. Si no la encuentra, el inicio te dice dónde la buscó y que pruebes en un minuto. Si lo que llega no es una partida de chess.com, te dice qué llegó.
4. La app tiene ícono propio: el caballo de las piezas sobre el fondo oscuro, con una barra verde.
5. (No se ve) Una medida nueva avisa si la misma palabra acompaña números de distinta clase en una pantalla (como cuando "Pérdida" decía dos cosas). Probada con ese caso, y en la app no encontró nada.

**Qué elegí por vos**
6. Dónde se ofrece instalar: hubo cuatro variantes (captura `instalar-variantes.png`). A era un renglón en el inicio, B un grupo en Ajustes, C el cartel de abajo una sola vez y D una pantalla con los pasos. El revisor de UX eligió la **B**, porque es algo de una vez y vos elegiste que lo de una vez va a la hoja. La A bajaba el mes, la C usaba el cartel para hacer publicidad y la D era una pantalla para algo de una vez. Si no te copa, se da vuelta.
7. Sin service worker. Si lo tuviera, un deploy podría tardar en llegarte y no verías la versión nueva enseguida. Chrome de Android instala igual desde el menú.

**Necesito de vos**
8. Probalo de verdad: Ajustes › La app › Instalar, y después compartir una partida desde la app de chess.com. Desde la nube no puedo instalar ni compartir, ni entrar al sitio en vivo para revisar que el manifest se sirva bien. Si el renglón del menú ⋮ no dice "Instalar aplicación" (según la versión puede decir "Instalar app" o "Agregar a la pantalla principal"), decime qué dice y cambio el aviso. Fijate también cómo se ve el ícono en la pantalla de inicio.

**Lo que aprendimos**
9. El revisor vio que, con la app instalada pero abierta en una pestaña de Chrome, la app te volvía a ofrecer instalarla. Se probó cada condición por separado y nunca juntas. Ahora queda una marca al instalarla, y lo que se muestra según el aparato se prueba con la tabla entera de combinaciones (paso nuevo para quien programa).
10. El mono avisó una vez que "Parar no para". Era del arnés: con la máquina cargada, al cerrar miraba Parar una sola vez, antes de que el análisis arrancara. Ahora espera lo que arranca tarde y no lo tapa si de verdad no para.

**Lo que vio el revisor de código** (zona: la explicación de la jugada)
11. Dos frases falsas en jugadas raras: el enroque que da jaque sale como "jaque descubierto", y una coronación que se pierde habla de un "peón aislado" donde hay una dama. Van a Arreglos.
12. Cinco limpiezas a Relleno, en una tanda nueva ("Limpieza de código, segunda vuelta"): sacar ~4.500 tokens de comentarios viejos, partir el archivo de Posiciones y juntar código copiado.
13. Tu pregunta sobre `mirar`: por pantalla no conviene, pero sí un `mirar -- --celu` que saque todas las capturas del celu y se saltee lo de la compu y los nombres largos (al menos 3 minutos menos en tu compu). Quedó en Relleno.

**El mono**: 30 recorridos. La única falla fue la del arnés (el 10); la app no rompió nada.

**Segundo ítem: tocaba uno de compu, y por segunda noche no lo tomé.** "La planilla que no es la misma pieza…" pide variantes en cuatro tamaños de compu con sus revisores, y la sesión ya iba por 267k de contexto. Si sigue así, conviene hacerlo en una sesión de día ("hacé la tanda La Partida, segunda vuelta").

**Lo que sigue** la próxima noche: de la etapa, "La barra en vivo" (que la evaluación se mueva mientras el motor piensa). De segundo, el de compu.

**Lo que gastó la noche**: 122 pasos, ~4,2 M. Lo que más pesó fue releer el traspaso (15 %), y después el andamio de las capturas (13 %) y la hoja (12 %, contra 21 % ayer con la hoja entera).

Capturas: `instalar-variantes.png` (las cuatro variantes y cómo quedó), `ajustes-instalar-386.png` (la hoja a tu ancho) y `compartido-no-esta-386.png` (cuando no la encuentra).

Para contestar o pedir algo, abrí una sesión nueva y decile "el 4": ya sabe leer este resumen. Acá solo preguntas sobre lo que hice esta noche.
