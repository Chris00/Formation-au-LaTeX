/* Interface.  Le texte de l'étudiant n'est jamais inséré comme HTML. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  // Secondes avant l'indice suivant ; ?delai=0 dans l'adresse pour les tests.
  const param = parseInt(new URLSearchParams(location.search).get("delai"), 10);
  const DELAI = Number.isNaN(param) ? 30 : param;
  const NIVEAUX = 4;
  const FINE = "\u202f", INSECABLE = "\u00a0";

  let ex, etat;  // etat : { code, essais, verifie, aides: [{ niveau, essai, date }] }

  function elt(nom, classe, texte) {
    const e = document.createElement(nom);
    if (classe) e.className = classe;
    if (texte !== undefined) e.textContent = texte;
    return e;
  }

  // Texte où `...` désigne du code.
  function riche(e, texte) {
    texte.split("`").forEach((t, i) => t && e.append(i % 2 ? elt("code", "", t) : t));
    return e;
  }

  /* ----- Aperçu ----- */

  const COMBINE = { "'": "\u0301", "`": "\u0300", "^": "\u0302", '"': "\u0308" };
  const REGLES = [
    [/^\\og(?![a-zA-Z])(\{\}|~|\s+)?/, () => "«" + FINE],
    [/^\\fg(?![a-zA-Z])(\{\}|\s+)?/, () => FINE + "»"],
    [/^[ \n]*»/, () => FINE + "»"],
    [/^«[ \n]*/, () => "«" + FINE],
    [/^[ ~\u00a0]*:(?=\s|$)/, () => INSECABLE + ":"],
    [/^[ ~\u00a0]*([;!?])/, (m) => FINE + m[1]],
    [/^---/, () => "—"], [/^--/, () => "–"],
    [/^(\.\.\.|\\l?dots(?![a-zA-Z])(\{\})?)/, () => "…"],
    [/^``/, () => "“"], [/^''/, () => "”"], [/^'/, () => "’"],
    [/^~/, () => INSECABLE], [/^\\,/, () => FINE], [/^\\ /, () => " "],
    [/^\\\\/, () => elt("br")],
    [/^\\(['`^"])\{?([a-zA-Z])\}?/, (m) => (m[2] + COMBINE[m[1]]).normalize("NFC")],
    [/^\\([%&#$_{}])/, (m) => m[1]],
    [/^\\(up|textsuperscript)\{([^{}]*)\}/, (m) => elt("sup", "", m[2])],
    [/^\\ier(?![a-zA-Z])(\{\}|\s+)?/, () => elt("sup", "", "er")],
    [/^\\iere(?![a-zA-Z])(\{\}|\s+)?/, () => elt("sup", "", "re")],
    [/^\\ieme(?![a-zA-Z])(\{\}|\s+)?/, () => elt("sup", "", "e")],
    [/^\\underline\{([^{}]*)\}/, (m) => elt("u", "", m[1])],
    [/^\\emph\{([^{}]*)\}/, (m) => elt("em", "", m[1])],
    [/^\\textbf\{([^{}]*)\}/, (m) => elt("strong", "", m[1])],
    [/^\\(ref|autoref|cref)\{([^{}]*)\}/, (m) =>
      (m[1] === "ref" ? "" : (m[2].startsWith("tab:") ? "tableau" : "figure") + INSECABLE) + (refs[m[2]] || "??")],
    [/^\\cite(?:\[([^\]]*)\])?\{([^{}]*)\}/, (m) =>
      "[" + m[2] + (m[1] ? ", " + m[1].replace(/~/g, INSECABLE) : "") + "]"],
    [/^\\(?:qty|SI)\{([^{}]*)\}\{([^{}]*)\}/, (m) => {
      const f = afficheUnite(m[2]);
      f.prepend(afficheNombre(m[1]) + INSECABLE);
      return f;
    }],
    [/^\\(?:unit|si)\{([^{}]*)\}/, (m) => afficheUnite(m[1])],
    [/^\\num\{([^{}]*)\}/, (m) => afficheNombre(m[1])],
    [/^\\textdegree(?![a-zA-Z])(\{\}|\s+)?/, () => "°"],
    [/^[{}]/, () => ""],
    [/^\\([a-zA-Z]+|.)/, (m) => elt("span", "inconnu", m[0])],
  ];

  function rendreTexte(cible, s) {
    let tampon = "";
    const vider = () => { if (tampon) cible.append(tampon); tampon = ""; };
    boucle: while (s) {
      for (const [re, f] of REGLES) {
        const m = re.exec(s);
        if (!m) continue;
        const r = f(m);
        if (typeof r === "string") tampon += r;
        else { vider(); cible.append(r); }
        s = s.slice(m[0].length);
        continue boucle;
      }
      if (s[0] !== "\u0001") tampon += s[0];
      s = s.slice(1);
    }
    vider();
  }

  // Nombres et unités de siunitx, dans le texte...
  function afficheUnite(u) {
    const f = document.createDocumentFragment();
    Lecture.unite(u).forEach(([nom, exp], i) => {
      f.append((i ? FINE : "") + nom);
      if (exp) f.append(elt("sup", "", exp));
    });
    return f;
  }
  function afficheNombre(n) {
    const r = Lecture.nombre(n);
    return r ? r.entier + r.decimales : n;
  }
  // ... et en maths, car KaTeX ne les connaît pas : \qty{9.8}{\m\per\s} -> 9{,}8\,\text{m}\,\text{s}^{−1}
  function siunitxEnMaths(corps) {
    const nombre = (n) => afficheNombre(n).replace(",", "{,}").replaceAll(FINE, "\\,");
    const unite = (u) => Lecture.unite(u)
      .map(([nom, exp]) => `\\text{${nom.replaceAll(FINE, "}\\,\\text{").replace("%", "\\%")}}` + (exp && `^{${exp}}`)).join("\\,");
    return corps.replace(/\\(?:qty|SI)\{([^{}]*)\}\{([^{}]*)\}/g, (_, n, u) => nombre(n) + "\\," + unite(u))
      .replace(/\\(?:unit|si)\{([^{}]*)\}/g, (_, u) => unite(u))
      .replace(/\\num\{([^{}]*)\}/g, (_, n) => nombre(n));
  }

  function rendreMath(cible, m) {
    const corps = m.source.replace(/\u0001/g, "")
      .replace(/^(\$\$|\$|\\\[|\\\()([\s\S]*?)(\$\$|\$|\\\]|\\\))$/, "$2")
      .replace(/^\\begin\{(math|displaymath)\}([\s\S]*)\\end\{\1\}$/, "$2");
    const e = elt("span");
    try {
      katex.render(siunitxEnMaths(corps), e, { displayMode: m.affiche, macros: { ...ex.macros } });
    } catch (err) {
      e.className = "inconnu";
      e.textContent = m.source;
      e.title = String(err.message);
    }
    cible.append(e);
  }

  // Texte et maths, sans changer de paragraphe : case, légende...
  function rendreLigne(cible, code) {
    for (const m of Moteur.morceaux(code)) {
      if (m.math) rendreMath(cible, m);
      else rendreTexte(cible, m.source);
    }
    return cible;
  }

  function rendreParagraphes(cible, code) {
    let par = elt("div", "par");
    cible.append(par);
    for (const m of Moteur.morceaux(code)) {
      if (m.math) { rendreMath(par, m); continue; }
      m.source.split(/\n[ \t]*\n\s*/).forEach((t, i) => {
        if (i) { par = elt("div", "par"); cible.append(par); }
        rendreTexte(par, t);
      });
    }
  }

  function rendreTableau(cible, { colonnes, rangs, filets }) {
    // Colonnes S : même largeur avant la virgule, et après.
    const largeur = (j, partie) => Math.max(0, ...rangs.flatMap((r) => r.cases)
      .filter((c) => c.nombre && c.colonne === j).map((c) => c.nombre[partie].length));
    for (const r of rangs) r.cases.reduce((j, c) => (c.colonne = j) + c.n, 0);
    const table = elt("table");
    rangs.forEach((r, i) => {
      const tr = elt("tr");
      const dessous = i === rangs.length - 1 ? filets : [];
      for (const c of r.cases) {
        const td = elt("td", "col-" + c.type), j = c.colonne, fin = j + c.n;
        if (c.n > 1) td.colSpan = c.n;
        if (c.nombre) {
          for (const partie of ["entier", "decimales"]) {
            const e = elt("span", partie, c.nombre[partie]);
            e.style.minWidth = largeur(j, partie) + "ch";
            td.append(e);
          }
        } else rendreLigne(td, c.code);
        if (colonnes.filets[j]) td.classList.add("filet-gauche");
        if (colonnes.filets[fin]) td.classList.add("filet-droit");
        if (colonnes.serre[j]) td.classList.add("serre-gauche");
        if (colonnes.serre[fin]) td.classList.add("serre-droit");
        for (const [liste, cote] of [[r.filets, "haut"], [dessous, "bas"]]) {
          for (const f of liste) if (f.de <= fin && f.a > j) td.classList.add(cote, cote + "-" + f.type);
        }
        tr.append(td);
      }
      table.append(tr);
    });
    cible.append(table);
  }

  let refs;  // numéros affichés par \ref
  const RENDUS = {
    texte: (cible, b) => rendreParagraphes(cible, b.code),
    tableau: (cible, b) => rendreTableau(cible, b.tableau),
    legende: (cible, b, numero) => cible.append(rendreLigne(elt("div", "legende", `Tableau ${numero} – `), b.code)),
    flottant: (cible, b) => {
      const e = elt("div", b.centre ? "flottant centre" : "flottant");
      for (const x of b.blocs) RENDUS[x.type](e, x, b.numero);
      cible.append(e);
    },
  };

  function apercu() {
    const contenu = elt("div");
    try {
      const blocs = Lecture.blocs(Moteur.zones($("code").value).tout);
      refs = { ...ex.refs };
      for (const b of blocs) if (b.label) refs[b.label] = b.numero;
      for (const b of blocs) RENDUS[b.type](contenu, b);
    } catch (err) {
      contenu.replaceChildren(riche(elt("p", "impossible"), "Aperçu impossible.  " + err.message));
    }
    $("apercu").replaceChildren(contenu);
  }

  /* ----- Résultat et indices ----- */

  function extrait(pos) {
    const s = etat.verifie, [i, j] = pos;
    const p = elt("p");
    const a = Math.max(0, i - 25), b = Math.min(s.length, j + 25);
    const c = elt("code");
    c.append((a ? "..." : "") + s.slice(a, i), elt("mark", "", s.slice(i, j)),
      s.slice(j, b) + (b < s.length ? "..." : ""));
    p.append("Ici : ", c);
    return p;
  }

  function attente(aide) {
    if (ex.classe || !aide.niveau || etat.essais > aide.essai) return 0;
    return Math.max(0, Math.ceil(DELAI - (Date.now() - aide.date) / 1000));
  }

  function carte(faute, res, aide, n) {
    const li = elt("li", res.etat);
    if (res.etat === "corrigee") {
      li.append(elt("div", "etat", "✓ Corrigé"), riche(elt("p"), faute.regle));
      return li;
    }
    li.append(riche(elt("div", "etat"), "Faute " + n + (res.etat === "introuvable"
      ? " : " + (res.manque || "votre version n'est pas reconnue") : "")));
    if (aide.niveau >= 1) li.append(riche(elt("p"), faute.theme));
    if (aide.niveau >= 2) li.append(res.pos ? extrait(res.pos)
      : elt("p", "", res.manque ? "Pas d'endroit à montrer : il manque quelque chose."
        : "Le passage a trop changé pour être retrouvé."));
    if (aide.niveau >= 3) li.append(riche(elt("p"), faute.regle));
    if (aide.niveau >= 4) li.append(riche(elt("p"), "Écrivez par exemple `" + faute.correction + "`."));
    if (aide.niveau < NIVEAUX) {
      const b = elt("button");
      b.dataset.attente = n - 1;
      b.addEventListener("click", () => {
        Object.assign(aide, { niveau: aide.niveau + 1, essai: etat.essais, date: Date.now() });
        sauver();
        afficher();
        const suivant = document.querySelector(`[data-attente="${n - 1}"]`);
        if (suivant) suivant.focus();
      });
      li.append(b);
    }
    return li;
  }

  function minuterie() {
    for (const b of document.querySelectorAll("[data-attente]")) {
      const aide = etat.aides[b.dataset.attente], t = attente(aide);
      const nom = ["Un indice", "Montrer l'endroit", "Donner la règle", "Donner la correction"][aide.niveau];
      b.disabled = t > 0;
      b.textContent = t > 0 ? `${nom} (après un nouvel essai ou dans ${t} s)` : nom;
    }
  }

  function afficher() {
    $("resultat").hidden = etat.verifie === null;
    if (etat.verifie === null) {
      $("fautes").replaceChildren();
      $("solution").hidden = !ex.classe;
      return;
    }
    const r = Moteur.verifier(ex, etat.verifie);
    const reste = r.fautes.filter((f) => f.etat !== "corrigee").length;
    const total = ex.fautes.length;
    const fini = !reste && !r.alertes.length;
    $("bilan").textContent = fini ? "Bravo, toutes les fautes prévues sont corrigées !"
      : !reste ? "Toutes les fautes prévues sont corrigées, mais il y a un nouveau problème."
      : `Il reste ${reste} faute${reste > 1 ? "s" : ""} sur ${total}.`;
    $("alertes").replaceChildren(...r.alertes.map((a) => riche(elt("li"), a)));
    $("fautes").replaceChildren(...ex.fautes.map((f, i) => carte(f, r.fautes[i], etat.aides[i], i + 1)));
    $("solution").hidden = !fini && !ex.classe;
    minuterie();
  }

  /* ----- État, conservé dans le navigateur ----- */

  const cle = () => "correcteur:" + ex.id;
  function sauver() {
    try { localStorage.setItem(cle(), JSON.stringify(etat)); } catch { /* navigation privée */ }
  }
  function neuf() {
    return { depart: ex.depart, code: ex.depart, essais: 0, verifie: null,
      aides: ex.fautes.map(() => ({ niveau: 0, essai: 0, date: 0 })) };
  }
  // « depart » : ne pas reprendre un travail fait sur un ancien texte.
  function charger() {
    try {
      const e = JSON.parse(localStorage.getItem(cle()));
      if (e && e.depart === ex.depart && e.aides.length === ex.fautes.length) return e;
    } catch { /* état illisible */ }
    return neuf();
  }

  function verifier() {
    if (etat.verifie !== $("code").value) {
      etat.essais++;
      etat.verifie = $("code").value;
    }
    sauver();
    afficher();
  }

  function ouvrir() {
    ex = EXERCICES.find((e) => "#" + e.id === location.hash) || EXERCICES.find((e) => !e.classe);
    etat = charger();
    $("menu").replaceChildren(...[["Pour s'entraîner", false], ["Vu en classe", true]].map(([nom, classe]) => {
      const p = elt("p");
      p.append(elt("strong", "", nom));
      for (const e of EXERCICES.filter((e) => !!e.classe === classe)) {
        const a = elt("a", "", e.titre);
        a.href = "#" + e.id;
        a.title = "Séance " + e.seance;
        if (e === ex) a.setAttribute("aria-current", "page");
        p.append(a);
      }
      return p;
    }));
    $("solution").open = false;
    $("solution").querySelector("summary").textContent = ex.classe ? "La correction" : "Une solution possible";
    $("solution").querySelector("pre").textContent = ex.solution;
    $("regles").replaceChildren(...(ex.classe ? ex.fautes : []).map((f) => {
      const li = riche(elt("li"), "`" + f.correction + "`");
      li.append(elt("br"));
      return riche(li, f.regle);
    }));
    $("titre").textContent = ex.titre;
    $("consigne").textContent = ex.consigne;
    $("preambule").hidden = !ex.macros;
    $("preambule").querySelector("pre").textContent = Object.entries(ex.macros || {})
      .map(([n, d]) => `\\newcommand{${n}}${d.includes("#1") ? "[1]" : ""}{${d}}`).join("\n");
    $("code").value = etat.code;
    apercu();
    afficher();
  }

  /* ----- Version : date de publication, donnée par le serveur ----- */

  const FICHIERS = [...document.querySelectorAll("script[src], link[rel=stylesheet]")]
    .map((e) => e.src || e.href).filter((u) => !u.includes("/katex/"));
  // GitHub Pages date les fichiers d'une même publication à quelques secondes près.
  const TOLERANCE = 20000;  // ms
  let version = 0;  // date de la plus ancienne copie utilisée par cette page

  async function dateFichier(f, cache) {
    const r = await fetch(f, { cache });
    return r.ok ? Date.parse(r.headers.get("Last-Modified")) || 0 : 0;
  }

  async function lireVersion() {
    try {
      // Le navigateur peut garder un vieux script avec une page récente.
      const dates = await Promise.all(FICHIERS.map((f) => dateFichier(f, "force-cache")));
      version = Math.min(Date.parse(document.lastModified), ...dates);
    } catch { /* page ouverte sans serveur */ }
    const d = new Date(version || document.lastModified);
    $("version").textContent = "Version du " +
      d.toLocaleString("fr-BE", { dateStyle: "long", timeStyle: "short" }) + ".";
    chercherVersion();
  }

  async function chercherVersion() {
    if (!version || document.hidden) return;
    try {
      if (await dateFichier("exercices.js", "no-store") > version + TOLERANCE) $("recharger").hidden = false;
    } catch { /* hors ligne */ }
  }

  $("recharger").addEventListener("click", async () => {
    try { await Promise.all(FICHIERS.concat("./", "index.html").map((f) => fetch(f, { cache: "reload" }))); } catch { /* hors ligne */ }
    location.reload();
  });
  document.addEventListener("visibilitychange", chercherVersion);
  setInterval(chercherVersion, 60000);
  lireVersion();

  $("code").addEventListener("input", () => { etat.code = $("code").value; sauver(); apercu(); });
  $("code").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); verifier(); }
  });
  $("verifier").addEventListener("click", verifier);
  $("recommencer").addEventListener("click", () => {
    if (!confirm("Effacer votre travail sur cet exercice ?")) return;
    etat = neuf();
    sauver();
    ouvrir();
  });
  window.addEventListener("hashchange", ouvrir);
  setInterval(minuterie, 1000);
  ouvrir();
})();
