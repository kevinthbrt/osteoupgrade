-- Les cas finaux de partie : quatre chapitres animés, là où le simulateur ne
-- va pas. Le simulateur fait travailler une consultation jusqu’à la décision
-- (tri, anamnèse, examen, quatre axes, tableaux) ; les cas finaux font
-- travailler ce qui vient avant ou après : ce qu’on dit au patient, le suivi
-- dans le temps, les situations particulières, la réorientation.
--
--   Comprendre               « On cherche enfin quel tissu ? » (Mme Martin)
--   Traiter                  Six semaines avec M. Dupont
--   Situations particulières Une journée au cabinet (Sophie, Léa, Mme Lefèvre)
--   Orienter                 Neuf semaines, et un plateau (Thomas), qui
--                            reprend aussi « Déjouer les pièges »
--
-- Chaque cas se place à la fin de sa partie ; les chapitres suivants sont
-- décalés d’un rang. Tout le contenu reprend les chapitres des parties
-- concernées, sans rien y ajouter. Rejouable : un cas déjà présent est
-- laissé tel quel.

DO $do$
DECLARE
  v_module UUID;
  v_pos INTEGER;
  v_ch UUID;
BEGIN
  SELECT id INTO v_module FROM public.region_modules WHERE slug = 'lombaire';
  IF v_module IS NULL THEN
    RAISE EXCEPTION 'Parcours lombaire absent';
  END IF;

  ---------------------------------------------------------------------------
  -- 1. Comprendre
  ---------------------------------------------------------------------------
  IF NOT EXISTS (SELECT 1 FROM public.region_chapters WHERE module_id = v_module AND slug = 'cas-final-comprendre') THEN
    SELECT max(order_index) + 1 INTO v_pos FROM public.region_chapters WHERE module_id = v_module AND part = 'Comprendre';
    UPDATE public.region_chapters SET order_index = order_index + 1 WHERE module_id = v_module AND order_index >= v_pos;

    INSERT INTO public.region_chapters (module_id, slug, title, subtitle, part, kind, summary, objectives, key_points, estimated_minutes, order_index, anime)
    VALUES (v_module, 'cas-final-comprendre',
      'Cas final : « On cherche enfin quel tissu ? »',
      'Mme Martin, troisième épisode : expliquer sans nommer de tissu',
      'Comprendre', 'cas_clinique',
      'Mme Martin revient pour un troisième épisode et veut enfin savoir quel tissu est en cause. Ce cas reprend la partie « Comprendre » : le tri en trois catégories, ce qu’un test change à une probabilité, ce que devient un épisode, et ce qu’on dit au patient.',
      $j$["Classer un patient dans sa catégorie et l’expliquer sans nommer de tissu","Lire ce qu’un test isolé apporte vraiment","Annoncer l’évolution et les récidives sans promettre ni inquiéter"]$j$::jsonb,
      $j$["Le tri en trois catégories se fait à l’interrogatoire : il dit ce qui relève de soi, pas quel tissu est en cause.","Un test isolé dont le rapport de vraisemblance est proche de 1 n’apporte presque rien : il ne désigne pas un tissu.","Ce qui prédit l’évolution à un an est surtout psychosocial : c’est là que porte l’explication.","Annoncer à la fois l’amélioration rapide et la fréquence des récidives donne au patient une prise sur la suite."]$j$::jsonb,
      15, v_pos, true)
    RETURNING id INTO v_ch;

    INSERT INTO public.region_chapter_sections (chapter_id, title, body_html, order_index, personnage, expression, replique) VALUES
    (v_ch, 'Le dossier',
     $t$<p>Mme Martin, 45 ans, secrétaire. Troisième épisode de lombalgie en deux ans, celui-ci depuis dix jours. Une douleur lombaire basse qui irradie à la fesse droite sans dépasser le genou, et qui varie avec la position. Aucun signe d’alerte à l’interrogatoire. Elle arrive avec une demande claire : qu’on trouve enfin le tissu responsable.</p><p>Ce cas reprend la partie « Comprendre » : ce que devient un épisode, le tri en trois catégories, et ce qu’un test change à une probabilité.</p>$t$,
     0, 'martin', 'raconte', 'Troisième fois en deux ans. Cette fois, je veux savoir ce que j’ai.'),
    (v_ch, 'Ce qu’on peut lui dire',
     $t$<p>Elle est venue chercher un nom de tissu. Ce que l’examen permet d’affirmer est autre chose : la catégorie, ce qui fait varier la douleur, et ce que l’on peut attendre de la suite.</p><p>La formulation du chapitre « Trois catégories, pas cinquante » sert ici telle quelle : <mark>« votre dos est douloureux, sensibilisé, et cela vient du rachis lui-même ; ce que l’examen ne permet pas de dire, c’est lequel des tissus est en cause, et pour votre traitement cela ne change presque rien »</mark>.</p>$t$,
     1, 'osteo', 'debout', 'Le tissu, on ne peut pas le désigner de façon fiable. Ce qu’on peut lui dire est plus utile.');

    INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
    (v_ch, 'scene', 'Troisième épisode', NULL,
     $j${"decor": "cabinet", "repliques": [
       {"personnage": "martin", "expression": "raconte", "texte": "C’est la troisième fois en deux ans. On m’a parlé du disque, puis des facettes, puis du bassin. Cette fois, je veux savoir quel tissu."},
       {"personnage": "osteo", "expression": "attention", "texte": "Avant de chercher un tissu, je vérifie que cela relève de moi. Ensuite, on regarde comment votre douleur se comporte."},
       {"personnage": "martin", "expression": "reflechit", "texte": "Et vous trouverez ce qui est abîmé ?"},
       {"personnage": "osteo", "expression": "sourire", "texte": "On va surtout trouver ce qui la fait varier. C’est ça qui décidera du traitement."}
     ]}$j$::jsonb, NULL, 0, -1),

    (v_ch, 'cas_etape', 'Du tri à l’évolution',
     'Avancez étape par étape. Chaque choix est corrigé avant de passer à la suite.',
     $j${"steps": [
       {"situation": "Douleur lombaire basse depuis dix jours, qui irradie à la fesse droite sans dépasser le genou, variable avec la position. Pas de fièvre, pas d’antécédent de cancer, pas de trouble sphinctérien.",
        "question": "Dans quelle catégorie la classez-vous ?",
        "options": [
          {"label": "Pathologie spécifique", "correct": false, "feedback": "Rien ne l’évoque à l’interrogatoire. C’est la catégorie de moins de 5 % des cas, celle que le tri de sécurité sert à ne pas manquer."},
          {"label": "Douleur radiculaire", "correct": false, "feedback": "Une douleur qui reste au-dessus du genou, sans systématisation ni déficit, est une douleur somatique référée. La confondre avec une sciatique conduit à un traitement et à un discours inadaptés."},
          {"label": "Lombalgie non spécifique", "correct": true, "feedback": "85 à 90 % des patients. Un constat : on ne peut pas attribuer la douleur à un tissu de façon fiable. Pas une absence de cause."}
        ]},
       {"situation": "Elle insiste pour un test « qui montre le disque ». Un test lombaire isolé revient positif ; son rapport de vraisemblance positif est de 1,5.",
        "question": "Qu’est-ce que ce résultat change ?",
        "options": [
          {"label": "Le diagnostic est posé", "correct": false, "feedback": "Un test ne donne jamais un diagnostic, il déplace une probabilité."},
          {"label": "Presque rien", "correct": true, "feedback": "Entre 0,5 et 2, le test n’a presque rien apporté. Les clusters existent parce que la plupart des tests lombaires isolés sont trop proches de 1 pour décider seuls."},
          {"label": "Il faut le refaire jusqu’à ce qu’il soit franc", "correct": false, "feedback": "Répéter un test peu informatif ne le rend pas plus informatif."}
        ]},
       {"situation": "Troisième épisode, une douleur qui l’inquiète : elle dit avoir peur de « finir bloquée ».",
        "question": "Qu’est-ce qui pèsera le plus sur son évolution à un an ?",
        "options": [
          {"label": "La taille d’une éventuelle hernie", "correct": false, "feedback": "Les facteurs qui prédisent l’incapacité à un an sont majoritairement psychosociaux, pas anatomiques."},
          {"label": "Sa peur du mouvement et ses attentes", "correct": true, "feedback": "Peur du mouvement, catastrophisme, faible attente de guérison pèsent plus que la taille d’une hernie. C’est pour cela qu’on estime le risque de chronicisation dès la première consultation."},
          {"label": "Le nom du tissu en cause", "correct": false, "feedback": "Prédire l’évolution change plus la prise en charge que nommer un tissu."}
        ]}
     ]}$j$::jsonb,
     'Le fil du cas : le tri dit ce qui relève de vous, un test isolé ne désigne pas de tissu, et ce qui pèse sur l’évolution est ce qu’on peut travailler dans l’explication.',
     0, 0),

    (v_ch, 'que_dire', 'Et ça va revenir ?',
     'Mme Martin s’apprête à partir. Que lui répondez-vous ?',
     $j${"decor": "cabinet", "personnage": "martin", "expression": "inquiet",
       "question": "Trois fois en deux ans… Ça va recommencer toute ma vie ?",
       "options": [
         {"label": "Non, cette fois on va régler le problème définitivement.", "correct": false,
          "feedback": "Promettre la fin des récidives est faux : dans la cohorte de da Silva, 69 % des patients rétablis connaissent un nouvel épisode dans l’année. Au prochain, elle croira que le traitement a échoué.",
          "reaction": "Définitivement ? Alors s’il revient, c’est que vous avez raté quelque chose.", "expression": "reflechit"},
         {"label": "Les récidives sont fréquentes, mais un épisode comme celui-ci s’améliore nettement en quelques semaines. Ce qu’on va faire sert à raccourcir ce délai et à réduire les récidives, et vous saurez quoi faire si ça revient.", "correct": true,
          "feedback": "Vrai sur les deux plans : l’amélioration rapide est la règle, la récidive aussi. Vous lui donnez une prise sur la suite plutôt qu’une promesse.",
          "reaction": "D’accord. Si je sais quoi faire, ça me fait moins peur.", "expression": "soulage"},
         {"label": "Avec trois épisodes, votre dos est fragile, il faudra le ménager.", "correct": false,
          "feedback": "« Vous avez le dos fragile » fait partie des phrases à supprimer : elle installe une représentation de fragilité que la patiente répétera pendant des années, et l’évitement qui suit est l’un des meilleurs prédicteurs d’incapacité.",
          "reaction": "Le ménager… Je vais arrêter la marche, alors.", "expression": "douleur"}
       ]}$j$::jsonb, NULL, 0, 1),

    (v_ch, 'vrai_faux', 'Ce que dit vraiment l’épidémiologie',
     'Quatre affirmations que Mme Martin pourrait entendre. Lesquelles sont justes ?',
     $j${"statements": [
       {"label": "La majorité des épisodes s’améliore nettement en six semaines.", "correct": true, "feedback": "Oui. L’essentiel de la réduction de douleur et d’incapacité se produit dans le premier mois."},
       {"label": "S’améliorer nettement, c’est guérir complètement.", "correct": false, "feedback": "Non. Beaucoup gardent une douleur faible et fluctuante, et dans la revue d’Itz près des deux tiers déclarent encore une douleur à un an."},
       {"label": "Une IRM désignerait le tissu en cause.", "correct": false, "feedback": "Non. Les dégénérescences discales concernent une majorité des quarantenaires sans douleur : la corrélation entre images et douleur est faible."},
       {"label": "Le tri en trois catégories sert d’abord à la sécurité.", "correct": true, "feedback": "Oui. C’est un outil de sécurité, pas une théorie de la douleur : il sert à ne pas manquer la pathologie spécifique."}
     ]}$j$::jsonb, NULL, 0, NULL);
  END IF;

  ---------------------------------------------------------------------------
  -- 2. Traiter
  ---------------------------------------------------------------------------
  IF NOT EXISTS (SELECT 1 FROM public.region_chapters WHERE module_id = v_module AND slug = 'cas-final-traiter') THEN
    SELECT max(order_index) + 1 INTO v_pos FROM public.region_chapters WHERE module_id = v_module AND part = 'Traiter';
    UPDATE public.region_chapters SET order_index = order_index + 1 WHERE module_id = v_module AND order_index >= v_pos;

    INSERT INTO public.region_chapters (module_id, slug, title, subtitle, part, kind, summary, objectives, key_points, estimated_minutes, order_index, anime)
    VALUES (v_module, 'cas-final-traiter',
      'Cas final : six semaines avec M. Dupont',
      'Construire le plan, vérifier qu’il sert, et savoir s’arrêter',
      'Traiter', 'cas_clinique',
      'M. Dupont, du premier rendez-vous au point fixé à six semaines. Ce cas reprend la partie « Traiter » : le socle des recommandations, la place de la thérapie manuelle, l’exercice et l’observance, l’éducation et le cadrage du nombre de séances.',
      $j$["Construire un plan sur le tableau clinique et le niveau de risque","Vérifier dans la séance qu’une technique a servi","Terminer une prise en charge sans installer la dépendance au soin"]$j$::jsonb,
      $j$["Le plan se construit sur deux axes : le tableau clinique dit quoi faire, le niveau de risque dit à quelle intensité.","La thérapie manuelle s’intègre à un programme qui comprend de l’exercice ; elle ne le remplace pas.","Le signe comparable, remesuré après la technique, dit dans la minute si elle a servi.","Fixer dès la première séance le nombre de séances et la date de réévaluation évite la dépendance au soin."]$j$::jsonb,
      15, v_pos, true)
    RETURNING id INTO v_ch;

    INSERT INTO public.region_chapter_sections (chapter_id, title, body_html, order_index, personnage, expression, replique) VALUES
    (v_ch, 'Le dossier',
     $t$<p>M. Dupont, 67 ans. Lombalgie depuis trois semaines, sans signe d’alerte au tri de sécurité, sans irradiation sous le genou. Les mouvements répétés en extension centralisent sa douleur. Le questionnaire de risque le classe en risque moyen. Il demande une séance « pour remettre en place ».</p><p>Ce cas reprend la partie « Traiter » : le socle des recommandations, la place de la thérapie manuelle, l’exercice, l’éducation et l’adaptation au profil.</p>$t$,
     0, 'dupont', 'raconte', 'Une bonne séance pour tout remettre en place, et on n’en parle plus ?'),
    (v_ch, 'Six semaines plus tard',
     $t$<p>À la date annoncée, le point est fait : la douleur a nettement baissé, il a repris le jardinage, il fait ses exercices. Il propose de continuer « une séance par mois, pour l’entretien ».</p><p>C’est le moment où le cadrage de la première séance sert : <mark>un nombre de séances et un critère de réévaluation fixés d’avance évitent la dépendance au soin</mark>.</p>$t$,
     1, 'dupont', 'soulage', 'Je me penche à nouveau pour jardiner. Mais je n’ai pas envie d’arrêter de venir !');

    INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
    (v_ch, 'scene', 'Combien de séances ?', NULL,
     $j${"decor": "cabinet", "repliques": [
       {"personnage": "dupont", "expression": "raconte", "texte": "Alors, combien de séances il va me falloir ? Mon voisin y va tous les mois depuis dix ans."},
       {"personnage": "osteo", "expression": "attention", "texte": "On le fixe aujourd’hui : un nombre de séances, ce qu’on attend, et la date où l’on fait le point."},
       {"personnage": "dupont", "expression": "reflechit", "texte": "Et si ça ne marche pas ?"},
       {"personnage": "osteo", "expression": "sourire", "texte": "Alors on le saura à cette date, et on décidera ensemble : continuer, arrêter, ou demander un avis."}
     ]}$j$::jsonb, NULL, 0, -1),

    (v_ch, 'cas_etape', 'Le plan, séance après séance',
     'Avancez étape par étape. Chaque choix est corrigé avant de passer à la suite.',
     $j${"steps": [
       {"situation": "Centralisation en extension, risque moyen, aucun signe d’alerte.",
        "question": "Que proposez-vous en première intention ?",
        "options": [
          {"label": "Des manipulations seules, une fois par semaine, tant qu’il en ressent le besoin", "correct": false, "feedback": "La thérapie manuelle est recommandée comme composante d’un traitement incluant l’exercice, pas comme traitement isolé. Et sans fin fixée, on installe la dépendance au soin."},
          {"label": "Un programme directionnel en extension, avec de la thérapie manuelle et de l’éducation", "correct": true, "feedback": "Centralisation en extension : programme directionnel. Risque moyen : suivi structuré associant manuel et exercice. Les deux axes du plan sont respectés."},
          {"label": "Des tractions et du repos, le temps que ça se calme", "correct": false, "feedback": "Les tractions mécaniques ne sont pas recommandées, et le repos au lit ralentit la récupération."}
        ]},
       {"situation": "En début de séance, la flexion debout reproduisait sa douleur. Vous venez de faire une mobilisation.",
        "question": "Comment savez-vous si elle a servi ?",
        "options": [
          {"label": "Je palpe à nouveau le segment", "correct": false, "feedback": "Ce que l’on palpe après une technique est perçu par quelqu’un qui sait ce qu’il vient de faire."},
          {"label": "Je lui fais refaire la flexion, le signe comparable choisi avant", "correct": true, "feedback": "Réévaluer le signe comparable immédiatement après la technique est ce qui sépare un traitement d’un rituel. Et c’est le patient qui constate."},
          {"label": "J’attends la séance suivante pour voir s’il va mieux", "correct": false, "feedback": "S’il va mieux, l’histoire naturelle et la régression vers la moyenne y suffisent souvent : cela ne vous dira pas si la technique a servi."}
        ]},
       {"situation": "Deux semaines plus tard, il fait ses exercices une fois tous les trois jours au lieu de plusieurs fois par jour.",
        "question": "Que faites-vous ?",
        "options": [
          {"label": "Je change d’exercice : celui-ci ne marche pas", "correct": false, "feedback": "L’exercice n’a pas encore été fait. Son effet dépend du volume réalisé, pas du volume prescrit."},
          {"label": "Je cherche avec lui ce qui l’empêche de les faire, et je les adapte à ce qu’il fera vraiment", "correct": true, "feedback": "Aucune modalité n’est nettement supérieure aux autres : la meilleure est celle que le patient fera. L’observance est le vrai paramètre."},
          {"label": "J’ajoute des séances au cabinet pour compenser", "correct": false, "feedback": "Ajouter du passif ne remplace pas le volume d’exercice, et entretient le recours au soin."}
        ]}
     ]}$j$::jsonb,
     'Le fil du cas : le tableau dit quoi faire et le risque à quelle intensité, le signe comparable dit si une technique a servi, et l’exercice ne vaut que par ce que le patient fait vraiment.',
     0, 0),

    (v_ch, 'que_dire', 'L’entretien',
     'Au point des six semaines, M. Dupont vous fait une proposition. Que lui répondez-vous ?',
     $j${"decor": "cabinet", "personnage": "dupont", "expression": "raconte",
       "question": "Je reviens une fois par mois, pour l’entretien ? Comme mon voisin.",
       "options": [
         {"label": "Bien sûr, une séance par mois évitera les rechutes.", "correct": false,
          "feedback": "Vous installez la dépendance au soin que le cadrage devait éviter. Ce qui prévient les épisodes, d’après le parcours, c’est l’exercice, surtout associé à l’éducation.",
          "reaction": "Parfait, je prends rendez-vous pour toute l’année !", "expression": "soulage"},
         {"label": "Ce qui entretient votre dos, ce sont vos exercices et votre jardinage. On s’arrête là ; si un épisode revient, vous savez quoi faire, et vous pouvez revenir.", "correct": true,
          "feedback": "Vous lui rendez le résultat : c’est son mouvement qui l’entretient. L’exercice prévient les épisodes, surtout associé à l’éducation, et la porte reste ouverte.",
          "reaction": "C’est vrai que c’est moi qui ai fait le travail, finalement.", "expression": "soulage"},
         {"label": "Non, vous n’avez plus besoin de moi.", "correct": false,
          "feedback": "Juste sur le fond, mais sec : il repart sans savoir quoi faire si un épisode revient, alors que les récidives sont fréquentes.",
          "reaction": "Ah… Et si ça revient ?", "expression": "inquiet"}
       ]}$j$::jsonb, NULL, 0, 1),

    (v_ch, 'vrai_faux', 'Le socle',
     'Quatre affirmations sur le traitement. Lesquelles sont justes ?',
     $j${"statements": [
       {"label": "Rester actif fait partie du socle commun des recommandations.", "correct": true, "feedback": "Oui : rester actif, éducation, exercice, thérapie manuelle en appoint, et pas d’imagerie en l’absence de drapeau rouge."},
       {"label": "Une technique se choisit d’abord sur sa supériorité démontrée.", "correct": false, "feedback": "Non. Tous les traitements efficaces ont des effets modestes et comparables : le choix se fait sur le patient."},
       {"label": "Les exercices de stabilisation battent un exercice général bien mené.", "correct": false, "feedback": "Non. C’est la sélection du patient qui compte."},
       {"label": "Quand la douleur a cédé, le travail qui réduit les récidives commence.", "correct": true, "feedback": "Oui. C’est l’étape la plus souvent escamotée : on arrête la prise en charge au moment précis où commence ce travail."}
     ]}$j$::jsonb, NULL, 0, NULL);
  END IF;

  ---------------------------------------------------------------------------
  -- 3. Situations particulières
  ---------------------------------------------------------------------------
  IF NOT EXISTS (SELECT 1 FROM public.region_chapters WHERE module_id = v_module AND slug = 'cas-final-situations') THEN
    SELECT max(order_index) + 1 INTO v_pos FROM public.region_chapters WHERE module_id = v_module AND part = 'Situations particulières';
    UPDATE public.region_chapters SET order_index = order_index + 1 WHERE module_id = v_module AND order_index >= v_pos;

    INSERT INTO public.region_chapters (module_id, slug, title, subtitle, part, kind, summary, objectives, key_points, estimated_minutes, order_index, anime)
    VALUES (v_module, 'cas-final-situations',
      'Cas final : une journée au cabinet',
      'Une grossesse, une adolescente sportive, une patiente de 78 ans',
      'Situations particulières', 'cas_clinique',
      'Trois rendez-vous dans la même matinée : Sophie, enceinte de sept mois ; Léa, 15 ans, gymnaste ; Mme Lefèvre, 78 ans, ostéoporose connue. Les principes ne changent pas, le tri, les gestes et les mots s’adaptent.',
      $j$["Repérer les signes d’alerte propres à la grossesse","Adresser au bon niveau une lombalgie d’extension qui dure chez l’adolescent sportif","Adapter techniques, examen et discours chez le sujet âgé ostéoporotique"]$j$::jsonb,
      $j$["« C’est normal quand on est enceinte » n’est pas une prise en charge ; contractions, pyélonéphrite et pré-éclampsie se cherchent au tri.","Chez l’adolescent sportif, une lombalgie d’extension qui persiste au-delà de deux à trois semaines justifie un avis et une imagerie.","Ostéoporose connue ou probable : pas de haute vélocité ; l’équilibre fait partie de l’examen.","À tout âge, on maintient l’activité et l’on évite les étiquettes de fragilité."]$j$::jsonb,
      15, v_pos, true)
    RETURNING id INTO v_ch;

    INSERT INTO public.region_chapter_sections (chapter_id, title, body_html, order_index, personnage, expression, replique) VALUES
    (v_ch, 'Sophie, enceinte de sept mois',
     $t$<p>Sophie, 32 ans, enceinte de sept mois. Douleur lombaire depuis deux semaines, qui gêne son sommeil et son travail.</p><p><mark>Fréquente ne veut pas dire normale</mark> : la douleur retentit sur le sommeil, le travail et la vie quotidienne, et « c’est normal quand on est enceinte » n’est pas une prise en charge. Le tri de sécurité garde ses questions propres à la grossesse.</p>$t$,
     0, 'sophie', 'raconte', 'Tout le monde me dit que c’est normal, enceinte.'),
    (v_ch, 'Léa, 15 ans, gymnaste',
     $t$<p>Léa, 15 ans, gymnaste, fille de Mme Martin. Lombalgie d’extension, unilatérale, depuis un mois. Pas de douleur nocturne, pas de fièvre, examen neurologique normal.</p><p>À l’adolescence, la lombalgie ressemble à celle de l’adulte. Mais <mark>chez l’adolescente sportive en hyperextension, une lombalgie d’extension qui dure fait chercher une spondylolyse</mark>.</p>$t$,
     1, 'lea', 'douleur', 'Ça fait un mois que j’ai mal quand je me cambre. Je ne veux pas arrêter la gym.'),
    (v_ch, 'Mme Lefèvre, 78 ans',
     $t$<p>Mme Lefèvre, 78 ans, ostéoporose connue. Lombalgie mécanique depuis un mois, sans signe d’alerte au tri, sans chute récente. Elle marche moins, et elle a peur de tomber.</p><p>L’âge seul n’est pas un drapeau rouge, mais il augmente la probabilité de plusieurs causes spécifiques : <mark>le tri ne change pas de nature, il gagne en poids</mark>. Les techniques et l’exercice s’adaptent.</p>$t$,
     2, 'lefevre', 'reflechit', 'À mon âge, c’est l’usure. On n’y peut plus grand-chose, non ?');

    INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
    (v_ch, 'scene', 'Trois rendez-vous', NULL,
     $j${"decor": "salle-attente", "repliques": [
       {"personnage": "osteo", "expression": "debout", "texte": "Trois rendez-vous ce matin : une grossesse, une adolescente sportive, une patiente de 78 ans."},
       {"personnage": "sophie", "expression": "raconte", "texte": "J’ai mal au bas du dos depuis deux semaines. On me dit que c’est normal, enceinte."},
       {"personnage": "lea", "expression": "reflechit", "texte": "Moi, c’est quand je me cambre à la poutre."},
       {"personnage": "lefevre", "expression": "douleur", "texte": "Et moi, mon médecin dit que c’est l’usure."},
       {"personnage": "osteo", "expression": "attention", "texte": "Les mêmes principes pour les trois. Mais pas le même tri, ni les mêmes gestes, ni les mêmes mots."}
     ]}$j$::jsonb, NULL, 0, -1),

    (v_ch, 'tri_drapeaux', 'Sophie : ça peut attendre ?',
     'Cinq situations possibles chez Sophie. Lesquelles imposent de l’adresser sans attendre ?',
     $j${"niveaux": ["Sans attendre", "Prise en charge au cabinet"], "items": [
       {"label": "Une douleur lombaire rythmée, par vagues, avec un durcissement du ventre.", "niveau": "Sans attendre",
        "feedback": "Avant le terme, c’est une contraction jusqu’à preuve du contraire : maternité, sans attendre."},
       {"label": "De la fièvre, des brûlures urinaires, une douleur à l’ébranlement de la fosse lombaire.", "niveau": "Sans attendre",
        "feedback": "Pyélonéphrite, plus fréquente pendant la grossesse et plus grave : avis urgent."},
       {"label": "Des maux de tête inhabituels, des troubles visuels, une douleur épigastrique en barre.", "niveau": "Sans attendre",
        "feedback": "Signes possibles de pré-éclampsie, surtout au troisième trimestre : urgence."},
       {"label": "Une douleur lombaire qui varie avec la position et gêne le sommeil.", "niveau": "Prise en charge au cabinet",
        "feedback": "Fréquente, pas normale : exercice adapté, positions adaptées, thérapie manuelle douce, et une explication."},
       {"label": "Une douleur fessière aggravée par la marche, avec un ASLR positif.", "niveau": "Prise en charge au cabinet",
        "feedback": "Douleur de ceinture pelvienne : travail de transfert de charge, et une ceinture pelvienne peut soulager les périodes de charge."}
     ]}$j$::jsonb, NULL, 0, 0),

    (v_ch, 'que_dire', 'Je peux continuer la gym ?',
     'Léa vous pose la question qui compte pour elle. Que lui répondez-vous ?',
     $j${"decor": "cabinet", "personnage": "lea", "expression": "inquiet",
       "question": "Je peux continuer la gym ? J’ai une compétition dans deux semaines.",
       "options": [
         {"label": "Ce n’est rien, continue normalement, ça passera.", "correct": false,
          "feedback": "Persistante au-delà de deux à trois semaines, une lombalgie d’extension chez une adolescente sportive justifie un avis et une imagerie, sous quelques jours.",
          "reaction": "Super, je m’entraîne à fond, alors !", "expression": "soulage"},
         {"label": "Ta douleur dure depuis un mois et elle vient quand tu te cambres : je veux l’avis d’un médecin, qui demandera sans doute une imagerie. En attendant, on adapte ce qui déclenche, sans arrêter de bouger.", "correct": true,
          "feedback": "Vous adressez au bon niveau, sans dramatiser, en maintenant l’activité et en adaptant temporairement ce qui déclenche.",
          "reaction": "D’accord. Tant que je peux continuer à m’entraîner un peu.", "expression": "soulage"},
         {"label": "Tu as le dos fragile : il va falloir arrêter la gym.", "correct": false,
          "feedback": "« Dos fragile » est une étiquette qui suit un enfant pendant des années. On maintient l’activité et le sport, en adaptant temporairement ce qui déclenche.",
          "reaction": "Arrêter ? Mais c’est toute ma vie…", "expression": "inquiet"}
       ]}$j$::jsonb, NULL, 0, 1),

    (v_ch, 'cas_etape', 'Mme Lefèvre',
     'Avancez étape par étape. Chaque choix est corrigé avant de passer à la suite.',
     $j${"steps": [
       {"situation": "Ostéoporose connue. Le segment lombaire est raide et douloureux.",
        "question": "Quelle technique écartez-vous ?",
        "options": [
          {"label": "La haute vélocité", "correct": true, "feedback": "Ostéoporose connue ou probable : pas de technique à haute vélocité, préférence pour les mobilisations, et pas de flexion forcée sous charge."},
          {"label": "Les mobilisations", "correct": false, "feedback": "Ce sont au contraire les techniques à préférer chez elle."},
          {"label": "L’exercice", "correct": false, "feedback": "L’exercice est aussi utile au sujet âgé qu’au plus jeune."}
        ]},
       {"situation": "Elle dit avoir peur de tomber, et elle marche moins.",
        "question": "Qu’ajoutez-vous à l’examen ?",
        "options": [
          {"label": "L’équilibre : appui sur une jambe, lever d’une chaise, marche", "correct": true, "feedback": "C’est souvent là que se joue l’autonomie, plus que dans la douleur. Et la hanche est examinée systématiquement."},
          {"label": "Une radiographie pour mesurer l’usure", "correct": false, "feedback": "Les images d’arthrose et de discopathie sont présentes chez presque tous les sujets âgés sans douleur : elles ne diraient rien de sa plainte."},
          {"label": "Rien de plus : l’équilibre ne relève pas du dos", "correct": false, "feedback": "Les programmes qui associent renforcement et équilibre réduisent les chutes d’environ un quart. Pour une patiente ostéoporotique, une chute évitée est une fracture évitée."}
        ]},
       {"situation": "« À mon âge, c’est l’usure, non ? »",
        "question": "Que lui répondez-vous ?",
        "options": [
          {"label": "« Oui, c’est l’usure, il faut faire avec. »", "correct": false, "feedback": "La phrase la plus fréquente et l’une des plus nuisibles : elle annonce une dégradation irréversible et décourage le mouvement."},
          {"label": "« Votre dos a vécu, comme le reste, et il garde une grande capacité à se renforcer. On va s’en servir. »", "correct": true, "feedback": "Et l’on fixe des objectifs concrets : marcher jusqu’au marché, jardiner, porter ses petits-enfants."},
          {"label": "« Ce n’est rien, vous n’avez rien. »", "correct": false, "feedback": "Nier la douleur ne rassure pas et ne donne aucune prise. Son dos a vécu, et il garde une capacité à se renforcer."}
        ]}
     ]}$j$::jsonb,
     'Le fil du cas : avec l’âge, le tri gagne en poids, les techniques s’adaptent, l’équilibre entre dans l’examen, et le discours garde la porte du mouvement ouverte.',
     0, 2);
  END IF;

  ---------------------------------------------------------------------------
  -- 4. Orienter (et Déjouer les pièges)
  ---------------------------------------------------------------------------
  IF NOT EXISTS (SELECT 1 FROM public.region_chapters WHERE module_id = v_module AND slug = 'cas-final-orienter') THEN
    SELECT max(order_index) + 1 INTO v_pos FROM public.region_chapters WHERE module_id = v_module AND part = 'Orienter';
    UPDATE public.region_chapters SET order_index = order_index + 1 WHERE module_id = v_module AND order_index >= v_pos;

    INSERT INTO public.region_chapters (module_id, slug, title, subtitle, part, kind, summary, objectives, key_points, estimated_minutes, order_index, anime)
    VALUES (v_module, 'cas-final-orienter',
      'Cas final : neuf semaines, et un plateau',
      'Un bassin « décalé », une IRM réclamée, un avis à demander',
      'Orienter', 'cas_clinique',
      'Thomas arrive au point fixé à neuf semaines : une sciatique qui ne progresse plus, un bassin qu’on lui a dit « décalé », une IRM qu’il réclame. Ce cas reprend les parties « Déjouer les pièges » et « Orienter » : les tests et les croyances à abandonner, l’imagerie, le niveau de réorientation et le courrier.',
      $j$["Répondre à une croyance installée par un autre praticien sans le dénigrer","Situer le bon niveau de réorientation","Rédiger un courrier qui obtient un rendez-vous et une réponse"]$j$::jsonb,
      $j$["Une asymétrie palpée ne prouve rien : on suit ce qui se mesure, le déficit, le réflexe, le signe comparable.","Une radiculalgie invalidante qui persiste au-delà de six à huit semaines de traitement bien conduit justifie un avis programmé.","Un courrier utile nomme des constats, donne la chronologie, pose une question précise et dit ce que vous continuez à faire.","Réorienter n’interrompt pas le suivi : les deux prises en charge peuvent coexister."]$j$::jsonb,
      15, v_pos, true)
    RETURNING id INTO v_ch;

    INSERT INTO public.region_chapter_sections (chapter_id, title, body_html, order_index, personnage, expression, replique) VALUES
    (v_ch, 'Le dossier',
     $t$<p>Thomas, 29 ans, développeur. Lombosciatalgie S1 gauche depuis neuf semaines : Lasègue positif, réflexe achilléen diminué, force conservée, état stable. Huit séances associant thérapie manuelle, neuromobilisation et exercice : une amélioration d’environ 30 %, puis un plateau depuis trois semaines. Le retentissement professionnel est important.</p><p>Ce cas reprend les parties « Déjouer les pièges » et « Orienter » : les tests et les croyances à abandonner, l’imagerie, la réorientation et le courrier.</p>$t$,
     0, 'thomas', 'raconte', 'Un collègue m’a envoyé chez son praticien. Il m’a dit que mon bassin était décalé.'),
    (v_ch, 'L’IRM',
     $t$<p>Sa demande n’arrive plus au même moment. Au début de l’épisode, une radiculalgie sans drapeau rouge ni déficit progressif n’était pas une indication d’imagerie. Aujourd’hui, <mark>une radiculalgie invalidante persiste au-delà de six à huit semaines de traitement bien conduit</mark> : c’est un motif d’avis programmé, et l’imagerie fait partie de ce que le confrère discutera, notamment en vue d’une infiltration.</p><p>Le chapitre sur l’imagerie donne la réponse en trois temps : reconnaître la demande, expliquer le raisonnement, donner le critère de déclenchement. Ici, le critère est atteint.</p>$t$,
     1, 'thomas', 'inquiet', 'Avec une IRM, au moins, on saurait.'),
    (v_ch, 'Le lui dire',
     $t$<p>Reste à l’annoncer. Le patient entend souvent « je ne peux plus rien pour vous ». <mark>La date de réévaluation, annoncée dès la première séance, rend ce moment attendu</mark> au lieu d’être vécu comme un abandon : il est arrivé.</p>$t$,
     2, 'osteo', 'debout', 'Passer la main est un acte de soin, pas un échec.');

    INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
    (v_ch, 'scene', 'Neuf semaines', NULL,
     $j${"decor": "cabinet", "repliques": [
       {"personnage": "thomas", "expression": "raconte", "texte": "Neuf semaines… Ça allait mieux au début, et depuis trois semaines, plus rien ne bouge."},
       {"personnage": "osteo", "expression": "attention", "texte": "C’est exactement le point qu’on s’était donné. On fait le bilan ensemble."},
       {"personnage": "thomas", "expression": "inquiet", "texte": "Entre-temps, un autre praticien m’a dit que mon bassin était décalé. Et je veux une IRM, pour savoir, enfin."},
       {"personnage": "osteo", "expression": "sourire", "texte": "On reprend tout ça dans l’ordre : ce qu’il vous a dit, l’IRM, et la suite."}
     ]}$j$::jsonb, NULL, 0, -1),

    (v_ch, 'que_dire', 'Le bassin décalé',
     'Thomas vous raconte la séance chez l’autre praticien. Que lui répondez-vous ?',
     $j${"decor": "cabinet", "personnage": "thomas", "expression": "reflechit",
       "question": "Il a mis ses pouces sur mon bassin : un côté plus haut que l’autre. Il m’a remis en place. C’est ça, mon problème ?",
       "options": [
         {"label": "Oui, un bassin décalé peut expliquer votre sciatique.", "correct": false,
          "feedback": "Ce test fait partie de ceux qu’il faut cesser d’utiliser : l’asymétrie des repères pelviens est fréquente chez des sujets sans aucune douleur, et après une manipulation jugée correctrice, la mesure ne retrouve aucun changement de position.",
          "reaction": "Alors il faut que j’y retourne pour qu’il me le remette ?", "expression": "reflechit"},
         {"label": "Ce test ne permet pas de conclure : beaucoup de gens sans douleur ont un bassin asymétrique, et rien ne se « remet en place ». Votre douleur vient de la racine nerveuse, et c’est elle qu’on suit, avec le réflexe et le Lasègue.", "correct": true,
          "feedback": "Vous corrigez sans dénigrer le confrère, et vous ramenez à ce qui se mesure et qui sert la décision.",
          "reaction": "D’accord. Donc on regarde ce qui se mesure vraiment.", "expression": "soulage"},
         {"label": "Ce praticien raconte n’importe quoi, n’y retournez pas.", "correct": false,
          "feedback": "Juste sur le test, maladroit sur le reste : dénigrer un confrère inquiète le patient sans rien lui expliquer. Dites ce que le test ne permet pas de conclure.",
          "reaction": "Je ne sais plus qui croire…", "expression": "inquiet"}
       ]}$j$::jsonb, NULL, 0, 0),

    (v_ch, 'tri_drapeaux', 'Quel niveau ?',
     'Thomas aujourd’hui, et ce qui changerait la donne. Classez chaque situation dans son niveau de réorientation.',
     $j${"niveaux": ["Le jour même", "Sous quelques jours", "Avis programmé"], "items": [
       {"label": "Thomas aujourd’hui : un plateau à neuf semaines, un déficit stable, un retentissement professionnel important.", "niveau": "Avis programmé",
        "feedback": "Radiculalgie invalidante persistant au-delà de six à huit semaines de traitement bien conduit : niveau 3."},
       {"label": "S’il décrivait une hypoesthésie périnéale et une difficulté à uriner.", "niveau": "Le jour même",
        "feedback": "Syndrome de la queue de cheval, même incomplet : urgences, organisées et non simplement conseillées, avec un courrier."},
       {"label": "Si un déficit moteur apparaissait et s’aggravait rapidement.", "niveau": "Le jour même",
        "feedback": "Un déficit moteur sévère ou rapidement progressif relève du niveau 1."},
       {"label": "Si un déficit moteur modéré apparaissait, puis restait stable.", "niveau": "Sous quelques jours",
        "feedback": "Déficit moteur modéré et stable : niveau 2."},
       {"label": "S’il avait de la fièvre, sans signe de gravité immédiate.", "niveau": "Sous quelques jours",
        "feedback": "Lombalgie fébrile sans signe de gravité immédiate : niveau 2."}
     ]}$j$::jsonb, NULL, 0, 1),

    (v_ch, 'qcm', 'Le courrier',
     'Vous adressez Thomas pour un avis. Quel courrier envoyez-vous ?',
     $j${"options": [
       {"label": "« Merci de voir ce patient pour sa sciatique qui ne passe pas. »", "correct": false,
        "feedback": "Ni constats, ni chronologie, ni question : « merci de voir » n’obtient ni rendez-vous rapide ni réponse utile."},
       {"label": "« Patient de 29 ans, lombosciatalgie S1 gauche depuis 9 semaines, Lasègue positif, réflexe achilléen diminué, force conservée. Huit séances (thérapie manuelle, neuromobilisation, exercice) : amélioration d’environ 30 %, plateau depuis trois semaines, retentissement professionnel important. Je vous l’adresse pour avis sur la suite, notamment discussion d’une imagerie et d’une infiltration. Je poursuis le suivi en parallèle. »", "correct": true,
        "feedback": "Les quatre éléments y sont : des constats, une chronologie, une question précise, et ce que vous continuez à faire."},
       {"label": "« Patient présentant un déficit neurologique et un bassin en antériorité gauche. Je pense à une hernie discale. »", "correct": false,
        "feedback": "Une impression (« déficit neurologique ») au lieu de constats, un test qui ne permet pas de conclure, un diagnostic avancé, et aucune question posée."}
     ]}$j$::jsonb, NULL, 1, 1),

    (v_ch, 'que_dire', 'Vous me lâchez ?',
     'Vous annoncez à Thomas que vous demandez un avis. Que lui répondez-vous ?',
     $j${"decor": "cabinet", "personnage": "thomas", "expression": "inquiet",
       "question": "Donc vous me lâchez ?",
       "options": [
         {"label": "Je ne peux plus rien pour vous, il faut voir un spécialiste.", "correct": false,
          "feedback": "C’est exactement la phrase que le patient redoute : elle transforme une étape prévue en abandon.",
          "reaction": "Neuf semaines pour rien, alors.", "expression": "douleur"},
         {"label": "Nous avons obtenu environ 30 %, et nous sommes sur un plateau. Il nous manque un avis pour savoir si on continue comme ça ou si on change de stratégie. Je continue à vous suivre pendant ce temps.", "correct": true,
          "feedback": "La formulation du chapitre « Réorienter » : le résultat obtenu, le plateau, ce qu’on attend de l’avis, et la continuité du suivi.",
          "reaction": "D’accord. On avait dit qu’on ferait le point, c’est logique.", "expression": "soulage"},
         {"label": "C’est sûrement une hernie, il faudra peut-être opérer.", "correct": false,
          "feedback": "Vous posez un diagnostic et un pronostic qui ne vous appartiennent pas, et vous inquiétez sans rien apporter.",
          "reaction": "Opérer ? À 29 ans ?", "expression": "inquiet"}
       ]}$j$::jsonb, NULL, 0, 2);
  END IF;
END
$do$;
