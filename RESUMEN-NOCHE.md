# Resumen de la noche (23-dic)

**Versión nueva: v1.61**

**Qué hice**
1. **En Aprender, en qué jugada te equivocás en cada apertura** (v1.61). Debajo de la tabla, un renglón que cuenta, de tus partidas analizadas que pasaron por esa posición, en cuántas te equivocaste antes de la jugada 12 y dónde cayó el primer error más seguido. Por ejemplo: "Desde acá hasta la jugada 12 te equivocaste en 12 de las 17 analizadas; el primer error cayó más seguido **en la 6**: 6 veces, 3 con 6.Be2." Cuentan como error las jugadas Error, Omisión y Error grave, las mismas que usa la tarjeta. Captura `v161-variantes.png` (a la derecha, cómo quedó).
2. Si ninguna de esas partidas está analizada, el renglón no aparece y el pie lo aclara: "…todas las cadencias, ninguna analizada." Si hay partidas analizadas con otra profundidad, lo dice aparte y no las mezcla, igual que el Mes. Si no se pudo leer lo analizado, lo dice y prueba de nuevo cuando volvés a entrar. Captura `v161-fallo.png`.
3. Con esto se cierra "Tus partidas al lado de la gente". La etapa del Explorador sigue con "El motor juega lo que juega la gente".
4. **Compu, el segundo ítem de la noche:** dónde aparece el aviso de un toque. Probé otra tanda de cuatro lugares y **no se aplicó ninguno**, porque todos tapan, en alguna pantalla, el botón que hizo aparecer el aviso. Más detalle en el 9. Capturas `aviso-variantes-posiciones-1366.png` y `aviso-variantes-partida-1366.png`.
5. **El revisor de código** (miércoles, zona de las tablas del Mes) encontró dos errores:
   - Algunos porcentajes del Mes salen un punto más alto: 5 de 11 dice "46 %" en vez de "45 %". Pasa en 1 de cada 20 cuentas.
   - Con un mes solo de partidas por correspondencia, el Mes dice "Ninguna de estas partidas es de ese usuario."
   Los dos van a Arreglos. Además dejó cuatro limpiezas para Relleno, entre ellas un comentario que dice lo contrario de lo que hace el código.
6. **El mono:** 30 recorridos, nada roto.
7. (No se ve) Las maquetas ahora miden también a 386 de ancho, con el dato más largo puesto, si una tabla se sale de la pantalla o deja números pegados. En su primera corrida ya avisó que una de las variantes de esta noche (la columna en la tabla) no entraba en tu celu.

**Qué elegí por vos**
8. Dibujé cuatro formas para el ítem 1: un renglón, una tira de barras por número de jugada, una columna más en la tabla y una sección propia abajo. El revisor de UX eligió el renglón. Es lo que más se parece a lo que elegiste el 22-dic: el resumen de "desde acá" en un lugar, y no un dato en cada fila. Al revisar la versión terminada lo mudó de arriba a abajo de la tabla, porque arriba aparecía y desaparecía según la posición y las filas se movían bajo el dedo. Captura `v161-variantes-1366.png` en la compu. Si no te copa, se da vuelta.
9. "Te equivocaste" y no "se te fue": "se te fue" ya es otra cosa en el Resumen de la Partida, la jugada que dio vuelta una partida perdida. Y la Imprecisión no cuenta como error: para 800-1400 sería ruido. Lo aprobó el revisor de ajedrez. Frenó dos veces la frase por casos en que decía algo falso, y quedaron todos arreglados.
10. El aviso de un toque (el 4): la propuesta del revisor para una sesión de día es que el aviso salga pegado al botón que tocaste, dentro de su columna, sin tapar nunca el tablero ni ese botón. Eso cambia una regla del sistema de diseño (hoy dice "al pie de la ventana"), así que de noche no se aplica: queda propuesto. El ítem sale de la lista de las noches y queda para la tanda de día.

**Lo que aprendimos**
11. Al medir que la tabla no se mueva al bajar por una línea, apareció un salto que ya estaba desde la v1.60: si tocás una jugada que solo juega la gente, el resumen de arriba desaparece y la tabla sube unos 80 px. Va a Relleno.
12. Antes de usar una palabra que nombra una cuenta ("se te fue", "pérdida"), ahora se busca si la app ya la usa para otra cosa. La frase que resume desde una posición se prueba también en la posición siguiente a la jugada que culpa, y con un empate más de los que nombra.
13. Prevenciones pendientes: sumé dos (que un aviso no tape el botón que lo hizo aparecer, y una lista de rótulos reservados). La lista quedó en 24, arriba del tope de 20; la ordena la revisión del domingo.

**Segundo ítem: esta noche fue de compu.** La próxima toca Arreglos.

**Lo que sigue** la próxima noche: "El motor juega lo que juega la gente" (Posiciones sigue las frecuencias de la gente en la apertura del link), con el revisor de ajedrez. De segundo, el primero de Arreglos. Antes, la primera prevención pendiente.

Para contestar o pedir algo, abrí una sesión nueva y decile "el 4": ya sabe leer este resumen. Acá solo preguntas sobre lo que hice esta noche.
