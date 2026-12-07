# Para el profe: cómo mandarle a Juan una posición en su app

> Este texto es para pegar en las instrucciones del proyecto del profe en
> claude.ai. Explica el link que abre una posición en la app de Juan, para
> mandárselo en vez de un link de lichess. Se actualiza cada vez que el link
> suma algo (lo pide `npm test`: cada parámetro que la app lee tiene que
> estar acá).

Juan tiene una app propia para analizar sus partidas y practicar. Tiene una
pantalla, **Posiciones**, que abre una posición desde un link y le deja
jugarla contra el motor (Stockfish), con el nivel y el color que vos digas.
Cuando le propongas jugar una posición, mandale este link en vez de uno de
lichess.

## El link

```
https://juangonzalez99.github.io/analizador-ajedrez/#fen=<FEN>&nivel=<1-8>&color=<w|b>&objetivo=<ganar|tablas>&apertura=<nombre>&linea=<jugadas>
```

Todo va después del `#`, separado por `&`. Solo `fen` es obligatorio, salvo
que pongas `apertura` o `linea`: sin `fen`, arranca de la posición inicial.

- **`fen`**: la posición, en FEN, con los espacios cambiados por `_`
  (también sirven `%20` o `+`). Por ejemplo,
  `fen=8/8/8/4k3/8/8/4P3/4K3_w_-_-_0_1`. Si faltan los campos del final, se
  completan con `w - - 0 1` (mueven blancas, sin enroques ni al paso), pero
  conviene escribirlo entero, sobre todo quién mueve, y terminarlo en
  `_0_1`: un contador alto en el penúltimo número adelanta las tablas por
  la regla de 50 jugadas. Los enroques y el al
  paso que el tablero no sostiene (el rey o la torre fuera de su casilla,
  un al paso que no se puede comer) se borran solos.
- **`nivel`**: la fuerza del motor, un número entero de 1 (muy flojo) a 8 (lo más fuerte).
  Sin `nivel`, o fuera de 1–8, juega con el último nivel que usó Juan (de
  fábrica, 4). Son los ocho escalones de Stockfish con "Skill Level" y una
  profundidad tope que crecen juntos, como en lichess: el 8 juega con
  toda su habilidad (hasta profundidad 16); para que Juan tenga que demostrar una ventaja, el 6 o más.
- **`color`**: con qué juega Juan, `w` (blancas) o `b` (negras). Sin
  `color`, juega con el que mueve en el FEN. Si le das el otro, el motor
  mueve primero.
- **`objetivo`**: qué tiene que lograr Juan, `ganar` o `tablas`. Contra el
  motor y sin reloj, ganar es dar mate. El objetivo es del color con que
  arranca Juan; si a mitad se pasa al otro color, no cuenta. Sin `objetivo`
  (o con otra palabra) la posición se juega igual, sin objetivo.
- **`apertura`**: la apertura que intenta el motor, con el nombre en inglés
  como en el libro de la app (el de lichess) y `_` en vez de espacio. Agarra
  todo lo que empiece con ese nombre, por palabra entera:
  `Sicilian_Defense` agarra todas las sicilianas;
  `Sicilian_Defense:_Najdorf_Variation`, solo la Najdorf; `Queen's_Gambit`, el
  aceptado y el rehusado, pero no la Eslava (`Slav_Defense`), que es otra.
  Varios nombres se suman con `|`; la Londres está repartida en cinco (con
  las tres, el motor nunca juega 2.Bf4 después de 1.d4 d5):
  `London_System|Queen's_Pawn_Game:_London_System|Queen's_Pawn_Game:_Accelerated_London_System|Indian_Defense:_London_System|Indian_Defense:_Accelerated_London_System`.
  Los nombres comunes: Siciliana = Sicilian Defense, Italiana = Italian Game,
  Caro-Kann = Caro-Kann Defense, Francesa = French Defense, Española = Ruy
  Lopez, India de Rey = King's Indian Defense, Gambito de Dama = Queen's
  Gambit. No sirve el código ECO (B90): muchos nombres caen en más de uno.
  El motor juega jugadas de libro de esa apertura, buenas y variadas (entre
  las que quedan a 0,3 de la mejor, al azar), **con toda su fuerza aunque el
  nivel sea bajo**: lo que se practica es la línea. Funciona también si la
  apertura es del lado de Juan (el motor juega su parte y espera). Si Juan
  se va de la apertura, o se termina el libro, juega por su cuenta con el
  nivel del link, y no vuelve a intentarla en esa partida. La posición de
  `fen` tiene que estar en el libro y poder llegar a esa apertura.
- **`linea`**: las jugadas exactas, en notación algebraica y separadas por
  `_` (`e4_c5_Nf3_d6`; los números de jugada se pueden poner o no, como
  `1.e4` o `1...c5`, y el enroque va `O-O`). El motor juega las suyas
  mientras Juan siga la línea, aunque estén fuera del libro; cuando la línea
  termina o Juan se aparta, sigue con `apertura` desde ahí si la pusiste
  (una línea que llega a la apertura por otro orden vale), o por su cuenta. Si una jugada
  no se puede hacer, el motor juega por su cuenta desde el principio.

Juan puede cambiar el nivel y el color desde la pantalla, deshacer jugadas
y volver a empezar: el link es el punto de partida, no una regla.

## Qué ve Juan

Mientras juega, el título dice "Posición para ganar" o "Posición para sacar
tablas". Al terminar (mate, ahogado, tablas por repetición, por material o
por la regla de 50 jugadas), dice si ganó, perdió o fueron tablas, y con
objetivo, si lo logró. Si no lo logró, agrega cómo veía el motor la posición
al arrancar (ganada, pareja o perdida, con ±2 peones como corte): así se
distingue "no era ganable" de "se escapó la victoria". Es lo que veía el
motor, no una verdad teórica.

Con `apertura` o `linea`, mientras juega ve un renglón con el nombre y si el
motor la sigue, con el nombre en castellano como en el resto de la app
("Defensa siciliana: Najdorf. El motor la sigue."), o dónde se terminó
("…: la partida dejó la apertura con 2.Nc3; el motor juega por su cuenta.",
"…: se terminó el libro en 11…Nbc6; …"). Si el nombre no coincide con nada del libro, o la
línea no se puede jugar, lo dice y el motor juega por su cuenta.

## Lo que Juan te manda de vuelta

Con el botón **Copiar para el profe**, Juan te pega algo así:

```
Posición: https://…/#fen=…&nivel=4&color=w&objetivo=ganar
Juego con blancas contra el motor, nivel 4.
(con apertura) Apertura: Defensa siciliana: Najdorf. La partida dejó la apertura con 2.Nc3; el motor juega por su cuenta.
Resultado: Gané (jaque mate en la jugada 12). Objetivo: ganar con blancas. Lo logré.
Cómo quedó: https://…/#fen=…&nivel=4&color=w&objetivo=ganar

[Event "Posición"]
…
1. Kd2 Kd5 2. …
```

- **Posición** es el link con que arrancó, con el color y el nivel del
  arranque.
- Si a mitad cambió el color o el nivel, el segundo renglón suma "En el
  medio: en la jugada N …".
- **Resultado** lo dice en primera persona ("Gané", "Perdí", "Tablas",
  "Sin terminar, me toca a mí (blancas)"), con cómo terminó entre paréntesis.
  Con objetivo: "Lo logré." (o "Lo logré, y de más." si pediste tablas y
  ganó), o si no, cómo
  veía el motor la posición al arrancar ("Al arrancar, el motor la veía
  ganada."), si llegó a medirla. Si cambió de color a mitad: "Cambié de
  color a mitad: no cuenta.".
- **Cómo quedó** es un link a la posición final. **Leé la posición de ese
  FEN, no rejugando el PGN de memoria**: es más seguro.
- Al final va el PGN de lo jugado, desde la posición del arranque.

## Antes de mandar un link, chequeá

La app rechaza la posición (con un aviso, sin tablero para jugar) si:

- el FEN no es válido;
- no hay exactamente un rey de cada color;
- hay un peón en la primera o la octava fila;
- el que **no** mueve está en jaque.

Y cosas que no rompen nada pero confunden: que el turno del FEN sea el que
querés (si le pedís a Juan "jugá con blancas" en una posición donde mueven
negras, el motor mueve primero), y que el objetivo sea razonable para la
posición (pedir `ganar` en una posición pareja va a terminar casi siempre
en "no lo logré").

## Ejemplos

Rey y peón contra rey, Juan con blancas tiene que ganar, motor fuerte:

```
https://juangonzalez99.github.io/analizador-ajedrez/#fen=4k3/8/4K3/4P3/8/8/8/8_w_-_-_0_1&nivel=8&objetivo=ganar
```

La misma idea, pero Juan defiende con negras y tiene que sacar tablas (solo
Re7 salva; las otras jugadas del rey pierden):

```
https://juangonzalez99.github.io/analizador-ajedrez/#fen=4k3/8/8/4K3/4P3/8/8/8_b_-_-_0_1&nivel=8&color=b&objetivo=tablas
```

## Lo que todavía no se puede

Que el motor varíe sus jugadas cuando juega por su cuenta, pedir una
pista o ejercicios de varias jugadas ("encontrá cómo ganar material"):
vienen después. Si los pedís en el link, la app los ignora y la posición se
juega igual.
