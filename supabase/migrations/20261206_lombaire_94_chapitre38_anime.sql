-- « Ce que le médecin propose » passe en mode animé (lot 5).
--
-- M. Dupont, Mme Lefèvre et Mme Martin : ouverture « Je dors debout »,
-- vrai-faux « Ce que disent les essais », tri « Quelle intervention ? »,
-- QCM « Après l’infiltration », « Que dites-vous ? » « Ça va me soulager ? ».
-- Visuels : les réponses au patient en cartes, les médicaments et la
-- chirurgie en tableaux, les infiltrations et la prise en charge en cartes,
-- ce qu’on dit et ce qu’on évite comparés.
--
-- Vérifié à la source : PACE (Williams 2014, 1 652 patients), OPAL (Jones
-- 2023), PRECISE (Mathieson 2017), Cochrane d’Oliveira 2020 (25 essais,
-- environ 5 points sur 100 à court terme), Peul 2007, Bailey 2020.
-- Correction : dans l’essai du MRC (Fairbank 2005), l’arthrodèse a fait
-- un peu mieux que la réadaptation sur l’incapacité (4 points d’Oswestry,
-- p = 0,045), un écart minime ; les auteurs ne retrouvent pas de bénéfice
-- net. « N’a pas fait mieux » devient « n’a fait guère mieux ». Rejouable.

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
   WHERE m.slug = 'lombaire' AND c.slug = 'traitements-medicaux';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre traitements-medicaux absent';
  END IF;

  -- Correction : l’essai du MRC sur l’arthrodèse.
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html,
       'elle n’a pas fait mieux qu’un programme de réadaptation intensive associant exercice et approche cognitive, pour un coût et un risque plus élevés.',
       'elle n’a fait guère mieux qu’un programme de réadaptation intensive associant exercice et approche cognitive (un écart d’incapacité minime, à la limite de la significativité), pour un coût et un risque plus élevés.')
   WHERE chapter_id = v_ch AND title = 'La chirurgie'
     AND body_html LIKE '%elle n’a pas fait mieux qu’un programme de réadaptation intensive%';
  IF NOT EXISTS (SELECT 1 FROM public.region_chapter_sections
                  WHERE chapter_id = v_ch AND title = 'La chirurgie'
                    AND body_html LIKE '%elle n’a fait guère mieux qu’un programme de réadaptation intensive%') THEN
    RAISE EXCEPTION 'Correction de l’arthrodèse : texte introuvable';
  END IF;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Pourquoi le thérapeute doit le savoir', 'osteo', 'attention',
       'Je ne modifie jamais un traitement prescrit. J’informe.'),
      ('Les médicaments', 'scientifique', 'presente',
       'Le paracétamol dans la lombalgie aiguë, la prégabaline dans la sciatique : pas mieux que le placebo.'),
      ('Les infiltrations', 'dupont', 'reflechit',
       'Mon médecin parle d’une infiltration pour ma jambe. Ça va tout régler ?'),
      ('La chirurgie', 'lefevre', 'inquiet',
       'Si on m’opère du canal étroit, je n’aurai plus mal au dos ?'),
      ('Ce que cela change pour votre prise en charge', 'osteo', 'debout',
       'Après l’infiltration, c’est le moment d’intensifier l’exercice.'),
      ('En parler avec le patient', 'martin', 'raconte',
       'Et vous, vous en pensez quoi, de mon traitement ?')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 6 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 6', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Je dors debout', 'Ce que disent les essais', 'Quelle intervention ?', 'Après l’infiltration', 'Ça va me soulager ?');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Je dors debout', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "dupont", "expression": "inquiet", "texte": "Mon médecin m’a mis de la prégabaline pour ma sciatique. Depuis, je dors debout, et la jambe fait toujours mal."},
     {"personnage": "osteo", "expression": "attention", "texte": "Les vertiges et la somnolence sont fréquents avec ce médicament. Vous avez bien fait de m’en parler."},
     {"personnage": "dupont", "expression": "reflechit", "texte": "Je l’arrête, alors ?"},
     {"personnage": "osteo", "expression": "debout", "texte": "Ce n’est pas à moi d’en décider, c’est à votre médecin. Je ne modifie jamais un traitement prescrit."},
     {"personnage": "dupont", "expression": "raconte", "texte": "Mais je lui dis quoi ?"},
     {"personnage": "osteo", "expression": "sourire", "texte": "Notez vos questions pour votre prochain rendez-vous. Et moi, je lui écris les faits : somnolence marquée depuis le début du traitement, douleur de jambe inchangée."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'vrai_faux', 'Ce que disent les essais',
   'Vrai ou faux ? Les médicaments de la lombalgie et de la sciatique.',
   $j${"statements": [
     {"label": "Dans la lombalgie aiguë, le paracétamol raccourcit le délai de récupération.", "correct": false,
      "feedback": "Faux : dans l’essai PACE, chez 1 652 patients, le délai de récupération était identique avec ou sans paracétamol."},
     {"label": "Dans l’essai OPAL, un opioïde n’a pas fait mieux que le placebo sur la douleur à six semaines.", "correct": true,
      "feedback": "Vrai, avec plus d’effets indésirables et, à un an, un risque de mésusage un peu plus élevé."},
     {"label": "Dans la sciatique, la prégabaline soulage la douleur de jambe mieux que le placebo.", "correct": false,
      "feedback": "Faux : dans l’essai PRECISE, ni à huit semaines ni à un an, avec près de deux fois plus d’effets indésirables."},
     {"label": "Les anti-inflammatoires ont un effet réel mais faible sur la douleur à court terme.", "correct": true,
      "feedback": "Vrai, au prix d’effets digestifs, rénaux et cardiovasculaires : dose la plus faible, durée la plus courte."},
     {"label": "Un antidépresseur prescrit pour un mal de dos veut dire que le médecin croit le patient déprimé.", "correct": false,
      "feedback": "Faux : certains, comme la duloxétine, sont prescrits pour leur effet sur la douleur. Le savoir permet d’en parler sans malentendu."}
   ]}$j$::jsonb,
   NULL, 1, 1),

  (v_ch, 'tri_drapeaux', 'Quelle intervention ?',
   'Quatre situations. De quelle intervention parle-t-on ?',
   $j${"niveaux": ["Discectomie", "Décompression", "Arthrodèse"], "items": [
     {"label": "Une sciatique par hernie, invalidante depuis six mois : l’intervention fait mieux que la poursuite du traitement conservateur à six mois.", "niveau": "Discectomie",
      "feedback": "Bailey, 2020 : quand la sciatique dure depuis quatre à douze mois et reste invalidante."},
     {"label": "Une intervention qui soulage plus vite, mais qui, faite tôt, ne fait pas mieux à un an.", "niveau": "Discectomie",
      "feedback": "Peul, 2007 : un arbitrage entre vitesse de soulagement et risque opératoire, que le patient fait en connaissant ces chiffres."},
     {"label": "Elle améliore surtout la claudication et la douleur de jambe, nettement moins la lombalgie.", "niveau": "Décompression",
      "feedback": "Le patient doit le savoir avant de voir le chirurgien, pour ne pas en attendre ce qu’elle ne vise pas."},
     {"label": "Elle se discute pour une instabilité vraie, un glissement évolutif ou une déformation, pas pour une lombalgie commune qui dure.", "niveau": "Arthrodèse",
      "feedback": "Face à une réadaptation intensive, elle n’a fait guère mieux, pour un coût et un risque plus élevés."}
   ]}$j$::jsonb,
   NULL, 2, 3),

  (v_ch, 'qcm', 'Après l’infiltration',
   'Votre patient a eu une infiltration épidurale il y a trois jours. Sa douleur de jambe a nettement baissé. Que faites-vous ?',
   $j${"options": [
     {"label": "Lui conseiller de se reposer en attendant que l’effet passe", "correct": false,
      "feedback": "Non : c’est justement la période à exploiter."},
     {"label": "Intensifier l’exercice et la reprise d’activité", "correct": true,
      "feedback": "Oui : c’est ce qui donne un sens à un effet par ailleurs faible et bref."},
     {"label": "Espacer les séances : l’infiltration a réglé le problème", "correct": false,
      "feedback": "Non : son effet est faible et bref. C’est une fenêtre, pas un traitement de fond."}
   ], "multiple": false}$j$::jsonb,
   'Avant une infiltration ou une intervention aussi, on poursuit le travail actif : un patient en meilleure condition et mieux informé récupère dans de meilleures conditions.',
   3, 4),

  (v_ch, 'que_dire', 'Ça va me soulager ?',
   'Mme Martin vient de recevoir une ordonnance pour sa crise aiguë. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "martin", "expression": "reflechit",
     "question": "Mon médecin m’a prescrit un opioïde pour ma crise. Vous pensez que ça va me soulager ?",
     "options": [
       {"label": "Ça ne sert à rien, arrêtez-le.", "correct": false, "expression": "inquiet",
        "reaction": "Mais mon médecin m’a dit de le prendre… Je crois qui, alors ?",
        "feedback": "Vous placez la patiente entre deux soignants. Vous ne modifiez jamais un traitement prescrit."},
       {"label": "Ne vous inquiétez pas, ça va vous soulager.", "correct": false, "expression": "soulage",
        "reaction": "Ah, tant mieux !",
        "feedback": "Rassurant, mais faux : dans l’essai OPAL, un opioïde n’a pas fait mieux que le placebo sur la douleur à six semaines."},
       {"label": "C’est votre médecin qui décide de ce traitement. Ce que je peux vous dire, c’est que dans un grand essai, il n’a pas fait mieux que le placebo à six semaines. Si cela soulève des questions, notez-les pour votre prochain rendez-vous avec lui.", "correct": true, "expression": "reflechit",
        "reaction": "D’accord, je lui en parlerai. Je note.",
        "feedback": "Vous donnez l’information, sans mettre la patiente en position de choisir entre deux soignants, et vous renvoyez la décision à celui qui la porte."}
     ]}$j$::jsonb,
   NULL, 4, 5);

  -- Visuels interactifs.
  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"remplace":true,"titre":"Quand le patient demande votre avis",
       "intro":"Votre patient a un traitement prescrit, ou va en avoir un. Il vous demandera ce que vous en pensez, parce que vous le voyez plus souvent et plus longtemps que son médecin.",
       "cartes":[
         {"emoji":"❌","titre":"Contredire le prescripteur","texte":"Le patient se retrouve entre deux discours."},
         {"emoji":"❌","titre":"Tout cautionner par principe","texte":"Cela revient à ne rien dire."},
         {"emoji":"✅","titre":"Informer, signaler, renvoyer","texte":"Dire ce que les essais ont montré, signaler ce que vous observez, et renvoyer les décisions au prescripteur."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Pourquoi le thérapeute doit le savoir';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Pourquoi le savoir » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"comparatif","paragraphe":0,"jusqua":5,"remplace":true,"titre":"Les médicaments, d’après les essais",
       "colonnes":["Ce que montrent les essais","Le revers"],
       "lignes":[
         {"critere":"Paracétamol, lombalgie aiguë","a":"Pas mieux que le placebo : délai de récupération identique (PACE, 1 652 patients)","b":"Encore souvent la première prescription"},
         {"critere":"Anti-inflammatoires","a":"Un effet réel mais faible sur la douleur, à court terme","b":"Effets digestifs, rénaux et cardiovasculaires : dose efficace la plus faible, durée la plus courte"},
         {"critere":"Opioïdes, lombalgie ou cervicalgie aiguë","a":"Pas mieux que le placebo sur la douleur à six semaines (OPAL)","b":"Plus d’effets indésirables, risque de mésusage un peu plus élevé à un an ; déconseillés par l’OMS dans la lombalgie chronique"},
         {"critere":"Myorelaxants","a":"Un bénéfice incertain","b":"Somnolence, vertiges ; déconseillés par l’OMS dans la lombalgie chronique"},
         {"critere":"Prégabaline et gabapentine, sciatique","a":"Pas mieux que le placebo sur la douleur de jambe, ni à huit semaines ni à un an (PRECISE)","b":"Près de deux fois plus d’effets indésirables, vertiges en tête ; pourtant fréquemment prescrites"},
         {"critere":"Antidépresseurs (duloxétine)","a":"Un effet faible sur la douleur dans la lombalgie chronique","b":"Une place qui varie selon les recommandations"}
       ],
       "pied":"Un antidépresseur prescrit pour la douleur : le savoir permet d’en parler sans que le patient comprenne qu’on le croit déprimé."}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Les médicaments';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Médicaments » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"jusqua":1,"remplace":true,"titre":"Les infiltrations",
       "cartes":[
         {"emoji":"💉","titre":"Épidurale de corticoïdes, dans la radiculalgie","texte":"La revue Cochrane d’Oliveira (2020), vingt-cinq essais contre placebo : environ cinq points sur cent sur la douleur de jambe et l’incapacité, à court terme seulement. Une option pour passer un cap très douloureux, pas un traitement de fond."},
         {"emoji":"📡","titre":"Radiofréquence des articulaires, dans la lombalgie chronique","texte":"Dans les essais MINT, ajoutée à l’exercice, pas d’amélioration cliniquement pertinente par rapport à l’exercice seul. Certaines équipes la proposent chez des patients sélectionnés par un double bloc diagnostique."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Les infiltrations';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Infiltrations » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"comparatif","paragraphe":0,"jusqua":2,"remplace":true,"titre":"Ce que la chirurgie apporte, et ce qu’elle n’apporte pas",
       "colonnes":["Ce qu’elle apporte","Ce qu’elle n’apporte pas"],
       "lignes":[
         {"critere":"Discectomie, sciatique par hernie","a":"Un soulagement plus rapide. Quand la sciatique dure depuis quatre à douze mois et reste invalidante, mieux que le conservateur à six mois (Bailey, 2020)","b":"Opérée tôt, après six à douze semaines, pas mieux à un an (Peul, 2007)"},
         {"critere":"Décompression, sténose","a":"Surtout la claudication et la douleur de jambe","b":"Nettement moins la lombalgie"},
         {"critere":"Arthrodèse, lombalgie commune","a":"Guère mieux qu’une réadaptation intensive associant exercice et approche cognitive (essai du MRC)","b":"Un coût et un risque plus élevés"}
       ],
       "pied":"La discectomie est un arbitrage entre vitesse de soulagement et risque opératoire, que le patient doit pouvoir faire en connaissant ces chiffres. L’arthrodèse se discute pour des indications précises : instabilité vraie, glissement évolutif, déformation."}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'La chirurgie';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Chirurgie » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"jusqua":3,"remplace":true,"titre":"Autour du geste médical",
       "cartes":[
         {"emoji":"🏋️","titre":"Avant une infiltration ou une intervention","texte":"Poursuivre le travail actif. Mieux préparé et mieux informé, le patient récupère dans de meilleures conditions, et certains n’en auront finalement plus besoin."},
         {"emoji":"💉","titre":"Après une infiltration","texte":"La période où la douleur baisse est le moment d’intensifier l’exercice et la reprise d’activité, pas de se reposer en attendant que l’effet passe."},
         {"emoji":"🩹","titre":"Après une discectomie","texte":"Suivre le protocole du chirurgien. Pas de longues restrictions : une rééducation active débutée dans les semaines qui suivent améliore la fonction plus vite que l’absence de rééducation."},
         {"emoji":"🔩","titre":"Après une arthrodèse","texte":"Pas de technique à haute vélocité sur les segments fusionnés : le travail porte sur les segments adjacents, les hanches et la progression fonctionnelle."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Ce que cela change pour votre prise en charge';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Prise en charge » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"comparatif","paragraphe":0,"jusqua":2,"remplace":true,"titre":"Ce qu’on dit, ce qu’on évite",
       "colonnes":["Ce qu’on dit","Ce qu’on évite"],
       "lignes":[
         {"critere":"Au patient","a":"« C’est votre médecin qui décide de ce traitement. Ce que je peux vous dire, c’est ce qu’on en attend d’après les études : … Si cela soulève des questions, notez-les pour votre prochain rendez-vous avec lui. »","b":"« Ça ne sert à rien, arrêtez-le. » Mais aussi « ne vous inquiétez pas, ça va vous soulager » quand les essais disent le contraire."},
         {"critere":"Au prescripteur","a":"Des faits : « somnolence marquée depuis l’introduction de la prégabaline, douleur de jambe inchangée à cinq semaines »","b":"Tirer la conclusion à sa place"}
       ],
       "pied":"L’information est donnée, le patient n’a pas à choisir entre deux soignants, et la décision revient à celui qui la porte."}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'En parler avec le patient';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « En parler » : % section(s)', v_n; END IF;

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Vous informez, vous signalez ce que vous observez, et vous renvoyez les décisions au prescripteur.', '<mark>Vous informez, vous signalez ce que vous observez, et vous renvoyez les décisions au prescripteur.</mark>')
   WHERE chapter_id = v_ch AND title = 'Pourquoi le thérapeute doit le savoir' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Les signaler au patient et lui conseiller d’en parler à son prescripteur fait partie de votre rôle.', '<mark>Les signaler au patient et lui conseiller d’en parler à son prescripteur fait partie de votre rôle.</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce que cela change pour votre prise en charge' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;
