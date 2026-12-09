-- Vignettes dédiées des six nouvelles fiches pathologie (images ChatGPT à partir
-- des planches, détourées, dans public/personnages).

update region_fiches f set personnage = v.personnage, updated_at = now()
from (values
  ('lombalgie-inflammatoire', 'thomas/nuit'),
  ('discogenique', 'disque/extension'),
  ('facettaire', 'vertebre/extension'),
  ('instabilite', 'lea/cambre'),
  ('sacro-iliaque', 'sophie/fortin'),
  ('fracture-osteoporotique', 'lefevre/sac')
) as v(slug, personnage)
where f.slug = v.slug and f.kind = 'pathologie';
