'use client'

import { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Bot,
  Check,
  Lightbulb,
  MessageSquareText,
  Send,
  Star,
  Target,
  CalendarCheck,
  type LucideIcon,
} from 'lucide-react'
import { AnimatedButton } from '@/components/animated-button'
import { Reveal } from '@/components/reveal'

type Echange = { qui: 'vous' | 'agent'; texte: string }

// Démonstration fictive d'un échange avec un agent (exemple d'un detailer automobile)
const echanges: Echange[] = [
  { qui: 'vous', texte: 'Réponds au dernier avis Google.' },
  {
    qui: 'agent',
    texte:
      '« Merci beaucoup Julien, ravi que le résultat vous plaise. À bientôt ! » Je la publie ?',
  },
  { qui: 'vous', texte: 'Ok. Et trouve-moi des entreprises avec des utilitaires autour de chez nous.' },
  {
    qui: 'agent',
    texte:
      '12 entreprises trouvées, un message personnalisé prêt pour chacune. Rien ne part sans votre accord.',
  },
]

type Competence = { icon: LucideIcon; titre: string; texte: string }

const competences: Competence[] = [
  {
    icon: Star,
    titre: 'Avis Google',
    texte: 'Il répond à chaque avis avec vos mots, appris sur vos anciennes réponses.',
  },
  {
    icon: Target,
    titre: 'Démarchage',
    texte: 'Il repère des entreprises près de chez vous et prépare un message pour chacune.',
  },
  {
    icon: MessageSquareText,
    titre: 'Demandes d’avis',
    texte: 'Il relance vos clients satisfaits, une fois, dans les règles de Google.',
  },
  {
    icon: Lightbulb,
    titre: 'Idées de développement',
    texte: 'Chaque semaine, une idée concrète pour votre activité, jamais deux fois la même.',
  },
  {
    icon: CalendarCheck,
    titre: 'Point de la semaine',
    texte: 'Un message court le lundi : ce qui a marché et ce qui vous attend.',
  },
  {
    icon: Bot,
    titre: 'Votre style',
    texte: 'Il s’améliore à chaque correction, et vous gardez toujours le dernier mot.',
  },
]

const etapes = [
  {
    n: '01',
    titre: 'On apprend votre métier',
    texte: 'Vos prestations, votre zone, vos clients, votre façon d’écrire.',
  },
  {
    n: '02',
    titre: 'On installe votre agent',
    texte: 'Réglé sur votre entreprise, prêt à travailler dès le premier jour.',
  },
  {
    n: '03',
    titre: 'On vous accompagne',
    texte: 'Un point chaque semaine pendant 30 jours, et une réponse quand vous en avez besoin.',
  },
]

function useEnVue<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [vu, setVu] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVu(true)
          obs.disconnect()
        }
      },
      { threshold: 0.35 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  return { ref, vu }
}

function Conversation() {
  const { ref, vu } = useEnVue<HTMLDivElement>()
  const [affiches, setAffiches] = useState(0)
  const [ecrit, setEcrit] = useState(false)

  useEffect(() => {
    if (!vu) return
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduit) {
      setAffiches(echanges.length)
      return
    }
    const minuteurs: ReturnType<typeof setTimeout>[] = []
    let t = 300
    echanges.forEach((e, i) => {
      if (e.qui === 'agent') {
        minuteurs.push(setTimeout(() => setEcrit(true), t))
        t += 1300
      }
      minuteurs.push(
        setTimeout(() => {
          setEcrit(false)
          setAffiches(i + 1)
        }, t),
      )
      t += e.qui === 'vous' ? 700 : 1200
    })
    return () => minuteurs.forEach(clearTimeout)
  }, [vu])

  return (
    <div
      ref={ref}
      className="relative overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-2xl shadow-black/40 md:p-7"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -left-16 -top-16 size-56 rounded-full bg-primary/15 blur-3xl"
      />
      <div className="relative flex items-center gap-3 border-b border-border pb-4">
        <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
          <Bot className="size-5" />
        </span>
        <div>
          <p className="text-sm font-semibold">Votre agent</p>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
            en ligne
          </p>
        </div>
        <span className="ml-auto text-xs text-muted-foreground/70">Exemple</span>
      </div>

      <ul className="relative mt-5 flex min-h-[19rem] flex-col gap-3" aria-live="polite">
        {echanges.slice(0, affiches).map((e, i) => (
          <li
            key={i}
            className={`agent-bulle max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              e.qui === 'vous'
                ? 'self-end rounded-br-md bg-primary text-primary-foreground'
                : 'self-start rounded-bl-md bg-secondary text-foreground'
            }`}
          >
            {e.texte}
          </li>
        ))}
        {ecrit && (
          <li
            className="agent-bulle self-start rounded-2xl rounded-bl-md bg-secondary px-4 py-3"
            aria-label="L'agent écrit"
          >
            <span className="flex gap-1">
              <span className="agent-point size-1.5 rounded-full bg-muted-foreground" />
              <span className="agent-point size-1.5 rounded-full bg-muted-foreground [animation-delay:0.15s]" />
              <span className="agent-point size-1.5 rounded-full bg-muted-foreground [animation-delay:0.3s]" />
            </span>
          </li>
        )}
      </ul>

      <div className="relative mt-4 flex items-center gap-2 rounded-full border border-border bg-background/60 px-4 py-2.5 text-sm text-muted-foreground">
        Écrivez à votre agent…
        <Send className="ml-auto size-4 text-primary" />
      </div>
    </div>
  )
}

export function AgentsIA() {
  return (
    <section id="agents-ia" className="relative overflow-hidden px-5 py-24 md:py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute right-0 top-1/3 -z-10 h-[420px] w-[620px] rounded-full bg-primary/10 blur-[130px]"
      />
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/50 px-3 py-1 text-xs font-semibold text-primary">
              <span className="size-1.5 rounded-full bg-primary" />
              Nouveau · Agents IA
            </span>
            <h2 className="mt-4 text-balance text-3xl font-extrabold tracking-tight md:text-5xl">
              Un employé numérique, réglé sur{' '}
              <span className="text-shimmer bg-gradient-to-r from-primary via-foreground to-primary bg-clip-text text-transparent">
                votre entreprise
              </span>
            </h2>
            <p className="mt-5 max-w-xl text-pretty leading-relaxed text-muted-foreground">
              Répondre aux avis, démarcher des clients, trouver des idées pour
              grandir : votre agent s’occupe de ce qui vous prend du temps sans
              vous rapporter d’argent. Vous lui écrivez comme à un collègue, il
              prépare, vous validez.
            </p>
            <ul className="mt-7 flex flex-col gap-3 text-sm">
              {[
                'Installé et réglé pour vous, rien à configurer',
                'Rien ne part sans votre accord',
                'Accompagnement de 30 jours, un point chaque semaine',
              ].map((t) => (
                <li key={t} className="flex items-center gap-3">
                  <span className="flex size-6 items-center justify-center rounded-full bg-primary/15 text-primary">
                    <Check className="size-3.5" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
              <AnimatedButton href="/#contact" icon={<ArrowUpRight className="size-4" />}>
                Demander un devis
              </AnimatedButton>
              <span className="text-sm text-muted-foreground">Tarif sur devis, selon votre activité</span>
            </div>
          </Reveal>

          <Reveal delay={150}>
            <div className="animate-floaty">
              <Conversation />
            </div>
          </Reveal>
        </div>

        <div className="mt-24">
          <Reveal className="max-w-2xl">
            <span className="text-sm font-semibold text-primary">Ce qu’il fait pour vous</span>
            <h3 className="mt-3 text-balance text-2xl font-extrabold tracking-tight md:text-4xl">
              Des compétences écrites pour votre métier
            </h3>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {competences.map((c, i) => {
              const Icon = c.icon
              return (
                <Reveal key={c.titre} delay={i * 80}>
                  <article
                    onMouseMove={(e) => {
                      const r = e.currentTarget.getBoundingClientRect()
                      e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
                      e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
                    }}
                    className="spotlight group relative h-full overflow-hidden rounded-2xl border border-border bg-card p-6 transition-colors duration-300 hover:border-primary/40"
                  >
                    <span className="relative z-10 flex size-11 items-center justify-center rounded-xl bg-secondary text-primary transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105">
                      <Icon className="size-5" />
                    </span>
                    <h4 className="relative z-10 mt-5 text-lg font-bold">{c.titre}</h4>
                    <p className="relative z-10 mt-2 text-sm leading-relaxed text-muted-foreground">
                      {c.texte}
                    </p>
                  </article>
                </Reveal>
              )
            })}
          </div>
        </div>

        <div className="mt-24 grid gap-6 md:grid-cols-3">
          {etapes.map((e, i) => (
            <Reveal key={e.n} delay={i * 120}>
              <div className="relative h-full rounded-2xl border border-border bg-secondary/30 p-6">
                <span className="text-xs font-semibold tracking-widest text-primary">{e.n}</span>
                <h4 className="mt-3 text-lg font-bold">{e.titre}</h4>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{e.texte}</p>
                {i < etapes.length - 1 && (
                  <span
                    aria-hidden
                    className="agent-fleche absolute -right-4 top-1/2 hidden h-px w-8 bg-gradient-to-r from-primary/60 to-transparent md:block"
                  />
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
