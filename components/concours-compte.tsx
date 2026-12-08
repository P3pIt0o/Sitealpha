'use client'

import { useEffect, useState } from 'react'

// Fin des participations : 24 décembre 2026 à 23 h 59 (heure de Genève et de Paris).
const FIN = Date.parse('2026-12-24T23:59:59+01:00')

function reste(now: number) {
  const s = Math.max(0, Math.floor((FIN - now) / 1000))
  return [
    [Math.floor(s / 86400), 'jours'],
    [Math.floor((s % 86400) / 3600), 'heures'],
    [Math.floor((s % 3600) / 60), 'minutes'],
    [s % 60, 'secondes'],
  ] as const
}

export function ConcoursCompte() {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    setNow(Date.now())
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  if (now !== null && now > FIN)
    return <p className="text-lg font-bold">Les participations sont closes. Gagnant révélé le 25 décembre.</p>
  const r = reste(now ?? FIN - 1)
  return (
    <div className="flex gap-2 sm:gap-3" role="timer" aria-label={`Fin du concours dans ${r[0][0]} jours et ${r[1][0]} heures`}>
      {r.map(([v, l]) => (
        <div key={l} className="flex min-w-[68px] flex-col items-center rounded-2xl border border-border bg-card px-3 py-3 sm:min-w-[84px]">
          <span key={v} className="noel-tic text-3xl font-extrabold tabular-nums sm:text-4xl">{String(v).padStart(2, '0')}</span>
          <span className="mt-0.5 text-xs font-semibold text-muted-foreground">{l}</span>
        </div>
      ))}
    </div>
  )
}
