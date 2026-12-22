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

## Ce qui manque encore
L'API (Express, MongoDB) et le serveur Socket.IO ne sont pas dans ce dépôt. En attendant, tout est enregistré dans le navigateur. Les points à brancher sont `loginCall` dans `src/context/AuthContext.jsx` et `src/dummyData.js`.
