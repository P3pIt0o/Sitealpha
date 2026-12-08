import type { Metadata } from 'next'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { RdvTunnel } from '@/components/rdv-tunnel'
import { SITE_URL } from '@/content/blog'

const TITLE = 'Réserver un appel de 30 minutes | Sitealpha'
const DESCRIPTION =
  'Choisissez un créneau pour un appel de 30 minutes, gratuit et sans engagement : agent IA ou site internet, on regarde ensemble ce qui vous ferait gagner du temps.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/rendez-vous` },
  openGraph: { type: 'website', title: TITLE, description: DESCRIPTION, url: `${SITE_URL}/rendez-vous`, locale: 'fr_CH' },
}

export default async function Page({ searchParams }: { searchParams: Promise<{ besoin?: string; offre?: string }> }) {
  const { besoin, offre } = await searchParams
  return (
    <>
      <SiteHeader />
      <main className="px-5 pb-24 pt-28 md:pt-36">
        <RdvTunnel besoinInitial={offre === 'noel' ? 'Un agent IA (offre de Noël)' : besoin === 'agent' ? 'Un agent IA' : besoin === 'site' ? 'Un site internet' : undefined} />
      </main>
      <SiteFooter />
    </>
  )
}
