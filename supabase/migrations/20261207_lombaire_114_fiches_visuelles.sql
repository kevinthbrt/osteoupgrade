-- Fiches pathologie plus visuelles : les tableaux de chiffres deviennent des
-- barres, les critères à compter des compteurs, les stades et le suivi des
-- frises, le diagnostic différentiel un comparatif. Contenu inchangé.
-- Chaque fiche n'est modifiée que si ses blocs sont encore ceux du pilote.

update region_fiches set blocs = jsonb_build_array(
  blocs->0, blocs->1, blocs->2,
  $j${"type": "visuel", "titre": "Lasègue et Lasègue croisé", "visuel": {"type": "barres", "series": ["Sensibilité", "Spécificité"], "unite": "%", "items": [{"label": "Lasègue", "valeurs": [92, 28], "texte": "Négatif, il écarte ; positif, il ne prouve rien."}, {"label": "Lasègue croisé", "valeurs": [28, 90], "texte": "Rarement positif, décisif quand il l’est."}]}}$j$::jsonb,
  jsonb_build_object('type','tableau','titre','Les autres tests','colonnes',blocs->3->'colonnes',
    'lignes', jsonb_build_array(blocs->3->'lignes'->2, blocs->3->'lignes'->3)),
  jsonb_set(blocs->4, '{items}', jsonb_build_array(blocs->4->'items'->0, blocs->4->'items'->1, blocs->4->'items'->3)),
  $j${"type": "visuel", "titre": "Plus elle est volumineuse, plus elle régresse", "note": "Part des hernies qui régressent à l’imagerie répétée, selon leur type (Chiu 2015).", "visuel": {"type": "barres", "unite": "%", "items": [{"label": "Séquestrée", "valeurs": [96]}, {"label": "Extrudée", "valeurs": [70]}, {"label": "Protrusion", "valeurs": [41]}, {"label": "Simple bombement", "valeurs": [13]}]}}$j$::jsonb,
  blocs->5,
  $j${"type": "visuel", "titre": "Le calendrier", "visuel": {"type": "frise", "etapes": [{"titre": "Première séance", "texte": "Expliquer l’histoire naturelle, chercher une préférence directionnelle, noter force et réflexes, donner la consigne queue de cheval oralement et par écrit."}, {"titre": "À chaque séance", "texte": "Force et réflexes notés. Douleur qui périphérise : retour au palier précédent."}, {"titre": "Vers six semaines", "texte": "Réévaluation fixée. La plupart des radiculalgies discales s’améliorent nettement en six à douze semaines.", "ton": "calme"}, {"titre": "Toujours invalidante après six à huit semaines", "texte": "Avis chirurgical à discuter, avec clinique et imagerie concordantes.", "ton": "attention"}]}}$j$::jsonb,
  blocs->6, blocs->7
), updated_at = now()
where slug = 'radiculopathie' and jsonb_array_length(blocs) = 8
  and blocs->3->>'titre' = 'Les tests et ce qu’ils valent'
  and blocs->4->'items'->>2 like '**Plus elle est volumineuse%';

update region_fiches set blocs = jsonb_build_array(
  blocs->0,
  jsonb_build_object('type','colonnes','blocs', jsonb_build_array($j${"type": "visuel", "titre": "Les signes à chercher", "visuel": {"type": "compteur", "intro": "Cochez ce que le patient rapporte.", "items": [{"label": "Urinaire : difficulté à démarrer, vessie qui ne se vide pas, perte de la sensation du passage de l’urine, fuites nouvelles", "fort": true}, {"label": "Anesthésie en selle : périnée, organes génitaux, face interne des cuisses, « sensation bizarre en s’essuyant »", "fort": true}, {"label": "Les deux jambes : sciatique bilatérale ou alternante, faiblesse des deux côtés", "fort": true}, {"label": "Génito-sexuel : troubles de l’érection ou de la sensibilité génitale récents", "fort": true}, {"label": "Anal : perte de la sensation du besoin, incontinence nouvelle", "fort": true}], "paliers": [{"min": 0, "texte": "Aucun signe aujourd’hui : donner la consigne du filet de sécurité.", "ton": "calme"}], "si_fort": {"texte": "Un seul signe suffit : urgences le jour même.", "ton": "alerte"}}}$j$::jsonb, blocs->1->'blocs'->1)),
  $j${"type": "visuel", "titre": "Deux stades", "visuel": {"type": "frise", "etapes": [{"titre": "Incomplet, sans rétention", "texte": "Sensation vésicale altérée, miction volontaire conservée, anesthésie en selle partielle. Le stade à ne pas manquer : meilleur pronostic dans la plupart des séries.", "ton": "attention"}, {"titre": "Avec rétention", "texte": "Rétention indolore, mictions par regorgement. Récupération plus incertaine, mais une amélioration reste possible.", "ton": "alerte"}]}}$j$::jsonb,
  blocs->3, blocs->4, blocs->5
), updated_at = now()
where slug = 'queue-de-cheval' and jsonb_array_length(blocs) = 6
  and blocs->1->'blocs'->0->>'titre' = 'Les signes à chercher'
  and blocs->2->>'titre' = 'Deux stades';

update region_fiches set blocs = jsonb_build_array(
  blocs->0,
  $j${"type": "visuel", "titre": "Ce qui fait monter la probabilité", "note": "RV+ : rapport de vraisemblance positif. Au-dessous de 0,3 pour un RV−, l’absence de l’élément rassure. Valeurs de la revue de Suri (JAMA 2010).", "visuel": {"type": "barres", "prefixe": "RV+", "echelle": "log", "max": 15, "reperes": [{"valeur": 5, "label": "Au-delà de 5, l’élément pèse nettement"}], "items": [{"label": "Marche à base élargie", "valeurs": [13], "texte": "Rare, mais très parlant."}, {"label": "Pas de douleur en position assise", "valeurs": [7.4], "texte": "Le meilleur signe d’interrogatoire."}, {"label": "Amélioration en se penchant en avant", "valeurs": [6.4], "texte": "Caddie, vélo, montée mieux tolérés."}, {"label": "Douleur bilatérale des fesses ou des jambes", "valeurs": [6.3]}, {"label": "Romberg anormal", "valeurs": [4.2], "texte": "Équilibre souvent altéré, à travailler."}, {"label": "Claudication neurogène", "valeurs": [3.7], "texte": "Son absence la rend peu probable (RV− 0,23)."}, {"label": "Âge de plus de 65 ans", "valeurs": [2.5]}]}}$j$::jsonb,
  $j${"type": "visuel", "titre": "Le cluster de Cook", "visuel": {"type": "compteur", "intro": "Cochez ce que présente le patient.", "items": [{"label": "Plus de 48 ans"}, {"label": "Symptômes bilatéraux"}, {"label": "Douleur de jambe plus forte que la douleur lombaire"}, {"label": "Douleur à la marche ou debout"}, {"label": "Soulagement assis"}], "paliers": [{"min": 0, "texte": "Aucun des 5 : RV− 0,19, la sténose devient peu probable et l’imagerie peut attendre.", "ton": "calme"}, {"min": 1, "texte": "De 1 à 3 : le cluster ne tranche pas, le reste du tableau décide."}, {"min": 4, "texte": "4 ou 5 : RV+ 4,6, la sténose devient probable.", "ton": "attention"}]}}$j$::jsonb,
  $j${"type": "visuel", "titre": "Neurogène, vasculaire ou hanche", "visuel": {"type": "comparatif", "colonnes": ["Sténose", "Artérite", "Coxarthrose"], "lignes": [{"critere": "Soulagée par", "valeurs": ["S’asseoir, se pencher en avant", "S’arrêter, même debout", "Le repos"]}, {"critere": "Vélo, montée", "valeurs": ["Bien tolérés", "Mal tolérés", "Variable"]}, {"critere": "Périmètre de marche", "valeurs": ["Variable", "Constant", "Variable"]}, {"critere": "Récupération à l’arrêt", "valeurs": ["Plus lente", "Quelques minutes", "Variable"]}, {"critere": "Douleur", "valeurs": ["Jambes, souvent bilatérale", "Mollet surtout", "Aine, fesse"]}, {"critere": "À l’examen", "valeurs": ["Neurologique souvent normal au repos", "Pouls, peau, souffles", "Rotation interne limitée, FADIR, FABER"]}], "pied": "Les trois coexistent souvent chez le sujet âgé : en trouver une n’autorise pas à écarter les autres. Le test du tapis roulant en deux temps (à plat puis en pente) départage quand l’interrogatoire ne suffit pas."}}$j$::jsonb,
  blocs->4, blocs->5, blocs->6
), updated_at = now()
where slug = 'stenose' and jsonb_array_length(blocs) = 7
  and blocs->1->>'titre' = 'Ce qui fait monter la probabilité'
  and blocs->2->>'titre' = 'Le cluster de Cook'
  and blocs->3->>'titre' = 'Neurogène, vasculaire ou hanche';
