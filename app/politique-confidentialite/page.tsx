import PublicFooter from '@/components/PublicFooter'

export default function PolitiqueConfidentialitePage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm p-8 space-y-10">
        <header className="space-y-3">
          <h1 className="text-3xl font-bold text-slate-900">Politique de confidentialité</h1>
          <p className="text-slate-600">
            Dernière mise à jour : <strong>9 décembre 2026</strong>
          </p>
        </header>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-900">1. Responsable du traitement</h2>
          <p className="text-slate-700">
            <strong>SAS OsteoUpgrade</strong>, au capital de 1 000 €
            <br />
            57 bis route nationale, résidence coté parc, bât A, 06440 Blausasc
            <br />
            RCS Nice : 106 919 715
            <br />
            Président : Gerald Stoppini — Directeur général : Kevin Thubert
            <br />
            Téléphone : 06 63 24 42 80
            <br />
            Contact : <a className="text-sky-600 underline" href="mailto:contact@osteo-upgrade.fr">contact@osteo-upgrade.fr</a>
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-900">2. Données collectées</h2>
          <ul className="list-disc pl-6 text-slate-700 space-y-2">
            <li>Identité : nom, prénom, email.</li>
            <li>Données de compte : rôle, statut d’abonnement, historique de connexion.</li>
            <li>Données de facturation : identifiants Stripe (sans données de carte).</li>
            <li>Données d’usage : progression, quiz, activités.</li>
            <li>Support : échanges email et fichiers transmis.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-900">3. Finalités & bases légales</h2>
          <ul className="list-disc pl-6 text-slate-700 space-y-2">
            <li>Création et gestion du compte (exécution du contrat).</li>
            <li>Accès aux contenus et fonctionnalités (exécution du contrat).</li>
            <li>Facturation & paiements (obligation légale / contrat).</li>
            <li>Support client (intérêt légitime).</li>
            <li>Amélioration produit & sécurité (intérêt légitime).</li>
            <li>Rémunération des partenaires apporteurs (exécution du contrat qui nous lie à eux, intérêt légitime).</li>
          </ul>
          <p className="text-slate-700">
            Si vous vous abonnez avec le code d’un partenaire apporteur, ou si ce partenaire nous a signalé votre intérêt avec votre accord,
            nous lui communiquons, pour le calcul de sa commission, vos nom et prénom, la date de votre souscription, l’offre choisie et les
            montants encaissés. Le partenaire est tenu de ne les utiliser qu’à cette fin et de les garder confidentielles.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-900">4. Durées de conservation</h2>
          <p className="text-slate-700">
            Les données sont conservées pendant la durée de la relation contractuelle,
            puis archivées conformément aux obligations légales (facturation, comptabilité).
            Les logs techniques sont conservés pour une durée maximale de <strong>12 mois</strong>.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-900">5. Sous-traitants</h2>
          <ul className="list-disc pl-6 text-slate-700 space-y-2">
            <li>Hébergement : Vercel (UE/US).</li>
            <li>Base de données & Auth : Supabase (UE).</li>
            <li>Paiement : Stripe.</li>
            <li>Email : Resend.</li>
            <li>Intelligence artificielle (aide au raisonnement clinique, structuration d’anamnèses) : Anthropic (États-Unis).</li>
            <li>Transcription vocale (dictée) : Groq (États-Unis).</li>
          </ul>
          <p className="text-sm text-slate-500">
            Anthropic et Groq, basés aux États-Unis, ne traitent que le contenu transmis via les fonctionnalités d’intelligence artificielle d’OsteoUpgrade et de MyOsteoflow (structuration d’anamnèses, aide au raisonnement clinique, transcription vocale). Le transfert de données vers ces deux sous-traitants est encadré par leurs Data Processing Addendum respectifs, qui intègrent les clauses contractuelles types de la Commission européenne.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-900">6. Droits des personnes</h2>
          <p className="text-slate-700">
            Vous disposez d’un droit d’accès, rectification, suppression, opposition,
            limitation et portabilité. Pour exercer vos droits :
            <a className="text-sky-600 underline ml-1" href="mailto:privacy@osteo-upgrade.fr">
              privacy@osteo-upgrade.fr
            </a>.
          </p>
          <p className="text-slate-700">
            Vous disposez également du droit d’introduire une réclamation auprès de la Commission
            Nationale de l’Informatique et des Libertés (CNIL) :{' '}
            <a className="text-sky-600 underline" href="https://www.cnil.fr" target="_blank" rel="noreferrer">
              www.cnil.fr
            </a>.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-900">7. Cookies</h2>
          <p className="text-slate-700">
            Les cookies nécessaires au fonctionnement sont déposés. Les cookies d’analyse,
            si activés, nécessitent un consentement préalable via le bandeau de cookies.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-900">8. Sécurité</h2>
          <p className="text-slate-700">
            Des mesures techniques et organisationnelles sont mises en œuvre pour protéger
            vos données (contrôle d’accès, chiffrement en transit, journalisation).
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-900">9. Extension « MyOsteoFlow, synchro d’agenda pour Doctolib »</h2>
          <p className="text-slate-700">
            L’extension navigateur qui copie les rendez-vous Doctolib vers MyOsteoflow a sa propre politique :{' '}
            <a className="text-sky-600 underline" href="/politique-confidentialite/extension-doctolib">
              confidentialité de l’extension
            </a>
            . Ses données restent sur le poste du praticien.
          </p>
        </section>
      </div>
      </div>
      <PublicFooter />
    </div>
  )
}
