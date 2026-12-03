-- Léa, 15 ans, gymnaste, fille de Mme Martin, entre en scène au chapitre 19 :
-- dans l'histoire à choix « Le test négatif », c'est désormais elle qui parle
-- de sa douleur, plutôt que sa mère (une scène montre deux personnages). Le
-- raisonnement, les choix et les fins ne changent pas. Rejouable.

DO $do$
DECLARE
  v_n INTEGER;
BEGIN
  UPDATE public.region_chapter_activities a
     SET prompt = 'Léa, 15 ans, gymnaste, vient avec sa mère : elle a mal en bas du dos depuis un mois. Vous l’avez examinée : douleur unilatérale à l’extension, test d’hyperextension unipodale négatif.',
         payload = $j${"debut": "debut", "decor": "cabinet", "noeuds": {
           "debut": {
             "repliques": [
               {"personnage": "lea", "expression": "inquiet", "texte": "J’ai une compétition dans quinze jours. Votre test est négatif, alors ce n’est rien de grave ?"}
             ],
             "choix": [
               {"vers": "reprise", "label": "Le test est négatif : elle peut reprendre normalement."},
               {"vers": "avis", "label": "Un mois de douleur en extension chez une gymnaste justifie un avis médical et une imagerie. En attendant, on suspend les cambrures."},
               {"vers": "seances", "label": "On fait quelques séances pour la soulager avant la compétition, et on verra après."}
             ]
           },
           "reprise": {
             "repliques": [
               {"personnage": "osteo", "expression": "debout", "texte": "Rien d’inquiétant à l’examen, tu peux y aller."},
               {"personnage": "lea", "expression": "reflechit", "texte": "Et si j’ai encore mal après ?"}
             ],
             "fin": {"ton": "mal", "titre": "Un test qui ne rattrape rien", "texte": "Le test d’hyperextension unipodale n’est ni sensible ni spécifique : négatif, il n’écarte pas une spondylolyse. Une lyse active méconnue peut évoluer vers la pseudarthrose et le glissement."}
           },
           "avis": {
             "repliques": [
               {"personnage": "osteo", "expression": "attention", "texte": "Mon test ne suffit pas à écarter une petite fracture de fatigue. Un mois, c’est assez pour demander un avis et une imagerie."},
               {"personnage": "lea", "expression": "inquiet", "texte": "Et la compétition ?"},
               {"personnage": "osteo", "expression": "sourire", "texte": "Prise à temps, ce genre de lésion consolide bien. Une compétition manquée vaut mieux qu’une saison perdue."}
             ],
             "fin": {"ton": "bien", "titre": "Prise à temps", "texte": "Au-delà de deux à trois semaines de lombalgie d’extension chez un adolescent sportif : avis et imagerie. Une lyse active peut consolider sous repos sportif encadré."}
           },
           "seances": {
             "repliques": [
               {"personnage": "osteo", "expression": "debout", "texte": "On te soulage, et on fait le point après la compétition."},
               {"personnage": "lea", "expression": "reflechit", "texte": "Je pourrai continuer à m’entraîner d’ici là ?"}
             ],
             "fin": {"ton": "moyen", "titre": "Soulager n’est pas diagnostiquer", "texte": "Traiter la douleur sans avis ni imagerie retarde un diagnostic qui change la conduite. Le délai compte : une lyse active consolide mieux quand elle est prise tôt."}
           }
         }}$j$::jsonb
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE a.chapter_id = c.id AND m.slug = 'lombaire' AND c.slug = 'instabilite'
     AND a.title = 'Le test négatif';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Scène « Le test négatif » : % trouvée(s) sur 1', v_n;
  END IF;
END
$do$;
