-- Deuxième chapitre mis en scène : « Trois catégories, pas cinquante »
-- (slug classification). Voir docs/PARCOURS_ANIMES.md.
--
-- Le texte des sections ne change pas d'une lettre : on ajoute un personnage
-- par section, une scène d'ouverture, un « Que dites-vous ? » sur la
-- lombalgie non spécifique, un tri « Dans quel bac ? » et un QCM sur la
-- grille HAS, puis la mise en évidence (surligneur, chiffres, alertes).
--
-- L'ouverture utilise pour l'instant les personnages découpés sur le décor
-- du cabinet ; elle passera sur le plan ch2-ouverture quand il sera livré.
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
   WHERE m.slug = 'lombaire' AND c.slug = 'classification';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre classification absent';
  END IF;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  -- Personnages
  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Catégorie 1 : la pathologie spécifique', 'osteo', 'attention',
       'Moins de 5 % des patients. Mais c’est la seule catégorie où un retard se paie cher.'),
      ('Catégorie 2 : la douleur radiculaire', 'dupont', 'douleur',
       'Ça me descend jusqu’au pied, comme une décharge !'),
      ('Catégorie 3 : la lombalgie non spécifique', 'dupont', 'reflechit',
       'Non spécifique… Ça veut dire qu’on ne sait pas ce que j’ai ?'),
      ('Les limites du modèle', 'scientifique', 'presente',
       'Trois bacs pour la sécurité. Pour choisir le traitement, il faudra trois autres questions.'),
      ('Le tri se joue à l’interrogatoire', 'osteo', 'sourire',
       'Quand vous avez fini de raconter, je sais déjà ce que je vais tester.'),
      ('La seconde grille : durée et risque (HAS)', 'dupont', 'inquiet',
       'Deux mois que ça dure… Je suis devenu chronique ?')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 6 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 6', v_n;
  END IF;

  -- Activités
  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Trois bacs', 'On ne trouve rien ?', 'Dans quel bac ?', 'Où en est-il ?');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Trois bacs', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "osteo", "expression": "sourire", "texte": "Avant de chercher quel tissu vous fait mal, j’ai une seule question en tête : dans quel bac vous ranger."},
     {"personnage": "dupont", "expression": "reflechit", "texte": "Un bac ? Je ne suis pas un dossier !"},
     {"personnage": "osteo", "expression": "debout", "texte": "Trois bacs, pas cinquante. Une maladie à ne pas manquer, un nerf qui souffre, ou un dos douloureux sans cause grave."},
     {"personnage": "dupont", "expression": "raconte", "texte": "Et comment vous savez dans lequel je vais ?"},
     {"personnage": "osteo", "expression": "sourire", "texte": "Presque tout se décide pendant que vous me racontez. Allez-y, je vous écoute."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'que_dire', 'On ne trouve rien ?',
   'M. Dupont revient de chez son médecin, inquiet. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "dupont", "expression": "reflechit",
     "question": "La radio ne montre rien. Alors c’est dans ma tête ?",
     "options": [
       {"label": "C’est une lombalgie non spécifique : on ne sait pas d’où ça vient.", "correct": false, "expression": "inquiet",
        "reaction": "Même vous, vous ne savez pas ? Alors personne ne peut me soigner…",
        "feedback": "Le terme est exact, mais le patient entend « on ne trouve rien », donc « c’est imaginaire » ou « c’est sans issue ». L’étiquette se traduit, elle ne se récite pas."},
       {"label": "Pas du tout. Votre dos est douloureux, sensibilisé, et ça vient bien du rachis. Ce qu’on ne peut pas dire, c’est quel tissu exactement, et pour votre traitement ça ne change presque rien.", "correct": true, "expression": "soulage",
        "reaction": "D’accord. Donc c’est bien réel, et on peut quand même s’en occuper.",
        "feedback": "La douleur est reconnue comme réelle et rachidienne, l’incertitude porte sur le tissu et non sur la gravité, et elle est présentée comme sans conséquence pour la suite."},
       {"label": "Non, c’est sûrement un disque qui frotte. Je vais le remettre en place.", "correct": false, "expression": "douleur",
        "reaction": "Un disque qui frotte ? Il faut faire attention à chaque mouvement, alors ?",
        "feedback": "Inventer une lésion précise rassure une minute et inquiète ensuite : le patient retient un dos fragile, qui se déplace, et qui dépend de vous pour être « remis »."}
     ]}$j$::jsonb,
   NULL, 1, 2),

  (v_ch, 'tri_drapeaux', 'Dans quel bac ?',
   'Six patients, six histoires. Rangez chacun dans sa catégorie à partir de l’interrogatoire seul.',
   $j${"niveaux": ["Pathologie spécifique", "Douleur radiculaire", "Lombalgie non spécifique"], "items": [
     {"label": "Femme de 72 ans, ostéoporose, corticoïdes au long cours. Douleur dorsolombaire brutale après s’être assise lourdement.", "niveau": "Pathologie spécifique",
      "feedback": "Âge, ostéoporose, corticothérapie et traumatisme minime : le tableau de la fracture vertébrale par fragilité."},
     {"label": "Homme de 45 ans. Douleur de la fesse et de l’arrière de la cuisse qui s’arrête au-dessus du genou, sans fourmillements, examen neurologique normal.", "niveau": "Lombalgie non spécifique",
      "feedback": "C’est le piège : une douleur somatique référée, qui ne dépasse pas le genou, sans trajet systématisé ni déficit. Ce n’est pas une sciatique."},
     {"label": "Homme de 38 ans. Douleur en décharge sur la face latérale de la jambe jusqu’au dos du pied, fourmillements dans le même territoire, Lasègue qui reproduit la douleur.", "niveau": "Douleur radiculaire",
      "feedback": "Sous le genou, trajet systématisé, paresthésies dans le même territoire, test neurodynamique positif : une radiculalgie L5."},
     {"label": "Homme de 28 ans. Mal au dos depuis six mois, réveillé en seconde partie de nuit, raideur matinale de plus de 45 minutes qui s’améliore en bougeant.", "niveau": "Pathologie spécifique",
      "feedback": "Début avant 45 ans, douleur inflammatoire nocturne, dérouillage long amélioré par l’activité : une spondyloarthrite axiale à adresser."},
     {"label": "Femme de 35 ans. Lumbago depuis quatre jours après une journée de jardinage, douleur en barre, mieux quand elle bouge.", "niveau": "Lombalgie non spécifique",
      "feedback": "Douleur mécanique, récente, déclenchée par un effort habituel, sans signe d’alerte ni irradiation : le cas le plus fréquent."},
     {"label": "Homme de 70 ans. Douleur des deux mollets à la marche qui l’oblige à s’asseoir ou à se pencher en avant, aucune gêne à vélo.", "niveau": "Douleur radiculaire",
      "feedback": "Claudication neurogène de la sténose : soulagée par la flexion, ce qui la distingue d’une claudication artérielle, qui gênerait aussi à vélo."}
   ]}$j$::jsonb,
   'Le tri ne demande ni imagerie ni test : chacun de ces patients est classé par ce qu’il raconte. L’examen viendra confirmer l’hypothèse.',
   2, 4),

  (v_ch, 'qcm', 'Où en est-il ?',
   'M. Dupont a mal depuis six semaines. Il est en arrêt de travail, évite de se pencher « pour ne pas abîmer son dos » et pense que ça ne passera jamais. Où le placez-vous dans la grille de la HAS ?',
   $j${"options": [
     {"label": "Poussée aiguë", "correct": false,
      "feedback": "La poussée aiguë décrit une intensification temporaire. Elle laisse de côté ce qui compte ici : les facteurs de mauvais pronostic."},
     {"label": "Lombalgie à risque de chronicité", "correct": true,
      "feedback": "Oui : moins de trois mois, mais peur du mouvement, arrêt de travail et faible attente de guérison. C’est le moment où l’on peut encore infléchir la trajectoire."},
     {"label": "Lombalgie chronique", "correct": false,
      "feedback": "Pas encore : la chronicité commence à trois mois. L’étiqueter chronique maintenant, c’est lui annoncer la suite au lieu de l’empêcher."},
     {"label": "Aucune : sans drapeau rouge, il n’y a rien à classer", "correct": false,
      "feedback": "Le tri en trois catégories dit ce qu’il a ; la grille de la HAS dit où il en est. Les deux s’appliquent à tous les patients."}
   ]}$j$::jsonb,
   'Le repérage du risque se fait dès la première consultation avec un outil validé (STarT Back ou Örebro) : on y revient dans le chapitre sur les drapeaux jaunes.',
   3, 5);

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'moins de 5 %', '<span class="chiffre">moins de 5 %</span>'), 'c’est la seule catégorie où manquer le diagnostic expose à un dommage irréversible', '<mark>c’est la seule catégorie où manquer le diagnostic expose à un dommage irréversible</mark>')
   WHERE chapter_id = v_ch AND title = 'Catégorie 1 : la pathologie spécifique' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'une douleur qui descend sous le genou, de trajet systématisé', '<mark>une douleur qui descend sous le genou, de trajet systématisé</mark>'), 'la douleur somatique référée', '<strong>la douleur somatique référée</strong>'), 'sans dépasser le genou, sans systématisation ni déficit', '<mark>sans dépasser le genou, sans systématisation ni déficit</mark>')
   WHERE chapter_id = v_ch AND title = 'Catégorie 2 : la douleur radiculaire' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, '85 à 90 %', '<span class="chiffre">85 à 90 %</span>'), 'on ne peut pas attribuer la douleur à un tissu identifié de façon fiable et reproductible', '<mark>on ne peut pas attribuer la douleur à un tissu identifié de façon fiable et reproductible</mark>'), '« on ne trouve rien »', '<span class="alerte">« on ne trouve rien »</span>')
   WHERE chapter_id = v_ch AND title = 'Catégorie 3 : la lombalgie non spécifique' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'un outil de sécurité, pas une théorie de la douleur', '<mark>un outil de sécurité, pas une théorie de la douleur</mark>'), 'quel mécanisme de douleur domine, quel profil de réponse au traitement, et quel risque de chronicisation', '<mark>quel mécanisme de douleur domine, quel profil de réponse au traitement, et quel risque de chronicisation</mark>')
   WHERE chapter_id = v_ch AND title = 'Les limites du modèle' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'classe le patient avant l’examen physique', '<mark>classe le patient avant l’examen physique</mark>'), 'des questions posées à une hypothèse déjà formulée', '<strong>des questions posées à une hypothèse déjà formulée</strong>')
   WHERE chapter_id = v_ch AND title = 'Le tri se joue à l’interrogatoire' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'trois mois', '<span class="chiffre">trois mois</span>'), 'c’est la seule où l’on peut encore infléchir la trajectoire', '<mark>c’est la seule où l’on peut encore infléchir la trajectoire</mark>'), 'dès la première consultation', '<mark>dès la première consultation</mark>')
   WHERE chapter_id = v_ch AND title = 'La seconde grille : durée et risque (HAS)' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;
