import { createMiddlewareClient } from '@/lib/supabase-server-helpers'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { UTM_COOKIE, UTM_COOKIE_MAX_AGE, hasUtm, parseAttributionCookie, parseUtm, serializeAttribution } from '@/lib/utm'

/**
 * Sous-domaine de l'espace équipe (equipe.osteo-upgrade.fr) : ses chemins
 * sont servis par /equipe. Les pages admin existantes (/admin/…), la
 * connexion (/auth) et les ressources restent accessibles telles quelles,
 * pour que la boîte mail et le suivi client s'ouvrent sans changer d'adresse.
 */
function estHoteEquipe(host: string | null): boolean {
  if (!host) return false
  const attendu = process.env.EQUIPE_HOST
  if (attendu) return host === attendu
  return host.startsWith('equipe.')
}

const PASSE_SUR_HOTE_EQUIPE = ['/equipe', '/equipe-app', '/equipe-sw.js', '/admin', '/auth', '/api', '/_next', '/favicon.svg', '/logo.svg', '/logo-mark.png']

/**
 * Attribution des campagnes sur tout le site, et plus seulement sur les
 * funnels : un lien de publication (utm_campaign) posé sur une page
 * quelconque est retenu jusqu'au paiement, où il rejoint les metadata
 * Stripe. Premier contact conservé, comme dans FunnelRenderer.
 */
function retenirCampagne(req: NextRequest, res: NextResponse) {
  if (!req.nextUrl.search.includes('utm_')) return
  const utm = parseUtm(req.nextUrl.searchParams)
  if (!hasUtm(utm)) return
  const existant = parseAttributionCookie(req.cookies.get(UTM_COOKIE)?.value)
  if (existant && hasUtm(existant.utm)) return
  res.cookies.set(UTM_COOKIE, serializeAttribution({ utm, landing: req.nextUrl.pathname, first_seen: new Date().toISOString() }), {
    path: '/',
    maxAge: UTM_COOKIE_MAX_AGE,
    sameSite: 'lax',
    // Lu par FunnelRenderer côté navigateur : pas d'httpOnly.
    httpOnly: false,
  })
}

export async function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname
  const hoteEquipe = estHoteEquipe(req.headers.get('host'))

  if (hoteEquipe && !PASSE_SUR_HOTE_EQUIPE.some((p) => pathname === p || pathname.startsWith(p + '/') || pathname.startsWith(p + '.'))) {
    const url = req.nextUrl.clone()
    url.pathname = pathname === '/' ? '/equipe' : `/equipe${pathname}`
    return NextResponse.redirect(url)
  }

  const res = NextResponse.next()
  retenirCampagne(req, res)
  const supabase = createMiddlewareClient({ req, res })

  const {
    data: { session },
  } = await supabase.auth.getSession()

  // Protected routes
  // `/equipe` exactement ou `/equipe/…` : un simple startsWith('/equipe')
  // attraperait aussi le service worker (/equipe-sw.js) et le manifeste et
  // les icônes (/equipe-app/…), que le téléphone charge sans session.
  const espaceEquipe = pathname === '/equipe' || pathname.startsWith('/equipe/')
  const protectedRoutes = ['/dashboard', '/settings', '/admin', '/trees', '/tests']
  const isProtectedRoute = espaceEquipe || protectedRoutes.some(route => pathname.startsWith(route))

  if (isProtectedRoute && !session) {
    // Espace équipe : retour à la connexion, puis à la page demandée.
    if (espaceEquipe || hoteEquipe) {
      const url = new URL('/auth', req.url)
      url.searchParams.set('next', pathname + req.nextUrl.search)
      return NextResponse.redirect(url)
    }
    return NextResponse.redirect(new URL('/', req.url))
  }

  // Redirect to dashboard if logged in and trying to access login page
  if (session && pathname === '/') {
    const redirection = NextResponse.redirect(new URL('/dashboard', req.url))
    retenirCampagne(req, redirection)
    return redirection
  }

  // Admin routes protection
  if (pathname.startsWith('/admin') || espaceEquipe) {
    if (!session) {
      return NextResponse.redirect(new URL('/', req.url))
    }

    // Check if user is admin
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', session.user.id)
      .single()

    if (!profile || profile.role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', req.url))
    }
  }

  return res
}

export const config = {
  // `f/` (pages funnel) est exclu : ces pages sont publiques par définition et
  // rendues côté serveur avec la clé service-role. Les faire passer par le
  // middleware ajouterait une lecture de session Supabase à chaque visite,
  // sur précisément les pages où la vitesse d'affichage se paie en
  // conversions.
  //
  // `avis/` (réponse à une enquête) relève du même cas, et plus encore : on y
  // arrive depuis un email, sans compte, et souvent après avoir résilié. La
  // seule clé est le jeton de l'URL, vérifié côté serveur. Une lecture de
  // session n'apprendrait rien et retarderait la page dont le taux de réponse
  // est tout l'intérêt.
  //
  // `apercu/` (relecture d'un parcours régional) suit exactement la même
  // logique : le relecteur n'a pas de compte, le jeton de l'URL est la seule
  // clé, et la page est rendue côté serveur avec la clé service-role.
  //
  // `programme` (appli patient) n'a ni compte ni session : le programme
  // voyage dans le fragment de l'URL et reste sur le téléphone du patient.
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|f/|avis/|apercu/|programme).*)'],
}
