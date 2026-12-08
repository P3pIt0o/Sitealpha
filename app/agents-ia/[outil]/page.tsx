import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { ScrollProgress } from '@/components/scroll-progress'
import { Reveal } from '@/components/reveal'
import { OUTILS, outilParSlug } from '@/content/outils-agent'
import { SITE_URL } from '@/content/blog'

export const dynamicParams = false
export function generateStaticParams() {
  return OUTILS.map((o) => ({ outil: o.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ outil: string }> }): Promise<Metadata> {
  const o = outilParSlug((await params).outil)
  if (!o) return {}
  const url = `${SITE_URL}/agents-ia/${o.slug}`
  const title = `${o.titre} | Sitealpha`
  return {
    title: { absolute: title },
    description: o.description,
    alternates: { canonical: url },
    openGraph: { type: 'website', title, description: o.description, url, locale: 'fr_CH' },
  }
}

const MISE_EN_PLACE = [
  { t: 'Étude de votre activité', d: 'Nous regardons comment vous travaillez aujourd’hui, vos outils et ce que vous voulez confier.' },
  { t: 'Branchement et réglages', d: 'Nous relions l’agent à vos outils avec les seuls accès nécessaires, puis nous lui apprenons vos règles, vos prix et votre ton.' },
  { t: 'Période d’essai accompagnée', d: 'Au début, il vous propose tout et vous validez. Nous corrigeons avec vous ce qui doit l’être.' },
  { t: 'Autonomie progressive', d: 'Quand vous êtes à l’aise, vous lui confiez plus. Vous pouvez revenir en arrière à tout moment.' },
]

export default async function OutilPage({ params }: { params: Promise<{ outil: string }> }) {
  const o = outilParSlug((await params).outil)
  if (!o) notFound()
  const autres = OUTILS.filter((x) => x.slug !== o.slug)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: o.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }

  return (
    <>
      <ScrollProgress />
      <SiteHeader />
      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        <section className="relative overflow-hidden px-5 pb-14 pt-32 md:pb-20 md:pt-40">
          <div aria-hidden className="pointer-events-none absolute -right-40 top-0 -z-10 h-[520px] w-[720px] rounded-full bg-primary/20 blur-[130px]" />
          <div className="mx-auto max-w-4xl">
            <nav aria-label="Fil d'Ariane" className="text-sm text-muted-foreground">
              <Link href="/" className="hover:text-foreground">Accueil</Link>
              <span aria-hidden className="mx-2">/</span>
              <Link href="/agents-ia" className="hover:text-foreground">Agents IA</Link>
              <span aria-hidden className="mx-2">/</span>
              <span className="text-foreground">{o.nom}</span>
            </nav>
            <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">{o.titre}</h1>
            <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">{o.intro}</p>
          </div>
        </section>

        <section aria-labelledby="taches" className="px-5 py-12 md:py-16">
          <div className="mx-auto max-w-4xl">
            <h2 id="taches" className="text-balance text-3xl font-extrabold tracking-tight md:text-4xl">Ce que fait l’agent</h2>
            <ul className="mt-8 divide-y divide-border border-y border-border">
              {o.taches.map((t) => (
                <li key={t.t} className="flex gap-4 py-5">
                  <span className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary">
                    <Check className="size-3.5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="text-lg font-bold">{t.t}</h3>
                    <p className="mt-1 leading-relaxed text-muted-foreground">{t.d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-label="Exemple" className="px-5 py-8">
          <div className="mx-auto max-w-4xl">
            <Reveal className="rounded-3xl border border-border bg-card p-6 md:p-8">
              <p className="text-sm font-semibold text-muted-foreground">Exemple, dans votre discussion avec l’agent</p>
              <p className="mt-4 text-[15px] text-muted-foreground">{o.exemple.demande}</p>
              <p className="mt-3 max-w-xl rounded-2xl rounded-tl-sm bg-primary/15 px-4 py-3 text-[15px] leading-relaxed">{o.exemple.reponse}</p>
            </Reveal>
          </div>
        </section>

        <section aria-labelledby="autonomie" className="px-5 py-12 md:py-16">
          <div className="mx-auto max-w-4xl">
            <h2 id="autonomie" className="text-balance text-3xl font-extrabold tracking-tight md:text-4xl">Vous choisissez son autonomie</h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
              L’agent ne fait que ce que vous lui permettez. Vous réglez son niveau d’autonomie, et vous pouvez le changer quand vous voulez.
            </p>
            <ol className="mt-8 grid gap-4 md:grid-cols-3">
              {o.autonomie.map((a, i) => (
                <li key={a.niveau} className="rounded-3xl border border-border bg-card p-6">
                  <span className="text-sm font-bold text-primary">Niveau {i + 1}</span>
                  <h3 className="mt-2 text-lg font-bold">{a.niveau}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{a.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="mise-en-place" className="px-5 py-12 md:py-16">
          <div className="mx-auto max-w-4xl">
            <h2 id="mise-en-place" className="text-balance text-3xl font-extrabold tracking-tight md:text-4xl">Pas réglé du jour au lendemain</h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
              Un bon agent se construit avec vous. Il n’est pas branché et parfait dès le premier jour : il apprend votre façon de travailler, étape par étape.
            </p>
            <ol className="mt-8 divide-y divide-border border-y border-border">
              {MISE_EN_PLACE.map((m, i) => (
                <li key={m.t} className="grid gap-1 py-5 sm:grid-cols-[48px_1fr] sm:gap-6">
                  <span className="text-2xl font-extrabold text-primary">{i + 1}</span>
                  <div>
                    <h3 className="text-lg font-bold">{m.t}</h3>
                    <p className="mt-1 leading-relaxed text-muted-foreground">{m.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="faq-outil" className="px-5 py-12 md:py-16">
          <div className="mx-auto max-w-4xl">
            <h2 id="faq-outil" className="text-balance text-3xl font-extrabold tracking-tight md:text-4xl">Questions fréquentes</h2>
            <div className="mt-8 divide-y divide-border border-y border-border">
              {o.faq.map((f) => (
                <details key={f.q} className="group py-5">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                    {f.q}
                    <span aria-hidden className="text-primary transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 pb-24 pt-8">
          <div className="mx-auto max-w-4xl">
            <div className="rounded-3xl border border-primary/40 bg-card p-8 text-center md:p-12">
              <h2 className="text-balance text-3xl font-extrabold tracking-tight">Parlons de votre agent</h2>
              <p className="mt-3 text-muted-foreground">30 minutes pour voir ce que l’agent peut prendre en charge chez vous.</p>
              <Link href="/rendez-vous" className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-[15px] font-bold text-primary-foreground">
                Réserver un appel <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            <p className="mt-10 text-sm font-semibold text-muted-foreground">Les autres outils de l’agent</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {autres.map((x) => (
                <Link key={x.slug} href={`/agents-ia/${x.slug}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm font-semibold transition-colors hover:border-primary hover:bg-secondary">
                  {x.nom} <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              ))}
            </div>
            <Link href="/agents-ia" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
              <ArrowLeft className="size-4" aria-hidden /> Tous les détails sur nos agents IA
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
