'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * « Comment naît votre agent » : section épinglée pilotée par le défilement.
 * Pluie de chiffres binaires (canvas), ligne de balayage continue, quatre étapes qui s'allument,
 * puis l'agent apparaît dans une interface de discussion. Aucun nom de logiciel ou de messagerie.
 */

const STEPS = [
  {
    title: 'Nous récupérons votre historique',
    desc: 'Messages, avis, publications, devis : tout ce qui raconte votre façon de travailler.',
    log: ["Lecture de l'historique des messages", 'Import des avis clients', 'Analyse des publications passées'],
  },
  {
    title: 'Votre agent apprend votre métier',
    desc: 'Vos prestations, vos prix, votre ton, vos clients. Il parle comme vous.',
    log: ['Apprentissage du ton', 'Prestations et tarifs intégrés', 'Règles de validation définies'],
  },
  {
    title: 'Nous construisons votre écosystème',
    desc: 'Vos outils reliés entre eux et à votre agent : agenda, messagerie, réseaux, documents.',
    log: ['Agenda relié', 'Messagerie reliée', 'Réseaux et documents reliés'],
  },
  {
    title: 'Votre agent est prêt',
    desc: 'Vous lui parlez comme à un collaborateur, depuis une simple discussion.',
    log: ['Agent en ligne'],
  },
]

const CHAT = [
  { me: true, text: "Qu'est-ce que j'ai demain ?" },
  { me: false, text: "Trois rendez-vous. J'ai aussi préparé le devis demandé hier soir, il attend votre accord." },
  { me: true, text: 'Envoie-le.' },
  { me: false, text: "C'est envoyé. Je relance jeudi s'il n'y a pas de réponse." },
]

function useReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(m.matches)
    const on = () => setReduced(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return reduced
}

export function AgentBuild() {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const progressRef = useRef(0)
  const [progress, setProgress] = useState(0)
  const reduced = useReducedMotion()

  // Avancement du défilement dans la section (0 → 1)
  useEffect(() => {
    if (reduced) {
      setProgress(1)
      return
    }
    let frame = 0
    const update = () => {
      frame = 0
      const el = sectionRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const total = el.offsetHeight - window.innerHeight
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0
      progressRef.current = p
      setProgress(p)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [reduced])

  // Pluie de chiffres binaires + ligne de balayage
  useEffect(() => {
    if (reduced) return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let raf = 0
    let running = false
    let cols: number[] = []
    const FS = 14
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const { width, height } = canvas.getBoundingClientRect()
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Array.from({ length: Math.ceil(width / FS) }, () => Math.random() * -40)
    }
    const draw = (t: number) => {
      const { width, height } = canvas.getBoundingClientRect()
      const p = progressRef.current
      // traîne : on efface partiellement pour laisser un sillage
      ctx.fillStyle = 'rgba(20, 22, 27, 0.22)'
      ctx.fillRect(0, 0, width, height)
      ctx.font = `600 ${FS}px ui-monospace, SFMono-Regular, Menlo, monospace`
      const speed = 0.55 + p * 1.6 // plus on avance, plus ça « code » vite
      const density = 0.35 + p * 0.65
      for (let i = 0; i < cols.length; i++) {
        if (Math.random() > density) continue
        const y = cols[i] * FS
        const bright = Math.random() < 0.08
        ctx.fillStyle = bright ? 'rgba(170, 210, 255, 0.95)' : `rgba(75, 151, 243, ${0.25 + Math.random() * 0.45})`
        ctx.fillText(Math.random() < 0.5 ? '0' : '1', i * FS, y)
        cols[i] += speed
        if (y > height && Math.random() > 0.97) cols[i] = Math.random() * -10
      }
      // ligne de balayage continue, de gauche à droite puis retour
      const x = ((Math.sin(t / 900) + 1) / 2) * width
      const grad = ctx.createLinearGradient(x - 60, 0, x + 60, 0)
      grad.addColorStop(0, 'rgba(75,151,243,0)')
      grad.addColorStop(0.5, 'rgba(75,151,243,0.18)')
      grad.addColorStop(1, 'rgba(75,151,243,0)')
      ctx.fillStyle = grad
      ctx.fillRect(x - 60, 0, 120, height)
      ctx.fillStyle = 'rgba(160, 205, 255, 0.9)'
      ctx.fillRect(x - 1, 0, 2, height)
      raf = requestAnimationFrame(draw)
    }
    const start = () => {
      if (running) return
      running = true
      raf = requestAnimationFrame(draw)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }
    resize()
    window.addEventListener('resize', resize)
    // n'anime que lorsque la section est à l'écran
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()))
    if (sectionRef.current) io.observe(sectionRef.current)
    return () => {
      stop()
      io.disconnect()
      window.removeEventListener('resize', resize)
    }
  }, [reduced])

  const stepFloat = progress * STEPS.length
  const active = Math.min(STEPS.length - 1, Math.floor(stepFloat))
  const ready = reduced || progress > 0.8
  const pct = Math.round(Math.min(1, progress / 0.8) * 100)

  return (
    <section
      ref={sectionRef}
      aria-labelledby="agent-build-title"
      className={cn('relative px-5', reduced ? 'py-24' : 'h-[380vh]')}
    >
      <div className={cn('mx-auto max-w-6xl', !reduced && 'sticky top-0 flex h-svh flex-col justify-center py-20')}>
        <div className="grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          {/* Étapes */}
          <div>
            <h2 id="agent-build-title" className="text-balance text-3xl font-extrabold tracking-tight md:text-5xl">
              Comment naît votre agent
            </h2>
            <p className="mt-3 max-w-md text-muted-foreground max-lg:hidden">
              Chaque agent est construit à partir de vos propres données. Il ne ressemble à aucun autre.
            </p>
            <ol className="mt-6 lg:mt-10">
              {STEPS.map((s, i) => {
                const state = reduced || i < active || ready ? 'done' : i === active ? 'now' : 'todo'
                return (
                  <li
                    key={s.title}
                    className={cn(
                      'grid grid-cols-[28px_1fr] gap-3 border-l py-2.5 pl-4 transition-colors duration-500 lg:py-4',
                      state === 'todo' ? 'border-border' : 'border-primary',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 flex size-6 items-center justify-center rounded-full text-xs font-bold transition-colors duration-500',
                        state === 'done' && 'bg-primary text-primary-foreground',
                        state === 'now' && 'bg-primary/20 text-primary ring-1 ring-primary',
                        state === 'todo' && 'bg-secondary text-muted-foreground',
                      )}
                    >
                      {state === 'done' ? '✓' : i + 1}
                    </span>
                    <div className={cn('transition-opacity duration-500', state === 'todo' ? 'opacity-45' : 'opacity-100')}>
                      <h3 className="font-bold leading-snug md:text-lg">{s.title}</h3>
                      <p
                        className={cn(
                          'text-sm leading-relaxed text-muted-foreground md:text-[15px]',
                          state === 'now' || reduced ? 'mt-1 block' : 'max-lg:hidden lg:mt-1',
                        )}
                      >
                        {s.desc}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>

          {/* Console de construction puis discussion */}
          <div className="relative h-[46svh] min-h-[320px] overflow-hidden rounded-3xl border border-border bg-[#14161b] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)] lg:h-[520px]">
            {!reduced && <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full" />}

            {/* journal technique superposé */}
            <div
              className={cn(
                'absolute inset-x-0 bottom-0 p-5 transition-opacity duration-700',
                ready ? 'opacity-0' : 'opacity-100',
              )}
              aria-hidden={ready}
            >
              <div className="rounded-2xl border border-white/10 bg-[#14161b]/85 p-4 font-mono text-[13px] backdrop-blur-sm">
                <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                  <span>Construction de votre agent</span>
                  <span className="tabular-nums text-primary">{pct} %</span>
                </div>
                <div className="mb-3 h-1 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-primary transition-[width] duration-200" style={{ width: `${pct}%` }} />
                </div>
                <ul className="space-y-1">
                  {STEPS.slice(0, active + 1)
                    .flatMap((s) => s.log)
                    .slice(-4)
                    .map((line) => (
                      <li key={line} className="flex items-center gap-2 text-foreground/85">
                        <span className="text-emerald-400">›</span>
                        {line}
                      </li>
                    ))}
                </ul>
              </div>
            </div>

            {/* l'agent prend vie : interface de discussion */}
            <div
              className={cn(
                'absolute inset-0 flex flex-col bg-[#14161b]/92 p-5 backdrop-blur-md transition-all duration-700',
                ready ? 'opacity-100' : 'pointer-events-none translate-y-4 opacity-0',
              )}
              aria-hidden={!ready}
            >
              <div className="flex items-center gap-3 border-b border-white/10 pb-3">
                <span className="relative flex size-9 items-center justify-center rounded-full bg-primary font-extrabold text-primary-foreground">
                  A
                  <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-[#14161b] bg-emerald-400" />
                </span>
                <div>
                  <p className="text-sm font-bold">Votre agent</p>
                  <p className="text-xs text-emerald-400">En ligne</p>
                </div>
              </div>
              <div className="flex flex-1 flex-col justify-end gap-2.5 py-4">
                {CHAT.map((m, i) => (
                  <p
                    key={i}
                    className={cn(
                      'max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[14px] leading-snug transition-all duration-500',
                      m.me ? 'self-end rounded-br-md bg-primary text-primary-foreground' : 'self-start rounded-bl-md bg-white/[0.07]',
                      ready ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0',
                    )}
                    style={{ transitionDelay: ready ? `${200 + i * 450}ms` : '0ms' }}
                  >
                    {m.text}
                  </p>
                ))}
              </div>
              <div className="flex h-11 items-center rounded-full border border-white/10 px-4 text-sm text-muted-foreground">
                Écrire à votre agent…
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
