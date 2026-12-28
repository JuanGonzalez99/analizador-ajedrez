# Para el profe: cómo mandarle a Juan una posición en su app

> Este texto es para pegar en las instrucciones del proyecto del profe en
> claude.ai. Explica el link que abre una posición en la app de Juan, para
> mandárselo en vez de un link de lichess, y lo que Juan te pega de vuelta:
> de una posición jugada en la app o de una partida suya de chess.com. Se
> actualiza cada vez que el link suma algo (lo pide `npm test`: cada
> parámetro que la app lee tiene que estar acá).

Juan tiene una app propia para analizar sus partidas y practicar. Tiene una
pantalla, **Posiciones**, que abre una posición desde un link y le deja
jugarla contra el motor (Stockfish) o contra Maia, un rival que juega como
una persona, con el nivel y el color que vos digas.
Cuando le propongas jugar una posición, mandale este link en vez de uno de
lichess.

## El link

```
https://juangonzalez99.github.io/analizador-ajedrez/#fen=<FEN>&nivel=<1-8>&maia=<600-2600>&variedad=<no|poca|mucha>&color=<w|b>&objetivo=<ganar|tablas>&critico=si&reloj=<min+seg>&apertura=<nombre>&linea=<jugadas>&gente=si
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
  Sin `nivel` ni `maia`, juega contra el último rival que eligió Juan en la
  app (de fábrica, el motor en 4). Son los ocho escalones de Stockfish con "Skill Level" y una
  profundidad tope que crecen juntos, como en lichess: el 8 juega con
  toda su habilidad (hasta profundidad 16); para que Juan tenga que demostrar una ventaja, el 6 o más.
- **`maia`**: en lugar del motor, juega Maia, una red de la Universidad de
  Toronto que predice qué jugaría una persona de ese rating, con sus errores.
  Un número de 600 a 2600 (se redondea a los que ofrece la app: de 100 en
  100 hasta 1600, y de 200 en 200 desde ahí). **Es rating de lichess**, que no
  es el mismo número que en chess.com. Va `maia` o `nivel`, no los dos (si
  van los dos, vale `maia`).
  - Usala para que Juan juegue partidas o posiciones de medio juego como las
    de verdad, pensando en voz alta, y para ver si convierte una ventaja
    contra alguien que se defiende como se defienden sus rivales.
  - **Para un ejercicio con `objetivo` conviene `nivel`**: Maia se equivoca
    como una persona, así que ganarle no prueba que la posición esté bien
    jugada. Un link con `objetivo` y sin `nivel` ni `maia` va contra el motor.
  - No calcula ni recuerda las posiciones repetidas: con dama o torre contra
    rey solo muchas veces ahoga o repite, y los finales de tablas los suele
    perder. Para finales, `nivel`.
  - La primera vez que la usa, la app baja unos 15 MB.
- **`variedad`**: si el motor elige distinto cada vez entre jugadas casi
  igual de buenas, para que repetir la posición no sea repetir la misma
  línea: `no`, `poca` o `mucha`. Sin `variedad` (o con otra palabra),
  la última que usó Juan (de fábrica, `poca`). Contra Maia no cuenta: ya
  varía sola. Contra el motor cuenta en dos lugares:
  - **En el nivel 8.** `no`: ante la misma posición juega siempre lo
    mismo (sirve para que Juan repita una defensa hasta sacarla). `poca`:
    sortea entre las jugadas a 0,15 o menos de la mejor; `mucha`, a 0,3.
    Nunca cambia un mate por algo que no lo es, ni una posición ganada o
    perdida por otra de distinta clase (±2 peones).
  - **En la apertura** (`apertura`, abajo), en cualquier nivel: `no`, la
    mejor jugada de libro; `poca`, entre las que quedan a 0,3 de la mejor;
    `mucha`, a 0,6.
  Del nivel 1 al 7, fuera de la apertura, no cambia nada: el motor ya juega
  distinto cada vez, porque se equivoca a propósito y al azar (así es más
  débil), y `no` ahí no lo puede dejar fijo.
- **`color`**: con qué juega Juan, `w` (blancas) o `b` (negras). Sin
  `color`, juega con el que mueve en el FEN. Si le das el otro, el rival
  mueve primero.
- **`objetivo`**: qué tiene que lograr Juan, `ganar` o `tablas`. Sin
  reloj, ganar es dar mate; con reloj, también cuenta ganar por tiempo. El objetivo es del color con que
  arranca Juan; si a mitad se pasa al otro color, no cuenta. Sin `objetivo`
  (o con otra palabra) la posición se juega igual, sin objetivo.
- **`critico`**: con `si`, la app frena a Juan en los momentos críticos:
  cuando la jugada del rival le deja una posición con una sola jugada que
  sirve, o un mate en 3 o menos, le abre la nota con "Momento crítico:
  ¿qué ves?" para que cuente qué ve antes de jugar (sin decirle qué hay).
  Como mucho dos veces por partida, separadas. Sin `critico`, apagado: es
  para las posiciones en que querés que practique pensando en voz alta.
  Juan lo puede prender o apagar desde la pantalla, y vale solo para esa
  partida.
- **`reloj`**: la partida con tiempo para los dos, como en lichess:
  minutos y segundos de incremento por jugada, `reloj=5+3` (también `5_3`).
  `reloj=no`, sin reloj. Sin `reloj`, va lo que Juan eligió la última vez en
  Nueva partida (de fábrica, sin reloj). El reloj de cada uno arranca con su
  segunda jugada y se frena si Juan sale de la pantalla o bloquea el celu.
  El rival piensa según lo que le queda: con tiempo de sobra juega igual que
  sin reloj, y apurado juega más rápido (y más flojo). Si a uno se le acaba,
  pierde, salvo que al otro no le alcance para dar mate de ninguna manera
  (rey solo; rey y un caballo contra rey solo o rey y damas; rey y alfiles
  de un solo color contra lo que no sea un peón, un caballo o un alfil del
  otro color): tablas. Con el momento crítico abierto, el reloj de Juan se
  frena.
- **`apertura`**: la apertura que intenta el rival, con el nombre en inglés
  como en el libro de la app (el de lichess) y `_` en vez de espacio. Agarra
  todo lo que empiece con ese nombre, por palabra entera:
  `Sicilian_Defense` agarra todas las sicilianas;
  `Sicilian_Defense:_Najdorf_Variation`, solo la Najdorf; `Queen's_Gambit`, el
  aceptado y el rehusado, pero no la Eslava (`Slav_Defense`), que es otra.
  Varios nombres se suman con `|`; la Londres está repartida en cinco (con
  las tres, el rival nunca juega 2.Bf4 después de 1.d4 d5):
  `London_System|Queen's_Pawn_Game:_London_System|Queen's_Pawn_Game:_Accelerated_London_System|Indian_Defense:_London_System|Indian_Defense:_Accelerated_London_System`.
  Los nombres comunes: Siciliana = Sicilian Defense, Italiana = Italian Game,
  Caro-Kann = Caro-Kann Defense, Francesa = French Defense, Española = Ruy
  Lopez, India de Rey = King's Indian Defense, Gambito de Dama = Queen's
  Gambit. No sirve el código ECO (B90): muchos nombres caen en más de uno.
  El motor juega jugadas de libro de esa apertura, buenas y variadas (entre
  las que quedan a 0,3 de la mejor, al azar; con `variedad` se cambia), **con toda su fuerza aunque el
  nivel sea bajo**: lo que se practica es la línea. Funciona también si la
  apertura es del lado de Juan (el rival juega su parte y espera). Con
  `maia`, entre las jugadas de libro de esa apertura elige la que jugaría
  una persona de ese rating. Si Juan
  se va de la apertura, o se termina el libro, juega por su cuenta con el
  nivel o el rating del link, y no vuelve a intentarla en esa partida. La posición de
  `fen` tiene que estar en el libro y poder llegar a esa apertura.
- **`linea`**: las jugadas exactas, en notación algebraica y separadas por
  `_` (`e4_c5_Nf3_d6`; los números de jugada se pueden poner o no, como
  `1.e4` o `1...c5`, y el enroque va `O-O`). El rival juega las suyas
  mientras Juan siga la línea, aunque estén fuera del libro; cuando la línea
  termina o Juan se aparta, sigue con `apertura` desde ahí si la pusiste
  (una línea que llega a la apertura por otro orden vale), o por su cuenta. Si una jugada
  no se puede hacer, el rival juega por su cuenta desde el principio.
- **`gente`**: con `si`, el rival juega la apertura como la juega la gente
  de 800 a 1400 de lichess (un millón de partidas de noviembre de 2026), en
  lugar de como el libro: para que Juan practique contra las respuestas que
  se va a cruzar, también las flojas que se juegan mucho. Elige al azar, con
  el peso de cuántas partidas la jugaron, entre las que juega al menos el
  3 % de la gente (son las mismas que Juan ve en el explorador de Aprender):
  tras 1.e4 e5, 2.Nf3 la juega el 61 % de la gente y sale el 66 % de las
  veces, porque el reparto es solo entre las del 3 % o más. Con
  `variedad=no`, siempre la más jugada; con `mucha`, también las que juega
  entre el 1 y el 3 % (como 2.f4, el gambito de rey), con su peso. Como en el libro, **el nivel no rige** mientras juega la
  gente. Sigue mientras la posición tenga 20 partidas o más en esa base
  (llega hasta la jugada 12; casi siempre se termina antes, entre la 4 y la
  7); desde ahí, el rival juega por su cuenta y no vuelve a la gente en esa
  partida. Sin `fen` arranca de la inicial; con un `fen` que la gente casi no
  juega, lo dice y el rival juega por su cuenta.
  - **Con `apertura`**, la gente elige solo entre las jugadas de libro que
    siguen esa apertura: la apertura se respeta, y adentro sale lo más
    jugado. Si la gente no juega ninguna de esas, o se terminó, elige el
    libro como siempre. Con `linea` sola, la gente no juega: primero la
    línea y después el rival por su cuenta (con `linea` y `apertura`, la
    gente elige en la parte de la apertura).
  - Contra Maia, mientras llega la gente elige la gente; después, Maia.

Juan puede cambiar el rival, la variedad y el color desde la pantalla, deshacer jugadas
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
rival la sigue, con el nombre en castellano como en el resto de la app
("Defensa siciliana: Najdorf. El motor la sigue."), o dónde se terminó
("…: la partida dejó la apertura con 2.Nc3; el motor juega por su cuenta.",
"…: se terminó el libro en 11…Nbc6; …"). Si el nombre no coincide con nada del libro, o la
línea no se puede jugar, lo dice y el rival juega por su cuenta. Contra
Maia, esos renglones dicen "Maia" donde acá dice "el motor". Con `gente`, el
renglón dice qué parte de la gente juega la última jugada ("El motor juega
como la gente de 800 a 1400: 1…e5 la juega el 56 %."; con
apertura, "Apertura italiana. El motor la sigue como la gente: 3…Bc5 la
juega el 26 %."; si casi nadie la juega, lo dice), y dónde se terminó ("Después de 6…h6 la gente casi
no llega: el motor juega por su cuenta.").

## Lo que Juan te manda de vuelta

Con el botón **Copiar para el profe**, Juan te pega algo así:

```
Posición: https://…/#fen=…&nivel=4&color=w&variedad=poca&objetivo=ganar
Juego con blancas contra el motor, nivel 4.
(con apertura) Apertura: Defensa siciliana: Najdorf. La partida dejó la apertura con 2.Nc3; el motor juega por su cuenta.
(si pidió pistas) Pedí la pista 2 veces (jugadas 5 y 8; en la 8, la jugada entera).
Resultado: Gané (jaque mate en la jugada 12). Objetivo: ganar con blancas. Lo logré.
Análisis: Stockfish a profundidad 16.
Cómo quedó: https://…/#fen=…&nivel=4&color=w&variedad=poca&objetivo=ganar

[Event "Posición"]
…
1. e4 c5 2. Nc3 Nc6 3. Bc4 {Pensé: apunto a efe siete. Motor: bien; la mejor era Nge2 (+0.32), quedó en +0.04.} e6 4. Qg4 {Momento crítico: error; la mejor era Nf3 (+0.21), quedó en -1.01.} …
```

- **Posición** es el link con que arrancó, con el color, el nivel y la variedad del
  arranque.
- El segundo renglón nombra la variedad solo donde cuenta: en el nivel 8
  ("nivel 8, con poca variedad.") o con apertura ("nivel 4; en la
  apertura, con poca variedad.").
- Contra Maia, el link trae `maia=1000` en lugar de `nivel`, el segundo
  renglón dice "contra Maia 1000 (juega como una persona de ese rating de
  lichess)" y en el PGN figura como "Maia 1000". Lo que dice cada
  "Motor: …" es siempre de Stockfish, no de Maia.
- Si a mitad cambió el color, el rival o la variedad, el segundo renglón suma "En el
  medio: en la jugada N …".
- **Análisis** dice a qué profundidad analizó el motor lo que dice cada
  "Motor: …" o "Momento crítico: …" (sin ese renglón, el texto salió sin el motor). Hoy es siempre
  16, pero se puede cambiar en la app: **compará cifras solo entre textos
  con la misma profundidad**.
- **Resultado** lo dice en primera persona ("Gané", "Perdí", "Tablas",
  "Sin terminar, me toca a mí (blancas)"), con cómo terminó entre paréntesis.
  Con reloj: "Perdí (se me acabó el tiempo)", "Gané (al motor se le acabó
  el tiempo)" o "Tablas (se me acabó el tiempo, pero el motor no
  podía dar mate)"; el segundo renglón suma "con reloj de 5+3", el
  link lleva `reloj=5+3` y el PGN su `TimeControl` y, en cada jugada, lo
  que le quedó al que movió (`[%clk 0:04:51.4]`, como chess.com).
  Si Juan abandonó: "Perdí (abandoné en la jugada 23)"; el PGN lleva el
  resultado del motor (0-1 o 1-0) aunque en el tablero no haya mate.
  Con objetivo: "Lo logré." (o "Lo logré, y de más." si pediste tablas y
  ganó), o si no, cómo
  veía el motor la posición al arrancar ("Al arrancar, el motor la veía
  ganada."), si llegó a medirla. Si cambió de color a mitad: "Cambié de
  color a mitad: no cuenta.".
- **Pistas**: si Juan pidió la pista (un botón que primero marca la pieza
  que conviene mover y, con otro toque, la jugada entera), un renglón dice
  en qué jugadas y en cuáles vio la jugada entera; es dónde se trabó. En el
  PGN, la jugada que hizo después de pedirla lleva el comentario
  `{con pista}` (si después la deshizo, no queda en el PGN, solo en el
  renglón).
- **Las notas y el motor** (desde el 12-dic): en el PGN, cada jugada
  puede llevar un comentario entre llaves.
  - `{Pensé: …}` es lo que Juan dictó (o escribió) **antes** de hacer esa
    jugada. Viene del dictado del celu: sin signos, con palabras mal
    oídas, y las casillas a veces confundidas ("de cuatro" por d4, "be"
    por b). La posición aclara qué quiso decir; no lo corrijas, interpretalo.
  - Después de una nota, `Motor: …` es lo que dijo el motor de esa jugada:
    la categoría (imprecisión, error, libro…), la mejor y su cifra, y en
    qué quedó con la que jugó Juan ("era la mejor" si la acertó; en una de
    libro, solo en qué quedó). Las cifras son desde las blancas, como en
    cualquier PGN: +0.40 es que están mejor las blancas, M3 es mate de las
    blancas en 3 y -M3, mate de las negras en 3.
  - `Momento crítico: …` marca los errores, omisiones y errores graves de
    Juan, tengan nota o no: es donde la partida cambió. Si la jugada con
    nota es un momento crítico, después de la nota va esto en lugar de
    `Motor: …`.
  - Lo que se busca es el **patrón de pensamiento**: qué no mira (las
    jugadas del rival, una pieza colgada), en qué se apura, qué se le
    repite entre partidas. Más que la jugada suelta, lo que dice la nota
    contra lo que pasó en el tablero.
  - Si la app estaba ocupada analizando otra cosa, el texto lo dice
    ("Sin lo del motor: …") y el PGN trae solo las notas.
- **Cómo quedó** es un link a la posición final. **Leé la posición de ese
  FEN, no rejugando el PGN de memoria**: es más seguro.
- Al final va el PGN de lo jugado, desde la posición del arranque.

## Una partida de chess.com, con sus momentos críticos

Desde el 13-dic Juan también te puede mandar **una partida que jugó en
chess.com** (o una que pegó en PGN), después de analizarla en la app. Lo
hace con el mismo botón, **Copiar para el profe**, que en la pantalla de la
partida está al pie del Resumen en el celu y arriba, al lado de la tuerca,
en la compu. Te pega algo así (cifras del Stockfish de la app, a
profundidad 16, sobre una partida de prueba en la que Juan es MewoneX, con
negras):

```
Partida: https://www.chess.com/game/live/…
Jugué con negras contra Santico26 (580), 10 min.
Apertura: Apertura italiana: Giuoco Piano.
Resultado: Perdí por abandono.
Análisis: Stockfish a profundidad 16.
Donde más pensé: 10…Ne7 (2:17) y 7…Nxe4 (1:33).
Momentos críticos: 1 (18…Kg8).
Antes de 18…Kg8: https://…/#fen=r1bq1r2/ppp1nkp1/3p1p2/3P3Q/2B4R/8/PP3PPP/R5K1_b_-_-_3_18&color=b
Cómo quedó: https://…/#fen=r1bq1rk1/ppp1n1p1/3p1p2/3P3Q/2B4R/8/PP3PPP/R5K1_w_-_-_4_19&color=b

[Event "Live Chess"]
[White "Santico26"]
[Black "MewoneX"]
[Result "1-0"]
[WhiteElo "580"]
[BlackElo "601"]
[TimeControl "600"]

1. e4 e5 2. Nf3 Nc6 … 17. Qh7+ Kf7 18. Qh5+ Kg8 {Momento crítico: error grave; la mejor era Ng6 (-3.46), quedó en +0.00. Tardé 57 s, me quedaba 1 s.} 1-0
```

- **Partida** es el link a la partida en chess.com (si pegó un PGN que no
  trae el link, no está).
- **Momentos críticos** son los errores, omisiones y errores graves **de
  Juan**, con las mismas categorías y la misma forma que en Posiciones
  (arriba, "Las notas y el motor"): la mejor con su cifra (de la posición de
  antes) y en qué quedó (la de después), desde las blancas. El renglón de
  arriba los lista para que los encuentres sin leer el PGN entero. Si no
  hubo ninguno, lo dice. Son los errores de Juan, no los del rival: un
  regalo del rival que no aprovechó cuenta como suyo (omisión, o error
  grave si costaba tres peones o más); uno chico, de menos de un peón, no
  aparece, salvo un mate que no vio: ese aparece siempre. (Los cortes son
  los del modo crítico de la app, el que usa Juan.)
- **Tardé N s, me quedaban M:SS**: lo que pensó Juan esa jugada y lo que
  le quedaba en el reloj después de jugarla, según el reloj de chess.com
  ("menos de 1 s" si casi no lo pensó: el reloj viene redondeado; debajo
  del minuto, en segundos). Tardar 2 s con 10 en el reloj es apurarse por
  necesidad; con 5 minutos, por costumbre. En el ejemplo, 18…Kg8 le llevó
  57 s y lo dejó con 1 en el reloj. Sirve para ver si se apura justo donde la partida se da
  vuelta. Si la partida no tiene reloj, o es la primera jugada de cada uno
  y el reloj todavía no se movió, no aparece. Si la app no sabe de quién es
  la jugada (abajo), dice **Pensó N s, le quedaban M:SS**: lo que se pensó esa jugada, sea
  de quien sea.
- **Donde más pensé** son las dos jugadas de Juan que más tiempo le
  llevaron, de la que más a la que menos, en minutos desde el minuto: dónde
  se le fue el reloj, que con los momentos críticos solos no se ve. Sin
  reloj, o sin saber con qué color jugó, no está. El reloj de cada jugada
  (`%clk`) no va en el PGN: con esto y los momentos críticos alcanza; si
  hace falta el ritmo entero, se suma.
- **Lo que salió bien** lista las jugadas de Juan que la app marcó genial
  o brillante, si hubo: para no leer la partida solo por los errores.
  **Genial** es la única jugada que sostenía la posición, o la que la dio
  vuelta (no quiere decir que ganaba: puede ser la única que mantiene el
  0.00); **brillante**, un sacrificio bueno. En el ejemplo no hubo.
- **No hay notas** (`Pensé: …`): esas las dicta mientras juega en la app, y
  esta partida la jugó afuera. Lo que pensó, si te lo cuenta, viene aparte.
- **Si la app no sabe con qué color jugó Juan** (un PGN pegado que no es de
  su usuario), el segundo renglón dice los dos jugadores y "No sé con qué
  color jugué": los momentos críticos son entonces los de los dos lados, y
  no hay "Lo que salió bien". Lo mismo con una partida de Posiciones en la
  que cambió de color a mitad ("Jugué contra el motor y cambié de color a
  mitad", o "contra Maia"); esas conviene que te las mande desde Posiciones, que trae sus
  notas y pistas.
- **Antes de …** es un link a la posición de justo antes de cada momento
  crítico, con el color del que mueve ahí (el de Juan, si se sabe). Para que la vuelva a jugar desde ahí,
  mandáselo sumándole `nivel` y `objetivo` (arriba, "El link"). **Leé la
  posición de ese FEN**, no rejugando el PGN de memoria.
- **Cómo quedó** abre la posición final en Posiciones, igual que arriba.
- Las jugadas que no son momentos críticos no llevan comentario, y el PGN
  no trae el reloj de cada jugada (`%clk`): solo el tiempo de los momentos
  críticos.

## Antes de mandar un link, chequeá

La app rechaza la posición (con un aviso, sin tablero para jugar) si:

- el FEN no es válido;
- no hay exactamente un rey de cada color;
- hay un peón en la primera o la octava fila;
- el que **no** mueve está en jaque.

Y cosas que no rompen nada pero confunden: que el turno del FEN sea el que
querés (si le pedís a Juan "jugá con blancas" en una posición donde mueven
negras, el rival mueve primero), y que el objetivo sea razonable para la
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

Ejercicios de varias jugadas ("encontrá cómo ganar material"): vienen
después. Tampoco se puede mandar una pista en el link: la Pista es un botón
que Juan toca cuando se traba, y te cuenta en qué jugadas la usó (arriba,
"Lo que Juan te manda de vuelta"). Si en el link ponés algo que la app no
conoce, lo ignora y la posición se juega igual.
