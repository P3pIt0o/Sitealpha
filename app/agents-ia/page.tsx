import type { Metadata } from 'next'
import { ArrowRight, Check, X } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { ScrollProgress } from '@/components/scroll-progress'
import { Reveal } from '@/components/reveal'
import { AgentCapabilities, AgentLog, AgentSteps } from '@/components/agents'
import { AgentBuild } from '@/components/agent-build'
import { OffreNoel } from '@/components/offre-noel'
import { ArticleCard } from '@/components/blog/article-card'
import { agentFaq } from '@/content/agents'
import { articles, SITE_URL } from '@/content/blog'

const PAGE_URL = `${SITE_URL}/agents-ia`
const TITLE = 'Agent IA sur mesure pour entreprise à Genève et en Suisse romande | Sitealpha'
const DESCRIPTION =
  "Création d'agents IA sur mesure pour PME et indépendants à Genève, en Suisse romande et en France : publications, relances clients, devis, point chaque semaine. Mise en place et suivi."

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    'agent IA',
    'agent IA entreprise',
    'agent IA sur mesure',
    'agent IA Genève',
    'agent IA Suisse romande',
    'créer un agent IA',
    'automatisation IA PME',
    'agence IA Genève',
    'création agent IA',
    'agent IA PME',
    'agent IA Grand Genève',
    'agent IA Pays de Gex',
    'agent IA Annecy',
    'intelligence artificielle PME',
  ],
  alternates: { canonical: PAGE_URL },
  openGraph: { type: 'website', title: TITLE, description: DESCRIPTION, url: PAGE_URL, locale: 'fr_CH' },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
}

const AUDIENCES = [
  {
    title: 'Indépendants et artisans',
    desc: "Vous êtes sur le terrain toute la journée. L'agent répond aux messages, relance et publie pendant que vous travaillez.",
  },
  {
    title: 'Commerces et services',
    desc: 'Réservations, questions fréquentes, avis clients, réseaux sociaux : il garde le lien avec vos clients au quotidien.',
  },
  {
    title: 'PME',
    desc: "Il prend en charge les tâches répétitives de l'équipe : e-mails, suivi des devis, comptes rendus, veille.",
  },
]

const VS = [
  { label: 'Répond à des questions', chatbot: true, agent: true },
  { label: 'Agit dans vos outils (réseaux, messagerie, agenda)', chatbot: false, agent: true },
  { label: 'Prend des initiatives selon vos règles', chatbot: false, agent: true },
  { label: 'Vous demande votre accord pour ce qui compte', chatbot: false, agent: true },
  { label: 'Vous rend compte chaque semaine', chatbot: false, agent: true },
]

export default function AgentsIaPage() {
  const related = articles.filter((a) => a.category === 'Agents IA').slice(0, 3)

  const serviceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Agent IA sur mesure pour entreprise',
    serviceType: "Création et suivi d'agents IA",
    description: DESCRIPTION,
    url: PAGE_URL,
    provider: { '@type': 'Organization', name: 'Sitealpha', url: SITE_URL },
    areaServed: [
      { '@type': 'City', name: 'Genève' },
      { '@type': 'AdministrativeArea', name: 'Suisse romande' },
      { '@type': 'Country', name: 'France' },
    ],
    inLanguage: 'fr',
  }
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: agentFaq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Agents IA', item: PAGE_URL },
    ],
  }

  return (
    <>
      <ScrollProgress />
      <SiteHeader />
      {[serviceJsonLd, faqJsonLd, breadcrumbJsonLd].map((j, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(j) }} />
      ))}

      <main>
        {/* En-tête */}
        <section className="relative overflow-hidden px-5 pb-20 pt-32 md:pt-40">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-40 top-0 -z-10 h-[520px] w-[720px] rounded-full bg-primary/20 blur-[130px]"
          />
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div>
              <nav aria-label="Fil d'Ariane" className="text-sm text-muted-foreground">
                <a href="/" className="hover:text-foreground">Accueil</a>
                <span aria-hidden className="mx-2">/</span>
                <span className="text-foreground">Agents IA</span>
              </nav>
              <h1 className="hero-enter mt-5 text-balance text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                Agents IA sur mesure pour les entreprises, à Genève et en Suisse romande
              </h1>
              <p
                className="hero-enter mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg"
                style={{ animationDelay: '0.12s' }}
              >
                Un agent IA prend en charge les tâches répétitives de votre entreprise : il publie vos contenus, répond
                à vos clients, relance, prépare vos devis et vous fait un point chaque semaine. Nous le concevons pour votre
                métier, nous l&apos;installons et nous le suivons toute l&apos;année.
              </p>
              <div className="hero-enter mt-8 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: '0.24s' }}>
                <a
                  href="/rendez-vous?besoin=agent"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-[15px] font-bold text-primary-foreground transition-opacity hover:opacity-90"
                >
                  Réserver un appel de 30 minutes
                  <ArrowRight className="size-4" aria-hidden />
                </a>
                <a
                  href="#faq"
                  className="inline-flex h-12 items-center justify-center rounded-full border border-border px-6 text-[15px] font-bold transition-colors hover:bg-secondary"
                >
                  Questions fréquentes
                </a>
              </div>
            </div>
            <AgentLog className="agent-log-static" />
          </div>
        </section>

        <AgentBuild />
        <OffreNoel />

        {/* Définition : réponse directe, utile pour Google et les moteurs IA */}
        <section aria-labelledby="definition" className="px-5 py-16 md:py-24">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <h2 id="definition" className="text-balance text-3xl font-extrabold tracking-tight md:text-4xl">
                Qu&apos;est-ce qu&apos;un agent IA ?
              </h2>
              <p className="mt-5 text-pretty leading-relaxed text-muted-foreground">
                Un agent IA est un assistant logiciel qui exécute des tâches à votre place, de bout en bout. Là où un
                chatbot se contente de répondre, l&apos;agent agit : il rédige, envoie, relance, classe et vous rend
                compte, dans les outils que vous utilisez déjà.
              </p>
              <p className="mt-4 text-pretty leading-relaxed text-muted-foreground">
                Vous fixez les règles. Tout ce qui engage votre entreprise, comme un devis, un prix ou un message
                sensible, reste soumis à votre accord.
              </p>
            </Reveal>
            <Reveal delay={100}>
              <h3 className="text-lg font-bold">Agent IA ou chatbot : la différence</h3>
              <table className="mt-4 w-full text-left text-[15px]">
                <thead>
                  <tr className="border-b border-border text-sm text-muted-foreground">
                    <th className="py-3 font-medium">Ce qu&apos;il sait faire</th>
                    <th className="w-24 py-3 text-center font-medium">Chatbot</th>
                    <th className="w-24 py-3 text-center font-medium">Agent IA</th>
                  </tr>
                </thead>
                <tbody>
                  {VS.map((r) => (
                    <tr key={r.label} className="border-b border-border">
                      <td className="py-3 pr-3">{r.label}</td>
                      {[r.chatbot, r.agent].map((ok, i) => (
                        <td key={i} className="py-3 text-center">
                          {ok ? (
                            <Check className="mx-auto size-4 text-emerald-400" aria-label="Oui" />
                          ) : (
                            <X className="mx-auto size-4 text-muted-foreground" aria-label="Non" />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Reveal>
          </div>
        </section>

        {/* Ce que fait l'agent */}
        <section aria-labelledby="taches" className="px-5 py-16 md:py-20">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <h2 id="taches" className="text-balance text-3xl font-extrabold tracking-tight md:text-4xl">
                Ce que votre agent IA prend en charge
              </h2>
            </Reveal>
            <div className="mt-10">
              <AgentCapabilities />
            </div>
          </div>
        </section>

        {/* Pour qui */}
        <section aria-labelledby="pour-qui" className="px-5 py-16 md:py-20">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <h2 id="pour-qui" className="text-balance text-3xl font-extrabold tracking-tight md:text-4xl">
                Pour qui ?
              </h2>
            </Reveal>
            <div className="mt-8 divide-y divide-border border-y border-border">
              {AUDIENCES.map((a, i) => (
                <Reveal key={a.title} delay={i * 80} className="grid gap-2 py-6 md:grid-cols-[280px_1fr] md:gap-10">
                  <h3 className="text-lg font-bold">{a.title}</h3>
                  <p className="leading-relaxed text-muted-foreground">{a.desc}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Preuve + étapes */}
        <section aria-labelledby="deroule" className="px-5 py-16 md:py-24">
          <div className="mx-auto grid max-w-6xl items-start gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
            <Reveal className="border-l-[3px] border-primary py-1 pl-6">
              <p className="text-xl font-semibold leading-snug tracking-tight md:text-2xl">
                Nos propres agents tournent tous les jours : ils gèrent nos publications, suivent nos statistiques et
                développent nos logiciels.
              </p>
              <p className="mt-4 text-sm text-muted-foreground">Nous vous installons la même chose, adaptée à votre métier.</p>
            </Reveal>
            <Reveal delay={100}>
              <h2 id="deroule" className="mb-6 text-2xl font-extrabold tracking-tight md:text-3xl">
                Comment ça se passe
              </h2>
              <AgentSteps />
            </Reveal>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" aria-labelledby="faq-title" className="px-5 py-16 md:py-24">
          <div className="mx-auto max-w-3xl">
            <Reveal>
              <h2 id="faq-title" className="text-balance text-3xl font-extrabold tracking-tight md:text-4xl">
                Questions fréquentes sur les agents IA
              </h2>
            </Reveal>
            <div className="mt-8 divide-y divide-border border-y border-border">
              {agentFaq.map((f) => (
                <details key={f.q} className="group py-5">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold">
                    {f.q}
                    <span aria-hidden className="text-primary transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {related.length > 0 && (
          <section aria-labelledby="articles" className="px-5 pb-16 md:pb-24">
            <div className="mx-auto max-w-6xl">
              <h2 id="articles" className="text-2xl font-extrabold tracking-tight md:text-3xl">
                Pour aller plus loin
              </h2>
              <div className="mt-8 grid gap-6 md:grid-cols-3">
                {related.map((a) => (
                  <ArticleCard key={a.slug} article={a} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Appel final */}
        <section className="px-5 pb-24 md:pb-32">
          <div className="mx-auto max-w-6xl border-t border-border pt-16 text-center">
            <h2 className="mx-auto max-w-2xl text-balance text-3xl font-extrabold tracking-tight md:text-4xl">
              Quelles tâches aimeriez-vous ne plus faire vous-même ?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Racontez-nous votre semaine type. En 30 minutes, on voit ensemble ce qu&apos;un agent IA peut prendre en
              charge chez vous.
            </p>
            <a
              href="/rendez-vous?besoin=agent"
              className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-[15px] font-bold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Parler de mon agent
              <ArrowRight className="size-4" aria-hidden />
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
