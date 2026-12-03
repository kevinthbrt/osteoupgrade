-- Seizième chapitre mis en scène : « Sténose lombaire dégénérative » (slug
-- stenose), partie « Répertoire des tableaux cliniques ».
-- Voir docs/PARCOURS_ANIMES.md.
--
-- Un personnage par section ; ouverture « Le caddie » (M. Dupont fait tous
-- les rayons avec un caddie, pas le tour du marché sans) ; le QCM existant
-- « Neurogène ou vasculaire » remonte après la section qu'il illustre ; une
-- histoire à choix « Trois suspects » avec Mme Lefèvre (l'IRM dit sténose,
-- l'examen dit hanche) ; un « Que dites-vous ? » « En fauteuil ? » avec
-- M. Dupont ; un tri final « Sténose, artérite ou hanche ? ».
--
-- Correction : le point clé sur l'évolution naturelle (stable ou lentement
-- progressive, pas fatalement vers la paralysie) n'avait pas d'appui dans le
-- texte ; un paragraphe l'ajoute dans « Traiter et orienter ». Mise en
-- évidence du texte, avec vérification que le texte lu ne change pas.
-- L'ouverture passera sur le plan ch16-ouverture quand il sera livré.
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
   WHERE m.slug = 'lombaire' AND c.slug = 'stenose';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre stenose absent';
  END IF;

  UPDATE public.region_chapter_sections
     SET body_html = '<p>L’évolution naturelle est rassurante : la plupart des patients restent stables pendant des années, une partie s’améliore, et l’aggravation rapide vers un déficit est rare. Il faut le dire, parce que beaucoup redoutent de finir paralysés.</p>' || body_html
   WHERE chapter_id = v_ch AND title = 'Traiter et orienter' AND body_html NOT LIKE '%L’évolution naturelle est rassurante%';

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Le tableau', 'dupont', 'raconte',
       'Avec le caddie, je fais tous les rayons. Sans, je ne fais pas le tour du marché.'),
      ('Neurogène ou vasculaire', 'osteo', 'attention',
       'Avant de conclure à la sténose, je prends les pouls. Les deux peuvent coexister.'),
      ('Et la hanche', 'lefevre', 'douleur',
       'Ça me prend dans l’aine quand je marche, et un peu dans la fesse.'),
      ('Ce que les tests apportent', 'scientifique', 'presente',
       'Après 60 ans, un canal étroit à l’IRM est fréquent, même sans aucun symptôme.'),
      ('Traiter et orienter', 'dupont', 'soulage',
       'Vingt kilomètres à vélo, ça, je sais faire !')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 5 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 5', v_n;
  END IF;

  -- Le QCM existant remonte après la section qu'il illustre.
  UPDATE public.region_chapter_activities
     SET order_index = 1, after_section = 1
   WHERE chapter_id = v_ch AND title = 'Neurogène ou vasculaire' AND kind = 'qcm';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'QCM « Neurogène ou vasculaire » : % trouvé(s) sur 1', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Le caddie', 'Trois suspects', 'En fauteuil ?', 'Sténose, artérite ou hanche ?');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Le caddie', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "dupont", "expression": "inquiet", "texte": "Je ne fais plus le tour du marché. Au bout de dix minutes, mes jambes sont en plomb."},
     {"personnage": "osteo", "expression": "attention", "texte": "Et quand ça vous prend, vous faites quoi ?"},
     {"personnage": "dupont", "expression": "raconte", "texte": "Je m’assois sur un banc, ou je me penche sur quelque chose. Et au supermarché, avec le caddie, je fais tous les rayons sans problème !"},
     {"personnage": "osteo", "expression": "debout", "texte": "Et à vélo ?"},
     {"personnage": "dupont", "expression": "soulage", "texte": "Aucun souci, je fais vingt kilomètres le dimanche."},
     {"personnage": "osteo", "expression": "sourire", "texte": "Le caddie, le banc, le vélo : vos jambes aiment quand vous êtes penché en avant. Je vérifierai vos artères et vos hanches, mais tout pointe vers une sténose."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'scene', 'Trois suspects',
   'Mme Lefèvre, 78 ans, a mal en marchant depuis six mois. Elle apporte son IRM : « sténose canalaire L4-L5 serrée ».',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "lefevre", "expression": "douleur", "texte": "Au bout d’un quart d’heure de marche, ça me prend dans l’aine et dans la fesse, à droite."},
         {"personnage": "osteo", "expression": "attention", "texte": "Et pour vous relever d’une chaise, ou pour mettre vos chaussettes ?"},
         {"personnage": "lefevre", "expression": "raconte", "texte": "La chaussette du pied droit, c’est toute une histoire. Mais l’IRM l’a dit : c’est le canal."}
       ],
       "choix": [
         {"label": "L’IRM est claire : c’est la sténose, on travaille en flexion.", "vers": "irm"},
         {"label": "J’examine d’abord votre hanche, et je prends vos pouls.", "vers": "examen"},
         {"label": "On manipule les lombaires pour libérer le canal.", "vers": "manip"}
       ]
     },
     "irm": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Votre IRM montre un canal étroit : on part là-dessus."},
         {"personnage": "lefevre", "expression": "reflechit", "texte": "Et mes chaussettes, ça vient aussi du canal ?"}
       ],
       "fin": {"ton": "mal", "titre": "L’image n’est pas la plainte",
               "texte": "Une sténose radiologique est fréquente à cet âge, même sans symptôme. Une douleur de l’aine et une gêne pour enfiler la chaussette orientent vers la hanche : c’est l’examen qui dit laquelle des deux produit la plainte du jour."}
     },
     "examen": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "La rotation interne de votre hanche droite est très limitée, et elle reproduit exactement votre douleur de l’aine. Vos pouls, eux, sont bien perçus."},
         {"personnage": "osteo", "expression": "attention", "texte": "Aujourd’hui, c’est votre hanche qui parle, plus que votre dos. J’écris à votre médecin pour qu’il la fasse examiner."},
         {"personnage": "lefevre", "expression": "soulage", "texte": "Moi qui croyais que tout venait de mon dos…"}
       ],
       "fin": {"ton": "bien", "titre": "Trois suspects, un examen",
               "texte": "La hanche est examinée, les pouls sont pris, et la plainte est rattachée à ce qui la reproduit : une coxarthrose probable, à confirmer par le médecin. La sténose de l’IRM reste un fait d’image."}
     },
     "manip": {
       "repliques": [
         {"personnage": "osteo", "expression": "sourire", "texte": "On va libérer tout ça."},
         {"personnage": "lefevre", "expression": "inquiet", "texte": "À mon âge, avec mes os fragiles ?"}
       ],
       "fin": {"ton": "mal", "titre": "Ni la bonne cible, ni le bon geste",
               "texte": "Aucune manipulation ne libère un canal étroit, et chez une patiente âgée ostéoporotique, la haute vélocité n’a pas sa place. La plainte, elle, venait probablement de la hanche."}
     }
   }}$j$::jsonb,
   NULL, 2, 3),

  (v_ch, 'que_dire', 'En fauteuil ?',
   'M. Dupont a lu son compte rendu d’IRM. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "dupont", "expression": "inquiet",
     "question": "Avec un canal aussi étroit, je vais finir en fauteuil roulant ?",
     "options": [
       {"label": "Il faudra sûrement opérer avant que ça n’empire.", "correct": false, "expression": "douleur",
        "reaction": "Opérer… Alors c’est que c’est grave ?",
        "feedback": "La chirurgie se discute sur un retentissement fonctionnel important et persistant malgré un traitement bien conduit, pas sur le calibre du canal ni par précaution."},
       {"label": "Non. La plupart des sténoses restent stables pendant des années, et l’aggravation brutale est rare. On va travailler votre marche par petites séances, sous le seuil des douleurs, et votre vélo est un excellent allié.", "correct": true, "expression": "soulage",
        "reaction": "Stable, et je garde mon vélo… Ça me va.",
        "feedback": "Une information exacte sur l’évolution naturelle, un plan actif, et un appui sur ce qu’il fait déjà bien."},
       {"label": "Pour ne pas aggraver, évitez de marcher : reposez-vous autant que possible.", "correct": false, "expression": "reflechit",
        "reaction": "Ne plus marcher du tout ? Mais je vais rouiller…",
        "feedback": "Le repos n’est pas un traitement : l’endurance de marche par intervalles fait partie du traitement conservateur, et l’inactivité aggrave le déconditionnement."}
     ]}$j$::jsonb,
   NULL, 3, 4),

  (v_ch, 'tri_drapeaux', 'Sténose, artérite ou hanche ?',
   'Six patients qui ont mal en marchant. D’où vient la plainte ?',
   $j${"niveaux": ["Sténose", "Artérite", "Hanche"], "items": [
     {"label": "Marche mieux en poussant un caddie, s’assoit sur un banc pour que ça passe.", "niveau": "Sténose",
      "feedback": "Soulagement par la flexion et par la position assise : le fil conducteur de la sténose."},
     {"label": "Crampe du mollet toujours au même endroit du parcours, qui cède en une minute à l’arrêt, debout.", "niveau": "Artérite",
      "feedback": "Périmètre constant, récupération rapide à l’arrêt simple : un tableau vasculaire."},
     {"label": "Douleur de l’aine à la marche, rotation interne de hanche limitée et douloureuse.", "niveau": "Hanche",
      "feedback": "Douleur inguinale et rotation interne limitée : la coxarthrose, troisième larron souvent oublié."},
     {"label": "Pédale vingt kilomètres sans gêne, mais ne peut pas marcher dix minutes.", "niveau": "Sténose",
      "feedback": "Le vélo se fait en flexion avec une forte demande musculaire : très discriminant en faveur de la sténose."},
     {"label": "Pieds froids, peau fine et dépilée, pouls pédieux non perçus.", "niveau": "Artérite",
      "feedback": "Température, trophicité et pouls : l’examen vasculaire fait partie de toute claudication."},
     {"label": "Difficulté à enfiler sa chaussette, douleur de l’aine reproduite par la rotation interne en flexion.", "niveau": "Hanche",
      "feedback": "Une limitation de hanche qui reproduit la plainte : la hanche parle, quelle que soit l’imagerie lombaire."}
   ]}$j$::jsonb,
   'Les trois coexistent souvent après 60 ans. Devant toute claudication, on examine les pouls et la hanche avant de retenir la sténose.',
   4, NULL);

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'Patient de plus de 60 ans', 'Patient de <span class="chiffre">plus de 60 ans</span>'), 'Le soulagement par la flexion est le fil conducteur de tout le tableau', '<mark>Le soulagement par la flexion est le fil conducteur de tout le tableau</mark>'), 'Ce sont les jambes qui font consulter.', '<mark>Ce sont les jambes qui font consulter.</mark>')
   WHERE chapter_id = v_ch AND title = 'Le tableau' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'pouls périphériques, température et trophicité cutanées, souffles vasculaires', '<mark>pouls périphériques, température et trophicité cutanées, souffles vasculaires</mark>'), 'trouver l’une n’autorise pas à écarter l’autre', '<span class="alerte">trouver l’une n’autorise pas à écarter l’autre</span>')
   WHERE chapter_id = v_ch AND title = 'Neurogène ou vasculaire' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'limitation de la rotation interne de hanche', '<mark>limitation de la rotation interne de hanche</mark>'), 'c’est l’examen clinique qui dit laquelle des deux produit la plainte du jour', '<mark>c’est l’examen clinique qui dit laquelle des deux produit la plainte du jour</mark>')
   WHERE chapter_id = v_ch AND title = 'Et la hanche' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'Aucun test isolé ne fait le diagnostic.', '<mark>Aucun test isolé ne fait le diagnostic.</mark>'), 'les sténoses radiologiques asymptomatiques sont fréquentes après 60 ans', '<mark>les sténoses radiologiques asymptomatiques sont fréquentes après 60 ans</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce que les tests apportent' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'l’aggravation rapide vers un déficit est rare', '<mark>l’aggravation rapide vers un déficit est rare</mark>'), 'Elle apporte un bénéfice plus net et plus rapide sur la claudication que sur la lombalgie', '<mark>Elle apporte un bénéfice plus net et plus rapide sur la claudication que sur la lombalgie</mark>')
   WHERE chapter_id = v_ch AND title = 'Traiter et orienter' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;
