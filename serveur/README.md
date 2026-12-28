# Le serveur de SICA

Écrit de zéro en décembre 2026. Node, sa base SQLite intégrée et deux dépendances (`ws`, et `mpg123-decoder` pour lire les mp3). Aucun service payant.

## Installer
Il faut Node 22.13 ou plus récent.
```
cd ..  && npm install && npm run build     # fabrique la page servie par le serveur
cd serveur && npm install
cp .env.example .env                        # puis l'adapter
npm start
```
La page est sur http://localhost:8090. Les données vivent dans `serveur/donnees` (une base, un dossier de sons) : c'est ce dossier qu'il faut sauvegarder.

Pour l'ouvrir à d'autres, il faut du `https` (sinon le micro est refusé par les navigateurs) : placer Caddy ou nginx devant, transmettre les WebSockets, et mettre `PROXY=1`.

La page seule, ouverte ailleurs, peut aussi se relier à ce serveur depuis ses réglages : ajouter alors son adresse dans `ORIGINES`.

## Ce qu'il fait
- comptes : mots de passe hachés (scrypt), sessions de trente jours, jetons stockés hachés ;
- sons : 25 Mo par fichier, 300 Mo par compte, reconnus à leur contenu, lecture partielle ;
- morceaux et arbre des greffes, échos, secondes gardées (rendues sans nom), contrats et accords ;
- duos et veillées en temps réel ;
- signalement sans compte, décision motivée, son retiré impossible à redéposer, blocage d'une personne, suspension ;
- export de ses données (archive avec les sons), suppression complète du compte ;
- limites de fréquence, vérification de chaque champ reçu.

`npm test` lance vingt-trois essais, dont six contre une fausse Audius.

## La vraie musique
```
npm run musique -- --audius 30
npm run musique -- --dossier "C:\Ma musique" --compte moi@exemple.fr
```
`CATALOGUE=0` coupe Audius. Avant une ouverture au public, relire les conditions d'Audius : elles n'ont pas été vérifiées pour cet usage, surtout pour les greffes posées sur le morceau d'un autre.

## Modérer
Mettre l'adresse mail de son compte dans `MODERATION`. Il n'y a pas encore d'écran : les dossiers se lisent avec `GET /api/moderation/signalements` et se tranchent avec `POST /api/moderation/signalements/:id` (`{"decision":"retire","raison":"…"}`).

## Avant d'ouvrir au public
Entre amis, ce serveur suffit. Pour le public, il manque des choses que du code ne règle pas. Ceci n'est pas un avis juridique.

**Droits d'auteur.** Des gens déposeront des morceaux qui ne sont pas à eux. Un nouveau petit service (moins de trois ans, moins de dix millions d'euros de chiffre d'affaires, moins de cinq millions de visiteurs par mois) bénéficie d'un [régime allégé](https://ec.europa.eu/commission/presscorner/api/files/document/print/fr/qanda_21_2821/QANDA_21_2821_FR.pdf), mais il doit montrer qu'il a cherché des autorisations et retirer vite ce qui est signalé. Se renseigner auprès de la Sacem avant toute ouverture.

**Modération.** Même une micro-entreprise doit, d'après le [règlement européen sur les services numériques](https://www.donneespersonnelles.fr/dsa-obligations-plateformes), publier un point de contact, des conditions claires, un moyen de signaler, et motiver ses décisions. Le formulaire et les décisions motivées sont là. Il manque : des conditions d'utilisation, une adresse de contact, un écran de modération, et surtout quelqu'un qui lit les dossiers chaque jour.

**Données personnelles (RGPD).** Fait : peu de données, export, suppression, secondes gardées sans nom. À faire : une page de confidentialité, un registre, un contrat avec l'hébergeur (de préférence en Europe), une durée de conservation des signalements. Une voix enregistrée est une donnée personnelle.

**Mineurs.** L'inscription demande d'avoir plus de quinze ans, sans vérification.

**Technique.** À ajouter : confirmation de l'adresse mail et mot de passe oublié (il faut un envoi de mails), sauvegarde automatique, surveillance. SQLite et un seul processus conviennent à quelques centaines de personnes en même temps, pas à cent mille.
