/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  experimental: {
    serverComponentsExternalPackages: ['@react-pdf/renderer', '@resvg/resvg-js', 'web-push'],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com https://vercel.live; style-src 'self' 'unsafe-inline' https://vercel.live; img-src 'self' data: https:; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.stripe.com https://api.resend.com wss://vercel.live https://vercel.com https://*.vercel-storage.com; media-src 'self' blob: https://*.public.blob.vercel-storage.com; font-src 'self' data: https:; frame-src https://js.stripe.com https://player.vimeo.com https://vercel.live https://www.youtube.com https://youtube.com https://www.youtube-nocookie.com https://www.youtube-nocookie.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
          },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }
        ]
      }
    ]
  },
  images: {
    domains: ['chttutptqainrnrbrljf.supabase.co', 'i.vimeocdn.com', 'f.vimeocdn.com'],
    remotePatterns: [
      { protocol: 'https', hostname: '**.public.blob.vercel-storage.com' },
      { protocol: 'https', hostname: 'i.vimeocdn.com' },
      { protocol: 'https', hostname: 'f.vimeocdn.com' },
      // Visuels de funnels versionnés dans public/funnels : le champ image des
      // blocs n'accepte qu'une URL https complète, donc celle du site lui-même.
      { protocol: 'https', hostname: 'www.osteo-upgrade.fr', pathname: '/funnels/**' },
    ],
  },
}

module.exports = nextConfig
