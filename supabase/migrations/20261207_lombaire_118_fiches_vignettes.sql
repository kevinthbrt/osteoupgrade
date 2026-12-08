-- Vignettes des fiches sténose (M. Dupont au caddie) et queue de cheval
-- (l'ostéo qui envoie aux urgences), sur le modèle du disque herniaire.

update region_fiches set personnage = 'dupont/caddie', updated_at = now()
where slug = 'stenose' and kind = 'pathologie';

update region_fiches set personnage = 'osteo/urgences', updated_at = now()
where slug = 'queue-de-cheval' and kind = 'pathologie';
