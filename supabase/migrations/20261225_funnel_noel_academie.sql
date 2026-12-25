-- Page de campagne « Noël : l'Académie », créée en BROUILLON (/f/noel-academie).
--
-- Destination de la publicité vidéo de Noël. Elle ouvre sur le cas montré dans
-- la vidéo, jouable sans inscription ; un second cas se débloque contre
-- l'email. Les blocs « cas » désignent des activités du parcours lombaire
-- publié, dont le contenu n'est pas recopié ici.
--
-- La remise n'est écrite dans aucun texte : elle vient de
-- lib/funnel-campagne.ts et disparaît d'elle-même à la date de fin.
--
-- Rejouable : une page déjà créée, et peut-être retouchée depuis
-- l'administration, n'est pas écrasée.
INSERT INTO public.funnels
  (slug, name, status, meta_title, meta_description, content, plan_type, deadline_mode, promo_enabled)
VALUES (
  'noel-academie',
  'Noël : l’Académie, parcours lombaire',
  'draft',
  'Ce lombalgique, vous le traitez ou vous l’orientez ?',
  'Un cas clinique à jouer en une minute, puis toute la région lombaire en 45 chapitres animés. Pour les ostéopathes.',
  $contenu$[
  {
    "id": "hero-1",
    "type": "hero",
    "variant": "sombre",
    "compact": true,
    "eyebrow": "Pour les ostéopathes",
    "title": "Ce lombalgique, vous le traitez ou vous l’orientez ?",
    "subtitle": "M. Dupont a mal au dos depuis trois semaines. À vous de décider de la suite.",
    "ctaLabel": "Jouer le cas",
    "ctaTarget": "cas"
  },
  {
    "id": "cas-1",
    "type": "cas",
    "title": "Le cas de M. Dupont",
    "text": "Une minute, sans inscription.",
    "activiteId": "b07f8f10-d92a-4b12-8002-b5b8048eb71f",
    "ctaLabel": "Débloquer un second cas, offert"
  },
  {
    "id": "benefits-1",
    "type": "benefits",
    "title": "L’Académie : toute la région lombaire, en cas cliniques",
    "items": [
      {
        "title": "45 chapitres animés",
        "text": "Du premier motif de consultation au cas complexe, dans l’ordre où se prennent les décisions."
      },
      {
        "title": "144 exercices",
        "text": "Vous tranchez, vous voyez la conséquence, vous comprenez pourquoi."
      },
      {
        "title": "Un simulateur de consultation",
        "text": "20 patients à interroger et à examiner, de la découverte au niveau expert."
      },
      {
        "title": "13 fiches de synthèse",
        "text": "Drapeaux rouges, examen neurologique, queue de cheval : l’essentiel à relire avant une séance."
      }
    ]
  },
  {
    "id": "curriculum-1",
    "type": "curriculum",
    "title": "Le parcours lombaire",
    "subtitle": "Dix parties, 45 chapitres, à votre rythme.",
    "modules": [
      {
        "title": "Comprendre",
        "description": "4 chapitres. Les chiffres qui comptent, trois catégories au lieu de cinquante, et décider avec des probabilités.",
        "lessons": []
      },
      {
        "title": "Trier",
        "description": "4 chapitres. Drapeaux rouges, queue de cheval, douleurs viscérales et vasculaires, lombalgie inflammatoire.",
        "lessons": []
      },
      {
        "title": "Interroger et examiner",
        "description": "4 chapitres. Anamnèse structurée, drapeaux jaunes, examen physique et neurologique.",
        "lessons": []
      },
      {
        "title": "Classer pour décider",
        "description": "3 chapitres. Mécanisme de douleur, profil de réponse au traitement, grille de décision.",
        "lessons": []
      },
      {
        "title": "Répertoire des tableaux cliniques",
        "description": "10 chapitres. Radiculopathie, sténose, douleur facettaire, instabilité, sacro-iliaque, fracture ostéoporotique, dos opéré.",
        "lessons": []
      },
      {
        "title": "Traiter",
        "description": "6 chapitres. Ce que recommandent les guidelines, thérapie manuelle, exercice, éducation du patient.",
        "lessons": []
      },
      {
        "title": "Situations particulières",
        "description": "6 chapitres. Grossesse, enfant et adolescent, sujet âgé, sportif, travail.",
        "lessons": []
      },
      {
        "title": "Déjouer les pièges",
        "description": "3 chapitres. Les tests à cesser d’utiliser, les fausses croyances, pourquoi tout semble marcher.",
        "lessons": []
      },
      {
        "title": "Orienter",
        "description": "4 chapitres. Ce que le médecin propose, l’imagerie, et réorienter : qui, quand, comment.",
        "lessons": []
      },
      {
        "title": "Intégrer",
        "description": "1 chapitre. L’arbre de décision complet.",
        "lessons": []
      }
    ]
  },
  {
    "id": "optin-1",
    "type": "optin",
    "title": "Un second cas, offert",
    "text": "Sous votre main, au-dessus du nombril, une masse qui bat. Que faites-vous ? Laissez votre email, le cas s’ouvre juste en dessous.",
    "buttonLabel": "Débloquer le second cas",
    "askName": true,
    "consentText": "Vous recevrez nos emails sur la pratique et pourrez vous désinscrire en un clic dans chacun d’eux. Vos données ne sont ni revendues ni transmises.",
    "successMessage": "C’est débloqué. Le second cas est juste en dessous."
  },
  {
    "id": "cas-2",
    "type": "cas",
    "gated": true,
    "title": "Une masse qui bat",
    "text": "M. Dupont a cette fois 72 ans et une douleur lombaire sourde, permanente.",
    "activiteId": "932cfa99-4256-4e59-8435-51b889762936"
  },
  {
    "id": "pricing-osteoupgrade",
    "type": "pricing",
    "title": "Accéder à toute l’Académie",
    "subtitle": "Le parcours lombaire est inclus dans les deux formules ci-dessous.",
    "amount": 2999,
    "priceNote": "OsteoUpgrade, par mois, sans engagement, 7 jours d’essai gratuit",
    "features": [
      "L’Académie et son parcours lombaire complet",
      "Le simulateur de consultation",
      "Les formations en ligne et leurs quiz",
      "La bibliothèque de tests orthopédiques en vidéo",
      "La revue de littérature, chaque mois"
    ],
    "planType": "osteoupgrade_monthly",
    "ctaLabel": "Commencer mon essai",
    "highlighted": true
  },
  {
    "id": "pricing-premium",
    "type": "pricing",
    "amount": 4999,
    "priceNote": "Premium, par mois, sans engagement, 7 jours d’essai gratuit",
    "features": [
      "Tout OsteoUpgrade, Académie comprise",
      "MyOsteoflow, le logiciel de cabinet sur ordinateur",
      "La dictée de l’anamnèse et l’aide au raisonnement",
      "La facturation et la comptabilité"
    ],
    "planType": "premium_monthly",
    "ctaLabel": "Choisir Premium"
  },
  {
    "id": "guarantee-1",
    "type": "guarantee",
    "title": "Rien n’est prélevé pendant l’essai",
    "text": "Votre carte est demandée à l’inscription. Si vous résiliez avant la fin des 7 jours, vous ne payez rien. L’essai est réservé à un premier abonnement."
  },
  {
    "id": "faq-1",
    "type": "faq",
    "title": "Questions fréquentes",
    "items": [
      {
        "question": "Puis-je suivre le parcours sur mon téléphone ?",
        "answer": "Oui. Le cas que vous venez de jouer est un extrait du parcours, tel qu’il s’affiche sur téléphone. Votre progression vous suit sur ordinateur."
      },
      {
        "question": "Quelle formule donne accès à l’Académie ?",
        "answer": "OsteoUpgrade et Premium. MyOsteoflow seul est le logiciel de cabinet : il ne comprend pas l’Académie."
      },
      {
        "question": "Les autres régions sont-elles disponibles ?",
        "answer": "Le parcours lombaire est le premier. Le parcours cervical est en préparation et rejoindra l’abonnement."
      },
      {
        "question": "Puis-je payer à l’année ?",
        "answer": "Oui, vous choisissez entre mensuel et annuel à l’étape suivante, avant le paiement."
      }
    ]
  },
  {
    "id": "cta-1",
    "type": "cta",
    "title": "Votre prochain lombalgique arrive bientôt.",
    "text": "Autant s’être déjà posé la question.",
    "ctaLabel": "Commencer mon essai",
    "ctaTarget": "checkout",
    "variant": "sombre"
  }
]$contenu$::jsonb,
  'osteoupgrade_monthly',
  'none',
  false
)
ON CONFLICT (slug) DO NOTHING;
