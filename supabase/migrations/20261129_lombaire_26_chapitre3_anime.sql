-- Troisième chapitre mis en scène : « Décider avec des probabilités »
-- (slug valeur-des-tests). Voir docs/PARCOURS_ANIMES.md.
--
-- 1. Traits d'union manquants (au-dessus, ci-dessous, grand-chose,
--    non-malades, lui-même, elles-mêmes), ici et au chapitre 2.
-- 2. Un personnage par section, une scène d'ouverture (la guide et la
--    scientifique devant un Lasègue positif), un « Que dites-vous ? » sur le
--    test positif, un tri des tests par leur rapport de vraisemblance ; les
--    deux activités existantes sont replacées dans le fil du chapitre.
-- 3. Mise en évidence du texte, avec vérification que le texte lu ne change
--    pas.
--
-- L'ouverture utilise pour l'instant les personnages découpés sur le décor
-- du cabinet ; elle passera sur le plan ch3-ouverture quand il sera livré.
-- Rejouable.

DO $do$
DECLARE
  v_ch UUID;
  v_ch2 UUID;
  v_n INTEGER;
  v_avant TEXT;
  v_apres TEXT;
BEGIN
  SELECT c.id INTO v_ch
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE m.slug = 'lombaire' AND c.slug = 'valeur-des-tests';
  SELECT c.id INTO v_ch2
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE m.slug = 'lombaire' AND c.slug = 'classification';
  IF v_ch IS NULL OR v_ch2 IS NULL THEN
    RAISE EXCEPTION 'Chapitre valeur-des-tests ou classification absent';
  END IF;

  -- 1. Traits d'union
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(replace(body_html,
           'au dessus', 'au-dessus'), 'ci dessous', 'ci-dessous'),
           'grand chose', 'grand-chose'), 'non malades', 'non-malades')
   WHERE chapter_id = v_ch;
  UPDATE public.region_chapter_activities
     SET explanation = replace(explanation, 'au dessus', 'au-dessus')
   WHERE chapter_id = v_ch;
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'lui même', 'lui-même'), 'elles mêmes', 'elles-mêmes')
   WHERE chapter_id = v_ch2;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  -- 2. Personnages
  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Sensibilité et spécificité : deux questions différentes', 'scientifique', 'presente',
       'Sensible et négatif : on exclut. Spécifique et positif : on confirme. Jamais l’inverse !'),
      ('Le rapport de vraisemblance, seul chiffre vraiment utilisable', 'osteo', 'attention',
       'Au-dessus de 10, je décide. Entre 0,5 et 2, je n’ai presque rien appris.'),
      ('La probabilité pré-test décide de tout', 'dupont', 'raconte',
       'Je me suis bloqué en portant un carton, comme il y a deux ans. Sinon je vais très bien.'),
      ('Pourquoi les clusters', 'osteo', 'debout',
       'Un test seul hésite. Trois tests différents qui disent la même chose, là, ça pèse.'),
      ('Les clusters lombaires disponibles sur la plateforme', 'osteo', 'sourire',
       'Items, seuils, sources : tout est dans les fiches. Gardez-les sous la main.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 5 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 5', v_n;
  END IF;

  -- Activités existantes : replacées dans le fil du chapitre.
  UPDATE public.region_chapter_activities SET after_section = 2, order_index = 3
   WHERE chapter_id = v_ch AND title = 'Calculateur : conflit disco-radiculaire';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Calculateur introuvable'; END IF;
  UPDATE public.region_chapter_activities SET after_section = NULL, order_index = 4
   WHERE chapter_id = v_ch AND title = 'Que faites-vous de ce test ?';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'QCM introuvable'; END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Lasègue positif', 'Donc j’ai une hernie ?', 'Exclure ou confirmer ?');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Lasègue positif', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "osteo", "expression": "attention", "texte": "Lasègue positif à 40 degrés ! C’est une hernie, j’en étais sûre."},
     {"personnage": "scientifique", "expression": "presente", "texte": "Positif ? Il l’est chez presque tous ceux qui ont une hernie… et chez beaucoup de ceux qui n’en ont pas."},
     {"personnage": "osteo", "expression": "debout", "texte": "Alors il ne sert à rien ?"},
     {"personnage": "scientifique", "expression": "presente", "texte": "Il sert énormément… quand il est négatif. Chaque test répond à une seule question. Apprenons laquelle."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'que_dire', 'Donc j’ai une hernie ?',
   'Le Lasègue de M. Dupont est positif. Il a vu votre réaction et vous interroge.',
   $j${"decor": "cabinet", "personnage": "dupont", "expression": "inquiet",
     "question": "Le test est positif ? Donc j’ai une hernie ?",
     "options": [
       {"label": "Oui, ce test le confirme. On va traiter la hernie.", "correct": false, "expression": "douleur",
        "reaction": "Une hernie… Je savais bien que c’était grave.",
        "feedback": "Le Lasègue est sensible mais peu spécifique : positif, il ne confirme rien. Vous posez une étiquette fausse, et inquiétante, sur la foi d’un test qui ne peut pas la porter."},
       {"label": "Pas forcément. Ce test réagit chez beaucoup de gens, avec ou sans hernie : il est surtout utile quand il est négatif. J’en fais un autre, plus parlant quand il est positif, et je vous dis ce que j’en conclus.", "correct": true, "expression": "soulage",
        "reaction": "D’accord, on regarde avant de conclure.",
        "feedback": "Exact et honnête : la valeur du test est expliquée simplement, la conclusion attend un test spécifique (le Lasègue croisé, par exemple) et l’ensemble du tableau."},
       {"label": "Les tests ne valent rien. Seule une IRM pourra le dire.", "correct": false, "expression": "inquiet",
        "reaction": "Il me faut une IRM ? Alors c’est sérieux…",
        "feedback": "Faux deux fois : les tests ont une valeur connue quand on sait les lire, et l’IRM trouve des hernies chez beaucoup de gens sans douleur. Vous envoyez vers un examen inutile et anxiogène."}
     ]}$j$::jsonb,
   NULL, 1, 0),

  (v_ch, 'tri_drapeaux', 'Exclure ou confirmer ?',
   'Cinq tests, cinq paires de rapports de vraisemblance. À quoi sert chacun ?',
   $j${"niveaux": ["Sert à exclure", "Sert à confirmer", "Ne tranche pas"], "items": [
     {"label": "RV+ 1,2 et RV− 0,1", "niveau": "Sert à exclure",
      "feedback": "Négatif, il divise les chances par dix : un excellent test d’exclusion. Positif, il n’apprend presque rien."},
     {"label": "RV+ 12 et RV− 0,9", "niveau": "Sert à confirmer",
      "feedback": "Positif, il emporte la décision. Négatif, il ne change rien : rarement positif, mais lourd quand il l’est."},
     {"label": "RV+ 1,4 et RV− 0,8", "niveau": "Ne tranche pas",
      "feedback": "Les deux rapports sont entre 0,5 et 2 : quel que soit le résultat, la probabilité bouge à peine. Un signe d’orientation, pas un test de décision."},
     {"label": "RV+ 8 et RV− 0,7", "niveau": "Sert à confirmer",
      "feedback": "Positif, il pèse nettement ; négatif, il ne rassure pas. Il faut l’associer à un test sensible."},
     {"label": "RV+ 1,5 et RV− 0,2", "niveau": "Sert à exclure",
      "feedback": "C’est le profil du Lasègue : à faire en premier, pour écarter. Sa positivité ne prouve rien."}
   ]}$j$::jsonb,
   'Lisez d’abord le rapport qui s’écarte le plus de 1 : c’est lui qui dit à quoi sert le test.',
   2, 1);

  -- 3. Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'c’est un test d’exclusion', '<mark>c’est un test d’exclusion</mark>'), 'c’est un test de confirmation', '<mark>c’est un test de confirmation</mark>'), 'Les deux font le même geste et ne servent pas à la même chose', '<strong>Les deux font le même geste et ne servent pas à la même chose</strong>')
   WHERE chapter_id = v_ch AND title = 'Sensibilité et spécificité : deux questions différentes' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(replace(body_html, 'probabilité avant le test, multiplication par le rapport, probabilité après le test', '<mark>probabilité avant le test, multiplication par le rapport, probabilité après le test</mark>'), 'au-dessus de 10', '<span class="chiffre">au-dessus de 10</span>'), '0,1, 0,2 et 0,5', '<span class="chiffre">0,1, 0,2 et 0,5</span>'), 'ce n’est pas un oubli', '<strong>ce n’est pas un oubli</strong>')
   WHERE chapter_id = v_ch AND title = 'Le rapport de vraisemblance, seul chiffre vraiment utilisable' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'produit surtout des faux positifs, quelle que soit sa spécificité', '<mark>produit surtout des faux positifs, quelle que soit sa spécificité</mark>'), 'le motif de consultation, l’âge et le terrain, et le mode d’installation', '<strong>le motif de consultation, l’âge et le terrain, et le mode d’installation</strong>')
   WHERE chapter_id = v_ch AND title = 'La probabilité pré-test décide de tout' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'entre 1,5 et 3', '<span class="chiffre">entre 1,5 et 3</span>'), 'augmente la spécificité sans effondrer la sensibilité', '<mark>augmente la spécificité sans effondrer la sensibilité</mark>'), 'la validation externe est la partie qui manque le plus souvent', '<mark>la validation externe est la partie qui manque le plus souvent</mark>')
   WHERE chapter_id = v_ch AND title = 'Pourquoi les clusters' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;
