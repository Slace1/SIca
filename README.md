# Sica

Plateforme sociale pour la musique. Projet commencé en 2021-2022 (projet étudiant à deux), repris en décembre 2026.

## Lancer le projet
```
npm install
npm run dev
```
`npm run build` produit un seul fichier, `dist/index.html`.

## Ce qui vient de la version 2022
- toutes les feuilles de style d'origine, rangées à côté de leur composant ;
- `Rightbar.jsx` ;
- le découpage décrit dans le rapport technique : composants, pages et contexte (`LOGIN_START`, `LOGIN_SUCCESS`, `LOGIN_FAILURE`).

## Ce qui est nouveau
- les composants qui manquaient dans le dépôt, réécrits d'après leurs feuilles de style et les captures du rapport ;
- `src/sica.css` : le fil fluide, le mobile et les corrections de lisibilité ;
- `src/audio.js` : morceaux de démonstration joués par le navigateur ;
- l'artiste reste caché jusqu'à 8 secondes d'écoute (« anonymat de l'artiste et priorité au son »).

### La vue application (`src/app/`)
Elle ne reprend l'interface d'aucun réseau existant : on y fait défiler le son, pas des publications.
- **Stream** (`Courant.jsx`) : une seule onde continue, bleue pour les graves et rose pour les aigus. Haut et bas : le temps. Gauche et droite : un morceau plus calme ou plus vif, choisi par l'auditeur.
- **Hold** : au lieu d'un « like », on appuie aussi longtemps que le passage touche. La seconde exacte et l'intensité restent inscrites sur l'onde.
- **Echo** : un commentaire est posé à un instant du morceau et n'apparaît qu'à ce moment-là.
- **Sky** (`Ciel.jsx`) : tous les morceaux placés de calme à vif et de nuit à jour. On déplace son oreille, les sons proches se mélangent.
- **Duets** (`Duo.jsx`) : une boucle de seize pas que chacun complète à son tour. Les mots restent possibles.
- **Disc** (`Disque.jsx`) : un artiste est un disque, chaque sillon un morceau, et on le tourne à la main.
- le nom de l'artiste se dévoile lettre après lettre pendant les huit premières secondes.

`src/app/vue.js` choisit entre la vue application et la version web d'origine.

## Ce qui manque encore
L'API (Express, MongoDB) et le serveur Socket.IO ne sont pas dans ce dépôt. En attendant, tout est enregistré dans le navigateur. Les points à brancher sont `loginCall` dans `src/context/AuthContext.jsx` et `src/dummyData.js`.
