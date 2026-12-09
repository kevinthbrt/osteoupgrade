-- Schéma « Quelle hernie, quelle racine » redessiné en vue de dos : pédicules,
-- racine qui descend et racine qui sort, hernie pleine et hernie en pointillés.
-- La légende nomme désormais ce que montre chaque tracé.

update region_fiches
set blocs = jsonb_set(blocs, '{1,blocs,0,legende}', to_jsonb('Chaque racine sort **sous son pédicule**. Hernie L4-L5 **postéro-latérale** (pleine) : racine **L5**, celle qui descend. Hernie **foraminale** (pointillés) : racine **L4**, celle qui sort. L5 est la plus touchée.'::text)),
    updated_at = now()
where slug = 'radiculopathie' and kind = 'pathologie'
  and blocs->1->'blocs'->0->>'nom' = 'hernie-racine';
