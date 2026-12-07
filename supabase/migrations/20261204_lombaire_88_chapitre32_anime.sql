-- « Le sujet âgé » passe en mode animé (lot 4).
--
-- Mme Lefèvre : ouverture « L’usure », vrai-faux « Ce que l’âge change »,
-- QCM « Avant de traiter », « Que dites-vous ? » « Quel exercice ? ».
-- M. Dupont tient « Ce qu’on dit ». Visuels : les causes plus probables et
-- les traitements à demander en cartes, les adaptations en cartes, le socle
-- d’exercice à cocher, les deux discours comparés.
--
-- Vérifié à la source : la revue Cochrane de Sherrington (2019) trouve une
-- baisse du taux de chutes de 23 % avec l’exercice, de 24 % avec les
-- exercices d’équilibre et fonctionnels : « environ un quart ». Rejouable.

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
   WHERE m.slug = 'lombaire' AND c.slug = 'sujet-age';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre sujet-age absent';
  END IF;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Ce qui change avec l’âge', 'lefevre', 'raconte',
       'Je prends un anticoagulant, et cinq autres comprimés. Il faut vous le dire ?'),
      ('Adapter l’examen et les techniques', 'osteo', 'attention',
       'Ostéoporose connue : pas de haute vélocité. Et je regarde toujours la hanche.'),
      ('L’exercice, et les chutes', 'lefevre', 'soulage',
       'Tenir sur une jambe, je n’y arrivais plus. Maintenant, je compte jusqu’à dix !'),
      ('Ce qu’on dit', 'dupont', 'reflechit',
       'On m’a dit : « c’est l’usure, à votre âge ». Alors à quoi bon ?')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 4 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 4', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('L’usure', 'Ce que l’âge change', 'Avant de traiter', 'Quel exercice ?');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'L’usure', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "lefevre", "expression": "raconte", "texte": "On m’a dit que c’était l’usure, à mon âge. Alors je me dis qu’il n’y a plus grand-chose à faire."},
     {"personnage": "osteo", "expression": "sourire", "texte": "Ces images d’usure, presque tous les gens de votre âge en ont, même sans aucune douleur. Votre dos a vécu, et il garde une grande capacité à se renforcer."},
     {"personnage": "lefevre", "expression": "reflechit", "texte": "Se renforcer, à soixante-dix-huit ans ?"},
     {"personnage": "osteo", "expression": "attention", "texte": "Oui. Et en travaillant aussi l’équilibre, on réduit les chutes d’environ un quart. Pour vous, une chute évitée, c’est une fracture évitée."},
     {"personnage": "lefevre", "expression": "raconte", "texte": "Et on vise quoi ?"},
     {"personnage": "osteo", "expression": "debout", "texte": "Ce que vous voulez refaire. Le marché à pied ? Le jardin ?"},
     {"personnage": "lefevre", "expression": "soulage", "texte": "Le marché, le samedi. Avec ma petite-fille."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'vrai_faux', 'Ce que l’âge change',
   'Vrai ou faux ? Le patient âgé.',
   $j${"statements": [
     {"label": "Avoir plus de 70 ans est un drapeau rouge en soi.", "correct": false,
      "feedback": "Faux : c’est le cas de la majorité des patients d’un cabinet. L’âge augmente des probabilités, il ne change pas la nature du tri."},
     {"label": "Avec l’âge, une fracture ostéoporotique, un cancer, un anévrisme ou une sténose deviennent plus probables.", "correct": true,
      "feedback": "Vrai : le tri de sécurité gagne en poids."},
     {"label": "Une corticothérapie prolongée fragilise l’os.", "correct": true,
      "feedback": "Vrai : elle fait partie des traitements à demander."},
     {"label": "Le nombre de médicaments n’a pas d’intérêt pour un problème de dos.", "correct": false,
      "feedback": "Faux : la polymédication favorise vertiges et chutes."}
   ]}$j$::jsonb,
   NULL, 1, 0),

  (v_ch, 'qcm', 'Avant de traiter',
   'Mme Lefèvre, 78 ans, ostéoporose connue, sous anticoagulant. Que faites-vous ?',
   $j${"multiple": true, "options": [
     {"label": "Je préfère les mobilisations aux techniques à haute vélocité", "correct": true, "feedback": "Oui : pas de haute vélocité en cas d’ostéoporose connue ou probable."},
     {"label": "J’évite la flexion forcée sous charge", "correct": true, "feedback": "Oui."},
     {"label": "Je reste prudent avec les pressions fortes", "correct": true, "feedback": "Oui, à cause de l’anticoagulant."},
     {"label": "J’examine la hanche", "correct": true, "feedback": "Oui, systématiquement : la coxarthrose donne des douleurs prises pour lombaires."},
     {"label": "J’évalue l’équilibre : appui sur une jambe, lever d’une chaise, marche", "correct": true, "feedback": "Oui : c’est souvent là que se joue l’autonomie."},
     {"label": "Une manipulation rapide, si elle est faite en douceur", "correct": false, "feedback": "Non : pas de haute vélocité en cas d’ostéoporose."}
   ]}$j$::jsonb,
   NULL, 2, 1),

  (v_ch, 'que_dire', 'Quel exercice ?',
   'Mme Lefèvre veut savoir quoi faire chez elle. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "lefevre", "expression": "reflechit",
     "question": "Et chez moi, qu’est-ce que je dois faire ? Je ne voudrais pas tomber.",
     "options": [
       {"label": "À votre âge, surtout du repos : ménagez-vous.", "correct": false, "expression": "inquiet",
        "reaction": "Alors je reste dans mon fauteuil…",
        "feedback": "L’exercice est aussi utile au sujet âgé qu’au plus jeune, et c’est lui qui réduit les chutes."},
       {"label": "De la marche, du renforcement des jambes et du tronc, et des exercices d’équilibre, de plus en plus difficiles.", "correct": true, "expression": "soulage",
        "reaction": "L’équilibre aussi ? C’est ce qui me fait peur, justement.",
        "feedback": "Le socle : marche, renforcement des membres inférieurs et du tronc, équilibre progressif. Renforcement et équilibre ensemble réduisent les chutes d’environ un quart."},
       {"label": "Quelques étirements doux le matin, ça suffira.", "correct": false, "expression": "reflechit",
        "reaction": "Et pour ne pas tomber ?",
        "feedback": "Sans renforcement ni travail de l’équilibre, on se prive de l’effet sur les chutes."}
     ]}$j$::jsonb,
   NULL, 3, 2);

  -- Visuels interactifs.
  UPDATE public.region_chapter_sections
     SET visuels = $j$[
       {"type":"cartes","paragraphe":0,"titre":"Ce qui devient plus probable",
        "intro":"L’âge seul n’est pas un drapeau rouge. Mais il augmente la probabilité de quatre causes spécifiques.",
        "cartes":[
          {"emoji":"🦴","titre":"La fracture ostéoporotique"},
          {"emoji":"🎗️","titre":"Le cancer ou la métastase"},
          {"emoji":"🫀","titre":"L’anévrisme de l’aorte abdominale","texte":"Chez l’homme fumeur."},
          {"emoji":"🚶","titre":"La sténose lombaire"}
        ]},
       {"type":"cartes","paragraphe":1,"remplace":true,"titre":"Les traitements à demander",
        "intro":"Les demander fait partie de l’anamnèse.",
        "cartes":[
          {"emoji":"🩸","titre":"Un anticoagulant","texte":"Expose au saignement."},
          {"emoji":"💊","titre":"Une corticothérapie prolongée","texte":"Fragilise l’os."},
          {"emoji":"🌀","titre":"La polymédication","texte":"Favorise vertiges et chutes."}
        ]}
     ]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Ce qui change avec l’âge';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Âge » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"jusqua":3,"remplace":true,"titre":"Adapter l’examen et les techniques",
       "cartes":[
         {"emoji":"🦴","titre":"Ostéoporose connue ou probable","texte":"Pas de technique à haute vélocité, préférence pour les mobilisations, pas de flexion forcée sous charge."},
         {"emoji":"🩸","titre":"Anticoagulants","texte":"Prudence avec les pressions fortes et les techniques invasives."},
         {"emoji":"🦵","titre":"La hanche","texte":"Examinée systématiquement : la coxarthrose est fréquente et donne des douleurs prises pour lombaires."},
         {"emoji":"⚖️","titre":"L’équilibre","texte":"Appui sur une jambe, lever d’une chaise, marche. C’est souvent là que se joue l’autonomie, plus que dans la douleur."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Adapter l’examen et les techniques';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Adapter » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"compteur","paragraphe":0,"titre":"Le programme a-t-il son socle ?",
       "intro":"Cochez ce que contient le programme de votre patient.",
       "items":[
         {"label":"La marche"},
         {"label":"Le renforcement des membres inférieurs"},
         {"label":"Le renforcement du tronc"},
         {"label":"Des exercices d’équilibre progressifs"}
       ],
       "paliers":[
         {"min":0,"ton":"attention","texte":"Il manque une partie du socle."},
         {"min":4,"ton":"calme","texte":"Le socle est complet : renforcement et équilibre ensemble réduisent les chutes d’environ un quart."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'L’exercice, et les chutes';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Exercice » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"comparatif","paragraphe":0,"remplace":true,"titre":"Ce qu’on dit à la place",
       "colonnes":["La phrase à éviter","La phrase à dire"],
       "lignes":[
         {"critere":"Les mots","a":"« C’est l’usure, à votre âge. »","b":"« Votre dos a vécu, comme le reste, et il garde une grande capacité à se renforcer. On va s’en servir. »"},
         {"critere":"Ce qu’elle produit","a":"Elle annonce une dégradation irréversible et décourage le mouvement","b":"Des objectifs concrets : marcher jusqu’au marché, jardiner, porter ses petits-enfants"}
       ],
       "pied":"Les images d’arthrose et de discopathie sont présentes chez presque tous les sujets âgés sans douleur."}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Ce qu’on dit';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Ce qu’on dit » : % section(s)', v_n; END IF;

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Le tri de sécurité ne change pas de nature, il gagne en poids.', '<mark>Le tri de sécurité ne change pas de nature, il gagne en poids.</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qui change avec l’âge' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'pas de technique à haute vélocité', '<span class="alerte">pas de technique à haute vélocité</span>'), 'C’est souvent là que se joue l’autonomie, plus que dans la douleur.', '<mark>C’est souvent là que se joue l’autonomie, plus que dans la douleur.</mark>')
   WHERE chapter_id = v_ch AND title = 'Adapter l’examen et les techniques' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'd’environ un quart', 'd’<span class="chiffre">environ un quart</span>'), 'Pour un patient ostéoporotique, une chute évitée est une fracture évitée.', '<mark>Pour un patient ostéoporotique, une chute évitée est une fracture évitée.</mark>')
   WHERE chapter_id = v_ch AND title = 'L’exercice, et les chutes' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Les images d’arthrose et de discopathie sont présentes chez presque tous les sujets âgés sans douleur.', '<mark>Les images d’arthrose et de discopathie sont présentes chez presque tous les sujets âgés sans douleur.</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qu’on dit' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;
