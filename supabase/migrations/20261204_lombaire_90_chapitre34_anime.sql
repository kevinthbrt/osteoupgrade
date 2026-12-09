-- « Le travail : maintenir et reprendre » passe en mode animé (lot 4).
--
-- Mme Martin, secrétaire en arrêt, et Thomas : ouverture « Un mois
-- d’arrêt », « Que dites-vous ? » « Mon travail m’abîme », tri « Quel
-- dispositif ? », vrai-faux « Ce qui prévient ». Visuels : rester ou
-- s’arrêter comparés, les trois gestes du thérapeute, les dispositifs et la
-- prévention en cartes.
--
-- Vérifié à la source (code du travail, R. 4624-29 et R. 4624-31, version
-- de juin 2026) : visite de préreprise possible après plus de 30 jours
-- d’arrêt ; visite de reprise obligatoire après au moins 60 jours pour une
-- maladie ou un accident non professionnel, au moins 30 jours pour un
-- accident du travail. Rejouable.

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
   WHERE m.slug = 'lombaire' AND c.slug = 'travail';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre travail absent';
  END IF;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Le travail fait partie du traitement', 'martin', 'inquiet',
       'Un mois d’arrêt. Plus j’attends, plus j’ai peur d’y retourner.'),
      ('Ce que vous pouvez faire', 'thomas', 'raconte',
       'Mon travail m’abîme le dos, j’en suis sûr.'),
      ('Les dispositifs en France', 'osteo', 'attention',
       'Plus de 30 jours d’arrêt : pensez à la visite de pré-reprise.'),
      ('Ce qui ne prévient pas', 'scientifique', 'presente',
       'L’exercice prévient. La ceinture et le cours de gestes et postures, non.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 4 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 4', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Un mois d’arrêt', 'Mon travail m’abîme', 'Quel dispositif ?', 'Ce qui prévient');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Un mois d’arrêt', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "martin", "expression": "inquiet", "texte": "Ça fait un mois que je suis en arrêt. Le dos va mieux, mais l’idée de retourner au bureau me noue le ventre."},
     {"personnage": "osteo", "expression": "attention", "texte": "Plus un arrêt se prolonge, plus le retour est difficile. Le travail fait partie de votre traitement."},
     {"personnage": "martin", "expression": "reflechit", "texte": "Mais huit heures assise, je ne tiendrai pas."},
     {"personnage": "osteo", "expression": "sourire", "texte": "Alors on prépare un retour adapté. Après plus de trente jours d’arrêt, vous pouvez demander une visite de pré-reprise au médecin du travail."},
     {"personnage": "martin", "expression": "raconte", "texte": "Je ne savais même pas que ça existait."},
     {"personnage": "osteo", "expression": "debout", "texte": "C’est le moment de préparer un aménagement de poste, avant la reprise. Et j’écris à votre médecin ce que vous pouvez faire aujourd’hui."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'que_dire', 'Mon travail m’abîme',
   'Thomas est en arrêt depuis trois semaines. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "thomas", "expression": "inquiet",
     "question": "Mon travail m’abîme le dos. Si je reprends, je vais tout aggraver.",
     "options": [
       {"label": "Vous avez raison, mieux vaut prolonger l’arrêt jusqu’à ne plus avoir mal.", "correct": false, "expression": "reflechit",
        "reaction": "Encore un mois, alors…",
        "feedback": "Un arrêt qui se prolonge est l’un des facteurs les plus liés au passage à la chronicité. Et cette croyance est un drapeau bleu, qui pèse sur la reprise."},
       {"label": "On ne reprend pas tout d’un coup. On se fixe un objectif : tel poste, telle tâche, dans tel délai, peut-être à temps partiel. J’écris à votre médecin, et vous pouvez contacter le médecin du travail.", "correct": true, "expression": "soulage",
        "reaction": "Un objectif précis, et pas tout d’un coup… D’accord.",
        "feedback": "Interroger, fixer des objectifs de travail, écrire : les trois gestes à la portée du thérapeute. Le contact avec le médecin du travail débloque souvent la situation."},
       {"label": "Il faudrait peut-être penser à changer de métier.", "correct": false, "expression": "inquiet",
        "reaction": "Changer de métier ? Alors c’est si grave que ça ?",
        "feedback": "Cela confirme la croyance que le travail abîme le dos, au lieu d’explorer un aménagement."}
     ]}$j$::jsonb,
   NULL, 1, 1),

  (v_ch, 'tri_drapeaux', 'Quel dispositif ?',
   'Quatre situations. Quel dispositif ?',
   $j${"niveaux": ["Visite de pré-reprise", "Visite de reprise obligatoire", "Temps partiel thérapeutique"], "items": [
     {"label": "En arrêt depuis 35 jours, le retour se rapproche : il faut préparer un aménagement de poste avant de reprendre.", "niveau": "Visite de pré-reprise",
      "feedback": "Possible pour tout arrêt de plus de 30 jours, à la demande du salarié, de son médecin traitant ou du médecin du travail. Trop peu utilisée."},
     {"label": "Reprise après 65 jours d’arrêt pour une lombalgie non professionnelle.", "niveau": "Visite de reprise obligatoire",
      "feedback": "Obligatoire après un arrêt d’au moins 60 jours pour une maladie ou un accident non professionnel."},
     {"label": "Reprise après 40 jours d’arrêt pour un accident du travail.", "niveau": "Visite de reprise obligatoire",
      "feedback": "Obligatoire après au moins 30 jours d’arrêt pour un accident du travail."},
     {"label": "Le patient veut reprendre progressivement, quelques heures par jour, sur prescription de son médecin traitant.", "niveau": "Temps partiel thérapeutique",
      "feedback": "Prescrit par le médecin traitant, il permet une reprise progressive."}
   ]}$j$::jsonb,
   'Ces règles évoluent : vérifier leur version à jour avant de les citer à un patient. La convention collective peut prévoir des seuils plus favorables.',
   2, 2),

  (v_ch, 'vrai_faux', 'Ce qui prévient',
   'Vrai ou faux ? La prévention au travail.',
   $j${"statements": [
     {"label": "Une ceinture lombaire au travail prévient la lombalgie.", "correct": false,
      "feedback": "Faux : les ceintures n’ont pas d’effet."},
     {"label": "La formation aux gestes et postures réduit l’incidence de la lombalgie.", "correct": false,
      "feedback": "Faux, même si elle reste très répandue en entreprise."},
     {"label": "L’exercice réduit le risque d’épisode de lombalgie et d’arrêt de travail.", "correct": true,
      "feedback": "Vrai, seul ou associé à l’éducation."},
     {"label": "Des semelles adaptées réduisent le risque de lombalgie.", "correct": false,
      "feedback": "Faux : pas d’effet."}
   ]}$j$::jsonb,
   'Une prévention qui marche en entreprise ressemble davantage à de l’activité physique régulière qu’à un cours sur la bonne façon de soulever un carton.',
   3, 3);

  -- Visuels interactifs.
  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"comparatif","paragraphe":0,"remplace":true,"titre":"Rester, ou s’arrêter longtemps",
       "colonnes":["Rester au travail, ou y retourner tôt","Un arrêt qui se prolonge"],
       "lignes":[
         {"critere":"L’effet","a":"Améliore la récupération, avec un aménagement temporaire si nécessaire","b":"L’un des facteurs les plus liés au passage à la chronicité"},
         {"critere":"La suite","a":"Le maintien dans l’emploi, que la HAS recommande de favoriser dès la première consultation","b":"Plus il dure, plus le retour est difficile"}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Le travail fait partie du traitement';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Le travail » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"jusqua":2,"remplace":true,"titre":"Trois gestes à votre portée",
       "cartes":[
         {"emoji":"❓","titre":"Interroger sur le travail","texte":"Les tâches réelles, les postures et les charges, la possibilité d’aménager, la relation avec l’employeur, et ce que le patient croit du lien entre son travail et son dos. « Mon travail m’abîme le dos » est un drapeau bleu."},
         {"emoji":"🎯","titre":"Fixer des objectifs de travail","texte":"Dès la première séance : reprendre tel poste, telle tâche, dans tel délai, éventuellement à temps partiel."},
         {"emoji":"✉️","titre":"Écrire","texte":"Au médecin traitant : les capacités actuelles, ce qui reste difficile, un aménagement réaliste. Et suggérer au patient de contacter le médecin du travail."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Ce que vous pouvez faire';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Ce que vous pouvez faire » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"jusqua":2,"remplace":true,"titre":"Les dispositifs en France",
       "cartes":[
         {"emoji":"🗓️","titre":"La visite de pré-reprise","texte":"Possible pour tout arrêt de plus de 30 jours, à la demande du salarié, de son médecin traitant ou du médecin du travail. Le moment de préparer un aménagement de poste avant la reprise ; elle est trop peu utilisée."},
         {"emoji":"✅","titre":"La visite de reprise","texte":"Obligatoire après un arrêt d’au moins 60 jours pour une maladie ou un accident non professionnel (depuis la réforme du 31 mars 2022), et d’au moins 30 jours pour un accident du travail."},
         {"emoji":"⏱️","titre":"Le temps partiel thérapeutique","texte":"Prescrit par le médecin traitant, il permet une reprise progressive."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Les dispositifs en France';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Dispositifs » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"remplace":true,"titre":"Ce qui prévient, ce qui ne prévient pas",
       "cartes":[
         {"emoji":"✅","titre":"L’exercice","texte":"Seul ou associé à l’éducation, il réduit le risque d’épisode de lombalgie et d’arrêt de travail."},
         {"emoji":"❌","titre":"Ceintures, semelles, éducation seule","texte":"Pas d’effet."},
         {"emoji":"📦","titre":"La formation aux gestes et postures","texte":"Encore très répandue en entreprise, elle ne réduit pas l’incidence de la lombalgie."},
         {"emoji":"🏢","titre":"En entreprise","texte":"Une prévention qui marche ressemble davantage à de l’activité physique régulière qu’à un cours sur la bonne façon de soulever un carton."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Ce qui ne prévient pas';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Prévention » : % section(s)', v_n; END IF;

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'un arrêt qui se prolonge est l’un des facteurs les plus liés au passage à la chronicité', '<mark>un arrêt qui se prolonge est l’un des facteurs les plus liés au passage à la chronicité</mark>')
   WHERE chapter_id = v_ch AND title = 'Le travail fait partie du traitement' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Suggérer au patient de contacter le médecin du travail est souvent l’étape qui débloque la situation.', '<mark>Suggérer au patient de contacter le médecin du travail est souvent l’étape qui débloque la situation.</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce que vous pouvez faire' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(replace(body_html, 'tout arrêt de plus de 30 jours', 'tout arrêt de <span class="chiffre">plus de 30 jours</span>'), 'd’au moins 60 jours', 'd’<span class="chiffre">au moins 60 jours</span>'), 'd’au moins 30 jours', 'd’<span class="chiffre">au moins 30 jours</span>'), 'elle est trop peu utilisée', '<mark>elle est trop peu utilisée</mark>')
   WHERE chapter_id = v_ch AND title = 'Les dispositifs en France' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'ne réduit pas l’incidence de la lombalgie', '<mark>ne réduit pas l’incidence de la lombalgie</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qui ne prévient pas' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;
