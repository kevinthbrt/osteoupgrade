-- « L’enfant et l’adolescent » passe en mode animé (lot 4).
--
-- Léa, 15 ans, et sa mère, Mme Martin : ouverture « Le cartable », tri
-- « Avis médical ? », tri « Quel tableau ? », histoire à choix « Les
-- consignes ». Visuels : l’adolescent et le jeune enfant comparés, les
-- signes d’alerte à cocher, les trois tableaux et la conduite en cartes.
--
-- Correction vérifiée à la source : une scoliose idiopathique n’est pas
-- toujours indolore. Dans la série de Ramirez (JBJS 1997, 2 442 patients),
-- 23 % avaient mal au dos au diagnostic, et une lésion sous-jacente n’a été
-- trouvée que chez 9 % d’entre eux. C’est la douleur marquée, nocturne ou
-- atypique qui fait chercher une lésion. Le point clé suit. Rejouable.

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
   WHERE m.slug = 'lombaire' AND c.slug = 'enfant-adolescent';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre enfant-adolescent absent';
  END IF;

  -- Correction : la scoliose idiopathique.
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html,
           'Une scoliose douloureuse : une scoliose idiopathique ne fait pas mal, et une scoliose qui fait mal fait chercher une lésion sous-jacente,',
           'Une scoliose douloureuse : une douleur modérée est fréquente dans la scoliose idiopathique, près d’un adolescent sur quatre au diagnostic, mais une douleur marquée, nocturne ou atypique fait chercher une lésion sous-jacente,')
   WHERE chapter_id = v_ch AND title = 'Ce qui doit alerter'
     AND body_html LIKE '%une scoliose idiopathique ne fait pas mal%';
  IF NOT EXISTS (SELECT 1 FROM public.region_chapter_sections
                  WHERE chapter_id = v_ch AND title = 'Ce qui doit alerter'
                    AND body_html LIKE '%près d’un adolescent sur quatre%') THEN
    RAISE EXCEPTION 'Correction de la scoliose non appliquée';
  END IF;

  UPDATE public.region_chapters
     SET anime = true,
         key_points = jsonb_set(key_points, '{1}',
           to_jsonb('Douleur nocturne persistante, fièvre, scoliose à la douleur marquée ou atypique, signes neurologiques : avis médical.'::text))
   WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Deux âges, deux probabilités', 'martin', 'inquiet',
       'Léa n’a que quinze ans et elle a déjà mal au dos. C’est normal, à son âge ?'),
      ('Ce qui doit alerter', 'osteo', 'attention',
       'Une douleur qui réveille la nuit, une fièvre, un petit qui refuse de marcher : avis médical.'),
      ('Les tableaux à connaître', 'lea', 'douleur',
       'Quand je me cambre à la poutre, ça fait mal, toujours du même côté.'),
      ('Ce qu’on fait', 'lea', 'soulage',
       'Je peux continuer la gym ? Vraiment ?')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 4 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 4', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Le cartable', 'Avis médical ?', 'Quel tableau ?', 'Les consignes');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Le cartable', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "martin", "expression": "inquiet", "texte": "Léa a mal au dos depuis la rentrée. Je suis sûre que c’est son cartable, il pèse une tonne."},
     {"personnage": "osteo", "expression": "sourire", "texte": "C’est souvent ce qu’on soupçonne en premier. Mais dans les études, le poids du cartable n’est pas associé au mal de dos des enfants."},
     {"personnage": "lea", "expression": "raconte", "texte": "Tu vois, maman !"},
     {"personnage": "osteo", "expression": "attention", "texte": "Raconte-moi plutôt, Léa : quand est-ce que ça fait mal ? Et la nuit, ça te réveille ?"},
     {"personnage": "lea", "expression": "reflechit", "texte": "Surtout à la gym. La nuit, non, je dors bien."},
     {"personnage": "osteo", "expression": "debout", "texte": "Bien. À ton âge, le mal de dos ressemble souvent à celui des adultes. On va regarder ça ensemble."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'tri_drapeaux', 'Avis médical ?',
   'Six enfants et adolescents, une douleur du dos. Quelle conduite ?',
   $j${"niveaux": ["Avis médical", "Prise en charge au cabinet"], "items": [
     {"label": "Garçon de 4 ans, fébrile, qui refuse de s’asseoir et de marcher depuis deux jours.", "niveau": "Avis médical",
      "feedback": "Fièvre et refus de s’asseoir ou de marcher chez un petit : une discite à évoquer."},
     {"label": "Adolescent de 13 ans, douleur nocturne qui le réveille, calmée par l’aspirine, scoliose douloureuse.", "niveau": "Avis médical",
      "feedback": "Le tableau classique de l’ostéome ostéoïde : une lésion sous-jacente à chercher."},
     {"label": "Fille de 15 ans, lombalgie depuis une semaine après un déménagement, dort bien, pas de fièvre.", "niveau": "Prise en charge au cabinet",
      "feedback": "À l’adolescence, la lombalgie ressemble le plus souvent à celle de l’adulte : les principes du parcours s’appliquent."},
     {"label": "Garçon de 16 ans, douleur lombaire avec des fourmillements et une faiblesse d’un pied.", "niveau": "Avis médical",
      "feedback": "Des signes neurologiques justifient un avis médical."},
     {"label": "Collégien de 12 ans, mal au dos en fin de journée, cartable lourd, aucun autre signe.", "niveau": "Prise en charge au cabinet",
      "feedback": "Le poids du cartable n’est pas associé à la lombalgie de l’enfant, et rien n’alerte ici."},
     {"label": "Enfant de 7 ans, mal au dos depuis trois semaines, fatigué, qui a maigri.", "niveau": "Avis médical",
      "feedback": "Une altération de l’état général, chez un enfant jeune : le seuil pour un avis est bas."}
   ]}$j$::jsonb,
   'Plus l’enfant est jeune, plus une cause spécifique est probable, et plus le seuil pour demander un avis médical est bas.',
   1, 1),

  (v_ch, 'tri_drapeaux', 'Quel tableau ?',
   'Cinq adolescents. Quel tableau évoquez-vous ?',
   $j${"niveaux": ["Spondylolyse", "Maladie de Scheuermann", "Hernie discale"], "items": [
     {"label": "Gymnaste de 14 ans, lombalgie d’extension d’un seul côté, depuis un mois.", "niveau": "Spondylolyse",
      "feedback": "Persistante au-delà de deux à trois semaines, elle justifie un avis et une imagerie."},
     {"label": "Garçon de 15 ans, dos rond et rigide qui ne se corrige pas en extension, douleur à l’effort.", "niveau": "Maladie de Scheuermann",
      "feedback": "Cyphose rigide de l’adolescent : exercice et surveillance."},
     {"label": "Footballeur de 16 ans, très raide, Lasègue très positif, alors qu’il dit avoir peu mal.", "niveau": "Hernie discale",
      "feedback": "Raideur importante et Lasègue parfois plus positif que la douleur ne le laisserait penser."},
     {"label": "Danseuse de 15 ans, douleur en se cambrant, d’un seul côté, depuis trois semaines.", "niveau": "Spondylolyse",
      "feedback": "Sport en hyperextension, lombalgie d’extension unilatérale qui dure : on cherche une spondylolyse."},
     {"label": "Adolescent de 14 ans, cyphose thoraco-lombaire raide qui s’accentue d’une année sur l’autre.", "niveau": "Maladie de Scheuermann",
      "feedback": "Marquée ou évolutive, elle justifie un avis orthopédique."}
   ]}$j$::jsonb,
   NULL, 2, 2),

  (v_ch, 'scene', 'Les consignes',
   'Léa, lombalgie commune, aucun signe d’alerte. Sa mère pose la question avant de partir.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "martin", "expression": "inquiet", "texte": "Alors, elle arrête la gym ? Et moi, je dois la surveiller quand elle porte quelque chose ?"}
       ],
       "choix": [
         {"label": "Oui : plus de sport pour l’instant, rien de lourd, et surveillez-la de près.", "vers": "arreter"},
         {"label": "Ce n’est rien : qu’elle fasse exactement comme avant.", "vers": "rien"},
         {"label": "On garde la gym, en adaptant pour un temps ce qui déclenche la douleur. Et vous n’avez pas à la surveiller : son dos n’est pas fragile.", "vers": "adapter"}
       ]
     },
     "arreter": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Pas de sport, pas de charge, et gardez un œil sur elle."},
         {"personnage": "lea", "expression": "inquiet", "texte": "Alors j’ai un dos fragile ?"}
       ],
       "fin": {"ton": "mal", "titre": "Une étiquette pour des années",
               "texte": "Arrêter le sport et faire des parents les gardiens d’une fragilité qui n’existe pas installe l’étiquette « dos fragile », qui suit un enfant pendant des années."}
     },
     "rien": {
       "repliques": [
         {"personnage": "osteo", "expression": "sourire", "texte": "Ce n’est rien, reprends tout comme avant."},
         {"personnage": "lea", "expression": "reflechit", "texte": "Même la poutre, quand ça fait mal en me cambrant ?"}
       ],
       "fin": {"ton": "moyen", "titre": "Rassurer, oui, mais adapter",
               "texte": "Maintenir l’activité et le sport, c’est juste. Mais on adapte temporairement ce qui déclenche la douleur."}
     },
     "adapter": {
       "repliques": [
         {"personnage": "martin", "expression": "soulage", "texte": "Elle n’est pas fragile… Ça me retire un poids."},
         {"personnage": "lea", "expression": "soulage", "texte": "Je garde la gym !"}
       ],
       "fin": {"ton": "bien", "titre": "Rassurer, maintenir, impliquer",
               "texte": "Vous rassurez l’adolescente et sa mère, vous maintenez le sport en adaptant ce qui déclenche, et vous impliquez la mère sans en faire la gardienne d’une fragilité."}
     }
   }}$j$::jsonb,
   NULL, 3, 3);

  -- Visuels interactifs.
  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"comparatif","paragraphe":0,"jusqua":1,"remplace":true,"titre":"Deux âges, deux probabilités",
       "colonnes":["L’adolescent","Le jeune enfant"],
       "lignes":[
         {"critere":"La lombalgie","a":"Fréquente","b":"Rare"},
         {"critere":"Elle ressemble à","a":"Celle de l’adulte : le plus souvent non spécifique, d’évolution favorable, sensible à l’activité, au sommeil, à l’humeur","b":"Une cause spécifique, proportionnellement plus probable : infection, tumeur, malformation"},
         {"critere":"La conduite","a":"Les principes du parcours s’appliquent","b":"Un seuil plus bas pour demander un avis médical, d’autant plus que l’enfant est jeune"}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Deux âges, deux probabilités';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Deux âges » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"compteur","paragraphe":0,"titre":"Un signe d’alerte ?",
       "intro":"Cochez ce que vous retrouvez chez l’enfant ou l’adolescent.",
       "items":[
         {"label":"Une douleur nocturne qui réveille et persiste"},
         {"label":"Une fièvre ou une altération de l’état général"},
         {"label":"Chez le petit enfant, un refus de s’asseoir, de marcher ou de se pencher"},
         {"label":"Une scoliose à la douleur marquée, nocturne ou atypique"},
         {"label":"Des signes neurologiques"},
         {"label":"Une raideur rachidienne marquée"}
       ],
       "paliers":[
         {"min":0,"ton":"calme","texte":"Aucun signe d’alerte coché."},
         {"min":1,"ton":"alerte","texte":"Chacun de ces signes justifie un avis médical."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Ce qui doit alerter';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Alerte » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"jusqua":2,"remplace":true,"titre":"Trois tableaux à connaître",
       "cartes":[
         {"emoji":"🤸","titre":"La spondylolyse","texte":"L’adolescent sportif en hyperextension : lombalgie d’extension, souvent unilatérale. Persistante au-delà de deux à trois semaines, elle justifie un avis et une imagerie."},
         {"emoji":"🐢","titre":"La maladie de Scheuermann","texte":"Cyphose thoracique ou thoraco-lombaire rigide, qui ne se corrige pas en extension, avec une douleur d’effort. Exercice et surveillance ; avis orthopédique si elle est marquée ou évolutive."},
         {"emoji":"⚽","titre":"La hernie discale de l’adolescent","texte":"Souvent chez un sportif, avec une raideur importante et un Lasègue très positif, parfois plus que la douleur ne le laisserait penser."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Les tableaux à connaître';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Tableaux » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"remplace":true,"titre":"Ce qu’on fait",
       "cartes":[
         {"emoji":"💬","titre":"Rassurer","texte":"L’adolescent et ses parents."},
         {"emoji":"🏃","titre":"Maintenir l’activité et le sport","texte":"En adaptant temporairement ce qui déclenche."},
         {"emoji":"🏷️","titre":"Éviter les étiquettes","texte":"« Dos fragile », « vertèbre déplacée », « il ne faut plus porter » : elles suivent un enfant pendant des années."},
         {"emoji":"🎒","titre":"Le cartable","texte":"Souvent incriminé, son poids n’est pas associé à la lombalgie dans les études."},
         {"emoji":"👪","titre":"Impliquer les parents","texte":"Dans les consignes, sans en faire les gardiens d’une fragilité qui n’existe pas."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Ce qu’on fait';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Ce qu’on fait » : % section(s)', v_n; END IF;

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'une cause spécifique est proportionnellement plus probable', '<mark>une cause spécifique est proportionnellement plus probable</mark>')
   WHERE chapter_id = v_ch AND title = 'Deux âges, deux probabilités' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'Une douleur nocturne qui réveille et persiste.', '<span class="alerte">Une douleur nocturne qui réveille et persiste.</span>'), 'Chacun de ces signes justifie un avis médical.', '<mark>Chacun de ces signes justifie un avis médical.</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qui doit alerter' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Persistante au-delà de deux à trois semaines, elle justifie un avis et une imagerie.', 'Persistante au-delà de <span class="chiffre">deux à trois semaines</span>, <mark>elle justifie un avis et une imagerie.</mark>')
   WHERE chapter_id = v_ch AND title = 'Les tableaux à connaître' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Le poids du cartable, souvent incriminé, n’est pas associé à la lombalgie dans les études.', '<mark>Le poids du cartable, souvent incriminé, n’est pas associé à la lombalgie dans les études.</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qu’on fait' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;
