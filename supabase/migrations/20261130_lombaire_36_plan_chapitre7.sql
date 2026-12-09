-- Chapitre 7 : la scène d'ouverture « Quatre heures du matin » passe sur le
-- plan illustré ch7-ouverture (la guide à gauche, le scientifique à droite).
-- Les visages occupent le haut de l'image : les bulles se placent dessous.
-- Rejouable.

DO $do$
DECLARE
  v_n INTEGER;
BEGIN
  UPDATE public.region_chapter_activities a
     SET payload = $j${"plan": "ch7-ouverture", "bulles": "dessous", "repliques": [
       {"personnage": "osteo", "cote": "gauche", "texte": "Mon patient de 29 ans se lève à quatre heures du matin pour marcher dans son salon. Il dit que ça le soulage. Bizarre, non ?"},
       {"personnage": "scientifique", "cote": "droite", "texte": "Pas bizarre : inflammatoire. Une douleur mécanique se calme au repos. Celle-là se calme en bougeant."},
       {"personnage": "osteo", "cote": "gauche", "texte": "Et sa douleur de fesse, qui passe d’un côté à l’autre ? Mes tests sacro-iliaques étaient positifs."},
       {"personnage": "scientifique", "cote": "droite", "texte": "Peut-être une sacro-iliite. Ce qui tranche, ce n’est pas le test : c’est le rythme, et le terrain."}
     ]}$j$::jsonb
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE a.chapter_id = c.id AND m.slug = 'lombaire' AND c.slug = 'lombalgie-inflammatoire'
     AND a.title = 'Quatre heures du matin';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Scène « Quatre heures du matin » : % trouvée(s) sur 1', v_n;
  END IF;
END
$do$;
