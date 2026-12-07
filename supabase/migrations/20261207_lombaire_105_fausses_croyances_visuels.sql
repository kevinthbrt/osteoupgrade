-- « Les fausses croyances » : le chapitre pilote rejoint les autres.
-- Visuels interactifs (gainage comparé, imagerie chez les sujets sans douleur,
-- les trois conseils de repos, les sept phrases à retourner) et mise en
-- évidence du texte. Le texte lu ne change pas : la migration le vérifie.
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
   WHERE m.slug = 'lombaire' AND c.slug = 'fausses-croyances';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre fausses-croyances absent';
  END IF;

  -- Visuels interactifs.
  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"comparatif","paragraphe":0,"titre":"Pourquoi renforcer",
       "colonnes":["Ce qu’on disait","Ce qui tient"],
       "lignes":[
         {"critere":"Le transverse","a":"Un retard d’activation présenté comme causal","b":"Une hypothèse qui n’a pas résisté aux travaux ultérieurs"},
         {"critere":"La raison de renforcer","a":"Corriger un verrou","b":"La raison ordinaire qui rend l’exercice utile"}
       ],
       "pied":"Les exercices de stabilisation ne font pas mieux qu’un exercice général bien conduit."}]$j$::jsonb
   WHERE chapter_id = v_ch AND order_index = 4;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Section gainage : %', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"titre":"Chez des sujets sans aucune douleur",
       "intro":"Retournez chaque carte : ce que l’imagerie trouve chez des gens qui n’ont jamais eu mal.",
       "cartes":[
         {"emoji":"💿","titre":"Dégénérescence discale","texte":"Une majorité des quarantenaires."},
         {"emoji":"🫧","titre":"Protrusion","texte":"Environ un tiers des quarantenaires."},
         {"emoji":"🦴","titre":"Arthrose facettaire","texte":"Quasi universelle après 60 ans."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND order_index = 5;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Section imagerie : %', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"remplace":true,"titre":"Trois conseils, ce que disent les données",
       "cartes":[
         {"emoji":"🛏️","titre":"Le repos au lit","texte":"Déconseillé par toutes les recommandations : il ralentit la récupération."},
         {"emoji":"🩹","titre":"La ceinture lombaire","texte":"Son port prolongé à visée thérapeutique n’est pas recommandé."},
         {"emoji":"📦","titre":"Éviter de porter","texte":"L’évitement d’activité est l’un des meilleurs prédicteurs d’incapacité à un an."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND order_index = 6;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Section repos : %', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":1,"titre":"Sept phrases à retourner",
       "intro":"Devant, ce qu’on entend en cabinet ; derrière, ce que le chapitre propose à la place.",
       "cartes":[
         {"titre":"« Vous avez une vertèbre déplacée »","texte":"« Ce segment est douloureux et il bouge moins bien en ce moment. »"},
         {"titre":"« Tenez-vous droit »","texte":"« Il n’y a pas de bonne position, il y a des positions qu’on garde trop longtemps. »"},
         {"titre":"« Pliez les genoux, n’arrondissez jamais le dos »","texte":"« Votre dos sait plier. On va augmenter progressivement ce que vous tolérez. »"},
         {"titre":"« Gainez le transverse »","texte":"« On va renforcer, oui, mais parce qu’un dos plus endurant supporte mieux votre journée. »"},
         {"titre":"« Avec l’arthrose et la hernie que vous avez… »","texte":"« C’est comme les rides : le signe que le dos a vécu, pas qu’il est abîmé. »"},
         {"titre":"« Reposez-vous, mettez une ceinture »","texte":"« Restez actif. Ce sera inconfortable les premiers jours, ce n’est pas dangereux. »"},
         {"titre":"« Ça a bien craqué, c’est remis »","texte":"Ne pas commenter le bruit : « regardez, ce mouvement qui vous faisait mal tout à l’heure. »"}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND order_index = 8;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Section règle générale : %', v_n; END IF;

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections s
     SET body_html = replace(s.body_html, x.extrait, x.balise)
    FROM (VALUES
      (0, 'Elle devient une consigne de vie, et elle nous survit.',
          '<mark>Elle devient une consigne de vie, et elle nous survit.</mark>'),
      (1, 'Aucune mesure ne retrouve de déplacement corrigé après manipulation',
          '<mark>Aucune mesure ne retrouve de déplacement corrigé après manipulation</mark>'),
      (2, 'c’est l’immobilité prolongée dans n’importe quelle position qui pose problème, pas la position elle-même',
          '<mark>c’est l’immobilité prolongée dans n’importe quelle position qui pose problème, pas la position elle-même</mark>'),
      (3, 'arrondir le dos n’est pas, en soi, la cause',
          '<mark>arrondir le dos n’est pas, en soi, la cause</mark>'),
      (4, 'Les exercices de stabilisation ne font pas mieux qu’un exercice général bien conduit.',
          '<mark>Les exercices de stabilisation ne font pas mieux qu’un exercice général bien conduit.</mark>'),
      (5, 'Ces images sont des marqueurs d’âge, pas des explications de symptôme.',
          '<mark>Ces images sont des marqueurs d’âge, pas des explications de symptôme.</mark>'),
      (6, 'L’évitement d’activité est l’un des meilleurs prédicteurs d’incapacité à un an.',
          '<mark>L’évitement d’activité est l’un des meilleurs prédicteurs d’incapacité à un an.</mark>'),
      (7, 'ne prédit pas le résultat clinique',
          '<mark>ne prédit pas le résultat clinique</mark>'),
      (8, 'Une explication qui réduit la menace, qui rend le mouvement possible et qui rend le patient autonome vaut mieux qu’une explication précise mais fausse.',
          '<mark>Une explication qui réduit la menace, qui rend le mouvement possible et qui rend le patient autonome vaut mieux qu’une explication précise mais fausse.</mark>')
    ) AS x(ordre, extrait, balise)
   WHERE s.chapter_id = v_ch AND s.order_index = x.ordre
     AND s.body_html NOT LIKE '%<mark>%'
     AND position(x.extrait IN s.body_html) > 0;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html,
       'environ un tiers', '<span class="chiffre">environ un tiers</span>'),
       'après 60 ans', '<span class="chiffre">après 60 ans</span>')
   WHERE chapter_id = v_ch AND order_index = 5 AND body_html NOT LIKE '%class="chiffre"%';

  SELECT count(*) INTO v_n FROM public.region_chapter_sections
   WHERE chapter_id = v_ch AND body_html LIKE '%<mark>%';
  IF v_n <> 9 THEN
    RAISE EXCEPTION 'Mise en évidence : % section(s) sur 9', v_n;
  END IF;

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;
