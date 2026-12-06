# Checklist de tests manuels — Version 1.6.3 (version définitive)

Fichier de test : `tests/fixtures/confidentiel.pdf`. Le nom **Dupont** y figure dans 6 endroits :
le titre de la page, un sous-titre, le texte, un signet, les métadonnées (titre, sujet, mots-clés) et un commentaire.

## 1. Retouches

- [ ] Ouvrir `confidentiel.pdf`. Panneau **Signets** : « Client Dupont SA ».
- [ ] Outil **Retouche** : remplacer « Dupont » par « Durand » dans les trois lignes
      « Contrat Dupont SA », « Client Dupont SA » et « Interlocuteur : M. Dupont, directeur. » (Appliquer à chaque fois).

## 2. Version définitive

- [ ] Bouton **Enregistrer en version définitive** : la confirmation explique que les signets, les métadonnées et les
      données inutiles sont aussi traités, puis que le résultat est vérifié.
- [ ] Une fenêtre **« Ancien texte encore présent »** liste exactement 3 éléments :
      `métadonnées : « Dossier Dupont »` (sujet), `métadonnées : « dupont bordeaux »` (mots-clés),
      `commentaires et annotations : « Vérifier le nom Dupont »`.
- [ ] **Annuler** : aucun fichier n'est enregistré.
- [ ] Relancer, puis **Enregistrer quand même** : le fichier « confidentiel (définitif).pdf » est créé.

## 3. Contrôle du fichier produit

- [ ] Ouvrir le fichier définitif dans Nico PDF, Edge ou Acrobat Reader : les trois lignes affichent « Durand ».
- [ ] Panneau **Signets** : « Client Durand SA » (mis à jour automatiquement).
- [ ] Propriétés du document : titre « Contrat Durand SA » ; le sujet et les mots-clés contiennent encore « Dupont » (signalé).
- [ ] **Ctrl+F** « Dupont » : aucun résultat dans le texte de la page.
- [ ] Le commentaire « Vérifier le nom Dupont » est toujours là (signalé).

## 4. Avec un vrai document

- [ ] Prendre un de vos PDF (export Word ou Archicad), retoucher un mot, créer la version définitive : le message final indique
      « ancien texte retiré et vérifié », ou liste précisément ce qui reste.
- [ ] Ouvrir le fichier définitif et vérifier que toutes les pages s'affichent comme dans le fichier modifiable.
- [ ] Taille du fichier définitif : comparable à celle du fichier modifiable (légèrement plus petite en général).
