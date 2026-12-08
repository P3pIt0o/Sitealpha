'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

// Offre de Noël : 1 490 € au lieu de 2 500 €, jusqu'au 31 décembre 2026 à 23 h 59 (heure de Genève).
const FIN = Date.parse('2026-12-31T23:59:59+01:00')
const PRIX = 1490
const PRIX_NORMAL = 2500
const INCLUS = [
  'Votre agent IA conçu pour votre métier',
  'Mise en place et réglages sur mesure',
  'Un an d’agent et de suivi inclus',
  'Vous décidez de ce qu’il peut voir',
]

const eur = (n: number) => `${n.toLocaleString('fr-CH').replace(/ |’/g, ' ')} €`

function restant(now: number) {
  const s = Math.max(0, Math.floor((FIN - now) / 1000))
  return { j: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60, fini: s === 0 }
}

function Case({ v, l }: { v: number; l: string }) {
  return (
    <div className="flex min-w-[64px] flex-col items-center rounded-2xl border border-border bg-background/60 px-3 py-3">
      <span key={v} className="noel-tic text-2xl font-extrabold tabular-nums md:text-3xl">{String(v).padStart(2, '0')}</span>
      <span className="mt-0.5 text-[11px] font-semibold text-muted-foreground">{l}</span>
    </div>
  )
}

export function OffreNoel({ className }: { className?: string }) {
  const [now, setNow] = useState<number | null>(null)
  const [vu, setVu] = useState(false)

  useEffect(() => {
    setNow(Date.now())
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  if (now !== null && now > FIN) return null
  const r = restant(now ?? FIN - 1)

  return (
    <section aria-labelledby="offre-noel-titre" className={cn('px-5 py-16 md:py-24', className)}>
      <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-primary/40 bg-card">
        <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-[#d52b1e]/25 blur-[110px]" />
        <div aria-hidden className="pointer-events-none absolute -bottom-28 -right-20 size-80 rounded-full bg-primary/20 blur-[120px]" />
        <div aria-hidden className="noel-flocons pointer-events-none absolute inset-0" />

        <div className="relative grid gap-10 p-7 md:grid-cols-[1.1fr_0.9fr] md:p-12">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#d52b1e] px-3.5 py-1 text-xs font-bold text-white">
              Offre de Noël, jusqu’au 31 décembre
            </span>
            <h2 id="offre-noel-titre" className="mt-5 text-balance text-3xl font-extrabold leading-[1.08] tracking-tight md:text-5xl">
              Votre agent IA sur mesure, à prix de Noël
            </h2>
            <p className="mt-4 max-w-md text-pretty leading-relaxed text-muted-foreground">
              Commencez 2027 avec un agent qui publie, relance vos clients et prépare vos devis à votre place. L’offre
              s’arrête le 31 décembre à minuit.
            </p>

            <div className="mt-7 flex gap-2" role="timer" aria-live="off" aria-label={`Fin de l’offre dans ${r.j} jours et ${r.h} heures`}>
              <Case v={r.j} l="jours" />
              <Case v={r.h} l="heures" />
              <Case v={r.m} l="min" />
              <Case v={r.s} l="s" />
            </div>
          </div>

          <div className="flex flex-col rounded-2xl border border-border bg-background/70 p-6 backdrop-blur-sm md:p-7">
            <div className="flex items-end gap-3">
              <span className="text-5xl font-extrabold tracking-tight md:text-6xl">{eur(PRIX)}</span>
              <span className="mb-2 text-lg font-semibold text-muted-foreground line-through decoration-[#d52b1e] decoration-2">
                {eur(PRIX_NORMAL)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setVu(true)}
              className={cn(
                'mt-2 w-fit rounded-full px-3 py-1 text-sm font-bold transition-colors',
                vu ? 'bg-emerald-400/15 text-emerald-300' : 'bg-secondary text-foreground hover:bg-secondary/70',
              )}
            >
              {vu ? `${eur(PRIX_NORMAL - PRIX)} d’économie` : 'Voir mon économie'}
            </button>

            <ul className="mt-6 flex flex-col gap-3">
              {INCLUS.map((x) => (
                <li key={x} className="flex items-start gap-3 text-[15px]">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary">
                    <Check className="size-3.5" aria-hidden />
                  </span>
                  {x}
                </li>
              ))}
            </ul>

            <a
              href="/rendez-vous?besoin=agent&offre=noel"
              className="mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-[15px] font-bold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Profiter de l’offre
              <ArrowRight className="size-4" aria-hidden />
            </a>
            <p className="mt-3 text-center text-xs text-muted-foreground">Paiement en 3 fois possible.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
