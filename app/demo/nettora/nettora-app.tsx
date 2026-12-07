'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Activite, Email, Etat, Produit, Prospect } from '@/lib/nettora/data'

type Vue = 'jour' | 'prospects' | 'emails' | 'catalogue'
// Filtre secondaire de la liste, ouvert depuis un chiffre de l'accueil ou un produit du catalogue.
type Critere = { type: 'tel' } | { type: 'mail' } | { type: 'produit'; ref: string } | null

const STATUTS = ['à relancer', 'à contacter', 'contacté', 'rendez-vous', 'client', 'sans suite'] as const
const STATUT_CLASSE: Record<string, string> = {
  'à contacter': 's-new',
  'à relancer': 's-hot',
  contacté: 's-wait',
  'rendez-vous': 's-meet',
  client: 's-ok',
  'sans suite': 's-off',
}
const TYPE_LIBELLE: Record<string, string> = {
  recherche: 'Fiche créée',
  email_envoye: 'E-mail envoyé',
  email_recu: 'Réponse reçue',
  relance: 'Relance',
  note: 'Note',
  statut: 'Statut modifié',
  debrief: 'Débrief',
}
// Les raccourcis remplissent le champ : le commercial ajuste la zone ou le métier avant d'envoyer.
const RACCOURCIS = [
  ['Trouver des prospects', 'Trouve 10 laveries à démarcher autour de Lyon'],
  ['Préparer des e-mails', 'Prépare les e-mails des prospects qui ont une adresse publique, je les relirai avant envoi'],
  ['Faire le point', 'Fais-moi le point : ce qui a été fait, les entreprises à appeler en premier et les prochaines actions'],
]
const FUSEAU = 'Europe/Paris'

// La base renvoie « 2026-12-07 17:20:37.603217+00 », que Safari sur iPhone ne lit pas tel quel.
function date(iso: string) {
  return new Date(iso.replace(' ', 'T').replace(/(\.\d{3})\d+/, '$1').replace(/([+-]\d\d)$/, '$1:00'))
}

function depuis(iso: string, maintenant: number) {
  const s = Math.max(0, Math.round((maintenant - date(iso).getTime()) / 1000))
  if (s < 50) return "à l'instant"
  const m = Math.round(s / 60)
  if (m < 60) return `il y a ${m} min`
  const h = Math.round(m / 60)
  if (h < 24) return `il y a ${h} h`
  const j = Math.round(h / 24)
  return j === 1 ? 'hier' : `il y a ${j} jours`
}

// « aujourd'hui », « demain », « mer. 9 déc. », « en retard de 2 jours »
function echeance(d: string | null) {
  if (!d) return 'à planifier'
  const jour = new Date(d.slice(0, 10) + 'T12:00:00Z')
  const auj = new Date(new Intl.DateTimeFormat('en-CA', { timeZone: FUSEAU }).format(new Date()) + 'T12:00:00Z')
  const n = Math.round((jour.getTime() - auj.getTime()) / 86400000)
  if (n === 0) return "aujourd'hui"
  if (n === 1) return 'demain'
  if (n === -1) return 'en retard d’un jour'
  if (n < 0) return `en retard de ${-n} jours`
  return jour.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
}

const tel = (t: string) => `tel:${t.replace(/[^\d+]/g, '')}`
const estUrl = (s: string) => /^https?:\/\//.test(s)
const domaine = (s: string) => s.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]
const majuscule = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`
const RECENT_MS = 30 * 60 * 1000
const rang = (s: string) => { const i = (STATUTS as readonly string[]).indexOf(s); return i < 0 ? STATUTS.length : i }
const parPriorite = (a: Prospect, b: Prospect) =>
  rang(a.statut) - rang(b.statut) || (a.prochaine_action ?? '9999').localeCompare(b.prochaine_action ?? '9999')

// Un message n'est montré « envoyé » que si rien dans la base ne dit le contraire :
// adresse manquante, ou note de l'agent demandant une relecture.
function aRelire(e: Email, activites: Activite[]) {
  if (e.sens === 'sortant' && e.statut === 'brouillon') return true
  if (e.sens !== 'sortant') return false
  if (e.statut !== 'envoyé' || !e.destinataire?.includes('@')) return true
  return activites.some((a) => a.prospect_id === e.prospect_id && a.type === 'note' &&
    date(a.cree_le).getTime() >= date(e.cree_le).getTime() - 60000 && /à relire|non envoyé/i.test(a.resume))
}

// Actions utiles à montrer : sans l'écho des demandes, et sans « envoyé » pour un brouillon.
function faits(activites: Activite[], emails: Email[]) {
  const brouillons = new Set(emails.filter((e) => aRelire(e, activites)).map((e) => e.prospect_id))
  return activites
    .filter((a) => !a.resume?.startsWith('Demande reçue'))
    .filter((a) => !(a.type === 'note' && brouillons.has(a.prospect_id) && /à relire|non envoyé/i.test(a.resume)))
    .map((a) => ({
      ...a,
      libelle: a.type === 'email_envoye' && brouillons.has(a.prospect_id) ? 'E-mail rédigé, à relire' : TYPE_LIBELLE[a.type] ?? a.type,
      detail: a.resume?.replace(/^Fiche créée\s*:\s*/, ''),
    }))
}

function Statut({ s }: { s: string }) {
  return <span className={`nt-statut ${STATUT_CLASSE[s] ?? 's-off'}`}>{majuscule(s)}</span>
}

function IconeTel() {
  return <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1Z" fill="currentColor" /></svg>
}

export function NettoraApp({ initial }: { initial: Etat }) {
  const [etat, setEtat] = useState<Etat>(initial)
  const [vue, setVue] = useState<Vue>('jour')
  const [selId, setSelId] = useState<number | null>(null)
  const [emailId, setEmailId] = useState<number | null>(null)
  const [filtre, setFiltre] = useState<string>('tous')
  const [critere, setCritere] = useState<Critere>(null)
  const [recherche, setRecherche] = useState('')
  const [agentOuvert, setAgentOuvert] = useState(false)
  const [maintenant, setMaintenant] = useState(() => Date.now())
  const [hors, setHors] = useState(false)
  const principal = useRef<HTMLElement>(null)

  const rafraichir = useCallback(async () => {
    try {
      const r = await fetch('/api/nettora/etat', { cache: 'no-store' })
      if (!r.ok) throw new Error()
      const data = (await r.json()) as Etat
      setEtat(data)
      setHors(false)
    } catch {
      setHors(true)
    }
    setMaintenant(Date.now())
  }, [])

  useEffect(() => {
    const t = setInterval(rafraichir, 4000)
    return () => clearInterval(t)
  }, [rafraichir])

  useEffect(() => { principal.current?.scrollTo({ top: 0 }) }, [vue])

  const { prospects, emails, activites } = etat
  const sel = prospects.find((p) => p.id === selId) ?? null
  const produitsParRef = useMemo(() => new Map(etat.produits.map((p) => [p.ref, p])), [etat.produits])
  const nomsProduits = (refs: string[]) => (refs ?? []).map((r) => produitsParRef.get(r)?.nom ?? r).join(', ')

  const aAppeler = prospects
    .filter((p) => (p.statut === 'à relancer' || p.statut === 'à contacter') && p.telephone)
    .sort(parPriorite)
  const [premier, ...suivants] = aAppeler
  const brouillons = emails.filter((e) => aRelire(e, activites)).length
  const reponses = emails.filter((e) => e.sens === 'entrant').length
  const rdv = prospects.filter((p) => p.statut === 'rendez-vous').length

  const demanderAgent = useRef<(t: string) => void>(() => {})
  const demander = (t: string) => { demanderAgent.current(t); setAgentOuvert(true) }

  const aller = (v: Vue) => { setVue(v); setSelId(null); setEmailId(null); setFiltre('tous'); setCritere(null); setRecherche('') }
  const voirProspects = (c: Critere) => { aller('prospects'); setCritere(c) }

  const base = prospects.filter((p) => {
    if (critere?.type === 'tel' && !p.telephone) return false
    if (critere?.type === 'mail' && !p.contact_email) return false
    if (critere?.type === 'produit' && !p.produits_conseilles?.includes(critere.ref)) return false
    if (!recherche) return true
    const q = recherche.toLowerCase()
    return [p.entreprise, p.ville, p.secteur].some((x) => x?.toLowerCase().includes(q))
  })
  const liste = base.filter((p) => filtre === 'tous' || p.statut === filtre).sort(parPriorite)

  const chiffres: { n: number; libelle: string; ouvrir: () => void; fort?: boolean }[] = [
    { n: prospects.length, libelle: prospects.length > 1 ? 'entreprises trouvées' : 'entreprise trouvée', ouvrir: () => voirProspects(null) },
    { n: prospects.filter((p) => p.telephone).length, libelle: 'avec un numéro', ouvrir: () => voirProspects({ type: 'tel' }) },
    brouillons > 0
      ? { n: brouillons, libelle: brouillons > 1 ? 'e-mails à relire' : 'e-mail à relire', ouvrir: () => aller('emails'), fort: true }
      : { n: emails.filter((e) => e.sens === 'sortant').length, libelle: 'e-mails envoyés', ouvrir: () => aller('emails') },
    rdv > 0
      ? { n: rdv, libelle: 'rendez-vous', ouvrir: () => { aller('prospects'); setFiltre('rendez-vous') } }
      : reponses > 0
        ? { n: reponses, libelle: reponses > 1 ? 'réponses reçues' : 'réponse reçue', ouvrir: () => aller('emails') }
        : { n: prospects.filter((p) => p.contact_email).length, libelle: 'avec un e-mail', ouvrir: () => voirProspects({ type: 'mail' }) },
  ]

  const nav: { id: Vue; libelle: string; compte?: number }[] = [
    { id: 'jour', libelle: "Aujourd'hui" },
    { id: 'prospects', libelle: 'Prospects', compte: prospects.length || undefined },
    { id: 'emails', libelle: 'E-mails', compte: brouillons || undefined },
    { id: 'catalogue', libelle: 'Catalogue' },
  ]
  const neuf = (p: Prospect) => maintenant - date(p.cree_le).getTime() < RECENT_MS

  return (
    <div className="nt-app">
      <aside className="nt-nav">
        <div className="nt-brand">
          <span className="nt-logo" aria-hidden>
            <svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 3c3 4 6 7.2 6 10.5A6 6 0 0 1 6 13.5C6 10.2 9 7 12 3Z" fill="currentColor" /></svg>
          </span>
          <span>Nettora <b>Pro</b></span>
        </div>
        <nav aria-label="Navigation">
          {nav.map((n) => (
            <button key={n.id} className={vue === n.id ? 'on' : ''} aria-current={vue === n.id ? 'page' : undefined} onClick={() => aller(n.id)}>
              <span>{n.libelle}</span>
              {n.compte !== undefined && <small className={n.id === 'emails' ? 'alerte' : ''}>{n.compte}</small>}
            </button>
          ))}
        </nav>
        <div className="nt-user">
          <span className="nt-avatar" aria-hidden>JM</span>
          <div>
            <b>Julien Marchand</b>
            <small>Commercial, Rhône-Alpes</small>
          </div>
        </div>
      </aside>

      <main className="nt-main" ref={principal} data-lenis-prevent>
        <div className="nt-page">
          {hors && <p className="nt-alerte" role="status">La connexion est coupée. Les données se mettront à jour dès qu&apos;elle revient.</p>}
          {!etat.pret && <p className="nt-alerte" role="status">La base de démonstration n&apos;est pas encore branchée sur cette version du site.</p>}

          {vue === 'jour' && (
            <section>
              <p className="nt-date" suppressHydrationWarning>{majuscule(new Date(maintenant).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: FUSEAU }))}</p>
              <h1>Qui appeler en premier ?</h1>

              {prospects.length === 0 ? (
                <Vide onDemande={demander} />
              ) : (
                <>
                  {premier ? (
                    <article className="nt-premier">
                      <h2>{premier.entreprise}</h2>
                      <p className="nt-premier-lieu" suppressHydrationWarning>{majuscule(premier.secteur)}, {premier.ville}. {premier.statut === 'à relancer' ? 'Relance' : 'Appel'} prévu {echeance(premier.prochaine_action)}.</p>
                      {premier.raison && <p className="nt-premier-raison">{premier.raison}</p>}
                      {premier.produits_conseilles?.length > 0 && <p className="nt-premier-prod"><span>À proposer</span> {nomsProduits(premier.produits_conseilles)}</p>}
                      <div className="nt-premier-actions">
                        <a className="nt-btn clair" href={tel(premier.telephone!)}><IconeTel />Appeler le {premier.telephone}</a>
                        <button className="nt-btn contour" onClick={() => setSelId(premier.id)}>Voir la fiche</button>
                      </div>
                    </article>
                  ) : (
                    <p className="nt-vide-txt">Aucun appel en attente. Demandez de nouveaux prospects à votre agent.</p>
                  )}

                  <div className="nt-chiffres" aria-label="Où en est la prospection">
                    {chiffres.map((c) => (
                      <button key={c.libelle} className={c.fort ? 'fort' : ''} onClick={c.ouvrir}>
                        <b>{c.n}</b><span>{c.libelle}</span>
                      </button>
                    ))}
                  </div>

                  {suivants.length > 0 && (
                    <>
                      <h2 className="nt-titre">Ensuite</h2>
                      <ul className="nt-rows">
                        {suivants.slice(0, 4).map((p) => (
                          <li key={p.id} className={neuf(p) ? 'neuf' : ''}>
                            <button className={`nt-row ${selId === p.id ? 'sel' : ''}`} onClick={() => setSelId(p.id)}>
                              <span className="nt-row-nom">
                                <b>{p.entreprise}{neuf(p) && <span className="nt-neuf">Nouveau</span>}</b>
                                <small>{majuscule(p.secteur)}, {p.ville}</small>
                              </span>
                              <span className={`nt-quand ${p.statut === 'à relancer' ? 'chaud' : ''}`} suppressHydrationWarning>{p.statut === 'à relancer' ? 'Relance ' : ''}{p.statut === 'à relancer' ? echeance(p.prochaine_action) : majuscule(echeance(p.prochaine_action))}</span>
                            </button>
                            <a className="nt-call" href={tel(p.telephone!)} aria-label={`Appeler ${p.entreprise}`}><IconeTel /></a>
                          </li>
                        ))}
                      </ul>
                      <button className="nt-voir" onClick={() => voirProspects(null)}>Voir les {prospects.length} prospects</button>
                    </>
                  )}

                  <h2 className="nt-titre">Dernières actions de l&apos;agent</h2>
                  <Journal actions={faits(activites, emails).slice(0, 4)} maintenant={maintenant} onOuvrir={setSelId} />
                </>
              )}
            </section>
          )}

          {vue === 'prospects' && (
            <section>
              <h1>Prospects</h1>
              <p className="nt-sub">Chaque entreprise avec sa raison d&apos;appel, ses produits à proposer et sa source.</p>
              {prospects.length === 0 ? <Vide onDemande={demander} /> : (
                <>
                  <input className="nt-recherche" type="search" placeholder="Rechercher une entreprise ou une ville" value={recherche} onChange={(e) => setRecherche(e.target.value)} aria-label="Rechercher une entreprise ou une ville" />
                  <div className="nt-filtres" role="group" aria-label="Filtrer par statut">
                    {['tous', ...STATUTS].map((s) => {
                      const n = s === 'tous' ? base.length : base.filter((p) => p.statut === s).length
                      if (!n && s !== 'tous' && s !== filtre) return null
                      return (
                        <button key={s} aria-pressed={filtre === s} className={filtre === s ? 'on' : ''} onClick={() => setFiltre(s)}>
                          {majuscule(s)} <small>{n}</small>
                        </button>
                      )
                    })}
                  </div>
                  {critere && (
                    <button className="nt-critere" onClick={() => setCritere(null)}>
                      <span>{critere.type === 'tel' ? 'Avec un numéro' : critere.type === 'mail' ? 'Avec un e-mail' : `À qui proposer : ${nomsProduits([critere.ref])}`}</span>
                      <b>Retirer</b>
                    </button>
                  )}
                  {liste.length === 0 ? (
                    <div className="nt-vide">
                      <b>Aucune entreprise ne correspond</b>
                      <p>Essayez un autre nom de ville, ou revenez à la liste complète.</p>
                      <button className="nt-btn sec" onClick={() => aller('prospects')}>Afficher tous les prospects</button>
                    </div>
                  ) : (
                    <div className="nt-table">
                      <div className="nt-th" aria-hidden><span>Entreprise</span><span>Téléphone</span><span>Statut</span><span>Prochaine action</span></div>
                      <ul className="nt-rows">
                        {liste.map((p) => (
                          <li key={p.id}>
                            <button className={`nt-row nt-tr ${selId === p.id ? 'sel' : ''}`} onClick={() => setSelId(p.id)}>
                              <span className="nt-row-nom">
                                <b>{p.entreprise}{neuf(p) && <span className="nt-neuf">Nouveau</span>}</b>
                                <small>{majuscule(p.secteur)}, {p.ville}</small>
                              </span>
                              <span className={`nt-col-tel ${p.telephone ? '' : 'nt-gris'}`}>{p.telephone || 'Pas de numéro'}</span>
                              <span className="nt-col-statut"><Statut s={p.statut} /></span>
                              <span className="nt-col-quand" suppressHydrationWarning>{majuscule(echeance(p.prochaine_action))}</span>
                            </button>
                            {p.telephone
                              ? <a className="nt-call" href={tel(p.telephone)} aria-label={`Appeler ${p.entreprise}`}><IconeTel /></a>
                              : <span className="nt-call vide" aria-hidden />}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </section>
          )}

          {vue === 'emails' && (
            <EmailsVue emails={emails} activites={activites} prospects={prospects} emailId={emailId} setEmailId={setEmailId} maintenant={maintenant} onFiche={setSelId} onDemande={demander} />
          )}

          {vue === 'catalogue' && (
            <section>
              <h1>Catalogue</h1>
              <p className="nt-sub">Votre agent connaît la gamme et choisit les produits selon le métier de chaque prospect.</p>
              {etat.produits.length === 0 ? <p className="nt-vide-txt">Le catalogue apparaîtra ici dès qu&apos;il sera chargé.</p> : (
                <ul className="nt-cata">
                  {etat.produits.map((p) => {
                    const n = prospects.filter((x) => x.produits_conseilles?.includes(p.ref)).length
                    return (
                      <li key={p.ref}>
                        <div className="nt-cata-nom">
                          <h2>{p.nom}</h2>
                          <p>{p.usage}</p>
                          <small>{p.conditionnement}, réf. <span>{p.ref}</span></small>
                        </div>
                        <div className="nt-cata-arg">
                          <p>{p.argument}</p>
                          <small>Pour : {p.cible}</small>
                        </div>
                        {n > 0
                          ? <button className="nt-btn sec" onClick={() => voirProspects({ type: 'produit', ref: p.ref })} aria-label={`Voir les prospects à qui proposer ${p.nom}`}>Voir {pluriel(n, 'prospect')}</button>
                          : <span className="nt-cata-aucun">Aucun prospect pour l&apos;instant</span>}
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
          )}
        </div>
      </main>

      {sel && (
        <Fiche
          key={sel.id}
          p={sel}
          produits={produitsParRef}
          actions={faits(activites.filter((a) => a.prospect_id === sel.id), emails.filter((e) => e.prospect_id === sel.id))}
          emails={emails.filter((e) => e.prospect_id === sel.id)}
          activites={activites}
          maintenant={maintenant}
          onFermer={() => setSelId(null)}
          onDemande={(t) => { demander(t); setSelId(null) }}
        />
      )}

      <Agent
        etat={etat}
        maintenant={maintenant}
        ouvert={agentOuvert}
        setOuvert={setAgentOuvert}
        enregistrer={(fn) => { demanderAgent.current = fn }}
        rafraichir={rafraichir}
      />

      <nav className="nt-bottom" aria-label="Navigation">
        {nav.map((n) => (
          <button key={n.id} className={vue === n.id ? 'on' : ''} aria-current={vue === n.id ? 'page' : undefined} onClick={() => aller(n.id)}>
            {n.libelle}
            {n.id === 'emails' && n.compte !== undefined && <small aria-label={`${n.compte} à relire`}>{n.compte}</small>}
          </button>
        ))}
      </nav>
    </div>
  )
}

function Vide({ onDemande }: { onDemande: (t: string) => void }) {
  return (
    <div className="nt-vide">
      <b>Votre liste est vide pour l&apos;instant</b>
      <p>Dites à votre agent quel type d&apos;entreprise chercher et dans quelle zone. Il remplit la liste avec la raison de chaque appel.</p>
      <button className="nt-btn plein" onClick={() => onDemande(RACCOURCIS[0][1])}>Trouver 10 laveries autour de Lyon</button>
    </div>
  )
}

type Action = ReturnType<typeof faits>[number]

function Journal({ actions, maintenant, onOuvrir }: { actions: Action[]; maintenant: number; onOuvrir: (id: number) => void }) {
  if (actions.length === 0) return <p className="nt-vide-txt">Rien pour l&apos;instant. Chaque action de l&apos;agent apparaîtra ici en direct.</p>
  return (
    <ul className="nt-journal">
      {actions.map((a) => {
        const contenu = (
          <>
            <span><b>{a.libelle}</b>{a.entreprise ? `, ${a.entreprise}` : ''}</span>
            <small suppressHydrationWarning>{depuis(a.cree_le, maintenant)}</small>
          </>
        )
        return <li key={a.id}>{a.prospect_id ? <button onClick={() => onOuvrir(a.prospect_id!)}>{contenu}</button> : <div>{contenu}</div>}</li>
      })}
    </ul>
  )
}

function Fiche(props: {
  p: Prospect
  produits: Map<string, Produit>
  actions: Action[]
  emails: Email[]
  activites: Activite[]
  maintenant: number
  onFermer: () => void
  onDemande: (t: string) => void
}) {
  const { p, produits, actions, emails, activites, maintenant, onFermer, onDemande } = props
  const fermer = useRef<HTMLButtonElement>(null)
  const retour = useRef(onFermer)
  retour.current = onFermer
  useEffect(() => {
    const avant = document.activeElement as HTMLElement | null
    fermer.current?.focus({ preventScroll: true })
    const k = (e: KeyboardEvent) => e.key === 'Escape' && retour.current()
    window.addEventListener('keydown', k)
    return () => { window.removeEventListener('keydown', k); avant?.focus({ preventScroll: true }) }
  }, [])

  const rediger = `Prépare un e-mail de présentation pour ${p.entreprise} (${p.ville})`
  const dejaRedige = emails.some((e) => e.sens === 'sortant')
  const sourceUtile = !p.site_web || !p.source.includes(domaine(p.site_web))

  return (
    <aside className="nt-fiche" role="dialog" aria-label={`Fiche ${p.entreprise}`}>
      <div className="nt-fiche-head">
        <button ref={fermer} className="nt-fermer" onClick={onFermer} aria-label="Fermer la fiche">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
        <h2>{p.entreprise}</h2>
        <p>{majuscule(p.secteur)}, {p.ville}</p>
        <div className="nt-fiche-etat"><Statut s={p.statut} /><span suppressHydrationWarning>Prochaine action : {echeance(p.prochaine_action)}</span></div>
      </div>

      <div className="nt-fiche-corps" data-lenis-prevent>
        {p.raison && (
          <div className="nt-bloc">
            <h3>Pourquoi l&apos;appeler</h3>
            <p className="nt-pourquoi">{p.raison}</p>
          </div>
        )}

        {p.produits_conseilles?.length > 0 && (
          <div className="nt-bloc">
            <h3>Quoi lui proposer</h3>
            <ul className="nt-prods">
              {p.produits_conseilles.map((ref) => {
                const pr = produits.get(ref)
                return (
                  <li key={ref}>
                    <b>{pr?.nom ?? ref}</b>
                    {pr && <span>{pr.argument}</span>}
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        <div className="nt-bloc">
          <h3>Coordonnées</h3>
          <dl className="nt-infos">
            {p.contact_nom ? <div><dt>Contact</dt><dd>{p.contact_nom}</dd></div> : null}
            <div><dt>Téléphone</dt><dd>{p.telephone ? <a href={tel(p.telephone)}>{p.telephone}</a> : <span className="nt-gris">Non publié</span>}</dd></div>
            <div><dt>E-mail</dt><dd>{p.contact_email ? <a href={`mailto:${p.contact_email}`}>{p.contact_email}</a> : <span className="nt-gris">Non publié</span>}</dd></div>
            {p.site_web ? <div><dt>Site</dt><dd><a href={p.site_web} target="_blank" rel="noreferrer">{domaine(p.site_web)}</a></dd></div> : null}
            {sourceUtile && <div><dt>Source</dt><dd>{p.source.split(/\s+et\s+|\s+/).filter(Boolean).map((x, i) => estUrl(x)
              ? <a key={i} href={x} target="_blank" rel="noreferrer">{domaine(x)}</a>
              : <span key={i}>{x} </span>)}</dd></div>}
          </dl>
        </div>

        {emails.length > 0 && (
          <div className="nt-bloc">
            <h3>E-mails</h3>
            {emails.map((e) => (
              <details key={e.id} className="nt-fmail">
                <summary>
                  <b>{e.objet}</b>
                  <small suppressHydrationWarning>{e.sens !== 'sortant' ? 'Reçu' : aRelire(e, activites) ? 'À relire, rédigé' : 'Envoyé'} {depuis(e.cree_le, maintenant)}. Toucher pour lire.</small>
                </summary>
                <div className="nt-mail-corps">{e.corps}</div>
              </details>
            ))}
          </div>
        )}

        <div className="nt-bloc">
          <h3>Demander à l&apos;agent</h3>
          <div className="nt-chips">
            <button onClick={() => onDemande(`Résume-moi ${p.entreprise} (${p.ville}) avant mon appel`)}>Préparer mon appel</button>
            <button onClick={() => onDemande(`Programme une relance de ${p.entreprise} (${p.ville}) dans 3 jours sans réponse`)}>Programmer une relance</button>
          </div>
        </div>

        {actions.length > 0 && (
          <div className="nt-bloc">
            <h3>Historique</h3>
            <ul className="nt-hist">
              {actions.map((a) => (
                <li key={a.id}>
                  <b>{a.libelle}</b><small suppressHydrationWarning>{depuis(a.cree_le, maintenant)}</small>
                  {a.type !== 'recherche' && <span>{a.detail}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="nt-fiche-pied">
        {p.telephone && <a className="nt-btn plein" href={tel(p.telephone)}><IconeTel />Appeler</a>}
        {!dejaRedige && <button className={`nt-btn ${p.telephone ? 'sec' : 'plein'}`} onClick={() => onDemande(rediger)}>Préparer l&apos;e-mail</button>}
        {dejaRedige && !p.telephone && <button className="nt-btn plein" onClick={() => onDemande(`Programme une relance de ${p.entreprise} (${p.ville}) dans 3 jours sans réponse`)}>Programmer une relance</button>}
      </div>
    </aside>
  )
}

function EmailsVue({ emails, activites, prospects, emailId, setEmailId, maintenant, onFiche, onDemande }: {
  emails: Email[]; activites: Activite[]; prospects: Prospect[]; emailId: number | null; setEmailId: (n: number | null) => void
  maintenant: number; onFiche: (id: number) => void; onDemande: (t: string) => void
}) {
  const [copie, setCopie] = useState<number | null>(null)
  const prospect = (id: number | null) => prospects.find((p) => p.id === id)
  const choisi = emails.find((e) => e.id === emailId)
  // Sur ordinateur, le premier message est déjà ouvert ; sur téléphone on commence par la liste.
  const ouvert = choisi ?? emails[0]
  const brouillons = emails.filter((e) => aRelire(e, activites)).length
  const etiquette = (e: Email) => e.sens !== 'sortant' ? ['b', 'Réponse reçue'] : aRelire(e, activites) ? ['a', 'À relire'] : ['g', 'Envoyé']
  const adresse = ouvert ? (ouvert.destinataire?.includes('@') ? ouvert.destinataire : prospect(ouvert.prospect_id)?.contact_email) : ''
  return (
    <section>
      <h1>E-mails</h1>
      <p className="nt-sub">{brouillons > 0
        ? `${pluriel(brouillons, 'message')} rédigé${brouillons > 1 ? 's' : ''} par votre agent. Relisez avant d’envoyer.`
        : 'Les messages de votre agent et les réponses reçues.'}</p>
      {!ouvert ? (
        <div className="nt-vide">
          <b>Aucun e-mail pour l&apos;instant</b>
          <p>Votre agent rédige un message adapté à chaque entreprise. Vous le retrouvez ici en entier.</p>
          <button className="nt-btn plein" onClick={() => onDemande(RACCOURCIS[1][1])}>Préparer les premiers e-mails</button>
        </div>
      ) : (
        <div className="nt-mails">
          <ul>
            {emails.map((e) => {
              const [c, l] = etiquette(e)
              return (
                <li key={e.id}>
                  <button className={ouvert.id === e.id ? 'sel' : ''} onClick={() => setEmailId(e.id)}>
                    <b>{prospect(e.prospect_id)?.entreprise ?? e.destinataire}</b>
                    <span className="nt-mail-obj">{e.objet}</span>
                    <span className="nt-mail-bas"><span className={`nt-tag ${c}`}>{l}</span><small suppressHydrationWarning>{depuis(e.cree_le, maintenant)}</small></span>
                  </button>
                </li>
              )
            })}
          </ul>
          <article className={`nt-mail-lu ${choisi ? 'ouvert' : ''}`} data-lenis-prevent>
            <button className="nt-mail-retour" onClick={() => setEmailId(null)}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
              Tous les e-mails
            </button>
            <h2>{ouvert.objet}</h2>
            <p className="nt-mail-meta">{ouvert.sens === 'sortant' ? 'À' : 'De'} {adresse || 'une adresse à compléter'}</p>
            <div className="nt-mail-actions">
              {aRelire(ouvert, activites) && (
                <a className="nt-btn plein" href={`mailto:${adresse ?? ''}?subject=${encodeURIComponent(ouvert.objet)}&body=${encodeURIComponent(ouvert.corps)}`}>Ouvrir pour envoyer</a>
              )}
              <button className="nt-btn sec" onClick={() => { void navigator.clipboard?.writeText(ouvert.corps).then(() => setCopie(ouvert.id)) }}>{copie === ouvert.id ? 'Texte copié' : 'Copier le texte'}</button>
              {prospect(ouvert.prospect_id) && <button className="nt-btn sec" onClick={() => onFiche(ouvert.prospect_id!)}>Voir la fiche</button>}
            </div>
            <div className="nt-mail-corps">{ouvert.corps}</div>
          </article>
        </div>
      )}
    </section>
  )
}

// Les réponses de l'agent arrivent souvent en un seul bloc : on les aère, deux phrases par paragraphe.
function paragraphes(texte: string) {
  return texte.split(/\n{2,}/).flatMap((bloc) => {
    const phrases = bloc.split(/(?<=[.!?])\s+(?=[A-ZÀÂÉÈÊÎÔ])/)
    const out: string[] = []
    for (let i = 0; i < phrases.length; i += 2) out.push(phrases.slice(i, i + 2).join(' '))
    return out
  })
}

function Agent(props: {
  etat: Etat
  maintenant: number
  ouvert: boolean
  setOuvert: (b: boolean) => void
  enregistrer: (fn: (t: string) => void) => void
  rafraichir: () => Promise<void>
}) {
  const { etat, maintenant, ouvert, setOuvert, enregistrer, rafraichir } = props
  const [texte, setTexte] = useState('')
  const [enAttente, setEnAttente] = useState<{ texte: string; t: number }[]>([])
  const [erreur, setErreur] = useState('')
  const fil = useRef<HTMLDivElement>(null)
  const champ = useRef<HTMLTextAreaElement>(null)

  const messages = etat.messages
  // Bilan de chaque réponse : ce que l'agent a fait entre la demande et sa réponse.
  const bilan = (i: number) => {
    const fin = date(messages[i].cree_le).getTime()
    let debut = 0
    for (let k = i - 1; k >= 0; k--) if (messages[k].auteur === 'vous') { debut = date(messages[k].cree_le).getTime(); break }
    if (!debut) return ''
    const acts = etat.activites.filter((a) => { const t = date(a.cree_le).getTime(); return t >= debut && t <= fin + 5000 })
    const fiches = acts.filter((a) => a.type === 'recherche' && a.prospect_id).length
    const envois = acts.filter((x) => x.type === 'email_envoye')
    const relire = envois.filter((x) => etat.emails.some((e) => e.prospect_id === x.prospect_id && aRelire(e, etat.activites))).length
    const partis = envois.length - relire
    return [
      fiches && `${pluriel(fiches, 'fiche')} créée${fiches > 1 ? 's' : ''}`,
      relire && `${pluriel(relire, 'e-mail')} à relire`,
      partis && `${pluriel(partis, 'e-mail')} envoyé${partis > 1 ? 's' : ''}`,
    ].filter(Boolean).join(', ')
  }
  const dernierAgent = [...messages].reverse().find((m) => m.auteur === 'agent')
  const dernierVous = [...messages].reverse().find((m) => m.auteur === 'vous')
  const travaille =
    enAttente.length > 0 ||
    (!!dernierVous && (!dernierAgent || date(dernierVous.cree_le) > date(dernierAgent.cree_le)) && maintenant - date(dernierVous.cree_le).getTime() < 10 * 60 * 1000)

  // Les messages optimistes disparaissent quand le serveur les renvoie.
  useEffect(() => {
    setEnAttente((l) => l.filter((m) => !messages.some((x) => x.auteur === 'vous' && x.texte === m.texte)))
  }, [messages])

  // On montre la dernière demande en haut, pour lire la réponse depuis son début.
  useEffect(() => {
    const f = fil.current
    if (!f) return
    const demandes = f.querySelectorAll<HTMLElement>('.nt-msg.me')
    const derniere = demandes[demandes.length - 1]
    const haut = derniere ? derniere.getBoundingClientRect().top - f.getBoundingClientRect().top + f.scrollTop - 14 : f.scrollHeight
    f.scrollTo({ top: haut })
  }, [messages.length, enAttente.length, travaille, ouvert])

  useEffect(() => {
    if (!ouvert) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOuvert(false)
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [ouvert, setOuvert])

  const envoyer = useCallback(async (t: string) => {
    const v = t.trim()
    if (!v) return
    setErreur('')
    setEnAttente((l) => [...l, { texte: v, t: Date.now() }])
    setTexte('')
    try {
      const r = await fetch('/api/nettora/messages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ texte: v }) })
      if (!r.ok) throw new Error()
      await rafraichir()
    } catch {
      setEnAttente((l) => l.filter((m) => m.texte !== v))
      setTexte(v)
      setErreur("Le message n'est pas parti. Vérifiez la connexion puis renvoyez-le.")
    }
  }, [rafraichir])

  useEffect(() => {
    enregistrer((t) => { void envoyer(t) })
  }, [enregistrer, envoyer])

  return (
    <>
      <aside className={`nt-agent ${ouvert ? 'ouvert' : ''}`} aria-label="Agent commercial">
        <div className="nt-agent-head">
          <span className={`nt-pulse ${travaille ? 'actif' : ''}`} aria-hidden />
          <div>
            <b>Votre agent commercial</b>
            <small>{travaille ? 'Au travail…' : 'Disponible, répond aussi sur Discord'}</small>
          </div>
          <button className="nt-fermer nt-agent-x" onClick={() => setOuvert(false)} aria-label="Fermer la discussion">
            <svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
          </button>
        </div>

        <div className="nt-fil" ref={fil} data-lenis-prevent>
          {messages.length === 0 && enAttente.length === 0 && (
            <div className="nt-accueil">
              <p>Bonjour Julien. Je connais votre gamme. Donnez-moi une zone et un type d&apos;entreprise : je les trouve, je choisis les produits à leur proposer et je prépare les e-mails.</p>
            </div>
          )}
          {messages.map((m, i) => {
            const b = m.auteur === 'agent' ? bilan(i) : ''
            return (
              <div key={m.id} className={`nt-msg ${m.auteur === 'agent' ? 'ag' : 'me'}`}>
                {paragraphes(m.texte).map((para, k) => <p key={k}>{para}</p>)}
                {b && <span className="nt-bilan">{b}</span>}
                <small suppressHydrationWarning>{m.canal === 'discord' ? 'Sur Discord, ' : ''}{depuis(m.cree_le, maintenant)}</small>
              </div>
            )
          })}
          {enAttente.map((m) => (
            <div key={m.t} className="nt-msg me envoi"><p>{m.texte}</p><small>Envoi…</small></div>
          ))}
          {travaille && (
            <div className="nt-msg ag nt-travail" aria-live="polite">
              <div className="nt-ecrit"><span /><span /><span /><em>L&apos;agent travaille sur votre demande</em></div>
              {dernierVous && (
                <ul className="nt-direct">
                  {etat.activites
                    .filter((a) => date(a.cree_le) >= date(dernierVous.cree_le))
                    .slice(0, 4)
                    .map((a) => <li key={a.id}>{a.entreprise ? <b>{a.entreprise}</b> : null}{a.entreprise ? ' : ' : ''}{a.resume}</li>)}
                </ul>
              )}
            </div>
          )}
        </div>

        {erreur && <p className="nt-err" role="alert">{erreur}</p>}
        <div className="nt-raccourcis" role="group" aria-label="Demandes fréquentes">
          {RACCOURCIS.map(([l, t]) => <button type="button" key={l} onClick={() => { setTexte(t); champ.current?.focus() }}>{l}</button>)}
        </div>
        <form className="nt-saisie" onSubmit={(e) => { e.preventDefault(); void envoyer(texte) }}>
          <textarea
            ref={champ}
            rows={1}
            value={texte}
            placeholder="Que doit faire votre agent ?"
            onChange={(e) => setTexte(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void envoyer(texte) } }}
            aria-label="Message à l'agent"
          />
          <button type="submit" disabled={!texte.trim()} aria-label="Envoyer">
            <svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </form>
      </aside>

      <div className="nt-appel-agent">
        <button onClick={() => setOuvert(true)}>
          <span className={`nt-pulse ${travaille ? 'actif' : ''}`} aria-hidden />
          {travaille ? 'Votre agent travaille' : 'Parler à l’agent'}
        </button>
      </div>
    </>
  )
}
