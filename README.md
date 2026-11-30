# L’académie B comme bois

L’application de formation produits du groupe (Bouney, Beaumartin, Batibois, DockBois) : quiz par famille de produits, fiches, questions du jour, défi de la semaine, duels en direct, quiz en salle et récap hebdomadaire par e-mail.

**Adresse :** https://b-comme-bois.github.io/academie/ (l’ancienne adresse /quiz/ redirige ici grâce au dépôt `B-Comme-Bois/quiz`, à ne pas supprimer)

## Comment mettre à jour l’académie

Le site en ligne (branche `main`) est **verrouillé** : aucune modification directe n’est possible, même pour un administrateur.

1. **Les changements se font sur une branche d’essai** (par exemple `essai-nouveau-module`).
2. **Une proposition de mise à jour** (« pull request ») est ouverte vers `main`.
3. **Les tests automatiques se lancent tout seuls** : 53 vérifications sur téléphone et sur ordinateur, avec une fausse base de données. S’ils échouent, la mise à jour est bloquée.
4. **Cloudflare publie un aperçu** de la branche (adresse en `.academie-bcb.pages.dev`, affichée dans la proposition) : on le teste sur téléphone.
5. **Robin valide** avec le bouton « Merge » : la mise à jour part alors sur le site en ligne en une à deux minutes.

En cas de problème après une mise à jour, le bouton « Revert » de la proposition fusionnée permet de revenir à la version précédente.

À savoir : l’aperçu utilise la **vraie base de données**. Les parties jouées dessus comptent dans les classements.

## Organisation des fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | La page de l’application, qui charge tous les modules ci-dessous |
| `quiz-site/js/data.js` | **Les questions, mises en situation et fiches produits** (c’est ici qu’on corrige ou ajoute du contenu) |
| `quiz-site/js/app.js` | Le moteur du jeu, les comptes et la sauvegarde |
| `quiz-site/js/admin.js` | Suivi des réponses, signalements, onglet Admin |
| `quiz-site/js/phase3.js` | App installable, classements (joueurs, agences), défi de la semaine, partage |
| `quiz-site/js/academie.js` | Les 9 familles, fiches par famille, connexion simplifiée |
| `quiz-site/js/duel.js` | Duels en direct |
| `quiz-site/js/salle.js` | Quiz en salle façon Kahoot et animateurs |
| `quiz-site/js/anim.js` | Animation « B comme Bien joué » et ses déclinaisons |
| `quiz-site/js/progres.js` | Questions du jour (révision espacée), séries, tableau agence × panneau |
| `quiz-site/js/reglages.js` | Écran Réglages (roue crantée) |
| `quiz-site/js/layout.js` | Mise en page de l’académie et onglet « À plusieurs » |
| `quiz-site/js/fx.js`, `ouverture.js`, `comprendre.js`, `reperes.js`, `motivation.js` | Améliorations issues de l’audit (effets, connexion, aide, repères, certificat, classement du mois, recherche, badges) |
| `quiz-site/js/charte*.js`, `quiz-site/css/charte.css` | Le redesign selon la charte B comme bois (ouverture, accueil, chemin des niveaux, question, fin de niveau, mascotte Bosco) |
| `quiz-site/js/vibrations.js` | Vibrations à chaque bonne réponse et en fin de niveau |
| `quiz-site/js/securite.js` | Protections d’affichage des données venant d’autres joueurs |
| `quiz-site/css/` | La charte graphique (téléphone et ordinateur) |
| `quiz-site/img/` | Photos des panneaux, logos, Bosco et icônes de l’app |
| `sw.js`, `manifest.webmanifest` | Installation sur téléphone et fonctionnement hors ligne |
| `supabase*.sql` | Scripts de la base de données (déjà exécutés, gardés pour mémoire) |
| `scripts/recap-hebdo.mjs` | L’e-mail du lundi |
| `scripts/sauvegarde.mjs` | La sauvegarde hebdomadaire |
| `tests/` | Le parcours de test automatique et sa fausse base de données |

## Tâches automatiques (onglet Actions)

- **Tests** : à chaque proposition de mise à jour et à chaque publication, rejoue le parcours complet de l’application.
- **Réveil Supabase** : tous les 3 jours, évite la mise en veille de l’offre gratuite.
- **Récap du lundi** : chaque lundi vers 7 h, envoie le récap à tous les abonnés. Lancement manuel : saisir une adresse de test, ou cocher « Envoyer à TOUS les joueurs » ; sans l’un ou l’autre, rien n’est envoyé.
- **Sauvegarde hebdomadaire** : chaque dimanche vers 5 h, copie toutes les données et les envoie en pièce jointe à robin@bouney.fr (rien n’est écrit dans ce dépôt public).

Secrets nécessaires (Settings > Secrets and variables > Actions) : `SUPABASE_SERVICE_KEY` (clé secrète Supabase) et `BREVO_API_KEY`.

## Services utilisés (offres gratuites)

- **GitHub Pages** : hébergement du site en ligne.
- **Cloudflare Pages** : aperçus des branches d’essai (projet `academie-bcb`, branché sur le dépôt `academie`). Si le dépôt est un jour renommé, il faut recréer ce projet : Cloudflare garde l’ancien nom en mémoire.
- **Supabase** (région Europe) : comptes, scores, duels, salles. Connexion par code à 6 chiffres.
- **Brevo** : envoi des e-mails (codes de connexion, récap du lundi, sauvegardes), expéditeur robin@bouney.fr.

## Sécurité

Double authentification obligatoire sur l’organisation GitHub, branche `main` protégée, protection contre la publication de secrets, politique de sécurité du contenu et empreinte de contrôle de la bibliothèque Supabase, plafonds anti-triche dans la base.

## Contact

robin@bouney.fr
