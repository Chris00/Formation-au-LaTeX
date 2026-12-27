/* Les exercices.  Pour en ajouter un, voir README.md.

   Chaque faute contient
     mauvais     motifs { zone, re } : la faute est là si l'un d'eux est trouvé ;
     bon         motifs { zone, re } : tous doivent être trouvés une fois corrigé ;
     theme, regle, correction : les indices successifs.
   Zones : "texte" (hors maths), "math" ou "tout" (par défaut). */
(function (racine) {
  "use strict";
  const T = (re) => ({ zone: "texte", re });
  const M = (re) => ({ zone: "math", re });
  const R = String.raw;
  // Message affiché si ce motif attendu manque.
  const sinon = (motif, message) => ({ ...motif, sinon: message });
  const LEGENDE = { re: /\\caption(\[[^\]]*\])?\{\s*[^\s}]/ };
  const APRES_LEGENDE = sinon(LEGENDE, "à revoir quand le tableau aura une légende");
  const FIN_EQUATION = /[^.\s\u0001]\s*(?:\\end\{(?:equation|align|gather|multline)\*?\}|\\\]|\$\$)/;

  const EXERCICES = [
    {
      id: "lovelace",
      titre: "Ada Lovelace",
      seance: 1,
      classe: true,
      consigne: "Ce texte contient 12 fautes de typographie.  Le tableau 1 porte l'étiquette (label) « tab:programme ».",
      refs: { "tab:programme": "1" },
      depart: R`Ada Lovelace - une Mathématicienne Anglaise - traduit en 1843 un article sur la machine de M. Babbage.\\

A sa traduction, elle ajoute ses propres notes.  Le tout occupe les pages 666-731 de la revue.  La 7ème note contient ce qu'on appelle souvent "le \underline{premier} programme" : voir le tableau 1.  Selon elle, la machine pourrait manipuler des nombres, des symboles, de la musique,...
`,
      solution: R`Ada Lovelace --- une mathématicienne anglaise --- traduit en 1843 un article sur la machine de M.~Babbage.

À sa traduction, elle ajoute ses propres notes.  Le tout occupe les pages~666--731 de la revue.  La 7\ieme{} note contient ce qu'on appelle souvent «le \emph{premier} programme» : voir le tableau~\ref{tab:programme}.  Selon elle, la machine pourrait manipuler des nombres, des symboles, de la musique...
`,
      fautes: [
        { theme: "Regardez ce qui encadre l'incise de la première phrase.",
          regle: "Une incise s'encadre de tirets longs, `---` (ou `--`), pas de traits d'union.",
          correction: "Ada Lovelace --- une mathématicienne anglaise --- traduit",
          mauvais: [T(/Lovelace\s+-\s/), T(/anglaise\s+-\s/i)],
          bon: [T(/Lovelace[\s~]*(---?|[—–])[\s~]*une[\s\S]*?anglaise[\s~]*(---?|[—–])/i)] },
        { theme: "Regardez les majuscules de la première phrase.",
          regle: "Les noms de métiers et les adjectifs de nationalité prennent une minuscule.",
          correction: "une mathématicienne anglaise",
          mauvais: [T(/Mathématicienne|Anglaise/)],
          bon: [T(/mathématicienne\s+anglaise/)] },
        { theme: "Un nom peut-il être séparé de « M. » à la fin d'une ligne ?",
          regle: "On met une espace insécable, `~`, entre « M. » et le nom.",
          correction: "M.~Babbage",
          mauvais: [T(/M\.(\\?[ \n])+Babbage/)],
          bon: [T(/M\.(~|\u00a0)Babbage/)] },
        { theme: "Regardez comment se termine le premier paragraphe.",
          regle: "Une ligne vide suffit pour changer de paragraphe : pas de `\\\\`.",
          correction: "M.~Babbage.",
          mauvais: [T(/Babbage\.\s*(\\\\|\\newline)/)],
          bon: [T(/Babbage\.\s*(\n\s*\n|\\par(?![a-zA-Z]))/)] },
        { theme: "Regardez le début du second paragraphe.",
          regle: "En français, les majuscules s'accentuent.",
          correction: "À sa traduction",
          mauvais: [T(/(?<!\\`)\bA\s+sa/)],
          bon: [T(/(À|\\`\{?A\}?)\s+sa/)] },
        { theme: "Que se passe-t-il si la ligne est coupée juste avant « 666 » ?",
          regle: "On lie un nombre au mot qui le précède par une espace insécable, `~`.",
          correction: "pages~666",
          mauvais: [T(/pages[ \n]+666/)],
          bon: [T(/pages(~|\u00a0)666/)] },
        { theme: "Regardez les numéros de page : que signifie ce tiret ?",
          regle: "Un intervalle de pages s'écrit avec un tiret moyen, `--`.",
          correction: "666--731",
          mauvais: [T(/666\s*-\s*731/), T(/666\s*---\s*731/)],
          bon: [T(/666(--|–)731/)] },
        { theme: "Regardez l'abréviation de « septième ».",
          regle: "« Septième » s'abrège en 7 suivi d'un « e » en exposant, avec `\\ieme`.",
          correction: R`7\ieme{}`,
          mauvais: [T(/7\s*(i?[èe]me|e)(?![a-zà-ÿ])/), T(/7\\(up|textsuperscript)\{i?[èe]me\}/)],
          bon: [T(/7(\\ieme(?![a-zA-Z])|\\(up|textsuperscript)\{e\})/)] },
        { theme: "Regardez comment la citation est délimitée.",
          regle: "En français, on utilise les guillemets « ... », jamais `\"`.",
          correction: R`\og le ... programme\fg{}` + "`, ou `" + "«le ... programme»",
          mauvais: [T(/["“”]|``|''/)],
          bon: [T(/(\\og(?![a-zA-Z])|«)[\s\S]*premier[\s\S]*programme[\s\S]*?(\\fg(?![a-zA-Z])|»)/)] },
        { theme: "Comment un mot est-il mis en évidence ?",
          regle: "On ne souligne pas : c'est un reste de la machine à écrire.  Utilisez `\\emph`.",
          correction: R`\emph{premier}`,
          mauvais: [T(/\\underline/)],
          bon: [T(/le\s+(\\(emph|textit|textbf)\{)?premier/)] },
        { theme: "Que devient ce texte si on ajoute un tableau avant celui-ci ?",
          regle: "On ne recopie pas un numéro : on utilise `\\ref`, précédé d'une espace insécable.",
          correction: R`tableau~\ref{tab:programme}`,
          mauvais: [T(/tableau[\s~]*1/), T(/tableau\s+\\ref/)],
          bon: [T(/tableau(~|\u00a0)\\ref\{tab:programme\}|\\autoref\{tab:programme\}|\\cref\{tab:programme\}/)] },
        { theme: "Regardez la toute fin du texte.",
          regle: "En français, pas de virgule avant les points de suspension.",
          correction: "de la musique...",
          mauvais: [T(/musique\s*,\s*(\.\.\.|…|\\l?dots)/)],
          bon: [T(/musique\s*(\.\.\.|…|\\l?dots)|musique,?\s+etc\./)] },
      ],
    },
    {
      id: "guillemets",
      titre: "Guillemets et tirets",
      seance: 1,
      consigne: "Corrigez les fautes de typographie de ce texte.",
      depart: R`"Le dernier train pour Namur est supprimé", annonce Elise.

Les voyageurs - une trentaine d'étudiants - cherchent un autre trajet dans l'horaire : voir les pages 13-14.
`,
      solution: R`\og Le dernier train pour Namur est supprimé\fg, annonce Élise.

Les voyageurs --- une trentaine d'étudiants --- cherchent un autre trajet dans l'horaire : voir les pages~13--14.
`,
      fautes: [
        { theme: "Regardez comment la citation est délimitée.",
          regle: "En français, on utilise les guillemets « ... », jamais `\"`.",
          correction: R`\og Le dernier ... supprimé\fg` + "`, ou `" + "«Le dernier ... supprimé»",
          mauvais: [T(/["“”]|``|''/)],
          bon: [T(/(\\og(?![a-zA-Z])|«)[\s\S]*dernier[\s\S]*supprimé[\s\S]*?(\\fg(?![a-zA-Z])|»)/)] },
        { theme: "Regardez les majuscules.",
          regle: "En français, les majuscules s'accentuent.",
          correction: "Élise",
          mauvais: [T(/(?<!\\')\bElise/)],
          bon: [T(/(É|\\'\{?E\}?)lise/)] },
        { theme: "Regardez ce qui encadre « une trentaine d'étudiants ».",
          regle: "Une incise s'encadre de tirets longs, `---` (ou `--`), pas de traits d'union.",
          correction: "Les voyageurs --- une trentaine d'étudiants --- cherchent",
          mauvais: [T(/voyageurs\s+-\s/), T(/étudiants\s+-\s/)],
          bon: [T(/voyageurs[\s~]*(---?|[—–])[\s~]*une\s+trentaine\s+d['’]étudiants[\s~]*(---?|[—–])/)] },
        { theme: "Regardez les numéros de page : que signifie ce tiret ?",
          regle: "Un intervalle de pages s'écrit avec un tiret moyen, `--`.",
          correction: "13--14",
          mauvais: [T(/13\s*-\s*14/), T(/13\s*---\s*14/)],
          bon: [T(/13(--|–)14/)] },
        { theme: "Que se passe-t-il si la ligne est coupée juste avant « 13 » ?",
          regle: "On lie un nombre au mot qui le précède par une espace insécable, `~`.",
          correction: "pages~13",
          mauvais: [T(/pages[ \n]+13/)],
          bon: [T(/pages(~|\u00a0)13/)] },
      ],
    },
    {
      id: "insecables",
      titre: "Espaces insécables et références",
      seance: 1,
      consigne: "Corrigez les fautes de ce texte.  La figure 2 porte l'étiquette (label) « fig:cable ».",
      refs: { "fig:cable": "2" },
      depart: R`Le 1er essai de M. Dupont a échoué.\\

Comme le montre la figure 2, il faut 25 km de câble.
`,
      solution: R`Le 1\ier{} essai de M.~Dupont a échoué.

Comme le montre la figure~\ref{fig:cable}, il faut 25~km de câble.
`,
      fautes: [
        { theme: "Regardez l'abréviation de « premier ».",
          regle: "Les lettres d'un ordinal s'écrivent en exposant, avec `\\up{...}` ou `\\ier`.",
          correction: R`1\up{er}` + "` ou `" + R`1\ier{}`,
          mauvais: [T(/1\s*er\b/)],
          bon: [T(/1(\\up\{er\}|\\ier(?![a-zA-Z])|\\textsuperscript\{er\})/)] },
        { theme: "Un nom peut-il être séparé de « M. » à la fin d'une ligne ?",
          regle: "On met une espace insécable, `~`, entre « M. » et le nom.",
          correction: "M.~Dupont",
          mauvais: [T(/M\.(\\?[ \n])+Dupont/)],
          bon: [T(/M\.(~|\u00a0)Dupont/)] },
        { theme: "Regardez comment se termine le premier paragraphe.",
          regle: "Une ligne vide suffit pour changer de paragraphe : pas de `\\\\`.",
          correction: "a échoué.",
          mauvais: [T(/échoué\.\s*(\\\\|\\newline)/)],
          bon: [T(/échoué\.\s*(\n\s*\n|\\par(?![a-zA-Z]))/)] },
        { theme: "Que devient ce texte si on ajoute une figure avant celle-ci ?",
          regle: "On ne recopie pas un numéro : on utilise `\\ref`, précédé d'une espace insécable.",
          correction: R`figure~\ref{fig:cable}`,
          mauvais: [T(/figure[\s~]*2/), T(/figure\s+\\ref/)],
          bon: [T(/figure(~|\u00a0)\\ref\{fig:cable\}|\\autoref\{fig:cable\}|\\cref\{fig:cable\}/)] },
        { theme: "Regardez les nombres avec une unité.",
          regle: "Un nombre et son unité ne doivent pas être séparés.",
          correction: R`25~km` + "` ou `" + R`\qty{25}{\km}`,
          mauvais: [T(/25[ \n]*km/)],
          bon: [T(/25(~|\u00a0|\\,)km|\\(qty|SI)\{25\}\{(\\km|\\kilo\s*\\(metre|meter)|km)\}/)] },
      ],
    },
    {
      id: "maths-texte",
      titre: "Des maths dans le texte",
      seance: 2,
      consigne: "Tout ce qui est mathématique doit être en mode mathématique.  Corrigez ce texte.",
      macros: { "\\R": "\\mathbb{R}" },
      depart: R`Soit f une fonction continue de R dans R et a > 0.  Alors la fonction g définie par g(x) = f(ax) est continue.
`,
      solution: R`Soit $f$ une fonction continue de $\R$ dans $\R$ et $a > 0$.  Alors la fonction $g$ définie par $g(x) = f(ax)$ est continue.
`,
      fautes: [
        { theme: "Regardez le nom de la première fonction.",
          regle: "Une variable s'écrit toujours en mode mathématique, même seule.",
          correction: "Soit $f$ une fonction",
          mauvais: [T(/Soit\s+f\b/)],
          bon: [M(/f/)] },
        { theme: "Regardez l'ensemble des réels.",
          regle: "L'ensemble des réels se note avec un « R » ajouré : `\\R` (ou `\\mathbb{R}`).",
          correction: R`de $\R$ dans $\R$`,
          mauvais: [T(/\bR\b/), M(/(?<![\\a-zA-Z{])R(?![a-zA-Z])/), M(/(?<!\\mathbb)\{R\}/)],
          bon: [M(/(\\I?R(?![a-zA-Z])|\\mathbb\s*\{?R\}?)[\s\S]*(\\I?R(?![a-zA-Z])|\\mathbb\s*\{?R\}?)/)] },
        { theme: "Regardez l'inégalité.",
          regle: "Une inégalité entière se met dans un seul `$...$`.",
          correction: "$a > 0$",
          mauvais: [T(/>/), T(/\ba\s*\u0001+\s*0/)],
          bon: [M(/a\s*>\s*0/)] },
        { theme: "Regardez le nom de la seconde fonction.",
          regle: "Une variable s'écrit toujours en mode mathématique, même seule.",
          correction: "la fonction $g$ définie",
          mauvais: [T(/fonction\s+g\b/)],
          bon: [M(/g[\s\S]*g\s*\(/)] },
        { theme: "Regardez la formule qui définit la seconde fonction.",
          regle: "Une formule entière se met dans un seul `$...$` : LaTeX gère ses espaces.",
          correction: "$g(x) = f(ax)$",
          mauvais: [T(/g\s*\(|=|\(ax\)/)],
          bon: [M(/g\s*\(\s*x\s*\)\s*(=|:=|\\coloneq)\s*f\s*\(\s*a\s*x\s*\)/)] },
      ],
    },
    {
      id: "polynome",
      titre: "Approcher une fonction",
      seance: 2,
      consigne: "Corrigez les fautes typographiques de ce texte.",
      macros: {
        "\\R": "\\mathbb{R}",
        "\\e": "\\operatorname{e}",
        "\\dd": "\\mathop{}\\!{\\operatorname{d}}",
        "\\abs": "\\mathopen|#1\\mathclose|",
        "\\norm": "\\mathopen\\|#1\\mathclose\\|",
        "\\intervalcc": "\\mathopen[#1\\mathclose]",
      },
      depart: R`Soit f une fonction continue sur $\intervalcc{0,1}$, p > 1 et $\epsilon > 0$.  Alors il existe un polynôme g tel que
\begin{equation*}
  \|f - g||_p
  = (\int_0^1 \abs{f(x) - g(x)}^p \dd x)^{1/p}
  < \epsilon
\end{equation*}
On peut par exemple appliquer ce résultat aux fonctions $sin(x)$, $ln(1+x)$, $e^x$,...
`,
      solution: R`Soit $f$ une fonction continue sur $\intervalcc{0,1}$, $p > 1$ et $\epsilon > 0$.  Alors il existe un polynôme $g$ tel que
\begin{equation*}
  \norm{f - g}_p
  = \Bigl( \int_0^1 \abs{f(x) - g(x)}^p \dd x \Bigr)^{1/p}
  < \epsilon.
\end{equation*}
On peut par exemple appliquer ce résultat aux fonctions $\sin(x)$, $\ln(1+x)$, $\e^x$...
`,
      fautes: [
        { theme: "Regardez le nom de la fonction, au début.",
          regle: "Une variable s'écrit toujours en mode mathématique, même seule.",
          correction: "Soit $f$ une fonction",
          mauvais: [T(/Soit\s+f\b/)],
          bon: [{ re: /Soit\s*(\$|\\\()\s*f/ }] },
        { theme: "Regardez les hypothèses.",
          regle: "Une inégalité entière se met dans un seul `$...$`.",
          correction: "$p > 1$",
          mauvais: [T(/>/), T(/\bp\s*\u0001+\s*1/)],
          bon: [M(/p\s*>\s*1/)] },
        { theme: "Regardez le nom du polynôme.",
          regle: "Une variable s'écrit toujours en mode mathématique, même seule.",
          correction: "un polynôme $g$ tel que",
          mauvais: [T(/polynôme\s+g\b/)],
          bon: [{ re: /polynôme\s*(\$|\\\()\s*g/ }] },
        { theme: "Regardez les barres de la norme.",
          regle: "La norme s'écrit avec `\\|` des deux côtés, ou mieux avec une macro `\\norm`.",
          correction: R`\norm{f - g}_p`,
          mauvais: [M(/(?<!\\)\|\s*(?<!\\)\|/)],
          bon: [M(/\\norm\s*\{\s*f\s*-\s*g\s*\}|(\\\||\\[lr]?Vert)\s*f\s*-\s*g[\s\S]{0,12}?(\\\||\\[lr]?Vert)\s*_/)] },
        { theme: "Regardez la taille des parenthèses autour de l'intégrale.",
          regle: "Les délimiteurs s'adaptent à leur contenu : `\\Bigl( ... \\Bigr)` ou `\\left( ... \\right)`.",
          correction: R`\Bigl( \int_0^1 ... \dd x \Bigr)^{1/p}`,
          mauvais: [M(/(?<!(\\left|\\[bB]igg?l)\s*)\(\s*\\int/), M(/(?<!(\\right|\\[bB]igg?r)\s*)\)\s*\^\s*(\{\s*1|\{?\s*\\t?frac)/)],
          bon: [M(/(\\left|\\[bB]igg?l)\s*\(\s*\\int[\s\S]*(\\right|\\[bB]igg?r)\s*\)\s*\^/)] },
        { theme: "Lisez la formule à voix haute : la phrase est-elle finie ?",
          regle: "Une formule fait partie de la phrase : elle porte sa ponctuation.",
          correction: R`< \epsilon.`,
          mauvais: [M(FIN_EQUATION)],
          bon: [M(/\.\s*(\\end|\\\]|\$\$)/)] },
        { theme: "Regardez les noms de fonctions dans la dernière phrase (il y en a deux de ce type).",
          regle: "Un nom de fonction s'écrit en romain, avec une macro.",
          correction: R`$\sin(x)$`,
          mauvais: [M(/(?<![\\a-zA-Z]|\\operatorname\{)sin(?![a-zA-Z])/)],
          bon: [M(/\\sin(?![a-zA-Z])|\\operatorname\{sin\}/)] },
        { theme: "Regardez les noms de fonctions dans la dernière phrase (il y en a deux de ce type).",
          regle: "Un nom de fonction s'écrit en romain, avec une macro.",
          correction: R`$\ln(1+x)$`,
          mauvais: [M(/(?<![\\a-zA-Z]|\\operatorname\{)ln(?![a-zA-Z])/)],
          bon: [M(/\\ln(?![a-zA-Z])|\\operatorname\{ln\}/)] },
        { theme: "Une lettre désigne ici une constante, pas une variable.",
          regle: "La constante « e » s'écrit droite, avec une macro `\\e`.",
          correction: R`$\e^x$`,
          mauvais: [M(/(?<![\\a-zA-Z])e\s*\^/)],
          bon: [M(/\\e(?![a-zA-Z])|\\(mathrm|operatorname)\{e\}|\\exp(?![a-zA-Z])/)] },
        { theme: "Regardez la toute fin du texte.",
          regle: "En français, pas de virgule avant les points de suspension.",
          correction: "$\\e^x$...",
          mauvais: [T(/,\s*(\.\.\.|…|\\l?dots)/)],
          bon: [T(/\.\.\.|…|\\l?dots|etc\./)] },
      ],
    },
    {
      id: "trois-egalites",
      titre: "Trois égalités",
      seance: 2,
      consigne: "Ce code compile, mais le résultat se lit mal : regardez l'aperçu.  Deux améliorations sont attendues.",
      depart: R`\begin{equation*}
  A_{ij} = a_h(\varphi_i, \varphi_j),
  x_i = c_i,
  b_i = b_h(\varphi_i).
\end{equation*}
`,
      solution: R`\begin{equation*}
  A_{ij} = a_h(\varphi_i, \varphi_j), \qquad
  x_i = c_i
  \qquad\text{et}\qquad
  b_i = b_h(\varphi_i).
\end{equation*}
`,
      fautes: [
        { theme: "Voit-on d'un coup d'œil combien il y a d'égalités ?",
          regle: "En maths, les espaces et les retours à la ligne du code sont ignorés.  Il faut séparer les égalités soi-même, avec `\\quad` ou `\\qquad` (ou en mettre une par ligne avec `align*` ou `gather*`).  S'il y a un mot entre deux égalités, il faut de l'espace des deux côtés : `\\quad\\text{et}\\quad`.",
          correction: R`\varphi_j), \qquad x_i = c_i`,
          // Dans align, « & x_i &= » sépare aussi ; « & x_i = » non.
          mauvais: [{ re: /\\varphi_\{?j\}?\s*\)[\s,]*(x_|&\s*x_\{?i\}?\s*=)/ },
                    { re: /c_\{?i\}?[\s,]*(b_|&\s*b_\{?i\}?\s*=)/ },
                    { re: /c_\{?i\}?[\s,]*\\(text|textrm|textnormal|mbox)\{et\b/ },
                    { re: /\bet\}\s*(b_|&\s*b_\{?i\}?\s*=)/ }],
          bon: [{ re: /\\varphi_\{?j\}?\s*\)[^=]*?(\\qq?uad|\\\\|\\end|\\\]|&)[^=]*x_\{?i\}?\s*&?\s*=/ },
                { re: /c_\{?i\}?[^=]*?(\\qq?uad|\\\\|\\end|\\\]|&)[^=]*b_\{?i\}?\s*&?\s*=/ }] },
        { theme: "Lisez la formule à voix haute : que dites-vous avant la dernière égalité ?",
          regle: "Une formule fait partie de la phrase : la dernière égalité d'une énumération est introduite par « et », dans `\\text`.",
          correction: R`x_i = c_i \qquad\text{et}\qquad b_i`,
          mauvais: [{ re: /c_\{?i\}?(?![^=]*(\bet\b|\\\\))[^=]*b_\{?i\}?\s*&?\s*=/ }],
          bon: [{ re: /c_\{?i\}?[^=]*(\\\\|\\(text|textrm|textnormal|mbox|intertext|shortintertext)\{[^{}]*\bet\b|(\\end\{[^{}]*\}|\\\])\s*et\b)[^=]*b_\{?i\}?\s*&?\s*=/ }] },
      ],
    },
    {
      id: "valeur-propre",
      titre: "Valeur propre",
      seance: 2,
      classe: true,
      consigne: "Ce texte contient 11 fautes.",
      macros: { "\\R": "\\mathbb{R}", "\\norm": "\\mathopen\\|#1\\mathclose\\|" },
      depart: R`Soit A une matrice symétrique réelle et $\lambda_{max}$ sa plus grande valeur propre.  $\forall x = (x_1,...,x_n) \in R^n$, on a
$$
  <Ax, x> <= \lambda_{max} ||x||^2
$$

où $<\cdot,\cdot>$ est le produit scalaire.  L'égalité a lieu si $Ax = \lambda_{max} x$.
`,
      solution: R`Soit $A$ une matrice symétrique réelle et $\lambda_{\text{max}}$ sa plus grande valeur propre.  Pour tout $x = (x_1, \dotsc, x_n) \in \R^n$, on a
\begin{equation*}
  \langle Ax, x \rangle \le \lambda_{\text{max}} \norm{x}^2,
\end{equation*}
où $\langle \cdot, \cdot \rangle$ est le produit scalaire.  L'égalité a lieu si $Ax = \lambda_{\text{max}} x$.
`,
      fautes: [
        { theme: "Regardez le nom de la matrice, au début.",
          regle: "Une variable s'écrit toujours en mode mathématique, même seule.",
          correction: "Soit $A$ une matrice",
          mauvais: [T(/Soit\s+A\b/)],
          bon: [{ re: /Soit\s*(\$|\\\()\s*A/ }] },
        { theme: "Regardez l'indice de λ.",
          regle: "Un indice qui est un mot est droit : `\\text{...}`.",
          correction: R`\lambda_{\text{max}}`,
          mauvais: [M(/_\s*\{\s*\\?max\s*\}|_\s*\\max/)],
          bon: [M(/\\lambda/)] },
        { theme: "Lisez la seconde phrase : par quoi commence-t-elle ?",
          regle: "Pas de `\\forall` comme abréviation, ni de symbole en début de phrase.",
          correction: "Pour tout $x = ...$",
          mauvais: [M(/\\forall/)],
          bon: [T(/Pour\s+tout|Quel\s+que\s+soit/i)] },
        { theme: "Regardez les composantes de x.",
          regle: "Entre virgules, les points de suspension s'écrivent `\\dotsc`.",
          correction: R`(x_1, \dotsc, x_n)`,
          mauvais: [M(/\.\.\.|…/)],
          bon: [M(/x_1\s*,\s*\\(dotsc|ldots|dots)(?![a-zA-Z])\s*,\s*x_n/)] },
        { theme: "Regardez l'ensemble des réels.",
          regle: "L'ensemble des réels se note avec un « R » ajouré : `\\R` (ou `\\mathbb{R}`).",
          correction: R`\in \R^n`,
          mauvais: [M(/(?<![\\a-zA-Z{])R(?![a-zA-Z])/)],
          bon: [M(/\\I?R(?![a-zA-Z])|\\mathbb\s*\{?R\}?/)] },
        { theme: "Comment la formule hors texte est-elle délimitée ?",
          regle: "Pas de `$$` : utilisez `equation*` ou `\\[...\\]`.",
          correction: R`\begin{equation*} ... \end{equation*}`,
          mauvais: [{ re: /\$\$/ }],
          bon: [{ re: /\\begin\{(equation|align|gather)\*?\}|\\\[/ }] },
        { theme: "Regardez les délimiteurs du produit scalaire (deux endroits).",
          regle: "`<` et `>` sont des comparaisons.  Les délimiteurs sont `\\langle` et `\\rangle`.",
          correction: R`\langle Ax, x \rangle`,
          mauvais: [M(/<(?!\s*=)|(?<!=\s*)>/)],
          bon: [M(/\\langle[\s\S]*\\rangle[\s\S]*\\langle[\s\S]*\\rangle/)] },
        { theme: "Regardez le signe de l'inégalité.",
          regle: "« Inférieur ou égal » s'écrit `\\le`.",
          correction: R`\le`,
          mauvais: [M(/<\s*=/)],
          bon: [M(/\\(leq?|leqslant)(?![a-zA-Z])/)] },
        { theme: "Regardez les barres de la norme.",
          regle: "La norme s'écrit avec `\\|` des deux côtés, ou mieux avec une macro `\\norm`.",
          correction: R`\norm{x}^2`,
          mauvais: [M(/(?<!\\)\|\s*(?<!\\)\|/)],
          bon: [M(/\\norm\s*\{\s*x\s*\}|(\\\||\\[lr]?Vert)\s*x[\s\S]{0,12}?(\\\||\\[lr]?Vert)/)] },
        { theme: "Lisez à voix haute la formule et la suite : où faites-vous une pause ?",
          regle: "Une formule porte la ponctuation de la phrase.  Ici, une virgule avant « où ».",
          correction: R`\norm{x}^2,`,
          mauvais: [M(/[^,\s\u0001]\s*(\\end\{(?:equation|align|gather)\*?\}|\\\]|\$\$)/)],
          bon: [M(/,\s*(\\end|\\\])/)] },
        { theme: "Combien de paragraphes ce texte a-t-il ?",
          regle: "Pas de ligne vide après une formule si la phrase continue.",
          correction: R`\end{equation*}` + "` puis, à la ligne suivante, `où",
          mauvais: [{ re: /\n[ \t]*\n\s*où/ }],
          bon: [{ re: /(\}|\\\])[ \t]*\n?[ \t]*où/ }] },
      ],
    },
    {
      id: "planetes",
      titre: "Deux planètes",
      seance: 3,
      classe: true,
      consigne: "Ce texte contient 9 fautes.  La source [1] a la clef « nasa » dans le fichier .bib.",
      depart: R`\begin{table}
  \begin{tabular}{|l|c|c|}
    \hline
    Planète& Gravité& Diamètre\\
    \hline
    Mars& 3,72 m/s2& 6779 km\\
    \hline
    Jupiter& 24,79 m/s2& 139820 km\\
    \hline
  \end{tabular}
  \label{tab:planetes}
  \caption{Gravité et diamètre des planètes.}
\end{table}

Le tableau ci-dessus reprend les valeurs de [1].
`,
      solution: R`\begin{table}
  \centering
  \caption{Gravité et diamètre des planètes.}
  \label{tab:planetes}
  \begin{tabular}{@{}lS[table-format=2.2]S[table-format=6.0]@{}}
    \toprule
    Planète& {Gravité (\unit{\m\per\s\squared})}& {Diamètre (\unit{\km})}\\
    \midrule
    Mars& 3.72& 6779\\
    Jupiter& 24.79& 139820\\
    \bottomrule
  \end{tabular}
\end{table}

Le tableau~\ref{tab:planetes} reprend les valeurs de~\cite{nasa}.
`,
      fautes: [
        { theme: "Regardez le format des colonnes.",
          regle: "Pas de filets verticaux dans un tableau.",
          correction: R`\begin{tabular}{@{}l...@{}}`,
          mauvais: [{ re: /\\begin\{tabular\}\{[^\n]*\|/ }],
          bon: [{ re: /\\begin\{tabular\}\{/ }] },
        { theme: "Combien de lignes horizontales sont utiles ?",
          regle: "Trois filets horizontaux suffisent, ceux de `booktabs`.",
          correction: R`\toprule` + "`, `" + R`\midrule` + "`, `" + R`\bottomrule`,
          mauvais: [{ re: /\\hline/ }],
          bon: [sinon({ re: /\\toprule[\s\S]*\\midrule[\s\S]*\\bottomrule/ }, "il manque un ou plusieurs filets horizontaux")] },
        { theme: "Où sera le tableau dans la largeur de la page ?",
          regle: "On centre le contenu d'un tableau flottant avec `\\centering`.",
          correction: R`\centering`,
          mauvais: [{ re: /\\begin\{table\}(\[[^\]]*\])?(?![\s\S]*(\\centering|\\begin\{center\}))/ }],
          bon: [{ re: /\\centering|\\begin\{center\}/ }] },
        { theme: "Qu'est-ce qui se répète dans chaque colonne ?",
          regle: "Les unités se mettent une seule fois, dans l'en-tête.",
          correction: R`{Diamètre (\unit{\km})}`,
          mauvais: [{ re: /\d\s*~?\s*(km|m\/s)|\\qty\{/ }],
          bon: [sinon({ re: /Gravité[^&]*\(?[\s\S]*Diamètre[^&\\]*(\\unit|\\si|km)/ }, "il manque une unité dans l'en-tête")] },
        { theme: "Regardez l'unité de la gravité.",
          regle: "Une unité a de vrais exposants : `\\unit` (package `siunitx`) les écrit.",
          correction: R`\unit{\m\per\s\squared}`,
          mauvais: [{ re: /m\/s2/ }],
          bon: [sinon({ re: /\\(unit|si)(\[[^\]]*\])?\{(\\m(eter|etre)?\s*\\per\s*\\s(econd)?\s*\\squared|m\/s\^2|m\.s\^\{-2\})\}|m\/s\$\^2\$|\\up\{2\}|\\,s\}?\^\{-2\}/ }, "l'unité de la gravité manque ou n'est pas reconnue")] },
        { theme: "Les nombres d'une colonne sont-ils faciles à comparer ?",
          regle: "On aligne les nombres sur la virgule, avec une colonne `S` (package `siunitx`).",
          correction: "S[table-format=2.2]",
          mauvais: [{ re: /\\begin\{tabular\}\{[^\nS]*\}[ \t]*\n/ }],
          bon: [{ re: /\\begin\{tabular\}\{[^\n]*S[^\n]*S/ }, { re: /3[.,]72[\s\S]*24[.,]79/ }] },
        { theme: "Dans quel ordre sont `\\label` et `\\caption` ?",
          regle: "`\\label` se met après `\\caption`, qui crée le numéro.",
          correction: R`\caption{...} \label{tab:planetes}`,
          mauvais: [{ re: /\\label\{[\s\S]*\\caption/ }],
          bon: [sinon(LEGENDE, "le tableau n'a pas de légende"),
                sinon({ re: /\\caption[\s\S]*\\label\{tab:planetes\}/ }, "le tableau n'a pas l'étiquette « tab:planetes »")] },
        { theme: "Le tableau sera-t-il toujours au-dessus de cette phrase ?",
          regle: "LaTeX peut déplacer un tableau : on y renvoie par son numéro, avec `\\ref`.",
          correction: R`tableau~\ref{tab:planetes}`,
          mauvais: [T(/ci-dessus|ci-dessous/), T(/tableau\s+\\ref/), T(/tableau[\s~]*\d/)],
          bon: [sinon(T(/tableau(~|\u00a0)\\ref\{tab:planetes\}|\\autoref\{tab:planetes\}|\\cref\{tab:planetes\}/), "la phrase ne renvoie pas au tableau « tab:planetes »")] },
        { theme: "D'où vient ce numéro de référence ?",
          regle: "On ne recopie pas le numéro d'une référence : on utilise `\\cite`.",
          correction: R`valeurs de~\cite{nasa}`,
          mauvais: [T(/\[1\]/)],
          bon: [sinon(T(/\\(text|paren|auto)?cite(\[[^\]]*\])?\{nasa\}/), "la phrase ne cite pas la source « nasa »")] },
      ],
    },
    {
      id: "pendule",
      titre: "Figures, unités et sources",
      seance: 3,
      consigne: "Corrigez les fautes de ce texte.  La figure 1 a l'étiquette (label) « fig:pendule » et la référence [2] a la clef « halliday » dans le fichier .bib.",
      refs: { "fig:pendule": "1" },
      depart: R`Le pendule de la figure ci-dessous mesure 1.5 m. A chaque essai, on compte dix oscillations - soit environ 25 s - puis on en déduit g = 9.8 m/s2.  La théorie est expliquée dans [2, page 414].
`,
      solution: R`Le pendule de la figure~\ref{fig:pendule} mesure \qty{1.5}{\m}. À chaque essai, on compte dix oscillations --- soit environ \qty{25}{\s} --- puis on en déduit $g = \qty{9.8}{\m\per\s\squared}$.  La théorie est expliquée dans~\cite[page~414]{halliday}.
`,
      fautes: [
        { theme: "Où sera la figure, une fois le document compilé ?",
          regle: "LaTeX peut déplacer une figure : on y renvoie par son numéro, avec `\\ref`.",
          correction: R`figure~\ref{fig:pendule}`,
          mauvais: [T(/ci-dessous|ci-dessus/), T(/figure\s+\\ref/), T(/figure[\s~]*\d/)],
          bon: [T(/figure(~|\u00a0)\\ref\{fig:pendule\}|\\autoref\{fig:pendule\}|\\cref\{fig:pendule\}/)] },
        { theme: "Regardez la longueur du pendule.",
          regle: "En français, on écrit une virgule décimale, et l'unité n'est jamais séparée du nombre.  `\\qty` fait les deux.",
          correction: R`\qty{1.5}{\m}` + "` ou `1,5~m",
          mauvais: [T(/(?<!\{)1\.5/), T(/1,5[ \n]+m/)],
          bon: [{ re: /\\(qty|SI)\{1[.,]5\}\{(\\m(eter|etre)?|m)\}|1(,|\{,\})5(\$)?(~|\u00a0|\\,)(\\text\{)?m/ }] },
        { theme: "Regardez le début de la seconde phrase.",
          regle: "En français, les majuscules s'accentuent.",
          correction: "À chaque essai",
          mauvais: [T(/(?<!\\`)\bA\s+chaque/)],
          bon: [T(/(À|\\`\{?A\}?)\s+chaque/)] },
        { theme: "Regardez ce qui encadre l'incise.",
          regle: "Une incise s'encadre de tirets longs, `---` (ou `--`), pas de traits d'union.",
          correction: "--- soit environ ... ---",
          mauvais: [T(/oscillations\s+-\s/), T(/(s|\})\s+-\s+puis/)],
          bon: [T(/oscillations[\s~]*(---?|[—–])[\s~]*soit[\s\S]*(---?|[—–])[\s~]*puis/)] },
        { theme: "Regardez la durée.",
          regle: "Un nombre et son unité ne doivent pas être séparés.",
          correction: R`\qty{25}{\s}` + "` ou `25~s",
          mauvais: [T(/25[ \n]+s\b/)],
          bon: [{ re: /25(~|\u00a0|\\,)s|\\(qty|SI)\{25\}\{(\\s(econd)?|s)\}/ }] },
        { theme: "Regardez la valeur de g.",
          regle: "Une égalité entière est en mode mathématique.",
          correction: R`$g = \qty{9.8}{\m\per\s\squared}$`,
          mauvais: [T(/\bg\s*=/), T(/=/)],
          bon: [M(/g\s*=[\s\S]*9/)] },
        { theme: "Regardez l'unité de g.",
          regle: "Une unité a de vrais exposants : `\\unit` ou `\\qty` (package `siunitx`) les écrivent.",
          correction: R`\qty{9.8}{\m\per\s\squared}`,
          mauvais: [{ re: /m\/s2/ }],
          bon: [{ re: /\\squared|s\}?\^\{?-?2|\\up\{-?2\}/ }] },
        { theme: "D'où vient ce numéro de référence ?",
          regle: "On ne recopie pas le numéro d'une référence : on utilise `\\cite`, avec la page entre crochets.",
          correction: R`dans~\cite[page~414]{halliday}`,
          mauvais: [T(/\[2,/), T(/\[2\]/)],
          bon: [T(/\\(text|paren|auto)?cite\[(page|p\.)?[\s~\u00a0]*414\]\{halliday\}/)] },
      ],
    },
    {
      id: "metaux",
      titre: "Trois métaux",
      seance: 3,
      consigne: "Ce tableau et la phrase qui suit contiennent 10 fautes.  Donnez au tableau l'étiquette (label) « tab:metaux ».",
      depart: R`\begin{table}[htb]
  \centering
  \begin{tabular}{|c|c|c|}
    \hline
    Métal& Masse volumique& Fusion\\
    \hline
    Aluminium& 2,70 g/cm3& 660,3 °C\\
    \hline
    Cuivre& 8,96 g/cm3& 1084,6 °C\\
    \hline
    Mercure& 13,53 g/cm3& -38,8 °C\\
    \hline
  \end{tabular}

  Tableau 1 : Propriétés de trois métaux.
\end{table}

Le tableau 1 montre que le mercure est liquide à 20 °C.
`,
      solution: R`\begin{table}[htb]
  \centering
  \caption{Propriétés de trois métaux.}
  \label{tab:metaux}
  \begin{tabular}{@{}lS[table-format=2.2]S[table-format=-4.1]@{}}
    \toprule
    Métal& {Masse volumique (\unit{\g\per\cm\cubed})}& {Fusion (\unit{\degreeCelsius})}\\
    \midrule
    Aluminium& 2.70& 660.3\\
    Cuivre& 8.96& 1084.6\\
    Mercure& 13.53& -38.8\\
    \bottomrule
  \end{tabular}
\end{table}

Le tableau~\ref{tab:metaux} montre que le mercure est liquide à \qty{20}{\degreeCelsius}.
`,
      fautes: [
        { theme: "Regardez les traits verticaux.",
          regle: "Pas de filets verticaux dans un tableau.",
          correction: R`\begin{tabular}{@{}l...@{}}`,
          mauvais: [{ re: /\\begin\{tabular\}\{[^\n]*\|/ }],
          bon: [{ re: /\\begin\{tabular\}\{/ }] },
        { theme: "Combien de lignes horizontales sont utiles ?",
          regle: "Trois filets horizontaux suffisent, ceux de `booktabs`.",
          correction: R`\toprule` + "`, `" + R`\midrule` + "`, `" + R`\bottomrule`,
          mauvais: [{ re: /\\hline/ }, { re: /\\midrule(?=[\s\S]*\\midrule)/ }],
          bon: [sinon({ re: /\\toprule[\s\S]*\\midrule[\s\S]*\\bottomrule/ }, "il manque un ou plusieurs filets horizontaux")] },
        { theme: "Les noms des métaux forment-ils une colonne facile à parcourir ?",
          regle: "Une colonne de texte s'aligne à gauche, avec `l`.",
          correction: R`\begin{tabular}{@{}l...@{}}`,
          mauvais: [{ re: /\\begin\{tabular\}\{\s*(@\{\}|\|)*\s*[crS]/ }],
          bon: [{ re: /\\begin\{tabular\}\{\s*(@\{\}|\|)*\s*l/ }] },
        { theme: "Quel métal a la plus grande masse volumique ?  Le voit-on d'un coup d'œil ?",
          regle: "On aligne les nombres sur la virgule, avec une colonne `S` (package `siunitx`).  Dans une telle colonne, le texte de l'en-tête se met entre accolades.",
          correction: "S[table-format=2.2]S[table-format=-4.1]` et `{Fusion ...}",
          mauvais: [{ re: /\\begin\{tabular\}\{(?![^\n]*S[^\n]*S)[^\n]*/ }, { re: /&\s*(Masse volumique|Fusion)/i }],
          bon: [{ re: /\\begin\{tabular\}\{[^\n]*S[^\n]*S/ },
                { re: /2[.,]70?[\s\S]*8[.,]96[\s\S]*13[.,]53/ }] },
        { theme: "Qu'est-ce qui se répète dans chaque colonne ?",
          regle: "Les unités se mettent une seule fois, dans l'en-tête.",
          correction: R`{Fusion (\unit{\degreeCelsius})}`,
          mauvais: [{ re: /\d(\s|~|\\,)*(g\/cm|°)[^\n]*\\\\/ }, { re: /\\(qty|SI)\{[^\n]*\\\\/ }],
          bon: [sinon({ re: /masse\s+volumique[^&]*(cm|\\centi)[^&]*&[^&]*fusion[^&]*(elsius|°|\\circ)/i }, "il manque une unité dans l'en-tête")] },
        { theme: "Regardez l'unité de la masse volumique.",
          regle: "Une unité a de vrais exposants : `\\unit` (package `siunitx`) les écrit.",
          correction: R`\unit{\g\per\cm\cubed}`,
          mauvais: [{ re: /cm3/ }],
          bon: [sinon({ re: /(\\cm|\\centi\s*\\met(er|re))\s*\\cubed|\\cubic\s*(\\cm|\\centi)|cm\}?\$?\^\{?-?3|cm\\(up|textsuperscript)\{-?3\}|cm³/ }, "l'unité de la masse volumique manque ou n'est pas reconnue")] },
        { theme: "Qui a numéroté ce tableau : vous ou LaTeX ?",
          regle: "On écrit une légende avec `\\caption` : LaTeX ajoute lui-même le numéro.",
          correction: R`\caption{Propriétés de trois métaux.}`,
          mauvais: [{ re: /Tableau[\s~]*1\s*[:.—–-]/ }],
          bon: [sinon(LEGENDE, "le tableau n'a pas de légende")] },
        { theme: "Que veut-on savoir avant de lire un tableau ?",
          regle: "La légende d'un tableau se place au-dessus de lui.",
          correction: R`\caption{...} \label{...} \begin{tabular}`,
          mauvais: [{ re: /\\end\{tabular\}[\s\S]*?(\\caption|Tableau[\s~]*1\s*:)/ }],
          bon: [APRES_LEGENDE, { re: /\\caption[\s\S]*\\begin\{tabular\}/ }] },
        { theme: "Et si vous ajoutez un tableau avant celui-ci ?",
          regle: "On ne tape pas le numéro : `\\label`, après `\\caption`, le nomme et `\\ref` l'affiche.",
          correction: R`\label{tab:metaux}` + "` et `" + R`tableau~\ref{tab:metaux}`,
          mauvais: [T(/tableau[\s~]*1\s+montre/), T(/tableau\s+\\ref/),
                    { re: /\\label\{[\s\S]*\\caption/ }],
          bon: [APRES_LEGENDE,
                sinon({ re: /\\caption[\s\S]*\\label\{tab:metaux\}/ }, "le tableau n'a pas l'étiquette « tab:metaux »"),
                sinon(T(/tableau(~|\u00a0)\\ref\{tab:metaux\}|\\(autoref|cref)\{tab:metaux\}/), "la phrase ne renvoie pas au tableau « tab:metaux »")] },
        { theme: "Regardez la fin de la phrase : que se passe-t-il si la ligne est coupée là ?",
          regle: "Un nombre et son unité ne doivent pas être séparés.",
          correction: R`\qty{20}{\degreeCelsius}` + "` ou `20~°C",
          mauvais: [T(/à\s+20[ \n]+(°|\\)/)],
          bon: [{ re: /à[\s~]+\$?(20(~|\u00a0|\\,)\s*\$?(°|\\textdegree|\\degree|\{?\}?\^)|\\(qty|SI)\{20\}\{)/ }] },
      ],
    },
  ];

  if (typeof module !== "undefined") module.exports = EXERCICES;
  else racine.EXERCICES = EXERCICES;
})(this);
