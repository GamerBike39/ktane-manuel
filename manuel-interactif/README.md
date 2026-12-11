# Manuel de désamorçage interactif

Adaptation personnelle de la notice française de *Keep Talking and Nobody Explodes* (version 1-fr, code de vérification **750**). Jeu et notice © Steel Crate Games.

## Lancer

Double-cliquez sur `index.html`. Rien à installer, aucune connexion nécessaire.

Dans le jeu, choisissez la **langue française** : le morse, les mots de passe et les jeux de mots diffèrent d'une langue à l'autre.

## Pendant une partie

1. Remplissez la **Fiche bombe** (n° de série, piles, port parallèle, indicateurs). S'il manque une information, la réponse vous la demande.
2. Touchez le dessin du module que votre partenaire décrit, puis saisissez ce qu'on vous dit. Les annotations au crayon rouge montrent où regarder.
3. Lisez-lui la réponse. « Pourquoi ? » donne la règle appliquée.
4. Cochez **Désarmé** (ou le voyant du dessin, dans le sommaire).
5. Entre deux bombes : **Nouvelle bombe**.

Les explications restent à l'écart : « La page de la notice » sous chaque module, et « Avant de jouer » pour la première partie. On y trouve un exemple joué par module, qui avance à votre rythme sans toucher à votre partie.

| Réglage | Effet |
| --- | --- |
| Assistant | Le site calcule la réponse. |
| Manuel pur | Les pages de la notice seules : à vous de les appliquer, comme avec le papier. |
| Animations, Son | Au choix. |

Clavier : `Échap` revient au sommaire, `←` et `→` changent de module. Les autres touches sont indiquées sur les boutons.

## Sur tablette ou téléphone

Le plus simple : <https://gamerbike39.github.io/ktane-manuel/>.

Sans Internet, depuis le dossier parent, sur le PC :

```powershell
python -m http.server 8765 --directory manuel-interactif
```

Puis ouvrez `http://ADRESSE-DU-PC:8765` sur l'appareil, connecté au même réseau. `ipconfig` donne l'adresse. Tant que la commande tourne, les autres appareils du réseau peuvent aussi y accéder : arrêtez-la avec `Ctrl+C` après la partie.

## Vérifier les règles

```powershell
node --test manuel-interactif/tests/solvers.test.js
```

Les données de la notice sont dans `js/data.js`, la logique dans `js/solvers.js`.

Ajouts absents de la notice : les surnoms des symboles du clavier et l'aide à deux questions pour l'évacuation du gaz.

Polices : voir [assets/fonts/LICENCES.md](assets/fonts/LICENCES.md).
