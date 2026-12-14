-- Parcours cervical, lot 1 : scène d'ouverture de chaque chapitre, sur son plan.

DO $do$
DECLARE v_module UUID; v_ch UUID;
BEGIN
  SELECT id INTO v_module FROM public.region_modules WHERE slug = 'cervical';
  SELECT id INTO v_ch FROM public.region_chapters WHERE module_id = v_module AND slug = $q$epidemiologie$q$;
  IF NOT EXISTS (SELECT 1 FROM public.region_chapter_activities WHERE chapter_id = v_ch AND kind = 'scene' AND after_section = -1) THEN
    UPDATE public.region_chapter_activities SET order_index = order_index + 1 WHERE chapter_id = v_ch;
    INSERT INTO public.region_chapter_activities (chapter_id, kind, title, payload, order_index, after_section)
    VALUES (v_ch, 'scene', $q$Cinq jours de torticolis$q$, $q${"plan": "cervical-ch1-ouverture", "bulles": "dessous", "repliques": [{"personnage": "roux", "cote": "gauche", "texte": "J’ai le cou bloqué depuis cinq jours. Il paraît que c’est la faute des écrans ?"}, {"personnage": "osteo", "cote": "droite", "texte": "Vous êtes très loin d’être la seule à avoir mal au cou. Et les écrans n’expliquent pas tout."}, {"personnage": "roux", "cote": "gauche", "texte": "Alors c’est grave ?"}, {"personnage": "osteo", "cote": "droite", "texte": "Rarement. Les chiffres vont nous dire à quoi nous attendre, et je vous dirai la vérité, même sur ce qui peut traîner."}]}$q$::jsonb, 0, -1);
  END IF;
  SELECT id INTO v_ch FROM public.region_chapters WHERE module_id = v_module AND slug = $q$classification$q$;
  IF NOT EXISTS (SELECT 1 FROM public.region_chapter_activities WHERE chapter_id = v_ch AND kind = 'scene' AND after_section = -1) THEN
    UPDATE public.region_chapter_activities SET order_index = order_index + 1 WHERE chapter_id = v_ch;
    INSERT INTO public.region_chapter_activities (chapter_id, kind, title, payload, order_index, after_section)
    VALUES (v_ch, 'scene', $q$Son histoire d’abord$q$, $q${"plan": "cervical-ch2-ouverture", "bulles": "dessous", "repliques": [{"personnage": "benali", "cote": "gauche", "texte": "Ça part du cou et ça descend dans le bras. Vous allez me dire ce que j’ai ?"}, {"personnage": "osteo", "cote": "droite", "texte": "D’abord, je vérifie que ça relève bien de moi. Ensuite, je cherche par quoi commencer le traitement."}, {"personnage": "benali", "cote": "gauche", "texte": "Et si ça ne relève pas de vous ?"}, {"personnage": "osteo", "cote": "droite", "texte": "Alors je vous adresse à la bonne personne. Mais presque tout se décide pendant que vous racontez. Je vous écoute."}]}$q$::jsonb, 0, -1);
  END IF;
  SELECT id INTO v_ch FROM public.region_chapters WHERE module_id = v_module AND slug = $q$valeur-des-tests$q$;
  IF NOT EXISTS (SELECT 1 FROM public.region_chapter_activities WHERE chapter_id = v_ch AND kind = 'scene' AND after_section = -1) THEN
    UPDATE public.region_chapter_activities SET order_index = order_index + 1 WHERE chapter_id = v_ch;
    INSERT INTO public.region_chapter_activities (chapter_id, kind, title, payload, order_index, after_section)
    VALUES (v_ch, 'scene', $q$Le test qui dit tout$q$, $q${"plan": "cervical-ch3-ouverture", "bulles": "dessous", "repliques": [{"personnage": "benali", "cote": "gauche", "texte": "Faites-moi le test, et on sera fixés !"}, {"personnage": "scientifique", "cote": "droite", "texte": "Un test ne dit ni oui ni non. Il fait pencher la balance, plus ou moins fort."}, {"personnage": "benali", "cote": "gauche", "texte": "Et s’il penche à peine ?"}, {"personnage": "osteo", "cote": "droite", "texte": "Alors j’en fais un autre. C’est quand plusieurs tests penchent du même côté que je décide."}]}$q$::jsonb, 0, -1);
  END IF;
  SELECT id INTO v_ch FROM public.region_chapters WHERE module_id = v_module AND slug = $q$drapeaux-rouges$q$;
  IF NOT EXISTS (SELECT 1 FROM public.region_chapter_activities WHERE chapter_id = v_ch AND kind = 'scene' AND after_section = -1) THEN
    UPDATE public.region_chapter_activities SET order_index = order_index + 1 WHERE chapter_id = v_ch;
    INSERT INTO public.region_chapter_activities (chapter_id, kind, title, payload, order_index, after_section)
    VALUES (v_ch, 'scene', $q$Qui passe en premier ?$q$, $q${"plan": "cervical-ch4-ouverture", "bulles": "dessous", "repliques": [{"personnage": "osteo", "cote": "gauche", "texte": "Trois patients, trois cous qui font mal. Avant de soigner, je cherche celui qui ne doit pas attendre."}, {"personnage": "vasseur", "cote": "droite", "texte": "Moi, ce n’est pas tant le cou. Ce sont mes mains : elles deviennent maladroites."}, {"personnage": "colin", "cote": "gauche", "texte": "Et moi, je suis tombée hier, mais ce n’est rien."}, {"personnage": "osteo", "cote": "gauche", "texte": "Ce sont justement ces détails-là qui comptent. On va les reprendre un par un."}]}$q$::jsonb, 0, -1);
  END IF;
END $do$;
