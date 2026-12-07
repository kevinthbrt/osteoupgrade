-- « Grossesse et post-partum » : Sophie, 32 ans, enceinte de sept mois,
-- reprend le chapitre. Elle raconte elle-même l’ouverture « C’est normal »
-- (Mme Martin y parlait de sa belle-fille) et tient deux sections. Mme Martin
-- garde « Après l’accouchement », comme souvenir de ses propres grossesses.
-- Le plan illustré montrait Mme Martin : l’ouverture revient au décor du
-- cabinet jusqu’au plan avec Sophie. Rejouable.

DO $do$
DECLARE
  v_ch UUID;
  v_n INTEGER;
BEGIN
  SELECT c.id INTO v_ch
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE m.slug = 'lombaire' AND c.slug = 'lombalgie-grossesse';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre lombalgie-grossesse absent';
  END IF;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Fréquente, pas normale pour autant', 'sophie', 'raconte',
       'Mal au dos, mal dormi : tout le monde me répond « c’est normal ».'),
      ('Ce qu’on fait', 'sophie', 'soulage',
       'Sur le côté, avec des coussins : je ne pensais pas être aussi bien installée.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 2 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 2', v_n;
  END IF;

  UPDATE public.region_chapter_activities
     SET payload = $j${"decor": "cabinet", "repliques": [
       {"personnage": "sophie", "expression": "raconte", "texte": "Je suis enceinte de sept mois. J’ai mal au dos, je dors mal, et tout le monde me répond que c’est normal."},
       {"personnage": "osteo", "expression": "attention", "texte": "Fréquent, oui : plus de la moitié des femmes enceintes. Mais « normal », ça revient souvent à ne rien vous proposer."},
       {"personnage": "sophie", "expression": "reflechit", "texte": "Parce qu’on peut faire quelque chose ?"},
       {"personnage": "osteo", "expression": "sourire", "texte": "Oui : rester active, adapter vos positions, un travail manuel doux. Et votre douleur ne signifie pas un dommage, ni pour vous ni pour le bébé."},
       {"personnage": "sophie", "expression": "soulage", "texte": "Ça me rassure, vraiment."},
       {"personnage": "osteo", "expression": "attention", "texte": "Une seule chose : si la douleur revient par vagues, avec le ventre qui durcit, c’est la maternité d’abord."}
     ]}$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'C’est normal' AND after_section = -1;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Ouverture « C’est normal » : % trouvée(s) sur 1', v_n;
  END IF;
END
$do$;
