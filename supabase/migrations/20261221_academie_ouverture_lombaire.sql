-- Ouverture de l'Académie : le parcours lombaire est publié.
-- Les politiques RLS en place réservent le contenu des chapitres aux comptes
-- OsteoUpgrade et Premium (plan « osteoupgrade » ou « bundle ») ; les comptes
-- gratuits voient le parcours et son sommaire, verrouillés.
-- Le parcours cervical reste en brouillon, visible des administrateurs et des
-- testeurs seulement.
UPDATE public.region_modules
   SET status = 'published', updated_at = now()
 WHERE slug = 'lombaire';
