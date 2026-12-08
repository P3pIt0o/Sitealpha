'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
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

const clamp = (v: number) => Math.min(1, Math.max(0, v))

// Texte « décodé » : les caractères pas encore atteints par le fil restent des 0 et des 1.
function Decode({ texte, r }: { texte: string; r: number }) {
  if (r >= 1) return <>{texte}</>
  const n = Math.floor(texte.length * r)
  const suite = Array.from(texte.slice(n), (ch) => (ch === ' ' ? ' ' : Math.random() < 0.5 ? '0' : '1')).join('')
  return (
    <span aria-label={texte}>
      <span aria-hidden>{texte.slice(0, n)}</span>
      <span aria-hidden className="text-[rgb(110_175_255)] opacity-70">{suite}</span>
    </span>
  )
}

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
  const [p, setP] = useState(0)
  const ref = useRef<HTMLElement>(null)

  // le fil de chiffres continue dans l'offre : il descend avec le défilement et révèle chaque élément à son passage
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setP(1)
      return
    }
    gsap.registerPlugin(ScrollTrigger)
    const st = ScrollTrigger.create({
      trigger: ref.current,
      start: 'top 85%',
      end: 'bottom 75%',
      scrub: 0.4,
      onUpdate: (self) => setP(self.progress),
    })
    return () => st.kill()
  }, [])
  const r = (seuil: number) => clamp((p - seuil) / 0.1)
  const vis = (seuil: number) => ({
    opacity: 0.08 + 0.92 * r(seuil),
    transform: `translateY(${(1 - r(seuil)) * 12}px)`,
    transition: 'opacity .25s, transform .25s',
  })

  useEffect(() => {
    setNow(Date.now())
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  if (now !== null && now > FIN) return null
  const rest = restant(now ?? FIN - 1)

  return (
    <section ref={ref} aria-labelledby="offre-noel-titre" className={cn('relative px-5 py-16 md:py-24', className)}>
      {/* fil vertical, dans le prolongement de celui de l'animation de l'agent */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-3 w-[2px] bg-[rgb(75_151_243/0.14)] lg:left-[max(12px,calc(50%-536px))]">
        <div
          className="absolute inset-x-0 top-0 bg-gradient-to-b from-[rgb(75_151_243/0.1)] to-[rgb(120_190_255)] shadow-[0_0_12px_rgb(75_151_243)]"
          style={{ height: `${p * 100}%` }}
        />
        <div
          className="absolute left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d6ecff] shadow-[0_0_24px_8px_rgb(120_180_255/0.45)]"
          style={{ top: `${p * 100}%`, opacity: p > 0 && p < 1 ? 1 : 0 }}
        />
      </div>
      <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-primary/40 bg-card">
        <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-[#d52b1e]/25 blur-[110px]" />
        <div aria-hidden className="pointer-events-none absolute -bottom-28 -right-20 size-80 rounded-full bg-primary/20 blur-[120px]" />
        <div aria-hidden className="noel-flocons pointer-events-none absolute inset-0" />

        <div className="relative grid gap-10 p-7 md:grid-cols-[1.1fr_0.9fr] md:p-12">
          <div>
            <span style={vis(0.02)} className="inline-flex items-center gap-2 rounded-full bg-[#d52b1e] px-3.5 py-1 text-xs font-bold text-white">
              <Decode texte="Offre de Noël, jusqu’au 31 décembre" r={r(0.02)} />
            </span>
            <h2 id="offre-noel-titre" className="mt-5 text-balance text-3xl font-extrabold leading-[1.08] tracking-tight md:text-5xl">
              <Decode texte="Votre agent IA sur mesure, à prix de Noël" r={r(0.08)} />
            </h2>
            <p className="mt-4 max-w-md text-pretty leading-relaxed text-muted-foreground">
              <Decode
                texte="Commencez 2027 avec un agent qui publie, relance vos clients et prépare vos devis à votre place. L’offre s’arrête le 31 décembre à minuit."
                r={r(0.18)}
              />
            </p>

            <div className="mt-7 flex gap-2" role="timer" aria-live="off" aria-label={`Fin de l’offre dans ${rest.j} jours et ${rest.h} heures`}>
              {[[rest.j, 'jours'], [rest.h, 'heures'], [rest.m, 'min'], [rest.s, 's']].map(([v, l], i) => (
                <div key={l} style={vis(0.3 + i * 0.03)}>
                  <Case v={v as number} l={l as string} />
                </div>
              ))}
            </div>
          </div>

          <div style={vis(0.4)} className="flex flex-col rounded-2xl border border-border bg-background/70 p-6 backdrop-blur-sm md:p-7">
            <div className="flex items-end gap-3">
              <span className="text-5xl font-extrabold tracking-tight md:text-6xl"><Decode texte={eur(PRIX)} r={r(0.44)} /></span>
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
              {INCLUS.map((x, i) => (
                <li key={x} style={vis(0.55 + i * 0.06)} className="flex items-start gap-3 text-[15px]">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary">
                    <Check className="size-3.5" aria-hidden />
                  </span>
                  <Decode texte={x} r={r(0.55 + i * 0.06)} />
                </li>
              ))}
            </ul>

            <a
              style={vis(0.8)}
              href="/rendez-vous?besoin=agent&offre=noel"
              className="mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-[15px] font-bold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Profiter de l’offre
              <ArrowRight className="size-4" aria-hidden />
            </a>
            <p style={vis(0.86)} className="mt-3 text-center text-xs text-muted-foreground">Paiement en 3 fois possible.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
