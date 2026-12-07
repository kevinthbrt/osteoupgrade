-- Mise en évidence du texte du chapitre 1 (« La lombalgie en chiffres ») :
-- surligneur pour l'idée essentielle, chiffres clés en violet, termes en gras.
-- Voir les règles .region-html dans app/globals.css et docs/PARCOURS_ANIMES.md.
--
-- Seules des balises sont ajoutées : le texte lu ne change pas d'une lettre,
-- ce que la migration vérifie avant de valider. Rejouable : une section déjà
-- mise en évidence n'est pas retouchée.

DO $do$
DECLARE
  v_ch UUID;
  v_avant TEXT;
  v_apres TEXT;
BEGIN
  SELECT c.id INTO v_ch
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE m.slug = 'lombaire' AND c.slug = 'epidemiologie';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre epidemiologie absent';
  END IF;

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(replace(body_html, 'première place mondiale des causes d’années vécues avec incapacité', '<mark>première place mondiale des causes d’années vécues avec incapacité</mark>'), '80 %', '<span class="chiffre">80 %</span>'), 'probabilité pré-test', '<strong>probabilité pré-test</strong>'), 'disposer d’un filtre suffisamment fiable pour ne pas la laisser passer', '<mark>disposer d’un filtre suffisamment fiable pour ne pas la laisser passer</mark>')
   WHERE chapter_id = v_ch AND title = 'Le premier problème de santé du monde' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(replace(replace(replace(replace(replace(replace(body_html, 'l’essentiel de la réduction de douleur et d’incapacité se produit dans le premier mois', '<mark>l’essentiel de la réduction de douleur et d’incapacité se produit dans le premier mois</mark>'), 'un tiers des patients', '<span class="chiffre">un tiers des patients</span>'), 'deux tiers', '<span class="chiffre">deux tiers</span>'), '69 %', '<span class="chiffre">69 %</span>'), '40 %', '<span class="chiffre">40 %</span>'), '90 %', '<span class="chiffre">90 %</span>'), 'S’améliorer nettement n’est pas guérir complètement', '<mark>S’améliorer nettement n’est pas guérir complètement</mark>'), 'Deux erreurs symétriques', '<strong>Deux erreurs symétriques</strong>'), 'c’est précisément le moment où la trajectoire se joue', '<mark>c’est précisément le moment où la trajectoire se joue</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce que devient un épisode' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(replace(replace(replace(replace(body_html, 'Premier fait', '<strong>Premier fait</strong>'), 'Deuxième fait', '<strong>Deuxième fait</strong>'), 'Troisième fait', '<strong>Troisième fait</strong>'), 'la corrélation entre les images et la douleur est faible', '<mark>la corrélation entre les images et la douleur est faible</mark>'), 'un tiers', '<span class="chiffre">un tiers</span>'), 'majoritairement psychosociaux, pas anatomiques', '<mark>majoritairement psychosociaux, pas anatomiques</mark>'), 'le choix de la technique moins décisif que le choix du patient à qui on la propose', '<mark>le choix de la technique moins décisif que le choix du patient à qui on la propose</mark>')
   WHERE chapter_id = v_ch AND title = 'Trois faits qui commandent le reste du parcours' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, '5 à 10 %', '<span class="chiffre">5 à 10 %</span>'), 'estimer le risque de chronicisation, repérer les croyances qui vont freiner la récupération, et mettre en face un traitement dont l’effet est documenté', '<mark>estimer le risque de chronicisation, repérer les croyances qui vont freiner la récupération, et mettre en face un traitement dont l’effet est documenté</mark>')
   WHERE chapter_id = v_ch AND title = 'La conséquence pratique' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;
