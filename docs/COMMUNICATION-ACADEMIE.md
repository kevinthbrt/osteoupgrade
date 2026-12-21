# Communication : ouverture de l’Académie

L’Académie est ouverte depuis le 21 décembre 2026 avec le parcours lombaire
(migration `20261221_academie_ouverture_lombaire.sql`). Le parcours cervical
reste en brouillon.

## Qui accède à quoi

- **Comptes OsteoUpgrade et Premium** (plan `osteoupgrade` ou `bundle`) et
  administrateurs : tout le parcours lombaire.
- **Comptes gratuits** : l’entrée de menu « Académie », le parcours et son
  sommaire, verrouillés, avec l’invitation à s’abonner. La base ne leur renvoie
  aucun contenu de chapitre (RLS, `a_acces_osteoupgrade()`).
- **Testeurs et administrateurs** : en plus, le parcours cervical en brouillon.

## Ce qui est prêt

- **Vidéo** : `public/academie/annonces/academie-ouverture.mp4` (25 s, 16:9,
  1280 × 720, MP4 H.264 et AAC, 2,3 Mo), avec une musique d’ambiance. Elle se téléverse depuis l’ordinateur dans le
  champ « Vidéo » de l’annonce, ou se donne par son adresse une fois déployée :
  `/academie/annonces/academie-ouverture.mp4` sur le site.
- **Source de la vidéo** : `scripts/annonces/academie-ouverture.html`, rendue
  image par image par `scripts/annonces/rendu-academie-ouverture.js`
  (Playwright), puis assemblée avec ffmpeg. Les images sont celles de
  `public/personnages` et `public/plans`.
- **Musique** : instrumentale de 25 s générée avec ElevenLabs Music (modèle
  `eleven_music_v2_5`), guitare acoustique, marimba et piano, environ 110 BPM.
  Elle est posée sur la vidéo muette avec ffmpeg : `-c:v copy -c:a aac -b:a 160k
  -af "afade=t=in:d=0.4,afade=t=out:st=23.6:d=1.4,apad" -t 25.2`.
- **Annonce** : ci-dessous.

## Annonce (Administration, Annonces, cible « OsteoUpgrade »)

L’outil n’a pas de brouillon : une annonce enregistrée part aussitôt. Relisez
avant d’enregistrer. La cible « OsteoUpgrade » touche aussi les comptes
gratuits : le texte dit donc que le parcours est inclus dans l’abonnement.

- Titre : `L’Académie est ouverte : premier parcours, la région lombaire`
- Vidéo : `academie-ouverture.mp4`
- Texte :

```
L’Académie OsteoUpgrade ouvre avec son premier parcours : la région lombaire. 45 chapitres en cas cliniques animés, 144 exercices et 13 fiches, pour prendre en charge une lombalgie du premier motif de consultation au cas complexe.

Chaque chiffre est vérifié à la source, et chaque partie terminée vous rapporte un trophée.

Le parcours est inclus dans l’abonnement OsteoUpgrade. Retrouvez-le dans le menu « Académie ». Prochaine région en préparation : le cou.
```
