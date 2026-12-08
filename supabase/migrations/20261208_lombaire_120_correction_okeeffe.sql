-- Chapitre « discogénique » : l'étude d'O'Keeffe (Eur J Pain 2022) est une
-- expérience randomisée en ligne sur scénarios (1 375 participants). Le libellé
-- testé était « bombement discal » (disc bulge), pas « hernie discale », et
-- l'effet est retrouvé chez les participants avec ou sans mal de dos : la phrase
-- sur « ceux qui ont déjà consulté » n'est pas dans l'étude.

update region_chapter_sections
set body_html = replace(replace(replace(body_html,
      'Dans l’essai randomisé d’O’Keeffe,', 'Dans l’expérience randomisée d’O’Keeffe (1 375 participants, scénarios en ligne),'),
      '« hernie discale », de « dégénérescence »', '« bombement discal », de « dégénérescence »'),
      'L’effet est le plus net chez ceux qui ont déjà mal et qui ont déjà consulté, c’est-à-dire chez vos patients.',
      'L’effet se retrouve chez ceux qui ont mal au dos comme chez les autres.'),
    visuels = jsonb_set(jsonb_set(visuels,
      '{0,pied}', to_jsonb('L’effet se retrouve chez ceux qui ont mal au dos comme chez les autres.'::text)),
      '{0,colonnes,0}', to_jsonb('« Bombement discal », « dégénérescence », « arthrose »'::text)),
    updated_at = now()
where id = '2c62a5c8-6f1e-4a8a-bd65-c6c03396dee4'
  and body_html like '%« hernie discale », de « dégénérescence »%';
