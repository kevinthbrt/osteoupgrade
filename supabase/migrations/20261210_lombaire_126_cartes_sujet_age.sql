-- Chapitre « Le sujet âgé », section 0 : trois cartes de « Ce qui devient
-- plus probable » n'avaient pas de texte et s'affichaient vides une fois
-- retournées. Chaque carte dit ce qui doit faire y penser et renvoie au
-- chapitre qui en traite.

UPDATE public.region_chapter_sections s
   SET visuels = (
     SELECT jsonb_agg(
       CASE WHEN v->>'titre' = 'Ce qui devient plus probable' THEN
         jsonb_set(v, '{cartes}', $j$[
           {"emoji": "🦴", "titre": "La fracture ostéoporotique", "texte": "Âge élevé, corticothérapie prolongée, traumatisme même mineur, ostéoporose connue : aucun ne suffit seul, leur combinaison oui. Voir le chapitre « La fracture vertébrale ostéoporotique »."},
           {"emoji": "🎗️", "titre": "Le cancer ou la métastase", "texte": "L’antécédent personnel de cancer est le seul signal à forte valeur : il suffit à justifier un avis. Voir le chapitre « Drapeaux rouges : ce qu’ils valent vraiment »."},
           {"emoji": "🫀", "titre": "L’anévrisme de l’aorte abdominale", "texte": "Chez l’homme fumeur. Voir le chapitre « Quand la douleur lombaire ne vient pas du dos »."},
           {"emoji": "🚶", "titre": "La sténose lombaire", "texte": "Une douleur des jambes à la marche, qui oblige à s’asseoir ou à se pencher en avant. Voir le chapitre « Sténose lombaire dégénérative »."}
         ]$j$::jsonb)
       ELSE v END ORDER BY o)
     FROM jsonb_array_elements(s.visuels) WITH ORDINALITY AS t(v, o)),
       updated_at = now()
  FROM public.region_chapters c, public.region_modules m
 WHERE c.id = s.chapter_id AND m.id = c.module_id
   AND m.slug = 'lombaire' AND c.slug = 'sujet-age' AND s.order_index = 0;
