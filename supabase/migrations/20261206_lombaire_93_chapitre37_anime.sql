-- « Pourquoi tout semble marcher » passe en mode animé (lot 5).
--
-- M. Dupont et Mme Martin : ouverture « Deux séances », le QCM existant
-- « Pourquoi tout semble marcher », tri « Quel biais ? », histoire à choix
-- « Une séance de plus ? », vrai-faux « Ce que ça ne dit pas ». Visuels :
-- pourquoi le patient va mieux en frise, l’attente comparée, l’effet et le
-- mécanisme comparés, ce qu’on peut dire de l’étage, les trois garde-fous,
-- ce que l’expérience clinique peut et ne peut pas. Rejouable.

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
   WHERE m.slug = 'lombaire' AND c.slug = 'biais-du-praticien';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre biais-du-praticien absent';
  END IF;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('La régression vers la moyenne', 'scientifique', 'presente',
       'Mesurée à son pic, une douleur a plus de chances de baisser que de monter.'),
      ('Le biais de confirmation, et la palpation', 'osteo', 'attention',
       'On trouve ce qu’on attend. Sans aucune mauvaise foi.'),
      ('Confondre l’effet et le mécanisme', 'martin', 'raconte',
       'Ça va mieux depuis que vous m’avez remis la vertèbre en place !'),
      ('La spécificité illusoire', 'scientifique', 'presente',
       'Les effets de la manipulation ne se limitent pas au segment visé.'),
      ('Les trois garde-fous', 'osteo', 'debout',
       'Un signe comparable, un critère d’échec, une date. Fixés avant.'),
      ('Ce que ce chapitre ne dit pas', 'osteo', 'sourire',
       'L’effet de la manipulation est réel. C’est l’explication qu’on surveille.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 6 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 6', v_n;
  END IF;

  -- Le QCM existant passe après la section sur la régression vers la moyenne.
  UPDATE public.region_chapter_activities
     SET order_index = 1, after_section = 0
   WHERE chapter_id = v_ch AND title = 'Pourquoi tout semble marcher';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'QCM existant : % trouvé(s) sur 1', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Deux séances', 'Quel biais ?', 'Une séance de plus ?', 'Ce que ça ne dit pas');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Deux séances', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "dupont", "expression": "soulage", "texte": "Deux séances, et je n’ai presque plus mal. Vous êtes un magicien !"},
     {"personnage": "osteo", "expression": "sourire", "texte": "Tant mieux ! Mais souvenez-vous : vous êtes venu le jour où vous aviez le plus mal."},
     {"personnage": "dupont", "expression": "reflechit", "texte": "C’est vrai, je ne tenais plus."},
     {"personnage": "osteo", "expression": "attention", "texte": "Une douleur fluctue. Mesurée à son pic, elle a plus de chances de baisser que de monter, même sans traitement. Et une crise de lombalgie s’améliore souvent d’elle-même les premières semaines."},
     {"personnage": "dupont", "expression": "inquiet", "texte": "Alors vous n’y êtes pour rien ?"},
     {"personnage": "osteo", "expression": "debout", "texte": "Ce qu’on a fait vous a servi : votre mouvement test passait mieux juste après. Mais mon impression seule ne suffirait pas à le prouver."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'tri_drapeaux', 'Quel biais ?',
   'Cinq raisonnements entendus au cabinet. Quel piège reconnaissez-vous ?',
   $j${"niveaux": ["Régression vers la moyenne", "Biais de confirmation", "L’effet pris pour le mécanisme", "Spécificité illusoire"], "items": [
     {"label": "Venu au plus fort de sa crise, le patient va mieux à la séance suivante : la technique a marché.", "niveau": "Régression vers la moyenne",
      "feedback": "Mesurée à son maximum, la douleur avait plus de chances de baisser, quel que soit le traitement."},
     {"label": "Après avoir traité, le praticien palpe et trouve le segment libéré.", "niveau": "Biais de confirmation",
      "feedback": "La palpation de l’après est faite par quelqu’un qui sait ce qu’il vient de faire."},
     {"label": "Il va mieux, donc sa vertèbre était bien déplacée.", "niveau": "L’effet pris pour le mécanisme",
      "feedback": "Un bon résultat ne valide pas le diagnostic : il valide qu’on a fait quelque chose d’utile."},
     {"label": "J’ai manipulé L4-L5 et pas L3-L4 : c’est pour ça que ça a marché.", "niveau": "Spécificité illusoire",
      "feedback": "Les effets ne se limitent pas au segment visé, et ce niveau de précision n’a jamais été montré nécessaire au résultat."},
     {"label": "Il a vu le patient se pencher, il palpe ensuite, et il trouve ce qui colle à son hypothèse.", "niveau": "Biais de confirmation",
      "feedback": "On trouve ce qui est cohérent avec ce qu’on attend : c’est le fonctionnement normal de la perception."}
   ]}$j$::jsonb,
   NULL, 2, 3),

  (v_ch, 'scene', 'Une séance de plus ?',
   'Mme Martin, quatrième séance. L’amélioration se fait attendre.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "martin", "expression": "reflechit", "texte": "Ça fait quatre séances, et franchement, ça ne bouge pas beaucoup. On continue ?"}
       ],
       "choix": [
         {"label": "Encore une ou deux séances, ça finit toujours par venir.", "vers": "continuer"},
         {"label": "On refait votre mouvement test : s’il ne change toujours pas, on arrêtera.", "vers": "tester"},
         {"label": "On avait fixé ensemble, dès la première séance, ce qui compterait comme un échec à cette date. Nous y sommes : on fait le point avec votre médecin.", "vers": "prevu"}
       ]
     },
     "continuer": {
       "repliques": [
         {"personnage": "osteo", "expression": "sourire", "texte": "Patience, encore une ou deux séances."},
         {"personnage": "martin", "expression": "inquiet", "texte": "Vous disiez déjà ça la dernière fois…"}
       ],
       "fin": {"ton": "mal", "titre": "Une séance de plus, par habitude",
               "texte": "Sans critère d’échec posé d’avance, on trouve toujours une raison de continuer une séance de plus."}
     },
     "tester": {
       "repliques": [
         {"personnage": "osteo", "expression": "attention", "texte": "Refaites le mouvement qui vous faisait mal."},
         {"personnage": "martin", "expression": "reflechit", "texte": "Pareil qu’au début, je crois."}
       ],
       "fin": {"ton": "moyen", "titre": "Le bon outil, trop tard",
               "texte": "Le signe comparable dit si la séance a servi. Mais le critère d’échec et la date de réévaluation se décident dès la première séance, pas à la quatrième."}
     },
     "prevu": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "C’était prévu : on avait dit qu’à cette date, sans ce niveau d’amélioration, on ferait le point."},
         {"personnage": "martin", "expression": "soulage", "texte": "Ah oui, c’est vrai. Ça me rassure que ce soit prévu."}
       ],
       "fin": {"ton": "bien", "titre": "Une étape prévue, pas un aveu",
               "texte": "Le critère d’échec fixé d’avance et la date annoncée au patient transforment la réorientation en étape prévue, et protègent des séries qui se prolongent par habitude."}
     }
   }}$j$::jsonb,
   NULL, 3, 4),

  (v_ch, 'vrai_faux', 'Ce que ça ne dit pas',
   'Vrai ou faux ? Ce que ce chapitre dit, et ce qu’il ne dit pas.',
   $j${"statements": [
     {"label": "La thérapie manuelle n’est qu’un placebo.", "correct": false,
      "feedback": "Faux : l’effet de la manipulation et des mobilisations est réel et documenté, du même ordre que celui des autres traitements recommandés."},
     {"label": "L’expérience clinique permet de départager deux traitements.", "correct": false,
      "feedback": "Faux : la régression vers la moyenne et l’histoire naturelle favorisent autant une technique utile qu’une technique inutile."},
     {"label": "L’expérience clinique reste irremplaçable pour conduire un interrogatoire et reconnaître un tableau inhabituel.", "correct": true,
      "feedback": "Vrai, comme pour doser et faire alliance avec un patient."},
     {"label": "Un bon résultat autorise à confirmer l’hypothèse tissulaire devant le patient.", "correct": false,
      "feedback": "Faux : il valide qu’on a fait quelque chose d’utile, pas le diagnostic."}
   ]}$j$::jsonb,
   'C’est une limite de méthode, pas un jugement sur la compétence.',
   4, 5);

  -- Visuels interactifs.
  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"frise","paragraphe":0,"titre":"Pourquoi il va mieux, quoi qu’on fasse","etapes":[
         {"titre":"Il consulte au pic","texte":"Quand ça va mal, pas au hasard."},
         {"titre":"La douleur fluctue","texte":"Mesurée à son maximum, elle a plus de chances de baisser que de monter."},
         {"titre":"L’histoire naturelle","texte":"Franchement favorable sur les premières semaines."},
         {"titre":"Une part importante de l’amélioration","texte":"Acquise avant d’avoir posé les mains.","accent":true,"ton":"attention"}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'La régression vers la moyenne';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Régression » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"comparatif","paragraphe":1,"titre":"Pourquoi les études sont plus sévères que nous",
       "colonnes":["Notre expérience quotidienne","Les études de fiabilité inter-examinateurs"],
       "lignes":[
         {"critere":"L’attente","a":"On palpe après une hypothèse, après avoir vu le patient se pencher, après avoir traité","b":"Elles retirent l’attente partagée"},
         {"critere":"Ce qu’on trouve","a":"Ce qui est cohérent avec ce qu’on attend","b":"L’écart que crée cette attente, mesuré"}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Le biais de confirmation, et la palpation';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Confirmation » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"comparatif","paragraphe":0,"jusqua":1,"remplace":true,"titre":"L’erreur la plus courante : « il va mieux, donc mon explication était juste »",
       "colonnes":["L’effet","Le mécanisme invoqué"],
       "lignes":[
         {"critere":"Ce qui est documenté","a":"La manipulation soulage","b":"Le repositionnement vertébral n’existe pas"},
         {"critere":"Ce que le bon résultat valide","a":"Qu’on a fait quelque chose d’utile, ce qui est déjà bien","b":"Rien : il ne valide pas le diagnostic"}
       ],
       "pied":"Les deux faits coexistent sans difficulté. Un bon résultat n’autorise pas à confirmer l’hypothèse tissulaire devant le patient."}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Confondre l’effet et le mécanisme';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Effet et mécanisme » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":1,"remplace":true,"titre":"La technique tient, ce qu’on en dit change",
       "cartes":[
         {"emoji":"✅","titre":"Raisonnable","texte":"Choisir un étage sur la douleur provoquée."},
         {"emoji":"❌","titre":"Pas soutenu","texte":"Affirmer qu’on a agi sur L4-L5 et pas sur L3-L4. Ce niveau de précision n’a jamais été montré nécessaire au résultat."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'La spécificité illusoire';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Spécificité » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"jusqua":2,"remplace":true,"titre":"Les trois garde-fous",
       "cartes":[
         {"emoji":"🎯","titre":"Le signe comparable","texte":"Avant toute technique, choisir le mouvement ou le test qui reproduit la douleur, et le noter. Le remesurer juste après : c’est le seul moyen de savoir, dans la minute, si ce qu’on vient de faire a servi. Et c’est le patient qui constate, pas vous."},
         {"emoji":"⛔","titre":"Le critère d’échec, fixé d’avance","texte":"Dès la première séance : quel niveau d’amélioration, à quelle échéance. Sans ce critère posé avant, on trouve toujours une raison de continuer une séance de plus."},
         {"emoji":"📅","titre":"La date de réévaluation, annoncée au patient","texte":"Elle fait de la réorientation une étape prévue plutôt qu’un aveu, et protège des séries de séances qui se prolongent par habitude."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Les trois garde-fous';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Garde-fous » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":1,"titre":"L’expérience clinique",
       "cartes":[
         {"emoji":"🤝","titre":"Irremplaçable pour","texte":"Conduire un interrogatoire, reconnaître un tableau inhabituel, doser, faire alliance avec un patient."},
         {"emoji":"⚖️","titre":"Impuissante à","texte":"Départager deux traitements, valider un mécanisme."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Ce que ce chapitre ne dit pas';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Ce qu’il ne dit pas » : % section(s)', v_n; END IF;

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'l’expérience clinique, seule, ne peut pas départager deux traitements', '<mark>l’expérience clinique, seule, ne peut pas départager deux traitements</mark>')
   WHERE chapter_id = v_ch AND title = 'La régression vers la moyenne' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'sans aucune mauvaise foi : c’est le fonctionnement normal de la perception', '<mark>sans aucune mauvaise foi : c’est le fonctionnement normal de la perception</mark>')
   WHERE chapter_id = v_ch AND title = 'Le biais de confirmation, et la palpation' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'les effets ne se limitent pas au segment visé', '<mark>les effets ne se limitent pas au segment visé</mark>')
   WHERE chapter_id = v_ch AND title = 'La spécificité illusoire' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'C’est une limite de méthode, pas un jugement sur la compétence.', '<mark>C’est une limite de méthode, pas un jugement sur la compétence.</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce que ce chapitre ne dit pas' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;
