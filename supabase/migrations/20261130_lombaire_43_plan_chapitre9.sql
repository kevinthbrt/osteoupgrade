-- Chapitre 9 : la scène d'ouverture « Ne plus jamais se pencher » passe sur
-- le plan illustré ch9-ouverture (M. Dupont à gauche, la guide à droite).
-- Les visages occupent le haut de l'image : les bulles se placent dessous.
-- Rejouable.

DO $do$
DECLARE
  v_n INTEGER;
BEGIN
  UPDATE public.region_chapter_activities a
     SET payload = $j${"plan": "ch9-ouverture", "bulles": "dessous", "repliques": [
       {"personnage": "dupont", "cote": "gauche", "texte": "Vous pouvez m’aider à me relever de la table ? Depuis que le kiné m’a dit de ne plus jamais me pencher, je n’ose plus rien faire."},
       {"personnage": "osteo", "cote": "droite", "texte": "Je vous aide. Dites-moi : à votre avis, si vous vous penchiez, qu’est-ce qui se passerait ?"},
       {"personnage": "dupont", "cote": "gauche", "texte": "Ça lâcherait. Et tant que j’aurai mal, je ne peux pas bouger, de toute façon."},
       {"personnage": "osteo", "cote": "droite", "texte": "La peur de bouger, l’évitement, une consigne qui fait peur… Pas besoin de questionnaire pour les entendre. Et c’est aussi ça qu’il va falloir soigner."}
     ]}$j$::jsonb
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE a.chapter_id = c.id AND m.slug = 'lombaire' AND c.slug = 'drapeaux-jaunes'
     AND a.title = 'Ne plus jamais se pencher';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Scène « Ne plus jamais se pencher » : % trouvée(s) sur 1', v_n;
  END IF;
END
$do$;
