import type { Metadata } from 'next'
import { Figtree } from 'next/font/google'
import { lireEtat, type Etat } from '@/lib/nettora/data'
import { NettoraApp } from './nettora-app'
import './nettora.css'

const figtree = Figtree({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], display: 'swap' })

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: { absolute: 'Nettora Pro — Prospection' },
  description: 'Nettora Pro : suivi de prospection et agent commercial.',
  robots: { index: false, follow: false, nocache: true },
}

export default async function Page() {
  let etat: Etat
  try {
    etat = await lireEtat()
  } catch {
    etat = { pret: false, produits: [], prospects: [], activites: [], emails: [], messages: [] }
  }
  return (
    <div className={`nt ${figtree.className}`} data-lenis-prevent>
      <NettoraApp initial={etat} />
    </div>
  )
}
