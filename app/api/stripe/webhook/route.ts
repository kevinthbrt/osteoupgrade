import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { stripe, referralFreeMonthAmount, PARTNER_PROMO_PURPOSE, STRIPE_PLANS, planFromSubscription, planTypeFromSubscription, billingIntervalFromSubscription } from '@/lib/stripe'
import { upsellVariablesFor } from '@/lib/offers'
import { planLabel, describePlanChange, type Plan } from '@/lib/entitlements'
import { estApporteurActif } from '@/lib/apporteurs'
import { supabaseAdmin } from '@/lib/supabase-server'
import { sendTransactionalEmail } from '@/lib/mailing'
import { notifyAdmin } from '@/lib/admin-notify'
import { subscriptionEventFor, planChangeEventFor, cancelProspectSequences } from '@/lib/automation-triggers'
import { logCustomerEvent } from '@/lib/customer-events'
import { BLACK_FRIDAY_LABEL } from '@/lib/black-friday'
import { hasBlackFridayDiscount } from '@/lib/black-friday-server'

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

// 🎓 Détecte si une réduction "partenaire" (ex: -10%/1an pour une formation
// IFCOPS, générée depuis /admin/partners) est appliquée à l'abonnement — via
// le champ "Code promo" natif de Stripe Checkout, saisi par l'utilisateur
// lui-même. Ne renvoie rien si aucun des discounts n'a le metadata attendu
// (metadata.purpose === PARTNER_PROMO_PURPOSE, posé côté coupon ET code promo
// à la génération).
function detectPartnerDiscount(subscription: any): {
  partner: string
  code: string
  percentOff: number | null
  durationInMonths: number | null
} | null {
  const discounts = subscription?.discounts
  if (!Array.isArray(discounts)) return null

  for (const discount of discounts) {
    if (typeof discount !== 'object' || !discount) continue
    const promotionCode = discount.promotion_code
    // API 2025-11-17.clover : le coupon d'un Discount est dans source.coupon
    // (plus de champ coupon direct sur Discount).
    const coupon = discount.source?.coupon
    const promoMeta = typeof promotionCode === 'object' ? promotionCode?.metadata : null
    const couponMeta = typeof coupon === 'object' ? coupon?.metadata : null
    const purpose = promoMeta?.purpose || couponMeta?.purpose

    if (purpose === PARTNER_PROMO_PURPOSE) {
      return {
        partner: promoMeta?.partner || couponMeta?.partner || 'Partenaire',
        code: typeof promotionCode === 'object' ? promotionCode?.code || '' : '',
        percentOff: typeof coupon === 'object' ? coupon?.percent_off ?? null : null,
        durationInMonths: typeof coupon === 'object' ? coupon?.duration_in_months ?? null : null
      }
    }
  }

  return null
}

// Retrieve séparé, best-effort, avec les expand nécessaires à
// detectPartnerDiscount. Isolé du retrieve principal exprès : un chemin
// d'expand invalide fait échouer TOUT l'appel Stripe, et le retrieve
// principal porte la détection d'essai gratuit et le statut d'abonnement —
// la détection partenaire ne doit jamais pouvoir casser ce chemin critique.
async function fetchPartnerDiscount(subscriptionId: string): Promise<ReturnType<typeof detectPartnerDiscount>> {
  try {
    const expanded = await stripe.subscriptions.retrieve(subscriptionId, {
      expand: ['discounts.promotion_code', 'discounts.source.coupon']
    } as any)
    return detectPartnerDiscount(expanded)
  } catch (err) {
    console.error('Error fetching subscription discounts for partner detection')
    return null
  }
}

// 📧 Construit les champs de fusion nom/prix/interval pour les emails de
// bienvenue Premium ("Passage à Premium" / "Essai gratuit démarré").
// Corrige un bug préexistant : ces champs étaient auparavant codés en dur sur
// "Premium"/"49,99€"/"mensuel" quelle que soit l'offre réellement souscrite —
// ce qui affichait un prix faux pour l'offre Fondateur (299,94€/an) et ne
// reflétait jamais une réduction partenaire active, créant un email de
// bienvenue contredisant l'email "Code partenaire utilisé" envoyé au même
// moment (ou l'email "Membre fondateur activé" envoyé plus tôt par l'admin).
function describePlanPricing(
  planType: string,
  partnerDiscount: { partner: string; percentOff: number | null; durationInMonths: number | null } | null,
  etudiant = false
): { nom: string; prix: string; interval: string } {
  const plan = STRIPE_PLANS[planType]
  const nom = plan?.name || 'Premium'
  const interval = plan?.isAnnual ? 'annuel' : 'mensuel'
  let prix = plan?.displayPrice ? `${plan.displayPrice}${plan.isAnnual ? '/an' : '/mois'}` : '49,99€/mois'

  if (partnerDiscount && partnerDiscount.percentOff) {
    prix += ` (-${partnerDiscount.percentOff}% pendant ${partnerDiscount.durationInMonths ?? '?'} mois grâce à ${partnerDiscount.partner}, puis retour au tarif normal)`
  }

  // Tarif étudiant : -50 % sur la première facture annuelle seulement.
  if (etudiant && plan?.isAnnual) {
    const premiereAnnee = (plan.amount - Math.round(plan.amount / 2)) / 100
    prix = `${premiereAnnee.toFixed(2).replace('.', ',')}€ la première année (tarif étudiant), puis ${plan.displayPrice}/an`
  }

  return { nom, prix, interval }
}

// 🎁 Crédite le mois offert (parrain + filleul) suite à un parrainage validé.
// Appelé UNIQUEMENT sur un abonnement réellement payé (jamais pendant un essai
// gratuit en cours — sinon un essai annulé avant conversion ferait gagner un
// crédit réel au parrain pour zéro euro de revenu).
async function creditReferral(params: {
  referrerUserId: string
  referralCode: string
  planType: string
  plan: Plan
  userId: string
  customerId: string | null
  subscriptionId: string | null
  referredEmail: string
  referredFullName: string | null
}) {
  const { referrerUserId, referralCode, planType, plan, userId, customerId, subscriptionId, referredEmail, referredFullName } = params
  // Le mois offert vaut le prix de l'offre réellement souscrite par le filleul :
  // un parrainage sur MyOsteoFlow seul offre 29,99€, pas le prix du bundle.
  const freeMonthAmount = referralFreeMonthAmount(plan)

  // Récupérer le parrain (customer Stripe + email pour la notification)
  const { data: referrerProfile } = await supabaseAdmin
    .from('profiles')
    .select('email, full_name, stripe_customer_id')
    .eq('id', referrerUserId)
    .single()

  // 1️⃣ Créditer LE FILLEUL (mois suivant offert)
  let referredCredited = false
  try {
    if (customerId) {
      await stripe.customers.createBalanceTransaction(customerId, {
        amount: -freeMonthAmount, // montant négatif = crédit en faveur du client
        currency: 'eur',
        description: `Parrainage ${referralCode.toUpperCase()} — 1 mois offert (filleul)`
      })
      referredCredited = true
    }
  } catch (err) {
    console.error('Error crediting referred user free month')
  }

  // Un partenaire apporteur touche une commission à la place de son mois
  // offert (contrat d'apporteur, article 4) : on ne le crédite pas, et on ne
  // lui envoie pas l'email « 1 mois offert ». Son filleul garde le sien.
  const apporteur = await estApporteurActif(referrerUserId).catch(() => false)

  // 2️⃣ Créditer LE PARRAIN (mois suivant offert)
  let referrerCredited = false
  try {
    if (referrerProfile?.stripe_customer_id && !apporteur) {
      await stripe.customers.createBalanceTransaction(referrerProfile.stripe_customer_id, {
        amount: -freeMonthAmount,
        currency: 'eur',
        description: `Parrainage ${referralCode.toUpperCase()} — 1 mois offert (parrain)`
      })
      referrerCredited = true
    }
  } catch (err) {
    console.error('Error crediting referrer free month')
  }

  // 3️⃣ Historiser le parrainage côté parrain (1 ligne = 1 mois offert gagné)
  const { error: referralError } = await supabaseAdmin
    .from('referral_transactions')
    .insert({
      referrer_id: referrerUserId,
      referred_user_id: userId,
      referral_code: referralCode.toUpperCase(),
      // On historise l'offre (`plan`) et non la clé de tarif : la contrainte
      // CHECK de la colonne accepte désormais les quatre offres.
      subscription_type: plan,
      subscription_plan: STRIPE_PLANS[planType]?.isAnnual ? 'annual' : 'monthly',
      subscription_amount: freeMonthAmount,
      // On stocke la valeur du mois offert (sert d'historique de la récompense).
      // Pour un apporteur, pas de mois offert : sa commission est calculée à
      // part, depuis Stripe (lib/apporteurs.ts).
      commission_amount: apporteur ? 0 : freeMonthAmount,
      commission_status: apporteur ? 'cancelled' : referrerCredited ? 'available' : 'pending',
      stripe_subscription_id: subscriptionId
    })

  if (referralError) {
    console.error('Error recording referral transaction')
  }

  // 4️⃣ Notifier le parrain (mois offert)
  if (referrerProfile?.email && !apporteur) {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/automations/trigger`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.CRON_SECRET}`
        },
        body: JSON.stringify({
          event: 'Nouveau parrainage',
          contact_email: referrerProfile.email,
          full_name: referrerProfile.full_name,
          metadata: {
            referred_name: referredEmail,
            plan: 'Premium'
          }
        })
      })
    } catch (err) {
      console.error('Error sending referrer notification')
    }
  }

  // 5️⃣ Notifier le filleul (mois offert de bienvenue)
  if (referredCredited) {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/automations/trigger`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.CRON_SECRET}`
        },
        body: JSON.stringify({
          event: 'Bonus parrainage filleul',
          contact_email: referredEmail,
          full_name: referredFullName,
          metadata: {
            plan: 'Premium'
          }
        })
      })
    } catch (err) {
      console.error('Error sending referred user notification')
    }
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.text()
    const signature = headers().get('stripe-signature')

    if (!signature) {
      return NextResponse.json({ error: 'No signature' }, { status: 400 })
    }

    let event

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
    } catch (err: any) {
      console.error('Webhook signature verification failed')
      return NextResponse.json({ error: 'Webhook signature verification failed' }, { status: 400 })
    }

    // 🔁 Idempotence : Stripe peut renvoyer un même événement plusieurs fois
    // (retries sur timeout/erreur). Sans ce garde-fou, un renvoi de
    // checkout.session.completed créditerait deux fois le mois offert de
    // parrainage (argent réel) et pourrait redéclencher d'autres effets de
    // bord. On n'insère la ligne qu'une fois — un conflit signale un renvoi.
    const { error: dedupeError } = await supabaseAdmin
      .from('stripe_webhook_events')
      .insert({ id: event.id, event_type: event.type })

    if (dedupeError) {
      if (dedupeError.code === '23505') {
        console.log('Webhook event already processed, skipping:', event.id)
        return NextResponse.json({ received: true, duplicate: true })
      }
      console.error('Error recording webhook event for dedupe:', dedupeError.message)
      // On continue quand même : mieux vaut traiter deux fois un événement
      // en cas de panne de la table de dédup que de bloquer tout le webhook.
    }

    // Gérer les différents événements Stripe
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object)
        break

      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object)
        break

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object)
        break

      case 'invoice.payment_succeeded':
        await handlePaymentSucceeded(event.data.object)
        break

      case 'invoice.payment_failed':
        await handlePaymentFailed(event.data.object)
        break

      default:
        break
    }

    return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error('Webhook error')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Gérer la fin du checkout (nouveau paiement)
async function handleCheckoutCompleted(session: any) {
  const userId = session.client_reference_id || session.metadata?.userId
  const planType = session.metadata?.planType
  const referralCode = session.metadata?.referral_code
  const referrerUserId = session.metadata?.referrer_user_id

  if (!userId || !planType) {
    console.error('Checkout completed: missing userId or planType')
    return
  }

  // Récupérer l'abonnement Stripe pour connaître son statut réel (ex: 'trialing'
  // si un essai gratuit a été appliqué au checkout) et la date de fin d'essai.
  let subscriptionStatus = 'active'
  let trialEndsAt: string | null = null
  let isTrial = session.metadata?.is_trial === 'true'
  let subscription: any = null

  if (session.subscription) {
    try {
      subscription = await stripe.subscriptions.retrieve(session.subscription)
      subscriptionStatus = subscription.status
      if (subscription.trial_end) {
        trialEndsAt = new Date(subscription.trial_end * 1000).toISOString()
      }
    } catch (err) {
      console.error('Error retrieving subscription on checkout completed')
    }
  }

  // 🎓 Détection best-effort d'un code partenaire saisi dans le champ "Code
  // promo" natif de Stripe Checkout (retrieve séparé, voir fetchPartnerDiscount).
  const partnerDiscount = session.subscription
    ? await fetchPartnerDiscount(session.subscription)
    : null

  // 🚫 ANTI-ABUS ESSAI GRATUIT : une même carte bancaire ne peut déclencher
  // qu'un seul essai, tous comptes confondus. On identifie la carte par son
  // fingerprint Stripe (stable même à travers plusieurs Customer différents).
  // Si la carte a déjà servi à un essai sur un autre compte, on met fin à
  // l'essai immédiatement (le premier prélèvement a lieu tout de suite au
  // lieu d'être différé de 7 jours) plutôt que de bloquer la souscription.
  if (isTrial && subscription) {
    try {
      const defaultPmId =
        typeof subscription.default_payment_method === 'string'
          ? subscription.default_payment_method
          : subscription.default_payment_method?.id

      if (defaultPmId) {
        const paymentMethod = await stripe.paymentMethods.retrieve(defaultPmId)
        const fingerprint = paymentMethod.card?.fingerprint

        if (fingerprint) {
          const { data: existingFingerprint } = await supabaseAdmin
            .from('trial_card_fingerprints')
            .select('user_id')
            .eq('fingerprint', fingerprint)
            .maybeSingle()

          if (existingFingerprint && existingFingerprint.user_id !== userId) {
            console.warn('⚠️ Trial abuse detected: card fingerprint already used for a trial', {
              fingerprint,
              previousUserId: existingFingerprint.user_id,
              currentUserId: userId
            })

            try {
              subscription = await stripe.subscriptions.update(session.subscription, { trial_end: 'now' })
              subscriptionStatus = subscription.status
              trialEndsAt = null
              isTrial = false
            } catch (err) {
              console.error('Error ending abusive trial early')
            }

            await notifyAdmin(
              'other',
              'Essai gratuit bloqué (carte déjà utilisée)',
              `${userId} a tenté un essai avec une carte déjà utilisée par un autre compte — essai annulé, prélèvement immédiat.`
            )
          }

          // Upsert : première utilisation de cette carte, ou ré-essai légitime du même compte
          await supabaseAdmin
            .from('trial_card_fingerprints')
            .upsert({ fingerprint, user_id: userId }, { onConflict: 'fingerprint', ignoreDuplicates: true })
        }
      }
    } catch (err) {
      console.error('Error checking trial card fingerprint')
    }
  }

  // Mettre à jour le profil utilisateur (sans engagement)
  // Rôle 'trial' pendant l'essai : déverrouille MyOsteoFlow uniquement, pas le
  // reste du contenu premium (cours, flashcards…) tant que le paiement réel
  // n'a pas eu lieu. Le plan payant n'est accordé QUE si le paiement a
  // réellement abouti (status 'active') — un statut 'incomplete'/'past_due'
  // (carte refusée, 3D Secure non validé, y compris sur le chemin anti-abus
  // qui met fin à l'essai immédiatement) ne doit jamais donner un accès
  // premium gratuit ; le compte reste 'free' jusqu'à ce que
  // customer.subscription.updated confirme un paiement réussi.
  // Offre réellement souscrite, lue en priorité depuis les metadata du Price
  // Stripe (voir planFromSubscription) plutôt que depuis les metadata de la
  // session, pour rester juste même si la configuration diverge.
  const souscritPlan = subscription ? planFromSubscription(subscription) : 'bundle'

  const subscriptionStartDate = new Date()
  const updateData: Record<string, any> = {
    // On écrit `plan` : le trigger SQL sync_profile_plan_role en dérive `role`.
    // Un essai en cours donne désormais les droits complets de l'offre choisie
    // (décision produit) — auparavant le rôle 'trial' n'ouvrait que MyOsteoFlow,
    // ce qui n'aurait plus de sens pour un essai de l'offre OsteoUpgrade.
    plan: subscriptionStatus === 'trialing' || subscriptionStatus === 'active' ? souscritPlan : 'free',
    subscription_status: subscriptionStatus,
    subscription_start_date: subscriptionStartDate.toISOString(),
    subscription_end_date: null,
    commitment_end_date: null, // Plus d'engagement
    commitment_cycle_number: null,
    commitment_renewal_notification_sent: false,
    stripe_customer_id: session.customer,
    stripe_subscription_id: session.subscription,
    trial_ends_at: trialEndsAt
  }

  // Marquer l'essai comme consommé (un seul essai gratuit par compte, à vie)
  if (isTrial) {
    updateData.trial_used_at = subscriptionStartDate.toISOString()
  }

  // 🎓 Traçabilité du code partenaire (visible dans /admin/users et
  // /admin/stats) — la réduction elle-même est déjà appliquée par Stripe,
  // ces colonnes ne servent qu'à l'affichage admin.
  if (partnerDiscount) {
    updateData.partner_discount_name = partnerDiscount.partner
    updateData.partner_discount_code = partnerDiscount.code
  }

  // Mensuel ou annuel : l'offre (`plan`) est la même, seul le prix le dit.
  const rythme = subscription ? billingIntervalFromSubscription(subscription) : null
  if (rythme) updateData.billing_interval = rythme

  // 🎓 Tarif étudiant : visible dans /admin/users comme une remise partenaire.
  const tarifEtudiant = session.metadata?.student === 'true'
  if (tarifEtudiant) updateData.partner_discount_name = 'Tarif étudiant'

  // 🖤 Black Friday : même traçabilité, la remise étant posée par le checkout.
  if (session.metadata?.black_friday === 'true') updateData.partner_discount_name = BLACK_FRIDAY_LABEL

  const { data: updatedProfile, error: updateError } = await supabaseAdmin
    .from('profiles')
    .update(updateData)
    .eq('id', userId)
    .select()

  // 🎓 La remise étudiant est posée : on note sur quel abonnement, pour pouvoir
  // la retirer (et facturer la différence) si le justificatif est refusé.
  if (tarifEtudiant && session.subscription) {
    const { error: etudiantError } = await supabaseAdmin
      .from('student_verifications')
      .update({ stripe_subscription_id: session.subscription, discount_applied_at: new Date().toISOString() })
      .eq('user_id', userId)
    if (etudiantError) console.error('Error recording student discount')
    await notifyAdmin(
      'other',
      'Abonnement au tarif étudiant',
      `${session.customer_details?.email || userId} a souscrit au tarif étudiant. ` +
        (trialEndsAt
          ? `Vérifiez le justificatif avant le ${new Date(trialEndsAt).toLocaleDateString('fr-FR')} (fin de l'essai) : un refus d'ici là ne facture rien de plus.`
          : 'Vérifiez le justificatif dans /admin/etudiants.')
    )
  }

  if (updateError) {
    console.error('Error updating profile on checkout completed')
    return
  }

  // Récupérer l'email du user
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('email, full_name')
    .eq('id', userId)
    .single()

  if (!profile) {
    console.error('Profile not found for email automation')
    return
  }

  // 🎁 GÉRER LE PARRAINAGE : 1 mois offert pour LE PARRAIN ET LE FILLEUL.
  // Jamais pendant un essai gratuit en cours (isTrial) : le crédit n'est
  // accordé qu'à la conversion réelle en abonnement payant, gérée dans
  // handleSubscriptionUpdated (transition trial → active). Sinon un essai
  // annulé avant le premier prélèvement ferait gagner un crédit réel au
  // parrain pour zéro euro de revenu.
  if (referrerUserId && referralCode && !isTrial) {
    await creditReferral({
      referrerUserId,
      referralCode,
      planType,
      plan: souscritPlan,
      userId,
      customerId: session.customer,
      subscriptionId: session.subscription,
      referredEmail: profile.email,
      referredFullName: profile.full_name
    })
  }

  // 🎓 CODE PARTENAIRE : notifier l'admin (bell) et confirmer par email à
  // l'utilisateur — la réduction est déjà appliquée par Stripe, ceci ne sert
  // qu'à la visibilité admin et à la confirmation utilisateur.
  if (partnerDiscount) {
    try {
      await notifyAdmin(
        'partner_discount',
        `Code partenaire utilisé : ${partnerDiscount.partner}`,
        `${profile.full_name || profile.email} a utilisé le code ${partnerDiscount.code} (${partnerDiscount.partner}) — -${partnerDiscount.percentOff ?? '?'}% pendant ${partnerDiscount.durationInMonths ?? '?'} mois.`
      )
    } catch (err) {
      console.error('Error notifying admin of partner discount usage')
    }

    try {
      await fetch(`${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/automations/trigger`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.CRON_SECRET}`
        },
        body: JSON.stringify({
          event: 'Code partenaire utilisé',
          contact_email: profile.email,
          full_name: profile.full_name,
          metadata: {
            partner_name: partnerDiscount.partner,
            percent_off: String(partnerDiscount.percentOff ?? ''),
            duration_months: String(partnerDiscount.durationInMonths ?? '')
          }
        })
      })
    } catch (err) {
      console.error('Error sending partner discount confirmation email')
    }
  }

  // 🛑 ANNULER la séquence de relance Premium (l'utilisateur vient de souscrire)
  try {
    // Trouver le contact dans mail_contacts par email
    const { data: mailContact } = await supabaseAdmin
      .from('mail_contacts')
      .select('id')
      .eq('email', profile.email)
      .single()

    if (mailContact) {
      const { error: cancelError } = await supabaseAdmin
        .from('mail_automation_enrollments')
        .update({ status: 'cancelled' })
        .eq('contact_id', mailContact.id)
        .eq('automation_id', 'b2222222-2222-2222-2222-222222222222')
        .in('status', ['pending', 'processing'])

      if (cancelError) {
        console.error('Error cancelling relance enrollment')
      }
    }
  } catch (err) {
    console.error('Error cancelling relance enrollment')
  }

  // Récupérer le code de parrainage de l'utilisateur (pour l'email de bienvenue)
  let userReferralCode = ''
  try {
    const { data: referralCodeData } = await supabaseAdmin
      .from('referral_codes')
      .select('referral_code')
      .eq('user_id', userId)
      .single()
    userReferralCode = referralCodeData?.referral_code || ''
  } catch (err) {
    console.error('Could not fetch referral code for automation')
  }

  // Récupérer le lien de la facture Stripe du premier paiement (pour l'email de bienvenue)
  let factureUrl = ''
  try {
    if (session.invoice) {
      const firstInvoice = await stripe.invoices.retrieve(session.invoice)
      factureUrl = firstInvoice.hosted_invoice_url || firstInvoice.invoice_pdf || ''
    }
  } catch (err) {
    console.error('Error retrieving first invoice for confirmation email')
  }

  // 📇 SUIVI CLIENT : poser l'événement dans la chronologie (/admin/clients).
  // `profiles` ne garde que l'état courant : sans cette ligne, un essai pris
  // puis abandonné ne laisserait aucune trace une fois le compte repassé en
  // gratuit, et « a-t-il pris l'essai ? » resterait sans réponse.
  await logCustomerEvent({
    userId,
    email: profile.email,
    type: isTrial ? 'trial_started' : 'subscribed',
    plan: souscritPlan,
    source: 'stripe',
    amountCents: STRIPE_PLANS[planType]?.amount ?? null,
    metadata: {
      plan_type: planType,
      partenaire: partnerDiscount?.partner || null,
      parrainage: referralCode || null,
      fin_essai: trialEndsAt || null
    }
  })

  // 🚀 DÉCLENCHER L'AUTOMATISATION : "Essai gratuit démarré" pendant l'essai
  // (contenu spécifique : MyOsteoflow uniquement, reste verrouillé), sinon
  // "Passage à Premium" classique. La conversion réelle de l'essai déclenche
  // sa propre "Passage à Premium" dans handleSubscriptionUpdated.
  const { nom: planNom, prix: planPrix, interval: planInterval } = describePlanPricing(planType, partnerDiscount, tarifEtudiant)
  try {
    await fetch(`${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/automations/trigger`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.CRON_SECRET}`
      },
      body: JSON.stringify({
        event: isTrial ? 'Essai gratuit démarré' : subscriptionEventFor(souscritPlan),
        contact_email: profile.email,
        full_name: profile.full_name,
        metadata: {
          // Tarifs de l'email J+21 (incitation au bundle), à la grille de
          // l'abonné : mensuelle, annuelle ou fondateur.
          ...(upsellVariablesFor(planType) ?? {}),
          nom: planNom,
          prix: planPrix,
          interval: planInterval,
          // Prochaine échéance réelle : dans un an pour un tarif annuel, pas
          // dans trente jours.
          date_fact: (trialEndsAt
            ? new Date(trialEndsAt)
            : subscription?.current_period_end
              ? new Date(subscription.current_period_end * 1000)
              : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)).toLocaleDateString('fr-FR'),
          date_fin_essai: trialEndsAt ? new Date(trialEndsAt).toLocaleDateString('fr-FR') : '',
          essai_gratuit: isTrial ? 'true' : 'false',
          code_parrainage: userReferralCode,
          facture_url: factureUrl
        }
      })
    })
  } catch (err) {
    console.error('Error triggering automation')
  }

  // ✋ La personne vient de s'abonner : on interrompt les séquences de
  // prospection en cours. Sans cela, elle continuerait de recevoir « Passez
  // Premium, débloquez tout » — un message écrit pour un compte gratuit.
  await cancelProspectSequences(profile.email)

  // 🔔 NOTIF INTERNE admin (cloche)
  const planLabel = `${planNom} · ${planPrix}`
  const notifBody = referralCode
    ? `${profile.email} — ${planLabel} (parrainage : ${referralCode})`
    : `${profile.email} — ${planLabel}`
  await notifyAdmin('new_subscription', 'Nouvel abonné', notifBody)

  // 📧 NOTIFIER L'ADMIN du nouvel abonnement
  const adminEmail = process.env.ADMIN_EMAIL
  if (adminEmail) {
    try {
      const planLabel = `${planNom} (${planPrix})`
      const referralInfo = referralCode ? `<p style="margin:4px 0;font-size:13px;color:#64748b;">Code parrainage utilisé : <strong>${referralCode}</strong></p>` : ''
      await sendTransactionalEmail({
        to: adminEmail,
        subject: `[OsteoUpgrade] Nouvel abonnement — ${profile.email}`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;">
            <h2 style="color:#0f172a;margin:0 0 16px;">Nouvel abonné</h2>
            <p style="margin:0 0 8px;font-size:14px;color:#1e293b;"><strong>Email :</strong> ${profile.email}</p>
            <p style="margin:0 0 8px;font-size:14px;color:#1e293b;"><strong>Plan :</strong> ${planLabel}</p>
            ${referralInfo}
            <p style="color:#94a3b8;font-size:12px;margin-top:24px;">OsteoUpgrade — notification automatique</p>
          </div>
        `,
        skipUnsubscribeFooter: true,
      })
    } catch (err) {
      console.error('Error sending admin new subscription notification')
    }
  }
}

// Gérer la mise à jour d'abonnement
async function handleSubscriptionUpdated(subscription: any) {
  const customerId = subscription.customer

  if (!customerId) {
    console.error('Missing customer ID in subscription update')
    return
  }

  // Trouver l'utilisateur par son stripe_customer_id
  const { data: profile, error: profileError } = await supabaseAdmin
    .from('profiles')
    .select('id, role, plan, subscription_status, email, full_name, billing_interval')
    .eq('stripe_customer_id', customerId)
    .single()

  if (profileError || !profile) {
    console.error('Profile not found for subscription update')
    return
  }

  // Mettre à jour le statut (ex: passage de 'trialing' à 'active' à la fin
  // de l'essai gratuit, une fois le premier prélèvement effectué)
  const updateData: Record<string, any> = {
    subscription_status: subscription.status
  }
  // Suit un passage mensuel ↔ annuel fait depuis le portail client.
  const rythme = billingIntervalFromSubscription(subscription)
  if (rythme) updateData.billing_interval = rythme

  // 🖤 Passage mensuel → annuel avec la remise Black Friday (bouton de
  // /settings/subscription). Les discounts de l'événement ne sont que des
  // identifiants : on relit l'abonnement, seulement lors d'un passage à
  // l'annuel, pour ne pas ajouter un appel Stripe à chaque événement.
  const passageAnnuel = rythme === 'year' && profile.billing_interval !== 'year'
  let blackFridayBascule = false
  if (passageAnnuel) {
    try {
      const complet = await stripe.subscriptions.retrieve(subscription.id, {
        expand: ['discounts.source.coupon']
      } as any)
      blackFridayBascule = hasBlackFridayDiscount(complet)
    } catch {
      console.error('Error fetching subscription discounts for Black Friday detection')
    }
    if (blackFridayBascule) updateData.partner_discount_name = BLACK_FRIDAY_LABEL
  }

  if (subscription.status !== 'trialing') {
    updateData.trial_ends_at = null
  }

  // L'état d'essai se lit sur `subscription_status`, JAMAIS sur le rôle.
  // Depuis l'introduction des offres multiples, `role = 'trial'` est le rôle
  // miroir permanent de l'offre MyOsteoFlow seul : le tester ici ferait passer
  // tout abonné MyOsteoFlow en accès complet au premier événement Stripe venu.
  const wasTrialing = profile.subscription_status === 'trialing'

  // Offre portée par l'abonnement après cet événement. C'est ce qui permet de
  // suivre un changement d'offre depuis le portail client Stripe : le prix de
  // l'abonnement change, et l'accès doit suivre dans les deux sens.
  const nouveauPlan = planFromSubscription(subscription)
  const ancienPlan = profile.plan

  if (['active', 'trialing'].includes(subscription.status)) {
    updateData.plan = nouveauPlan
  } else if (wasTrialing) {
    // Fin de l'essai sans conversion réussie (ex: premier prélèvement
    // refusé → 'past_due'/'unpaid'/'incomplete_expired') : on révoque
    // l'accès immédiatement plutôt que de le laisser ouvert.
    // Hors essai, un impayé ne coupe pas l'accès — comportement inchangé,
    // Stripe relance et l'abonnement finit résilié s'il n'est jamais réglé.
    updateData.plan = 'free'
  }

  await supabaseAdmin
    .from('profiles')
    .update(updateData)
    .eq('id', profile.id)

  if (blackFridayBascule) {
    try {
      await notifyAdmin(
        'other',
        'Black Friday : passage à l\'annuel',
        `${profile.full_name || profile.email} est passé(e) à l'annuel ${planLabel(planFromSubscription(subscription))} avec la remise Black Friday.`
      )
    } catch {
      console.error('Error notifying admin of Black Friday switch')
    }
  }

  // Changement d'offre effectif (upgrade ou downgrade). On le trace : un
  // downgrade silencieux qui n'aurait pas retiré les droits serait invisible.
  // La condition `updateData.plan !== ancienPlan` suffit : à la conversion d'un
  // essai, l'offre ne change pas, donc rien ne part. Exclure en plus les
  // comptes en essai faisait taire les *vrais* changements d'offre survenus
  // pendant l'essai — c'est ce qui s'est passé le 20/08/2026 : un abonné a
  // souscrit Premium puis est repassé sur OsteoUpgrade trois minutes plus tard
  // depuis le portail, sans qu'aucune notification ni email ne soit émis.
  if (updateData.plan && updateData.plan !== ancienPlan) {
    console.log('[stripe] plan change %s -> %s for %s', ancienPlan, updateData.plan, profile.id)

    // 📇 SUIVI CLIENT : un changement d'offre est le seul événement que
    // `profiles` écrase entièrement. Sans les deux offres conservées côte à
    // côte, impossible de savoir plus tard s'il s'agissait d'une montée en
    // gamme ou d'une réduction.
    await logCustomerEvent({
      userId: profile.id,
      email: profile.email,
      type: 'plan_changed',
      plan: updateData.plan,
      previousPlan: ancienPlan,
      source: 'stripe',
      metadata: { statut: subscription.status }
    })

    // Le tarif est lu sur le prix réellement porté par l'abonnement après le
    // changement — y compris pour un membre fondateur, dont l'offre est
    // annuelle et remisée. Sert à la notification comme à l'email client.
    const descriptionOffre = describePlanPricing(planTypeFromSubscription(subscription), null)

    try {
      await notifyAdmin(
        'other',
        "Changement d'offre",
        `${profile.full_name || profile.email} : ${planLabel(ancienPlan)} → ${planLabel(updateData.plan)} · ${descriptionOffre.prix}`
      )
    } catch (err) {
      console.error('Error notifying admin of plan change')
    }

    // Confirmer le changement au client. Jusqu'ici l'accès suivait et l'admin
    // était notifié, mais l'abonné n'avait que sa facture Stripe : rien ne lui
    // disait ce qui venait de s'ouvrir — ou de se fermer.
    //
    // Une résiliation n'emprunte pas ce chemin (elle passe par
    // customer.subscription.deleted), mais on l'exclut explicitement : un
    // passage à `free` mérite l'email de résiliation, pas celui-ci.
    const evenementChangement =
      updateData.plan !== 'free' && ancienPlan
        ? planChangeEventFor(ancienPlan as Plan, updateData.plan as Plan)
        : null

    if (evenementChangement) {
      try {
        await fetch(`${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/automations/trigger`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.CRON_SECRET}`
          },
          body: JSON.stringify({
            event: evenementChangement,
            contact_email: profile.email,
            full_name: profile.full_name,
            metadata: {
              ancienne_offre: planLabel(ancienPlan as Plan),
              detail: describePlanChange(ancienPlan as Plan, updateData.plan as Plan),
              nom: planLabel(updateData.plan as Plan),
              nouvelle_offre: planLabel(updateData.plan as Plan),
              prix: descriptionOffre.prix,
              date_fact: subscription.current_period_end
                ? new Date(subscription.current_period_end * 1000).toLocaleDateString('fr-FR')
                : ''
            }
          })
        })
      } catch (err) {
        console.error('Error triggering plan change automation')
      }
    }
  }

  // 📇 SUIVI CLIENT : conversion de l'essai. C'est l'événement qui alimente le
  // taux de conversion affiché dans /admin/clients ; il ne se déduit d'aucune
  // colonne de `profiles`, où l'essai converti et l'abonnement direct
  // aboutissent au même état.
  if (wasTrialing && subscription.status === 'active') {
    await logCustomerEvent({
      userId: profile.id,
      email: profile.email,
      type: 'trial_converted',
      plan: updateData.plan || profile.plan,
      source: 'stripe'
    })
  }

  // 🎁 Parrainage différé : le code de parrainage saisi au moment de l'essai
  // n'a été crédité à personne (voir handleCheckoutCompleted). Maintenant que
  // l'essai vient de se convertir en abonnement réellement payé, on crédite
  // le mois offert au parrain et au filleul.
  const referrerUserId = subscription.metadata?.referrer_user_id
  const referralCode = subscription.metadata?.referral_code
  if (wasTrialing && subscription.status === 'active' && referrerUserId && referralCode) {
    await creditReferral({
      referrerUserId,
      referralCode,
      planType: subscription.metadata?.planType || 'premium',
      plan: nouveauPlan,
      userId: profile.id,
      customerId,
      subscriptionId: subscription.id,
      referredEmail: profile.email,
      referredFullName: profile.full_name
    })
  }

  // 🚀 DÉCLENCHER L'AUTOMATISATION "Passage à Premium" : c'est ici, et non au
  // démarrage de l'essai, que l'utilisateur devient réellement Premium.
  if (wasTrialing && subscription.status === 'active') {
    let userReferralCode = ''
    try {
      const { data: referralCodeData } = await supabaseAdmin
        .from('referral_codes')
        .select('referral_code')
        .eq('user_id', profile.id)
        .single()
      userReferralCode = referralCodeData?.referral_code || ''
    } catch (err) {
      console.error('Could not fetch referral code for trial conversion automation')
    }

    let factureUrl = ''
    try {
      const invoiceId = subscription.latest_invoice
      if (invoiceId) {
        const latestInvoice = await stripe.invoices.retrieve(
          typeof invoiceId === 'string' ? invoiceId : invoiceId.id
        )
        factureUrl = latestInvoice.hosted_invoice_url || latestInvoice.invoice_pdf || ''
      }
    } catch (err) {
      console.error('Error retrieving invoice for trial conversion automation')
    }

    // Le code partenaire (si saisi au checkout initial de l'essai) a déjà été
    // tracé sur le profil dans handleCheckoutCompleted — on le redétecte ici
    // seulement pour que le prix affiché dans cet email reste cohérent avec
    // l'email "Code partenaire utilisé" déjà reçu à l'époque.
    const trialConversionPartnerDiscount = await fetchPartnerDiscount(subscription.id)
    // Le tarif annoncé se lit sur le prix réellement porté par l'abonnement,
    // pas sur les metadata du checkout : un changement d'offre pendant l'essai
    // met fin à l'essai (portail Stripe) et arrive ici avec des metadata
    // périmées, qui annonceraient l'ancienne offre et son ancien prix.
    const { nom: trialPlanNom, prix: trialPlanPrix, interval: trialPlanInterval } =
      describePlanPricing(
        planTypeFromSubscription(subscription),
        trialConversionPartnerDiscount,
        // Remise étudiant encore en place : retirée si le justificatif a été
        // refusé pendant l'essai, le premier prélèvement est alors plein tarif.
        subscription.metadata?.student === 'true' && Boolean(subscription.discount || subscription.discounts?.length)
      )

    try {
      await fetch(`${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/automations/trigger`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.CRON_SECRET}`
        },
        body: JSON.stringify({
          event: subscriptionEventFor(nouveauPlan),
          contact_email: profile.email,
          full_name: profile.full_name,
          metadata: {
            nom: trialPlanNom,
            prix: trialPlanPrix,
            interval: trialPlanInterval,
            // Prochaine échéance réelle : dans un an après la conversion d'un
            // essai sur un tarif annuel, pas dans trente jours.
            date_fact: (subscription.current_period_end
              ? new Date(subscription.current_period_end * 1000)
              : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)).toLocaleDateString('fr-FR'),
            essai_gratuit: 'true',
            code_parrainage: userReferralCode,
            facture_url: factureUrl,
            ...(upsellVariablesFor(planTypeFromSubscription(subscription)) ?? {})
          }
        })
      })
    } catch (err) {
      console.error('Error triggering trial conversion automation')
    }

    // `trialPlanNom` / `trialPlanPrix` viennent du prix réellement porté par
    // l'abonnement : « Premium » en dur annonçait la mauvaise offre, et le
    // mauvais montant, pour une conversion MyOsteoFlow ou OsteoUpgrade.
    await notifyAdmin(
      'new_subscription',
      `Essai converti — ${trialPlanNom}`,
      `${profile.email} — essai gratuit converti en abonnement ${trialPlanNom} · ${trialPlanPrix}`
    )
  }
}

// Gérer la suppression/annulation d'abonnement
async function handleSubscriptionDeleted(subscription: any) {
  const customerId = subscription.customer

  if (!customerId) {
    console.error('Missing customer ID in subscription deletion')
    return
  }

  // Trouver l'utilisateur par son stripe_customer_id
  const { data: profile, error: profileError } = await supabaseAdmin
    .from('profiles')
    .select('id, email, full_name, role, plan, subscription_status')
    .eq('stripe_customer_id', customerId)
    .single()

  if (profileError || !profile) {
    console.error('Profile not found for subscription deletion')
    return
  }

  // Un essai jamais converti (annulé pendant les 7 jours, ou premier
  // prélèvement refusé) déclenche un email différent d'une vraie résiliation
  // Premium — l'utilisateur n'a jamais payé, "Abonnement expiré" serait faux.
  // Se lit sur le statut d'abonnement : `role = 'trial'` est désormais le rôle
  // miroir permanent de l'offre MyOsteoFlow seul, pas un marqueur d'essai.
  const wasNeverConverted = profile.subscription_status === 'trialing'

  // Révoquer l'accès (plus d'engagement, annulation immédiate). On écrit
  // `plan`, dont le trigger SQL dérive le rôle — ce qui protège au passage
  // un compte admin qui serait par ailleurs abonné.
  const { error: updateError } = await supabaseAdmin
    .from('profiles')
    .update({
      plan: 'free',
      subscription_status: 'cancelled',
      subscription_end_date: new Date().toISOString(),
      commitment_end_date: null,
      commitment_cycle_number: null,
      trial_ends_at: null
    })
    .eq('id', profile.id)

  if (updateError) {
    console.error('Error downgrading user to free')
    return
  }

  // 🚀 DÉCLENCHER L'AUTOMATISATION "Abonnement expiré" ou "Essai gratuit annulé"
  try {
    await fetch(`${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/automations/trigger`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.CRON_SECRET}`
      },
      body: JSON.stringify({
        event: wasNeverConverted ? 'Essai gratuit annulé' : 'Abonnement expiré',
        contact_email: profile.email,
        full_name: profile.full_name,
        metadata: {
          // `profile` a été lu avant la mise à jour : `plan` porte donc encore
          // l'offre résiliée, que les sujets d'email affichent via {{nom}}.
          nom: planLabel(profile.plan),
          cancellation_date: new Date().toISOString()
        }
      })
    })
  } catch (err) {
    console.error('Error triggering expiry automation')
  }

  // 📇 SUIVI CLIENT : le motif saisi dans le portail Stripe est enregistré ici,
  // pas seulement transmis dans une notification. C'est la seule source du
  // « pourquoi ils annulent » demandé par /admin/clients : Stripe ne le
  // conserve que sur l'objet abonnement, qui disparaît de la fiche client dès
  // que le compte repasse en gratuit.
  await logCustomerEvent({
    userId: profile.id,
    email: profile.email,
    type: wasNeverConverted ? 'trial_canceled' : 'canceled',
    previousPlan: profile.plan,
    plan: 'free',
    source: 'stripe',
    reason: subscription?.cancellation_details?.feedback || null,
    comment: subscription?.cancellation_details?.comment || null,
    metadata: {
      statut_precedent: profile.subscription_status,
      raison_stripe: subscription?.cancellation_details?.reason || null
    }
  })

  // 🔔 Prévenir l'administrateur. Rien ne remontait jusqu'ici : le client
  // recevait son email, l'équipe n'apprenait le départ qu'en consultant les
  // statistiques. C'est pourtant le moment où un rattrapage est encore
  // possible — et le portail collecte le motif, qui se perdait avec.
  try {
    const motifs: Record<string, string> = {
      too_expensive: 'trop cher',
      switched_service: 'parti chez un concurrent',
      unused: 'ne s\'en sert pas',
      customer_service: 'service client',
      too_complex: 'trop compliqué',
      low_quality: 'qualité insuffisante',
      missing_features: 'fonctionnalités manquantes',
      other: 'autre',
    }
    const retour = subscription?.cancellation_details?.feedback
    const commentaire = subscription?.cancellation_details?.comment
    const details = [
      retour ? `motif : ${motifs[retour] ?? retour}` : null,
      commentaire ? `« ${commentaire} »` : null,
    ].filter(Boolean).join(' — ')

    await notifyAdmin(
      'other',
      wasNeverConverted ? 'Essai gratuit abandonné' : `Résiliation — ${planLabel(profile.plan)}`,
      `${profile.full_name || profile.email} (${profile.email}) a mis fin à son offre ${planLabel(profile.plan)}.` +
        (details ? ` ${details}` : ' Aucun motif renseigné.')
    )
  } catch (err) {
    console.error('Error notifying admin of cancellation')
  }
}

// Abonnement rattaché à une facture. Depuis l'API Stripe `2025-03-31.basil`,
// `invoice.subscription` n'existe plus : l'identifiant est passé dans
// `invoice.parent.subscription_details.subscription`. Le compte étant en
// `2025-11-17.clover`, lire l'ancien champ seul faisait sortir les deux
// gestionnaires de facture sans rien faire : aucune relance d'impayé, aucun
// renouvellement tracé. On lit les deux pour rester compatible.
function invoiceSubscriptionId(invoice: any): string | null {
  const ref = invoice?.parent?.subscription_details?.subscription ?? invoice?.subscription
  if (!ref) return null
  return typeof ref === 'string' ? ref : ref.id ?? null
}

// Paiement réussi (renouvellement)
async function handlePaymentSucceeded(invoice: any) {
  const subscriptionId = invoiceSubscriptionId(invoice)

  if (!subscriptionId) {
    return
  }

  // Ignorer le premier paiement lors de la création de l'abonnement :
  // il est déjà traité par checkout.session.completed (confirmation initiale envoyée là-bas).
  // billing_reason = 'subscription_create' → premier paiement
  // billing_reason = 'subscription_cycle'  → renouvellement périodique → on envoie e5555555
  if (invoice.billing_reason === 'subscription_create') {
    return
  }

  // Écarter aussi la toute première facture d'un abonnement issu d'un essai.
  // Stripe l'émet avec billing_reason = 'subscription_cycle' — indistinguable
  // d'un renouvellement par ce seul champ. Sans ce filtre, la conversion d'un
  // essai envoie deux emails simultanés : celui de bienvenue, et un
  // « renouvellement effectué » pour un abonnement qui n'a jamais été renouvelé.
  //
  // En cas d'échec de la lecture Stripe on laisse passer : un accusé de
  // paiement en double vaut mieux qu'une facture jamais transmise.
  try {
    const sub = await stripe.subscriptions.retrieve(subscriptionId)
    const finEssai = (sub as any).trial_end as number | null
    const debutPeriode = (invoice.lines?.data?.[0]?.period?.start ?? invoice.period_start) as number | undefined
    if (finEssai && debutPeriode && Math.abs(debutPeriode - finEssai) < 3600) {
      console.log('[stripe] first invoice after trial, renewal email skipped')
      return
    }
  } catch (err) {
    console.error('Could not check trial conversion on payment succeeded')
  }

  // Trouver l'utilisateur par son stripe_subscription_id
  const { data: profile, error: profileError } = await supabaseAdmin
    .from('profiles')
    .select('id, email, role, plan, full_name')
    .eq('stripe_subscription_id', subscriptionId)
    .single()

  if (profileError || !profile) {
    console.error('Profile not found for payment succeeded')
    return
  }

  // S'assurer que le statut de l'abonnement est actif
  const { error: updateError } = await supabaseAdmin
    .from('profiles')
    .update({
      subscription_status: 'active'
    })
    .eq('id', profile.id)

  if (updateError) {
    console.error('Error updating subscription status on renewal')
  }

  // 📇 SUIVI CLIENT : les renouvellements encaissés donnent l'ancienneté réelle
  // d'un abonné, que `subscription_start_date` seule ne dit pas.
  await logCustomerEvent({
    userId: profile.id,
    email: profile.email,
    type: 'renewed',
    plan: profile.plan,
    source: 'stripe',
    amountCents: typeof invoice.amount_paid === 'number' ? invoice.amount_paid : null,
    metadata: { facture: invoice.number || invoice.id || null }
  })

  // 🚀 DÉCLENCHER L'AUTOMATISATION "Renouvellement effectué" → template e5555555
  try {
    await fetch(`${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/automations/trigger`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.CRON_SECRET}`
      },
      body: JSON.stringify({
        event: 'Renouvellement effectué',
        contact_email: profile.email,
        full_name: profile.full_name,
        metadata: {
          nom: planLabel(profile.plan),
          // Prochaine facturation : la fin de la période que cette facture
          // vient de payer (dans un mois ou dans un an), et non la date du
          // jour, que l'email annonçait jusqu'ici.
          date_fact: (invoice.lines?.data?.[0]?.period?.end
            ? new Date(invoice.lines.data[0].period.end * 1000)
            : new Date()).toLocaleDateString('fr-FR'),
          facture_url: invoice.hosted_invoice_url || invoice.invoice_pdf || ''
        }
      })
    })
  } catch (err) {
    console.error('Error triggering renewal automation')
  }
}

// Paiement échoué
async function handlePaymentFailed(invoice: any) {
  const subscriptionId = invoiceSubscriptionId(invoice)
  if (!subscriptionId) {
    return
  }

  // Trouver l'utilisateur par son stripe_subscription_id
  const { data: profile, error: profileError } = await supabaseAdmin
    .from('profiles')
    .select('id, email, full_name, plan')
    .eq('stripe_subscription_id', subscriptionId)
    .single()

  if (profileError || !profile) {
    console.error('Profile not found for payment failed')
    return
  }

  // 📇 SUIVI CLIENT : un impayé précède souvent un départ. Le voir dans la
  // chronologie permet d'écrire au client avant la résiliation, pas après.
  await logCustomerEvent({
    userId: profile.id,
    email: profile.email,
    type: 'payment_failed',
    plan: profile.plan,
    source: 'stripe',
    amountCents: typeof invoice.amount_due === 'number' ? invoice.amount_due : null,
    metadata: {
      prochaine_tentative: invoice.next_payment_attempt
        ? new Date(invoice.next_payment_attempt * 1000).toISOString()
        : null
    }
  })

  // 🚀 DÉCLENCHER L'AUTOMATISATION "Paiement échoué" (relance / dunning)
  try {
    await fetch(`${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/automations/trigger`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.CRON_SECRET}`
      },
      body: JSON.stringify({
        event: 'Paiement échoué',
        contact_email: profile.email,
        full_name: profile.full_name,
        metadata: {
          // L'offre réellement souscrite, et non « Premium » en dur : annoncer
          // le mauvais nom d'offre dans un email de relance de paiement, c'est
          // faire douter le client de la légitimité du message.
          nom: planLabel(profile.plan)
        }
      })
    })
  } catch (err) {
    console.error('Error triggering payment failed automation')
  }

  // 🔔 Prévenir l'administrateur. Stripe relance tout seul, mais un impayé qui
  // n'aboutit jamais finit en résiliation : le savoir tôt laisse le temps
  // d'écrire au client avant d'en arriver là.
  try {
    const montant = typeof invoice.amount_due === 'number'
      ? `${(invoice.amount_due / 100).toFixed(2).replace('.', ',')} €`
      : 'montant inconnu'
    const prochaine = invoice.next_payment_attempt
      ? new Date(invoice.next_payment_attempt * 1000).toLocaleDateString('fr-FR')
      : null

    await notifyAdmin(
      'other',
      `Paiement échoué — ${planLabel(profile.plan)}`,
      `${profile.full_name || profile.email} (${profile.email}) — ${montant} pour l'offre ${planLabel(profile.plan)}. ` +
        `Tentative ${invoice.attempt_count ?? 1}.` +
        (prochaine ? ` Prochaine tentative le ${prochaine}.` : ' Plus de tentative prévue : l\'abonnement finira résilié.') +
        (invoice.hosted_invoice_url ? ` Facture : ${invoice.hosted_invoice_url}` : '')
    )
  } catch (err) {
    console.error('Error notifying admin of payment failure')
  }
}
