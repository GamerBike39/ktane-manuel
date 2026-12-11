# Manuel de désamorçage interactif

Adaptation personnelle de la notice française de *Keep Talking and Nobody Explodes* (version 1-fr, code de vérification **750**). Jeu et notice © Steel Crate Games.

## Lancer

Double-cliquez sur `index.html`. Rien à installer, aucune connexion nécessaire.

Dans le jeu, choisissez la **langue française** : le morse, les mots de passe et les jeux de mots diffèrent d'une langue à l'autre.

## Pendant une partie

1. Remplissez la **Fiche bombe** (n° de série, piles, port parallèle, indicateurs). S'il manque une information, la réponse vous la demande.
2. Cliquez sur le module que votre partenaire décrit et posez les questions affichées sous « Demande-lui ».
3. Lisez-lui la réponse.
4. Entre deux bombes : **Nouvelle bombe**.

| Réglage | Effet |
| --- | --- |
| Assistant | Le site calcule la réponse. |
| Manuel pur | Les règles seules : à vous de les appliquer, comme avec le papier. |
| Démo animée | Un exemple pas à pas, sans toucher à votre partie. |
| Animations, Son | Au choix. |

Clavier : `Échap` revient à la bombe, `←` et `→` changent de module. Les autres touches sont indiquées sur les boutons.

## Sur tablette ou téléphone

Depuis le dossier parent, sur le PC :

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
