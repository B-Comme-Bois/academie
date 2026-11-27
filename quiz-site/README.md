# Quiz panneaux d’agencement – B comme bois

Le quiz des 12 familles de panneaux d’agencement : 5 niveaux, un bonus « Le bon conseil », fiches panneaux, badges, certificat et classement par agence.

**Adresse du quiz :** https://robinbouney22.github.io/quiz-panneaux/

## Les fichiers

- `index.html` : le quiz complet (une seule page).
- `supabase.sql` : à exécuter une fois dans Supabase (SQL Editor > New query > Run). Crée la table des joueurs, les règles de sécurité, la suppression de compte et la fonction de réveil.
- `.github/workflows/reveil-supabase.yml` : réveille la base Supabase tous les 3 jours pour éviter la mise en veille de l’offre gratuite. Lancement manuel possible : onglet Actions > Réveil Supabase > Run workflow.

## Réglages Supabase (une seule fois)

Authentication > URL Configuration :
- Site URL : `https://robinbouney22.github.io/quiz-panneaux/`
- Redirect URLs : ajouter `https://robinbouney22.github.io/quiz-panneaux/`

## Contact

robin@bouney.fr
