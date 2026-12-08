/* Lleva lo commiteado a main sin pisar a otra sesión (Juan, 5-dic-2026).

   Correr:  npm run cerrar               (trae origin/main, rebasea, pushea)
            npm run cerrar -- --seguir   (después de resolver a mano un conflicto)

   POR QUÉ (TRASPASO.md §10, "Varias sesiones a la vez"): cada push a main es
   un deploy, y dos sesiones que pushean casi juntas chocan en tres lugares
   que se repiten siempre. Este script resuelve solo los dos mecánicos y frena
   en el tercero:
   - `index.html` no se resuelve nunca a mano: es el pegado de src/, así que
     se toma cualquiera de los dos lados y se vuelve a correr `juntar`.
   - La versión (primer renglón de `src/registro.js`): si las dos subieron al
     mismo número, la que entra segunda pasa al siguiente, del mismo nivel
     que había subido (parche o menor). El mayor lo decide Juan: ahí frena.
   - Todo lo demás (src/, la hoja, el traspaso) frena y lista los archivos:
     se resuelven a mano, `git add`, y `npm run cerrar -- --seguir`.
   Anda igual en main que en la rama de un worktree: pushea HEAD a main.
   El push pasa por el gancho de siempre (`npm test`); no se saltea. */
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const RAIZ = fileURLToPath(new URL(".", import.meta.url));
const git = (...a) => spawnSync("git", ["-C", RAIZ, ...a], {
  encoding: "utf8", maxBuffer: 1 << 28, env: { ...process.env, GIT_EDITOR: "true" } });
const ok = (...a) => { const r = git(...a); if (r.status !== 0) throw new Error(`git ${a.join(" ")}: ${(r.stderr || r.stdout).trim()}`); return r.stdout.trim(); };
const salir = (msj, cod = 1) => { console.log(msj); process.exit(cod); };

const REGISTRO = "src/registro.js";
const RE_VERSION = /window\.VERSION = "v(\d+)\.(\d+)(?:\.(\d+))? · [^"]*";/;
const ESTADO = ok("rev-parse", "--path-format=absolute", "--git-path", "cerrar.json");

/* --- la versión ----------------------------------------------------------- */
const leer = texto => { const m = RE_VERSION.exec(texto || ""); return m ? [+m[1], +m[2], +(m[3] || 0)] : null; };
const enRev = rev => { const r = git("show", `${rev}:${REGISTRO}`); return r.status === 0 ? leer(r.stdout) : null; };
const cmp = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
const nivel = (antes, despues) => !antes || !despues ? null
  : despues[0] !== antes[0] ? "mayor" : despues[1] !== antes[1] ? "menor" : despues[2] !== antes[2] ? "parche" : null;
const subir = (v, niv) => niv === "menor" ? [v[0], v[1] + 1, 0] : [v[0], v[1], v[2] + 1];
const texto = v => `v${v[0]}.${v[1]}${v[2] ? "." + v[2] : ""}`;
const hoy = () => { const d = new Date(); return `${d.getDate()}-${d.getMonth() + 1}`; };
const renglon = v => `window.VERSION = "${texto(v)} · ${hoy()}";`;

/* La que va: si la nuestra ya pasa a la de arriba, queda; si no, la de arriba
   más un paso del nivel que habíamos subido. */
function laQueVa(base, nuestra, arriba) {
  const niv = nivel(base, nuestra);
  if (!niv) return null;
  if (niv === "mayor") salir(`La versión subió de mayor (${texto(base)} → ${texto(nuestra)}) y arriba hay ${texto(arriba)}: el mayor lo decide Juan, resolvelo a mano y corré npm run cerrar -- --seguir.`, 2);
  return cmp(nuestra, arriba) > 0 ? nuestra : subir(arriba, niv);
}

/* --- conflictos ----------------------------------------------------------- */
const enConflicto = () => git("diff", "--name-only", "--diff-filter=U").stdout.split("\n").filter(Boolean);
const rebaseando = () => ["rebase-merge", "rebase-apply"].some(d => fs.existsSync(ok("rev-parse", "--path-format=absolute", "--git-path", d)));

/* El de registro.js se resuelve solo si TODOS sus bloques en conflicto son
   únicamente el renglón de la versión. En un rebase, arriba del ======= está
   lo de main (HEAD) y abajo el commit que se está pasando. */
function resolverRegistro(base) {
  const ruta = RAIZ + REGISTRO;
  const t = fs.readFileSync(ruta, "utf8");
  let solo = true;
  const nuevo = t.replace(/^<<<<<<< [^\n]*\n([\s\S]*?)(?:^\|\|\|\|\|\|\| [^\n]*\n[\s\S]*?)?^=======\n([\s\S]*?)^>>>>>>> [^\n]*\n/gm, (todo, arriba, nuestro) => {
    const va = arriba.trim().split("\n"), vn = nuestro.trim().split("\n");
    if (va.length !== 1 || vn.length !== 1 || !leer(va[0]) || !leer(vn[0])) { solo = false; return todo; }
    const v = laQueVa(base, leer(vn[0]), leer(va[0])) || leer(va[0]);
    return arriba.replace(RE_VERSION, renglon(v));
  });
  if (!solo) return false;
  fs.writeFileSync(ruta, nuevo);
  return true;
}

function rearmar() {
  const r = spawnSync(process.execPath, [RAIZ + "juntar.mjs"], { encoding: "utf8" });
  if (r.status !== 0) salir("juntar no pudo rearmar index.html:\n" + (r.stdout + r.stderr).trim());
}

/* Pasa el rebase hasta el final o hasta un conflicto que no es mecánico. */
function seguirRebase(base) {
  while (rebaseando()) {
    const lista = enConflicto();
    const aMano = [];
    for (const f of lista) {
      if (f === "index.html") ok("checkout", "--ours", "--", "index.html");
      else if (f === REGISTRO && resolverRegistro(base)) ok("add", "--", REGISTRO);
      else aMano.push(f);
    }
    if (aMano.length) {
      salir("Conflicto que hay que resolver a mano:\n" + aMano.map(f => "  " + f).join("\n") +
        "\nResolvé esos archivos (index.html y la versión ya están), `git add`, y corré npm run cerrar -- --seguir." +
        "\nPara volver atrás sin tocar nada: git rebase --abort.", 2);
    }
    /* siempre, no solo si index.html chocó: un src/ resuelto a mano también
       lo deja viejo, y cada commit pasado tiene que quedar coherente */
    rearmar(); ok("add", "--", "index.html");
    const r = git("rebase", "--continue");
    /* un commit que quedó vacío (lo mismo ya estaba arriba) se saltea */
    if (r.status !== 0 && !enConflicto().length && rebaseando()) {
      if (/nothing to commit|empty/i.test(r.stdout + r.stderr)) ok("rebase", "--skip");
      else salir("git rebase --continue falló:\n" + (r.stdout + r.stderr).trim());
    }
  }
}

/* --- el cierre ------------------------------------------------------------ */
const seguir = process.argv.includes("--seguir");
if (rebaseando() && !seguir) salir("Hay un rebase a medias: resolvé y corré npm run cerrar -- --seguir (o git rebase --abort).");
if (!rebaseando()) {
  if (git("diff", "--quiet").status !== 0 || git("diff", "--cached", "--quiet").status !== 0)
    salir("Hay cambios sin commitear: commiteá primero (el cierre lleva commits, no el árbol).");
}

for (let intento = 1; intento <= 3; intento++) {
  let est;
  if (seguir && intento === 1 && fs.existsSync(ESTADO)) {
    est = JSON.parse(fs.readFileSync(ESTADO, "utf8"));
    seguirRebase(est.base);
  } else {
    ok("fetch", "-q", "origin", "main");
    const mb = ok("merge-base", "HEAD", "origin/main");
    est = { base: enRev(mb), nuestra: enRev("HEAD") };
    fs.writeFileSync(ESTADO, JSON.stringify(est));
    if (git("merge-base", "--is-ancestor", "origin/main", "HEAD").status !== 0) {
      console.log(`Arriba hay ${ok("rev-list", "--count", "HEAD..origin/main")} commit(s) nuevos: rebaseando.`);
      git("rebase", "origin/main");
      seguirRebase(est.base);
    }
  }

  /* Las dos subieron a la misma versión sin chocar (el mismo renglón de los
     dos lados no es conflicto para git): la nuestra pasa a la siguiente. */
  const arriba = enRev("origin/main"), ahora = enRev("HEAD");
  if (est.base && est.nuestra && arriba && ahora && cmp(ahora, arriba) <= 0) {
    const v = laQueVa(est.base, est.nuestra, arriba);
    if (v && cmp(v, ahora) !== 0) {
      const ruta = RAIZ + REGISTRO;
      fs.writeFileSync(ruta, fs.readFileSync(ruta, "utf8").replace(RE_VERSION, renglon(v)));
      rearmar();
      ok("add", "--", REGISTRO, "index.html");
      ok("commit", "-q", "-m", `Cierre: la versión pasa a ${texto(v)} (arriba ya estaba ${texto(arriba)})\n\nDiseño: no se ve (solo renumera; el renglón lo pide npm test, CLAUDE.md "Dejar escrito lo que se pensó")`);
    }
  }
  /* index.html tiene que ser el pegado de lo que quedó en src/ */
  rearmar();
  if (git("diff", "--quiet", "--", "index.html").status !== 0) {
    ok("add", "--", "index.html");
    ok("commit", "-q", "-m", "Cierre: index.html rearmado después del rebase");
  }

  if (git("rev-list", "--count", "origin/main..HEAD").stdout.trim() === "0") {
    fs.rmSync(ESTADO, { force: true });
    salir("No hay nada nuevo para llevar a main.", 0);
  }
  const p = spawnSync("git", ["-C", RAIZ, "push", "origin", "HEAD:main"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  if (p.status === 0) {
    fs.rmSync(ESTADO, { force: true });
    const v = enRev("HEAD");
    salir(`Listo: main quedó en ${ok("rev-parse", "--short", "HEAD")}${v ? `, versión ${texto(v)}` : ""}.`, 0);
  }
  const err = (p.stdout + p.stderr).trim();
  if (!/rejected|fetch first|non-fast-forward/i.test(err)) salir("El push no salió:\n" + err.split("\n").slice(-25).join("\n"));
  console.log("Otra sesión pusheó en el medio: vuelvo a traer y rebasear.");
}
salir("Tres intentos y main se sigue moviendo: probá de nuevo en un rato.");
