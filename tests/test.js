// node tests/test.js : vérifie le moteur et chaque exercice.
"use strict";
const assert = require("node:assert/strict");
const { verifier } = require("../moteur.js");
const EX = require("../exercices.js");
const par = Object.fromEntries(EX.map((e) => [e.id, e]));
const etats = (e, s) => verifier(e, s).fautes.map((f) => f.etat);

for (const e of EX) {
  const d = verifier(e, e.depart), s = verifier(e, e.solution);
  assert.ok(d.fautes.every((f) => f.etat === "presente"), e.id + " départ : " + etats(e, e.depart));
  assert.deepEqual(d.alertes, [], e.id + " : alertes au départ");
  assert.ok(s.fautes.every((f) => f.etat === "corrigee"), e.id + " solution : " + etats(e, e.solution));
  assert.deepEqual(s.alertes, [], e.id + " : alertes dans la solution");
  assert.ok(!etats(e, "").includes("corrigee"), e.id + " : un texte vide ne corrige rien");
}

// Variantes [exercice, à remplacer dans la solution, variante, acceptée ?]
const V = [
  ["guillemets", /\\og ([\s\S]*?)\\fg/, "«$1»", true],
  ["guillemets", /\\og ([\s\S]*?)\\fg/, "« $1 »", true],
  ["guillemets", /\\og ([\s\S]*?)\\fg/, "«~$1~»", false],
  ["guillemets", /\\og ([\s\S]*?)\\fg/, "``$1''", false],
  ["guillemets", "Élise", "\\'Elise", true],
  ["guillemets", /---/g, "--", true],
  ["guillemets", "13--14", "13---14", false],
  ["insecables", "1\\ier{}", "1\\up{er}", true],
  ["insecables", "\\ier{}", "\\ier", false],
  ["insecables", "25~km", "\\qty{25}{\\km}", true],
  ["insecables", "figure~", "figure ", false],
  ["insecables", "figure~\\ref", "\\autoref", true],
  ["maths-texte", /\\R/g, "\\mathbb{R}", true],
  ["maths-texte", /\\R/g, "R", false],
  ["maths-texte", "$f$ une fonction continue de $\\R$ dans $\\R$", "\\(f : \\R \\to \\R\\) une fonction continue", true],
  ["maths-texte", "$a > 0$", "$a$ > 0", false],
  ["maths-texte", "$a > 0$", "a $>$ 0", false],
  ["maths-texte", /\\R/g, "\\IR", true],
  ["valeur-propre", /\\begin\{equation\*\}([\s\S]*)\\end\{equation\*\}/, "\\[$1\\]", true],
  ["valeur-propre", "\\norm{x}", "\\lVert x \\rVert", true],
  ["valeur-propre", "Pour tout", "Quel que soit", true],
  ["valeur-propre", "^2,", "^2", false],
  ["valeur-propre", "\\end{equation*}\n", "\\end{equation*}\n\n", false],
  ["valeur-propre", "\\le ", "< ", false],
  ["valeur-propre", /\\text\{max\}/, "max", false],
  ["trois-egalites", /\\qquad/g, "\\quad", true],
  ["trois-egalites", /\\qquad/g, "", false],
  ["trois-egalites", /\\qquad/g, "\\,", false],
  ["trois-egalites", "\\text{et}", "et", false],
  ["trois-egalites", "\\text{et}", "", false],
  ["trois-egalites", "\\text{et}\\qquad", "\\text{et}", false],
  ["trois-egalites", "\\qquad\\text{et}", "\\text{et}", false],
  ["trois-egalites", "c_i\n  \\qquad\\text{et}\\qquad", "c_i,\\quad\\text{et}", false],
  ["trois-egalites", "\\text{et}\\qquad", "\\text{et }", true],
  ["trois-egalites", "\\text{et}\\qquad", "\\text{et}\\ ", true],
  ["trois-egalites", /[\s\S]*/, "\\begin{align*}\n  A_{ij} &= a_h(\\varphi_i, \\varphi_j),& x_i &= c_i& &\\text{et}& b_i &= b_h(\\varphi_i).\n\\end{align*}\n", true],
  ["trois-egalites", /[\s\S]*/, "\\begin{align*}\n  A_{ij} = a_h(\\varphi_i, \\varphi_j),& x_i = c_i \\quad\\text{et}\\quad b_i = b_h(\\varphi_i).\n\\end{align*}\n", false],
  ["trois-egalites", /x_i/, "x_{i}", true],
  ["trois-egalites", /[\s\S]*/, "\\begin{align*}\n  A_{ij} &= a_h(\\varphi_i, \\varphi_j),\\\\\n  x_i &= c_i,\\\\\n  b_i &= b_h(\\varphi_i).\n\\end{align*}\n", true],
  ["planetes", "\\begin{table}", "\\begin{table}[htb]", true],
  ["planetes", "  \\centering\n", "", false],
  ["planetes", "\\cite{nasa}", "\\textcite{nasa}", true],
  ["planetes", "tableau~", "tableau ", false],
  ["planetes", "S[table-format=2.2]S[table-format=6.0]", "cc", false],
  ["planetes", "S[table-format=2.2]S[table-format=6.0]", "SS", true],
  ["pendule", "\\qty{1.5}{\\m}", "1,5~m", true],
  ["pendule", "\\qty{1.5}{\\m}", "1,5 m", false],
  ["pendule", "\\qty{1.5}{\\m}", "$1{,}5\\,\\text{m}$", true],
  ["pendule", "\\qty{25}{\\s}", "25~s", true],
  ["pendule", "page~414", "p.~414", true],
  ["pendule", "\\qty{9.8}{\\m\\per\\s\\squared}", "9{,}8\\,\\text{m/s}^2", true],
  ["pendule", "$g = \\qty{9.8}{\\m\\per\\s\\squared}$", "$g$ = \\qty{9.8}{\\m\\per\\s\\squared}", false],
  ["metaux", "\\begin{table}[htb]", "\\begin{table}", true],
  ["metaux", "\\qty{20}{\\degreeCelsius}", "20~°C", true],
  ["metaux", "\\qty{20}{\\degreeCelsius}", "20 °C", false],
  ["metaux", "\\qty{20}{\\degreeCelsius}", "\\qty{20}{°C}", false],
  ["metaux", "\\qty{20}{\\degreeCelsius}", "\\unit{20}{\\degreeCelsius}", false],
  ["metaux", "\\qty{20}{\\degreeCelsius}", "\\qty{20}{\\celsius}", true],
  ["metaux", "\\unit{\\degreeCelsius}", "\\unit{°C}", false],
  ["metaux", "\\unit{\\g\\per\\cm\\cubed}", "g/cm$^3$", true],
  ["metaux", "\\unit{\\g\\per\\cm\\cubed}", "\\unit{g/cm^3}", true],
  ["metaux", "\\unit{\\g\\per\\cm\\cubed}", "\\unit{\\gram\\per\\centi\\meter\\cubed}", true],
  ["metaux", "\\unit{\\degreeCelsius}", "°C", true],
  ["metaux", "(\\unit{\\degreeCelsius})", "", false],
  ["metaux", "{Fusion (\\unit{\\degreeCelsius})}", "Fusion (\\unit{\\degreeCelsius})", false],
  ["metaux", "660.3", "660,3 °C", false],
  ["metaux", "S[table-format=2.2]S[table-format=-4.1]", "SS", true],
  ["metaux", "S[table-format=2.2]S[table-format=-4.1]", "rr", false],
  ["metaux", "@{}lS", "@{}cS", false],
  ["metaux", /@\{\}/g, "", true],
  ["metaux", /@\{\}lS(.*)@\{\}/, "|l|S$1|", false],
  ["metaux", "    Cuivre", "    \\midrule\n    Cuivre", false],
  ["metaux", /(\s*\\caption.*\n.*\n)([\s\S]*\\end\{tabular\})/, "\n$2$1", false],
  ["metaux", /(  \\caption.*\n)(  \\label.*\n)/, "$2$1", false],
  ["metaux", /  \\label.*\n/, "", false],
  ["metaux", "\\caption{", "\\caption{Tableau 1 : ", false],
  ["metaux", /[.](\d)/g, ",$1", true],
  ["metaux", "tableau~\\ref", "\\autoref", true],
  ["metaux", "tableau~", "tableau ", false],
  ["lovelace", "À", "\\`A", true],
  ["lovelace", "À", "\\`{A}", true],
  ["lovelace", "7\\ieme{}", "7\\up{e}", true],
  ["lovelace", "7\\ieme{}", "7\\up{ème}", false],
  ["lovelace", "7\\ieme{}", "7e", false],
  ["lovelace", /«([^»]*)»/, "\\og $1\\fg{}", true],
  ["lovelace", /«([^»]*)»/, "« $1 »", true],
  ["lovelace", "\\emph{premier}", "premier", true],
  ["lovelace", "tableau~\\ref", "\\autoref", true],
  ["lovelace", "tableau~", "tableau ", false],
  ["lovelace", "musique...", "musique, etc.", true],
  ["lovelace", "mathématicienne", "Mathématicienne", false],
  ["lovelace", "M.~", "M.\\ ", false],
  ["polynome", "\\norm{f - g}", "\\|f - g\\|", true],
  ["polynome", "\\norm{f - g}", "\\lVert f - g \\rVert", true],
  ["polynome", "\\norm{f - g}", "||f - g||", false],
  ["polynome", /\\Bigl([\s\S]*)\\Bigr/, "\\left$1\\right", true],
  ["polynome", /\\Bigr/, "", false],
  ["polynome", "\\epsilon.\n", "\\epsilon\n", false],
  ["polynome", "\\epsilon.\n", "\\epsilon \\, .\n", true],
  ["polynome", /\\begin\{equation\*\}([\s\S]*)\\end\{equation\*\}/, "\\[$1\\]", true],
  ["polynome", /\\begin\{equation\*\}([\s\S]*)\\end\{equation\*\}/, "$$$$$1$$$$", false],
  ["polynome", "\\e^x", "\\mathrm{e}^x", true],
  ["polynome", "\\sin", "\\mathrm{sin}", false],
  ["polynome", "$...", "$, etc.", true],
  ["polynome", "$p > 1$", "$p > 1", false],
  ["polynome", "$p > 1$", "% $p > 1$\n", false],
];
for (const [id, a, b, attendu] of V) {
  const src = par[id].solution.replace(a, b);
  assert.notEqual(src, par[id].solution, id + " : remplacement sans effet " + a);
  const r = verifier(par[id], src);
  const ok = r.fautes.every((f) => f.etat === "corrigee") && !r.alertes.length;
  assert.equal(ok, attendu, `${id} : ${a} -> ${b}\n${etats(par[id], src)}\n${r.alertes}`);
}
// Messages quand il manque quelque chose
for (const [id, a, n, message] of [
  ["metaux", /  \\caption.*\n/, 7, /pas de légende/],
  ["metaux", /  \\caption.*\n/, 8, /quand le tableau aura/],
  ["metaux", /  \\caption.*\n/, 9, /quand le tableau aura/],
  ["metaux", /  \\label.*\n/, 9, /étiquette/],
  ["metaux", "~\\ref{tab:metaux}", 9, /renvoie/],
  ["metaux", "    \\midrule\n", 2, /filets/],
  ["metaux", " (\\unit{\\degreeCelsius})", 5, /en-tête/],
  ["metaux", " (\\unit{\\g\\per\\cm\\cubed})", 6, /masse volumique/],
  ["planetes", " (\\unit{\\km})", 4, /en-tête/],
  ["planetes", " (\\unit{\\m\\per\\s\\squared})", 5, /gravité/],
  ["planetes", "~\\cite{nasa}", 9, /cite pas/],
  ["planetes", /  \\caption.*\n/, 7, /pas de légende/],
  ["planetes", /  \\label.*\n/, 7, /étiquette/],
  ["planetes", "~\\ref{tab:planetes}", 8, /renvoie/],
]) {
  const f = verifier(par[id], par[id].solution.replace(a, "")).fautes[n - 1];
  assert.equal(f.etat, "introuvable", `${id} ${n}`);
  assert.match(f.manque || "", message, `${id} ${n}`);
}

// Lecture des tableaux et des unités
const L = require("../lecture.js");
const FINE = "\u202f";
assert.deepEqual(L.nombre("-1084.6"), { entier: "−1084", decimales: ",6" });
assert.deepEqual(L.nombre("139820"), { entier: "139" + FINE + "820", decimales: "" });
assert.equal(L.nombre("Masse"), null);
assert.deepEqual(L.unite("\\m\\per\\s\\squared"), [["m", ""], ["s", "−2"]]);
assert.deepEqual(L.unite("\\gram\\per\\centi\\meter\\cubed"), [["g", ""], ["cm", "−3"]]);
assert.deepEqual(L.unite("\\per\\cubic\\cm"), [["cm", "−3"]]);
assert.deepEqual(L.unite("g/cm^3"), [["g/cm", "3"]]);
assert.deepEqual(L.unite("m.s^{-2}"), [["m" + FINE + "s", "−2"]]);
assert.deepEqual(L.colonnes("@{}l|S[table-format=2.2]p{3cm}@{}"),
  { types: ["l", "S", "p"], filets: [false, true, false, false], serre: [true, false, false, true] });
assert.deepEqual(L.colonnes("*{3}{c|}").filets, [false, true, true, true]);
for (const id of ["planetes", "metaux"]) {
  for (const code of [par[id].depart, par[id].solution]) {
    const f = L.blocs(code)[0], t = f.blocs.find((b) => b.type === "tableau").tableau;
    assert.equal(t.colonnes.types.length, 3);
    assert.ok(t.rangs.every((r) => r.cases.length === 3));
  }
  const f = L.blocs(par[id].solution)[0];
  assert.deepEqual([f.label, f.numero, f.centre], ["tab:" + id, 1, true]);
  assert.equal(f.blocs[0].type, "legende");
}
assert.equal(L.blocs(par.planetes.depart)[0].label, null);  // \label avant \caption
assert.equal(L.tableau("lcc", "\\multicolumn{2}{c}{a}& \\{b\\&\\}\\\\ \\cmidrule(lr){1-2} c").rangs[1].filets[0].a, 2);
for (const [format, corps, message] of [
  ["lS", "a& Masse\\\\", /accolades/],
  ["lc", "a& b& c\\\\", /trop de cases/],
  ["lc", "a& b \\midrule", /manque.*avant/],
  ["lz", "a& b", /type de colonne/],
]) assert.throws(() => L.tableau(format, corps), message);
assert.throws(() => L.blocs("\\begin{table} \\begin{tabular}{l} a"), /Il manque/);

console.log(`${EX.length} exercices et ${V.length} variantes : tout est bon.`);
