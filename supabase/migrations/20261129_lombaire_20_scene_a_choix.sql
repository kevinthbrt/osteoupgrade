-- Chapitre pilote « Les fausses croyances » : une scène à choix en fin de
-- chapitre, pour montrer le format (docs/PARCOURS_ANIMES.md). Le patient
-- demande une IRM ; selon la réponse, l'histoire finit bien, à moitié ou mal.
-- Le fond reprend le chapitre « L'imagerie lombaire » et la HAS.
--
-- Rejouable : la scène est supprimée par son titre puis réinsérée.

DO $do$
DECLARE
  v_ch UUID;
BEGIN
  SELECT c.id INTO v_ch
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE m.slug = 'lombaire' AND c.slug = 'fausses-croyances';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre fausses-croyances absent';
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND kind = 'scene' AND title = 'Le conseil du voisin';

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Le conseil du voisin',
   'Une dernière situation : à vous de choisir la réponse, l’histoire suit.',
   $j${
     "debut": "demande",
     "noeuds": {
       "demande": {
         "repliques": [
           {"personnage": "patient", "expression": "raconte", "texte": "Mon voisin dit que j’ai sûrement une hernie. Je devrais faire une IRM, non ?"},
           {"personnage": "osteo", "expression": "sourire", "texte": "Votre examen ne montre aucun signe d’alerte et aucun déficit. Que lui répondez-vous ?"}
         ],
         "choix": [
           {"label": "Oui, faites-la : au moins, vous serez rassuré.", "vers": "irm"},
           {"label": "Aujourd’hui, rien ne la justifie. En revanche, voici ce qui devrait vous faire revenir plus tôt.", "vers": "critere"},
           {"label": "Les IRM, ça ne sert à rien.", "vers": "balaye"}
         ]
       },
       "irm": {
         "repliques": [
           {"personnage": "patient", "expression": "douleur", "texte": "Trois semaines plus tard : « protrusion L4-L5 ». Alors c’est grave, c’est ça ?", "emotion": "exclamation"},
           {"personnage": "osteo", "expression": "debout", "texte": "Ce qu’elle montre se retrouve chez la plupart des gens de son âge qui n’ont pas mal. Mais l’inquiétude, elle, est bien là."}
         ],
         "fin": {"ton": "mal", "titre": "L’IRM n’a rassuré personne.", "texte": "Sans signe d’alerte, l’imagerie ne change pas le traitement et trouve presque toujours quelque chose. Elle est associée à plus d’examens et d’interventions, sans meilleur résultat."}
       },
       "critere": {
         "repliques": [
           {"personnage": "patient", "expression": "reflechit", "texte": "Et qu’est-ce qui devrait me faire revenir ?"},
           {"personnage": "osteo", "expression": "sourire", "texte": "Une faiblesse dans la jambe, des troubles pour uriner, ou une douleur qui ne s’améliore pas d’ici six semaines. Là, on referait le point ensemble, et l’imagerie pourrait devenir utile."},
           {"personnage": "patient", "expression": "soulage", "texte": "D’accord. Je sais quoi surveiller, ça me rassure plus qu’une IRM."}
         ],
         "fin": {"ton": "bien", "titre": "Rassuré, et il sait quoi surveiller.", "texte": "Vous reconnaissez la demande, vous expliquez, et surtout vous donnez le critère qui déclencherait l’imagerie. C’est ce troisième temps qui rassure."}
       },
       "balaye": {
         "repliques": [
           {"personnage": "patient", "expression": "reflechit", "texte": "Ah… Mon voisin, lui, en a fait une. Je vais quand même en parler à mon médecin."}
         ],
         "fin": {"ton": "moyen", "titre": "Vrai sur le fond, raté sur la forme.", "texte": "L’IRM n’est pas indiquée, mais un refus sans explication laisse le patient chercher ailleurs. Il faut reconnaître la demande, expliquer, et donner un critère de déclenchement."}
       }
     }
   }$j$::jsonb,
   NULL, 4, 8);
END
$do$;
