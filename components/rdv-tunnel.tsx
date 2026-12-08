'use client'

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, CalendarPlus, Check, Clock, Video } from 'lucide-react'
import { cn } from '@/lib/utils'

type Creneau = { iso: string; heure: string; libre: boolean }
type Jour = { cle: string; titre: string; creneaux: Creneau[] }

const BESOINS = ['Un agent IA', 'Un site internet', 'Les deux', 'Je ne sais pas encore']
const SECTEURS = ['Artisan ou bâtiment', 'Commerce', 'Services aux entreprises', 'Santé ou bien-être', 'Restauration ou hôtellerie', 'Autre']
const TAILLES = ['Seul', '2 à 10 personnes', '11 à 50 personnes', 'Plus de 50']
const ETAPES = ['Votre besoin', 'Votre entreprise', 'Votre créneau', 'Vos coordonnées']

const TZ = 'Europe/Zurich'
const libelle = (iso: string) =>
  new Intl.DateTimeFormat('fr-CH', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
    .format(new Date(iso))
    .replace(':', ' h ')

function fichierAgenda(iso: string) {
  const d = new Date(iso)
  const f = (x: Date) => x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sitealpha//RDV//FR', 'BEGIN:VEVENT',
    `UID:${f(d)}@sitealpha.ch`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(d)}`, `DTEND:${f(new Date(d.getTime() + 30 * 60000))}`,
    'SUMMARY:Appel avec Clément Roig (Sitealpha)', 'DESCRIPTION:Appel de 30 minutes. Clément vous appelle au numéro indiqué.',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
  return URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
}

function Choix({ options, valeur, onChoix }: { options: string[]; valeur: string; onChoix: (v: string) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onChoix(o)}
          className={cn(
            'flex min-h-14 items-center justify-between rounded-2xl border px-5 text-left text-[15px] font-semibold transition-colors',
            valeur === o ? 'border-primary bg-primary/10 text-foreground' : 'border-border bg-card hover:border-primary/60',
          )}
        >
          {o}
          {valeur === o && <Check className="size-4 text-primary" aria-hidden />}
        </button>
      ))}
    </div>
  )
}

function Champ({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-muted-foreground">{label}</label>
      {children}
    </div>
  )
}
const champ = 'h-12 rounded-xl border border-border bg-background px-4 text-[15px] outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary'

export function RdvTunnel({ besoinInitial }: { besoinInitial?: string }) {
  const [etape, setEtape] = useState(besoinInitial ? 1 : 0)
  const [besoin, setBesoin] = useState(besoinInitial ?? '')
  const [secteur, setSecteur] = useState('')
  const [taille, setTaille] = useState('')
  const [jours, setJours] = useState<Jour[] | null>(null)
  const [jour, setJour] = useState('')
  const [creneau, setCreneau] = useState('')
  const [form, setForm] = useState({ nom: '', entreprise: '', email: '', telephone: '', message: '', site: '' })
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState('')
  const [fini, setFini] = useState(false)

  const charger = () =>
    fetch('/api/rendez-vous', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { jours: Jour[] }) => {
        setJours(d.jours)
        setJour((j) => j || d.jours.find((x) => x.creneaux.some((c) => c.libre))?.cle || '')
      })
      .catch(() => setJours([]))
  useEffect(() => {
    charger()
  }, [])

  const jourActif = useMemo(() => jours?.find((j) => j.cle === jour), [jours, jour])

  async function reserver(e: FormEvent) {
    e.preventDefault()
    setEnvoi(true)
    setErreur('')
    try {
      const r = await fetch('/api/rendez-vous', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, besoin, secteur, taille, creneau }),
      })
      const d = await r.json()
      if (!r.ok) {
        setErreur(d.erreur ?? 'La réservation n’a pas abouti. Réessayez dans un instant.')
        if (r.status === 409) {
          setCreneau('')
          setEtape(2)
          charger()
        }
        return
      }
      setFini(true)
    } catch {
      setErreur('La connexion a échoué. Vérifiez votre réseau et réessayez.')
    } finally {
      setEnvoi(false)
    }
  }

  if (fini)
    return (
      <div className="mx-auto max-w-xl text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-7" aria-hidden />
        </span>
        <h1 className="mt-6 text-balance text-3xl font-extrabold tracking-tight md:text-4xl">C’est réservé.</h1>
        <p className="mt-4 text-pretty text-muted-foreground">
          Rendez-vous <b className="text-foreground">{libelle(creneau)}</b>. Je vous appelle
          {form.telephone ? ` au ${form.telephone}` : ''} à l’heure prévue. Pour toute question : 079 348 74 77.
        </p>
        <a
          href={fichierAgenda(creneau)}
          download="rendez-vous-sitealpha.ics"
          className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-[15px] font-bold text-primary-foreground"
        >
          <CalendarPlus className="size-4" aria-hidden />
          Ajouter à mon agenda
        </a>
      </div>
    )

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-10">
        <p className="text-sm font-semibold text-primary">Appel de 30 minutes, gratuit et sans engagement</p>
        <h1 className="mt-3 text-balance text-3xl font-extrabold tracking-tight md:text-5xl">Réservons votre appel</h1>
        {besoin.includes('Noël') && (
          <p className="mt-4 inline-flex rounded-full bg-[#d52b1e] px-4 py-1.5 text-sm font-bold text-white">
            Offre de Noël : 1 490 € au lieu de 2 500 €, jusqu’au 31 décembre
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-2"><Clock className="size-4" aria-hidden /> 30 minutes</span>
          <span className="inline-flex items-center gap-2"><Video className="size-4" aria-hidden /> Par téléphone ou en visio</span>
        </div>
      </div>

      <ol className="mb-8 grid grid-cols-4 gap-2" aria-label="Étapes">
        {ETAPES.map((t, i) => (
          <li key={t} className="flex flex-col gap-2">
            <span className={cn('h-1 rounded-full transition-colors', i <= etape ? 'bg-primary' : 'bg-border')} />
            <span className={cn('text-xs font-semibold max-sm:hidden', i === etape ? 'text-foreground' : 'text-muted-foreground')}>{t}</span>
          </li>
        ))}
      </ol>

      <div className="rounded-3xl border border-border bg-card p-6 md:p-10">
        {etape === 0 && (
          <>
            <h2 className="mb-6 text-xl font-bold md:text-2xl">De quoi aimeriez-vous parler ?</h2>
            <Choix options={BESOINS} valeur={besoin} onChoix={(v) => { setBesoin(v); setEtape(1) }} />
          </>
        )}

        {etape === 1 && (
          <>
            <h2 className="mb-6 text-xl font-bold md:text-2xl">Votre activité</h2>
            <Choix options={SECTEURS} valeur={secteur} onChoix={setSecteur} />
            <h3 className="mb-4 mt-8 text-base font-bold">Votre équipe</h3>
            <Choix options={TAILLES} valeur={taille} onChoix={(v) => { setTaille(v); if (secteur) setEtape(2) }} />
          </>
        )}

        {etape === 2 && (
          <>
            <h2 className="mb-2 text-xl font-bold md:text-2xl">Choisissez votre créneau</h2>
            <p className="mb-6 text-sm text-muted-foreground">Heure de Genève et de Paris.</p>
            {jours === null ? (
              <p className="text-muted-foreground">Chargement des disponibilités…</p>
            ) : jours.length === 0 ? (
              <p className="text-muted-foreground">L’agenda n’est pas disponible pour le moment. Appelez-moi au 079 348 74 77.</p>
            ) : (
              <>
                <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2" role="tablist" aria-label="Jours">
                  {jours.map((j) => {
                    const libres = j.creneaux.filter((c) => c.libre).length
                    const [js, num, mois] = j.titre.split(' ')
                    return (
                      <button
                        key={j.cle}
                        type="button"
                        role="tab"
                        aria-selected={jour === j.cle}
                        disabled={!libres}
                        onClick={() => { setJour(j.cle); setCreneau('') }}
                        className={cn(
                          'flex min-w-[84px] flex-col items-center rounded-2xl border px-3 py-3 transition-colors disabled:opacity-35',
                          jour === j.cle ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/60',
                        )}
                      >
                        <span className="text-xs capitalize text-muted-foreground">{js?.slice(0, 3)}.</span>
                        <span className="text-xl font-extrabold">{num}</span>
                        <span className="text-xs text-muted-foreground">{mois?.slice(0, 4)}</span>
                        <span className="mt-1 text-[11px] font-semibold text-primary">{libres ? `${libres} libre${libres > 1 ? 's' : ''}` : 'Complet'}</span>
                      </button>
                    )
                  })}
                </div>
                {jourActif && (
                  <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {jourActif.creneaux.map((c) => (
                      <button
                        key={c.iso}
                        type="button"
                        disabled={!c.libre}
                        onClick={() => { setCreneau(c.iso); setErreur(''); setEtape(3) }}
                        className={cn(
                          'h-12 rounded-xl border text-[15px] font-semibold transition-colors',
                          !c.libre && 'cursor-not-allowed border-transparent bg-secondary/40 text-muted-foreground/50 line-through',
                          c.libre && (creneau === c.iso ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-primary'),
                        )}
                        aria-label={c.libre ? `Réserver ${c.heure}` : `${c.heure}, déjà pris`}
                      >
                        {c.heure}
                      </button>
                    ))}
                  </div>
                )}
                {erreur && <p className="mt-4 text-sm font-semibold text-amber-300">{erreur}</p>}
              </>
            )}
          </>
        )}

        {etape === 3 && (
          <form onSubmit={reserver} className="flex flex-col gap-4">
            <div className="mb-2 rounded-2xl border border-primary/40 bg-primary/10 px-5 py-4 text-[15px]">
              <span className="text-muted-foreground">Votre appel : </span>
              <b className="first-letter:uppercase">{libelle(creneau)}</b>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Champ id="nom" label="Nom et prénom">
                <input id="nom" required autoComplete="name" className={champ} value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
              </Champ>
              <Champ id="entreprise" label="Entreprise">
                <input id="entreprise" autoComplete="organization" className={champ} value={form.entreprise} onChange={(e) => setForm({ ...form, entreprise: e.target.value })} />
              </Champ>
              <Champ id="email" label="E-mail">
                <input id="email" type="email" required autoComplete="email" className={champ} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </Champ>
              <Champ id="telephone" label="Téléphone (pour que je vous appelle)">
                <input id="telephone" type="tel" required autoComplete="tel" className={champ} value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} />
              </Champ>
            </div>
            <Champ id="message" label="Ce que vous aimeriez ne plus faire vous-même (facultatif)">
              <textarea id="message" rows={3} className={cn(champ, 'h-auto resize-none py-3')} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </Champ>
            <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={form.site} onChange={(e) => setForm({ ...form, site: e.target.value })} />
            {erreur && <p className="text-sm font-semibold text-amber-300">{erreur}</p>}
            <button
              type="submit"
              disabled={envoi}
              className="mt-2 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-[15px] font-bold text-primary-foreground disabled:opacity-60"
            >
              {envoi ? 'Réservation…' : 'Confirmer mon appel'}
              {!envoi && <ArrowRight className="size-4" aria-hidden />}
            </button>
          </form>
        )}

        {etape > 0 && (
          <div className="mt-8 flex items-center justify-between border-t border-border pt-6">
            <button type="button" onClick={() => setEtape(etape - 1)} className="inline-flex h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
              <ArrowLeft className="size-4" aria-hidden /> Retour
            </button>
            {etape === 1 && (
              <button
                type="button"
                disabled={!secteur || !taille}
                onClick={() => setEtape(2)}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground disabled:opacity-40"
              >
                Continuer <ArrowRight className="size-4" aria-hidden />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
