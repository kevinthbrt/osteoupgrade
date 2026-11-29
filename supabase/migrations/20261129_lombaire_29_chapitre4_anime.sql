-- Quatrième chapitre mis en scène : « Drapeaux rouges : ce qu'ils valent
-- vraiment » (slug drapeaux-rouges). Voir docs/PARCOURS_ANIMES.md.
--
-- Un personnage par section ; ouverture dans la salle d'attente (la guide et
-- sa liste de trente drapeaux, la scientifique) ; une histoire à choix
-- « Réglé depuis quatre ans » (antécédent de cancer : traiter, avis ou
-- urgences, trois fins) ; un vrai-faux « Drapeau ou pas ? » ; un « Que
-- dites-vous ? » sur ce qui doit faire revenir le patient ; le tri existant
-- ferme le chapitre. Trait d'union « quarante-cinq », puis mise en évidence
-- du texte, avec vérification que le texte lu ne change pas. Rejouable.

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
   WHERE m.slug = 'lombaire' AND c.slug = 'drapeaux-rouges';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre drapeaux-rouges absent';
  END IF;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'quarante cinq', 'quarante-cinq')
   WHERE chapter_id = v_ch;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Le problème des listes', 'scientifique', 'presente',
       'Trente drapeaux rouges, presque tous peu spécifiques. Cocher une case ne prouve rien.'),
      ('Fracture vertébrale', 'osteo', 'attention',
       '75 ans, des corticoïdes, une chute de sa hauteur : là, les items s’additionnent.'),
      ('Tumeur et métastase', 'dupont', 'inquiet',
       'Mon cancer de la prostate, c’était il y a quatre ans… Ça compte encore ?'),
      ('Infection rachidienne', 'osteo', 'debout',
       'Pas de fièvre ? Ça ne rassure pas : elle manque souvent.'),
      ('Ce qui n’est pas un drapeau rouge', 'dupont', 'reflechit',
       'Je me réveille quand je me retourne dans mon lit. C’est grave ?'),
      ('Conduite graduée', 'osteo', 'sourire',
       'Urgence, avis rapide ou surveillance : je le décide, et je le dis au patient.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 6 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 6', v_n;
  END IF;

  -- Le tri existant ferme le chapitre.
  UPDATE public.region_chapter_activities SET after_section = 5, order_index = 4
   WHERE chapter_id = v_ch AND title = 'Classez ces situations par degré d’urgence';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Tri introuvable'; END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Trente cases', 'Réglé depuis quatre ans', 'Drapeau ou pas ?', 'Ce qui doit vous faire revenir');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Trente cases', NULL,
   $j${"decor": "salle-attente", "repliques": [
     {"personnage": "osteo", "expression": "debout", "texte": "Ma liste des drapeaux rouges : trente items ! Je les coche tous, pour chaque patient."},
     {"personnage": "scientifique", "expression": "presente", "texte": "Dans cette salle d’attente, il y a peut-être un cas grave sur cent. Avec trente cases, vous allez sonner l’alarme toute la journée."},
     {"personnage": "osteo", "expression": "attention", "texte": "Alors je fais comment ?"},
     {"personnage": "scientifique", "expression": "presente", "texte": "Trois choses déclenchent : un faisceau, un item à forte valeur, ou une évolution qui ne ressemble pas à ce qu’on attend."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'scene', 'Réglé depuis quatre ans',
   'M. Dupont consulte pour une douleur lombaire. À vous de décider de la suite.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "dupont", "expression": "raconte", "texte": "Ça a commencé il y a trois semaines, sans raison. Et ça empire un peu chaque jour."},
         {"personnage": "osteo", "expression": "attention", "texte": "Vous avez déjà eu des problèmes de santé importants ?"},
         {"personnage": "dupont", "expression": "neutre", "texte": "Un cancer de la prostate, il y a quatre ans. Mais c’est réglé, on m’a dit que j’étais guéri."}
       ],
       "choix": [
         {"label": "Très bien, alors on s’occupe de votre dos.", "vers": "traiter"},
         {"label": "Je vais vous examiner, et je vais aussi vous demander de voir votre médecin cette semaine.", "vers": "avis"},
         {"label": "Il faut aller aux urgences tout de suite.", "vers": "urgences"}
       ]
     },
     "traiter": {
       "repliques": [
         {"personnage": "osteo", "expression": "sourire", "texte": "Parfait. Allongez-vous, on va débloquer tout ça."},
         {"personnage": "dupont", "expression": "soulage", "texte": "Ça me rassure ! Je savais bien que ce n’était rien."}
       ],
       "fin": {"ton": "mal", "titre": "Le seul drapeau qui suffit à lui seul",
               "texte": "L’antécédent de cancer est le seul item dont la valeur isolée est établie, et la douleur est nouvelle, progressive, sans déclencheur. Un avis médical s’imposait, même chez un patient qui se dit guéri."}
     },
     "avis": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Votre dos peut très bien n’avoir aucun rapport. Mais avec cet antécédent et une douleur qui s’aggrave, je veux que votre médecin vous voie cette semaine. Je lui écris."},
         {"personnage": "dupont", "expression": "inquiet", "texte": "Vous pensez que c’est revenu ?"},
         {"personnage": "osteo", "expression": "sourire", "texte": "Je pense qu’il faut vérifier, c’est différent. En attendant, voilà ce qu’on peut faire sans risque."}
       ],
       "fin": {"ton": "bien", "titre": "Avis médical rapide",
               "texte": "Antécédent de cancer et douleur nouvelle qui s’aggrave : avis sous quelques jours, courrier au médecin, discours qui n’alarme pas. Un traitement prudent peut commencer en parallèle."}
     },
     "urgences": {
       "repliques": [
         {"personnage": "osteo", "expression": "attention", "texte": "Il faut partir aux urgences, maintenant."},
         {"personnage": "dupont", "expression": "inquiet", "texte": "Aux urgences ? Mais… c’est si grave que ça ?"}
       ],
       "fin": {"ton": "moyen", "titre": "Un niveau trop haut",
               "texte": "Sans déficit neurologique, sans signe de queue de cheval ni fièvre, l’urgence n’est pas justifiée : c’est un avis sous quelques jours. Le patient repart terrifié, et les urgences le renverront vers son médecin."}
     }
   }}$j$::jsonb,
   NULL, 1, 2),

  (v_ch, 'vrai_faux', 'Drapeau ou pas ?',
   'Vrai ou faux ? Cinq signes que l’on prend souvent pour des drapeaux rouges, ou l’inverse.',
   $j${"statements": [
     {"label": "Être réveillé la nuit en se retournant dans son lit est un drapeau rouge.", "correct": false,
      "feedback": "Faux : plus de la moitié des lombalgiques communs le sont. Ce qui alerte, c’est une douleur qui empêche de se rendormir et qu’aucune position ne soulage."},
     {"label": "Une raideur matinale de dix minutes oriente vers une spondyloarthrite.", "correct": false,
      "feedback": "Faux : quelques minutes de raideur sont banales. L’orientation inflammatoire commence au-delà de trente à quarante-cinq minutes."},
     {"label": "Un antécédent de cancer suffit, à lui seul, à justifier un avis médical.", "correct": true,
      "feedback": "Vrai : c’est le seul drapeau rouge dont la valeur isolée est établie."},
     {"label": "L’absence de fièvre permet d’écarter une spondylodiscite.", "correct": false,
      "feedback": "Faux : la fièvre manque dans une part importante des cas. Une douleur intense, permanente, non calmée par le décubitus, sur terrain à risque, doit alerter même sans fièvre."},
     {"label": "Avoir plus de 50 ans, pris isolément, n’est pas un motif d’avis.", "correct": true,
      "feedback": "Vrai : c’est le cas de la majorité des patients d’un cabinet. L’âge pèse en association, pas seul."}
   ]}$j$::jsonb,
   NULL, 2, 4),

  (v_ch, 'que_dire', 'Ce qui doit vous faire revenir',
   'Tableau commun, atypique par un point : vous traitez et vous surveillez. Que dites-vous à M. Dupont avant qu’il parte ?',
   $j${"decor": "cabinet", "personnage": "dupont", "expression": "reflechit",
     "question": "Et d’ici la prochaine séance, je fais quoi si ça ne va pas ?",
     "options": [
       {"label": "Rien d’inquiétant, revenez dans un mois.", "correct": false, "expression": "soulage",
        "reaction": "Parfait, à dans un mois alors !",
        "feedback": "La surveillance sans consignes n’en est pas une : le patient ne sait pas quoi guetter, et le délai est trop long pour un tableau atypique."},
       {"label": "On se revoit dans dix jours. Si vous avez des fourmillements entre les jambes, du mal à uriner, une jambe qui faiblit, de la fièvre, ou une douleur que plus rien ne calme, vous appelez votre médecin sans attendre.", "correct": true, "expression": "soulage",
        "reaction": "D’accord. Je sais quoi surveiller, et quand revenir.",
        "feedback": "Un délai de réévaluation court et des signes d’alerte concrets, dits simplement : c’est exactement la conduite « surveillance »."},
       {"label": "Il faut tout surveiller : ça peut être une infection, un cancer, une fracture… Au moindre doute, allez aux urgences.", "correct": false, "expression": "inquiet",
        "reaction": "Un cancer ?! Je ne vais plus dormir…",
        "feedback": "Une liste de maladies graves sans signes précis inquiète sans guider. Le patient retient la peur, pas ce qu’il doit guetter."}
     ]}$j$::jsonb,
   NULL, 3, 5);

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'moins de 1 %', '<span class="chiffre">moins de 1 %</span>'), 'cocher une case ne doit pas déclencher une conduite', '<mark>cocher une case ne doit pas déclencher une conduite</mark>'), 'un faisceau, ou un item à forte valeur, ou une évolution qui ne ressemble pas à ce qu’on attendait', '<mark>un faisceau, ou un item à forte valeur, ou une évolution qui ne ressemble pas à ce qu’on attendait</mark>')
   WHERE chapter_id = v_ch AND title = 'Le problème des listes' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'après 70 ans', '<span class="chiffre">après 70 ans</span>'), 'aucun ne suffit isolément', '<mark>aucun ne suffit isolément</mark>')
   WHERE chapter_id = v_ch AND title = 'Fracture vertébrale' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'l’antécédent personnel de cancer', '<mark>l’antécédent personnel de cancer</mark>'), 'Il suffit à lui seul à justifier un avis', '<strong>Il suffit à lui seul à justifier un avis</strong>'), 'La chronologie compte autant que la liste', '<mark>La chronologie compte autant que la liste</mark>')
   WHERE chapter_id = v_ch AND title = 'Tumeur et métastase' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'fièvre, mais elle manque dans une part importante des cas', '<strong>fièvre, mais elle manque dans une part importante des cas</strong>'), 'une douleur rachidienne intense, permanente, non calmée par le décubitus', '<mark>une douleur rachidienne intense, permanente, non calmée par le décubitus</mark>'), 'C’est une urgence chirurgicale.', '<span class="alerte">C’est une urgence chirurgicale.</span>')
   WHERE chapter_id = v_ch AND title = 'Infection rachidienne' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'plus de la moitié', '<span class="chiffre">plus de la moitié</span>'), 'la douleur qui empêche de se rendormir et qui n’est soulagée par aucune position', '<mark>la douleur qui empêche de se rendormir et qui n’est soulagée par aucune position</mark>'), 'trente à quarante-cinq minutes', '<span class="chiffre">trente à quarante-cinq minutes</span>')
   WHERE chapter_id = v_ch AND title = 'Ce qui n’est pas un drapeau rouge' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'Le patient ne repart pas sans une prise en charge organisée le jour même', '<mark>Le patient ne repart pas sans une prise en charge organisée le jour même</mark>'), 'on explique au patient ce qui doit le faire revenir plus tôt', '<mark>on explique au patient ce qui doit le faire revenir plus tôt</mark>')
   WHERE chapter_id = v_ch AND title = 'Conduite graduée' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;
