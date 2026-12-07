-- Dix-neuvième chapitre mis en scène : « Instabilité clinique, spondylolyse
-- et spondylolisthésis » (slug instabilite), partie « Répertoire des
-- tableaux cliniques ». Voir docs/PARCOURS_ANIMES.md.
--
-- Le chapitre n'avait aucune activité. Un personnage par section ;
-- ouverture « Ça lâche » avec Thomas ; QCM « Ce que dit la règle » (Hicks) ;
-- histoire à choix « Le test négatif » avec Mme Martin, mère d'une
-- gymnaste ; « Que dites-vous ? » « Ma vertèbre a glissé » avec
-- Mme Lefèvre ; tri final « Instabilité, lyse ou glissement ? ».
--
-- Corrections : la règle de Hicks était dite combiner « quatre de ces
-- éléments », alors que deux de ses critères (âge, Lasègue passif) ne
-- figurent pas dans la liste ; ses quatre critères sont désormais nommés.
-- Le point clé sur l'adolescent disait « plus de trois semaines », le texte
-- « deux à trois semaines » : aligné sur le texte. Mise en évidence du
-- texte, avec vérification que le texte lu ne change pas. Rejouable.

DO $do$
DECLARE
  v_ch UUID;
  v_n INTEGER;
  v_avant TEXT;
  v_apres TEXT;
BEGIN
  SELECT c.id INTO v_ch
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE m.slug = 'lombaire' AND c.slug = 'instabilite';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre instabilite absent';
  END IF;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html,
       'La règle de Hicks combine quatre de ces éléments et identifie les patients susceptibles de répondre à un programme de stabilisation.',
       'La règle de Hicks retient quatre critères : âge inférieur à 40 ans, Lasègue passif supérieur à 91°, mouvements aberrants, test d’instabilité en procubitus positif. Trois sur quatre identifient les patients susceptibles de répondre à un programme de stabilisation.')
   WHERE chapter_id = v_ch AND title = 'Le tableau d’instabilité clinique';
  IF NOT EXISTS (SELECT 1 FROM public.region_chapter_sections WHERE chapter_id = v_ch AND body_html LIKE '%retient quatre critères%') THEN
    RAISE EXCEPTION 'Correction Hicks non appliquée';
  END IF;

  UPDATE public.region_chapters
     SET anime = true,
         key_points = to_jsonb(ARRAY[
           'L’instabilité clinique est un tableau fonctionnel : sensation de dérobement, douleur en fin d’amplitude, difficulté à se redresser, mouvements aberrants. L’imagerie est le plus souvent normale.',
           'La règle de Hicks (âge, Lasègue passif, mouvements aberrants, test en procubitus) identifie qui répond à un programme de contrôle moteur : c’est une règle de traitement, pas un diagnostic.',
           'Chez l’adolescent sportif, une lombalgie d’extension qui dure au-delà de deux à trois semaines impose un avis et une imagerie : le test clinique ne rattrapera pas un diagnostic manqué de spondylolyse.',
           'Le spondylolisthésis dégénératif de l’adulte est surtout une cause de sténose : c’est la claudication qui fait le tableau, pas le glissement.'
         ])
   WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Trois notions à séparer', 'osteo', 'debout',
       'Instabilité, lyse, glissement : trois mots qu’on mélange, trois conduites différentes.'),
      ('Le tableau d’instabilité clinique', 'thomas', 'raconte',
       'Pour me relever, je dois pousser sur mes cuisses. Et parfois, mon dos lâche d’un coup.'),
      ('L’adolescent sportif', 'osteo', 'attention',
       'Un ado qui a mal en se cambrant depuis trois semaines : je ne compte pas sur mon test.'),
      ('Le spondylolisthésis dégénératif de l’adulte', 'lefevre', 'inquiet',
       'Le radiologue dit qu’une vertèbre a glissé. Elle va continuer ?'),
      ('Ce qu’on propose', 'scientifique', 'presente',
       'Le contrôle moteur fait mieux que rien, pas mieux qu’un bon exercice général. C’est le choix du patient qui compte.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 5 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 5', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Ça lâche', 'Ce que dit la règle', 'Le test négatif', 'Ma vertèbre a glissé', 'Instabilité, lyse ou glissement ?');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Ça lâche', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "thomas", "expression": "douleur", "texte": "Pour me relever après avoir lacé mes chaussures, je dois pousser sur mes cuisses."},
     {"personnage": "osteo", "expression": "attention", "texte": "Et dans la journée, il se passe autre chose ?"},
     {"personnage": "thomas", "expression": "raconte", "texte": "Parfois, en me tournant, mon dos lâche d’un coup. Comme s’il n’y avait plus rien pour le tenir. Il est instable ?"},
     {"personnage": "osteo", "expression": "debout", "texte": "Pas au sens où il risquerait de se déboîter : vos radios sont normales. Mais je vois un geste qui accroche quand vous vous redressez."},
     {"personnage": "thomas", "expression": "reflechit", "texte": "Et ça se soigne, un geste qui accroche ?"},
     {"personnage": "osteo", "expression": "sourire", "texte": "Ça s’entraîne. Et chez quelqu’un comme vous, ce genre de programme a de bonnes chances de marcher."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'qcm', 'Ce que dit la règle',
   'Thomas, 29 ans : mouvements aberrants au redressement, test d’instabilité en procubitus positif, Lasègue passif à 95°. Que vous apprend la règle de Hicks ?',
   $j${"options": [
     {"label": "Il a une instabilité lombaire démontrée.", "correct": false,
      "feedback": "La règle ne dit rien de l’état du segment : elle a été construite pour prédire la réponse au traitement."},
     {"label": "Il a de bonnes chances de répondre à un programme de stabilisation.", "correct": true,
      "feedback": "Âge, Lasègue passif, mouvements aberrants, test en procubitus : quatre critères sur quatre. C’est une règle de traitement."},
     {"label": "Il faut une radiographie dynamique pour confirmer avant de traiter.", "correct": false,
      "feedback": "Dans l’instabilité clinique, l’imagerie est le plus souvent normale : elle ne décide pas du programme."}
   ], "multiple": false}$j$::jsonb,
   'La règle de Hicks répond à « que faire ? », pas à « qu’est-ce qu’il a ? ».',
   1, 1),

  (v_ch, 'scene', 'Le test négatif',
   'Mme Martin vient pour sa fille de 14 ans, gymnaste, qui a mal en bas du dos depuis un mois. Vous avez examiné l’adolescente : douleur unilatérale à l’extension, test d’hyperextension unipodale négatif.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "martin", "expression": "inquiet", "texte": "Elle a une compétition dans quinze jours. Votre test est négatif, alors ce n’est rien de grave ?"}
       ],
       "choix": [
         {"label": "Le test est négatif : elle peut reprendre normalement.", "vers": "reprise"},
         {"label": "Un mois de douleur en extension chez une gymnaste justifie un avis médical et une imagerie. En attendant, on suspend les cambrures.", "vers": "avis"},
         {"label": "On fait quelques séances pour la soulager avant la compétition, et on verra après.", "vers": "seances"}
       ]
     },
     "reprise": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Rien d’inquiétant à l’examen, elle peut y aller."},
         {"personnage": "martin", "expression": "reflechit", "texte": "Et si elle a encore mal après ?"}
       ],
       "fin": {"ton": "mal", "titre": "Un test qui ne rattrape rien",
               "texte": "Le test d’hyperextension unipodale n’est ni sensible ni spécifique : négatif, il n’écarte pas une spondylolyse. Une lyse active méconnue peut évoluer vers la pseudarthrose et le glissement."}
     },
     "avis": {
       "repliques": [
         {"personnage": "osteo", "expression": "attention", "texte": "Mon test ne suffit pas à écarter une petite fracture de fatigue. Un mois, c’est assez pour demander un avis et une imagerie."},
         {"personnage": "martin", "expression": "inquiet", "texte": "Et la compétition ?"},
         {"personnage": "osteo", "expression": "sourire", "texte": "Prise à temps, ce genre de lésion consolide bien. Une compétition manquée vaut mieux qu’une saison perdue."}
       ],
       "fin": {"ton": "bien", "titre": "Prise à temps",
               "texte": "Au-delà de deux à trois semaines de lombalgie d’extension chez un adolescent sportif : avis et imagerie. Une lyse active peut consolider sous repos sportif encadré."}
     },
     "seances": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "On la soulage, et on fait le point après la compétition."},
         {"personnage": "martin", "expression": "reflechit", "texte": "Elle pourra continuer à s’entraîner d’ici là ?"}
       ],
       "fin": {"ton": "moyen", "titre": "Soulager n’est pas diagnostiquer",
               "texte": "Traiter la douleur sans avis ni imagerie retarde un diagnostic qui change la conduite. Le délai compte : une lyse active consolide mieux quand elle est prise tôt."}
     }
   }}$j$::jsonb,
   NULL, 2, 2),

  (v_ch, 'que_dire', 'Ma vertèbre a glissé',
   'Mme Lefèvre a lu le compte rendu de sa radiographie. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "lefevre", "expression": "inquiet",
     "question": "Le radiologue dit qu’une vertèbre a glissé. Elle va continuer à glisser ? Vous ne pouvez plus me toucher le dos ?",
     "options": [
       {"label": "Il faut éviter de trop bouger le dos pour ne pas aggraver le glissement.", "correct": false, "expression": "douleur",
        "reaction": "Alors je reste tranquille… Mais mes jambes, quand je marche ?",
        "feedback": "Le glissement dégénératif progresse lentement, quand il progresse, et corrèle mal avec les symptômes. Faire du dos un objet fragile n’aide pas, et l’immobilité n’est pas un traitement."},
       {"label": "Ce glissement est fréquent à votre âge et il explique rarement la douleur à lui seul. Il ne m’empêche pas de vous traiter : je choisis des techniques douces à ce niveau, je travaille autour et vos hanches, et on renforce.", "correct": true, "expression": "soulage",
        "reaction": "Des techniques douces, et du renforcement. Ça me va.",
        "feedback": "Vous ramenez l’image à sa juste place sans nier ce qu’elle montre, et vous dites ce que vous adaptez : pas de haute vélocité sur le segment glissé, des mobilisations, les segments adjacents, les hanches, le renforcement."},
       {"label": "Je vais remettre la vertèbre en place.", "correct": false, "expression": "reflechit",
        "reaction": "On peut la remettre ? Le radiologue n’a rien dit de ça…",
        "feedback": "Aucune technique manuelle ne réduit un spondylolisthésis, et la haute vélocité sur le segment glissé est justement à éviter."}
     ]}$j$::jsonb,
   NULL, 3, 3),

  (v_ch, 'tri_drapeaux', 'Instabilité, lyse ou glissement ?',
   'Six patients. Quelle notion décrit leur tableau ?',
   $j${"niveaux": ["Instabilité clinique", "Spondylolyse", "Spondylolisthésis dégénératif"], "items": [
     {"label": "Homme de 32 ans, doit prendre appui sur ses cuisses pour se redresser, blocages récidivants, radios normales.", "niveau": "Instabilité clinique",
      "feedback": "Un tableau fonctionnel avec une imagerie normale : l’instabilité clinique."},
     {"label": "Danseuse de 15 ans, douleur unilatérale à la cambrure depuis un mois.", "niveau": "Spondylolyse",
      "feedback": "Adolescente, sport en hyperextension, douleur qui dure : spondylolyse à évoquer, avis et imagerie."},
     {"label": "Femme de 70 ans, jambes lourdes à la marche, glissement L4-L5 à l’imagerie.", "niveau": "Spondylolisthésis dégénératif",
      "feedback": "C’est la sténose produite par le glissement, avec sa claudication, qui fait le tableau."},
     {"label": "Femme de 35 ans, douleur au retour de flexion, mouvements aberrants à l’observation, soulagée par une ceinture.", "niveau": "Instabilité clinique",
      "feedback": "Douleur au retour de flexion, mouvements aberrants, soulagement par une ceinture : les signes de l’instabilité clinique."},
     {"label": "Joueur de tennis de 16 ans, lombalgie d’extension depuis trois semaines, test unipodal négatif.", "niveau": "Spondylolyse",
      "feedback": "Le test négatif n’écarte rien : trois semaines chez un adolescent sportif justifient un avis et une imagerie."},
     {"label": "Homme de 68 ans, lombalgie mécanique banale, glissement de bas grade découvert sur une radio.", "niveau": "Spondylolisthésis dégénératif",
      "feedback": "Le glissement est là, mais il explique rarement la plainte : son degré corrèle mal avec les symptômes."}
   ]}$j$::jsonb,
   'Trois notions, trois conduites : contrôle moteur, avis et imagerie, prise en charge de la sténose.',
   4, 4);

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'L’imagerie est le plus souvent normale.', '<mark>L’imagerie est le plus souvent normale.</mark>'), 'une fracture de fatigue de l’isthme', 'une <mark>fracture de fatigue de l’isthme</mark>')
   WHERE chapter_id = v_ch AND title = 'Trois notions à séparer' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'Trois sur quatre identifient', '<span class="chiffre">Trois sur quatre</span> identifient'), 'Elle prédit une réponse, elle ne prouve pas une instabilité.', '<mark>Elle prédit une réponse, elle ne prouve pas une instabilité.</mark>')
   WHERE chapter_id = v_ch AND title = 'Le tableau d’instabilité clinique' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'Un test négatif ne permet pas d’écarter.', '<span class="alerte">Un test négatif ne permet pas d’écarter.</span>'), 'toute lombalgie d’extension persistant au-delà de deux à trois semaines chez un adolescent sportif justifie un avis et une imagerie', '<mark>toute lombalgie d’extension persistant au-delà de deux à trois semaines chez un adolescent sportif justifie un avis et une imagerie</mark>')
   WHERE chapter_id = v_ch AND title = 'L’adolescent sportif' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'le glissement en lui-même est rarement l’explication de la plainte', '<mark>le glissement en lui-même est rarement l’explication de la plainte</mark>'), 'Les techniques à haute vélocité sur le segment glissé sont à éviter', '<span class="alerte">Les techniques à haute vélocité sur le segment glissé sont à éviter</span>')
   WHERE chapter_id = v_ch AND title = 'Le spondylolisthésis dégénératif de l’adulte' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'c’est la sélection du patient, plus que le contenu, qui fait la différence', '<mark>c’est la sélection du patient, plus que le contenu, qui fait la différence</mark>'), 'repos sportif encadré', '<mark>repos sportif encadré</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qu’on propose' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;
