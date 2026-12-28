# SICA

Une plateforme de musique où l'on fait défiler le son, pas des publications. On garde la seconde qui touche, on prolonge le morceau à partir de là, à plusieurs.

Commencée en 2021-2022 comme projet d'études à deux, reprise en décembre 2026. Le concept est expliqué dans [CONCEPT.md](CONCEPT.md).

| Le Courant | Une greffe | L'arbre | Fredonner |
|---|---|---|---|
| ![Le Courant](docs/captures/courant.jpg) | ![Jouer par-dessus](docs/captures/jouer.jpg) | ![L'arbre](docs/captures/arbre.jpg) | ![Fredonner](docs/captures/fredonner.jpg) |

![Sur ordinateur](docs/captures/ordinateur.jpg)

## Essayer
```
npm install
npm run dev
```
`npm run build` fabrique **un seul fichier**, `dist/index.html`. Il s'ouvre d'un double-clic et marche sans serveur : tout reste alors sur l'appareil.

**Les données de démonstration sont inventées** : artistes, échos, secondes gardées. L'interface le signale. Les vingt morceaux ne sont pas des enregistrements : ce sont des partitions écrites pour SICA, jouées par le navigateur.

## Sur Windows, avec de la vraie musique
Double-cliquer sur `LANCER SICA.cmd` (il faut Node 22.13 ou plus récent). Il installe, ouvre http://localhost:8090 et va chercher trente morceaux sur [Audius](https://audius.co). Créer son compte sur l'écran d'arrivée. Glisser un dossier de mp3 ou de wav sur `AJOUTER MA MUSIQUE.cmd` y ajoute ses propres morceaux.

La musique d'Audius n'est pas copiée : SICA l'écoute une fois pour la comprendre, garde une fiche avec le nom de l'artiste et le lien, puis relaie le son à chaque écoute.

## Avec un serveur
```
cd serveur
npm install
npm start
```
Puis ouvrir http://localhost:8090. Le serveur sert la page et relie les gens. Installation, réglages et **ce qu'il faut avant d'ouvrir au public** : [serveur/README.md](serveur/README.md).

## Ce qui fonctionne
- **Le Courant** : une onde continue, morceaux enchaînés en rythme, huit ciels différents.
- **Maintenir, Écho** : garder une seconde, laisser un mot à un instant.
- **Le cœur** : la chaleur des secondes gardées, exportable en vidéo verticale ou en son.
- **Greffer** : chanter (justesse corrigée ou voix changée en instrument), jouer sur l'écran, poser un fichier calé tout seul, poser une boucle.
- **L'arbre** : toutes les versions sur une seule ligne de temps, qui joue à chaque seconde.
- **Fredonner** pour retrouver un air.
- **Le Ciel** : promener son oreille parmi les morceaux.
- **Les Duos** : une boucle de seize temps qu'on se renvoie.
- **La Résonance** : trouver qui a ce qui te manque, et entendre la rencontre.
- **Les brouillons qui dorment** : écouter d'un coup ses vieux projets et savoir ce qui leur manque.
- **La Veillée** : écouter ensemble, à la même seconde.
- **Le contrat en clair**, en PDF.
- **Le Disque** : un artiste, un disque, que l'on tourne à la main.
- La version web bleue et rose de 2022 reste accessible depuis les réglages (en anglais, comme à l'origine).

## Justesse mesurée
Sur des sons fabriqués pour l'essai, avec `npm run essais` :

| Mesure | Résultat |
|---|---|
| Tempo à ±1, 27 morceaux tirés au hasard | 27 sur 27 |
| Gamme exacte (tonalité ou sa relative) | 24 sur 27 |
| Premier temps à moins de 25 ms | 22 sur 27 |
| Air fredonné retrouvé en premier, par calcul | 59 sur 60 |
| Le même essai à travers le micro de Chrome | 18 sur 20 |
| Reconnaître une partie absente (morceau jamais vu) | batterie 99 %, basse 94 %, accords 88 %, mélodie 85 % |
| Écart entre les temps de deux morceaux enchaînés | 4 ms en médiane, 8 ms pour 90 % |

Les voix de ces essais sont synthétiques. Les vraies voix, les vrais micros et les vrais téléphones donneront d'autres chiffres.

## Le code
```
src/son/       analyse, étirement du temps, suivi de hauteur, synthèse, moteur d'écoute, micro
src/donnees/   catalogue, stockage, démonstration, contrats, PDF, lien avec le serveur, veillée
src/app/       les écrans
src/web/       la version web d'origine
serveur/       le serveur : Node, SQLite, WebSocket, une seule dépendance
essais/        mesures de justesse et essais dans Chrome
```
Aucune bibliothèque audio : tempo, tonalité, fredonnement, étirement et synthèse sont écrits ici.

- `npm run essais` : mesures de justesse, sans navigateur (quelques minutes).
- `npm run essais:navigateur` : parcours complets dans Chrome. Indiquer son emplacement avec `CHROME=/chemin/vers/chrome` si besoin.
- `cd serveur && npm test` : essais du serveur.
- `node essais/esquisses.mjs --ecrire` : à relancer si l'on change une partition de démonstration.

## Limites connues
- Le micro demande `https` ou `localhost`, et un casque pour chanter par-dessus.
- L'enchaînement parfait suppose des morceaux au tempo régulier. Au-delà de 14 % d'écart, SICA fait un fondu.
- Les mesures à trois temps sont lues comme des mesures à quatre temps.
- L'interface est en français. L'emplacement de la traduction existe (`src/textes/en.js`), elle reste à écrire.

## Licence
À choisir par les auteurs. En attendant, tous droits réservés. La police Kalam est sous licence OFL, React et MUI sous licence MIT.
