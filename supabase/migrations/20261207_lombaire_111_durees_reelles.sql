-- Durées du parcours lombaire recalées sur le contenu réel.
--
-- Les durées affichées (30 h pour le parcours, 25 à 60 min par chapitre)
-- dataient d'estimations de rédaction et ne correspondaient pas à ce que
-- l'on met réellement à parcourir un chapitre.
--
-- Méthode, appliquée à chaque chapitre :
--   - lecture à 170 mots par minute (texte technique, affiché pas à pas) :
--     sections, répliques, encarts, résumé, points clés, fiches techniques,
--     et 60 % du texte des exercices (on ne lit pas tous les retours) ;
--   - 1 min par exercice, 30 s par scène, 1 min par test ou cluster
--     présenté, 30 s par exercice de rééducation, 1 min 30 par questionnaire ;
--   - l'arbre décisionnel est compté pour un parcours, pas pour tout l'arbre ;
--   - arrondi aux 5 min supérieures, 10 min au minimum.
-- Total : 705 min, soit 12 h. Le simulateur (20 patients) n'est pas compté :
-- c'est un entraînement à volonté. Rejouable.

DO $do$
DECLARE
  r RECORD;
  v_n INTEGER;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('epidemiologie', 10), ('classification', 15), ('valeur-des-tests', 20),
    ('cas-final-comprendre', 10), ('drapeaux-rouges', 15), ('queue-de-cheval', 10),
    ('douleurs-viscerales-vasculaires', 10), ('lombalgie-inflammatoire', 15),
    ('anamnese', 15), ('drapeaux-jaunes', 20), ('examen-physique', 15),
    ('examen-neurologique', 25), ('mecanismes-douleur', 20), ('profil-reponse', 15),
    ('croiser-les-axes', 20), ('radiculopathie', 25), ('stenose', 20),
    ('discogenique', 15), ('facettaire', 20), ('instabilite', 20),
    ('ceinture-pelvienne', 25), ('voisinage', 20), ('hanche-et-fesse', 15),
    ('fracture-osteoporotique', 15), ('rachis-opere', 15), ('principes-traitement', 15),
    ('therapie-manuelle', 20), ('exercice-mckenzie', 20), ('adjuvants', 15),
    ('education-matching', 15), ('cas-final-traiter', 10), ('lombalgie-grossesse', 10),
    ('enfant-adolescent', 10), ('sujet-age', 10), ('sportif', 10), ('travail', 10),
    ('cas-final-situations', 10), ('tests-a-abandonner', 25), ('fausses-croyances', 20),
    ('biais-du-praticien', 15), ('traitements-medicaux', 15), ('imagerie', 15),
    ('reorientation', 15), ('cas-final-orienter', 10), ('arbre-decisionnel', 10)
  ) AS x(chapitre, minutes) LOOP
    UPDATE public.region_chapters c
       SET estimated_minutes = r.minutes
      FROM public.region_modules m
     WHERE m.id = c.module_id AND m.slug = 'lombaire' AND c.slug = r.chapitre;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> 1 THEN
      RAISE EXCEPTION 'Chapitre % : % trouvé(s) sur 1', r.chapitre, v_n;
    END IF;
  END LOOP;

  UPDATE public.region_modules SET estimated_hours = 12 WHERE slug = 'lombaire';
END
$do$;
