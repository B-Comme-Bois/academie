# Méthode pour les contenus de l’académie

La recette, toujours la même, pour ajouter une famille de produits (fiches et questions).
Convenue entre Robin et Claude le 30 novembre 2026.

## 1. Ce que Robin envoie

- Les documents : fiches techniques, catalogues, supports de formation, photos.
- Trois précisions :
  1. la **famille** concernée (par exemple Terrasse, Bardage, Sols & murs) ;
  2. les **produits** à couvrir ;
  3. **ce qui compte le plus au comptoir** (les questions que posent les clients, les erreurs à éviter).

## 2. Ce que Claude rend : le dossier de contenu

Toujours au même format.

### Une fiche par produit

| Rubrique | Contenu |
| --- | --- |
| Ce que c’est | Une phrase simple |
| Composition | De quoi c’est fait |
| Usages | Où et pour quoi on le vend |
| Points forts | 3 à 5 atouts |
| Limites | Ce qu’il ne faut pas en attendre |
| Pose et entretien | L’essentiel à dire au client |
| Erreurs fréquentes au comptoir | Les confusions à éviter |
| Arguments de vente | Les phrases qui marchent |
| À retenir | 3 points maximum |

### Les questions

- Même découpage que la famille Agencement : **5 niveaux**, du plus simple au plus pointu, plus **« Le bon conseil »** (mises en situation client).
- Chaque question comporte :
  - l’**énoncé** ;
  - **3 réponses**, dont une seule bonne ;
  - l’**explication** affichée après la réponse ;
  - la **source** : le document et la page d’où vient l’information ;
  - le **niveau** et, s’il y en a une, l’**image**.

## 3. La règle d’or

**Rien n’est inventé.** Tout vient des documents fournis.
Ce qui manque, ou ce qui est douteux, est marqué **« à vérifier »** au lieu d’être deviné.
Les valeurs techniques (classes d’emploi, épaisseurs, normes) sont toujours accompagnées de leur source.

## 4. La relecture

Robin, ou un expert de l’agence, relit le dossier et note chaque élément :
**OK**, **à corriger** (avec la correction) ou **à supprimer**.
Rien n’entre dans l’app sans cette validation.

## 5. L’intégration

Claude intègre le contenu validé :

1. les questions (`quiz-site/js/data.js`) et les fiches ;
2. les photos (format webp, 800 px de large environ) ;
3. l’affichette QR du produit ;
4. la maquette de design correspondante.

Puis la procédure habituelle : branche d’essai, proposition, tests automatiques, aperçu, et validation de Robin par « Merge » (voir le `README.md`).

## 6. Après la mise en ligne

Chaque mois, le tableau de bord de l’Admin (questions les plus ratées) et les signalements servent à corriger :
une question très ratée est soit un vrai manque à expliquer en réunion, soit une question mal formulée à revoir.
