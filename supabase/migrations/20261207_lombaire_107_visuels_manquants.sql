-- Visuels manquants des chapitres passés au crible avant la règle (relevé du
-- 7 décembre 2026). Dix visuels, tous repris du texte des sections :
--   1  « Ce que devient un épisode » : l’épisode au fil des mois (frise) ;
--   6  « Vasculaire des membres inférieurs » : les quatre pistes comparées ;
--   8  « Les formulations qui changent les réponses » : au lieu de / préférer ;
--   12 « Douleur neuropathique » : les trois degrés de l’IASP (frise) ;
--   12 « Douleur nociplastique » : les critères dans l’ordre (frise) ;
--   13 « Deux niveaux de tri avant le profil » : l’ordre (frise) ;
--   17 « Le tableau évocateur », « Les mots employés devant le patient »,
--      « Ce qui doit faire changer d’hypothèse » ;
--   21 « La tendinopathie proximale des ischio-jambiers » : les quatre
--      tableaux de voisinage comparés.
-- Les profils (chapitre 13) et la hanche (chapitre 22) avaient déjà leur
-- comparatif. Le texte des sections n’est pas modifié. Rejouable.

DO $do$
DECLARE
  r RECORD;
  v_n INTEGER;
BEGIN
  FOR r IN SELECT * FROM (VALUES

  ('epidemiologie', 1, $j$[{"type":"frise","paragraphe":3,"titre":"Un épisode, au fil des mois","etapes":[
    {"titre":"Le premier mois","texte":"L’essentiel de la réduction de douleur et d’incapacité. S’améliorer nettement n’est pas guérir complètement."},
    {"titre":"Six à huit semaines","texte":"Le moment où la trajectoire se joue : ne pas banaliser une douleur qui dure en disant qu’elle passera.","accent":true,"ton":"attention"},
    {"titre":"Trois mois","texte":"Environ un tiers des patients ont récupéré. Au-delà, l’amélioration devient lente."},
    {"titre":"Un an","texte":"Près des deux tiers déclarent encore une douleur."},
    {"titre":"Dans l’année qui suit le rétablissement","texte":"69 % connaissent un nouvel épisode, 40 % un épisode qui limite leurs activités (cohorte de da Silva)."}
  ]}]$j$::jsonb),

  ('douleurs-viscerales-vasculaires', 4, $j$[{"type":"comparatif","paragraphe":0,"titre":"Quatre pistes, côte à côte",
    "colonnes":["Aorte abdominale","Appareil urinaire","Digestif et gynécologique","Vasculaire des membres inférieurs"],
    "lignes":[
      {"critere":"La douleur","valeurs":[
        "Homme de plus de 65 ans, fumeur, hypertendu : lombaire ou abdominale profonde, permanente",
        "Unilatérale, brutale, en broiement, irradiant vers l’aine",
        "Pancréatite : épigastrique, transfixiante, calmée par l’antéflexion ; endométriose : lombo-pelvienne cyclique",
        "Fesse, cuisse ou mollet à la marche, après une distance reproductible"]},
      {"critere":"Ce qui doit alerter","valeurs":[
        "Une masse battante et expansive ; la rupture est une urgence vitale",
        "Aucune position antalgique ; fièvre et frissons : urgence infectieuse",
        "Un rythme alimentaire ; une dyspareunie profonde",
        "Cède à l’arrêt debout, sans s’asseoir ni se pencher ; pouls périphériques après 60 ans"]}
    ]}]$j$::jsonb),

  ('anamnese', 2, $j$[{"type":"comparatif","paragraphe":2,"titre":"Trois questions à reformuler",
    "colonnes":["Au lieu de","Préférer"],
    "lignes":[
      {"critere":"Le trajet de la douleur","a":"« Est-ce que ça descend dans la jambe ? » : beaucoup répondent oui pour une douleur de fesse","b":"« Montrez-moi avec votre main jusqu’où ça va, au plus loin. »"},
      {"critere":"La nuit","a":"« Ça vous réveille la nuit ? » : ne distingue rien","b":"« Est-ce parce que vous avez bougé, ou la douleur vous réveille-t-elle toute seule ? Retrouvez-vous une position confortable ? »"},
      {"critere":"Ce qui soulage","a":"Ne pas la poser : c’est la question la plus souvent oubliée","b":"« Qu’est-ce qui vous soulage ? » : la plus rentable de l’interrogatoire"}
    ],
    "pied":"L’absence totale de facteur soulageant est un signal fort."}]$j$::jsonb),

  ('mecanismes-douleur', 2, $j$[{"type":"frise","paragraphe":1,"remplace":true,"titre":"Les trois degrés de l’IASP","etapes":[
    {"titre":"Possible","texte":"Une douleur de topographie neuroanatomiquement plausible, avec un antécédent de lésion ou de maladie du système somatosensoriel."},
    {"titre":"Probable","texte":"En plus : des signes sensitifs confinés au territoire concerné (hypoesthésie, allodynie, hyperalgésie)."},
    {"titre":"Certaine","texte":"En plus : un examen de confirmation, imagerie ou électrophysiologie, qui sort du champ de la thérapie manuelle.","ton":"calme"}
  ]}]$j$::jsonb),

  ('mecanismes-douleur', 3, $j$[{"type":"frise","paragraphe":1,"jusqua":2,"remplace":true,"titre":"Les critères, dans l’ordre","etapes":[
    {"titre":"Au moins trois mois","texte":"Une douleur qui évolue depuis au moins trois mois."},
    {"titre":"Régionale plutôt que ponctuelle","texte":"Sans correspondance anatomique nette."},
    {"titre":"Ne s’explique pas entièrement","texte":"Par un mécanisme nociceptif ou neuropathique, qui peuvent coexister sans suffire."},
    {"titre":"Une hypersensibilité évoquée : obligatoire","texte":"Au moins dans la région douloureuse : allodynie mécanique statique ou dynamique, allodynie au chaud ou au froid, ou post-sensations douloureuses.","accent":true,"ton":"attention"},
    {"titre":"Du possible au probable","texte":"En plus : une hypersensibilité rapportée par le patient dans la région douloureuse, et au moins une comorbidité (bruit, lumière ou odeurs, sommeil, fatigue, attention ou mémoire)."}
  ]}]$j$::jsonb),

  ('profil-reponse', 1, $j$[{"type":"frise","paragraphe":0,"jusqua":1,"remplace":true,"titre":"Deux niveaux de tri avant le profil","etapes":[
    {"titre":"Premier niveau : le contact initial","texte":"Le patient relève-t-il d’une rééducation ? Sinon : un avis médical pour pathologie spécifique ou comorbidité, ou des conseils et une auto-prise en charge. C’est ce que font les parties « Trier » et « Interroger »."},
    {"titre":"Second niveau : le thérapeute","texte":"Parmi ceux qui relèvent d’une rééducation, lequel des trois profils correspond à ce patient aujourd’hui ?","accent":true}
  ]}]$j$::jsonb),

  ('discogenique', 0, $j$[{"type":"cartes","paragraphe":0,"remplace":true,"titre":"Le tableau évocateur","intro":"Retournez chaque carte.","cartes":[
    {"emoji":"📍","titre":"Où","texte":"Lombaire basse, souvent en barre, vers les fesses et l’arrière des cuisses, sans dépasser le genou."},
    {"emoji":"⬆️","titre":"Ce qui aggrave","texte":"La position assise prolongée, la conduite, la flexion antérieure, le port de charge, la toux ; se redresser après avoir été penché."},
    {"emoji":"🚶","titre":"Ce qui soulage","texte":"Marcher, s’allonger, changer de position."},
    {"emoji":"🌅","titre":"Le matin","texte":"Une raideur brève."}
  ]}]$j$::jsonb),

  ('discogenique', 3, $j$[{"type":"comparatif","paragraphe":0,"titre":"Les mots changent l’attente","colonnes":["« Hernie discale », « dégénérescence », « arthrose »","« Épisode de mal de dos », « lombalgie non spécifique »"],
    "lignes":[
      {"critere":"Imagerie, chirurgie, second avis","a":"Jugés plus nécessaires","b":"Jugés moins nécessaires"},
      {"critere":"La guérison attendue","a":"Moins bonne","b":"Meilleure"}
    ],
    "pied":"L’effet est le plus net chez ceux qui ont déjà mal et qui ont déjà consulté : vos patients."}]$j$::jsonb),

  ('discogenique', 4, $j$[{"type":"cartes","paragraphe":0,"remplace":true,"titre":"Ce qui doit faire changer d’hypothèse","intro":"Le signe devant, la piste derrière.","cartes":[
    {"emoji":"⚡","titre":"Descend sous le genou, avec des paresthésies systématisées","texte":"Chercher la radiculopathie."},
    {"emoji":"🎯","titre":"Unilatérale haute, sur la crête iliaque, palper-rouler positif","texte":"Penser à la charnière thoraco-lombaire."},
    {"emoji":"🚨","titre":"Ne cède dans aucune position","texte":"Quitter le champ mécanique."},
    {"emoji":"🔥","titre":"Rythme inflammatoire chez un sujet jeune","texte":"Penser à la spondyloarthrite."}
  ]}]$j$::jsonb),

  ('voisinage', 3, $j$[{"type":"comparatif","paragraphe":1,"titre":"Quatre tableaux de voisinage, côte à côte",
    "colonnes":["Charnière thoraco-lombaire","Nerfs clunéaux","Méralgie paresthésique","Ischio-jambiers"],
    "lignes":[
      {"critere":"Où","valeurs":[
        "Crête iliaque ou fesse haute, unilatérale",
        "Fesse haute et crête iliaque, parfois arrière de cuisse",
        "Face antéro-latérale de cuisse, sans douleur lombaire",
        "Profonde, à l’ischion, surtout assis"]},
      {"critere":"Le signe","valeurs":[
        "Pression T12-L1, point de crête, palper-rouler du même côté",
        "Un point exquis sur la crête, à environ 7 cm de la ligne médiane, qui reproduit sa douleur",
        "Brûlures, picotements, hypoesthésie ; aucun déficit moteur",
        "Se montre du doigt ; tests neurodynamiques négatifs"]},
      {"critere":"À savoir","valeurs":[
        "Non validé : une hypothèse à tester, pas un diagnostic à annoncer",
        "Souvent confondu avec une sacro-iliaque ou une sciatique tronquée",
        "Face à une cruralgie L3 : ni déficit du quadriceps, ni réflexe rotulien modifié",
        "Regroupement de tests évalué contre imagerie"]}
    ]}]$j$::jsonb)

  ) AS x(chapitre, section, visuels) LOOP
    UPDATE public.region_chapter_sections s
       SET visuels = r.visuels
      FROM public.region_chapters c
      JOIN public.region_modules m ON m.id = c.module_id
     WHERE s.chapter_id = c.id AND m.slug = 'lombaire'
       AND c.slug = r.chapitre AND s.order_index = r.section
       AND (s.visuels IS NULL OR jsonb_array_length(s.visuels) = 0
            OR s.visuels->0->>'titre' = r.visuels->0->>'titre');
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> 1 THEN
      RAISE EXCEPTION 'Visuel % / section % : % section(s) mise(s) à jour sur 1', r.chapitre, r.section, v_n;
    END IF;
  END LOOP;
END
$do$;
