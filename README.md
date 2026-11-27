# Quiz panneaux d’agencement – B comme bois

Le quiz des 12 familles de panneaux d’agencement : 5 niveaux, un bonus « Le bon conseil », fiches panneaux, badges, certificat et classement par agence.

**Adresse du quiz :** https://b-comme-bois.github.io/quiz/

## Les fichiers

- `index.html` : la page du quiz.
- `quiz-site/css/style.css` : la charte graphique (couleurs, typographie, mise en page).
- `quiz-site/js/data.js` : les questions, les mises en situation et les fiches panneaux. C’est ici qu’on corrige ou ajoute une question.
- `quiz-site/js/app.js` : le fonctionnement du jeu, les comptes et le classement.
- `quiz-site/img/` : les photos des panneaux et le logo.
- `supabase.sql` : script Supabase (table des joueurs, règles de sécurité, suppression de compte, réveil). Déjà exécuté.
- `.github/workflows/reveil-supabase.yml` : réveille la base Supabase tous les 3 jours pour éviter la mise en veille de l’offre gratuite. Lancement manuel : onglet Actions > Réveil Supabase > Exécuter le flux de travail.

## Réglages Supabase

Authentication > URL Configuration :
- Site URL : `https://b-comme-bois.github.io/quiz/`
- Redirect URLs : `https://b-comme-bois.github.io/quiz/`

## Contact

robin@bouney.fr
