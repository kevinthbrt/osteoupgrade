-- Vingt-sixième chapitre mis en scène : « Thérapie manuelle lombaire »
-- (slug therapie-manuelle), partie « Traiter ». Voir docs/PARCOURS_ANIMES.md.
--
-- Le chapitre avait un QCM (« Ce que le NICE recommande aujourd'hui »),
-- placé désormais après la section sur la littérature. Un personnage par
-- section ; ouverture « Ça a craqué » avec Mme Martin ; « Que dites-vous ? »
-- « Remise en place » ; histoire à choix « À mon âge » avec Mme Lefèvre ;
-- QCM « Le SNAG fait mal » ; tri final « Haute vélocité ? ». La règle de
-- Flynn s'affiche dans sa section. Visuels : les deux lectures fausses en
-- cartes, le discours défendable et celui qui ne l'est pas, la règle de
-- Flynn à cocher, haute et basse vélocité comparées, le SNAG en frise.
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
   WHERE m.slug = 'lombaire' AND c.slug = 'therapie-manuelle';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre therapie-manuelle absent';
  END IF;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Ce que dit la littérature', 'scientifique', 'presente',
       'Un effet du même ordre que les autres traitements recommandés. Ni plus, ni moins.'),
      ('Comment ça agit, et ce qu’il faut cesser de dire', 'martin', 'raconte',
       'La dernière fois, ça a fait crac : ma vertèbre est revenue en place !'),
      ('À qui proposer une manipulation', 'thomas', 'douleur',
       'C’est arrivé il y a dix jours, en portant des cartons. Ça reste dans le bas du dos.'),
      ('Haute vélocité ou basse vélocité', 'lefevre', 'reflechit',
       'À mon âge, vous allez me faire craquer, vous aussi ?'),
      ('Les mobilisations avec mouvement de Mulligan', 'dupont', 'soulage',
       'Tiens… Comme ça, je me penche sans avoir mal.'),
      ('Sécurité et contre-indications', 'osteo', 'attention',
       'Avant toute haute vélocité, je vérifie ce qui l’interdit.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 6 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 6', v_n;
  END IF;

  -- La règle de Flynn s'affiche dans sa section.
  UPDATE public.region_chapter_clusters SET section_index = 2 WHERE chapter_id = v_ch;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Cluster de Flynn : % trouvé(s) sur 1', v_n;
  END IF;

  -- Le QCM existant passe après la section sur la littérature.
  UPDATE public.region_chapter_activities
     SET order_index = 1, after_section = 0
   WHERE chapter_id = v_ch AND title = 'Ce que le NICE recommande aujourd’hui';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'QCM existant : % trouvé(s) sur 1', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Ça a craqué', 'Remise en place', 'À mon âge', 'Le SNAG fait mal', 'Haute vélocité ?');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Ça a craqué', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "martin", "expression": "raconte", "texte": "La dernière fois, ça a craqué fort. J’ai senti ma vertèbre revenir en place."},
     {"personnage": "osteo", "expression": "attention", "texte": "Ce bruit ne dit pas si la séance a marché. Et rien ne s’est déplacé : la manipulation calme la douleur et redonne du mouvement."},
     {"personnage": "martin", "expression": "reflechit", "texte": "Alors comment on sait que ça a marché, si ce n’est pas le crac ?"},
     {"personnage": "osteo", "expression": "debout", "texte": "Avant, je vous demande le mouvement qui vous fait mal. Juste après, je vous le redemande."},
     {"personnage": "martin", "expression": "soulage", "texte": "Et si c’est mieux, on continue ?"},
     {"personnage": "osteo", "expression": "sourire", "texte": "Exactement. Et si ce n’est pas mieux, on change. C’est ce mouvement qui décide, pas le bruit."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'que_dire', 'Remise en place',
   'Mme Martin revient pour une nouvelle séance. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "martin", "expression": "raconte",
     "question": "Vous me la remettez en place, ma vertèbre, comme la dernière fois ?",
     "options": [
       {"label": "Oui, elle était sortie. Je la remets, et vous revenez dès qu’elle ressort.", "correct": false, "expression": "inquiet",
        "reaction": "Elle ressort souvent, alors ? Je vais devoir venir tout le temps…",
        "feedback": "Les déplacements vertébraux corrigés durablement ne sont pas documentés, et ce discours crée une dépendance au geste."},
       {"label": "Je vais redonner de la mobilité à ce segment et calmer la douleur. Rien n’est déplacé : on vérifiera tout de suite le mouvement qui vous gêne.", "correct": true, "expression": "soulage",
        "reaction": "D’accord. Et on regarde juste après si je me penche mieux.",
        "feedback": "Un discours défendable, fondé sur les mécanismes documentés, et la réévaluation immédiate qui décide de la suite."},
       {"label": "Si ça ne craque pas cette fois, on recommencera jusqu’à ce que ça craque.", "correct": false, "expression": "reflechit",
        "reaction": "Ah, il faut que ça craque pour que ça marche ?",
        "feedback": "La cavitation ne prédit pas le résultat clinique. C’est la réévaluation du signe comparable qui compte."}
     ]}$j$::jsonb,
   NULL, 2, 1),

  (v_ch, 'scene', 'À mon âge',
   'Mme Lefèvre, 78 ans, ostéoporose connue, une lombalgie mécanique sans drapeau rouge. Elle appréhende la séance.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "lefevre", "expression": "inquiet", "texte": "À mon âge, vous allez me faire craquer, vous aussi ? Ça me fait un peu peur."}
       ],
       "choix": [
         {"label": "Une petite manipulation rapide, vous ne sentirez presque rien.", "vers": "hv"},
         {"label": "Pas de craquement : des mobilisations douces, que je dose selon votre réaction, et on vérifie aussitôt le mouvement qui vous gêne.", "vers": "bv"},
         {"label": "À votre âge, je préfère ne pas vous toucher du tout.", "vers": "rien"}
       ]
     },
     "hv": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Détendez-vous, ce sera très rapide."},
         {"personnage": "lefevre", "expression": "douleur", "texte": "Attendez, attendez… Avec mes os fragiles ?"}
       ],
       "fin": {"ton": "mal", "titre": "Le mauvais choix",
               "texte": "Sujet âgé, ostéoporose, appréhension marquée : trois raisons de choisir la basse vélocité. Une ostéoporose sévère est même une contre-indication absolue à la haute vélocité."}
     },
     "bv": {
       "repliques": [
         {"personnage": "osteo", "expression": "sourire", "texte": "On y va doucement. Dites-moi ce que vous sentez."},
         {"personnage": "lefevre", "expression": "soulage", "texte": "Ça, c’est agréable. Et je me penche mieux, on dirait."}
       ],
       "fin": {"ton": "bien", "titre": "La basse vélocité, dosée",
               "texte": "Basse vélocité chez le sujet âgé ou ostéoporotique, et en cas d’appréhension : elle permet de doser finement la réponse. La réévaluation immédiate décide de la suite."}
     },
     "rien": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Je préfère éviter, on ne sait jamais."},
         {"personnage": "lefevre", "expression": "reflechit", "texte": "Alors je suis venue pour rien ?"}
       ],
       "fin": {"ton": "moyen", "titre": "Trop prudent",
               "texte": "L’âge et l’ostéoporose écartent la haute vélocité, pas la thérapie manuelle : la basse vélocité reste indiquée."}
     }
   }}$j$::jsonb,
   NULL, 3, 3),

  (v_ch, 'qcm', 'Le SNAG fait mal',
   'Vous appliquez un SNAG lombaire en flexion chez M. Dupont. Le mouvement reste douloureux. Que faites-vous ?',
   $j${"multiple": false, "options": [
     {"label": "Je continue : il faut laisser à la technique le temps de travailler.", "correct": false,
      "feedback": "Non : la méthode ne laisse aucune place à cet espoir. La technique doit rendre le mouvement indolore immédiatement."},
     {"label": "Je change le niveau, la direction ou l’intensité du glissement, et j’abandonne si rien ne rend le mouvement indolore.", "correct": true,
      "feedback": "Oui, c’est la règle : indolore tout de suite, sinon on ajuste, ou on abandonne."},
     {"label": "Je demande au patient de faire le mouvement plus vite, pour passer la douleur.", "correct": false,
      "feedback": "Non : le mouvement doit être indolore, pas forcé à travers la douleur."}
   ]}$j$::jsonb,
   'L’indolorité immédiate est la règle du SNAG : elle rend la méthode pédagogique, parce qu’elle décide tout de suite.',
   4, 4),

  (v_ch, 'tri_drapeaux', 'Haute vélocité ?',
   'Sept patients, une lombalgie. La haute vélocité est-elle possible ?',
   $j${"niveaux": ["Contre-indiquée", "Prudence : basse vélocité", "Possible"], "items": [
     {"label": "Homme de 68 ans, anévrisme aortique connu.", "niveau": "Contre-indiquée",
      "feedback": "Un anévrisme aortique connu est une contre-indication absolue à la haute vélocité lombaire."},
     {"label": "Femme de 32 ans, enceinte de six mois.", "niveau": "Prudence : basse vélocité",
      "feedback": "La grossesse appelle la prudence et la préférence pour la basse vélocité."},
     {"label": "Homme de 35 ans, épisode de huit jours, segment hypomobile douloureux, peu irritable, aucune contre-indication.", "niveau": "Possible",
      "feedback": "Le profil de la haute vélocité : peu irritable, segment hypomobile douloureux, épisode récent, sans contre-indication."},
     {"label": "Femme de 60 ans sous anticoagulant, INR très instable.", "niveau": "Contre-indiquée",
      "feedback": "Une anticoagulation mal équilibrée avec risque hémorragique contre-indique la haute vélocité."},
     {"label": "Homme de 45 ans, radiculalgie aiguë très irritable.", "niveau": "Prudence : basse vélocité",
      "feedback": "Très irritable : prudence, basse vélocité."},
     {"label": "Femme de 50 ans, première séance, réactivité inconnue, très appréhensive.", "niveau": "Prudence : basse vélocité",
      "feedback": "Première séance chez un patient dont on ne connaît pas la réactivité, et appréhension marquée : basse vélocité."},
     {"label": "Homme de 55 ans, faiblesse du releveur du pied qui s’aggrave depuis une semaine.", "niveau": "Contre-indiquée",
      "feedback": "Un déficit neurologique progressif est une contre-indication absolue, et un motif d’avis médical."}
   ]}$j$::jsonb,
   'Contre-indication absolue, prudence, ou feu vert : à trancher avant chaque geste à haute vélocité, et pas seulement à la première séance.',
   5, 5);

  -- Visuels interactifs.
  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":1,"remplace":true,"titre":"Deux lectures, deux erreurs",
       "intro":"Deux lectures sont possibles, et les deux sont fausses.",
       "cartes":[
         {"emoji":"👎","titre":"« Ça ne marche pas »","texte":"Non : l’effet existe, et il est du même ordre que celui des interventions recommandées."},
         {"emoji":"🏆","titre":"« C’est le meilleur traitement »","texte":"Non plus : rien ne le démontre supérieur à l’exercice ou aux autres approches."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Ce que dit la littérature';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « La littérature » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"comparatif","paragraphe":1,"remplace":true,"titre":"Ce qu’on dit au patient",
       "colonnes":["Défendable","Pas défendable"],
       "lignes":[
         {"critere":"La phrase","a":"« Je vais redonner de la mobilité à ce segment et calmer la douleur. »","b":"« Votre vertèbre était déplacée, je l’ai remise. »"},
         {"critere":"Sur quoi elle repose","a":"Des mécanismes documentés : modulation de la douleur, excitabilité motrice, seuil de pression douloureux, contexte et attente","b":"Un déplacement vertébral corrigé durablement, qui n’est pas documenté, et qui crée une dépendance au geste"}
       ],
       "pied":"La cavitation, ce bruit auquel on accorde tant d’importance, ne prédit pas le résultat clinique."}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Comment ça agit, et ce qu’il faut cesser de dire';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Comment ça agit » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"compteur","paragraphe":0,"titre":"La règle de Flynn",
       "intro":"Cochez ce que présente votre patient.",
       "items":[
         {"label":"Épisode récent, de moins de seize jours"},
         {"label":"Pas de symptôme sous le genou"},
         {"label":"Faibles croyances d’évitement liées au travail"},
         {"label":"Au moins un segment hypomobile"},
         {"label":"Au moins une hanche à plus de 35 degrés de rotation interne"}
       ],
       "paliers":[
         {"min":0,"texte":"Moins de quatre items : la règle ne désigne pas ce patient."},
         {"min":4,"ton":"calme","texte":"Quatre items sur cinq : l’amélioration rapide est la plus probable. La règle hiérarchise une première intention, elle ne garantit pas un résultat."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'À qui proposer une manipulation';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Flynn » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"comparatif","paragraphe":0,"remplace":true,"titre":"Basse ou haute vélocité ?",
       "colonnes":["Basse vélocité","Haute vélocité"],
       "lignes":[
         {"critere":"Irritabilité","a":"Élevée","b":"Faible"},
         {"critere":"Le patient","a":"Âgé ou ostéoporotique, ou très appréhensif","b":"Épisode récent, sans contre-indication"},
         {"critere":"Le segment","a":"Porteur d’un spondylolisthésis, ou quand on veut doser finement la réponse","b":"Hypomobile et douloureux"}
       ],
       "pied":"Aucune supériorité nette de l’une sur l’autre n’est établie dans la lombalgie : le choix se fait sur ces critères cliniques."}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Haute vélocité ou basse vélocité';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Vélocité » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"frise","paragraphe":0,"remplace":true,"titre":"Le SNAG lombaire","etapes":[
       {"titre":"Un glissement accessoire soutenu","texte":"Sur l’apophyse épineuse ou transverse."},
       {"titre":"Le patient fait le mouvement douloureux","texte":"Activement, pendant que le glissement est maintenu."},
       {"titre":"Indolore immédiatement ?","texte":"Sinon : changer le niveau, la direction ou l’intensité, ou abandonner.","accent":true}
     ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Les mobilisations avec mouvement de Mulligan';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « SNAG » : % section(s)', v_n; END IF;

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'conclut à un effet de la thérapie manipulative comparable à celui des autres traitements recommandés', 'conclut à <mark>un effet de la thérapie manipulative comparable à celui des autres traitements recommandés</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce que dit la littérature' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'ne prédit pas le résultat clinique', '<mark>ne prédit pas le résultat clinique</mark>'), 'et crée une dépendance au geste', '<mark>et crée une dépendance au geste</mark>')
   WHERE chapter_id = v_ch AND title = 'Comment ça agit, et ce qu’il faut cesser de dire' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'Quatre items sur cinq', '<span class="chiffre">Quatre items sur cinq</span>'), 'La règle sert à hiérarchiser une première intention, pas à garantir un résultat.', '<mark>La règle sert à hiérarchiser une première intention, pas à garantir un résultat.</mark>')
   WHERE chapter_id = v_ch AND title = 'À qui proposer une manipulation' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'la réévaluation immédiate du signe comparable décide de la suite', '<mark>la réévaluation immédiate du signe comparable décide de la suite</mark>')
   WHERE chapter_id = v_ch AND title = 'Haute vélocité ou basse vélocité' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'la technique doit rendre le mouvement indolore immédiatement', '<mark>la technique doit rendre le mouvement indolore immédiatement</mark>')
   WHERE chapter_id = v_ch AND title = 'Les mobilisations avec mouvement de Mulligan' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Contre-indications absolues à la haute vélocité lombaire', '<span class="alerte">Contre-indications absolues à la haute vélocité lombaire</span>')
   WHERE chapter_id = v_ch AND title = 'Sécurité et contre-indications' AND body_html NOT LIKE '%alerte%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;
