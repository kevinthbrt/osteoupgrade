-- Visuels interactifs dans les sections des chapitres animés.
--
-- Une colonne visuels (jsonb, tableau) sur region_chapter_sections. Chaque
-- visuel s'accroche à un paragraphe du texte (index du bloc, à partir de 0) :
-- il s'affiche juste après, ou à sa place si remplace vaut true (le texte
-- reste lisible derrière « Lire en texte »). Le texte en base n'est pas
-- modifié. Types : comparatif, frise, echelle_rv, faux_positifs,
-- centralisation (voir components/regions/anime/visuels/types.ts).
--
-- Pilote sur trois chapitres : valeur-des-tests, examen-physique, stenose.
-- Rejouable.

ALTER TABLE public.region_chapter_sections ADD COLUMN IF NOT EXISTS visuels jsonb;

COMMENT ON COLUMN public.region_chapter_sections.visuels IS
  'Visuels interactifs du chapitre animé : [{type, paragraphe, remplace?, titre?, ...}].';

DO $do$
DECLARE
  r RECORD;
  v_n INTEGER;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('valeur-des-tests', 1, $j$[{"type":"echelle_rv","paragraphe":0,"titre":"Essayez : avant, multiplié, après"}]$j$::jsonb),

    ('valeur-des-tests', 2, $j$[{"type":"faux_positifs","paragraphe":0,"titre":"Mille patients, un bon test",
      "sensibilite":0.9,"specificite":0.9,
      "reglages":[{"label":"Maladie rare (1 %)","prevalence":0.01},{"label":"Peu fréquente (10 %)","prevalence":0.1},{"label":"Suspicion forte (50 %)","prevalence":0.5}]}]$j$::jsonb),

    ('examen-physique', 2, $j$[{"type":"centralisation","paragraphe":0,"titre":"Ce qu’on observe après les répétitions"}]$j$::jsonb),

    ('examen-physique', 4, $j$[{"type":"frise","paragraphe":0,"remplace":true,"titre":"L’ordre de l’examen","etapes":[
      {"titre":"Observation"},
      {"titre":"Mouvements actifs"},
      {"titre":"Mouvements répétés"},
      {"titre":"Examen neurologique","texte":"S’il y a une plainte distale."},
      {"titre":"Tests neurodynamiques"},
      {"titre":"Tests de provocation ciblés","texte":"Selon l’hypothèse."},
      {"titre":"Palpation"},
      {"titre":"Test de contrôle","texte":"Reprendre le mouvement le plus douloureux après la séquence : c’est le marqueur de réévaluation immédiat.","accent":true}
    ]}]$j$::jsonb),

    ('stenose', 1, $j$[{"type":"comparatif","paragraphe":0,"remplace":true,"titre":"Cinq points départagent",
      "colonnes":["Sténose (neurogène)","Artérite (vasculaire)"],
      "lignes":[
        {"critere":"Position de soulagement","a":"S’asseoir ou se pencher en avant","b":"S’arrêter, même debout"},
        {"critere":"Effet de la flexion","a":"Montée et vélo mieux tolérés","b":"Montée et vélo moins bien tolérés"},
        {"critere":"Reproductibilité","a":"Périmètre de marche variable","b":"Périmètre de marche constant"},
        {"critere":"Délai de récupération","a":"Plus long","b":"Quelques minutes"}
      ],
      "pied":"À l’examen : pouls périphériques, température et trophicité cutanées, souffles vasculaires."}]$j$::jsonb)
  ) AS x(chapitre, section, visuels) LOOP
    UPDATE public.region_chapter_sections s
       SET visuels = r.visuels
      FROM public.region_chapters c, public.region_modules m
     WHERE s.chapter_id = c.id AND c.module_id = m.id AND m.slug = 'lombaire'
       AND c.slug = r.chapitre AND s.order_index = r.section;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> 1 THEN
      RAISE EXCEPTION 'Visuel % / section % : % ligne(s) sur 1', r.chapitre, r.section, v_n;
    END IF;
  END LOOP;
END
$do$;
