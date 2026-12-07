'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Activite, Email, Etat, Produit, Prospect } from '@/lib/nettora/data'

type Vue = 'jour' | 'prospects' | 'emails' | 'catalogue'

const STATUTS = ['à contacter', 'à relancer', 'contacté', 'rendez-vous', 'client', 'sans suite'] as const
const STATUT_CLASSE: Record<string, string> = {
  'à contacter': 's-new',
  'à relancer': 's-hot',
  contacté: 's-wait',
  'rendez-vous': 's-meet',
  client: 's-ok',
  'sans suite': 's-off',
}
const TYPE_LIBELLE: Record<string, string> = {
  recherche: 'Recherche',
  email_envoye: 'E-mail envoyé',
  email_recu: 'Réponse reçue',
  relance: 'Relance',
  note: 'Note',
  statut: 'Statut',
  debrief: 'Débrief',
}
const SUGGESTIONS = [
  'Trouve 10 laveries à démarcher autour de Lyon',
  'Relance les prospects sans réponse depuis 7 jours',
  'Fais-moi le débrief de la semaine',
]

function depuis(iso: string, maintenant: number) {
  const s = Math.max(0, Math.round((maintenant - new Date(iso).getTime()) / 1000))
  if (s < 50) return "à l'instant"
  const m = Math.round(s / 60)
  if (m < 60) return `il y a ${m} min`
  const h = Math.round(m / 60)
  if (h < 24) return `il y a ${h} h`
  const j = Math.round(h / 24)
  return j === 1 ? 'hier' : `il y a ${j} jours`
}

function dateCourte(d: string | null) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}

function lundiCourant() {
  const d = new Date()
  const jour = (d.getDay() + 6) % 7
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - jour)
  return d.getTime()
}

function Statut({ s }: { s: string }) {
  return <span className={`nt-statut ${STATUT_CLASSE[s] ?? 's-off'}`}>{s}</span>
}

export function NettoraApp({ initial }: { initial: Etat }) {
  const [etat, setEtat] = useState<Etat>(initial)
  const [vue, setVue] = useState<Vue>('jour')
  const [selId, setSelId] = useState<number | null>(null)
  const [emailId, setEmailId] = useState<number | null>(null)
  const [filtre, setFiltre] = useState<string>('tous')
  const [recherche, setRecherche] = useState('')
  const [agentOuvert, setAgentOuvert] = useState(false)
  const [maintenant, setMaintenant] = useState(() => Date.now())
  const [hors, setHors] = useState(false)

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

  const prospects = etat.prospects
  const sel = prospects.find((p) => p.id === selId) ?? null
  const produitsParRef = useMemo(() => new Map(etat.produits.map((p) => [p.ref, p])), [etat.produits])

  const lundi = lundiCourant()
  const stats = useMemo(() => {
    const semaine = (iso: string) => new Date(iso).getTime() >= lundi
    return {
      aAppeler: prospects.filter((p) => p.statut === 'à contacter' || p.statut === 'à relancer').length,
      envoyes: etat.emails.filter((e) => e.sens === 'sortant' && semaine(e.cree_le)).length,
      reponses: etat.emails.filter((e) => e.sens === 'entrant' && semaine(e.cree_le)).length,
      rdv: prospects.filter((p) => p.statut === 'rendez-vous').length,
      clients: prospects.filter((p) => p.statut === 'client').length,
    }
  }, [prospects, etat.emails, lundi])

  const aAppeler = prospects.filter((p) => p.statut === 'à relancer' || p.statut === 'à contacter').slice(0, 8)

  const liste = prospects.filter((p) => {
    if (filtre !== 'tous' && p.statut !== filtre) return false
    if (!recherche) return true
    const q = recherche.toLowerCase()
    return [p.entreprise, p.ville, p.secteur].some((x) => x?.toLowerCase().includes(q))
  })

  const ouvrirFiche = (id: number) => {
    setSelId(id)
  }

  const demanderAgent = useRef<(t: string) => void>(() => {})

  const nav: { id: Vue; libelle: string; compte?: number }[] = [
    { id: 'jour', libelle: "Aujourd'hui", compte: stats.aAppeler || undefined },
    { id: 'prospects', libelle: 'Prospects', compte: prospects.length || undefined },
    { id: 'emails', libelle: 'E-mails', compte: etat.emails.length || undefined },
    { id: 'catalogue', libelle: 'Catalogue', compte: etat.produits.length || undefined },
  ]

  return (
    <div className="nt-app">
      <aside className="nt-nav" aria-label="Navigation">
        <div className="nt-brand">
          <span className="nt-logo" aria-hidden>
            <svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 3c3 4 6 7.2 6 10.5A6 6 0 0 1 6 13.5C6 10.2 9 7 12 3Z" fill="currentColor" /></svg>
          </span>
          <span>Nettora <b>Pro</b></span>
        </div>
        <nav>
          {nav.map((n) => (
            <button key={n.id} className={vue === n.id ? 'on' : ''} onClick={() => { setVue(n.id); setSelId(null); setEmailId(null) }}>
              <span>{n.libelle}</span>
              {n.compte !== undefined && <small>{n.compte}</small>}
            </button>
          ))}
        </nav>
        <div className="nt-user">
          <span className="nt-avatar">JM</span>
          <div>
            <b>Julien Marchand</b>
            <small>Commercial · Rhône-Alpes</small>
          </div>
        </div>
      </aside>

      <main className="nt-main" data-lenis-prevent>
        {hors && <p className="nt-alerte">La connexion est coupée. Les données se mettront à jour dès qu&apos;elle revient.</p>}
        {!etat.pret && <p className="nt-alerte">La base de démonstration n&apos;est pas encore branchée sur cette version du site.</p>}

        {vue === 'jour' && (
          <section>
            <header className="nt-head">
              <div>
                <p className="nt-date">{new Date(maintenant).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                <h1>Bonjour Julien</h1>
                <p className="nt-sub">
                  {aAppeler.length
                    ? `${stats.aAppeler} entreprise${stats.aAppeler > 1 ? 's' : ''} à appeler. Les plus urgentes sont en haut, avec la raison de l'appel.`
                    : 'Aucun appel prévu pour le moment. Demandez à votre agent de trouver de nouvelles entreprises.'}
                </p>
              </div>
            </header>

            <dl className="nt-kpis">
              <div><dt>À appeler</dt><dd>{stats.aAppeler}</dd></div>
              <div><dt>E-mails envoyés cette semaine</dt><dd>{stats.envoyes}</dd></div>
              <div><dt>Réponses reçues</dt><dd>{stats.reponses}</dd></div>
              <div><dt>Rendez-vous</dt><dd>{stats.rdv}</dd></div>
            </dl>

            <div className="nt-cols">
              <div>
                <h2>À appeler aujourd&apos;hui</h2>
                {aAppeler.length === 0 ? (
                  <Vide onDemande={(t) => demanderAgent.current(t)} />
                ) : (
                  <ul className="nt-rows">
                    {aAppeler.map((p) => (
                      <li key={p.id}>
                        <button className={`nt-row ${selId === p.id ? 'sel' : ''}`} onClick={() => ouvrirFiche(p.id)}>
                          <span className="nt-row-main">
                            <b>{p.entreprise}</b>
                            <small>{p.secteur} · {p.ville}</small>
                            {p.raison && <em>{p.raison}</em>}
                          </span>
                          <span className="nt-row-side">
                            <Statut s={p.statut} />
                            {p.produits_conseilles?.length > 0 && (
                              <small>{p.produits_conseilles.length} produit{p.produits_conseilles.length > 1 ? 's' : ''} à proposer</small>
                            )}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <h2>Ce que l&apos;agent a fait</h2>
                <Journal activites={etat.activites.slice(0, 12)} maintenant={maintenant} onOuvrir={ouvrirFiche} />
              </div>
            </div>
          </section>
        )}

        {vue === 'prospects' && (
          <section>
            <header className="nt-head">
              <div>
                <h1>Prospects</h1>
                <p className="nt-sub">Toutes les entreprises trouvées par l&apos;agent ou ajoutées par l&apos;équipe, avec leur source.</p>
              </div>
            </header>
            <div className="nt-tools">
              <input type="search" placeholder="Rechercher une entreprise, une ville…" value={recherche} onChange={(e) => setRecherche(e.target.value)} aria-label="Rechercher" />
              <div className="nt-filtres" role="tablist">
                {['tous', ...STATUTS].map((s) => {
                  const n = s === 'tous' ? prospects.length : prospects.filter((p) => p.statut === s).length
                  return (
                    <button key={s} role="tab" aria-selected={filtre === s} className={filtre === s ? 'on' : ''} onClick={() => setFiltre(s)}>
                      {s === 'tous' ? 'Tous' : s} <small>{n}</small>
                    </button>
                  )
                })}
              </div>
            </div>
            {liste.length === 0 ? (
              prospects.length === 0 ? <Vide onDemande={(t) => demanderAgent.current(t)} /> : <p className="nt-vide-txt">Aucune entreprise ne correspond à cette recherche.</p>
            ) : (
              <div className="nt-table" role="table">
                <div className="nt-tr nt-th" role="row">
                  <span>Entreprise</span><span>Secteur</span><span>Statut</span><span>Prochaine action</span>
                </div>
                {liste.map((p) => (
                  <button key={p.id} className={`nt-tr ${selId === p.id ? 'sel' : ''}`} role="row" onClick={() => ouvrirFiche(p.id)}>
                    <span><b>{p.entreprise}</b><small>{p.ville}</small></span>
                    <span>{p.secteur}</span>
                    <span><Statut s={p.statut} /></span>
                    <span>{dateCourte(p.prochaine_action)}</span>
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        {vue === 'emails' && (
          <EmailsVue emails={etat.emails} prospects={prospects} emailId={emailId} setEmailId={setEmailId} maintenant={maintenant} />
        )}

        {vue === 'catalogue' && (
          <section>
            <header className="nt-head">
              <div>
                <h1>Catalogue</h1>
                <p className="nt-sub">La gamme que l&apos;agent connaît par cœur. Il choisit les produits selon le métier de chaque prospect.</p>
              </div>
            </header>
            <ul className="nt-cata">
              {etat.produits.map((p) => (
                <li key={p.ref}>
                  <div className="nt-cata-top"><b>{p.nom}</b><small>{p.ref}</small></div>
                  <p>{p.usage}</p>
                  <p className="nt-arg">{p.argument}</p>
                  <div className="nt-cata-bas"><span>{p.conditionnement}</span><span>Pour : {p.cible}</span></div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      {sel && (
        <Fiche
          p={sel}
          produits={produitsParRef}
          activites={etat.activites.filter((a) => a.prospect_id === sel.id)}
          emails={etat.emails.filter((e) => e.prospect_id === sel.id)}
          maintenant={maintenant}
          onFermer={() => setSelId(null)}
          onDemande={(t) => {
            demanderAgent.current(t)
            setAgentOuvert(true)
            if (window.matchMedia('(max-width: 1099px)').matches) setSelId(null)
          }}
        />
      )}

      <Agent
        etat={etat}
        maintenant={maintenant}
        ouvert={agentOuvert}
        setOuvert={setAgentOuvert}
        enregistrer={(fn) => { demanderAgent.current = fn }}
        rafraichir={rafraichir}
        masque={!!sel}
      />

      <nav className="nt-bottom" aria-label="Navigation">
        {nav.map((n) => (
          <button key={n.id} className={vue === n.id ? 'on' : ''} onClick={() => { setVue(n.id); setSelId(null); setEmailId(null) }}>
            {n.libelle}
            {n.compte !== undefined && n.id === 'jour' && <small>{n.compte}</small>}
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
      <div className="nt-chips">
        {SUGGESTIONS.slice(0, 2).map((s) => <button key={s} onClick={() => onDemande(s)}>{s}</button>)}
      </div>
    </div>
  )
}

function Journal({ activites, maintenant, onOuvrir }: { activites: Activite[]; maintenant: number; onOuvrir: (id: number) => void }) {
  if (activites.length === 0) return <p className="nt-vide-txt">Rien pour l&apos;instant. Chaque action de l&apos;agent apparaîtra ici en direct.</p>
  return (
    <ol className="nt-journal">
      {activites.map((a) => (
        <li key={a.id}>
          <span className={`nt-jdot t-${a.type}`} aria-hidden />
          <div>
            <p>
              <b>{TYPE_LIBELLE[a.type] ?? a.type}</b>
              {a.entreprise && a.prospect_id && (
                <> · <button className="nt-lien" onClick={() => onOuvrir(a.prospect_id!)}>{a.entreprise}</button></>
              )}
            </p>
            <p className="nt-jtxt">{a.resume}</p>
            <small>{a.auteur === 'agent' ? 'Agent' : a.auteur} · {depuis(a.cree_le, maintenant)}</small>
          </div>
        </li>
      ))}
    </ol>
  )
}

function Fiche(props: {
  p: Prospect
  produits: Map<string, Produit>
  activites: Activite[]
  emails: Email[]
  maintenant: number
  onFermer: () => void
  onDemande: (t: string) => void
}) {
  const { p, produits, activites, emails, maintenant, onFermer, onDemande } = props
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFermer()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onFermer])

  return (
    <aside className="nt-fiche" aria-label={`Fiche ${p.entreprise}`} data-lenis-prevent>
      <div className="nt-fiche-head">
        <button className="nt-fermer" onClick={onFermer} aria-label="Fermer la fiche">
          <svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
        <Statut s={p.statut} />
        <h2>{p.entreprise}</h2>
        <p>{p.secteur} · {p.ville}</p>
      </div>

      {p.raison && (
        <div className="nt-pourquoi">
          <small>Pourquoi l&apos;appeler</small>
          <p>{p.raison}</p>
        </div>
      )}

      <dl className="nt-infos">
        <div><dt>Contact</dt><dd>{p.contact_nom ?? 'À trouver'}</dd></div>
        <div><dt>Téléphone</dt><dd>{p.telephone ? <a href={`tel:${p.telephone.replace(/\s/g, '')}`}>{p.telephone}</a> : '—'}</dd></div>
        <div><dt>E-mail</dt><dd>{p.contact_email ?? '—'}</dd></div>
        <div><dt>Site</dt><dd>{p.site_web ? <a href={p.site_web} target="_blank" rel="noreferrer">{p.site_web.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</a> : '—'}</dd></div>
        <div><dt>Prochaine action</dt><dd>{dateCourte(p.prochaine_action)}</dd></div>
        <div><dt>Source</dt><dd>{p.source}</dd></div>
      </dl>

      {p.produits_conseilles?.length > 0 && (
        <div className="nt-bloc">
          <h3>Produits à proposer</h3>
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
        <h3>Demander à l&apos;agent</h3>
        <div className="nt-chips">
          <button onClick={() => onDemande(`Prépare un e-mail de présentation pour ${p.entreprise} (${p.ville})`)}>Écrire l&apos;e-mail</button>
          <button onClick={() => onDemande(`Relance ${p.entreprise} (${p.ville}) dans 3 jours s'ils ne répondent pas`)}>Programmer une relance</button>
          <button onClick={() => onDemande(`Résume-moi ${p.entreprise} (${p.ville}) avant mon appel`)}>Préparer mon appel</button>
        </div>
      </div>

      {p.telephone && (
        <a className="nt-appeler" href={`tel:${p.telephone.replace(/\s/g, '')}`}>Appeler {p.contact_nom ?? p.entreprise}</a>
      )}

      {(activites.length > 0 || emails.length > 0) && (
        <div className="nt-bloc">
          <h3>Historique</h3>
          <ol className="nt-hist">
            {[
              ...activites.map((a) => ({ k: `a${a.id}`, t: a.cree_le, l: TYPE_LIBELLE[a.type] ?? a.type, r: a.resume })),
              ...emails.map((e) => ({ k: `e${e.id}`, t: e.cree_le, l: e.sens === 'sortant' ? 'E-mail envoyé' : 'E-mail reçu', r: e.objet })),
            ]
              .sort((a, b) => b.t.localeCompare(a.t))
              .map((h) => (
                <li key={h.k}><small>{depuis(h.t, maintenant)}</small><b>{h.l}</b><span>{h.r}</span></li>
              ))}
          </ol>
        </div>
      )}
    </aside>
  )
}

function EmailsVue({ emails, prospects, emailId, setEmailId, maintenant }: {
  emails: Email[]; prospects: Prospect[]; emailId: number | null; setEmailId: (n: number | null) => void; maintenant: number
}) {
  const [sens, setSens] = useState<'tous' | 'sortant' | 'entrant'>('tous')
  const nom = (id: number | null) => prospects.find((p) => p.id === id)?.entreprise
  const liste = emails.filter((e) => sens === 'tous' || e.sens === sens)
  const ouvert = emails.find((e) => e.id === emailId)
  return (
    <section>
      <header className="nt-head">
        <div>
          <h1>E-mails</h1>
          <p className="nt-sub">Les e-mails envoyés par l&apos;agent et les réponses reçues, triées automatiquement.</p>
        </div>
      </header>
      <div className="nt-filtres" role="tablist">
        {([['tous', 'Tous'], ['sortant', 'Envoyés'], ['entrant', 'Reçus']] as const).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={sens === k} className={sens === k ? 'on' : ''} onClick={() => setSens(k)}>{l}</button>
        ))}
      </div>
      {liste.length === 0 ? (
        <p className="nt-vide-txt">Aucun e-mail pour l&apos;instant. Ceux que l&apos;agent envoie apparaissent ici, avec le texte complet.</p>
      ) : (
        <div className="nt-mails">
          <ul>
            {liste.map((e) => (
              <li key={e.id}>
                <button className={emailId === e.id ? 'sel' : ''} onClick={() => setEmailId(e.id)}>
                  <span className="nt-mail-l1">
                    <b>{nom(e.prospect_id) ?? e.destinataire}</b>
                    <small>{depuis(e.cree_le, maintenant)}</small>
                  </span>
                  <span className="nt-mail-obj">{e.objet}</span>
                  <span className="nt-mail-tags">
                    <span className={`nt-tag ${e.sens === 'sortant' ? 'g' : 'b'}`}>{e.sens === 'sortant' ? 'Envoyé' : 'Reçu'}</span>
                    {e.categorie && <span className="nt-tag">{e.categorie}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {ouvert ? (
            <article className="nt-mail-lu">
              <button className="nt-fermer nt-mail-retour" onClick={() => setEmailId(null)} aria-label="Retour à la liste">
                <svg viewBox="0 0 24 24" width="18" height="18"><path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
              </button>
              <h2>{ouvert.objet}</h2>
              <p className="nt-mail-meta">{ouvert.sens === 'sortant' ? `À ${ouvert.destinataire}` : `De ${ouvert.destinataire}`} · {new Date(ouvert.cree_le).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })}</p>
              <div className="nt-mail-corps">{ouvert.corps}</div>
            </article>
          ) : (
            <p className="nt-mail-vide">Choisissez un e-mail pour le lire.</p>
          )}
        </div>
      )}
    </section>
  )
}

function Agent(props: {
  etat: Etat
  maintenant: number
  ouvert: boolean
  setOuvert: (b: boolean) => void
  enregistrer: (fn: (t: string) => void) => void
  rafraichir: () => Promise<void>
  masque: boolean
}) {
  const { etat, maintenant, ouvert, setOuvert, enregistrer, rafraichir, masque } = props
  const [texte, setTexte] = useState('')
  const [enAttente, setEnAttente] = useState<{ texte: string; t: number }[]>([])
  const [erreur, setErreur] = useState('')
  const fil = useRef<HTMLDivElement>(null)
  const champ = useRef<HTMLTextAreaElement>(null)

  const messages = etat.messages
  const dernierAgent = [...messages].reverse().find((m) => m.auteur === 'agent')
  const dernierVous = [...messages].reverse().find((m) => m.auteur === 'vous')
  const travaille =
    enAttente.length > 0 ||
    (!!dernierVous && (!dernierAgent || new Date(dernierVous.cree_le) > new Date(dernierAgent.cree_le)) && maintenant - new Date(dernierVous.cree_le).getTime() < 10 * 60 * 1000)

  // Les messages optimistes disparaissent quand le serveur les renvoie.
  useEffect(() => {
    setEnAttente((l) => l.filter((m) => !messages.some((x) => x.auteur === 'vous' && x.texte === m.texte)))
  }, [messages])

  useEffect(() => {
    fil.current?.scrollTo({ top: fil.current.scrollHeight, behavior: 'smooth' })
  }, [messages.length, enAttente.length, travaille])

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
      <aside className={`nt-agent ${ouvert ? 'ouvert' : ''} ${masque ? 'masque' : ''}`} aria-label="Agent commercial">
        <div className="nt-agent-head">
          <span className={`nt-pulse ${travaille ? 'actif' : ''}`} aria-hidden />
          <div>
            <b>Votre agent commercial</b>
            <small>{travaille ? 'Au travail…' : 'Disponible · répond aussi sur Discord'}</small>
          </div>
          <button className="nt-fermer nt-agent-x" onClick={() => setOuvert(false)} aria-label="Réduire">
            <svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
          </button>
        </div>

        <div className="nt-fil" ref={fil} data-lenis-prevent>
          {messages.length === 0 && enAttente.length === 0 && (
            <div className="nt-accueil">
              <p>Bonjour Julien. Je connais votre gamme et vos clients. Donnez-moi une zone et un type d&apos;entreprise : je les trouve, je choisis les produits à leur proposer et je leur écris.</p>
              <div className="nt-chips col">
                {SUGGESTIONS.map((s) => <button key={s} onClick={() => envoyer(s)}>{s}</button>)}
              </div>
            </div>
          )}
          {messages.map((m) => (
            <div key={m.id} className={`nt-msg ${m.auteur === 'agent' ? 'ag' : 'me'}`}>
              <p>{m.texte}</p>
              <small>{m.canal === 'discord' ? 'Discord · ' : ''}{depuis(m.cree_le, maintenant)}</small>
            </div>
          ))}
          {enAttente.map((m) => (
            <div key={m.t} className="nt-msg me envoi"><p>{m.texte}</p><small>Envoi…</small></div>
          ))}
          {travaille && (
            <div className="nt-msg ag nt-ecrit" aria-live="polite">
              <span /><span /><span />
              <em>L&apos;agent travaille sur votre demande</em>
            </div>
          )}
        </div>

        {erreur && <p className="nt-err" role="alert">{erreur}</p>}
        <form className="nt-saisie" onSubmit={(e) => { e.preventDefault(); void envoyer(texte) }}>
          <textarea
            ref={champ}
            rows={1}
            value={texte}
            placeholder="Demandez une tâche à votre agent…"
            onChange={(e) => setTexte(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void envoyer(texte) } }}
            aria-label="Message à l'agent"
          />
          <button type="submit" disabled={!texte.trim()} aria-label="Envoyer">
            <svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </form>
      </aside>

      {!ouvert && !masque && (
        <button className="nt-agent-fab" onClick={() => { setOuvert(true); setTimeout(() => champ.current?.focus(), 50) }}>
          <span className={`nt-pulse ${travaille ? 'actif' : ''}`} aria-hidden />
          Agent
        </button>
      )}
    </>
  )
}
