-- La durée annoncée du parcours lombaire (15 h) datait d'avant les ajouts des
-- migrations 17 et 18 : la somme des chapitres fait désormais près de 30 h.
-- L'Académie affiche cette valeur ; la page du parcours affiche la somme.
UPDATE public.region_modules SET estimated_hours = 30 WHERE slug = 'lombaire';
