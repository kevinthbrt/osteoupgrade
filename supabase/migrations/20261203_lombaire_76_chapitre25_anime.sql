-- Vingt-cinquième chapitre mis en scène : « Ce que recommandent réellement
-- les guidelines » (slug principes-traitement), partie « Traiter ». Voir
-- docs/PARCOURS_ANIMES.md.
--
-- Le chapitre avait un vrai-faux (« Ce que recommandent les instances »),
-- placé désormais après la section sur la HAS. Un personnage par section ;
-- ouverture « Trois jours au lit » avec Mme Martin ; tri « Recommandé ou
-- non ? » ; « Que dites-vous ? » « La meilleure technique » avec Thomas ;
-- histoire à choix « Une bonne traction » avec M. Dupont. Visuels : le socle
-- commun en cartes, le NICE et l'OMS comparés, la trajectoire de la HAS en
-- frise.
--
-- Correction : le point clé disait que le repos au lit « aggrave
-- l'évolution », le texte qu'il « ralentit la récupération » : aligné sur le
-- texte. Mise en évidence du texte, avec vérification que le texte lu ne
-- change pas. Rejouable.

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
   WHERE m.slug = 'lombaire' AND c.slug = 'principes-traitement';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre principes-traitement absent';
  END IF;

  UPDATE public.region_chapters
     SET anime = true,
         key_points = to_jsonb(ARRAY[
           'Socle commun : rester actif, éducation, exercice, thérapie manuelle en appoint, et pas d’imagerie en l’absence de drapeau rouge.',
           'Le repos au lit est déconseillé : il ralentit la récupération.',
           'Tous les traitements efficaces ont des effets modestes et comparables : le choix se fait sur le patient, pas sur la supériorité d’une technique.',
           'La thérapie manuelle est recommandée comme composante d’un traitement incluant l’exercice, pas comme traitement isolé.'
         ])
   WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Le socle commun', 'osteo', 'sourire',
       'Rassurer, garder actif, faire bouger, adapter au risque : tout part de là.'),
      ('Ce qui n’est plus recommandé', 'martin', 'reflechit',
       'Ma voisine est restée couchée une semaine. Elle dit que ça l’a sauvée.'),
      ('Ce qui est recommandé, et à quel niveau', 'scientifique', 'presente',
       'La thérapie manuelle est recommandée. Lisez bien à quelle condition.'),
      ('Ce que « effet modeste » veut dire en consultation', 'thomas', 'reflechit',
       'Quinze points sur cent, au mieux ? Ce n’est pas énorme.'),
      ('Répondre à un patient qui demande un traitement déconseillé', 'dupont', 'raconte',
       'Vous ne me faites même pas faire une radio ?'),
      ('Quand deux instances ne disent plus la même chose', 'scientifique', 'presente',
       'Le 29 juillet 2026, le NICE a retiré deux recommandations.'),
      ('Ce que dit la HAS, et ce qu’elle ajoute', 'osteo', 'attention',
       'Neuf fois sur dix, ça s’arrange en moins de quatre à six semaines.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 7 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 7', v_n;
  END IF;

  -- Le vrai-faux existant passe après la section sur la HAS.
  UPDATE public.region_chapter_activities
     SET order_index = 4, after_section = 26
   WHERE chapter_id = v_ch AND title = 'Ce que recommandent les instances';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Vrai-faux existant : % trouvé(s) sur 1', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Trois jours au lit', 'Recommandé ou non ?', 'La meilleure technique', 'Une bonne traction');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Trois jours au lit', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "martin", "expression": "douleur", "texte": "Je suis restée trois jours au lit, comme on me l’a conseillé. Et c’est pire."},
     {"personnage": "osteo", "expression": "attention", "texte": "Le repos au lit ralentit la récupération. Ce qui aide, c’est de reprendre vos activités, progressivement, sans attendre de ne plus avoir mal du tout."},
     {"personnage": "martin", "expression": "inquiet", "texte": "Même avec la douleur ? Je ne vais pas aggraver quelque chose ?"},
     {"personnage": "osteo", "expression": "sourire", "texte": "Dans neuf cas sur dix environ, ça s’arrange en moins de quatre à six semaines. Bouger fait partie du traitement."},
     {"personnage": "martin", "expression": "reflechit", "texte": "Et vous, vous allez me faire quoi, alors ?"},
     {"personnage": "osteo", "expression": "debout", "texte": "Un peu de manuel, oui. Mais avec des exercices : c’est ensemble qu’ils sont recommandés."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'tri_drapeaux', 'Recommandé ou non ?',
   'Huit propositions pour une lombalgie commune. Que disent les recommandations ?',
   $j${"niveaux": ["Recommandé", "Non recommandé"], "items": [
     {"label": "Un programme d’exercice adapté aux préférences du patient.", "niveau": "Recommandé",
      "feedback": "L’intervention la mieux soutenue, recommandée par toutes les instances. La HAS en fait le traitement principal."},
     {"label": "Le repos au lit quelques jours.", "niveau": "Non recommandé",
      "feedback": "Déconseillé sans ambiguïté : il ralentit la récupération."},
     {"label": "Une séance de manipulation seule, sans exercice associé.", "niveau": "Non recommandé",
      "feedback": "Le NICE n’envisage la thérapie manuelle que dans un programme qui comprend de l’exercice."},
     {"label": "Des tractions mécaniques pour une radiculalgie.", "niveau": "Non recommandé",
      "feedback": "Non recommandées, avec ou sans radiculalgie."},
     {"label": "Expliquer la nature bénigne de la lombalgie et son évolution attendue.", "niveau": "Recommandé",
      "feedback": "L’éducation est recommandée, avec un effet net sur les croyances et le recours aux soins."},
     {"label": "Une radiographie pour voir où ça coince, sans drapeau rouge.", "niveau": "Non recommandé",
      "feedback": "Inutile en l’absence de drapeau rouge, et associée à de moins bons résultats et à plus d’interventions."},
     {"label": "Du paracétamol seul dans une lombalgie aiguë.", "niveau": "Non recommandé",
      "feedback": "Inefficace contre placebo dans la lombalgie aiguë."},
     {"label": "Une ceinture lombaire portée au long cours.", "niveau": "Non recommandé",
      "feedback": "Les ceintures et corsets de longue durée ne sont pas recommandés ; l’OMS les déconseille explicitement."}
   ]}$j$::jsonb,
   'Exercice, éducation, activité : le socle. La thérapie manuelle y entre, avec l’exercice. Le repos, les tractions, les corsets et l’imagerie systématique en sortent.',
   1, 2),

  (v_ch, 'que_dire', 'La meilleure technique',
   'Thomas veut savoir ce qui marche le mieux. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "thomas", "expression": "reflechit",
     "question": "Franchement, pour le dos, c’est quoi la technique qui marche le mieux ?",
     "options": [
       {"label": "La manipulation, sans hésiter : une ou deux séances et c’est réglé.", "correct": false, "expression": "soulage",
        "reaction": "Super, alors on fait ça et on n’en parle plus !",
        "feedback": "Deux discours interdits d’un coup : promettre une disparition de la douleur, et prétendre qu’une technique fait nettement mieux que les autres."},
       {"label": "Aucune ne fait nettement mieux que les autres : leurs effets sont modestes et comparables. On choisit ce qui vous convient, on en associe plusieurs, et on soigne le reste : l’explication et la reprise de vos activités.", "correct": true, "expression": "soulage",
        "reaction": "Ce qui me convient… Moi, j’aime bien courir.",
        "feedback": "Des effets modestes autorisent à associer plusieurs interventions, à choisir selon le patient et ses préférences, et à soigner ce qui entoure la technique."},
       {"label": "Pour être honnête, rien ne marche vraiment. Il faut faire avec.", "correct": false, "expression": "inquiet",
        "reaction": "Alors je fais quoi, moi ?",
        "feedback": "Un effet modeste n’est pas un effet nul : il peut compter pour un patient donné."}
     ]}$j$::jsonb,
   NULL, 2, 3),

  (v_ch, 'scene', 'Une bonne traction',
   'M. Dupont arrive avec une idée précise de ce qu’il lui faut. Aucun drapeau rouge à l’examen.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "dupont", "expression": "raconte", "texte": "Mon beau-frère m’a dit : une bonne traction, et une radio pour voir ce qui est coincé. Vous pouvez me faire ça ?"}
       ],
       "choix": [
         {"label": "Va pour la traction, et je vous écris un mot pour votre médecin pour la radio.", "vers": "accepter"},
         {"label": "Non, ce n’est pas recommandé.", "vers": "refuser"},
         {"label": "La traction a été étudiée : elle n’a pas fait mieux. Une radio montrerait de l’usure chez presque tout le monde, sans changer le traitement. Je vous propose ce qui a montré un effet, et je vous dis ce qui ferait faire une image.", "vers": "expliquer"}
       ]
     },
     "accepter": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "On commence par la traction, alors."},
         {"personnage": "dupont", "expression": "reflechit", "texte": "Et si la radio montre de l’usure, on fait quoi ?"}
       ],
       "fin": {"ton": "mal", "titre": "Deux gestes sans effet",
               "texte": "Les tractions ne sont pas recommandées, et l’imagerie sans drapeau rouge est associée à plus d’examens et d’interventions, sans meilleur résultat."}
     },
     "refuser": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Ce n’est pas recommandé, on ne le fera pas."},
         {"personnage": "dupont", "expression": "inquiet", "texte": "Bon… Je demanderai à quelqu’un d’autre, alors."}
       ],
       "fin": {"ton": "moyen", "titre": "Refuser ne suffit pas",
               "texte": "Refuser sans expliquer laisse le patient chercher ailleurs. Expliquer, avec un critère de déclenchement clair, le laisse rassuré et coopérant."}
     },
     "expliquer": {
       "repliques": [
         {"personnage": "dupont", "expression": "reflechit", "texte": "Et qu’est-ce qui vous ferait demander une image, alors ?"},
         {"personnage": "osteo", "expression": "attention", "texte": "Un signal d’alerte : une faiblesse qui apparaît dans la jambe, par exemple. Là, je vous adresse tout de suite."},
         {"personnage": "dupont", "expression": "soulage", "texte": "D’accord. Ça, c’est clair."}
       ],
       "fin": {"ton": "bien", "titre": "Rassuré et coopérant",
               "texte": "Vous dites pourquoi ni la traction ni l’imagerie ne l’aideront, vous proposez ce qui a montré un effet, et vous donnez le critère qui déclencherait une image."}
     }
   }}$j$::jsonb,
   NULL, 3, 4);

  -- Visuels interactifs.
  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"remplace":true,"titre":"Le socle commun",
       "intro":"Quatre éléments reviennent dans toutes les recommandations récentes.",
       "cartes":[
         {"emoji":"💬","titre":"Rassurer et informer","texte":"Expliquer la nature bénigne de la lombalgie commune, son évolution attendue, l’absence d’intérêt de l’imagerie."},
         {"emoji":"🚶","titre":"Maintenir l’activité","texte":"Poursuivre les activités quotidiennes et professionnelles autant que possible, reprendre progressivement plutôt que d’attendre l’absence de douleur."},
         {"emoji":"🏋️","titre":"Proposer de l’exercice","texte":"N’importe quelle forme d’exercice, adaptée aux préférences et aux capacités du patient."},
         {"emoji":"🎚️","titre":"Adapter au risque","texte":"Prendre en compte les facteurs psychosociaux dans l’intensité de la prise en charge."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Le socle commun';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Le socle commun » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"comparatif","paragraphe":1,"titre":"Le NICE et l’OMS, côte à côte",
       "colonnes":["NICE (NG59, juillet 2026)","OMS (guide de 2023)"],
       "lignes":[
         {"critere":"Thérapies psychologiques","a":"Recommandation 1.2.13 retirée","b":"Peuvent être proposées"},
         {"critere":"Programmes combinés physiques et psychologiques","a":"Recommandation 1.2.14 retirée","b":"Prise en charge biopsychosociale multicomposante, par une équipe pluridisciplinaire : peut être proposée"},
         {"critere":"Sur quelle base","a":"Ces recommandations reposaient en partie sur des travaux rétractés","b":"Recommandation conditionnelle, certitude de preuve modérée à très faible"}
       ],
       "pied":"Repérer les facteurs psychosociaux reste justifié. Ce qui est fragilisé, c’est le raccourci « risque élevé donc programme psychologique structuré »."}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Quand deux instances ne disent plus la même chose';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Deux instances » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"frise","paragraphe":1,"remplace":true,"titre":"Une classification par durée et par risque","etapes":[
       {"titre":"Poussée aiguë"},
       {"titre":"Lombalgie à risque de chronicité","texte":"Moins de trois mois, mais des facteurs de mauvais pronostic. La catégorie sur laquelle on peut encore agir, et celle qu’on ne nomme pas quand on raisonne en deux cases.","accent":true},
       {"titre":"Lombalgie chronique","texte":"Au-delà de trois mois."}
     ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Ce que dit la HAS, et ce qu’elle ajoute';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « La HAS » : % section(s)', v_n; END IF;

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'comme composante d’un ensemble incluant l’exercice, et non comme traitement autonome', '<mark>comme composante d’un ensemble incluant l’exercice, et non comme traitement autonome</mark>')
   WHERE chapter_id = v_ch AND title = 'Le socle commun' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'déconseillé sans ambiguïté, il ralentit la récupération', '<mark>déconseillé sans ambiguïté, il ralentit la récupération</mark>'), 'associée à de moins bons résultats et à plus d’interventions', '<mark>associée à de moins bons résultats et à plus d’interventions</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qui n’est plus recommandé' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'C’est l’intervention la mieux soutenue.', '<mark>C’est l’intervention la mieux soutenue.</mark>'), 'uniquement dans le cadre d’un programme de traitement qui comprend de l’exercice', '<mark>uniquement dans le cadre d’un programme de traitement qui comprend de l’exercice</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qui est recommandé, et à quel niveau' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'entre 5 et 15 points sur 100', 'entre <span class="chiffre">5 et 15 points sur 100</span>'), 'promettre une disparition de la douleur, et prétendre qu’une technique fait nettement mieux que les autres', '<mark>promettre une disparition de la douleur, et prétendre qu’une technique fait nettement mieux que les autres</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce que « effet modeste » veut dire en consultation' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Refuser sans expliquer laisse le patient chercher ailleurs.', '<mark>Refuser sans expliquer laisse le patient chercher ailleurs.</mark>')
   WHERE chapter_id = v_ch AND title = 'Répondre à un patient qui demande un traitement déconseillé' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Repérer les facteurs psychosociaux reste justifié', '<mark>Repérer les facteurs psychosociaux reste justifié</mark>')
   WHERE chapter_id = v_ch AND title = 'Quand deux instances ne disent plus la même chose' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'dans environ 90 % des cas, la lombalgie commune évolue favorablement en moins de quatre à six semaines', 'dans environ <span class="chiffre">90 %</span> des cas, <mark>la lombalgie commune évolue favorablement en moins de quatre à six semaines</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce que dit la HAS, et ce qu’elle ajoute' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;
