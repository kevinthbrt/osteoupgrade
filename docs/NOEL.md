# Thème de Noël

Habillage de fêtes d’OsteoUpgrade et de MyOsteoflow, purement décoratif.

## Fonctionnement

- **Période** : du 1er décembre au 6 janvier inclus (`estPeriodeNoel`,
  `lib/noel.ts`). Rien à déployer d’une année sur l’autre : le thème s’allume
  et s’éteint seul.
- **Décorations** (`components/noel/Noel.tsx`, styles `.noel-*` dans
  `app/globals.css`) :
  - neige sur toute la page, sous la barre latérale et les fenêtres ;
  - guirlande lumineuse sous le logo (OsteoUpgrade) ou sous l’en-tête
    (MyOsteoflow) ;
  - bonnet de Père Noël sur le logo ;
  - bannière en tête du tableau de bord : compte à rebours jusqu’à Noël,
    « Joyeux Noël ! » le 25, vœux de bonne année en janvier.
- **Désactivation** : le flocon (haut de la barre latérale sur OsteoUpgrade,
  en-tête sur MyOsteoflow) ou le bouton « Masquer les décorations » de la
  bannière. Choix gardé par navigateur (`localStorage`, clé
  `osteo-noel-decorations`).
- **Accessibilité** : la neige et les clignotements s’arrêtent si
  l’utilisateur a demandé à réduire les animations. Tout est en
  `pointer-events: none` : aucune décoration ne gêne un clic.
- **Aperçu hors saison** : ajouter `?noel=1` à l’URL ; `?noel=0` revient au
  comportement normal.

Le même code vit dans MyOsteoflow (`src/lib/noel.ts`,
`src/components/noel/noel.tsx`, `src/styles/globals.css`). Toute retouche se
fait dans les deux dépôts.

## Les illustrations

Facultatives : tant qu’une image manque, la bannière affiche un sapin dessiné.

| Fichier | Quand | Contenu |
|---|---|---|
| `public/noel/noel.webp` | Décembre | La guide en bonnet de Père Noël, un cadeau dans les mains |
| `public/noel/nouvel-an.webp` | 1er au 6 janvier | La guide qui lève une coupe pour la nouvelle année |

Mêmes fichiers dans `public/noel/` des deux dépôts. L’image s’affiche sur fond
rouge, haute de 80 à 96 px : **fond transparent indispensable**, personnage
en buste ou en pied, rogné à son contenu, WebP de 400 px de haut au plus.

### Prompt `noel`

À envoyer avec la planche de l’ostéopathe guide en image de référence.

```
Using the attached character sheet as the exact reference, create ONE image of this character: wearing a classic red and white Santa Claus hat, smiling warmly, holding a small wrapped gift box (red paper, gold ribbon) in front of her chest with both hands, looking at the viewer.
Keep the same 3D animated-film style, proportions, colors and outfit as the reference.
Upper body (from the waist up), centered, front view, generous empty margin on all sides.
Transparent background (PNG). If transparency is not possible: plain pure white background (#FFFFFF), no floor shadow.
No text, no labels, no logo, no snow, no sparkles, no other characters. Soft studio lighting from the upper left. Square 1024x1024.
```

### Prompt `nouvel-an`

```
Using the attached character sheet as the exact reference, create ONE image of this character: cheerful, raising a champagne flute in a toast with one hand, the other hand relaxed, a small gold party hat on her head, looking at the viewer.
Keep the same 3D animated-film style, proportions, colors and outfit as the reference.
Upper body (from the waist up), centered, front view, generous empty margin on all sides.
Transparent background (PNG). If transparency is not possible: plain pure white background (#FFFFFF), no floor shadow.
No text, no numbers, no labels, no logo, no confetti, no sparkles, no other characters. Soft studio lighting from the upper left. Square 1024x1024.
```
