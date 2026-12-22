/* ARMA gente.json: qué juega la gente del nivel de Juan en cada posición de
   la apertura, contado de la base pública de lichess. Cómo se corre, el
   formato y la licencia: gente/LEEME.md. Lee el .pgn.zst por la entrada y
   corta solo al juntar las partidas que hacen falta. */
use pgn_reader::{BufferedReader, RawHeader, SanPlus, Skip, Visitor};
use shakmaty::{fen::Fen, Chess, EnPassantMode, Position, Square};
use std::collections::HashMap;
use std::io::{self, BufReader, Read};

const RATING: (u32, u32) = (800, 1400); // promedio de los dos, [desde, hasta)
const PARTIDAS: u32 = 1_000_000;
const MINIMO: u32 = 20; // partidas para que una posición entre
const MINIMO_FILA: u32 = 3; // y para que entre una jugada (y el 1 %)
const PLIES: usize = 24; // PLIES_EXPLORADOR de la app

const LETRAS: &[u8] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

/* la misma cuenta que claveGente (gente/clave.mjs), sobre tablero, turno,
   enroques y al paso: 42 bits en 7 letras, de dos cuentas de 32. Con 5
   letras, posiciones que no están en el archivo caían en la clave de otra */
fn clave(pos: &str) -> String {
    let (mut a, mut b) = (2166136261u32, 2538058380u32);
    for c in pos.bytes() {
        a = (a ^ c as u32).wrapping_mul(16777619);
        b = (b ^ c as u32).wrapping_mul(1540483477);
        b ^= b >> 13;
    }
    a ^= a >> 15;
    b ^= b >> 15;
    (0..7).map(|i| LETRAS[(if i < 4 { a >> (6 * i) } else { b >> (6 * (i - 4)) } & 63) as usize] as char).collect()
}

/* al paso solo si hay un peón que podría comer: el FEN de chess.js lo pone
   siempre, y separaría posiciones que son la misma */
fn cuatro(p: &Chess) -> String {
    let f = Fen::from_position(p.clone(), EnPassantMode::PseudoLegal).to_string();
    f.split(' ').take(4).collect::<Vec<_>>().join(" ")
}

#[derive(Default)]
struct Partida { blancas: u32, negras: u32, ritmo: bool, resultado: Option<usize>, sirve: bool, fecha: String }

type Filas = Vec<(String, [u32; 3])>;

struct Cuenta {
    p: Partida,
    pos: Chess,
    jugadas: Vec<(Chess, String)>,
    rota: bool,
    vistas: u64,
    usadas: u32,
    desde: String,
    hasta: String,
    /* con la casilla al paso como la mira `cuatro`: para shakmaty dos
       posiciones son iguales según la captura legal, y ahí un peón clavado
       juntaría dos que la app busca con claves distintas */
    arbol: HashMap<(Chess, Option<Square>), Filas>,
}

impl Visitor for Cuenta {
    type Result = ();
    fn begin_game(&mut self) {
        self.p = Partida { sirve: true, ..Default::default() };
        self.pos = Chess::default();
        self.jugadas.clear();
        self.rota = false;
    }
    fn header(&mut self, k: &[u8], v: RawHeader<'_>) {
        let v = v.decode_utf8_lossy();
        match k {
            b"WhiteElo" => self.p.blancas = v.parse().unwrap_or(0),
            b"BlackElo" => self.p.negras = v.parse().unwrap_or(0),
            b"WhiteTitle" | b"BlackTitle" if v == "BOT" => self.p.sirve = false,
            b"FEN" => self.p.sirve = false,
            b"Termination" if v == "Abandoned" || v == "Rules infraction" => self.p.sirve = false,
            b"UTCDate" => self.p.fecha = v.replace('.', "-"),
            b"Result" => self.p.resultado = match &*v { "1-0" => Some(0), "1/2-1/2" => Some(1), "0-1" => Some(2), _ => None },
            /* blitz, rápidas y clásicas como las parte lichess: base + 40
               incrementos, de 180 segundos para arriba; sin correspondencia */
            b"TimeControl" => {
                self.p.ritmo = v.split_once('+').map_or(false, |(a, b)| {
                    a.parse::<u32>().unwrap_or(0) + 40 * b.parse::<u32>().unwrap_or(0) >= 180
                })
            }
            _ => {}
        }
    }
    fn end_headers(&mut self) -> Skip {
        self.vistas += 1;
        let (a, b) = (self.p.blancas, self.p.negras);
        let medio = (a + b) / 2;
        self.p.sirve = self.p.sirve && self.p.ritmo && self.p.resultado.is_some()
            && a > 0 && b > 0 && medio >= RATING.0 && medio < RATING.1;
        Skip(!self.p.sirve)
    }
    fn san(&mut self, s: SanPlus) {
        if self.rota || self.jugadas.len() >= PLIES { return; }
        match s.san.to_move(&self.pos) {
            Ok(m) => {
                let antes = self.pos.clone();
                self.pos.play_unchecked(&m);
                /* una partida que repite una posición cuenta una vez ahí */
                let repite = self.jugadas.iter().any(|j| j.0 == antes);
                self.jugadas.push((antes, if repite { String::new() } else { s.to_string() }));
            }
            Err(_) => self.rota = true,
        }
    }
    fn begin_variation(&mut self) -> Skip { Skip(true) }
    fn end_game(&mut self) {
        if !self.p.sirve || self.rota || self.jugadas.len() < 2 { return; }
        let r = self.p.resultado.unwrap();
        for (pos, san) in self.jugadas.drain(..).filter(|j| !j.1.is_empty()) {
            let filas = self.arbol.entry((pos.clone(), pos.ep_square(EnPassantMode::PseudoLegal))).or_default();
            match filas.iter_mut().find(|f| f.0 == san) {
                Some(f) => f.1[r] += 1,
                None => { let mut c = [0; 3]; c[r] = 1; filas.push((san, c)); }
            }
        }
        self.usadas += 1;
        if self.desde.is_empty() { self.desde = self.p.fecha.clone(); }
        self.hasta = self.p.fecha.clone();
    }
}

fn main() {
    let salida = std::env::args().nth(1).expect("falta el archivo de salida");
    let entrada = zstd::Decoder::new(BufReader::with_capacity(1 << 20, io::stdin().lock())).unwrap();
    let mut lector = BufferedReader::new(Tolerante(entrada));
    let mut c = Cuenta { p: Partida::default(), pos: Chess::default(), jugadas: vec![], rota: false, vistas: 0,
        usadas: 0, desde: String::new(), hasta: String::new(), arbol: HashMap::new() };
    while c.usadas < PARTIDAS && matches!(lector.read_game(&mut c), Ok(Some(_))) {}
    if c.usadas < PARTIDAS {
        eprintln!("OJO: la entrada se terminó con {} partidas de {}", c.usadas, PARTIDAS);
        std::process::exit(1);
    }

    let mut pos: Vec<(u32, String, Filas)> = c.arbol.into_iter().filter_map(|((p, _), mut filas)| {
        let suma = |f: &(String, [u32; 3])| f.1.iter().sum::<u32>();
        let n: u32 = filas.iter().map(suma).sum();
        if n < MINIMO { return None; }
        /* sin redondear: 1 % de 1.050 son 10,5, y 10 no entra */
        filas.retain(|f| suma(f) >= MINIMO_FILA && suma(f) * 100 >= n);
        filas.sort_by(|a, b| suma(b).cmp(&suma(a)).then(a.0.cmp(&b.0)));
        Some((n, cuatro(&p), filas))
    }).collect();
    pos.sort_by(|a, b| b.0.cmp(&a.0).then(a.1.cmp(&b.1)));

    let mut claves: Vec<_> = pos.iter().map(|p| clave(&p.1)).collect();
    claves.sort();
    assert!(claves.windows(2).all(|w| w[0] != w[1]), "dos posiciones con la misma clave");

    let renglones: Vec<String> = pos.iter().map(|(n, p, filas)| {
        let mut r = format!("{} {}", clave(p), n);
        for (san, [b, t, g]) in filas {
            let k = b + t + g;
            let pc = |x: u32| (x * 200 + k) / (2 * k);
            r.push_str(&format!(" {san} {k} {} {}", pc(*b), pc(*g)));
        }
        r
    }).collect();
    let json = format!(
        "{{\"base\":\"lichess\",\"desde\":\"{}\",\"hasta\":\"{}\",\"rating\":[{},{}],\"partidas\":{},\"minimo\":{},\"plies\":{},\"posiciones\":\"{}\"}}\n",
        c.desde, c.hasta, RATING.0, RATING.1, c.usadas, MINIMO, PLIES, renglones.join("\\n"));
    std::fs::write(&salida, json).unwrap();
    println!("{} partidas miradas, {} usadas ({} a {}); {} posiciones, {} jugadas",
        c.vistas, c.usadas, c.desde, c.hasta, pos.len(), pos.iter().map(|p| p.2.len()).sum::<usize>());
}

/* con un pedazo de la base, el .zst se corta a la mitad: se cuenta como fin */
struct Tolerante<R>(R);
impl<R: Read> Read for Tolerante<R> {
    fn read(&mut self, b: &mut [u8]) -> io::Result<usize> { self.0.read(b).or(Ok(0)) }
}
