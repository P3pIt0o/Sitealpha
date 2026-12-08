import type { AgentCapability } from '@/content/agents'

/**
 * Visuel de chaque capacité de l'agent (publications, fiches clients, devis, point de la semaine).
 * Dans la page d'accueil, le fil conducteur le construit en chiffres binaires (data-bits) ; ailleurs il s'affiche tel quel.
 * Noms, montants et horaires d'exemple.
 */
const TUILES = [
  'radial-gradient(120% 90% at 30% 20%,#9fcbff 0,#2f6fc0 35%,#0d2346 75%)',
  'linear-gradient(160deg,#1a1d24,#3b414c 55%,#14171d)',
  'radial-gradient(90% 70% at 70% 30%,#e8eef7 0,#7d8aa0 30%,#1f2632 80%)',
  'linear-gradient(135deg,#0f2a4f,#4b97f3 60%,#cfe4ff)',
  'radial-gradient(100% 80% at 40% 60%,#3a4658 0,#151a22 70%)',
]

function Horloge() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l3 2" />
    </svg>
  )
}

export function CapaciteVisuel({ k }: { k: AgentCapability['key'] }) {
  if (k === 'content')
    return (
      <div className="cv-scene" aria-hidden>
        <div data-bits="" className="cv-feed">
          <div className="cv-feed-tete">
            <span className="cv-av"><i /></span>
            <b>votre_entreprise</b>
          </div>
          <div className="cv-grille">
            {TUILES.map((g) => (
              <i key={g} style={{ background: g }} />
            ))}
            <i className="cv-suivante">
              <Horloge />
              <span>Mar. 18:00</span>
            </i>
          </div>
        </div>
      </div>
    )
  if (k === 'clients')
    return (
      <div className="cv-scene" aria-hidden>
        <div data-bits="" className="cv-cli" style={{ right: 0, top: 0 }}>
          <em>MF</em>
          <b>Mme Favre</b>
          <time>il y a 2 min</time>
          <span>Demande un rendez-vous samedi</span>
          <mark>Réponse envoyée</mark>
        </div>
        <div data-bits="" className="cv-cli" style={{ right: 18, top: 96 }}>
          <em>JR</em>
          <b>J. Rochat</b>
          <time>hier</time>
          <span>Devis sans réponse depuis 5 jours</span>
          <mark>Relance programmée</mark>
        </div>
      </div>
    )
  if (k === 'admin')
    return (
      <div className="cv-scene" aria-hidden>
        <div data-bits="" className="cv-pap" style={{ left: 0, top: 8, rotate: '-5deg' }}>
          <b>DEVIS N° 214</b>
          <small>Mme Favre · 12/12</small>
          <ul>
            <li><span>Prestation</span><span>180,00</span></li>
            <li><span>Option</span><span>60,00</span></li>
            <li><span>Déplacement</span><span>15,00</span></li>
          </ul>
          <div className="cv-total"><span>Total</span><span>255,00 €</span></div>
        </div>
        <div data-bits="" className="cv-pap" style={{ left: 128, top: 30, rotate: '6deg' }}>
          <b>FACTURE N° 87</b>
          <small>J. Rochat · payée</small>
          <ul>
            <li><span>Prestation</span><span>140,00</span></li>
            <li><span>Remise</span><span>-10,00</span></li>
          </ul>
          <div className="cv-total"><span>Total</span><span>130,00 €</span></div>
        </div>
      </div>
    )
  return (
    <div className="cv-scene" aria-hidden>
      <div data-bits="" className="cv-chart" style={{ right: 0, top: 10 }}>
        <div className="cv-chart-tete">
          <b>Votre semaine</b>
          <span>rendez-vous</span>
        </div>
        <div className="cv-barres">
          {[38, 52, 44, 70, 92].map((h, i) => (
            <s key={i} style={{ height: `${h}%` }} />
          ))}
        </div>
        <div className="cv-jours">
          {['L', 'M', 'M', 'J', 'V'].map((d, i) => (
            <span key={i}>{d}</span>
          ))}
        </div>
      </div>
    </div>
  )
}
