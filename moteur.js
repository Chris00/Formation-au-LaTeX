/* Analyse du code LaTeX.  Aucune dépendance au navigateur : ce fichier
   est aussi utilisé par tests/test.js avec Node. */
(function (racine) {
  "use strict";

  const ENVS = "equation|align|gather|multline|displaymath|math";
  const RE_MATH = new RegExp(
    "\\\\begin\\{((?:" + ENVS + ")\\*?)\\}[\\s\\S]*?\\\\end\\{\\1\\}" +
    "|\\$\\$[\\s\\S]*?\\$\\$" +
    "|\\\\\\[[\\s\\S]*?\\\\\\]" +
    "|\\\\\\([\\s\\S]*?\\\\\\)" +
    "|\\$[^$]*\\$", "g");

  const blancs = (s) => s.replace(/[^\n]/g, "\u0001");

  // Neutralise commentaires et caractères échappés sans changer les positions.
  function sansCommentaires(src) {
    return src.replace(/\\[\s\S]|%[^\n]*/g, (m) => m[0] === "%" ? blancs(m) : m);
  }

  // Découpe en morceaux { math, affiche, debut, fin, source }.
  function morceaux(src) {
    const s = sansCommentaires(src).replace(/\\\$/g, "\u0002\u0002");
    const res = [];
    let i = 0;
    for (const m of s.matchAll(RE_MATH)) {
      if (m.index > i) res.push({ math: false, debut: i, fin: m.index });
      const fin = m.index + m[0].length;
      const affiche = /^(\$\$|\\\[|\\begin\{(?!math\}))/.test(m[0]);
      res.push({ math: true, affiche, debut: m.index, fin });
      i = fin;
    }
    if (i < s.length) res.push({ math: false, debut: i, fin: s.length });
    const propre = sansCommentaires(src);
    for (const r of res) r.source = propre.slice(r.debut, r.fin);
    return res;
  }

  // Trois vues du code, de même longueur : tout, texte seul, maths seules.
  function zones(src) {
    let texte = "", math = "";
    for (const m of morceaux(src)) {
      if (m.math) {
        // Le contenu de \text{...} est du texte.
        const t = m.source.replace(/\\text\{[^{}]*\}/g, blancs);
        math += t;
        texte += blancs(m.source);
      } else {
        texte += m.source;
        math += blancs(m.source);
      }
    }
    return { tout: sansCommentaires(src), texte, math };
  }

  function cherche(z, motif) {
    const re = new RegExp(motif.re.source, motif.re.flags.replace(/[gy]/g, ""));
    const m = re.exec(z[motif.zone || "tout"]);
    return m && [m.index, m.index + m[0].length];
  }

  // État d'une faute : "presente", "corrigee" ou "introuvable" (le
  // passage n'est ni fautif ni reconnu comme correct).  Dans ce dernier
  // cas, « manque » est le message du premier motif attendu absent.
  function etatFaute(z, faute) {
    for (const m of faute.mauvais) {
      const pos = cherche(z, m);
      if (pos) return { etat: "presente", pos };
    }
    const absent = faute.bon.find((m) => !cherche(z, m));
    return { etat: absent ? "introuvable" : "corrigee", pos: null, manque: absent && absent.sinon };
  }

  /* Fautes générales : signalées seulement si l'étudiant les introduit,
     c.-à-d. s'il y en a plus que dans le texte de départ. */
  const FONCTIONS = "sin|cos|tan|ln|log|exp|lim|max|min|sup|inf|det|dim|ker";
  const GENERALES = [
    { zone: "tout", re: /\$\$/g,
      message: "N'utilisez pas `$$...$$` : préférez `equation*` ou `\\[...\\]`." },
    { zone: "math", re: new RegExp("(?<![\\\\a-zA-Z])(?:" + FONCTIONS + ")(?![a-zA-Z])", "g"),
      message: "Un nom de fonction en maths s'écrit avec une macro (`\\sin`, `\\ln`...)." },
    { zone: "math", re: /\\in\s*\]/g,
      message: "`]` est un délimiteur fermant : pour un intervalle ouvert, utilisez `\\mathopen]`." },
    { zone: "texte", re: /["“”]/g,
      message: "Le caractère `\"` ne donne pas des guillemets français." },
    { zone: "texte", re: /«[~\u00a0\u202f]|[~\u00a0\u202f]»/g,
      message: "Espace en trop près des guillemets : tapez `« mot »` avec des espaces ordinaires, " +
        "ou `«mot»`.  Votre clavier insère peut-être lui-même des espaces insécables." },
    { zone: "texte", re: /\\(fg|ier|iere|ieme)[ \n]+(?=[a-zà-ÿ0-9(])/gi,
      message: "L'espace après une macro est « mangée » : écrivez par exemple `\\fg{} ` ou `\\fg\\ `." },
    { zone: "tout", re: /\\(?:qty|SI|unit|si)\s*(?:\{[^{}]*\}\s*)?\{[^{}]*[°µμ]/g,
      message: "`siunitx` imprime mal les caractères `°` et `µ` : `\\qty{20}{°C}` donne « 20 řC ».  " +
        "Écrivez `\\degreeCelsius`, `\\degree` ou `\\micro`." },
    { zone: "tout", re: /\\(?:unit|si)\s*\{\s*[-+\d][^{}]*\}/g,
      message: "`\\unit` ne prend que l'unité.  Pour un nombre et son unité : `\\qty{20}{\\m}`." },
    { zone: "texte", re: /\\\\\s*\n\s*\n/g,
      message: "N'utilisez pas `\\\\` à la fin d'un paragraphe : une ligne vide suffit." },
  ];

  function structure(src) {
    const pb = [];
    const s = sansCommentaires(src).replace(/\\[\\$]/g, "  ");
    if ((s.match(/\$/g) || []).length % 2) pb.push("Il manque un `$` : ils vont par deux.");
    const t = s.replace(/\\[{}]/g, "  ");
    let n = 0;
    for (const c of t) {
      if (c === "{") n++;
      else if (c === "}" && --n < 0) break;
    }
    if (n) pb.push("Les accolades `{` et `}` ne se correspondent pas.");
    const pile = [];
    for (const m of t.matchAll(/\\(begin|end)\{([^{}]*)\}/g)) {
      if (m[1] === "begin") pile.push(m[2]);
      else if (pile.pop() !== m[2]) { pile.push("?"); break; }
    }
    if (pile.length) pb.push("Un `\\begin{...}` et un `\\end{...}` ne se correspondent pas.");
    return pb;
  }

  function verifier(exercice, src) {
    const z = zones(src), z0 = zones(exercice.depart);
    const compte = (v, g) => (v[g.zone].match(g.re) || []).length;
    return {
      fautes: exercice.fautes.map((f) => etatFaute(z, f)),
      alertes: structure(src).concat(
        GENERALES.filter((g) => compte(z, g) > compte(z0, g)).map((g) => g.message)),
    };
  }

  const api = { morceaux, zones, verifier };
  if (typeof module !== "undefined") module.exports = api;
  else racine.Moteur = api;
})(this);
