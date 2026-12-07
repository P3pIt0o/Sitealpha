import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import { SmoothScroll } from '@/components/smooth-scroll'
import { SITE_URL } from '@/content/blog'
import './globals.css'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Agents IA et création de site internet à Genève | SiteAlpha',
    template: '%s | SiteAlpha',
  },
  description:
    "Agents IA sur mesure et création de sites internet à Genève : des agents qui publient, relancent vos clients et préparent vos devis, et des sites rapides, bien référencés, pensés pour convertir.",
  applicationName: 'SiteAlpha',
  keywords: [
    'agent IA Genève',
    'agent IA entreprise',
    'agent IA sur mesure',
    'agence IA Genève',
    'agence web Genève',
    'création site internet Genève',
    'site vitrine Genève',
    'site e-commerce Genève',
    'référencement Google Genève',
    'création de site web Suisse romande',
  ],
    alternates: { canonical: SITE_URL },
  openGraph: {
    type: 'website',
    siteName: 'SiteAlpha',
    locale: 'fr_CH',
    url: SITE_URL,
    title: 'Agents IA et création de site internet à Genève | SiteAlpha',
    description:
      "Agents IA sur mesure et sites internet rapides et bien référencés, pour les entreprises de Genève et de Suisse romande.",
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Agents IA et création de site internet à Genève | SiteAlpha',
    description:
      "Agents IA sur mesure et sites internet pour les entreprises de Genève et de Suisse romande.",
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0a0a0b',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: 'SiteAlpha',
    description:
      "Agents IA sur mesure et création de sites internet à Genève, pour les PME et indépendants de Suisse romande et de France.",
    url: SITE_URL,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Genève',
      addressRegion: 'GE',
      addressCountry: 'CH',
    },
    areaServed: [
      { '@type': 'City', name: 'Genève' },
      { '@type': 'AdministrativeArea', name: 'Suisse romande' },
    ],
    serviceType: [
      'Agent IA sur mesure',
      "Automatisation par l'intelligence artificielle",
      'Création de site internet',
      'Site vitrine',
      'Site e-commerce',
      'Référencement Google (SEO)',
    ],
    knowsLanguage: ['fr-CH'],
    founder: {
      '@type': 'Person',
      name: 'Clément Roig',
      jobTitle: 'Fondateur de SiteAlpha',
    },
  }

  return (
    <html lang="fr" className={`dark ${jakarta.variable}`}>
      <body className="bg-background font-sans antialiased">
        <SmoothScroll />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
