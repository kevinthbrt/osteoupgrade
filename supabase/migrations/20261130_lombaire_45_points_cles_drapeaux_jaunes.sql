-- Chapitre « Drapeaux jaunes et stratification du risque » : deux points de
-- « À retenir » alignés sur le texte du chapitre. Le STarT Back prédit bien,
-- mais la prise en charge organisée autour du score n'a pas été confirmée
-- après le premier essai (TARGET, STarT MSK) ; et l'insatisfaction
-- professionnelle relève des facteurs professionnels, pas des facteurs
-- psychologiques les mieux établis. Rejouable.

UPDATE public.region_chapters c
   SET key_points = to_jsonb(ARRAY[
     'Catastrophisme, peur du mouvement et évitement, faible attente de guérison, détresse psychologique et stratégies d’adaptation passives sont les facteurs les mieux établis ; s’y ajoutent les facteurs professionnels.',
     'Le STarT Back Tool prend deux minutes et classe en trois niveaux de risque. Il prédit bien l’évolution, mais organiser la prise en charge autour du score n’a pas été confirmé au-delà du premier essai.',
     'Repérer un drapeau jaune ne veut pas dire adresser en psychologie : cela veut dire changer ce qu’on explique et comment on dose.',
     'Les drapeaux jaunes se repèrent aussi dans les mots employés par le patient, sans aucun questionnaire.'
   ])
  FROM public.region_modules m
 WHERE m.id = c.module_id AND m.slug = 'lombaire' AND c.slug = 'drapeaux-jaunes';
