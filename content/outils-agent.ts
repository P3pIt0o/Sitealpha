/**
 * Pages dédiées aux outils reliés à l'agent (pastilles de l'animation « Comment naît votre agent »).
 * Aucun chiffre ni témoignage : uniquement ce que fait l'agent et comment on le règle.
 */
export type Outil = {
  slug: string
  nom: string
  titre: string
  description: string
  intro: string
  taches: { t: string; d: string }[]
  autonomie: { niveau: string; d: string }[]
  exemple: { demande: string; reponse: string }
  faq: { q: string; a: string }[]
}

export const OUTILS: Outil[] = [
  {
    slug: 'agenda',
    nom: 'Agenda',
    titre: 'Votre agent IA gère votre agenda',
    description:
      "Un agent IA relié à votre agenda : il propose des créneaux à vos clients, note les rendez-vous, prévient en cas de changement et vous prépare votre journée. Vous décidez de ce qu'il peut faire seul.",
    intro:
      "Votre agenda reste le vôtre. L'agent le lit, vous aide à le remplir et à le tenir à jour, avec exactement les droits que vous lui donnez.",
    taches: [
      { t: 'Proposer des créneaux libres', d: "Quand un client demande un rendez-vous, l'agent regarde vos disponibilités et lui propose les créneaux qui vous arrangent, selon vos règles (horaires, temps de trajet, jours off)." },
      { t: 'Noter les rendez-vous', d: "Une fois le créneau choisi, il crée l'événement avec le nom du client, ses coordonnées et l'objet du rendez-vous." },
      { t: 'Rappeler et confirmer', d: "La veille, il envoie un rappel au client et vous signale ceux qui n'ont pas confirmé." },
      { t: 'Gérer les changements', d: "Un client annule ou veut décaler : l'agent propose de nouveaux créneaux et met l'agenda à jour, ou vous demande d'abord votre accord." },
      { t: 'Préparer votre journée', d: "Chaque matin, il vous envoie le programme du jour dans votre discussion : rendez-vous, adresses, points à ne pas oublier." },
    ],
    autonomie: [
      { niveau: 'Il vous propose, vous validez', d: "Chaque rendez-vous vous est soumis avant d'être confirmé au client. C'est le réglage de départ." },
      { niveau: 'Il confirme seul dans un cadre fixé', d: 'Par exemple : les créneaux libres en semaine, pour des prestations habituelles. Le reste vous est soumis.' },
      { niveau: 'Il gère l’agenda au quotidien', d: 'Il confirme, décale et rappelle seul, et vous fait un point régulier. Vous pouvez reprendre la main à tout moment.' },
    ],
    exemple: {
      demande: 'Un client demande un rendez-vous jeudi en fin de journée.',
      reponse: "Jeudi, vous êtes libre à 16 h 30 et à 18 h. Je propose les deux au client ? Il a déjà pris rendez-vous en mars, même adresse.",
    },
    faq: [
      { q: 'Quels agendas sont compatibles ?', a: 'Les agendas courants comme Google Agenda ou Outlook, et les outils de réservation qui proposent un accès. Nous vérifions votre cas lors de l’étude de vos besoins.' },
      { q: 'Peut-il réserver sans me demander ?', a: 'Seulement si vous le décidez, et dans le cadre que vous fixez. Au départ, chaque rendez-vous vous est soumis.' },
    ],
  },
  {
    slug: 'messagerie',
    nom: 'Messagerie',
    titre: 'Votre agent IA répond à vos messages',
    description:
      "Un agent IA relié à votre messagerie : il trie vos e-mails et messages, prépare les réponses avec votre ton, relance les clients et vous signale l'important. Vous choisissez ce qu'il envoie seul.",
    intro:
      "Les messages arrivent toute la journée, souvent quand vous êtes occupé. L'agent les lit, prépare les réponses et vous fait gagner les allers-retours, sans jamais parler à votre place sans votre accord.",
    taches: [
      { t: 'Trier ce qui arrive', d: "Il distingue les demandes de clients, les devis à faire, les factures, les relances et le reste, et vous signale ce qui est urgent." },
      { t: 'Préparer les réponses', d: "Pour les questions courantes (tarifs, disponibilités, adresse, délais), il rédige une réponse avec vos informations et votre façon de parler." },
      { t: 'Relancer', d: "Un devis sans réponse, un client qui n'a pas confirmé : il prépare la relance au bon moment." },
      { t: 'Résumer les longues conversations', d: 'Il vous donne l’essentiel en quelques lignes et ce qu’il reste à faire.' },
      { t: 'Vous prévenir', d: "Ce qui demande votre décision vous arrive dans votre discussion avec l'agent, avec une réponse déjà préparée." },
    ],
    autonomie: [
      { niveau: 'Il prépare, vous envoyez', d: "Toutes les réponses restent en brouillon jusqu'à votre accord. C'est le réglage de départ." },
      { niveau: 'Il répond seul aux questions simples', d: 'Horaires, adresse, prix publics : il répond directement. Le reste vous est soumis.' },
      { niveau: 'Il gère la relation au quotidien', d: 'Il répond, relance et vous fait un point régulier. Les sujets sensibles vous restent toujours réservés.' },
    ],
    exemple: {
      demande: 'Un client écrit pendant que vous êtes en rendez-vous : « Vous êtes dispo samedi et c’est combien ? »',
      reponse: "J'ai préparé la réponse avec votre tarif et vos deux créneaux de samedi. Je l'envoie ?",
    },
    faq: [
      { q: 'Quelles messageries sont possibles ?', a: 'L’e-mail en priorité, et selon les cas les messages de votre site ou d’autres canaux qui proposent un accès. Nous le voyons ensemble lors de l’étude de vos besoins.' },
      { q: 'Mes clients sauront-ils que c’est un agent ?', a: 'C’est vous qui décidez de la signature et du ton. Tant que vous validez chaque envoi, rien ne part sans vous.' },
    ],
  },
  {
    slug: 'reseaux',
    nom: 'Réseaux',
    titre: 'Votre agent IA s’occupe de vos réseaux sociaux',
    description:
      "Un agent IA pour vos réseaux sociaux : idées de publications, textes, programmation et réponses aux commentaires, avec votre validation au niveau que vous choisissez.",
    intro:
      "Publier régulièrement demande du temps que vous n'avez pas toujours. L'agent vous propose les publications, les prépare et les programme quand vous lui dites oui.",
    taches: [
      { t: 'Proposer des idées', d: 'À partir de votre activité, de la saison et de ce qui a bien marché, il propose des sujets de publication.' },
      { t: 'Écrire les textes', d: 'Légendes et descriptions avec votre ton, à partir de vos photos et de vos réalisations.' },
      { t: 'Programmer', d: 'Il prépare un calendrier et programme les publications validées aux bons horaires.' },
      { t: 'Répondre aux commentaires', d: 'Il prépare les réponses aux commentaires et aux messages reçus sur vos comptes.' },
      { t: 'Faire le point', d: 'Régulièrement, il vous dit ce qui a fonctionné et ce qu’il propose pour la suite.' },
    ],
    autonomie: [
      { niveau: 'Il propose, vous validez', d: 'Chaque publication vous est montrée avant d’être programmée. C’est le réglage de départ.' },
      { niveau: 'Il publie un calendrier validé', d: 'Vous validez le mois en une fois, il publie au fil des jours.' },
      { niveau: 'Il anime vos comptes', d: 'Il publie et répond aux commentaires simples seul, et vous signale le reste.' },
    ],
    exemple: {
      demande: 'Vous lui envoyez trois photos d’un chantier terminé.',
      reponse: "J'ai préparé une publication avant/après et une story. Je les programme demain à 18 h ?",
    },
    faq: [
      { q: 'Quels réseaux ?', a: 'Les réseaux les plus utilisés par les entreprises, comme Instagram, Facebook ou LinkedIn, selon les accès disponibles pour votre compte.' },
      { q: 'Faut-il fournir les photos ?', a: 'Oui, les meilleures publications partent de vos vraies photos. L’agent s’occupe des textes et de la programmation.' },
    ],
  },
  {
    slug: 'documents',
    nom: 'Documents',
    titre: 'Votre agent IA prépare vos documents',
    description:
      "Un agent IA pour vos documents : devis, comptes rendus, récapitulatifs et recherche dans vos fichiers, préparés à partir de vos informations et validés par vous.",
    intro:
      "Devis, comptes rendus, documents clients : l'agent les prépare à partir de vos modèles et de vos informations, et retrouve en quelques secondes ce que vous cherchez.",
    taches: [
      { t: 'Préparer les devis', d: 'À partir de vos tarifs et de la demande du client, il prépare un devis dans votre modèle, prêt à relire.' },
      { t: 'Rédiger les comptes rendus', d: "Après un rendez-vous, vous lui dictez l'essentiel, il le met en forme." },
      { t: 'Retrouver une information', d: 'Un ancien devis, un contrat, une adresse : il cherche dans les documents auxquels vous lui donnez accès.' },
      { t: 'Faire des récapitulatifs', d: 'Devis en attente, factures à relancer, travaux de la semaine : il vous fait la liste.' },
    ],
    autonomie: [
      { niveau: 'Il prépare, vous relisez', d: "Aucun document ne part chez un client sans votre relecture. C'est le réglage de départ." },
      { niveau: 'Il envoie les documents simples', d: 'Par exemple un récapitulatif ou un document déjà validé une fois.' },
      { niveau: 'Il gère le suivi', d: 'Il envoie, relance et classe, et vous signale ce qui demande votre décision.' },
    ],
    exemple: {
      demande: 'Un client demande un devis pour la même prestation que le mois dernier.',
      reponse: "Devis prêt, repris du modèle de novembre avec vos tarifs actuels. Je vous l'affiche pour relecture ?",
    },
    faq: [
      { q: 'Où sont rangés mes documents ?', a: 'Là où ils sont déjà : votre espace de stockage ou vos outils. L’agent n’accède qu’aux dossiers que vous choisissez.' },
      { q: 'Peut-il faire mes factures ?', a: 'Il peut les préparer à partir de vos outils de facturation. L’envoi reste soumis à votre validation tant que vous le souhaitez.' },
    ],
  },
]

export const outilParSlug = (slug: string) => OUTILS.find((o) => o.slug === slug)
export const slugOutil = (nom: string) => OUTILS.find((o) => o.nom === nom)?.slug
