-- Longueur des réponses équilibrée dans les exercices du parcours lombaire.
-- La bonne réponse était la plus longue dans 69 questions sur 84, souvent
-- deux à trois fois plus longue que les autres : elle se repérait sans lire.
-- Les mauvaises réponses deviennent des réponses plausibles et argumentées
-- (la même erreur, celle que corrige le feedback, dite avec ses raisons), et
-- les bonnes sont resserrées, sauf quand elles reprennent une formulation du
-- chapitre. Chaque réponse est désignée par sa position et l’empreinte de
-- son ancien texte. Une mauvaise réponse dépasse désormais la bonne dans une question
-- sur deux. Les feedbacks ne changent pas. L’ordre d’affichage est mélangé
-- par le lecteur (`lib/melange.ts`). Rejouable.

DO $do$
DECLARE
  r RECORD;
  v_act UUID;
  v_chemin TEXT[];
  v_label TEXT;
BEGIN
  FOR r IN SELECT * FROM (VALUES
('epidemiologie',$l$Combien de temps ?$l$,-1,0,'c3462319',$l$Deux ou trois séances devraient suffire : une fois votre dos débloqué, ce sera réglé et vous pourrez reprendre tout ce que vous faisiez avant, sans y penser.$l$),
('epidemiologie',$l$Combien de temps ?$l$,-1,1,'0c2bc066',$l$La plupart des épisodes s’améliorent nettement en quelques semaines ; une gêne peut rester, et ça peut revenir. On fait le point dans six semaines.$l$),
('epidemiologie',$l$Combien de temps ?$l$,-1,2,'e466ef62',$l$Avec le dos, on ne sait jamais : ça peut passer en une semaine comme durer des années. Le mieux est d’être très prudent en attendant.$l$),
('classification',$l$On ne trouve rien ?$l$,-1,0,'d68edd5f',$l$C’est ce qu’on appelle une lombalgie non spécifique : la douleur est bien réelle, mais on ne sait pas d’où elle vient, et la radio ne peut pas le montrer.$l$),
('classification',$l$On ne trouve rien ?$l$,-1,1,'a9bbec38',$l$Pas du tout. Votre dos est douloureux, sensibilisé, et ça vient bien du rachis. Quel tissu exactement, on ne peut pas le dire, et pour le traitement ça ne change presque rien.$l$),
('classification',$l$On ne trouve rien ?$l$,-1,2,'4bf12c27',$l$Non, rassurez-vous : c’est sûrement un disque qui frotte, et la radio ne le montre pas. Je vais le remettre en place, et vous serez vite soulagé.$l$),
('valeur-des-tests',$l$Donc j’ai une hernie ?$l$,-1,0,'1f01c61b',$l$Oui, ce test est le plus utilisé pour la hernie, et il est nettement positif chez vous. On va donc traiter la hernie dès aujourd’hui, en douceur, pour soulager le nerf qui souffre.$l$),
('valeur-des-tests',$l$Donc j’ai une hernie ?$l$,-1,1,'0d963cc5',$l$Pas forcément. Ce test réagit chez beaucoup de gens, avec ou sans hernie : il est surtout utile quand il est négatif. J’en fais un autre, plus parlant quand il est positif.$l$),
('valeur-des-tests',$l$Donc j’ai une hernie ?$l$,-1,2,'52210d3e',$l$Les tests cliniques donnent trop de faux positifs pour conclure quoi que ce soit : seule une IRM pourra dire si vous avez vraiment une hernie.$l$),
('valeur-des-tests',$l$Que faites-vous de ce test ?$l$,-1,0,'653b266c',$l$Sa positivité suffit à confirmer le diagnostic$l$),
('valeur-des-tests',$l$Que faites-vous de ce test ?$l$,-1,2,'79d9e952',$l$Il est inutile en pratique, autant ne pas le faire$l$),
('valeur-des-tests',$l$Que faites-vous de ce test ?$l$,-1,3,'cff95ef9',$l$Il faut le combiner à un second test de profil identique$l$),
('cas-final-comprendre',$l$Et ça va revenir ?$l$,-1,0,'6fc04299',$l$Non : cette fois, on va traiter la vraie cause et régler le problème définitivement. Une fois que c’est fait, votre dos sera solide, et vous n’aurez plus aucune raison de revenir me voir.$l$),
('cas-final-comprendre',$l$Et ça va revenir ?$l$,-1,1,'cbc863bb',$l$Les récidives sont fréquentes, mais chaque épisode s’améliore nettement en quelques semaines. Le traitement sert à réduire les récidives, et à vous apprendre quoi faire si ça revient.$l$),
('cas-final-comprendre',$l$Et ça va revenir ?$l$,-1,2,'dbbab3ae',$l$Avec trois épisodes en deux ans, votre dos est devenu fragile : il faudra le ménager au quotidien, éviter de porter et de vous pencher en avant.$l$),
('drapeaux-rouges',$l$Ce qui doit vous faire revenir$l$,-1,0,'2a67075f',$l$Rien d’inquiétant dans ce que je vois : continuez vos activités normalement, et revenez dans un mois pour qu’on fasse le point ensemble sur l’évolution.$l$),
('drapeaux-rouges',$l$Ce qui doit vous faire revenir$l$,-1,1,'9d0abcec',$l$Revenez dans dix jours. Et si une jambe faiblit, si vous avez du mal à uriner, des fourmillements entre les jambes, de la fièvre ou une douleur que rien ne calme : votre médecin, sans attendre.$l$),
('drapeaux-rouges',$l$Ce qui doit vous faire revenir$l$,-1,2,'6294da34',$l$Il faut tout surveiller de près : ça peut être une infection, un cancer, une fracture, un problème de rein… Au moindre doute, même léger, allez directement aux urgences sans attendre.$l$),
('queue-de-cheval',$l$La bonne question$l$,-1,0,'3466131b',$l$Depuis le début de la douleur, avez-vous remarqué des troubles sphinctériens ou une modification de votre sensibilité périnéale ?$l$),
('queue-de-cheval',$l$La bonne question$l$,-1,1,'028e7d5d',$l$Depuis que vous avez mal, avez-vous remarqué un changement quand vous urinez, même léger ? Et la sensibilité quand vous vous essuyez est-elle la même ?$l$),
('queue-de-cheval',$l$La bonne question$l$,-1,2,'a4a8ed2c',$l$Et pour aller aux toilettes, pas de souci particulier depuis que la douleur a commencé ? Tout fonctionne comme d’habitude de ce côté-là, sans rien de nouveau ?$l$),
('lombalgie-inflammatoire',$l$C’est grave ?$l$,-1,0,'7ca3165e',$l$Votre profil fait penser à une spondylarthrite : c’est une maladie inflammatoire chronique, qui ne se guérit pas. Le rhumatologue confirmera avec une prise de sang et une IRM, puis vous accompagnera.$l$),
('lombalgie-inflammatoire',$l$C’est grave ?$l$,-1,1,'48bff399',$l$Votre douleur a un rythme particulier : elle vous réveille la nuit et s’améliore en bougeant. Ce profil mérite un avis rhumatologique, car une inflammation se traite bien. Je continue à vous suivre.$l$),
('lombalgie-inflammatoire',$l$C’est grave ?$l$,-1,2,'f456d412',$l$Non, ce n’est rien du tout, c’est juste pour être tranquille et ne rien laisser passer. Prenez rendez-vous quand vous aurez le temps : il n’y a vraiment aucune urgence.$l$),
('lombalgie-inflammatoire',$l$Le bon courrier$l$,-1,0,'b5f54210',$l$« Patient de 29 ans, lombalgie évoluant depuis plusieurs mois, d’allure inflammatoire selon moi, avec une gêne au talon et des antécédents familiaux rhumatismaux. Suspicion de lombalgie inflammatoire : merci de bien vouloir le voir dans les meilleurs délais. »$l$),
('lombalgie-inflammatoire',$l$Le bon courrier$l$,-1,1,'bc5d66c9',$l$« Patient de 29 ans, lombalgie depuis cinq mois, début progressif, réveils en seconde partie de nuit, mieux au sport, pas au repos. Talalgie droite depuis six mois, oncle paternel spondylarthritique. Quatre critères ASAS sur cinq. Pour avis rhumatologique. »$l$),
('lombalgie-inflammatoire',$l$Le bon courrier$l$,-1,2,'90afb301',$l$« Patient de 29 ans présentant une spondyloarthrite : quatre critères ASAS sur cinq, talalgie droite depuis six mois, oncle spondylarthritique. Merci de prescrire un HLA-B27 et une IRM des sacro-iliaques pour confirmer. »$l$),
('anamnese',$l$Ça me réveille la nuit$l$,-1,0,'409d8c83',$l$D’accord, je le note. C’est fréquent quand on a mal au dos, et ça devrait s’arranger avec le traitement. Passons à la suite de l’examen.$l$),
('anamnese',$l$Ça me réveille la nuit$l$,-1,1,'71e7c87a',$l$Quand vous vous réveillez, c’est parce que vous avez bougé, ou la douleur vous réveille seule ? Et vous retrouvez ensuite une position confortable ?$l$),
('anamnese',$l$Ça me réveille la nuit$l$,-1,2,'f04fbdfe',$l$Sur quel genre de matelas dormez-vous, et depuis combien de temps l’avez-vous ? Un matelas usé ou trop mou suffit souvent à réveiller.$l$),
('drapeaux-jaunes',$l$Ce que le repérage change$l$,-1,3,'7fb49914',$l$L’adresser d’emblée à un psychologue, avant tout traitement physique ou manuel$l$),
('drapeaux-jaunes',$l$Ce que le repérage change$l$,-1,4,'c011d69b',$l$Renoncer au traitement manuel, qui entretiendrait la passivité$l$),
('drapeaux-jaunes',$l$Plus jamais se pencher ?$l$,-1,0,'0d9aa39b',$l$Il a raison : avec un dos qui a déjà été douloureux, mieux vaut le protéger. Évitez de vous pencher et de porter, et pliez les genoux pour tout.$l$),
('drapeaux-jaunes',$l$Plus jamais se pencher ?$l$,-1,1,'3b26ff47',$l$Votre dos est fait pour se pencher, et il en est capable. Ça peut tirer au début, sans danger. On va reprendre ce mouvement petit à petit, ensemble, et l’augmenter.$l$),
('drapeaux-jaunes',$l$Plus jamais se pencher ?$l$,-1,2,'9f5c20d4',$l$Il vous a dit n’importe quoi, ne l’écoutez pas : les kinés sont souvent trop prudents. Penchez-vous comme avant, sans vous poser de questions.$l$),
('drapeaux-jaunes',$l$Que disent les essais ?$l$,-1,1,'aaac5568',$l$Il suffit d’orienter chaque patient selon son score pour améliorer nettement son évolution, comme l’a montré l’essai initial.$l$),
('drapeaux-jaunes',$l$Que disent les essais ?$l$,-1,2,'6cf384e1',$l$Le NICE recommande désormais d’adresser tout patient à risque élevé vers un programme psychologique, plutôt que vers un programme d’exercice.$l$),
('drapeaux-jaunes',$l$Que disent les essais ?$l$,-1,3,'77918aaf',$l$Le score n’a plus aucun intérêt depuis les derniers essais, et peut être abandonné en pratique courante.$l$),
('examen-physique',$l$Une vertèbre déplacée ?$l$,-1,0,'17a7b8e7',$l$Oui, je la sens bien sous mes doigts : votre L5 est bloquée et légèrement tournée vers la droite. Je vais la remettre en place dès aujourd’hui.$l$),
('examen-physique',$l$Une vertèbre déplacée ?$l$,-1,1,'329ab03a',$l$Votre dos est sensible à cet endroit quand j’appuie, et c’est là qu’on va travailler. Mais aucune vertèbre n’est déplacée : l’examen ne montre pas ça.$l$),
('examen-physique',$l$Une vertèbre déplacée ?$l$,-1,2,'2ca0612c',$l$C’est possible, la palpation donne parfois cette impression, mais je ne peux pas l’affirmer. Il faudrait une radio pour en être sûr.$l$),
('examen-neurologique',$l$Ce que vous notez$l$,-1,0,'5fa8e4db',$l$« Léger déficit du releveur à droite, à surveiller lors des prochaines séances. »$l$),
('examen-neurologique',$l$Ce que vous notez$l$,-1,1,'57598f44',$l$« Extension de l’hallux à 4 sur 5 à droite, marche sur les talons fatigable après 10 mètres. »$l$),
('examen-neurologique',$l$Ce que vous notez$l$,-1,2,'4a78887f',$l$« Atteinte radiculaire L5 droite probable, sur une faiblesse du releveur de l’hallux, à confirmer. »$l$),
('mecanismes-douleur',$l$C’est dans ma tête ?$l$,-1,0,'4b9f6053',$l$En partie, oui : le stress, la fatigue et le moral jouent beaucoup dans ce genre de douleur. Il faudrait peut-être en parler à un psychologue, en plus des séances.$l$),
('mecanismes-douleur',$l$C’est dans ma tête ?$l$,-1,1,'4c419522',$l$Non. Votre douleur est bien réelle : votre système d’alarme est devenu trop sensible, comme une alarme réglée trop fort. Et ça se règle, en bougeant un peu plus chaque semaine.$l$),
('mecanismes-douleur',$l$C’est dans ma tête ?$l$,-1,2,'ea14ca4a',$l$Non, votre douleur vient bien du dos : on va trouver ce qui coince dans vos lombaires et le débloquer, séance après séance, jusqu’à ce que ça lâche.$l$),
('profil-reponse',$l$Avant le profil$l$,-1,0,'25f97abf',$l$Modulation des symptômes : il a mal la nuit et le matin, il faut d’abord calmer la douleur avant tout le reste.$l$),
('profil-reponse',$l$Avant le profil$l$,-1,2,'6f8387bc',$l$Contrôle du mouvement : la raideur du matin traduit un défaut de qualité du mouvement, à corriger en priorité par l’exercice ciblé.$l$),
('profil-reponse',$l$Mais j’ai quoi, alors ?$l$,-1,0,'98b602a6',$l$Bien sûr : c’est votre disque L4-L5 qui est usé, l’examen le montre bien, et c’est fréquent à votre âge. C’est lui qu’on va soulager, et le reste suivra avec.$l$),
('profil-reponse',$l$Mais j’ai quoi, alors ?$l$,-1,1,'67322b42',$l$L’essentiel : rien de grave, et une douleur qui réagit au mouvement. Quel tissu, personne ne peut le dire de façon fiable. Mais je sais par où commencer, et comment on verra qu’on avance.$l$),
('profil-reponse',$l$Mais j’ai quoi, alors ?$l$,-1,2,'a3834a1d',$l$Ce n’est pas important de savoir exactement ce que vous avez : ce qui compte, c’est ce qu’on fait ensemble. Faites-moi confiance, je vois ce genre de dos tous les jours.$l$),
('croiser-les-axes',$l$Dérouler la grille sur un patient$l$,2,0,'8526632b',$l$Modulation des symptômes, car il faut d’abord faire baisser la douleur$l$),
('croiser-les-axes',$l$Dérouler la grille sur un patient$l$,2,2,'dd6e7aea',$l$Aucun : ce tableau relève d’emblée d’une structure spécialisée de la douleur chronique$l$),
('radiculopathie',$l$Cas guidé : douleur descendant dans la jambe$l$,0,1,'ccf03a2e',$l$Demander une IRM lombaire pour visualiser la racine en cause$l$),
('radiculopathie',$l$Cas guidé : douleur descendant dans la jambe$l$,0,2,'3dfc229e',$l$Réaliser d’emblée un Lasègue pour confirmer l’atteinte radiculaire$l$),
('radiculopathie',$l$Cas guidé : douleur descendant dans la jambe$l$,2,0,'f6833e04',$l$Adresser en urgence pour un avis chirurgical, à cause du déficit moteur$l$),
('radiculopathie',$l$Cas guidé : douleur descendant dans la jambe$l$,2,1,'04057178',$l$Traiter, surveiller le déficit à chaque séance, et fixer une date de réévaluation$l$),
('radiculopathie',$l$Cas guidé : douleur descendant dans la jambe$l$,2,2,'32e6a601',$l$Manipuler en haute vélocité pour lever le conflit entre le disque et la racine nerveuse$l$),
('radiculopathie',$l$Une hernie pareille$l$,-1,0,'7c250a8e',$l$Avec une hernie de cette taille, et sortie du disque, il faudra sûrement passer par la chirurgie : je vous conseille de prendre rapidement l’avis d’un chirurgien, avant que la racine souffre.$l$),
('radiculopathie',$l$Une hernie pareille$l$,-1,1,'741754ad',$l$C’est plutôt une bonne nouvelle : les hernies volumineuses et sorties sont celles qui se résorbent le plus souvent. Votre force est stable : on traite, on surveille, et on refait le point dans six semaines.$l$),
('radiculopathie',$l$Une hernie pareille$l$,-1,2,'9846c0e0',$l$Ne vous inquiétez pas pour le mot « volumineuse » : je vais la remettre en place, et vous devriez sentir la différence dès les premières séances.$l$),
('stenose',$l$En fauteuil ?$l$,-1,0,'ffd3d599',$l$Le risque existe avec un canal aussi étroit : il faudra sûrement opérer avant que ça n’empire et que les nerfs souffrent. Je vous conseille de voir rapidement un chirurgien, sans attendre.$l$),
('stenose',$l$En fauteuil ?$l$,-1,1,'e929d8ce',$l$Non. La plupart des sténoses restent stables des années, l’aggravation brutale est rare. On va travailler votre marche par petites séances, et votre vélo est un excellent allié.$l$),
('stenose',$l$En fauteuil ?$l$,-1,2,'7a63b017',$l$Non, mais pour ne pas aggraver le rétrécissement du canal, évitez de marcher longtemps : reposez-vous autant que possible, et ménagez vos jambes au quotidien.$l$),
('discogenique',$l$Dégénérescence$l$,-1,0,'3c4458ba',$l$Oui, vos disques s’usent avec le temps, c’est ce que montre l’IRM : il faudra les ménager, éviter de rester assise longtemps, de vous pencher et de porter lourd au quotidien.$l$),
('discogenique',$l$Dégénérescence$l$,-1,1,'0279f880',$l$Ce mot décrit des changements qu’on voit chez la plupart des gens de votre âge, même sans douleur. Votre dos est sensibilisé, mais ce sont des tissus solides, qui supportent très bien le mouvement.$l$),
('discogenique',$l$Dégénérescence$l$,-1,2,'9a8110f5',$l$C’est un terme technique de radiologue, ne vous en occupez pas : ce qui compte, c’est votre douleur, pas les images, et on va s’en occuper ensemble dès aujourd’hui.$l$),
('facettaire',$l$La radiofréquence$l$,-1,0,'e06f9049',$l$Oui, c’est le traitement de référence de l’arthrose des facettes, et votre douleur en extension correspond bien à ce profil. Je vous adresse dès aujourd’hui à un médecin qui le pratique.$l$),
('facettaire',$l$La radiofréquence$l$,-1,1,'cc562abd',$l$Ce n’est pas une première étape. On commence par plusieurs semaines de traitement et d’exercices. Si votre dos reste très gênant, un médecin pourra en discuter ; mais l’exercice reste la base.$l$),
('facettaire',$l$La radiofréquence$l$,-1,2,'30d86263',$l$Surtout pas : c’est un geste dangereux pour les nerfs, qui ne sert à rien, et les effets ne durent jamais. Restez sur les exercices, c’est bien plus sûr pour vous.$l$),
('instabilite',$l$Ma vertèbre a glissé$l$,-1,0,'95634877',$l$Il faut éviter de trop bouger le dos pour ne pas aggraver le glissement : je resterai très doux, et chez vous, limitez au maximum les mouvements de flexion et de torsion.$l$),
('instabilite',$l$Ma vertèbre a glissé$l$,-1,1,'23976c55',$l$Ce glissement est fréquent à votre âge et explique rarement la douleur à lui seul. Je peux vous traiter : des techniques douces à ce niveau, du travail autour et sur vos hanches, et du renforcement.$l$),
('instabilite',$l$Ma vertèbre a glissé$l$,-1,2,'428905e2',$l$Ce glissement explique bien votre douleur : je vais remettre la vertèbre en place, doucement, et avec quelques séances régulières, elle tiendra mieux à sa place.$l$),
('ceinture-pelvienne',$l$Mon bassin est décalé$l$,-1,0,'1914d304',$l$Oui, je sens bien un iliaque plus haut que l’autre, c’est fréquent après une grossesse ou une chute. Je vais le recentrer aujourd’hui, et la douleur devrait suivre rapidement, en une ou deux séances.$l$),
('ceinture-pelvienne',$l$Mon bassin est décalé$l$,-1,1,'e37ce936',$l$On trouve ces petites différences de position chez beaucoup de gens sans douleur, et deux praticiens ne les trouvent pas au même endroit. Ce qui m’intéresse, c’est ce qui réveille votre douleur.$l$),
('ceinture-pelvienne',$l$Mon bassin est décalé$l$,-1,2,'c1801fde',$l$Ce praticien s’est trompé : ces techniques de bassin ne valent rien, et vouloir le remettre droit n’a aucun sens. Oubliez simplement tout ce qu’il vous a dit ce jour-là.$l$),
('voisinage',$l$Mon psoas$l$,-1,0,'f807d034',$l$Oui, le psoas s’attache sur les lombaires et tire dessus quand il est raccourci : il faut le relâcher en séance et l’étirer tous les jours chez vous, matin et soir.$l$),
('voisinage',$l$Mon psoas$l$,-1,1,'7c7fd52c',$l$Aucun examen ne permet de savoir si votre psoas est en cause. Si un geste de hanche vous gêne, on le travaillera. Mais votre dos, on le traite à partir de ce qui le soulage et de ce qui l’aggrave.$l$),
('voisinage',$l$Mon psoas$l$,-1,2,'10c1bfda',$l$Le psoas est un muscle profond, qu’on ne peut pas atteindre par des étirements : seul un massage interne, appuyé par le ventre, peut vraiment le libérer et soulager le dos.$l$),
('hanche-et-fesse',$l$Une piqûre ?$l$,-1,0,'b88a23c1',$l$Oui, l’infiltration est le traitement le plus efficace pour ce tendon, et le plus rapide. Voyez votre médecin pour qu’il vous la prescrive.$l$),
('hanche-et-fesse',$l$Une piqûre ?$l$,-1,1,'d8ea2807',$l$La piqûre soulage souvent vite, mais dans un grand essai, l’éducation et les exercices ont fait mieux dès deux mois, et sur la durée. On commence par là.$l$),
('hanche-et-fesse',$l$Une piqûre ?$l$,-1,2,'6ed663e8',$l$Avant d’envisager la piqûre, essayons les étirements : en croisant la jambe par-dessus l’autre, plusieurs fois par jour, pour bien détendre les fessiers et le tendon.$l$),
('fracture-osteoporotique',$l$Je n’ose plus bouger$l$,-1,0,'6d6ebcb0',$l$Oui, c’est plus prudent : reposez-vous le temps que la vertèbre se consolide, trois mois au moins. Évitez tout exercice jusque-là, puis on reprendra tout doucement ensemble.$l$),
('fracture-osteoporotique',$l$Je n’ose plus bouger$l$,-1,1,'c91ff47f',$l$Au contraire : bouger fait partie du traitement. On va renforcer votre dos et votre équilibre. Ce qu’on évite, c’est de vous pencher en portant : je vais vous apprendre à plier les hanches.$l$),
('fracture-osteoporotique',$l$Je n’ose plus bouger$l$,-1,2,'b47fd382',$l$Pas du tout, une fois le diagnostic posé, rien ne vous empêche de bouger : vous pouvez tout reprendre comme avant, même porter vos packs d’eau penchée en avant.$l$),
('rachis-opere',$l$Plus jamais mal ?$l$,-1,0,'9753a4d8',$l$Oui, si vous faites bien vos exercices tous les jours, en quelques séances vous ne sentirez plus rien : c’est le programme qui fait tout.$l$),
('rachis-opere',$l$Plus jamais mal ?$l$,-1,1,'1436da26',$l$L’objectif, c’est que vous fassiez plus de choses, plus facilement : on l’écrit, et on le vérifie. La douleur peut baisser, mais je ne vous promets pas qu’elle disparaisse.$l$),
('rachis-opere',$l$Plus jamais mal ?$l$,-1,2,'717c8ec6',$l$Avec un dos opéré, il n’y a plus grand-chose à faire, il faut apprendre à vivre avec : le programme servira surtout à ne pas aggraver les choses avec le temps, sans espérer de mieux.$l$),
('principes-traitement',$l$La meilleure technique$l$,-1,0,'8fa44571',$l$La manipulation, sans hésiter : c’est ce qui donne les meilleurs résultats sur le dos. Une ou deux séances, et c’est réglé, à condition de bien cibler la bonne vertèbre.$l$),
('principes-traitement',$l$La meilleure technique$l$,-1,1,'be885f2a',$l$Aucune ne fait nettement mieux que les autres : leurs effets sont modestes et comparables. On choisit ce qui vous convient, on en associe plusieurs, et on soigne l’explication et la reprise.$l$),
('principes-traitement',$l$La meilleure technique$l$,-1,2,'ddc4cca0',$l$Pour être honnête, aucune technique ne marche vraiment sur le dos : les études sont décevantes, et il faut surtout apprendre à faire avec la douleur au quotidien.$l$),
('therapie-manuelle',$l$Ce que le NICE recommande aujourd’hui$l$,-1,0,'51cf3c0b',$l$Elle peut être proposée seule, en première intention, à tout patient lombalgique qui le souhaite$l$),
('therapie-manuelle',$l$Ce que le NICE recommande aujourd’hui$l$,-1,2,'f26d116e',$l$Elle n’est plus recommandée du tout, quel que soit le programme associé$l$),
('therapie-manuelle',$l$Ce que le NICE recommande aujourd’hui$l$,-1,3,'31813a1c',$l$Elle est réservée à la lombalgie chronique, au-delà de trois mois d’évolution$l$),
('therapie-manuelle',$l$Le SNAG fait mal$l$,-1,0,'874b0284',$l$Je continue quelques répétitions : il faut laisser à la technique le temps d’agir sur le segment.$l$),
('therapie-manuelle',$l$Le SNAG fait mal$l$,-1,1,'2878822d',$l$J’ajuste le niveau, la direction ou l’intensité du glissement, et j’abandonne si rien ne rend le mouvement indolore.$l$),
('therapie-manuelle',$l$Le SNAG fait mal$l$,-1,2,'eed824c6',$l$Je demande au patient de faire le mouvement plus vite et plus loin, pour passer le cap de la douleur.$l$),
('therapie-manuelle',$l$Remise en place$l$,-1,0,'a8c54d73',$l$Oui, elle était sortie un peu de son axe la dernière fois. Je la remets, et revenez dès que vous la sentez ressortir.$l$),
('therapie-manuelle',$l$Remise en place$l$,-1,1,'8cdaf2c0',$l$Je vais redonner de la mobilité à ce segment et calmer la douleur. Rien n’est déplacé : on vérifiera tout de suite le mouvement qui gêne.$l$),
('therapie-manuelle',$l$Remise en place$l$,-1,2,'74c4661e',$l$Oui, et si ça ne craque pas cette fois, on recommencera jusqu’à ce que ça craque : c’est le signe que tout est bien remis à sa place.$l$),
('exercice-mckenzie',$l$Douze exercices$l$,-1,0,'60d9d1a7',$l$Il faut faire les douze, tous les jours : chacun travaille une chose différente, et si vous en sautez, ça ne marchera pas. Essayez de vous organiser.$l$),
('exercice-mckenzie',$l$Douze exercices$l$,-1,1,'5d9ed906',$l$Non, c’était trop. On en garde deux ou trois, avec une fréquence, une durée, quand s’arrêter et quand progresser. Et vous me les montrez avant de partir.$l$),
('exercice-mckenzie',$l$Douze exercices$l$,-1,2,'d3dc4f7e',$l$Ce n’est pas grave du tout : faites-les régulièrement, quand vous pouvez, et surtout les jours où vous avez mal. Le principal, c’est de bouger.$l$),
('adjuvants',$l$Par où commencer ?$l$,-1,0,'137a0821',$l$Des tensioners : trois séries de dix, en allant jusqu’à la douleur, deux fois par jour, pour gagner vite.$l$),
('adjuvants',$l$Par où commencer ?$l$,-1,2,'ca7719ad',$l$Un étirement du nerf sciatique, tenu le plus longtemps possible, deux fois par jour.$l$),
('education-matching',$l$Combien de séances ?$l$,-1,0,'8469e4e7',$l$On verra au fur et à mesure, selon comment ça évolue : chaque dos est différent, et je ne peux pas savoir à l’avance de combien vous aurez besoin.$l$),
('education-matching',$l$Combien de séances ?$l$,-1,1,'318e1dc5',$l$Je vous propose dès aujourd’hui un nombre de séances, l’évolution attendue, et une date pour faire le point : continuer, arrêter, ou changer de piste.$l$),
('education-matching',$l$Combien de séances ?$l$,-1,2,'e6688a15',$l$Une seule séance suffira, vous verrez : ce genre de douleur se règle vite quand on trouve ce qui bloque, et ensuite vous n’aurez plus à revenir.$l$),
('cas-final-traiter',$l$L’entretien$l$,-1,0,'1623afab',$l$Bien sûr : une séance par mois évitera les rechutes, et ça me permettra de garder un œil attentif sur votre dos tout au long de l’année, avant que ça ne recommence.$l$),
('cas-final-traiter',$l$L’entretien$l$,-1,1,'8e4e782b',$l$Ce qui entretient votre dos, ce sont vos exercices et le jardinage. On s’arrête là : si un épisode revient, vous savez quoi faire, et vous pouvez revenir.$l$),
('cas-final-traiter',$l$L’entretien$l$,-1,2,'2e9a6aca',$l$Non, vous n’avez plus besoin de moi : vous allez bien, on s’arrête là. Je vous souhaite une bonne continuation, et un beau jardin.$l$),
('cas-final-traiter',$l$Le plan, séance après séance$l$,1,0,'241d8a99',$l$Je palpe à nouveau le segment pour sentir s’il bouge mieux$l$),
('cas-final-traiter',$l$Le plan, séance après séance$l$,2,0,'4e6f67b0',$l$Je change d’exercice : celui-ci ne marche pas, il en faut un plus efficace$l$),
('cas-final-traiter',$l$Le plan, séance après séance$l$,2,1,'4a84d9ca',$l$Je cherche avec lui ce qui l’empêche de les faire, et je les adapte à ce qu’il fera$l$),
('cas-final-traiter',$l$Le plan, séance après séance$l$,2,2,'6bac5a64',$l$J’ajoute des séances au cabinet pour compenser tout ce qu’il ne fait pas chez lui$l$),
('lombalgie-grossesse',$l$Après l’accouchement$l$,-1,4,'d7850545',$l$Attendre sans rien faire : tout rentre dans l’ordre seul dans les mois qui suivent l’accouchement$l$),
('sujet-age',$l$Avant de traiter$l$,-1,5,'a3dc73d5',$l$Une manipulation rapide du segment douloureux, si elle est faite en douceur$l$),
('sujet-age',$l$Quel exercice ?$l$,-1,0,'0f5d9c0f',$l$À votre âge, surtout du repos : ménagez-vous, et évitez ce qui pourrait vous faire tomber.$l$),
('sujet-age',$l$Quel exercice ?$l$,-1,2,'341dd59e',$l$Quelques étirements doux le matin, au lit ou sur une chaise : ça suffira pour garder de la souplesse.$l$),
('sportif',$l$Le gainage à part$l$,-1,0,'6c79574b',$l$Oui : un vrai programme de gainage à part, trois fois par semaine, en plus de vos séances de course. Accrochez-vous.$l$),
('sportif',$l$Le gainage à part$l$,-1,2,'16fe0c2d',$l$Pas besoin : la course suffit à renforcer le tronc, et vous pouvez augmenter vos sorties dès que la douleur est complètement partie, comme avant.$l$),
('travail',$l$Mon travail m’abîme$l$,-1,0,'8e31a711',$l$Vous avez raison d’être prudent : mieux vaut prolonger l’arrêt jusqu’à ne plus avoir mal du tout. Ensuite, vous reprendrez normalement, sans risque d’aggraver.$l$),
('travail',$l$Mon travail m’abîme$l$,-1,1,'9c26d3a0',$l$On ne reprend pas tout d’un coup : un objectif, tel poste, telle tâche, dans tel délai, peut-être à temps partiel. J’écris à votre médecin ; contactez aussi le médecin du travail.$l$),
('travail',$l$Mon travail m’abîme$l$,-1,2,'785f3b68',$l$Si votre travail abîme votre dos, il faudrait peut-être penser à changer de poste, voire de métier : votre dos passe avant tout, et il faut le protéger.$l$),
('cas-final-situations',$l$Je peux continuer la gym ?$l$,-1,0,'ac7c643e',$l$Ce n’est rien de grave, c’est fréquent chez les gymnastes de ton âge : continue normalement, ça passera avec l’entraînement et un peu d’étirement après chaque séance, comme les autres.$l$),
('cas-final-situations',$l$Je peux continuer la gym ?$l$,-1,1,'58fd6c67',$l$Ta douleur dure depuis un mois et vient quand tu te cambres : je veux l’avis d’un médecin, sans doute avec une imagerie. En attendant, on adapte ce qui déclenche, sans arrêter de bouger.$l$),
('cas-final-situations',$l$Je peux continuer la gym ?$l$,-1,2,'a402e261',$l$Tu as le dos fragile, c’est souvent le cas chez les gymnastes qui se cambrent beaucoup : il va falloir arrêter la gym, au moins jusqu’à la fin de la saison.$l$),
('cas-final-situations',$l$Mme Lefèvre$l$,1,1,'6f3f0452',$l$Une radiographie pour mesurer l’usure de la colonne$l$),
('cas-final-situations',$l$Mme Lefèvre$l$,1,2,'fa254f33',$l$Rien de plus : l’équilibre ne relève pas de la lombalgie$l$),
('cas-final-situations',$l$Mme Lefèvre$l$,2,0,'84067a83',$l$« Oui, c’est l’usure, il faut faire avec : à votre âge, on ne peut plus inverser les choses. »$l$),
('cas-final-situations',$l$Mme Lefèvre$l$,2,2,'9081ce48',$l$« Ce n’est rien, vous n’avez rien de grave : à votre âge, tout le monde a un peu mal au dos, c’est normal. »$l$),
('tests-a-abandonner',$l$Le test des pouces$l$,-1,0,'41dd6ac3',$l$Il est souvent douloureux en flexion pour le patient lombalgique, ce qui fausse la lecture de la position des pouces$l$),
('tests-a-abandonner',$l$Le test des pouces$l$,-1,1,'7ee470c6',$l$Le mouvement est sous le seuil de perception de la main, deux examinateurs concordent mal, et l’asymétrie de départ est banale$l$),
('tests-a-abandonner',$l$Le test des pouces$l$,-1,2,'271225d7',$l$Il demande un matériel spécifique et une table réglée pour être réalisé et mesuré correctement en cabinet$l$),
('tests-a-abandonner',$l$Le test des pouces$l$,-1,3,'bd94e8ce',$l$Il n’a jamais été étudié de façon sérieuse : on ne dispose d’aucune donnée sur sa fiabilité$l$),
('tests-a-abandonner',$l$Remis en place$l$,-1,0,'8c1d3437',$l$Oui, il est bien repositionné maintenant : vous le sentez d’ailleurs, puisque ça va déjà beaucoup mieux qu’en arrivant.$l$),
('tests-a-abandonner',$l$Remis en place$l$,-1,2,'09b9028b',$l$On ne peut pas savoir tout de suite : il faudra revenir dans quelques jours pour que je vérifie à la palpation s’il a bien tenu en place.$l$),
('fausses-croyances',$l$Après la séance$l$,-1,0,'b4aef76c',$l$Oui, c’est remis : le craquement, c’est la vertèbre qui reprend sa place. Revenez dès que vous sentez qu’elle se redéplace, sans attendre.$l$),
('fausses-croyances',$l$Après la séance$l$,-1,1,'af26c965',$l$Rien ne s’était déplacé. Ce segment était douloureux et bougeait moins bien : on lui a redonné de la mobilité, et c’est le mouvement qui entretiendra le résultat.$l$),
('fausses-croyances',$l$Après la séance$l$,-1,2,'eaafc9d3',$l$Oui, mais c’est votre bassin qui était bloqué et qui la déplaçait : il faudra surveiller ça toute votre vie, avec une séance de temps en temps.$l$),
('fausses-croyances',$l$Le compte rendu d’IRM$l$,-1,0,'ffb87d6f',$l$Effectivement, ces mots décrivent un dos usé avant l’âge : il va falloir le ménager, et éviter de forcer, au quotidien comme au travail.$l$),
('fausses-croyances',$l$Le compte rendu d’IRM$l$,-1,1,'ecb335cb',$l$Ne lisez pas ces comptes rendus : ils sont écrits pour les médecins, et ces mots-là ne veulent rien dire, ni de votre dos ni de votre douleur. Rangez-le.$l$),
('fausses-croyances',$l$Pas de craquement$l$,-1,1,'bcf259cc',$l$Votre dos était trop raide aujourd’hui pour que ça craque : on réessaiera la prochaine fois, quand il sera plus souple.$l$),
('fausses-croyances',$l$Pas de craquement$l$,-1,2,'af2ceb8b',$l$Pour que ça craque, il faut que vous soyez bien détendu : la prochaine fois, respirez profondément et laissez-vous aller.$l$),
('biais-du-praticien',$l$Pourquoi tout semble marcher$l$,-1,0,'e24201fa',$l$Que sa technique est efficace sur la lombalgie commune aiguë$l$),
('biais-du-praticien',$l$Pourquoi tout semble marcher$l$,-1,1,'8ab61d2d',$l$Que son diagnostic de départ était le bon$l$),
('biais-du-praticien',$l$Pourquoi tout semble marcher$l$,-1,3,'8d030dc2',$l$Que ses patients étaient peu sévères dès le départ$l$),
('traitements-medicaux',$l$Ça va me soulager ?$l$,-1,0,'b1266aba',$l$Franchement, ça ne sert à rien sur le dos, les études le montrent : arrêtez-le dès ce soir, et on s’occupe de votre douleur ici, avec les séances et les exercices.$l$),
('traitements-medicaux',$l$Ça va me soulager ?$l$,-1,1,'b5866632',$l$Ne vous inquiétez pas, ça va vous soulager : c’est un médicament puissant, fait exactement pour ce genre de crise aiguë. Prenez-le bien comme il vous l’a prescrit.$l$),
('traitements-medicaux',$l$Ça va me soulager ?$l$,-1,2,'e4b7111e',$l$C’est votre médecin qui décide de ce traitement. Dans un grand essai, il n’a pas fait mieux que le placebo à six semaines : notez vos questions pour votre prochain rendez-vous avec lui.$l$),
('imagerie',$l$Ce patient a-t-il besoin d’une imagerie ?$l$,-1,0,'78547440',$l$Lui expliquer que ce n’est pas nécessaire à ce stade, et passer directement au traitement$l$),
('imagerie',$l$Ce patient a-t-il besoin d’une imagerie ?$l$,-1,1,'9c4597ff',$l$Reconnaître sa demande, expliquer pourquoi l’imagerie ne changerait rien, et dire ce qui la rendrait utile$l$),
('imagerie',$l$Ce patient a-t-il besoin d’une imagerie ?$l$,-1,2,'67c32c0f',$l$L’adresser plutôt pour une radiographie, moins irradiante et plus simple à obtenir qu’un scanner ou une IRM$l$),
('imagerie',$l$Ce patient a-t-il besoin d’une imagerie ?$l$,-1,3,'22b56cd3',$l$Accepter de l’adresser, puisqu’un examen normal le rassurera et l’aidera à reprendre$l$),
('reorientation',$l$Vous me laissez tomber ?$l$,-1,0,'6e1434a7',$l$Je crains de ne plus rien pouvoir pour vous : on a essayé tout ce que je sais faire, et ça ne progresse plus. Un spécialiste saura sûrement mieux que moi quoi faire pour vous.$l$),
('reorientation',$l$Vous me laissez tomber ?$l$,-1,2,'80a6b185',$l$Pas du tout : allez voir votre médecin, faites ce qu’il vous dira, et revenez me voir quand vous aurez sa réponse. On reprendra les séances à ce moment-là.$l$),
('cas-final-orienter',$l$Le bassin décalé$l$,-1,0,'bfc90b86',$l$Oui, un bassin décalé peut tirer sur le nerf et expliquer votre sciatique : s’il vous a remis en place, il faut voir si ça tient dans les jours qui viennent, et y retourner sinon.$l$),
('cas-final-orienter',$l$Le bassin décalé$l$,-1,1,'f37699c9',$l$Ce test ne permet pas de conclure : beaucoup de gens sans douleur ont un bassin asymétrique, et rien ne se « remet en place ». Votre douleur vient de la racine nerveuse : c’est elle qu’on suit.$l$),
('cas-final-orienter',$l$Le bassin décalé$l$,-1,2,'1ab88241',$l$Ce praticien raconte n’importe quoi : ces histoires de bassin ne valent rien et ne servent qu’à faire revenir les patients. N’y retournez surtout pas, ce serait du temps et de l’argent perdus.$l$),
('cas-final-orienter',$l$Le courrier$l$,-1,0,'d0df3896',$l$« Cher confrère, je vous adresse ce patient de 29 ans que je suis depuis plusieurs semaines pour une sciatique gauche qui ne passe pas, malgré des séances régulières et un patient motivé. Merci de bien vouloir le voir rapidement. Bien confraternellement. »$l$),
('cas-final-orienter',$l$Le courrier$l$,-1,1,'7a29add8',$l$« Patient de 29 ans, lombosciatalgie S1 gauche depuis 9 semaines : Lasègue positif, achilléen diminué, force conservée. Huit séances : environ 30 % de mieux, plateau depuis trois semaines, retentissement professionnel important. Pour avis sur la suite, notamment imagerie et infiltration. Je poursuis le suivi. »$l$),
('cas-final-orienter',$l$Le courrier$l$,-1,2,'85a11ddd',$l$« Patient de 29 ans présentant un déficit neurologique du membre inférieur gauche et un bassin en antériorité gauche, peu amélioré par huit séances. Je pense à une hernie discale L5-S1, probablement à l’origine de l’ensemble du tableau, malgré un traitement manuel bien conduit. »$l$),
('cas-final-orienter',$l$Vous me lâchez ?$l$,-1,0,'48c4fe1e',$l$Je ne peux plus rien pour vous, malheureusement : on a fait ce qu’on pouvait ensemble, il faut maintenant voir un spécialiste de la colonne, qui saura mieux que moi.$l$),
('cas-final-orienter',$l$Vous me lâchez ?$l$,-1,2,'7dfa5268',$l$Pas du tout, mais c’est sûrement une hernie, et il faudra peut-être opérer : c’est le chirurgien qui vous le dira, et je préfère être franc avec vous dès maintenant, sans attendre son avis.$l$)
  ) AS x(chapitre, titre, etape, idx, empreinte, nouveau) LOOP
    SELECT a.id INTO STRICT v_act
      FROM public.region_chapter_activities a
      JOIN public.region_chapters c ON c.id = a.chapter_id
      JOIN public.region_modules m ON m.id = c.module_id
     WHERE m.slug = 'lombaire' AND c.slug = r.chapitre AND a.title = r.titre;
    v_chemin := CASE WHEN r.etape < 0 THEN ARRAY['options'] ELSE ARRAY['steps', r.etape::text, 'options'] END
                || ARRAY[r.idx::text, 'label'];
    SELECT a.payload #>> v_chemin INTO v_label FROM public.region_chapter_activities a WHERE a.id = v_act;
    IF v_label = r.nouveau THEN
      CONTINUE;
    END IF;
    IF v_label IS NULL OR left(md5(v_label), 8) <> r.empreinte THEN
      RAISE EXCEPTION 'Réponse inattendue : % / % / étape % / option %', r.chapitre, r.titre, r.etape, r.idx;
    END IF;
    UPDATE public.region_chapter_activities
       SET payload = jsonb_set(payload, v_chemin, to_jsonb(r.nouveau))
     WHERE id = v_act;
  END LOOP;
END
$do$;
