-- Visuels interactifs des chapitres animés 1 à 22 du parcours lombaire.
--
-- Passage au crible des chapitres déjà animés : chaque section dont le
-- contenu se voit mieux qu'il ne se lit (une comparaison, une séquence, des
-- critères qui se comptent, des notions à distinguer) reçoit un visuel.
-- Nouveaux types : cartes (à retourner) et compteur (critères à cocher) ;
-- comparatif accepte désormais plus de deux colonnes, et jusqua étend un
-- remplacement à plusieurs paragraphes. Le texte en base n'est pas modifié.
-- Rejouable : chaque ligne remplace les visuels de sa section.

DO $do$
DECLARE
  r RECORD;
  v_n INTEGER;
BEGIN
  FOR r IN SELECT * FROM (VALUES

    -- Chapitre 1 : épidémiologie
    ('epidemiologie', 2, $j$[{"type":"cartes","paragraphe":0,"jusqua":2,"remplace":true,"titre":"Trois faits qui commandent le reste",
      "cartes":[
        {"emoji":"🩻","titre":"Les images et la douleur","texte":"La corrélation est faible : dégénérescences discales chez une majorité de quarantenaires sans douleur, protrusions chez environ un tiers. Nommer la dégénérescence comme cause est rarement justifié, et jamais anodin."},
        {"emoji":"🧠","titre":"Ce qui prédit l’incapacité à un an","texte":"Des facteurs majoritairement psychosociaux, pas anatomiques : peur du mouvement, catastrophisme, insatisfaction au travail, faible attente de guérison pèsent plus que la taille d’une hernie."},
        {"emoji":"⚖️","titre":"Ce que valent les traitements","texte":"Tous ont des effets modestes et comparables, supérieurs au rien mais pas au reste. Le choix du patient à qui on propose une technique compte plus que le choix de la technique."}
      ]}]$j$::jsonb),

    -- Chapitre 2 : classification
    ('classification', 1, $j$[{"type":"comparatif","paragraphe":1,"titre":"Sciatique ou douleur référée ?",
      "colonnes":["Douleur radiculaire","Douleur somatique référée"],
      "lignes":[
        {"critere":"D’où elle vient","a":"De la racine nerveuse","b":"Des structures lombaires elles-mêmes"},
        {"critere":"Jusqu’où elle descend","a":"Sous le genou","b":"Fesse et cuisse, sans dépasser le genou"},
        {"critere":"Son trajet","a":"Systématisé, souvent avec paresthésies, reproduit par les tests neurodynamiques","b":"Ni systématisation, ni déficit"}
      ]}]$j$::jsonb),

    ('classification', 5, $j$[{"type":"frise","paragraphe":1,"jusqua":3,"remplace":true,"titre":"La trajectoire selon la HAS","etapes":[
      {"titre":"Poussée aiguë","texte":"Intensification temporaire des symptômes, avec retentissement fonctionnel possible."},
      {"titre":"Lombalgie à risque de chronicité","texte":"Moins de trois mois, mais des facteurs de mauvais pronostic repérés. La seule catégorie où l’on peut encore infléchir la trajectoire.","accent":true},
      {"titre":"Lombalgie chronique","texte":"Plus de trois mois d’évolution."}
    ]}]$j$::jsonb),

    -- Chapitre 3 : valeur des tests
    ('valeur-des-tests', 0, $j$[{"type":"comparatif","paragraphe":0,"remplace":true,"titre":"Deux questions différentes",
      "colonnes":["Sensibilité","Spécificité"],
      "lignes":[
        {"critere":"La question","a":"Parmi les malades, combien le test détecte ?","b":"Parmi les non-malades, combien le test épargne ?"},
        {"critere":"Le résultat qui compte","a":"Très sensible et négatif : la maladie devient improbable","b":"Très spécifique et positif : la maladie devient probable"},
        {"critere":"Son rôle","a":"Test d’exclusion","b":"Test de confirmation"},
        {"critere":"L’exemple lombaire","a":"Le Lasègue","b":"Le Lasègue croisé"}
      ]}]$j$::jsonb),

    -- Chapitre 4 : drapeaux rouges
    ('drapeaux-rouges', 1, $j$[{"type":"compteur","paragraphe":0,"titre":"Fracture : les items se combinent",
      "intro":"Cochez ce que présente votre patient.",
      "items":[{"label":"Âge élevé, surtout après 70 ans"},{"label":"Corticothérapie prolongée"},{"label":"Traumatisme, même mineur, chez un sujet fragile"},{"label":"Ostéoporose connue"}],
      "paliers":[
        {"min":1,"texte":"Un item isolé ne suffit pas.","ton":"calme"},
        {"min":2,"texte":"La combinaison fait grimper la probabilité rapidement : la percussion à poing fermé et le signe du décubitus aident à décider de l’imagerie.","ton":"attention"}
      ]}]$j$::jsonb),

    ('drapeaux-rouges', 2, $j$[{"type":"compteur","paragraphe":0,"titre":"Tumeur : un item fort, les autres en association",
      "intro":"Cochez ce que présente votre patient.",
      "items":[{"label":"Antécédent personnel de cancer (sein, prostate, poumon, rein, thyroïde)","fort":true},{"label":"Âge supérieur à 50 ans"},{"label":"Amaigrissement inexpliqué"},{"label":"Absence d’amélioration après un mois"},{"label":"Douleur non mécanique"}],
      "paliers":[
        {"min":1,"texte":"Isolé, ce signal n’a pas de valeur. Regardez aussi la chronologie.","ton":"calme"},
        {"min":2,"texte":"Ces signaux prennent de la valeur en association : à peser avec la chronologie de la douleur.","ton":"attention"}
      ],
      "si_fort":{"texte":"L’antécédent de cancer suffit à lui seul à justifier un avis.","ton":"alerte"}}]$j$::jsonb),

    ('drapeaux-rouges', 5, $j$[{"type":"frise","paragraphe":0,"remplace":true,"titre":"Trois niveaux, à décider en fin de consultation","etapes":[
      {"titre":"Urgence","texte":"Queue de cheval, déficit moteur rapidement progressif, suspicion d’infection rachidienne avec fièvre, suspicion de rupture d’anévrisme. Le patient ne repart pas sans une prise en charge organisée le jour même.","ton":"alerte"},
      {"titre":"Avis médical rapide, sous quelques jours","texte":"Antécédent de cancer, suspicion de fracture, suspicion de spondyloarthrite, déficit moteur stable. Le traitement manuel peut commencer prudemment en parallèle selon le cas.","ton":"attention"},
      {"titre":"Surveillance","texte":"Tableau commun mais atypique par un point. On traite, on fixe un délai de réévaluation court, et on explique au patient ce qui doit le faire revenir plus tôt.","ton":"calme"}
    ]}]$j$::jsonb),

    -- Chapitre 5 : queue de cheval
    ('queue-de-cheval', 1, $j$[{"type":"cartes","paragraphe":0,"remplace":true,"titre":"Trois domaines à explorer",
      "intro":"Chez tout patient avec une radiculalgie ou une lombalgie aiguë sévère.",
      "cartes":[
        {"emoji":"🚻","titre":"Urinaire","texte":"Difficulté à démarrer la miction, vessie qui ne se vide pas, perte de la sensation du passage de l’urine, fuites nouvelles."},
        {"emoji":"🪑","titre":"Périnéal","texte":"Engourdissement du périnée, des organes génitaux, de la face interne des cuisses, y compris « une sensation bizarre en s’essuyant »."},
        {"emoji":"🦵","titre":"Moteur et génito-sexuel","texte":"Faiblesse des deux jambes, troubles de l’érection ou de la sensibilité génitale d’apparition récente."}
      ]}]$j$::jsonb),

    ('queue-de-cheval', 3, $j$[{"type":"frise","paragraphe":0,"remplace":true,"titre":"Suspicion retenue","etapes":[
      {"titre":"Adresser aux urgences le jour même","ton":"alerte"},
      {"titre":"Un courrier explicite","texte":"« Suspicion de syndrome de la queue de cheval », avec la date d’apparition de chaque signe."},
      {"titre":"Organiser, pas seulement conseiller","texte":"Appeler si nécessaire."},
      {"titre":"S’assurer que le patient a compris","texte":"Pourquoi il n’attend pas."}
    ]}]$j$::jsonb),

    -- Chapitre 6 : douleurs viscérales et vasculaires
    ('douleurs-viscerales-vasculaires', 0, $j$[{"type":"comparatif","paragraphe":0,"remplace":true,"titre":"Le comportement de la douleur",
      "colonnes":["Musculosquelettique","Viscérale projetée"],
      "lignes":[
        {"critere":"Position et mouvement","a":"La modifient","b":"La modifient peu ou pas"},
        {"critere":"Son rythme","a":"Suit le repos et l’effort","b":"Par vagues, indépendantes de l’activité"},
        {"critere":"En consultation","a":"On la reproduit et on la soulage, au moins un peu","b":"Examen du rachis pauvre, ou dissocié de la plainte"}
      ]}]$j$::jsonb),

    -- Chapitre 7 : lombalgie inflammatoire
    ('lombalgie-inflammatoire', 0, $j$[{"type":"comparatif","paragraphe":0,"remplace":true,"titre":"Mécanique contre inflammatoire",
      "colonnes":["Mécanique","Inflammatoire"],
      "lignes":[
        {"critere":"L’activité","a":"Augmente la douleur","b":"Améliore la douleur"},
        {"critere":"Le repos","a":"Soulage","b":"La douleur revient à l’immobilité"},
        {"critere":"La nuit","a":"Réveil aux changements de position","b":"Maximale en seconde partie de nuit et au réveil"},
        {"critere":"La raideur matinale","a":"Brève","b":"Dure"}
      ],
      "pied":"Un patient qui se lève à quatre heures du matin pour marcher dans son salon parce que cela le soulage décrit un rythme inflammatoire."}]$j$::jsonb),

    ('lombalgie-inflammatoire', 1, $j$[{"type":"compteur","paragraphe":0,"titre":"Les critères ASAS, à cocher",
      "intro":"Lombalgie depuis plus de trois mois. Cochez les items présents.",
      "items":[{"label":"Début avant 40 ans"},{"label":"Installation progressive"},{"label":"Amélioration par l’exercice"},{"label":"Pas d’amélioration par le repos"},{"label":"Douleur nocturne, améliorée au lever"}],
      "paliers":[
        {"min":1,"texte":"Moins de quatre items sur cinq : pas de lombalgie inflammatoire au sens des critères.","ton":"calme"},
        {"min":4,"texte":"Lombalgie inflammatoire : ce n’est pas le diagnostic de spondyloarthrite, mais le patient chez qui il faut la chercher, avec le rhumatologue.","ton":"attention"}
      ]}]$j$::jsonb),

    -- Chapitre 8 : anamnèse
    ('anamnese', 0, $j$[{"type":"frise","paragraphe":0,"jusqua":5,"remplace":true,"titre":"La trame en six temps","etapes":[
      {"titre":"Le motif et l’histoire","texte":"Depuis quand, comment cela a commencé, l’évolution. Un début brutal, une installation progressive, un réveil sans raison n’ouvrent pas les mêmes hypothèses."},
      {"titre":"La topographie","texte":"Faire montrer, ne pas se contenter d’écouter : point maximal, irradiation, limite distale, paresthésies."},
      {"titre":"Le comportement","texte":"Ce qui aggrave, ce qui soulage, la nuit, le matin, la journée. Ici se joue le tri mécanique, non mécanique, inflammatoire."},
      {"titre":"Le tri de sécurité","texte":"Antécédents (cancer, corticothérapie, ostéoporose, immunodépression, infection, geste rachidien), questions de queue de cheval dès qu’il y a une radiculalgie, signes généraux.","ton":"alerte"},
      {"titre":"Le retentissement","texte":"Ce que le patient ne peut plus faire. Ce sont les objectifs du traitement, et la mesure du résultat."},
      {"titre":"Les représentations et le contexte","texte":"Ce qu’il croit avoir, ce qu’on lui a dit, ce qu’il attend, ce qu’il craint, sa situation professionnelle."}
    ]}]$j$::jsonb),

    -- Chapitre 9 : drapeaux jaunes
    ('drapeaux-jaunes', 1, $j$[{"type":"frise","paragraphe":3,"remplace":true,"titre":"Application actuelle du STarT Back","etapes":[
      {"titre":"Risque faible","texte":"Rassurer, conseiller : une ou deux séances suffisent souvent.","ton":"calme"},
      {"titre":"Risque moyen","texte":"Thérapie manuelle et exercice structurés.","ton":"attention"},
      {"titre":"Risque élevé","texte":"Suivi plus soutenu, exercice progressif, travail explicite sur les croyances et les obstacles, discussion pluridisciplinaire si rien ne bouge. Le NICE ne soutient plus un programme psychologique formalisé comme suite attendue d’un score élevé.","ton":"alerte"}
    ]}]$j$::jsonb),

    ('drapeaux-jaunes', 4, $j$[{"type":"cartes","paragraphe":0,"remplace":true,"titre":"Ce que change un drapeau jaune",
      "intro":"Ni psychothérapie d’office, ni renoncement au traitement manuel. Trois choses changent.",
      "cartes":[
        {"emoji":"💬","titre":"Ce qu’on explique","texte":"Corriger explicitement la croyance erronée, avec des mots choisis."},
        {"emoji":"📈","titre":"Comment on dose","texte":"L’exposition graduée à l’activité redoutée plutôt que le repos."},
        {"emoji":"📏","titre":"Ce qu’on mesure","texte":"La fonction et la reprise d’activité, pas seulement l’intensité de la douleur."}
      ]}]$j$::jsonb),

    -- Chapitre 11 : examen neurologique
    ('examen-neurologique', 0, $j$[{"type":"comparatif","paragraphe":0,"remplace":true,"titre":"Racine par racine",
      "colonnes":["Moteur","Sensibilité","Réflexe"],
      "lignes":[
        {"critere":"L2 et L3","valeurs":["Flexion de hanche, extension du genou","Face antérieure de cuisse","Rotulien pour L3"]},
        {"critere":"L4","valeurs":["Tibial antérieur, marche sur les talons","Face interne de jambe","Rotulien"]},
        {"critere":"L5","valeurs":["Extenseur propre de l’hallux, moyen fessier","Face latérale de jambe et dos du pied","Pas de réflexe propre fiable"]},
        {"critere":"S1","valeurs":["Triceps sural : marche sur la pointe, relevés unipodaux répétés","Bord latéral du pied","Achilléen"]}
      ]}]$j$::jsonb),

    ('examen-neurologique', 2, $j$[{"type":"compteur","paragraphe":0,"remplace":true,"titre":"Positif, ou il tire seulement ?",
      "intro":"Un test neurodynamique n’est pas positif parce qu’il tire. Cochez ce que vous observez.",
      "items":[{"label":"Il reproduit la douleur habituelle, dans son territoire"},{"label":"Dans une amplitude comparable à celle où les symptômes se déclenchent au quotidien"},{"label":"Modifié par une sensibilisation à distance (dorsiflexion de cheville, flexion cervicale)"}],
      "paliers":[
        {"min":0,"texte":"Les trois conditions sont nécessaires.","ton":"calme"},
        {"min":3,"texte":"Test positif : une vraie mise en tension neurale, pas une simple raideur des ischio-jambiers.","ton":"attention"}
      ]}]$j$::jsonb),

    ('examen-neurologique', 4, $j$[{"type":"compteur","paragraphe":0,"remplace":true,"titre":"Le déficit change-t-il la conduite ?",
      "intro":"Cochez ce que présente le déficit.",
      "items":[{"label":"Coté à 3 sur 5 ou moins"},{"label":"S’aggrave d’une consultation à l’autre"},{"label":"Bilatéral"},{"label":"Associé à des troubles sphinctériens"}],
      "paliers":[
        {"min":0,"texte":"Déficit stable et modéré : suivre et traiter, avec une réévaluation motrice à chaque séance et une date limite fixée à l’avance.","ton":"calme"},
        {"min":1,"texte":"Avis médical rapide ou urgent selon le contexte.","ton":"alerte"}
      ]}]$j$::jsonb),

    -- Chapitre 12 : mécanismes de la douleur
    ('mecanismes-douleur', 4, $j$[{"type":"cartes","paragraphe":2,"jusqua":4,"remplace":true,"titre":"Trois repères pour trancher",
      "intro":"Lequel domine aujourd’hui ? Posez-vous chaque question, puis retournez la carte.",
      "cartes":[
        {"emoji":"🎯","titre":"Proportionnée et modifiable par ce que vous faites ?","texte":"Si oui, la composante nociceptive domine."},
        {"emoji":"⚡","titre":"Topographie nerveuse plausible, avec des signes sensitifs dans ce territoire ?","texte":"Si oui, il y a une composante neuropathique, et elle commande la prudence sur le dosage."},
        {"emoji":"🌫️","titre":"Régionale, ancienne, disproportionnée, avec hypersensibilité et comorbidités ?","texte":"Si oui, la composante nociplastique domine et oriente la prise en charge, quel que soit ce que montre l’imagerie."}
      ]}]$j$::jsonb),

    -- Chapitre 13 : profil de réponse
    ('profil-reponse', 4, $j$[{"type":"comparatif","paragraphe":4,"titre":"Les trois profils côte à côte",
      "colonnes":["Modulation des symptômes","Contrôle du mouvement","Optimisation fonctionnelle"],
      "lignes":[
        {"critere":"Pour qui","valeurs":["Douleur et incapacité élevées, symptômes irritables","Douleur et incapacité modérées, la qualité du mouvement gêne","Douleur et incapacité faibles, demande fonctionnelle non satisfaite"]},
        {"critere":"Objectif","valeurs":["Reprendre la main sur ce qui empêche de bouger","Améliorer la qualité du mouvement lombo-pelvien","Combler l’écart entre ce que le patient tolère et ce que sa vie exige"]},
        {"critere":"Contenu","valeurs":["Direction qui soulage, thérapie manuelle (la règle de Flynn aide à choisir qui manipuler), adaptation des charges","Contrôle moteur, dissociation, exposition graduée (la règle de Hicks repère qui en tirera le plus)","Renforcement, endurance, tâches du travail ou du sport, progression de charge planifiée"]},
        {"critere":"Critère de sortie","valeurs":["La douleur n’est plus le principal obstacle","Le mouvement est contrôlé, la limite devient l’endurance","La capacité dépasse la demande, avec une marge"]}
      ]}]$j$::jsonb),

    -- Chapitre 14 : croiser les axes
    ('croiser-les-axes', 0, $j$[{"type":"frise","paragraphe":0,"jusqua":3,"remplace":true,"titre":"Quatre questions, dans l’ordre","etapes":[
      {"titre":"Est-ce que cela relève de moi ?","texte":"Tri de sécurité. Si la réponse est non, tout le reste est sans objet.","ton":"alerte"},
      {"titre":"Quel mécanisme de douleur domine ?","texte":"Nociceptif, neuropathique, nociplastique : commande le dosage, la prudence et le discours."},
      {"titre":"Quel profil de réponse ?","texte":"Modulation, contrôle du mouvement, optimisation : commande le contenu de la séance et le critère de progression."},
      {"titre":"Quel risque de chronicisation ?","texte":"Un outil validé : commande l’intensité du suivi et le temps consacré aux croyances."}
    ]}]$j$::jsonb),

    ('croiser-les-axes', 1, $j$[{"type":"comparatif","paragraphe":0,"jusqua":2,"remplace":true,"titre":"La grille, sur trois patients",
      "colonnes":["Homme, 34 ans, lumbago","Femme, 41 ans, sciatique S1","Femme, 52 ans, lombalgie diffuse"],
      "lignes":[
        {"critere":"Relève de moi ?","valeurs":["Oui, tri négatif","Oui, avec surveillance, dépistage de queue de cheval négatif","Oui, tri négatif"]},
        {"critere":"Mécanisme","valeurs":["Nociceptif : proportionné, modifiable, centralise en extension","Neuropathique probable : topographie plausible, signes sensitifs","Nociplastique dominant, critères réunis"]},
        {"critere":"Profil","valeurs":["Modulation des symptômes","Modulation des symptômes, dosage prudent","Entre contrôle du mouvement et optimisation fonctionnelle"]},
        {"critere":"Risque","valeurs":["Faible","Moyen : inquiétude, antécédent familial de chirurgie","Élevé"]},
        {"critere":"Conduite","valeurs":["Manipulation et réévaluation immédiate, extension répétée à domicile, deux séances, point à trois semaines","Sliders, éducation sur l’histoire naturelle, consigne écrite de queue de cheval, force à chaque séance","Reprise graduée pilotée par la fonction, sommeil et charge, éducation, manuel en appoint bref, objectifs écrits"]}
      ]}]$j$::jsonb),

    -- Chapitre 15 : radiculopathie
    ('radiculopathie', 0, $j$[{"type":"comparatif","paragraphe":0,"remplace":true,"titre":"Trois mots à ne pas confondre",
      "colonnes":["Radiculalgie","Radiculopathie","Douleur somatique référée"],
      "lignes":[
        {"critere":"D’où elle vient","valeurs":["La racine","La racine","Disque, articulaires, ligaments"]},
        {"critere":"Topographie","valeurs":["Bande étroite, sous le genou","Bande étroite, sous le genou","Fesse et cuisse, diffuse, sans dépasser le genou"]},
        {"critere":"Paresthésies","valeurs":["Souvent","Souvent","Non systématisées"]},
        {"critere":"Déficit objectif","valeurs":["Non","Oui : moteur, sensitif ou réflexe","Non"]}
      ]}]$j$::jsonb),

    ('radiculopathie', 1, $j$[{"type":"compteur","paragraphe":0,"titre":"Les trois plans, sur une même racine",
      "intro":"Cochez les plans qui concordent.",
      "items":[{"label":"Topographie : trajet systématisé sous le genou, paresthésies dans le même territoire"},{"label":"Neurodynamique : Lasègue ou Slump reproduisant la douleur habituelle, modifié par la sensibilisation (Léri pour les racines hautes)"},{"label":"Déficit moteur, sensitif ou réflexe de la même racine"}],
      "paliers":[
        {"min":1,"texte":"Un seul plan : cherchez autre chose."},
        {"min":2,"texte":"Deux plans sur trois : diagnostic probable.","ton":"attention"},
        {"min":3,"texte":"Trois sur trois : diagnostic solide.","ton":"calme"}
      ]}]$j$::jsonb),

    ('radiculopathie', 2, $j$[{"type":"comparatif","paragraphe":0,"jusqua":3,"remplace":true,"titre":"Situer le niveau",
      "colonnes":["Trajet","Faiblesse","Réflexe"],
      "lignes":[
        {"critere":"L5 (la plus fréquente, hernie L4-L5)","valeurs":["Fesse, face latérale de cuisse et de jambe, dos du pied jusqu’à l’hallux","Extension de l’hallux, moyen fessier","Pas de réflexe propre"]},
        {"critere":"S1 (hernie L5-S1)","valeurs":["Fesse, face postérieure de cuisse et de jambe, talon et bord latéral du pied","Flexion plantaire, se hisser sur la pointe","Achilléen diminué ou aboli"]},
        {"critere":"L4","valeurs":["Face antéro-interne de cuisse et de jambe","Tibial antérieur, marche sur les talons","Rotulien diminué"]},
        {"critere":"L2 et L3 (cruralgie)","valeurs":["Face antérieure de cuisse, Léri positif","Psoas ou quadriceps","Rotulien pour L3"]}
      ],
      "pied":"Après 50 ans, une cruralgie isolée fait penser aussi à une neuropathie diabétique, un hématome ou un abcès du psoas, une cause rétropéritonéale."}]$j$::jsonb),

    ('radiculopathie', 4, $j$[{"type":"cartes","paragraphe":0,"jusqua":3,"remplace":true,"titre":"La prise en charge en quatre cartes",
      "cartes":[
        {"emoji":"✅","titre":"Ce qu’on fait","texte":"Expliquer (histoire naturelle favorable, bouger n’aggrave pas), chercher la direction qui centralise, sliders puis tensioners, gérer la charge, thérapie manuelle pour moduler, à basse vélocité si très irritable."},
        {"emoji":"⛔","titre":"Ce qu’on évite","texte":"Repos au lit, tractions, mouvements qui périphérisent, tensioners en phase irritable. Une douleur qui descend plus bas signale qu’on est allé trop loin : retour au palier précédent."},
        {"emoji":"👀","titre":"Ce qu’on surveille","texte":"Force et réflexes à chaque séance, notés précisément. Consigne de queue de cheval orale et écrite. Une réévaluation fixée d’avance, vers six semaines."},
        {"emoji":"↪️","titre":"Quand ça ne marche pas","texte":"Pas d’amélioration nette à six à huit semaines, douleur invalidante ou déficit qui s’aggrave : avis médical, sans attendre davantage."}
      ]}]$j$::jsonb),

    -- Chapitre 16 : sténose
    ('stenose', 0, $j$[{"type":"cartes","paragraphe":0,"titre":"Le fil conducteur : la flexion soulage",
      "intro":"Trois indices de la vie courante. Pourquoi soulagent-ils ?",
      "cartes":[
        {"emoji":"🛒","titre":"Il marche mieux en poussant un caddie","texte":"Penché en avant sur le caddie, il est en flexion."},
        {"emoji":"🪜","titre":"Il monte mieux les escaliers qu’il ne les descend","texte":"En montant, on se penche en avant ; en descendant, on se redresse."},
        {"emoji":"🚲","titre":"Il pédale sans difficulté, mais ne marche pas dix minutes","texte":"Sur un vélo, le dos reste en flexion."}
      ]}]$j$::jsonb),

    -- Chapitre 18 : facettaire
    ('facettaire', 0, $j$[{"type":"comparatif","paragraphe":0,"titre":"Discogénique ou facettaire : deux tableaux en miroir",
      "colonnes":["Discogénique","Facettaire"],
      "lignes":[
        {"critere":"Ce qui aggrave","a":"Assis prolongé, conduite, flexion, port de charge, toux","b":"Extension, extension et rotation, debout prolongé, passage assis-debout"},
        {"critere":"Ce qui soulage","a":"Marcher, s’allonger, changer de position","b":"La flexion, la position assise"},
        {"critere":"Où ça fait mal","a":"En barre, parfois centrale, vers les fesses et l’arrière des cuisses","b":"Souvent d’un côté, vers la fesse et l’arrière de cuisse"},
        {"critere":"Jusqu’où","a":"Sans dépasser le genou","b":"Sans dépasser le genou"}
      ],
      "pied":"Dans les deux cas, un tableau reconnaissable reste une probabilité : il ne prouve pas le tissu en cause."}]$j$::jsonb),

    ('facettaire', 3, $j$[{"type":"frise","paragraphe":1,"jusqua":4,"remplace":true,"titre":"Le traitement suit le comportement de la douleur","etapes":[
      {"titre":"Moduler","texte":"Mobilisation ou manipulation du segment, en flexion ou en ouverture du côté douloureux, avec réévaluation immédiate du signe comparable."},
      {"titre":"Bouger dans le sens qui soulage","texte":"Flexion répétée en décubitus, genoux-poitrine, bascule du bassin, si ces mouvements réduisent la douleur."},
      {"titre":"Regagner l’extension","texte":"Le mouvement qui fait mal est aussi celui qu’il faut retrouver : par paliers, une fois la douleur calmée, plutôt que l’interdire.","accent":true},
      {"titre":"Renforcer","texte":"Hanches et tronc, avec une progression de charge, les hanches surtout si leur rotation est limitée."}
    ]}]$j$::jsonb),

    -- Chapitre 19 : instabilité
    ('instabilite', 0, $j$[{"type":"cartes","paragraphe":0,"jusqua":2,"remplace":true,"titre":"Trois notions à séparer",
      "cartes":[
        {"emoji":"🔄","titre":"Instabilité clinique","texte":"Un tableau fonctionnel : dérobements, blocages, douleur en fin d’amplitude ou au retour de flexion. L’imagerie est le plus souvent normale."},
        {"emoji":"🤸","titre":"Spondylolyse","texte":"Une fracture de fatigue de l’isthme, typique de l’adolescent sportif en hyperextension répétée : gymnastique, danse, tennis, football."},
        {"emoji":"↘️","titre":"Spondylolisthésis","texte":"Le glissement d’une vertèbre sur la sous-jacente : par lyse isthmique chez le jeune, ou dégénératif chez l’adulte, surtout en L4-L5, plus souvent chez la femme après 60 ans."}
      ]}]$j$::jsonb),

    ('instabilite', 1, $j$[{"type":"compteur","paragraphe":2,"remplace":true,"titre":"La règle de Hicks",
      "intro":"Cochez les critères présents.",
      "items":[{"label":"Âge inférieur à 40 ans"},{"label":"Lasègue passif supérieur à 91°"},{"label":"Mouvements aberrants"},{"label":"Test d’instabilité en procubitus positif"}],
      "paliers":[
        {"min":0,"texte":"Moins de trois critères : la règle ne désigne pas ce patient.","ton":"calme"},
        {"min":3,"texte":"Trois sur quatre : patient susceptible de répondre à un programme de stabilisation. La règle prédit une réponse, elle ne prouve pas une instabilité.","ton":"attention"}
      ]}]$j$::jsonb),

    -- Chapitre 20 : ceinture pelvienne
    ('ceinture-pelvienne', 1, $j$[
      {"type":"frise","paragraphe":0,"jusqua":2,"remplace":true,"titre":"La séquence de Laslett","etapes":[
        {"titre":"Écarter une origine lombaire","texte":"Par les mouvements répétés. Si la douleur centralise, ce n’est pas une sacro-iliaque, et les tests de provocation seront trompeurs.","ton":"alerte"},
        {"titre":"Les tests de provocation","texte":"Distraction, compression, thigh thrust, sacral thrust, Gaenslen. Commencer par la distraction et le thigh thrust, les plus performants."},
        {"titre":"Interpréter avec le contexte","texte":"Grossesse ou post-partum : ajouter l’ASLR, qui mesure le transfert de charge."}
      ]},
      {"type":"compteur","paragraphe":3,"titre":"À vous : les quatre tests",
       "intro":"La douleur ne centralise pas. Cochez les tests positifs.",
       "items":[{"label":"Distraction"},{"label":"Thigh thrust"},{"label":"Compression"},{"label":"Sacral thrust"}],
       "paliers":[
         {"min":0,"texte":"Moins de deux positifs sur quatre : l’origine sacro-iliaque n’est pas retenue.","ton":"calme"},
         {"min":2,"texte":"Deux positifs sur quatre : origine sacro-iliaque probable.","ton":"attention"}
       ]}
    ]$j$::jsonb),

    ('ceinture-pelvienne', 4, $j$[{"type":"frise","paragraphe":1,"jusqua":3,"remplace":true,"titre":"Hors grossesse : trois temps","etapes":[
      {"titre":"Calmer","texte":"Techniques manuelles choisies sur la réponse immédiate du signe comparable, et non sur une position à corriger."},
      {"titre":"Recharger","texte":"Transfert de charge, fessiers et tronc : de l’appui sur deux pieds à un seul, puis les escaliers, puis la course si c’est l’objectif.","accent":true},
      {"titre":"Adapter","texte":"Réduire puis réintroduire ce qui déclenche. Une ceinture en appoint si l’ASLR s’améliore sous compression."}
    ]}]$j$::jsonb),

    -- Chapitre 21 : voisinage
    ('voisinage', 4, $j$[{"type":"comparatif","paragraphe":0,"jusqua":2,"remplace":true,"titre":"Trois tableaux, trois conduites",
      "colonnes":["Méralgie paresthésique","Nerfs clunéaux","Ischio-jambiers proximaux"],
      "lignes":[
        {"critere":"D’abord","valeurs":["Supprimer la compression : ceinture, vêtement serré, appui sur l’arcade inguinale","Limiter ce qui comprime le point : ceinture, sac sur la hanche, appui latéral","Réduire ce qui comprime le tendon : assis sur surface dure, étirements en flexion de hanche"]},
        {"critere":"Ensuite","valeurs":["Expliquer : trouble bénin, favorable en quelques mois","Tissus mous autour du point, avec remesure de sa sensibilité","Charge progressive : isométrie, amplitude croissante, vitesse, course"]},
        {"critere":"Si ça ne va pas","valeurs":["Avis médical si la zone s’étend, si une faiblesse apparaît ou si la gêne persiste","Infiltration anesthésique du point par un médecin : test et traitement","Éviter les étirements des ischio-jambiers en phase douloureuse"]}
      ]}]$j$::jsonb),

    -- Chapitre 22 : hanche et fesse
    ('hanche-et-fesse', 3, $j$[{"type":"comparatif","paragraphe":3,"titre":"Les trois tableaux de hanche côte à côte",
      "colonnes":["Grand trochanter","Syndrome fessier profond","Coxarthrose"],
      "lignes":[
        {"critere":"Où","valeurs":["Face latérale de hanche, jusqu’au genou","Fesse profonde, parfois arrière de cuisse","Aine, fesse, face antérieure de cuisse"]},
        {"critere":"Ce qui aggrave","valeurs":["Couché sur le côté, escaliers, jambes croisées","La position assise","L’activité ; raideur matinale de moins de trente minutes"]},
        {"critere":"À l’examen","valeurs":["Palpation du trochanter, appui unipodal de trente secondes","Point sous-fessier ; aucun test validé","Rotation interne limitée la première, FADIR"]},
        {"critere":"Le traitement","valeurs":["Éducation et exercice progressif (LEAP), éviter l’adduction","Éducation, fractionner l’assis, sliders, renforcement de hanche","Exercice et éducation, perte de poids ; le manuel en complément"]}
      ]}]$j$::jsonb)

  ) AS x(chapitre, section, visuels) LOOP
    UPDATE public.region_chapter_sections s
       SET visuels = r.visuels
      FROM public.region_chapters c, public.region_modules m
     WHERE s.chapter_id = c.id AND c.module_id = m.id AND m.slug = 'lombaire'
       AND c.slug = r.chapitre AND s.order_index = r.section;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> 1 THEN
      RAISE EXCEPTION 'Visuel % / section % : % ligne(s) sur 1', r.chapitre, r.section, v_n;
    END IF;
  END LOOP;
END
$do$;
