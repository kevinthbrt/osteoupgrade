-- Vingt-huitième chapitre mis en scène : « Adjuvants : puncture sèche,
-- neurodynamique et le reste » (slug adjuvants), partie « Traiter ». Voir
-- docs/PARCOURS_ANIMES.md.
--
-- Le chapitre n'avait aucune activité. Un personnage par section ;
-- ouverture « La fenêtre » avec M. Dupont ; QCM « Par où commencer ? » ;
-- histoire à choix « La ceinture » avec Mme Lefèvre ; tri final « Fenêtre
-- ou traitement ? ». Visuels : sliders et tensioners comparés, les
-- adjuvants passifs et les trois demandes déconseillées en cartes, la règle
-- des adjuvants en frise.
--
-- Pas d'erreur de fond relevée, points clés inchangés. Mise en évidence du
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
   WHERE m.slug = 'lombaire' AND c.slug = 'adjuvants';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre adjuvants absent';
  END IF;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('La puncture sèche', 'dupont', 'reflechit',
       'Les aiguilles, ça m’a soulagé. On en refait chaque semaine ?'),
      ('La mobilisation neurale', 'martin', 'douleur',
       'Quand je tends la jambe, ça tire jusque dans le mollet.'),
      ('Tissus mous et adjuvants passifs', 'thomas', 'raconte',
       'Au club, tout le monde a des bandes et des ventouses. Ça marche, non ?'),
      ('Ce qui est déconseillé', 'lefevre', 'raconte',
       'On m’a donné une ceinture il y a un an. Je ne l’enlève plus.'),
      ('La règle qui organise tous les adjuvants', 'osteo', 'attention',
       'Une fenêtre s’ouvre ? On l’exploite tout de suite, par du mouvement.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 5 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 5', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('La fenêtre', 'Par où commencer ?', 'La ceinture', 'Fenêtre ou traitement ?');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'La fenêtre', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "dupont", "expression": "soulage", "texte": "Les aiguilles, la dernière fois, ça m’a vraiment soulagé. On en refait toutes les semaines ?"},
     {"personnage": "osteo", "expression": "attention", "texte": "Ça soulage, oui, à court terme. Mais employées seules, l’effet ne tient pas."},
     {"personnage": "dupont", "expression": "reflechit", "texte": "Alors à quoi ça sert ?"},
     {"personnage": "osteo", "expression": "sourire", "texte": "À ouvrir une fenêtre. Pendant que ça va mieux, on bouge, tout de suite : c’est là que se joue la suite."},
     {"personnage": "dupont", "expression": "raconte", "texte": "Et je repars avec quoi, moi ?"},
     {"personnage": "osteo", "expression": "debout", "texte": "Avec deux exercices à faire chez vous. Sinon, l’aiguille devient le traitement, et ce traitement-là n’a pas de preuve."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'qcm', 'Par où commencer ?',
   'Mme Martin a une radiculalgie encore irritable, avec une mécanosensibilité neurale. Que lui prescrivez-vous en premier ?',
   $j${"multiple": false, "options": [
     {"label": "Des tensioners : trois séries de dix, en allant jusqu’à la douleur.", "correct": false,
      "feedback": "Non : les tensioners sont réservés aux phases moins irritables."},
     {"label": "Des sliders en amplitude infra-douloureuse, deux à trois séries de dix, deux fois par jour.", "correct": true,
      "feedback": "Oui : peu agressifs, ils se travaillent en premier."},
     {"label": "Un étirement du nerf tenu le plus longtemps possible.", "correct": false,
      "feedback": "Non : on fait coulisser le tissu neural, on ne le met pas en tension maximale."}
   ]}$j$::jsonb,
   'On ne passe aux tensioners que si l’irritabilité a baissé et que les symptômes ne se périphérisent pas dans les vingt-quatre heures.',
   1, 1),

  (v_ch, 'scene', 'La ceinture',
   'Mme Lefèvre porte une ceinture lombaire tous les jours depuis un an. Aucun drapeau rouge.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "lefevre", "expression": "raconte", "texte": "Sans ma ceinture, je me sens toute fragile. Je la garde même pour dormir."}
       ],
       "choix": [
         {"label": "Gardez-la, si elle vous rassure.", "vers": "garder"},
         {"label": "Enlevez-la, elle ne sert à rien.", "vers": "enlever"},
         {"label": "Portée longtemps, elle n’aide pas votre dos et elle entretient cette impression de fragilité. On va regagner de la confiance en bougeant, et vous la laisserez de côté au fur et à mesure.", "vers": "expliquer"}
       ]
     },
     "garder": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Si elle vous rassure, gardez-la."},
         {"personnage": "lefevre", "expression": "reflechit", "texte": "Alors j’en ai besoin, c’est bien ce que je pensais."}
       ],
       "fin": {"ton": "mal", "titre": "La fragilité confirmée",
               "texte": "Le port prolongé d’une ceinture à visée thérapeutique n’est pas recommandé et entretient une représentation de fragilité. L’approuver la renforce."}
     },
     "enlever": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Elle ne sert à rien, enlevez-la."},
         {"personnage": "lefevre", "expression": "inquiet", "texte": "Mais sans elle, j’ai peur de me bloquer…"}
       ],
       "fin": {"ton": "moyen", "titre": "Un refus sans raison",
               "texte": "Le conseil est juste, mais un refus sans explication laisse la peur intacte. Savoir pourquoi la ceinture n’est pas recommandée permet de répondre sans se contenter d’un refus."}
     },
     "expliquer": {
       "repliques": [
         {"personnage": "lefevre", "expression": "reflechit", "texte": "Petit à petit, alors. Mais si j’ai peur, sans elle ?"},
         {"personnage": "osteo", "expression": "sourire", "texte": "C’est justement ce qu’on va travailler ensemble, en bougeant un peu plus à chaque séance."}
       ],
       "fin": {"ton": "bien", "titre": "Répondre, pas seulement refuser",
               "texte": "Vous dites pourquoi la ceinture n’est pas recommandée et ce qu’elle entretient, et vous proposez le mouvement à la place."}
     }
   }}$j$::jsonb,
   NULL, 2, 3),

  (v_ch, 'tri_drapeaux', 'Fenêtre ou traitement ?',
   'Sept situations. Où se range chacune ?',
   $j${"niveaux": ["Une fenêtre exploitée", "Un passif sans preuve", "Déconseillé"], "items": [
     {"label": "Une puncture sèche, suivie dans la même séance d’exercices actifs, et un programme à la maison.", "niveau": "Une fenêtre exploitée",
      "feedback": "La fenêtre est ouverte et exploitée tout de suite par du mouvement : l’adjuvant se justifie."},
     {"label": "Un travail des tissus mous pour entrer en matière chez une patiente très appréhensive, puis des exercices.", "niveau": "Une fenêtre exploitée",
      "feedback": "Une entrée en matière utile, à condition que le plan ne se structure pas autour d’elle."},
     {"label": "Une séance de puncture sèche par semaine depuis trois mois, sans exercice.", "niveau": "Un passif sans preuve",
      "feedback": "Il ne débouche jamais sur de l’actif : ce n’est plus un adjuvant, c’est le traitement, et il n’a pas de niveau de preuve."},
     {"label": "Le TENS en traitement de fond.", "niveau": "Un passif sans preuve",
      "feedback": "Non soutenu par les données, comme les ultrasons et la diathermie."},
     {"label": "Des tractions mécaniques pour une radiculalgie.", "niveau": "Déconseillé",
      "feedback": "Non recommandées, y compris avec une radiculalgie : pas de bénéfice cliniquement pertinent."},
     {"label": "Une ceinture lombaire portée en permanence.", "niveau": "Déconseillé",
      "feedback": "Non recommandée au long cours, et elle entretient une représentation de fragilité."},
     {"label": "Quelques jours de repos au lit.", "niveau": "Déconseillé",
      "feedback": "Le repos au lit est délétère."}
   ]}$j$::jsonb,
   'Un adjuvant se justifie s’il ouvre une fenêtre exploitée dans la même séance par du mouvement actif, et si le patient repart avec quelque chose à faire lui-même.',
   3, 4);

  -- Visuels interactifs.
  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"comparatif","paragraphe":0,"jusqua":1,"remplace":true,"titre":"Sliders ou tensioners ?",
       "colonnes":["Sliders","Tensioners"],
       "lignes":[
         {"critere":"Le principe","a":"La tension augmente à une extrémité et se relâche à l’autre : le tissu neural coulisse","b":"La tension augmente aux deux extrémités"},
         {"critere":"Leur place","a":"Peu agressifs, ils se travaillent en premier : en amplitude infra-douloureuse, deux à trois séries de dix, deux fois par jour","b":"Réservés aux phases moins irritables"}
       ],
       "pied":"Indiquée dans la radiculalgie et dans les tableaux avec mécanosensibilité neurale. On ne passe aux tensioners que si l’irritabilité a baissé et que les symptômes ne se périphérisent pas dans les vingt-quatre heures."}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'La mobilisation neurale';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Mobilisation neurale » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"jusqua":1,"remplace":true,"titre":"Ce que valent les adjuvants passifs",
       "cartes":[
         {"emoji":"🤲","titre":"Massage et tissus mous","texte":"Soulagement à court terme et meilleur confort, sans effet démontré à distance. Utiles comme entrée en matière chez un patient très appréhensif, à condition de ne pas structurer le plan autour d’eux."},
         {"emoji":"🔌","titre":"TENS, ultrasons, diathermie","texte":"Le TENS en traitement de fond, les ultrasons et la diathermie ne sont pas soutenus par les données."},
         {"emoji":"🩹","titre":"Ventouses et taping","texte":"Un niveau de preuve faible, avec des effets non spécifiques probables."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Tissus mous et adjuvants passifs';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Tissus mous » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"remplace":true,"titre":"Trois demandes fréquentes, trois refus à expliquer",
       "cartes":[
         {"emoji":"⛓️","titre":"Les tractions mécaniques","texte":"Non recommandées, y compris en présence d’une radiculalgie : les revues ne retrouvent pas de bénéfice cliniquement pertinent."},
         {"emoji":"🎽","titre":"La ceinture lombaire au long cours","texte":"Portée longtemps à visée thérapeutique, elle n’est pas recommandée et entretient une représentation de fragilité."},
         {"emoji":"🛏️","titre":"Le repos au lit","texte":"Il est délétère."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Ce qui est déconseillé';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Déconseillé » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"frise","paragraphe":0,"titre":"Ce qui justifie un adjuvant","etapes":[
       {"titre":"L’adjuvant ouvre une fenêtre"},
       {"titre":"On l’exploite dans la même séance","texte":"Par du mouvement actif."},
       {"titre":"Le patient repart avec quelque chose à faire lui-même","accent":true},
       {"titre":"Sinon, ce n’est plus un adjuvant","texte":"C’est le traitement, et ce traitement-là n’a pas de niveau de preuve.","ton":"alerte"}
     ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'La règle qui organise tous les adjuvants';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « La règle » : % section(s)', v_n; END IF;

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'L’effet à moyen et long terme n’est pas démontré lorsque la technique est employée seule.', '<mark>L’effet à moyen et long terme n’est pas démontré lorsque la technique est employée seule.</mark>'), 'une fenêtre d’amélioration exploitée immédiatement par du mouvement et de l’exercice', '<mark>une fenêtre d’amélioration exploitée immédiatement par du mouvement et de l’exercice</mark>')
   WHERE chapter_id = v_ch AND title = 'La puncture sèche' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'ne passer aux tensioners que si l’irritabilité a baissé et que les symptômes ne se périphérisent pas dans les vingt-quatre heures', '<mark>ne passer aux tensioners que si l’irritabilité a baissé et que les symptômes ne se périphérisent pas dans les vingt-quatre heures</mark>')
   WHERE chapter_id = v_ch AND title = 'La mobilisation neurale' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'à condition de ne pas structurer le plan de traitement autour d’eux', '<mark>à condition de ne pas structurer le plan de traitement autour d’eux</mark>')
   WHERE chapter_id = v_ch AND title = 'Tissus mous et adjuvants passifs' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Savoir pourquoi ils ne sont pas recommandés permet de répondre sans se contenter d’un refus.', '<mark>Savoir pourquoi ils ne sont pas recommandés permet de répondre sans se contenter d’un refus.</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qui est déconseillé' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'n’est plus un adjuvant, c’est le traitement, et ce traitement là n’a pas de niveau de preuve', '<mark>n’est plus un adjuvant, c’est le traitement, et ce traitement là n’a pas de niveau de preuve</mark>')
   WHERE chapter_id = v_ch AND title = 'La règle qui organise tous les adjuvants' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;
