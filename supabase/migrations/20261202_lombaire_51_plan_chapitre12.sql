-- Chapitre 12 : la scène d'ouverture « Lequel fait mal ? » passe sur le plan
-- illustré ch12-ouverture (M. Dupont à gauche, son IRM à la main, la guide à
-- droite). Les visages occupent le haut de l'image : les bulles se placent
-- dessous. Rejouable.

DO $do$
DECLARE
  v_n INTEGER;
BEGIN
  UPDATE public.region_chapter_activities a
     SET payload = $j${"plan": "ch12-ouverture", "bulles": "dessous", "repliques": [
       {"personnage": "dupont", "cote": "gauche", "texte": "Sur mon IRM, ils ont trouvé trois disques abîmés. Lequel me fait mal ?"},
       {"personnage": "osteo", "cote": "droite", "texte": "Honnêtement ? Aucun examen ne permet de le dire. Mais on peut savoir autre chose : comment votre douleur fonctionne."},
       {"personnage": "dupont", "cote": "gauche", "texte": "Comment elle fonctionne ? C’est une douleur, c’est tout."},
       {"personnage": "osteo", "cote": "droite", "texte": "Décrivez-la-moi. À quoi elle ressemble ?"},
       {"personnage": "dupont", "cote": "gauche", "texte": "Ça brûle, de la fesse jusqu’au gros orteil. Avec des fourmis."},
       {"personnage": "osteo", "cote": "droite", "texte": "Voilà un vrai indice. Brûlure, fourmis, un trajet précis : on va chercher un nerf qui souffre, et ça change tout le traitement."}
     ]}$j$::jsonb
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE a.chapter_id = c.id AND m.slug = 'lombaire' AND c.slug = 'mecanismes-douleur'
     AND a.title = 'Lequel fait mal ?';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Scène « Lequel fait mal ? » : % trouvée(s) sur 1', v_n;
  END IF;
END
$do$;
