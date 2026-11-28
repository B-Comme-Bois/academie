# L’académie B comme bois

L’application de formation produits du groupe (Bouney, Beaumartin, Batibois, DockBois) : quiz par famille de produits, fiches, questions du jour, défi de la semaine, duels en direct, quiz en salle et récap hebdomadaire par e-mail.

**Adresse :** https://b-comme-bois.github.io/quiz/

## Organisation des fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | La page de l’application, qui charge tous les modules ci-dessous |
| `quiz-site/js/data.js` | **Les questions, mises en situation et fiches produits** (c’est ici qu’on corrige ou ajoute du contenu) |
| `quiz-site/js/app.js` | Le moteur du jeu, les comptes et la sauvegarde |
| `quiz-site/js/admin.js` | Suivi des réponses, signalements, onglet Admin |
| `quiz-site/js/phase3.js` | App installable, classements (joueurs, agences), défi de la semaine, partage |
| `quiz-site/js/academie.js` | Page d’ouverture, les 9 familles, fiches par famille, connexion simplifiée |
| `quiz-site/js/duel.js` | Duels en direct |
| `quiz-site/js/salle.js` | Quiz en salle façon Kahoot et animateurs |
| `quiz-site/js/anim.js` | Animation « B comme Bien joué » et ses déclinaisons |
| `quiz-site/js/progres.js` | Questions du jour (révision espacée), séries, tableau agence × panneau |
| `quiz-site/js/reglages.js` | Écran Réglages (roue crantée) |
| `quiz-site/js/layout.js` | Mise en page de l’académie et onglet « À plusieurs » |
| `quiz-site/css/` | La charte graphique (téléphone et ordinateur) |
| `quiz-site/img/` | Photos des panneaux, logo et icônes de l’app |
| `sw.js`, `manifest.webmanifest` | Installation sur téléphone et fonctionnement hors ligne |
| `supabase*.sql` | Scripts de la base de données (déjà exécutés, gardés pour mémoire) |
| `scripts/recap-hebdo.mjs` | L’e-mail du lundi |

## Tâches automatiques (onglet Actions)

- **Réveil Supabase** : tous les 3 jours, évite la mise en veille de l’offre gratuite.
- **Récap du lundi** : chaque lundi vers 7 h, envoie le récap à tous les abonnés. Lancement manuel : saisir une adresse de test, ou cocher « Envoyer à TOUS les joueurs » ; sans l’un ou l’autre, rien n’est envoyé.

Secrets nécessaires (Settings > Secrets and variables > Actions) : `SUPABASE_SERVICE_KEY` (clé secrète Supabase) et `BREVO_API_KEY`.

## Services utilisés (offres gratuites)

- **GitHub Pages** : hébergement du site.
- **Supabase** (région Europe) : comptes, scores, duels, salles. Connexion par code à 6 chiffres.
- **Brevo** : envoi des e-mails (codes de connexion et récap du lundi), expéditeur robin@bouney.fr.

## Contact

robin@bouney.fr
