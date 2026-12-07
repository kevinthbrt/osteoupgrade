-- Tests et clusters dans l'encart de leur section.
--
-- Dans un chapitre animé, les tests et clusters du chapitre étaient tous
-- regroupés en bas de page, loin du texte qui en parle. Une colonne
-- section_index (order_index de la section) les rattache désormais à une
-- section : le lecteur animé les affiche dans son encart, avec la
-- réalisation, la vidéo, les valeurs et la note du chapitre. Sans section,
-- ils restent en bas de page. Un test qui appartient à un cluster placé dans
-- la même section s'affiche dans la fiche du cluster.
--
-- Placement des chapitres animés 3 à 21 du parcours lombaire, chaque test au
-- plus près du texte qui en parle. Rejouable.

ALTER TABLE public.region_chapter_tests ADD COLUMN IF NOT EXISTS section_index integer;
ALTER TABLE public.region_chapter_clusters ADD COLUMN IF NOT EXISTS section_index integer;

COMMENT ON COLUMN public.region_chapter_tests.section_index IS
  'order_index de la section du chapitre animé où le test s’affiche ; NULL : en bas de page.';
COMMENT ON COLUMN public.region_chapter_clusters.section_index IS
  'order_index de la section du chapitre animé où le cluster s’affiche ; NULL : en bas de page.';

DO $do$
DECLARE
  r RECORD;
  v_n INTEGER;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    -- chapitre, type, nom (sans espaces de bord), section
    ('valeur-des-tests', 'test', 'Test de Lasègue (SLR)', 0),
    ('valeur-des-tests', 'test', 'Test de Lasègue croisé', 0),
    ('valeur-des-tests', 'cluster', 'Cluster de Laslett', 4),
    ('valeur-des-tests', 'cluster', 'Cluster de Cook', 4),
    ('valeur-des-tests', 'cluster', 'Règle de prédiction clinique de Flynn (manipulation lombaire)', 4),
    ('valeur-des-tests', 'cluster', 'Règle d''instabilité clinique de Hicks (programme de stabilisation)', 4),

    ('drapeaux-rouges', 'cluster', 'Cluster Fracture Vertébrale', 1),
    ('drapeaux-rouges', 'test', 'Closed Fist Percussion Test', 1),
    ('drapeaux-rouges', 'test', 'Supine Sign', 1),

    ('lombalgie-inflammatoire', 'test', 'Test de Schober modifié', 2),
    ('lombalgie-inflammatoire', 'test', 'Test de distraction', 3),

    ('drapeaux-jaunes', 'test', 'FABQ-Travail inférieur à 19', 2),

    ('examen-physique', 'test', 'Mouvements aberrants lombaires', 1),
    ('examen-physique', 'test', 'Test de Schober modifié', 1),
    ('examen-physique', 'test', 'Phénomène de Centralisation (McKenzie)', 2),
    ('examen-physique', 'test', 'Hypomobilité segmentaire lombaire (pression postéro-antérieure)', 3),
    ('examen-physique', 'test', 'Test de Kemp', 4),

    ('examen-neurologique', 'test', 'Myotome - L2 - Flexion de hanche', 0),
    ('examen-neurologique', 'test', 'Myotome - L3 - Extension genou (quadriceps)', 0),
    ('examen-neurologique', 'test', 'Myotome - L4 - Dorsiflexion+Supination/tibial anterior', 0),
    ('examen-neurologique', 'test', 'Myotome - L5 - Extension de l''hallux', 0),
    ('examen-neurologique', 'test', 'Myotome - SI - Flexion plantaire', 0),
    ('examen-neurologique', 'test', 'Signe de Babinski', 0),
    ('examen-neurologique', 'cluster', 'Faisceau d''arguments de radiculopathie lombaire', 1),
    ('examen-neurologique', 'test', 'Test de Lasègue (SLR)', 3),
    ('examen-neurologique', 'test', 'Test de Lasègue croisé', 3),
    ('examen-neurologique', 'test', 'Slump test', 3),
    ('examen-neurologique', 'test', 'Test de Leri', 3),
    ('examen-neurologique', 'test', 'Signe de la sonnette', 3),

    ('radiculopathie', 'cluster', 'Faisceau d''arguments de radiculopathie lombaire', 1),
    ('radiculopathie', 'test', 'Test de Lasègue (SLR)', 1),
    ('radiculopathie', 'test', 'Test de Lasègue croisé', 1),
    ('radiculopathie', 'test', 'Slump test', 1),
    ('radiculopathie', 'test', 'Test de Leri', 1),
    ('radiculopathie', 'test', 'Myotome - L5 - Extension de l''hallux', 2),
    ('radiculopathie', 'test', 'Myotome - SI - Flexion plantaire', 2),
    ('radiculopathie', 'test', 'Phénomène de Centralisation (McKenzie)', 4),

    ('stenose', 'test', 'Test du tapis roulant en deux temps', 1),
    ('stenose', 'test', 'Test de FABER', 2),
    ('stenose', 'test', 'Rotation Interne Passive de Hanche', 2),
    ('stenose', 'cluster', 'Cluster de Cook', 3),
    ('stenose', 'test', 'Test de Romberg modifié', 3),
    ('stenose', 'test', 'Déviation de la marche', 3),

    ('discogenique', 'test', 'Hypomobilité segmentaire lombaire (pression postéro-antérieure)', 1),
    ('discogenique', 'test', 'Phénomène de Centralisation (McKenzie)', 2),
    ('discogenique', 'test', 'Test de Lasègue (SLR)', 4),

    ('facettaire', 'test', 'Test de Kemp', 1),
    ('facettaire', 'test', 'Hypomobilité segmentaire lombaire (pression postéro-antérieure)', 2),
    ('facettaire', 'test', 'Phénomène de Centralisation (McKenzie)', 2),

    ('instabilite', 'cluster', 'Règle d''instabilité clinique de Hicks (programme de stabilisation)', 1),
    ('instabilite', 'test', 'Test d''Instabilité en Procubitus (PIT)', 1),
    ('instabilite', 'test', 'Mouvements aberrants lombaires', 1),
    ('instabilite', 'test', 'Passive Extension Test', 1),
    ('instabilite', 'test', 'Élévation de jambe tendue supérieure à 91 degrés', 1),
    ('instabilite', 'test', 'Test d''hyperextension unipodale (Stork test)', 2),

    ('ceinture-pelvienne', 'test', 'Signe de Fortin', 0),
    ('ceinture-pelvienne', 'cluster', 'Cluster de Laslett', 1),
    ('ceinture-pelvienne', 'test', 'Phénomène de Centralisation (McKenzie)', 1),
    ('ceinture-pelvienne', 'test', 'Test de distraction', 1),
    ('ceinture-pelvienne', 'test', 'Thigh thrust test', 1),
    ('ceinture-pelvienne', 'test', 'Test de Compression', 1),
    ('ceinture-pelvienne', 'test', 'Sacral thrust test', 1),
    ('ceinture-pelvienne', 'test', 'Test de Gaenslen', 1),
    ('ceinture-pelvienne', 'test', 'Test de FABER', 1),
    ('ceinture-pelvienne', 'test', 'Active Straight Leg Raise (ASLR)', 3),

    ('voisinage', 'test', 'Palper-rouler de la charnière thoraco-lombaire', 0),
    ('voisinage', 'test', 'Test de Leri', 2),
    ('voisinage', 'test', 'Test de Thomas', 5),
    ('voisinage', 'test', 'Flexion Active de hanche', 5)
  ) AS x(chapitre, genre, nom, section) LOOP
    IF r.genre = 'test' THEN
      UPDATE public.region_chapter_tests l
         SET section_index = r.section
        FROM public.region_chapters c, public.region_modules m, public.orthopedic_tests o
       WHERE l.chapter_id = c.id AND c.module_id = m.id AND m.slug = 'lombaire'
         AND c.slug = r.chapitre AND l.test_id = o.id AND trim(o.name) = r.nom;
    ELSE
      UPDATE public.region_chapter_clusters l
         SET section_index = r.section
        FROM public.region_chapters c, public.region_modules m, public.orthopedic_test_clusters o
       WHERE l.chapter_id = c.id AND c.module_id = m.id AND m.slug = 'lombaire'
         AND c.slug = r.chapitre AND l.cluster_id = o.id AND trim(o.name) = r.nom;
    END IF;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> 1 THEN
      RAISE EXCEPTION 'Placement % / % : % ligne(s) sur 1', r.chapitre, r.nom, v_n;
    END IF;
  END LOOP;
END
$do$;
