# Correcteur typographique LaTeX

Page Web où les étudiants corrigent les fautes typographiques d'un
texte LaTeX, avec des indices progressifs.  Tout se passe dans le
navigateur : pas de serveur, rien n'est envoyé.

## Utiliser

Ouvrir `index.html`.  On peut donner un lien direct vers un exercice :
`index.html#guillemets`.  `index.html?delai=0` supprime l'attente entre
les indices (30 s par défaut).

## Publier avec GitHub Pages

Mettre ces fichiers à la racine d'un dépôt GitHub, puis choisir
*Settings → Pages → Deploy from a branch*, la branche et `/ (root)`.

## Version

Le bas de la page donne la date de publication (en-tête
`Last-Modified` du serveur) : rien à mettre à jour à la main.  La page
cherche une nouvelle version chaque minute et propose alors de
recharger.  Le travail en cours est gardé, sauf si le texte de départ ou
le nombre de fautes de l'exercice a changé.

## Ajouter un exercice

Ajouter un élément à la liste de `exercices.js` :

- `id`, `titre`, `seance`, `consigne` ;
- `classe: true` (facultatif) : texte corrigé ensemble au cours.  Il est
  rangé dans « Vu en classe » et sa correction est visible tout de
  suite.  À publier de préférence *après* la séance ;
- `depart` : le texte fautif ; `solution` : une version correcte ;
- `macros` (facultatif) : macros disponibles, au format de KaTeX ;
- `refs` (facultatif) : numéros affichés pour `\ref`.  Ceux des
  tableaux du texte sont calculés ;
- `fautes` : pour chacune,
  - `theme`, `regle`, `correction` : les indices ;
  - `mauvais` : expressions régulières qui repèrent la faute ;
  - `bon` : expressions régulières qui doivent toutes être présentes
    une fois la faute corrigée.  Y prévoir les variantes correctes.
    `sinon(motif, message)` dit ce qui manque, au lieu de « votre
    version n'est pas reconnue ».

`T(/.../)` cherche dans le texte, `M(/.../)` dans les maths et
`{ re: /.../ }` partout.  Les commentaires sont ignorés.

Vérifier ensuite avec `node tests/test.js` : chaque faute doit être
détectée dans `depart` et aucune dans `solution`.  Ajouter à ce fichier
les variantes à accepter ou à refuser.

## Limites

Le correcteur reconnaît des fautes prévues ; il ne garantit pas que le
reste est juste.  L'aperçu est approximatif : KaTeX affiche les maths,
`lecture.js` lit les tableaux et les unités, `page.js` les affiche.

## Licence des composants

[KaTeX](https://katex.org/) 0.19.2 (licence MIT, voir `katex/LICENSE`).
