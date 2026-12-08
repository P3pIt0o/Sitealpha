/** Contenu partagé entre la section « Agents IA » de l'accueil et la page /agents-ia. */

export type AgentLogRow = { time: string; what: string; detail: string; status: 'done' | 'wait' }

/** Journée type, présentée comme un exemple (ce n'est pas un vrai client). */
export const agentDay: AgentLogRow[] = [
  { time: '07:30', what: 'Publication Instagram du jour rédigée et programmée', detail: 'Au meilleur horaire de votre audience', status: 'done' },
  { time: '08:10', what: '3 clients relancés', detail: 'Aucune nouvelle depuis plus de 2 mois', status: 'done' },
  { time: '10:45', what: "Devis préparé pour la demande d'hier soir", detail: 'Prêt à partir dès votre accord', status: 'wait' },
  { time: '14:20', what: 'Réponses aux questions reçues en message', detail: 'Horaires, tarifs, disponibilités', status: 'done' },
  { time: '18:00', what: 'Point de la journée envoyé sur votre téléphone', detail: 'Ce qui a été fait, ce qui attend votre accord', status: 'done' },
]

export type AgentCapability = { key: 'content' | 'clients' | 'admin' | 'report'; title: string; desc: string }

export const agentCapabilities: AgentCapability[] = [
  { key: 'content', title: 'Contenus et réseaux', desc: 'Il écrit, prépare les visuels et programme vos publications, dans votre ton.' },
  { key: 'clients', title: 'Clients et relances', desc: 'Il répond aux messages, relance au bon moment et ne laisse rien filer.' },
  { key: 'admin', title: 'Administratif', desc: 'Devis, e-mails, suivi des factures : il prépare, vous signez.' },
  { key: 'report', title: 'Point chaque semaine', desc: "Vos chiffres, ce qui marche, ce qu'il propose de faire ensuite." },
]

export const agentSteps = [
  { title: 'Un appel de 30 minutes', desc: "On regarde ce qui vous prend du temps chaque semaine et ce que l'agent peut prendre en charge." },
  { title: 'Votre agent sur mesure', desc: 'Nous le construisons et le branchons sur vos outils : réseaux, messagerie, agenda, documents.' },
  { title: "Un suivi toute l'année", desc: "Nous l'ajustons avec vous, il apprend de vos retours et gagne en autonomie." },
]

export const agentFaq = [
  {
    q: "Qu'est-ce qu'un agent IA pour une entreprise ?",
    a: "Un agent IA est un assistant logiciel qui exécute des tâches à votre place, de bout en bout : il rédige, envoie, relance, classe et vous rend compte. Contrairement à un simple chatbot qui répond à des questions, il agit dans vos outils (réseaux sociaux, messagerie, agenda, documents) selon des règles que vous fixez.",
  },
  {
    q: 'Quelles tâches un agent IA peut-il prendre en charge ?',
    a: "Les tâches répétitives et bien définies : publier sur les réseaux sociaux, répondre aux questions fréquentes, relancer des clients, préparer des devis ou des e-mails, suivre des statistiques et faire un point régulier. Tout ce qui engage votre entreprise (un devis, un prix, un message sensible) reste soumis à votre validation.",
  },
  {
    q: "Faut-il des compétences techniques pour utiliser un agent IA ?",
    a: "Non. Nous concevons, installons et réglons l'agent pour vous. Au quotidien, vous échangez avec lui en langage naturel et vous validez ce qu'il propose, depuis votre téléphone.",
  },
  {
    q: 'Mes données restent-elles confidentielles ?',
    a: "Oui. C'est vous qui décidez de ce que l'agent peut voir et faire : il n'accède qu'aux outils que vous lui ouvrez, avec des accès limités au strict nécessaire, et vous pouvez les retirer à tout moment. Chaque agent est construit pour une seule entreprise ; vos informations ne servent à personne d'autre.",
  },
  {
    q: 'Combien coûte un agent IA sur mesure ?',
    a: "Le prix dépend des tâches confiées et des outils à connecter. Après un premier appel de 30 minutes, nous vous faisons une proposition claire, mise en place et suivi compris.",
  },
  {
    q: 'Travaillez-vous uniquement à Genève ?',
    a: "Nous sommes basés dans le Grand Genève, côté Pays de Gex, et nous accompagnons des entreprises à Genève, dans toute la Suisse romande, à Annecy et partout en France. La mise en place se fait à distance ; on peut aussi se voir sur place autour de Genève.",
  },
]
