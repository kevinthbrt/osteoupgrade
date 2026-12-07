-- Quinzième chapitre mis en scène : « Radiculopathie et conflit
-- disco-radiculaire » (slug radiculopathie), début du « Répertoire des
-- tableaux cliniques ». Voir docs/PARCOURS_ANIMES.md.
--
-- Un personnage par section ; ouverture « Jusqu'où ? » (Mme Martin croit
-- avoir une sciatique : la douleur s'arrête au-dessus du genou) ; un tri
-- « Référée, radiculalgie ou radiculopathie ? » ; un « Que dites-vous ? »
-- « Une hernie pareille » avec M. Dupont ; une histoire à choix « Plus bas »
-- avec Thomas (une douleur qui périphérise) ; un vrai-faux « Ce que disent
-- les essais » ; le cas guidé existant passe en clôture.
--
-- Corrections : signe de « Léri » accentué ; deux points clés reformulés
-- (la régression des hernies à l'imagerie n'est pas l'amélioration clinique
-- en six à douze semaines ; « la taille ne prédit pas l'évolution »
-- contredisait « les plus volumineuses régressent le mieux »). Mise en
-- évidence du texte, avec vérification que le texte lu ne change pas.
-- L'ouverture passera sur le plan ch15-ouverture quand il sera livré.
-- Rejouable.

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
   WHERE m.slug = 'lombaire' AND c.slug = 'radiculopathie';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre radiculopathie absent';
  END IF;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Leri', 'Léri')
   WHERE chapter_id = v_ch AND body_html LIKE '%Leri%';

  UPDATE public.region_chapters
     SET anime = true,
         key_points = to_jsonb(ARRAY[
           'Radiculalgie : douleur de trajet. Radiculopathie : radiculalgie plus déficit objectif. Les deux se traitent, mais la seconde se surveille.',
           'L’évolution spontanée est favorable dans la grande majorité des cas : la plupart des radiculalgies discales s’améliorent nettement en six à douze semaines, et environ deux tiers des hernies régressent à l’imagerie répétée.',
           'Une hernie volumineuse n’est pas une mauvaise nouvelle : les hernies volumineuses et extrudées sont celles qui régressent le plus souvent.',
           'La chirurgie accélère le soulagement mais les résultats à un an rejoignent ceux du traitement conservateur. Elle s’impose devant un déficit sévère ou progressif et une queue de cheval, et se discute devant une sciatique qui reste invalidante.'
         ])
   WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Trois mots à ne pas confondre', 'martin', 'reflechit',
       'Ça descend dans la fesse et la cuisse, mais ça s’arrête au-dessus du genou.'),
      ('Faire converger les trois plans', 'osteo', 'attention',
       'Topographie, neurodynamique, déficit : je veux que les trois désignent la même racine.'),
      ('Situer le niveau', 'scientifique', 'presente',
       'L5 n’a pas de réflexe propre : c’est la force qui parle.'),
      ('Pronostic et ce qu’on annonce', 'dupont', 'inquiet',
       'Sur l’IRM, ma hernie est énorme. C’est fichu ?'),
      ('Ce qu’on fait, ce qu’on évite', 'thomas', 'douleur',
       'Depuis que je fais mes étirements penché en avant, ça descend jusqu’au mollet.'),
      ('Réorientation et chirurgie', 'lefevre', 'reflechit',
       'On m’a proposé une infiltration. Ça va me guérir ?')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 6 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 6', v_n;
  END IF;

  -- Le cas guidé existant passe en clôture.
  UPDATE public.region_chapter_activities
     SET order_index = 5, after_section = NULL
   WHERE chapter_id = v_ch AND title = 'Cas guidé : douleur descendant dans la jambe';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Cas guidé : % trouvé(s) sur 1', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Jusqu’où ?', 'Référée, radiculalgie ou radiculopathie ?', 'Une hernie pareille', 'Plus bas', 'Ce que disent les essais');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Jusqu’où ?', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "martin", "expression": "raconte", "texte": "J’ai une sciatique : ça descend dans la fesse et dans la cuisse."},
     {"personnage": "osteo", "expression": "attention", "texte": "Montrez-moi jusqu’où, avec le doigt."},
     {"personnage": "martin", "expression": "reflechit", "texte": "Jusque-là… Ça s’arrête au-dessus du genou. C’est diffus, je ne sais pas trop où."},
     {"personnage": "osteo", "expression": "debout", "texte": "Des fourmillements ? Une zone engourdie ?"},
     {"personnage": "martin", "expression": "raconte", "texte": "Non, rien de tout ça."},
     {"personnage": "osteo", "expression": "sourire", "texte": "Alors ce n’est probablement pas une sciatique. C’est une douleur référée, qui vient du dos lui-même. Et ça change ce que je vais vous dire."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'tri_drapeaux', 'Référée, radiculalgie ou radiculopathie ?',
   'Six douleurs qui descendent dans la jambe. Laquelle est quoi ?',
   $j${"niveaux": ["Douleur référée", "Radiculalgie", "Radiculopathie"], "items": [
     {"label": "Douleur en bande étroite de la fesse jusqu’au bord latéral du pied, fourmillements du même territoire, force et réflexes normaux.", "niveau": "Radiculalgie",
      "feedback": "Trajet systématisé sous le genou, paresthésies dans le même territoire, aucun déficit objectif : une radiculalgie."},
     {"label": "Douleur diffuse de la fesse et de la face postérieure de cuisse, qui s’arrête au-dessus du genou, sans fourmillements, examen neurologique normal.", "niveau": "Douleur référée",
      "feedback": "Diffuse, mal délimitée, au-dessus du genou, sans systématisation ni déficit : une douleur somatique référée, la confusion la plus fréquente."},
     {"label": "Douleur jusqu’au dos du pied, extension de l’hallux à 4 sur 5, hypoesthésie du dos du pied.", "niveau": "Radiculopathie",
      "feedback": "Un déficit moteur et sensitif dans le territoire de L5 : c’est une radiculopathie, qui se surveille à chaque séance."},
     {"label": "Douleur de fesse et de cuisse mal délimitée, reproduite par la pression des articulaires lombaires, Slump négatif.", "niveau": "Douleur référée",
      "feedback": "Une douleur reproduite par le rachis lui-même, sans signe neurodynamique : une douleur référée."},
     {"label": "Douleur de la face postérieure de jambe, réflexe achilléen aboli, huit relevés unipodaux contre vingt de l’autre côté.", "niveau": "Radiculopathie",
      "feedback": "Réflexe et force de S1 atteints : une radiculopathie S1."},
     {"label": "Décharge électrique jusqu’au gros orteil à la toux, Lasègue positif reproduisant la douleur, examen neurologique normal.", "niveau": "Radiculalgie",
      "feedback": "Topographie et neurodynamique concordent, sans déficit objectif : une radiculalgie, probable à deux plans sur trois."}
   ]}$j$::jsonb,
   'La douleur référée ne dépasse habituellement pas le genou et n’a ni systématisation ni déficit. Le déficit objectif fait passer de la radiculalgie à la radiculopathie.',
   1, 0),

  (v_ch, 'que_dire', 'Une hernie pareille',
   'M. Dupont revient avec le compte rendu de son IRM. Sa force est stable depuis dix jours. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "dupont", "expression": "inquiet",
     "question": "Ils ont écrit « volumineuse hernie exclue ». Avec une hernie pareille, il faut opérer, non ?",
     "options": [
       {"label": "Avec une hernie de cette taille, il faudra sûrement passer par la chirurgie.", "correct": false, "expression": "douleur",
        "reaction": "Opérer… À mon âge…",
        "feedback": "La taille ne décide pas de l’indication, et c’est même l’inverse de ce qu’on observe : les hernies volumineuses et exclues sont celles qui régressent le plus souvent."},
       {"label": "Paradoxalement, c’est plutôt une bonne nouvelle : ce sont les hernies volumineuses et sorties qui se résorbent le plus souvent d’elles-mêmes. Votre force est stable : on traite, on surveille, et on fait le point dans six semaines.", "correct": true, "expression": "soulage",
        "reaction": "Plus elle est grosse, plus elle part ? Je n’aurais jamais cru…",
        "feedback": "Une information exacte et rassurante, un plan et une date : elle transforme une menace permanente en un problème qui a une durée."},
       {"label": "Ne vous inquiétez pas, je vais la remettre en place.", "correct": false, "expression": "reflechit",
        "reaction": "Vous pouvez la remettre à sa place avec les mains ?",
        "feedback": "Une hernie ne se remet pas en place. Le dire entretient une image mécanique fausse et la dépendance au soin : c’est précisément ce qu’il ne faut pas annoncer."}
     ]}$j$::jsonb,
   NULL, 2, 3),

  (v_ch, 'scene', 'Plus bas',
   'Thomas, 29 ans, radiculalgie L5 depuis trois semaines. Il revient après une semaine d’exercices trouvés sur internet.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "thomas", "expression": "douleur", "texte": "Depuis que je fais mes étirements penché en avant, ça descend jusqu’au mollet. Avant, ça s’arrêtait au genou."},
         {"personnage": "osteo", "expression": "attention", "texte": "Et pendant les étirements, ça fait quoi ?"},
         {"personnage": "thomas", "expression": "raconte", "texte": "Ça tire de plus en plus bas. Je me disais que c’était le signe que ça travaille."}
       ],
       "choix": [
         {"label": "C’est le signe que ça travaille : on continue, et on augmente un peu.", "vers": "continuer"},
         {"label": "On arrête cet exercice, et on cherche la direction qui fait remonter la douleur : on teste les extensions répétées.", "vers": "chercher"},
         {"label": "Repos au lit trois jours, le temps que ça se calme.", "vers": "repos"}
       ]
     },
     "continuer": {
       "repliques": [
         {"personnage": "osteo", "expression": "sourire", "texte": "Pas de douleur, pas de progrès : on insiste un peu plus."},
         {"personnage": "thomas", "expression": "inquiet", "texte": "Et si ça descend jusqu’au pied ?"}
       ],
       "fin": {"ton": "mal", "titre": "Une douleur qui descend",
               "texte": "Une douleur qui descend plus bas pendant ou après l’exercice signale qu’on est allé trop loin. On revient au palier précédent : la périphérisation fait partie de ce qu’on évite."}
     },
     "chercher": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Allongé sur le ventre, poussez sur vos bras, dix fois de suite."},
         {"personnage": "thomas", "expression": "soulage", "texte": "Ça remonte… Maintenant, ça s’arrête au genou."},
         {"personnage": "osteo", "expression": "sourire", "texte": "Voilà votre exercice du soir. Si ça redescend, vous arrêtez et vous me prévenez."}
       ],
       "fin": {"ton": "bien", "titre": "La direction qui centralise",
               "texte": "La périphérisation fait arrêter l’exercice, les mouvements répétés cherchent une préférence directionnelle, et la direction qui centralise devient l’exercice du soir même."}
     },
     "repos": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Restez allongé quelques jours, on verra ensuite."},
         {"personnage": "thomas", "expression": "reflechit", "texte": "Trois jours sans bouger… Et mon travail ?"}
       ],
       "fin": {"ton": "mal", "titre": "Le repos ne soigne pas",
               "texte": "Le repos au lit fait partie de ce qu’on évite : il n’accélère pas la guérison et entretient l’idée que bouger est dangereux. On adapte la charge, on garde la marche, on cherche la bonne direction."}
     }
   }}$j$::jsonb,
   NULL, 3, 4),

  (v_ch, 'vrai_faux', 'Ce que disent les essais',
   'Vrai ou faux ? Chirurgie, infiltrations et avis médical dans la sciatique discale.',
   $j${"statements": [
     {"label": "Opérer tôt une sciatique donne de meilleurs résultats à un an que le traitement conservateur.", "correct": false,
      "feedback": "Faux : la chirurgie accélère le soulagement des premières semaines, mais les résultats à un an sont comparables (Peul, 2007)."},
     {"label": "Une infiltration épidurale réduit modestement la douleur de jambe à court terme.", "correct": true,
      "feedback": "Vrai : de l’ordre de cinq points sur cent, sans effet démontré au-delà. Une option pour passer un cap, pas un traitement de fond."},
     {"label": "Un déficit moteur qui s’aggrave rapidement impose un avis urgent.", "correct": true,
      "feedback": "Vrai : avec le syndrome de la queue de cheval, c’est l’autre motif d’avis urgent."},
     {"label": "Une sciatique encore invalidante après six mois de traitement bien conduit n’a plus d’intérêt à être opérée.", "correct": false,
      "feedback": "Faux : chez ces patients, la microdiscectomie a fait mieux que la poursuite du traitement conservateur sur la douleur à six mois (Bailey, 2020). C’est une indication à discuter."}
   ]}$j$::jsonb,
   NULL, 4, 5);

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'ne dépassant habituellement pas le genou', '<mark>ne dépassant habituellement pas le genou</mark>'), 'La confusion entre la troisième et les deux premières est la plus fréquente', '<mark>La confusion entre la troisième et les deux premières est la plus fréquente</mark>')
   WHERE chapter_id = v_ch AND title = 'Trois mots à ne pas confondre' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'un seul plan positif doit faire chercher autre chose', '<mark>un seul plan positif doit faire chercher autre chose</mark>'), 'leur concordance sur une même racine l’est beaucoup plus', '<mark>leur concordance sur une même racine l’est beaucoup plus</mark>')
   WHERE chapter_id = v_ch AND title = 'Faire converger les trois plans' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'plus de 50 ans', '<span class="chiffre">plus de 50 ans</span>'), 'une cruralgie isolée impose de penser aussi à une neuropathie diabétique, à un hématome ou un abcès du psoas, et aux causes rétropéritonéales', '<span class="alerte">une cruralgie isolée impose de penser aussi à une neuropathie diabétique, à un hématome ou un abcès du psoas, et aux causes rétropéritonéales</span>'), 'L5</strong>, la plus fréquente', 'L5</strong>, <mark>la plus fréquente</mark>')
   WHERE chapter_id = v_ch AND title = 'Situer le niveau' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'six à douze semaines', '<span class="chiffre">six à douze semaines</span>'), 'd’autant plus marquée que la hernie est volumineuse et extrudée', '<mark>d’autant plus marquée que la hernie est volumineuse et extrudée</mark>'), 'elle transforme une menace permanente en un problème qui a une durée', '<mark>elle transforme une menace permanente en un problème qui a une durée</mark>')
   WHERE chapter_id = v_ch AND title = 'Pronostic et ce qu’on annonce' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'la direction qui centralise devient l’exercice du soir même', '<mark>la direction qui centralise devient l’exercice du soir même</mark>'), 'Une douleur qui descend plus bas pendant ou après la séance signale qu’on est allé trop loin', '<span class="alerte">Une douleur qui descend plus bas pendant ou après la séance signale qu’on est allé trop loin</span>'), 'autour de six semaines', 'autour de <span class="chiffre">six semaines</span>')
   WHERE chapter_id = v_ch AND title = 'Ce qu’on fait, ce qu’on évite' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(replace(body_html, 'syndrome de la queue de cheval, déficit moteur sévère ou rapidement progressif', '<span class="alerte">syndrome de la queue de cheval, déficit moteur sévère ou rapidement progressif</span>'), 'les résultats à un an sont comparables', '<mark>les résultats à un an sont comparables</mark>'), 'de l’ordre de cinq points sur cent', 'de l’ordre de <span class="chiffre">cinq points sur cent</span>'), 'pas un traitement de fond', '<mark>pas un traitement de fond</mark>')
   WHERE chapter_id = v_ch AND title = 'Réorientation et chirurgie' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;
