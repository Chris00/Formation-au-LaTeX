/* Lecture des tableaux et des unités, pour l'aperçu.  Comme moteur.js,
   ce fichier ne dépend pas du navigateur et est testé avec Node.
   Les erreurs lancées ont un message destiné à l'étudiant. */
(function (racine) {
  "use strict";
  const FINE = "\u202f", MOINS = "\u2212";

  /* ----- Outils ----- */

  // Lit {...}, accolades équilibrées, à partir de s[i] : [contenu, position après].
  function groupe(s, i) {
    while (/\s/.test(s[i] || "")) i++;
    if (s[i] !== "{") throw new Error("Il manque une accolade `{`.");
    let n = 0;
    for (let j = i; j < s.length; j++) {
      if (s[j] === "\\") j++;
      else if (s[j] === "{") n++;
      else if (s[j] === "}" && --n === 0) return [s.slice(i + 1, j), j + 1];
    }
    throw new Error("Il manque une accolade `}`.");
  }

  // Lit un éventuel [...] : position après.
  function apresOption(s, i) {
    const m = /^\s*\[[^\]]*\]/.exec(s.slice(i));
    return m ? i + m[0].length : i;
  }

  // Position de \end{env} qui ferme l'environnement dont le contenu commence en i.
  function finEnv(s, i, env) {
    const j = s.indexOf(`\\end{${env}}`, i);
    if (j < 0) throw new Error(`Il manque \`\\end{${env}}\`.`);
    return j;
  }

  /* ----- Nombres et unités (siunitx) ----- */

  // "-1084.6" -> { entier: "−1 084", decimales: ",6" } ; null si ce n'est pas un nombre.
  function nombre(s) {
    const m = /^\s*([-+]?)\s*(\d*)(?:[.,](\d*))?\s*$/.exec(s);
    if (!m || !(m[2] || m[3])) return null;
    const entier = m[2].length > 4 ? m[2].replace(/\B(?=(\d{3})+$)/g, FINE) : m[2];
    return { entier: m[1].replace("-", MOINS) + entier, decimales: m[3] ? "," + m[3] : "" };
  }

  const PREFIXES = { kilo: "k", centi: "c", milli: "m", micro: "µ", mega: "M", hecto: "h", deci: "d", nano: "n" };
  const UNITES = { gram: "g", meter: "m", metre: "m", second: "s", hour: "h", minute: "min", ampere: "A",
    kelvin: "K", newton: "N", joule: "J", watt: "W", volt: "V", pascal: "Pa", hertz: "Hz", mole: "mol",
    kilogram: "kg", liter: "L", litre: "L", degreeCelsius: "°C", celsius: "°C", degree: "°", percent: "%" };

  // "\m\per\s\squared" -> [["m", ""], ["s", "−2"]] ; "g/cm^3" -> [["g/cm", "3"]].
  function unite(u) {
    if (!u.includes("\\")) {
      return [...u.matchAll(/([^^]+)(?:\^(?:\{([^}]*)\}|(.)))?/g)]
        .map((m) => [m[1].trim().replace(/[.~]/g, FINE), (m[2] || m[3] || "").replace("-", MOINS)]);
    }
    const res = [];
    let prefixe = "", signe = 1, puissance = 1;
    for (const [, nom] of u.matchAll(/\\([a-zA-Z]+)/g)) {
      const d = res[res.length - 1];
      if (nom === "per") signe = -1;
      else if (nom === "square") puissance = 2;
      else if (nom === "cubic") puissance = 3;
      else if (nom === "squared" && d) d[1] *= 2;
      else if (nom === "cubed" && d) d[1] *= 3;
      else if (PREFIXES[nom]) prefixe = PREFIXES[nom];
      else {
        res.push([prefixe + (UNITES[nom] || nom), signe * puissance]);
        prefixe = "";
        signe = puissance = 1;
      }
    }
    return res.map(([nom, exp]) => [nom, exp === 1 ? "" : String(exp).replace("-", MOINS)]);
  }

  /* ----- Tableaux ----- */

  /* "@{}l|S[...]@{}" -> { types: ["l", "S"], filets: [false, true, false],
     serre: [true, false, true] }, les bords étant numérotés à partir de 0. */
  function colonnes(format) {
    const c = { types: [], filets: [false], serre: [false] };
    for (let i = 0; i < format.length;) {
      const x = format[i++], bord = c.types.length;
      if (/\s/.test(x)) continue;
      if (x === "|") c.filets[bord] = true;
      else if ("@!><".includes(x)) {
        i = groupe(format, i)[1];
        if (x === "@") c.serre[bord] = true;
      } else if (x === "*") {
        const [n, j] = groupe(format, i), [motif, k] = groupe(format, j);
        format = motif.repeat(Math.min(20, parseInt(n, 10) || 0)) + format.slice(k);
        i = 0;
      } else if (/[lcrSpmb]/.test(x)) {
        i = x === "S" ? apresOption(format, i) : "pmb".includes(x) ? groupe(format, i)[1] : i;
        c.types.push(x === "S" || /[lcr]/.test(x) ? x : "p");
        c.filets.push(false);
        c.serre.push(false);
      } else throw new Error(`\`${x}\` n'est pas un type de colonne.`);
    }
    if (!c.types.length) throw new Error("Le tableau n'a pas de colonne.");
    return c;
  }

  function lireCase(s, type) {
    s = s.trim();
    let n = 1;
    if (/^\\multicolumn(?![a-zA-Z])/.test(s)) {
      const [nb, i] = groupe(s, 12), [format, j] = groupe(s, i);
      n = parseInt(nb, 10) || 1;
      type = colonnes(format).types[0];
      s = groupe(s, j)[0];
    }
    if (type !== "S" || !s) return { type, n, code: s };
    if (s[0] === "{" && groupe(s, 0)[1] === s.length) return { type: "c", n, code: s.slice(1, -1) };
    const nb = nombre(s);
    if (nb) return { type, n, nombre: nb };
    throw new Error(`Dans une colonne \`S\`, le texte se met entre accolades : \`{${s}}\`.`);
  }

  const RE_FILET = /^\\(hline|toprule|midrule|bottomrule|cmidrule|cline)(?![a-zA-Z])/;

  /* Contenu d'un tabular -> { colonnes, rangs: [{ filets, cases }], filets },
     « filets » étant ceux placés avant le rang, puis ceux de la fin :
     { type, de, a } en numéros de colonnes. */
  function tableau(format, corps) {
    const cols = colonnes(format), nb = cols.types.length;
    const rangs = [];
    let filets = [], cases = [""];
    const finRang = () => {
      let j = 0;
      const lues = cases.map((s) => {
        const c = lireCase(s, cols.types[j]);
        j += c.n;
        if (j > nb) throw new Error(`Une ligne a trop de cases : le tableau a ${nb} colonne${nb > 1 ? "s" : ""}.`);
        return c;
      });
      rangs.push({ filets, cases: lues });
      filets = [];
      cases = [""];
    };
    const vide = () => cases.length === 1 && !cases[0].trim();
    for (let i = 0; i < corps.length;) {
      const reste = corps.slice(i), f = RE_FILET.exec(reste);
      if (f) {
        if (!vide()) throw new Error(`Il manque \`\\\\\` avant \`${f[0]}\`.`);
        i += f[0].length;
        const filet = { type: f[1], de: 1, a: nb };
        if (/^c/.test(f[1])) {
          i += /^\s*(\[[^\]]*\])?(\([^)]*\))?/.exec(corps.slice(i))[0].length;
          const [plage, j] = groupe(corps, i), m = /^\s*(\d+)\s*-\s*(\d+)\s*$/.exec(plage);
          if (!m) throw new Error(`\`${f[0]}\` attend des colonnes, p. ex. \`{2-3}\`.`);
          Object.assign(filet, { de: +m[1], a: +m[2] });
          i = j;
        }
        filets.push(filet);
      } else if (reste.startsWith("\\\\")) {
        finRang();
        i = apresOption(corps, i + 2);
      } else if (reste[0] === "&") {
        cases.push("");
        i++;
      } else {
        const j = reste[0] === "{" ? groupe(corps, i)[1] : i + (reste[0] === "\\" ? 2 : 1);
        cases[cases.length - 1] += corps.slice(i, j);
        i = j;
      }
    }
    if (!vide()) finRang();
    return { colonnes: cols, rangs, filets };
  }

  /* Découpe un code sans commentaires en blocs, dans l'ordre :
     { type: "texte", code }, { type: "tableau", tableau },
     { type: "legende", code } et { type: "flottant", centre, blocs, label, numero }. */
  function blocs(src, dansFlottant = false) {
    const res = [];
    const texte = (code) => { if (code.trim()) res.push({ type: "texte", code }); };
    const RE = dansFlottant ? /\\begin\{tabular\}|\\caption(?![a-zA-Z])/ : /\\begin\{(?:tabular|table)\}/;
    let i = 0, numero = 0, m;
    while ((m = RE.exec(src.slice(i)))) {
      texte(src.slice(i, i + m.index));
      i = apresOption(src, i + m.index + m[0].length);
      if (m[0] === "\\begin{table}") {
        const j = finEnv(src, i, "table");
        const f = flottant(src.slice(i, j));
        if (f.blocs.some((b) => b.type === "legende")) f.numero = ++numero;
        res.push(f);
        i = j + "\\end{table}".length;
      } else if (m[0] === "\\caption") {
        const [code, j] = groupe(src, i);
        res.push({ type: "legende", code });
        i = j;
      } else {
        const [format, d] = groupe(src, i), j = finEnv(src, d, "tabular");
        res.push({ type: "tableau", tableau: tableau(format, src.slice(d, j)) });
        i = j + "\\end{tabular}".length;
      }
    }
    texte(src.slice(i));
    return res;
  }

  function flottant(src) {
    const RE_CENTRE = /\\centering(?![a-zA-Z])|\\(begin|end)\{center\}/g;
    // Un \label placé avant \caption ne donne pas le numéro du tableau.
    const l = /\\caption[\s\S]*?\\label\{([^{}]*)\}/.exec(src);
    const propre = src.replace(RE_CENTRE, "").replace(/\\label\{[^{}]*\}|\\(small|footnotesize)(?![a-zA-Z])/g, "");
    return { type: "flottant", centre: src.search(RE_CENTRE) >= 0, label: l && l[1], blocs: blocs(propre, true) };
  }

  const api = { nombre, unite, colonnes, tableau, blocs };
  if (typeof module !== "undefined") module.exports = api;
  else racine.Lecture = api;
})(this);
