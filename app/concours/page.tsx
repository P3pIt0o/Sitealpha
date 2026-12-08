import type { Metadata } from 'next'
import Image from 'next/image'
import { ArrowRight, Check } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { ScrollProgress } from '@/components/scroll-progress'
import { Reveal } from '@/components/reveal'
import { AgentCapabilities } from '@/components/agents'
import { AgentBuild } from '@/components/agent-build'
import { ConcoursCompte } from '@/components/concours-compte'
import { SITE_URL } from '@/content/blog'

const PAGE_URL = `${SITE_URL}/concours`
const INSTA = 'https://www.instagram.com/detailfl0w/'
const TITLE = 'Concours de Noël : gagne ton agent IA pour 2027 | DetailFlow et Sitealpha'
const DESCRIPTION =
  "Concours de Noël réservé aux detailers : gagne un agent IA qui gère ton entreprise pendant un an, d'une valeur de plus de 2 500 €, et un pack découverte Algopure. Participation jusqu'au 24 décembre."

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: { type: 'website', title: TITLE, description: DESCRIPTION, url: PAGE_URL, locale: 'fr_FR' },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
}

const ETAPES = [
  { t: 'Abonne-toi à @detailfl0w', d: 'Sur Instagram, c’est là que le gagnant sera annoncé.' },
  { t: 'Like le post du concours', d: 'Le post épinglé en haut du profil, publié le 14 décembre.' },
  { t: 'Tague 3 detailers en commentaire', d: 'Trois vrais professionnels du detailing. Jusqu’à 5 commentaires par personne, chacun avec 3 detailers différents.' },
  { t: 'Partage le post en story', d: 'En mentionnant @detailfl0w, pour qu’on voie ta participation.' },
]

const LOT = [
  'Un agent IA conçu pour ton entreprise de detailing : tes prestations, tes prix, ta façon de parler à tes clients',
  'La mise en place complète et les réglages, faits pour toi',
  'Un an d’agent et de suivi inclus',
  'Il répond à tes clients, prépare tes devis, relance, publie sur tes réseaux et te propose des actions pour développer ton activité',
  'Tu le pilotes dans une simple discussion, et tu décides de ce qu’il peut voir',
]

const CALENDRIER = [
  { d: '14 décembre', t: 'Ouverture du concours sur Instagram' },
  { d: '24 décembre, 23 h 59', t: 'Fin des participations' },
  { d: '25 décembre', t: 'Tirage au sort et gagnant révélé en story' },
  { d: 'Janvier 2027', t: 'Étude de tes besoins, mise en place de ton agent, puis il travaille en autonomie' },
]

const FAQ = [
  { q: 'Qui peut participer ?', a: 'Les detailers professionnels majeurs, installés en France, en Belgique, en Suisse ou au Luxembourg. La participation est gratuite et sans obligation d’achat.' },
  { q: 'Comment est choisi le gagnant ?', a: 'Par tirage au sort parmi les participations valides, le 25 décembre. Seule la participation tirée au sort est vérifiée : abonnement, like, 3 vrais detailers tagués, story partagée et numéro d’entreprise (SIRET ou équivalent).' },
  { q: 'L’agent est-il prêt le jour de Noël ?', a: 'Non : on commence par étudier ton activité, ton organisation et tes clients, puis on le programme pour toi. Une fois en place, il travaille en autonomie et tu gardes les commandes.' },
  { q: 'Où fonctionne l’agent ?', a: 'Dans une discussion privée, sur Discord : tu lui parles comme à un collaborateur, depuis ton téléphone ou ton ordinateur.' },
  { q: 'Que contient le pack découverte Algopure ?', a: 'Un rénovateur plastique intérieur RP-I et un nettoyant multi-surfaces intérieur MS-I, en 500 ml, parfum coton, offerts par notre partenaire Algopure.' },
  { q: 'Ce concours est-il lié à Instagram ?', a: 'Non. Il n’est ni organisé, ni parrainé, ni géré par Instagram ou Meta.' },
]

export default function ConcoursPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }
  return (
    <>
      <ScrollProgress />
      <SiteHeader />
      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        <section className="relative overflow-hidden px-5 pb-16 pt-32 md:pb-24 md:pt-40">
          <div aria-hidden className="pointer-events-none absolute -left-24 top-24 -z-10 size-80 rounded-full bg-[#d52b1e]/20 blur-[120px]" />
          <div aria-hidden className="pointer-events-none absolute -right-24 top-64 -z-10 size-96 rounded-full bg-primary/15 blur-[130px]" />
          <div className="mx-auto max-w-6xl">
            <span className="inline-flex rounded-full bg-[#d52b1e] px-4 py-1.5 text-sm font-bold text-white">
              Concours de Noël, réservé aux detailers
            </span>
            <h1 className="mt-6 max-w-4xl text-balance text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">
              Gagne ton agent IA pour 2027
            </h1>
            <p className="mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
              Un agent IA qui gère ton entreprise de detailing à ta place pendant un an, d’une valeur de plus de
              2 500 €, et en bonus le pack découverte de notre partenaire Algopure.
            </p>
            <div className="mt-8">
              <p className="mb-3 text-sm font-semibold text-muted-foreground">Fin des participations dans</p>
              <ConcoursCompte />
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#participer" className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-[15px] font-bold text-primary-foreground">
                Comment participer <ArrowRight className="size-4" aria-hidden />
              </a>
              <a href={INSTA} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center rounded-full border border-border px-6 text-[15px] font-bold transition-colors hover:bg-secondary">
                Voir le post sur Instagram
              </a>
            </div>
          </div>
        </section>

        <section id="participer" aria-labelledby="participer-titre" className="scroll-mt-24 px-5 py-16 md:py-20">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <h2 id="participer-titre" className="text-balance text-3xl font-extrabold tracking-tight md:text-4xl">Comment participer</h2>
            </Reveal>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {ETAPES.map((e, i) => (
                <Reveal key={e.t} delay={i * 80} className="rounded-3xl border border-border bg-card p-6">
                  <span className="flex size-10 items-center justify-center rounded-full bg-primary text-lg font-extrabold text-primary-foreground">{i + 1}</span>
                  <h3 className="mt-5 text-lg font-bold">{e.t}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{e.d}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="lot" className="px-5 py-16 md:py-20">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
            <Reveal>
              <h2 id="lot" className="text-balance text-3xl font-extrabold tracking-tight md:text-4xl">Ce que tu gagnes</h2>
              <p className="mt-3 text-xl font-bold text-primary">Un agent IA sur mesure, d’une valeur de plus de 2 500 €</p>
              <ul className="mt-6 flex flex-col gap-4">
                {LOT.map((x) => (
                  <li key={x} className="flex gap-3 leading-relaxed">
                    <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary"><Check className="size-3.5" aria-hidden /></span>
                    {x}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={100} className="rounded-3xl border border-border bg-card p-6 md:p-8">
              <p className="text-sm font-semibold text-muted-foreground">En bonus, offert par notre partenaire</p>
              <h3 className="mt-1 text-2xl font-extrabold">Le pack découverte Algopure</h3>
              <div className="mt-6 grid grid-cols-2 gap-4">
                {[
                  { src: '/concours/algopure-rp-i.png', n: 'RP-I', d: 'Rénovateur plastique intérieur' },
                  { src: '/concours/algopure-ms-i.png', n: 'MS-I', d: 'Nettoyant multi-surfaces intérieur' },
                ].map((p) => (
                  <figure key={p.n} className="flex flex-col items-center rounded-2xl bg-white p-3">
                    <Image src={p.src} alt={`Algopure ${p.n}, ${p.d}, 500 ml`} width={320} height={800} className="h-52 w-auto object-contain" />
                    <figcaption className="mt-2 text-center text-sm font-semibold text-neutral-800">{p.n} · {p.d}</figcaption>
                  </figure>
                ))}
              </div>
              <p className="mt-4 text-sm text-muted-foreground">500 ml chacun, parfum coton.</p>
            </Reveal>
          </div>
        </section>

        <AgentBuild />

        <section aria-labelledby="taches" className="px-5 py-16 md:py-20">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <h2 id="taches" className="text-balance text-3xl font-extrabold tracking-tight md:text-4xl">Ce que ton agent prendra en charge</h2>
            </Reveal>
            <div className="mt-10"><AgentCapabilities /></div>
          </div>
        </section>

        <section aria-labelledby="calendrier" className="px-5 py-16 md:py-20">
          <div className="mx-auto max-w-3xl">
            <Reveal>
              <h2 id="calendrier" className="text-balance text-3xl font-extrabold tracking-tight md:text-4xl">Le calendrier</h2>
            </Reveal>
            <ol className="mt-8 divide-y divide-border border-y border-border">
              {CALENDRIER.map((c) => (
                <li key={c.d} className="grid gap-1 py-5 sm:grid-cols-[220px_1fr] sm:gap-8">
                  <span className="font-bold">{c.d}</span>
                  <span className="text-muted-foreground">{c.t}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="faq" aria-labelledby="faq-titre" className="px-5 py-16 md:py-20">
          <div className="mx-auto max-w-3xl">
            <Reveal>
              <h2 id="faq-titre" className="text-balance text-3xl font-extrabold tracking-tight md:text-4xl">Questions fréquentes</h2>
            </Reveal>
            <div className="mt-8 divide-y divide-border border-y border-border">
              {FAQ.map((f) => (
                <details key={f.q} className="group py-5">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                    {f.q}<span aria-hidden className="text-primary transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 pb-24 pt-8">
          <div className="mx-auto max-w-3xl rounded-3xl border border-primary/40 bg-card p-8 text-center md:p-12">
            <h2 className="text-balance text-3xl font-extrabold tracking-tight">À toi de jouer</h2>
            <p className="mt-3 text-muted-foreground">Participations jusqu’au 24 décembre à 23 h 59. Gagnant révélé le jour de Noël.</p>
            <a href={INSTA} target="_blank" rel="noopener noreferrer" className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-[15px] font-bold text-primary-foreground">
              Participer sur Instagram <ArrowRight className="size-4" aria-hidden />
            </a>
            <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
              Concours organisé par DetailFlow (ROIG Clément, Chevry, France), en partenariat avec Algopure. Règlement
              complet sur simple message à @detailfl0w. Ce concours n’est ni organisé ni parrainé par Instagram ou Meta.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
