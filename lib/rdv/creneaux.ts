// Créneaux d'appel de 30 minutes, heure de Genève (Europe/Zurich).
export const TZ = 'Europe/Zurich'
export const HEURES = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30']
const JOURS_AFFICHES = 12
const DELAI_MIN_MS = 3 * 3600_000

function decalageMin(d: Date): number {
  const v = new Intl.DateTimeFormat('en-US', { timeZone: TZ, timeZoneName: 'longOffset' })
    .formatToParts(d)
    .find((p) => p.type === 'timeZoneName')?.value ?? 'GMT'
  const m = v.match(/([+-])(\d{2}):?(\d{2})?/)
  return m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0)) : 0
}

function heureGeneve(y: number, mo: number, d: number, h: number, mi: number): Date {
  const approx = Date.UTC(y, mo - 1, d, h, mi)
  return new Date(approx - decalageMin(new Date(approx)) * 60_000)
}

function dateGeneve(d: Date) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short' })
      .formatToParts(d)
      .map((x) => [x.type, x.value]),
  )
  return { y: Number(p.year), m: Number(p.month), d: Number(p.day), wd: p.weekday as string }
}

export type Jour = { cle: string; titre: string; creneaux: { iso: string; heure: string; libre: boolean }[] }

// Tous les créneaux proposables (jours ouvrés à venir), sans tenir compte des occupations.
export function creneauxPossibles(maintenant = new Date()): { cle: string; titre: string; iso: string; heure: string }[] {
  const out: { cle: string; titre: string; iso: string; heure: string }[] = []
  const base = dateGeneve(maintenant)
  let jours = 0
  for (let i = 0; jours < JOURS_AFFICHES && i < 30; i++) {
    const midi = new Date(Date.UTC(base.y, base.m - 1, base.d + i, 12))
    const g = dateGeneve(midi)
    if (g.wd === 'Sat' || g.wd === 'Sun') continue
    const cle = `${g.y}-${String(g.m).padStart(2, '0')}-${String(g.d).padStart(2, '0')}`
    const titre = new Intl.DateTimeFormat('fr-CH', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' }).format(midi)
    let compte = 0
    for (const h of HEURES) {
      const [hh, mm] = h.split(':').map(Number)
      const t = heureGeneve(g.y, g.m, g.d, hh, mm)
      if (t.getTime() - maintenant.getTime() < DELAI_MIN_MS) continue
      out.push({ cle, titre, iso: t.toISOString(), heure: h.replace(/^0/, '').replace(':', ' h ').replace(' h 00', ' h') })
      compte++
    }
    if (compte) jours++
  }
  return out
}

export function regrouper(possibles: ReturnType<typeof creneauxPossibles>, pris: Set<string>): Jour[] {
  const jours: Jour[] = []
  for (const c of possibles) {
    let j = jours[jours.length - 1]
    if (!j || j.cle !== c.cle) jours.push((j = { cle: c.cle, titre: c.titre, creneaux: [] }))
    j.creneaux.push({ iso: c.iso, heure: c.heure, libre: !pris.has(c.iso) })
  }
  return jours
}

export function libelleCreneau(iso: string): string {
  return new Intl.DateTimeFormat('fr-CH', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
    .format(new Date(iso))
    .replace(':', ' h ')
}
