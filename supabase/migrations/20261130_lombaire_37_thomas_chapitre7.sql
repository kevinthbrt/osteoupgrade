-- Chapitre 7 : Thomas, 29 ans, entre en scène. Il prend deux sections (il
-- raconte ses nuits, puis sa fesse qui change de côté) et pose sa question
-- dans un « Que dites-vous ? » : est-ce grave, puisqu'on l'adresse au
-- rhumatologue ? Rejouable.

DO $do$
DECLARE
  v_ch UUID;
  v_n INTEGER;
BEGIN
  SELECT c.id INTO v_ch
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE m.slug = 'lombaire' AND c.slug = 'lombalgie-inflammatoire';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre lombalgie-inflammatoire absent';
  END IF;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Mécanique contre inflammatoire', 'thomas', 'raconte',
       'Je me lève à quatre heures du matin pour marcher dans le salon, et ça me soulage. C’est bizarre, non ?'),
      ('Fessalgie à bascule', 'thomas', 'douleur',
       'Un jour la fesse droite, le lendemain la gauche… Et ça me réveille la nuit.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 2 THEN
    RAISE EXCEPTION 'Sections de Thomas : % trouvées sur 2', v_n;
  END IF;

  -- Le courrier ferme le chapitre, après la question de Thomas.
  UPDATE public.region_chapter_activities SET order_index = 5
   WHERE chapter_id = v_ch AND title = 'Le bon courrier';

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title = 'C’est grave ?';

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'que_dire', 'C’est grave ?',
   'Vous annoncez à Thomas que vous souhaitez qu’il voie un rhumatologue. Il s’inquiète.',
   $j${"decor": "cabinet", "personnage": "thomas", "expression": "inquiet",
     "question": "Un rhumatologue ? Vous pensez que j’ai une maladie grave ?",
     "options": [
       {"label": "C’est sûrement une spondylarthrite, une maladie chronique qui ne se guérit pas.", "correct": false, "expression": "inquiet",
        "reaction": "Une maladie à vie ? À 29 ans ?",
        "feedback": "Vous posez un diagnostic qui ne vous appartient pas, et vous l’annoncez sous son jour le plus sombre. Les critères désignent les patients à adresser ; le diagnostic revient au rhumatologue."},
       {"label": "Votre douleur a un rythme particulier : elle vous réveille la nuit et s’améliore quand vous bougez. Ce profil mérite l’avis d’un rhumatologue, parce que s’il y a une inflammation, il existe des traitements efficaces. On continue de travailler ensemble en attendant.", "correct": true, "expression": "soulage",
        "reaction": "D’accord. Si ça se soigne, autant savoir. Je prends rendez-vous.",
        "feedback": "Vous expliquez ce qui motive l’avis avec ses propres mots, sans poser de diagnostic, vous donnez une raison d’y aller, et vous ne le laissez pas seul en attendant."},
       {"label": "Non, ce n’est rien du tout, c’est juste pour être tranquille.", "correct": false, "expression": "reflechit",
        "reaction": "Si ce n’est rien, je ne vais peut-être pas me déplacer…",
        "feedback": "En minimisant, vous retirez au patient la raison d’aller consulter. Le retard diagnostique de la spondyloarthrite se compte en années, et c’est souvent ainsi qu’il s’installe."}
     ]}$j$::jsonb,
   NULL, 4, 4);
END
$do$;
