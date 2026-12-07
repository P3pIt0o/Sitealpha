# Nettora Pro : passe de finition de l'interface

## Ce qui change

**Aujourd'hui**
- Une seule question : « Qui appeler en premier ? ».
- La première entreprise est mise en avant, avec la raison, les produits et le bouton d'appel.
- Quatre chiffres tirés de la base, chacun cliquable.
- Les quatre appels suivants, puis les dernières actions de l'agent en une ligne chacune.
- La zone de commande et la barre de couleurs ont disparu. On parle à l'agent à un seul endroit.
- Seules les entreprises avec un numéro sont proposées à l'appel.

**Prospects**
- Les statuts à zéro sont masqués.
- Le numéro s'affiche en clair (ordinateur) ou avec un bouton d'appel (téléphone).
- La liste est triée par priorité puis par date, avec des dates écrites partout de la même façon.
- Une recherche sans résultat propose de revenir à la liste complète.

**Fiche entreprise**
- Dans l'ordre : pourquoi l'appeler, quoi lui proposer, coordonnées, e-mails, historique.
- « Appeler » et « Préparer l'e-mail » restent toujours visibles en bas.
- Sur ordinateur, la fiche s'ouvre à droite et laisse la liste visible.

**E-mails**
- Un message préparé s'affiche « À relire », et non plus « Envoyé ».
- Boutons « Ouvrir pour envoyer » (ouvre votre messagerie, déjà remplie), « Copier le texte » et « Voir la fiche ».
- Sur ordinateur, le premier message est déjà ouvert.

**Catalogue**
- Une liste lisible à la place de la grille.
- Chaque produit montre le nombre de prospects à qui le proposer. Un clic les affiche.

**Agent**
- Les longues réponses sont aérées et se lisent depuis la dernière demande.
- Trois raccourcis remplissent le champ. Vous pouvez changer la ville ou le métier avant d'envoyer.
- Sur téléphone, « Parler à l'agent » est une barre fixe qui ne cache plus le contenu.

**Corrections**
- Un bouton retour fantôme apparaissait sur ordinateur.
- Les références du catalogue étaient coupées en deux.
- Les boutons trop petits font maintenant au moins 44 px, et les textes gris sont plus foncés.
- Les dates de la base sont converties dans un format que l'iPhone sait lire (précaution, non testée sur un vrai iPhone).

## Vérifications
- Captures à 360, 390, 1100, 1280 et 1440 px de large, sans débordement horizontal.
- Console : aucune erreur en local avec les données. En production locale, seul le script de statistiques Vercel manque, ce qui est attendu hors Vercel.
- `pnpm build` : passe.
- `pnpm exec tsc --noEmit` : **ne passe pas**, à cause d'une erreur dans `app/blog/page.tsx` ligne 61. Elle existait avant ce travail et ce fichier était hors périmètre.
- L'envoi réel d'un message à l'agent n'a pas été testé (données en lecture seule). Seul le message d'échec l'a été.
- Le port 3000 était pris par GroomFlow : la démo a été lancée sur le port 3010.

## À régler avant la visio (dans les données, pas dans l'interface)
1. **L'agent tutoie Julien** dans ses réponses, alors que l'interface vouvoie.
2. **La discussion montre un défaut** : la dernière réponse dit que l'e-mail d'Exitia « apparaît comme envoyé » par erreur.
3. **Les e-mails préparés sont enregistrés « envoyé »** par l'agent. L'interface corrige l'affichage en lisant ses notes. La vraie correction est qu'il les enregistre en brouillon. Une fois un message envoyé par vous, il restera « À relire ».
4. **Exitia et Terra sont notés « Contacté »** alors que leur e-mail attend une relecture.

## Captures
Dans `captures-ui/`, six images (ordinateur à gauche, téléphone à droite).
