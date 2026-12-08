import { ArrowRight, BarChart3, FileText, PenLine, RefreshCcw, type LucideIcon } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { agentCapabilities, agentDay, agentSteps, type AgentCapability } from '@/content/agents'
import { cn } from '@/lib/utils'
import { CapaciteVisuel } from '@/components/capacite-visuel'

const ICONS: Record<AgentCapability['key'], LucideIcon> = {
  content: PenLine,
  clients: RefreshCcw,
  admin: FileText,
  report: BarChart3,
}

/** Journal d'une journée type d'agent (exemple, pas un vrai client). */
export function AgentLog({ className }: { className?: string }) {
  return (
    <div
      aria-label="Exemple de journée d'un agent IA"
      className={cn(
        'rounded-3xl border border-border bg-gradient-to-b from-card to-background p-5 pb-2 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)] sm:p-6 sm:pb-2',
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-border pb-3.5">
        <span className="text-[15px] font-bold">Journal de votre agent</span>
        <span className="text-xs text-muted-foreground">Exemple de journée</span>
      </div>
      <ul>
        {agentDay.map((row, i) => (
          <li
            key={row.time}
            className="agent-row grid grid-cols-[48px_1fr_auto] items-start gap-3 border-b border-border py-3.5 last:border-b-0 sm:grid-cols-[54px_1fr_auto] sm:gap-3.5"
            style={{ animationDelay: `${0.2 + i * 0.35}s` }}
          >
            <span className="pt-0.5 text-[13px] font-bold tabular-nums text-primary">{row.time}</span>
            <span className="text-[15px] leading-snug">
              {row.what}
              <span className="mt-0.5 block text-[13px] text-muted-foreground">{row.detail}</span>
            </span>
            <span
              className={cn(
                'whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold',
                row.status === 'done' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-primary/15 text-primary',
              )}
            >
              {row.status === 'done' ? 'Fait' : 'À valider'}
            </span>
          </li>
        ))}
      </ul>
      <p className="py-3 text-xs text-muted-foreground">
        Chaque agent est construit pour une entreprise. Il n&apos;agit jamais sans votre accord sur ce qui compte.
      </p>
    </div>
  )
}

export function AgentCapabilities() {
  return (
    <div className="grid border-t border-border sm:grid-cols-2 lg:grid-cols-4">
      {agentCapabilities.map((c, i) => {
        const Icon = ICONS[c.key]
        return (
          <Reveal
            key={c.key}
            delay={i * 80}
            className={cn('py-7 sm:pr-6', i > 0 && 'border-t border-border sm:border-t-0', i > 0 && 'lg:border-l lg:pl-6')}
          >
            <div data-fil="zig" />
            <CapaciteVisuel k={c.key} />
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Icon className="size-5" aria-hidden />
            </span>
            <h3 data-decode="" className="mt-4 text-lg font-bold">{c.title}</h3>
            <p data-decode="" className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{c.desc}</p>
          </Reveal>
        )
      })}
    </div>
  )
}

export function AgentSteps() {
  return (
    <ol>
      {agentSteps.map((s, i) => (
        <li key={s.title} className="grid grid-cols-[44px_1fr] gap-4 border-b border-border py-5 first:pt-0">
          <span data-fil="anneau" className="flex size-8 items-center justify-center rounded-full border border-border text-sm font-bold text-primary">
            {i + 1}
          </span>
          <div>
            <h3 data-decode="" className="font-bold">{s.title}</h3>
            <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{s.desc}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

/** Section « Agents IA » de l'accueil. */
export function Agents() {
  return (
    <section id="agents" aria-labelledby="agents-title" className="relative overflow-hidden px-5 pb-24 pt-12 md:pb-32 md:pt-20">
      {/* halo adouci : il démarre bien sous le haut de la section, pour ne pas laisser de cassure avec le haut de page */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-48 top-[280px] -z-10 h-[420px] w-[560px] rounded-full bg-primary/10 blur-[120px]"
      />
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/50 px-4 py-1.5 text-sm text-muted-foreground">
              <span className="agent-dot size-2 rounded-full bg-emerald-400" aria-hidden />
              Agents IA sur mesure
            </span>
            <h2
              id="agents-title"
              className="mt-5 text-balance text-4xl font-extrabold leading-[1.05] tracking-tight md:text-5xl lg:text-[3.4rem]"
            >
              Un agent IA qui s&apos;occupe du répétitif. Vous gardez la main sur le reste.
            </h2>
            <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
              Nous concevons des agents IA sur mesure pour les entreprises de Genève, de Suisse romande et de France. Ils
              publient vos contenus, relancent vos clients, préparent vos devis et vous font un point chaque semaine.
              Vous validez, ils exécutent.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                data-fil="bouton"
                href="/agents-ia"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-[15px] font-bold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Découvrir les agents IA
                <ArrowRight className="size-4" aria-hidden />
              </a>
              <a
                data-fil="bouton"
                href="/rendez-vous?besoin=agent"
                className="inline-flex h-12 items-center justify-center rounded-full border border-border px-6 text-[15px] font-bold transition-colors hover:bg-secondary"
              >
                Parler de mon agent
              </a>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <AgentLog />
          </Reveal>
        </div>

        <div className="mt-20 md:mt-24">
          <AgentCapabilities />
        </div>

        <div className="mt-16 grid items-start gap-12 md:mt-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <Reveal className="border-l-[3px] border-primary py-1 pl-6">
            <p className="text-xl font-semibold leading-snug tracking-tight md:text-2xl">
              Nos propres agents tournent tous les jours : ils gèrent nos publications, suivent nos statistiques et
              développent nos logiciels.
            </p>
            <p className="mt-4 text-sm text-muted-foreground">Nous vous installons la même chose, adaptée à votre métier.</p>
          </Reveal>
          <Reveal delay={100}>
            <AgentSteps />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
