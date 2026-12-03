-- Vingt-troisième chapitre mis en scène : « La fracture vertébrale
-- ostéoporotique » (slug fracture-osteoporotique), partie « Répertoire des
-- tableaux cliniques ». Voir docs/PARCOURS_ANIMES.md.
--
-- Le chapitre n'avait aucune activité. Un personnage par section ;
-- ouverture « Le sac de courses » avec Mme Lefèvre ; histoire à choix « En
-- attendant le résultat » ; « Que dites-vous ? » « Je n'ose plus bouger » ;
-- vrai-faux « Ce qui protège vraiment » ; tri final « Quel niveau ? ».
-- Visuels : la conduite à tenir en frise (suspicion, urgence) et les quatre
-- volets de la prise en charge en cartes.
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
   WHERE m.slug = 'lombaire' AND c.slug = 'fracture-osteoporotique';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre fracture-osteoporotique absent';
  END IF;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Le tableau', 'lefevre', 'douleur',
       'Je me suis juste baissée pour prendre mon sac. Et là, comme un coup.'),
      ('Devant la suspicion', 'osteo', 'attention',
       'Aujourd’hui, je ne manipule pas : d’abord un avis et une image.'),
      ('Après le diagnostic : ce qu’on fait', 'lefevre', 'inquiet',
       'Depuis qu’on m’a dit « tassement », je n’ose plus bouger.'),
      ('Vertébroplastie et cyphoplastie', 'dupont', 'reflechit',
       'Mon voisin s’est fait mettre du ciment dans la vertèbre. Ça marche, non ?')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 4 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 4', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Le sac de courses', 'En attendant le résultat', 'Je n’ose plus bouger', 'Ce qui protège vraiment', 'Quel niveau ?');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Le sac de courses', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "lefevre", "expression": "douleur", "texte": "J’ai juste soulevé mon sac de courses, et j’ai senti comme un coup au milieu du dos."},
     {"personnage": "osteo", "expression": "attention", "texte": "Qu’est-ce qui la calme, cette douleur ? Et qu’est-ce qui l’aggrave ?"},
     {"personnage": "lefevre", "expression": "raconte", "texte": "Debout, assise, c’est pareil. Il n’y a qu’allongée que ça se calme."},
     {"personnage": "osteo", "expression": "attention", "texte": "Vous avez de l’ostéoporose, je crois. Et en tapotant ici, doucement… ?"},
     {"personnage": "lefevre", "expression": "douleur", "texte": "Aïe ! Oui, c’est là."},
     {"personnage": "osteo", "expression": "debout", "texte": "Un petit effort, une douleur brutale, une ostéoporose : il faut d’abord vérifier qu’une vertèbre ne s’est pas tassée. Aujourd’hui, on ne manipule pas."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'scene', 'En attendant le résultat',
   'Vous suspectez une fracture vertébrale chez Mme Lefèvre, 78 ans. Pas de déficit neurologique, une douleur supportable, aucun antécédent de cancer.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "lefevre", "expression": "inquiet", "texte": "Et en attendant, je fais quoi ? Vous ne pourriez pas me soulager un peu, déjà ?"}
       ],
       "choix": [
         {"label": "Une petite manipulation pour débloquer, et vous ferez la radio ensuite.", "vers": "manip"},
         {"label": "Un avis médical rapide, pour l’imagerie et de quoi vous soulager. D’ici là, continuez à bouger dans la limite de la douleur.", "vers": "avis"},
         {"label": "Restez allongée jusqu’au résultat, sans bouger.", "vers": "lit"}
       ]
     },
     "manip": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Allongez-vous, on va débloquer ça."},
         {"personnage": "lefevre", "expression": "douleur", "texte": "Vous êtes sûre ? Ça me fait déjà si mal…"}
       ],
       "fin": {"ton": "mal", "titre": "Pas de haute vélocité",
               "texte": "Devant une suspicion de fracture, aucune technique à haute vélocité : l’avis médical et l’imagerie passent d’abord."}
     },
     "avis": {
       "repliques": [
         {"personnage": "osteo", "expression": "attention", "texte": "Votre médecin doit vous voir rapidement. Et ne restez pas au lit : marchez un peu, tant que la douleur le permet."},
         {"personnage": "lefevre", "expression": "soulage", "texte": "Bon. J’appelle le cabinet en rentrant."}
       ],
       "fin": {"ton": "bien", "titre": "Avis rapide, et du mouvement",
               "texte": "Avis médical rapide pour imagerie et antalgie, aucune haute vélocité, et le patient gardé en mouvement dans la limite de la douleur plutôt qu’immobilisé."}
     },
     "lit": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Surtout, ne bougez plus jusqu’à la radio."},
         {"personnage": "lefevre", "expression": "reflechit", "texte": "Même pas pour aller jusqu’à la cuisine ?"}
       ],
       "fin": {"ton": "moyen", "titre": "Immobiliser n’aide pas",
               "texte": "L’avis médical est nécessaire, mais en attendant, on garde le patient en mouvement dans la limite de la douleur plutôt que de l’immobiliser."}
     }
   }}$j$::jsonb,
   NULL, 1, 1),

  (v_ch, 'que_dire', 'Je n’ose plus bouger',
   'Le tassement de Mme Lefèvre est confirmé. Trois semaines plus tard, elle vient vous voir. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "lefevre", "expression": "inquiet",
     "question": "Depuis qu’on m’a dit que ma vertèbre était tassée, je reste dans mon fauteuil. C’est plus prudent, non ?",
     "options": [
       {"label": "Oui, reposez-vous le temps que ça se consolide, trois mois au moins.", "correct": false, "expression": "reflechit",
        "reaction": "Trois mois dans mon fauteuil… Et après, je pourrai encore marcher ?",
        "feedback": "Après le diagnostic, l’exercice est le traitement. Le repos prolongé ne fait pas partie des recommandations Too Fit To Fracture."},
       {"label": "Au contraire : bouger fait partie du traitement. On va renforcer votre dos et travailler votre équilibre. Ce qu’on évite, c’est de vous pencher en avant en portant quelque chose : je vais vous apprendre à plier les hanches.", "correct": true, "expression": "soulage",
        "reaction": "Plier les hanches… D’accord. Ça, je peux le faire.",
        "feedback": "Renforcement des extenseurs, équilibre, exercices en charge, et le geste à apprendre pour ramasser ou porter. Ce qu’on évite, c’est la flexion sous charge, pas le mouvement."},
       {"label": "Vous pouvez tout reprendre comme avant, même porter vos packs d’eau penchée en avant.", "correct": false, "expression": "inquiet",
        "reaction": "Comme avant ? C’est justement comme ça que c’est arrivé…",
        "feedback": "On évite la flexion du tronc sous charge et la rotation forcée en fin d’amplitude. Le reste du mouvement est encouragé."}
     ]}$j$::jsonb,
   NULL, 2, 2),

  (v_ch, 'vrai_faux', 'Ce qui protège vraiment',
   'Vrai ou faux ? Après une fracture vertébrale ostéoporotique.',
   $j${"statements": [
     {"label": "Injecter du ciment dans la vertèbre soulage mieux qu’une procédure simulée.", "correct": false,
      "feedback": "Faux : contre une procédure simulée, pas de bénéfice cliniquement pertinent sur la douleur ou la fonction. La revue Cochrane déconseille son usage en routine."},
     {"label": "Une nouvelle chute est le principal risque de nouvelle fracture.", "correct": true,
      "feedback": "Vrai : l’évaluation de l’équilibre et la prévention des chutes font partie de la prise en charge."},
     {"label": "Après une première fracture vertébrale, le risque d’en faire une autre est nettement augmenté.", "correct": true,
      "feedback": "Vrai : c’est pourquoi le traitement de l’ostéoporose doit avoir été discuté."},
     {"label": "Le traitement de l’ostéoporose relève du médecin : ce n’est pas le sujet de l’ostéopathe.", "correct": false,
      "feedback": "Faux : il relève du médecin, mais vérifier qu’il a été discuté fait partie de votre rôle."}
   ]}$j$::jsonb,
   NULL, 3, 3),

  (v_ch, 'tri_drapeaux', 'Quel niveau ?',
   'Six patients âgés, une douleur dorsale ou lombaire. Quelle conduite ?',
   $j${"niveaux": ["Urgence", "Avis médical rapide", "Prise en charge au cabinet"], "items": [
     {"label": "Femme de 74 ans, douleur brutale après s’être penchée pour ramasser un sac, aggravée debout et assise, soulagée allongée.", "niveau": "Avis médical rapide",
      "feedback": "Effort minime, douleur brutale, soulagée allongé : suspicion de fracture. Avis rapide pour imagerie et antalgie, sans haute vélocité."},
     {"label": "Homme de 70 ans, ancien cancer de la prostate, douleur dorsale brutale apparue sans cause.", "niveau": "Urgence",
      "feedback": "Un antécédent de cancer fait craindre une fracture sur métastase : le niveau monte à l’urgence."},
     {"label": "Femme de 81 ans, tassement confirmé il y a deux mois, effrayée à l’idée de bouger.", "niveau": "Prise en charge au cabinet",
      "feedback": "Le diagnostic est posé : l’exercice est le traitement, et la peur du mouvement se travaille."},
     {"label": "Femme de 77 ans, suspicion de tassement, faiblesse nouvelle des deux jambes.", "niveau": "Urgence",
      "feedback": "Un déficit neurologique fait passer la suspicion de fracture à l’urgence."},
     {"label": "Homme de 68 ans sous corticoïdes depuis des années, douleur apparue en toussant, percussion des épineuses douloureuse.", "niveau": "Avis médical rapide",
      "feedback": "Corticothérapie prolongée, traumatisme minime, percussion douloureuse : on pense fracture et on adresse."},
     {"label": "Femme de 79 ans, suspicion de tassement, douleur intense que rien ne contrôle.", "niveau": "Urgence",
      "feedback": "Une douleur intense que rien ne contrôle fait passer au niveau de l’urgence."}
   ]}$j$::jsonb,
   'L’âge, les corticoïdes et un traumatisme minime font penser à la fracture ; un déficit, une douleur que rien ne contrôle ou un antécédent de cancer en font une urgence.',
   4, 3);

  -- Visuels interactifs.
  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"frise","paragraphe":0,"jusqua":1,"remplace":true,"titre":"Devant une suspicion de fracture","etapes":[
       {"titre":"Suspicion de fracture","ton":"attention","texte":"Avis médical rapide, pour imagerie et antalgie. Aucune technique à haute vélocité. En attendant, garder le patient en mouvement dans la limite de la douleur plutôt que l’immobiliser."},
       {"titre":"Urgence","ton":"alerte","accent":true,"texte":"Un déficit neurologique, une douleur intense que rien ne contrôle, ou un antécédent de cancer, qui fait craindre une fracture sur métastase."}
     ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Devant la suspicion';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Devant la suspicion » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":1,"jusqua":4,"remplace":true,"titre":"Les quatre volets de la prise en charge",
       "cartes":[
         {"emoji":"🏋️","titre":"L’exercice est le traitement","texte":"Renforcement des extenseurs du dos, équilibre, exercices en charge, avec une progression adaptée (Too Fit To Fracture). On évite la flexion du tronc sous charge et la rotation forcée en fin d’amplitude, pas le mouvement en général. On apprend à se pencher en pliant les hanches."},
         {"emoji":"🤲","titre":"La thérapie manuelle","texte":"Pas de haute vélocité sur un rachis ostéoporotique. Les mobilisations douces et le travail des tissus mous restent possibles pour soulager."},
         {"emoji":"⚠️","titre":"Les chutes","texte":"Une nouvelle chute est le principal risque de nouvelle fracture. L’évaluation de l’équilibre et un programme de prévention font partie de la prise en charge."},
         {"emoji":"💊","titre":"Le traitement de l’ostéoporose","texte":"Il relève du médecin, mais vérifier qu’il a été discuté fait partie de votre rôle : après une première fracture vertébrale, le risque d’en faire une autre est nettement augmenté."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Après le diagnostic : ce qu’on fait';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Après le diagnostic » : % section(s)', v_n; END IF;

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'La douleur apparaît brutalement, souvent après un effort minime', '<mark>La douleur apparaît brutalement, souvent après un effort minime</mark>'), 'Beaucoup de ces fractures ne sont jamais reconnues', '<mark>Beaucoup de ces fractures ne sont jamais reconnues</mark>')
   WHERE chapter_id = v_ch AND title = 'Le tableau' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'Aucune technique à haute vélocité.', '<span class="alerte">Aucune technique à haute vélocité.</span>'), 'garder le patient en mouvement dans la limite de la douleur plutôt que l’immobiliser', '<mark>garder le patient en mouvement dans la limite de la douleur plutôt que l’immobiliser</mark>')
   WHERE chapter_id = v_ch AND title = 'Devant la suspicion' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'Ce qu’on évite, ce n’est pas le mouvement en général, ce sont la flexion du tronc sous charge et la rotation forcée en fin d’amplitude.', '<mark>Ce qu’on évite, ce n’est pas le mouvement en général, ce sont la flexion du tronc sous charge et la rotation forcée en fin d’amplitude.</mark>'), 'Une nouvelle chute est le principal risque de nouvelle fracture.', '<mark>Une nouvelle chute est le principal risque de nouvelle fracture.</mark>')
   WHERE chapter_id = v_ch AND title = 'Après le diagnostic : ce qu’on fait' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'ne montrent pas de bénéfice cliniquement pertinent sur la douleur ou la fonction', '<mark>ne montrent pas de bénéfice cliniquement pertinent sur la douleur ou la fonction</mark>')
   WHERE chapter_id = v_ch AND title = 'Vertébroplastie et cyphoplastie' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;
