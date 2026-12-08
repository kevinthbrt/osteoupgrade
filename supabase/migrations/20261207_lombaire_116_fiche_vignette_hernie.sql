-- Fiche radiculopathie : vignette du disque dont la hernie appuie sur la
-- racine (public/personnages/disque/hernie.webp, générée sur la planche du disque).

update region_fiches set personnage = 'disque/hernie', updated_at = now()
where slug = 'radiculopathie' and kind = 'pathologie';
