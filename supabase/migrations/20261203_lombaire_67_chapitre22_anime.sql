-- Vingt-deuxième chapitre mis en scène : « Hanche et fesse : quand la
-- douleur n'est pas lombaire » (slug hanche-et-fesse), partie « Répertoire
-- des tableaux cliniques ». Voir docs/PARCOURS_ANIMES.md.
--
-- Le chapitre n'avait aucune activité. Un personnage par section ;
-- ouverture « Ma sciatique » avec Mme Martin (une douleur du grand
-- trochanter) ; « Que dites-vous ? » « Une piqûre ? » (l'essai LEAP) ;
-- vrai-faux « Le piriforme » ; tri « Dos ou hanche ? » ; histoire à choix
-- « Après la chute » avec Mme Lefèvre.
--
-- Pas d'erreur de fond relevée. Points clés précisés (LEAP : à huit
-- semaines) et complétés (coxarthrose et sténose qui coexistent). Mise en
-- évidence du texte, avec vérification que le texte lu ne change pas.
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
   WHERE m.slug = 'lombaire' AND c.slug = 'hanche-et-fesse';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre hanche-et-fesse absent';
  END IF;

  UPDATE public.region_chapters
     SET anime = true,
         key_points = to_jsonb(ARRAY[
           'Une douleur de fesse impose d’examiner la hanche : rotations, FADIR, palpation du grand trochanter.',
           'Grand trochanter : l’éducation sur la compression du tendon et l’exercice progressif font mieux que l’infiltration à huit semaines (essai LEAP).',
           'Le syndrome fessier profond n’a pas de test validé : c’est un diagnostic d’exclusion, après avoir écarté une radiculopathie.',
           'Coxarthrose : exercice et éducation en première intention, la thérapie manuelle en complément. Chez le sujet âgé, elle coexiste souvent avec une sténose : l’examen dit laquelle produit la plainte.'
         ])
   WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Pourquoi un chapitre sur la hanche', 'osteo', 'attention',
       'Avant tout : montrez-moi du doigt où ça fait mal.'),
      ('La douleur du grand trochanter', 'martin', 'douleur',
       'La nuit, je ne peux plus dormir sur ce côté.'),
      ('Le syndrome fessier profond', 'thomas', 'reflechit',
       'Sur internet, ils disent que c’est mon piriforme qui coince mon nerf.'),
      ('La coxarthrose', 'dupont', 'raconte',
       'Pour enfiler mes chaussettes, c’est devenu toute une affaire.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 4 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 4', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Ma sciatique', 'Une piqûre ?', 'Le piriforme', 'Dos ou hanche ?', 'Après la chute');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Ma sciatique', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "martin", "expression": "douleur", "texte": "J’ai une sciatique. Ça descend sur le côté de la cuisse, jusqu’au genou."},
     {"personnage": "osteo", "expression": "attention", "texte": "Montrez-moi du doigt où ça fait le plus mal."},
     {"personnage": "martin", "expression": "raconte", "texte": "Là, sur l’os de la hanche. Et la nuit, je ne peux plus dormir sur ce côté."},
     {"personnage": "osteo", "expression": "debout", "texte": "Je vais appuyer ici… Et maintenant, tenez-vous sur cette jambe trente secondes."},
     {"personnage": "martin", "expression": "douleur", "texte": "Aïe, c’est elle ! C’est ma douleur."},
     {"personnage": "osteo", "expression": "sourire", "texte": "Votre dos n’y est pour rien : c’est un tendon de la hanche, écrasé quand vous croisez les jambes ou dormez sur le côté. Et ça, ça se traite bien."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'que_dire', 'Une piqûre ?',
   'Mme Martin a une tendinopathie des fessiers. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "martin", "expression": "reflechit",
     "question": "Mon amie a eu une piqûre dans la hanche, ça l’a soulagée tout de suite. Ce serait plus rapide, non ?",
     "options": [
       {"label": "Oui, l’infiltration est le traitement le plus efficace. Voyez votre médecin.", "correct": false, "expression": "inquiet",
        "reaction": "Ah… Et vos exercices, alors, ils servent à quoi ?",
        "feedback": "Dans l’essai LEAP, l’éducation et l’exercice ont fait mieux que l’infiltration à huit semaines, et gardaient l’avantage à un an sur l’amélioration globale ressentie."},
       {"label": "La piqûre soulage souvent vite, mais dans un grand essai, l’éducation et les exercices ont fait mieux dès deux mois, et sur la durée. On commence par là : ce qui écrase le tendon au quotidien, et des exercices qui le renforcent.", "correct": true, "expression": "soulage",
        "reaction": "Mieux sur la durée… D’accord, on commence par là.",
        "feedback": "Vous reconnaissez le soulagement rapide de l’infiltration, et vous donnez la raison de commencer par l’exercice et l’éducation : ce que montre l’essai LEAP."},
       {"label": "Il vous faut surtout des étirements, en croisant la jambe par-dessus l’autre.", "correct": false, "expression": "douleur",
        "reaction": "Mais quand je croise les jambes, justement, ça me fait mal…",
        "feedback": "Les étirements en adduction compriment le tendon : c’est exactement ce qu’on évite."}
     ]}$j$::jsonb,
   NULL, 1, 1),

  (v_ch, 'vrai_faux', 'Le piriforme',
   'Vrai ou faux ? Ce qu’on sait du syndrome fessier profond.',
   $j${"statements": [
     {"label": "Un test du piriforme positif confirme le syndrome.", "correct": false,
      "feedback": "Faux : aucun test n’est validé. Ces tests mettent en tension toute la région."},
     {"label": "Un Lasègue positif écarte un syndrome fessier profond.", "correct": false,
      "feedback": "Faux : c’est le nerf sciatique qui est concerné, le Lasègue peut donc être positif."},
     {"label": "On ne le retient qu’après avoir écarté une radiculopathie lombaire et une tendinopathie des ischio-jambiers.", "correct": true,
      "feedback": "Vrai : c’est un diagnostic d’exclusion, et la radiculopathie est beaucoup plus fréquente."},
     {"label": "Le traitement dépend beaucoup de la certitude du diagnostic.", "correct": false,
      "feedback": "Faux : éducation, fractionnement de la position assise, mobilisation neurale en sliders, renforcement de la hanche. Le traitement en dépend peu."}
   ]}$j$::jsonb,
   NULL, 2, 2),

  (v_ch, 'tri_drapeaux', 'Dos ou hanche ?',
   'Six patients consultent pour une « sciatique » ou une « lombalgie ». D’où vient la plainte ?',
   $j${"niveaux": ["Rachis lombaire", "Grand trochanter", "Coxarthrose"], "items": [
     {"label": "Femme de 52 ans, douleur latérale de hanche jusqu’au genou, palpation du trochanter et appui unipodal de trente secondes qui la reproduisent.", "niveau": "Grand trochanter",
      "feedback": "Douleur reproduite par la palpation et l’appui unipodal, examen neurologique normal : une tendinopathie des fessiers."},
     {"label": "Homme de 66 ans, douleur de l’aine et de la face antérieure de cuisse, rotation interne limitée et douloureuse.", "niveau": "Coxarthrose",
      "feedback": "La rotation interne est la première limitée : on pense à la hanche avant la cruralgie."},
     {"label": "Femme de 40 ans, douleur jusqu’au dos du pied, fourmillements du même territoire, Lasègue reproduisant la douleur.", "niveau": "Rachis lombaire",
      "feedback": "Douleur sous le genou avec paresthésies systématisées : la piste radiculaire."},
     {"label": "Homme de 58 ans, raideur matinale de vingt minutes, douleur de fesse à la marche, FADIR qui reproduit la douleur.", "niveau": "Coxarthrose",
      "feedback": "Plus de 45 ans, douleur liée à l’activité, raideur brève : le tableau clinique de coxarthrose, sans besoin d’imagerie."},
     {"label": "Femme de 48 ans, ne supporte plus de dormir sur le côté, mal en montant l’escalier, aucune paresthésie.", "niveau": "Grand trochanter",
      "feedback": "Le décubitus latéral et l’escalier compriment et chargent le tendon : le grand trochanter."},
     {"label": "Homme de 45 ans, douleur lombaire basse qui centralise en extension répétée, hanche libre et indolore.", "niveau": "Rachis lombaire",
      "feedback": "La hanche est libre, la douleur répond aux mouvements lombaires : elle vient du dos."}
   ]}$j$::jsonb,
   'Montrer du doigt, examiner la hanche, vérifier si l’examen lombaire reproduit la plainte : trois gestes pour ne pas traiter le rachis pour rien.',
   3, 3),

  (v_ch, 'scene', 'Après la chute',
   'Mme Lefèvre, 78 ans, appelle le cabinet : elle est tombée hier dans sa cuisine.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "lefevre", "expression": "douleur", "texte": "Depuis, j’ai mal à l’aine, et je n’arrive plus à poser le pied par terre. Mon dos a dû se coincer en tombant."},
         {"personnage": "lefevre", "expression": "reflechit", "texte": "Vous pourriez me prendre demain pour me remettre d’aplomb ?"}
       ],
       "choix": [
         {"label": "Venez demain, on regardera votre dos.", "vers": "demain"},
         {"label": "Une chute, mal à l’aine et l’appui impossible : il faut vous faire examiner aujourd’hui, aux urgences, pour vérifier la hanche.", "vers": "urgences"},
         {"label": "Reposez-vous quelques jours, et rappelez-moi si ça ne passe pas.", "vers": "repos"}
       ]
     },
     "demain": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Je vous garde un créneau demain matin."},
         {"personnage": "lefevre", "expression": "inquiet", "texte": "Mais comment je viens, si je ne peux pas marcher ?"}
       ],
       "fin": {"ton": "mal", "titre": "Pas un dos coincé",
               "texte": "Chez un sujet âgé, une douleur de hanche avec impossibilité d’appui après une chute est une fracture du col jusqu’à preuve du contraire. Ce n’est pas une consultation de cabinet."}
     },
     "urgences": {
       "repliques": [
         {"personnage": "osteo", "expression": "attention", "texte": "Après une chute, ne plus pouvoir poser le pied, ça doit être vérifié tout de suite. Quelqu’un peut vous accompagner ?"},
         {"personnage": "lefevre", "expression": "soulage", "texte": "Ma fille. Je l’appelle tout de suite."}
       ],
       "fin": {"ton": "bien", "titre": "La fracture d’abord",
               "texte": "Chute, douleur de l’aine, appui impossible : une fracture du col est à écarter le jour même. Le dos attendra."}
     },
     "repos": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Ménagez-vous quelques jours, ça devrait passer."},
         {"personnage": "lefevre", "expression": "reflechit", "texte": "Je reste au lit, alors ?"}
       ],
       "fin": {"ton": "mal", "titre": "Un délai qui coûte",
               "texte": "Attendre plusieurs jours avec une possible fracture du col, chez une personne âgée alitée, expose à des complications. L’impossibilité d’appui après une chute impose un examen le jour même."}
     }
   }}$j$::jsonb,
   NULL, 4, 3);

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'Les manquer, c’est traiter le rachis pour rien, parfois pendant des mois.', '<mark>Les manquer, c’est traiter le rachis pour rien, parfois pendant des mois.</mark>'), 'Faire montrer où ça fait mal, du doigt.', '<mark>Faire montrer où ça fait mal, du doigt.</mark>')
   WHERE chapter_id = v_ch AND title = 'Pourquoi un chapitre sur la hanche' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'tenu trente secondes', 'tenu <span class="chiffre">trente secondes</span>'), 'un programme d’éducation et d’exercice progressif a fait mieux qu’une infiltration de corticoïdes et que l’attente à huit semaines', '<mark>un programme d’éducation et d’exercice progressif a fait mieux qu’une infiltration de corticoïdes et que l’attente à huit semaines</mark>'), 'les étirements en adduction, souvent prescrits, qui compriment justement le tendon', '<mark>les étirements en adduction, souvent prescrits, qui compriment justement le tendon</mark>')
   WHERE chapter_id = v_ch AND title = 'La douleur du grand trochanter' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'Aucun test clinique n’est validé.', '<mark>Aucun test clinique n’est validé.</mark>'), 'on ne le retient qu’après avoir écarté une radiculopathie lombaire', '<mark>on ne le retient qu’après avoir écarté une radiculopathie lombaire</mark>')
   WHERE chapter_id = v_ch AND title = 'Le syndrome fessier profond' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'de moins de trente minutes', 'de moins de <span class="chiffre">trente minutes</span>'), 'La rotation interne est la première limitée et douloureuse', '<mark>La rotation interne est la première limitée et douloureuse</mark>'), 'une douleur de hanche avec impossibilité d’appui après une chute est une fracture du col jusqu’à preuve du contraire', '<span class="alerte">une douleur de hanche avec impossibilité d’appui après une chute est une fracture du col jusqu’à preuve du contraire</span>')
   WHERE chapter_id = v_ch AND title = 'La coxarthrose' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;
