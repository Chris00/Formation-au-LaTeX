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
  const FIN_EQUATION = /[^.\s\u0001]\s*(?:\\end\{(?:equation|align|gather|multline)\*?\}|\\\]|\$\$)/;

  const EXERCICES = [
    {
      id: "guillemets",
      titre: "Guillemets et tirets",
      seance: 1,
      consigne: "Corrigez les fautes de typographie de ce texte.",
      depart: R`"La porte secrète se trouve à côté de la chambre jaune", précisa Emile.

Les Vikings - de hardis navigateurs - ont découvert l'Amérique bien avant Christophe Colomb : voir les pages 13-14.
`,
      solution: R`\og La porte secrète se trouve à côté de la chambre jaune\fg, précisa Émile.

Les Vikings --- de hardis navigateurs --- ont découvert l'Amérique bien avant Christophe Colomb : voir les pages~13--14.
`,
      fautes: [
        { theme: "Regardez comment la citation est délimitée.",
          regle: "En français, on utilise les guillemets « ... », jamais `\"`.",
          correction: R`\og La porte ... jaune\fg` + "`, ou `" + "«La porte ... jaune»",
          mauvais: [T(/["“”]|``|''/)],
          bon: [T(/(\\og(?![a-zA-Z])|«)[\s\S]*porte[\s\S]*jaune[\s\S]*?(\\fg(?![a-zA-Z])|»)/)] },
        { theme: "Regardez les majuscules.",
          regle: "En français, les majuscules s'accentuent.",
          correction: "Émile",
          mauvais: [T(/(?<!\\')\bEmile/)],
          bon: [T(/(É|\\'\{?E\}?)mile/)] },
        { theme: "Regardez ce qui encadre « de hardis navigateurs ».",
          regle: "Une incise s'encadre de tirets longs, `---` (ou `--`), pas de traits d'union.",
          correction: "Les Vikings --- de hardis navigateurs --- ont",
          mauvais: [T(/Vikings\s+-\s/), T(/navigateurs\s+-\s/)],
          bon: [T(/Vikings[\s~]*(---?|[—–])[\s~]*de hardis navigateurs[\s~]*(---?|[—–])/)] },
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
      seance: 1,
      consigne: "Tout ce qui est mathématique doit être en mode mathématique.  Corrigez ce texte.",
      macros: { "\\IR": "\\mathbb{R}" },
      depart: R`Soit f une fonction continue de R dans R et a > 0.  Alors la fonction g définie par g(x) = f(ax) est continue.
`,
      solution: R`Soit $f$ une fonction continue de $\IR$ dans $\IR$ et $a > 0$.  Alors la fonction $g$ définie par $g(x) = f(ax)$ est continue.
`,
      fautes: [
        { theme: "Regardez le nom de la première fonction.",
          regle: "Une variable s'écrit toujours en mode mathématique, même seule.",
          correction: "Soit $f$ une fonction",
          mauvais: [T(/Soit\s+f\b/)],
          bon: [M(/f/)] },
        { theme: "Regardez l'ensemble des réels.",
          regle: "L'ensemble des réels se note avec un « R » ajouré : `\\IR` (ou `\\mathbb{R}`).",
          correction: R`de $\IR$ dans $\IR$`,
          mauvais: [T(/\bR\b/), M(/(?<![\\a-zA-Z{])R(?![a-zA-Z])/), M(/(?<!\\mathbb)\{R\}/)],
          bon: [M(/(\\IR(?![a-zA-Z])|\\mathbb\s*\{?R\}?)[\s\S]*(\\IR(?![a-zA-Z])|\\mathbb\s*\{?R\}?)/)] },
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
        "\\IR": "\\mathbb{R}",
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
  ];

  if (typeof module !== "undefined") module.exports = EXERCICES;
  else racine.EXERCICES = EXERCICES;
})(this);
