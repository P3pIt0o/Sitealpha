import type { Article } from './blog'

/** Articles « Agents IA » (décembre 2026) : mots-clés agent IA, agent IA entreprise, Genève, Suisse romande. */
export const agentArticles: Article[] = [
  {
    slug: 'agent-ia-entreprise-definition-exemples',
    title: "Agent IA pour entreprise : ce que c'est, exemples concrets et mise en place",
    seoTitle: "Agent IA pour entreprise : définition, exemples et mise en place",
    description:
      "Qu'est-ce qu'un agent IA pour une entreprise ? Définition simple, exemples concrets de tâches confiées à un agent dans une PME, limites à connaître et étapes de mise en place.",
    keywords: [
      'agent IA',
      'agent IA entreprise',
      "qu'est-ce qu'un agent IA",
      'exemple agent IA',
      'agent IA PME',
      'intelligence artificielle entreprise',
    ],
    category: 'Agents IA',
    date: '2026-12-07',
    updated: '2026-12-07',
    readingMinutes: 7,
    excerpt:
      "Un agent IA ne se contente pas de répondre : il agit dans vos outils et vous rend compte. Définition, exemples et méthode pour en installer un dans une PME.",
    content: [
      {
        type: 'p',
        text: "Un agent IA pour entreprise est un assistant logiciel qui exécute des tâches de bout en bout à la place d'une personne : il rédige, envoie, relance, classe et rend compte, dans les outils que l'entreprise utilise déjà. Il suit des règles fixées par le dirigeant et lui demande son accord pour tout ce qui engage l'entreprise.",
      },
      {
        type: 'p',
        text: "Le terme circule partout depuis quelques mois, souvent mélangé avec « chatbot » ou « assistant ». Voici une définition simple, des exemples concrets pour une PME, et la façon dont on met un agent en place sans y passer des semaines.",
      },
      { type: 'h2', text: "Agent IA : une définition simple" },
      {
        type: 'p',
        text: "Un agent IA combine trois choses : un modèle de langage qui comprend et rédige, un accès à des outils (messagerie, réseaux sociaux, agenda, documents, logiciel de facturation), et des consignes qui décrivent ce qu'il doit faire, quand et dans quelles limites. C'est ce trio qui lui permet de passer de la parole aux actes.",
      },
      {
        type: 'ul',
        items: [
          "Il comprend une demande ou repère une situation (un client sans nouvelles, un message en attente).",
          "Il décide de l'action à mener selon vos règles.",
          "Il agit dans l'outil concerné, puis vous rend compte de ce qu'il a fait.",
        ],
      },
      { type: 'h2', text: "Exemples concrets de tâches confiées à un agent IA" },
      { type: 'h3', text: 'Les réseaux sociaux' },
      {
        type: 'p',
        text: "L'agent rédige les publications à partir de vos réalisations et de votre ton, prépare les visuels et les programme aux heures où votre audience est active. Chaque semaine, il regarde ce qui a fonctionné et ajuste les sujets suivants.",
      },
      { type: 'h3', text: 'La relation client' },
      {
        type: 'p',
        text: "Il répond aux questions fréquentes (horaires, tarifs, disponibilités), relance les clients qui n'ont pas donné de nouvelles depuis longtemps et vous signale les messages qui demandent une vraie réponse de votre part.",
      },
      { type: 'h3', text: "L'administratif" },
      {
        type: 'p',
        text: "À partir d'une demande reçue, il prépare un devis ou un e-mail que vous n'avez plus qu'à valider. Il suit les factures en attente et vous prévient avant qu'un retard ne devienne un problème.",
      },
      { type: 'h3', text: 'Le pilotage' },
      {
        type: 'p',
        text: "Une fois par semaine, il vous envoie un point court : ce qui a été fait, vos chiffres clés, ce qui marche et ce qu'il propose de faire ensuite.",
      },
      {
        type: 'callout',
        text: "Chez Sitealpha, nos propres agents gèrent chaque jour nos publications, suivent nos statistiques et participent au développement de nos logiciels. C'est ce même fonctionnement que nous installons chez nos clients.",
      },
      { type: 'h2', text: "Ce qu'un agent IA ne doit pas faire seul" },
      {
        type: 'p',
        text: "Un bon agent sait où s'arrête son rôle. Les prix, les engagements contractuels, les réponses à une réclamation ou tout message sensible doivent passer par vous. L'agent prépare, vous décidez. C'est la condition pour lui faire confiance sur le reste.",
      },
      { type: 'h2', text: 'Comment mettre en place un agent IA dans une PME' },
      {
        type: 'ol',
        items: [
          "Lister les tâches répétitives de la semaine et le temps qu'elles prennent.",
          "Choisir deux ou trois tâches bien définies pour commencer, plutôt que tout automatiser d'un coup.",
          "Connecter l'agent aux outils concernés, avec des accès limités au strict nécessaire.",
          "Écrire ses règles : ce qu'il fait seul, ce qu'il soumet à validation, ce qu'il ne fait jamais.",
          "Le suivre pendant les premières semaines et corriger ses consignes à partir de vos retours.",
        ],
      },
      { type: 'h2', text: 'En résumé' },
      {
        type: 'p',
        text: "Un agent IA, c'est un collaborateur logiciel qui prend en charge le répétitif, agit dans vos outils et vous laisse les décisions. Bien cadré, il libère du temps chaque semaine sans vous faire perdre la main sur votre entreprise.",
      },
    ],
    faq: [
      {
        q: 'Un agent IA remplace-t-il un salarié ?',
        a: "Non. Il prend en charge des tâches répétitives et bien définies. Les décisions, la relation humaine et tout ce qui engage l'entreprise restent entre vos mains.",
      },
      {
        q: 'Faut-il changer de logiciels pour utiliser un agent IA ?',
        a: "En général, non. L'agent se branche sur les outils que vous utilisez déjà : messagerie, réseaux sociaux, agenda, documents.",
      },
      {
        q: 'Combien de temps faut-il pour mettre en place un agent IA ?',
        a: "Pour deux ou trois tâches bien définies, la mise en place se compte en jours plutôt qu'en mois. L'agent s'affine ensuite au fil des semaines, à partir de vos retours.",
      },
    ],
  },
  {
    slug: 'agent-ia-ou-chatbot-difference-pme',
    title: 'Agent IA ou chatbot : quelle différence pour une PME ?',
    seoTitle: 'Agent IA ou chatbot : quelle différence pour une PME ?',
    description:
      "Chatbot et agent IA ne font pas le même travail. Différences concrètes, exemples dans une PME de Suisse romande et critères pour choisir la bonne solution.",
    keywords: ['agent IA vs chatbot', 'chatbot entreprise', 'agent IA', 'différence agent IA chatbot', 'assistant IA PME'],
    category: 'Agents IA',
    date: '2026-12-07',
    updated: '2026-12-07',
    readingMinutes: 5,
    excerpt:
      "Le chatbot répond, l'agent IA agit. Une différence qui change ce que vous pouvez confier à la machine, et ce que vous gagnez en temps.",
    content: [
      {
        type: 'p',
        text: "La différence entre un chatbot et un agent IA tient en une phrase : le chatbot répond, l'agent IA agit. Un chatbot discute avec vos visiteurs ; un agent IA exécute des tâches dans vos outils, prend des initiatives selon vos règles et vous rend compte.",
      },
      { type: 'h2', text: "Le chatbot : répondre aux questions" },
      {
        type: 'p',
        text: "Un chatbot est installé sur un site ou une messagerie. Il répond aux questions des visiteurs à partir d'une base d'informations : horaires, tarifs, conditions. Il est utile pour désengorger les questions fréquentes, mais son rôle s'arrête à la conversation.",
      },
      { type: 'h2', text: "L'agent IA : faire le travail" },
      {
        type: 'p',
        text: "Un agent IA va plus loin. Il peut répondre, mais surtout agir : programmer une publication, relancer un client, préparer un devis, mettre à jour un tableau, envoyer un compte rendu. Il travaille même quand personne ne lui parle, parce qu'il repère lui-même les situations qui demandent une action.",
      },
      { type: 'h2', text: 'Les différences en pratique' },
      {
        type: 'ul',
        items: [
          "Déclenchement : le chatbot attend une question, l'agent agit aussi de sa propre initiative.",
          "Outils : le chatbot reste dans la conversation, l'agent travaille dans vos logiciels.",
          "Résultat : le chatbot donne une information, l'agent livre une tâche terminée.",
          "Contrôle : un agent bien conçu vous soumet ce qui engage l'entreprise avant d'agir.",
          "Suivi : l'agent vous rend compte régulièrement de ce qu'il a fait.",
        ],
      },
      { type: 'h2', text: 'Exemple dans une PME' },
      {
        type: 'p',
        text: "Un client écrit un dimanche soir pour demander un devis. Le chatbot lui répond que l'entreprise reviendra vers lui. L'agent IA, lui, prépare le devis à partir de vos tarifs, vous le soumet le lundi matin, puis l'envoie dès votre accord et relance le client trois jours plus tard s'il n'a pas répondu.",
      },
      { type: 'h2', text: 'Que choisir ?' },
      {
        type: 'p',
        text: "Si votre besoin se limite à répondre aux mêmes questions sur votre site, un chatbot suffit. Si vous voulez gagner du temps sur des tâches entières (publier, relancer, préparer, suivre), c'est un agent IA qu'il vous faut. Beaucoup d'entreprises commencent par un agent qui couvre aussi les réponses aux questions fréquentes.",
      },
    ],
    faq: [
      {
        q: "Un agent IA peut-il aussi faire office de chatbot ?",
        a: "Oui. Répondre aux questions fait partie de ce qu'il sait faire, en plus des actions qu'il mène dans vos outils.",
      },
      {
        q: 'Un agent IA peut-il envoyer des messages sans mon accord ?',
        a: "Seulement si vous l'autorisez, et pour les cas que vous définissez. Tout ce qui engage l'entreprise peut être soumis à votre validation.",
      },
    ],
  },
  {
    slug: 'taches-agent-ia-pme-suisse-romande',
    title: "5 tâches qu'un agent IA peut prendre en charge dans une PME de Suisse romande",
    seoTitle: "5 tâches à confier à un agent IA dans une PME (Genève, Suisse romande)",
    description:
      "Publications, relances, devis, réponses aux clients, point hebdomadaire : cinq tâches concrètes qu'une PME de Genève ou de Suisse romande peut confier à un agent IA dès maintenant.",
    keywords: [
      'agent IA Genève',
      'agent IA Suisse romande',
      'automatisation IA PME',
      'agent IA PME',
      'gagner du temps PME',
    ],
    category: 'Agents IA',
    date: '2026-12-07',
    updated: '2026-12-07',
    readingMinutes: 6,
    excerpt:
      "Inutile de tout automatiser : voici les cinq tâches qui rapportent le plus vite quand on les confie à un agent IA.",
    content: [
      {
        type: 'p',
        text: "Les tâches à confier en premier à un agent IA sont celles qui reviennent chaque semaine, suivent toujours le même schéma et passent souvent à la trappe quand l'activité s'accélère. Voici les cinq qui reviennent le plus dans les PME et chez les indépendants de Genève et de Suisse romande.",
      },
      { type: 'h2', text: '1. Publier régulièrement sur les réseaux sociaux' },
      {
        type: 'p',
        text: "La régularité est ce qui manque le plus. L'agent rédige à partir de vos réalisations, respecte votre ton, programme les publications aux bons horaires et vous propose chaque semaine les sujets suivants.",
      },
      { type: 'h2', text: '2. Relancer les clients au bon moment' },
      {
        type: 'p',
        text: "Un client satisfait qui n'a pas eu de nouvelles depuis plusieurs mois est un client qui peut revenir. L'agent repère ces clients et leur écrit un message personnalisé, au moment que vous avez défini.",
      },
      { type: 'h2', text: '3. Préparer devis et e-mails' },
      {
        type: 'p',
        text: "À partir d'une demande reçue, l'agent prépare le devis ou la réponse avec vos tarifs et vos formulations. Vous relisez, vous validez, il envoie. Le délai de réponse baisse, et c'est souvent lui qui fait signer.",
      },
      { type: 'h2', text: '4. Répondre aux questions fréquentes' },
      {
        type: 'p',
        text: "Horaires, zone d'intervention, délais, conditions : l'agent répond sur votre messagerie et vous transmet uniquement les demandes qui méritent votre attention.",
      },
      { type: 'h2', text: '5. Faire le point chaque semaine' },
      {
        type: 'p',
        text: "Un message court, chaque lundi : ce qui a été fait, les chiffres de la semaine, ce qui fonctionne et ce que l'agent propose de faire ensuite. Vous gardez la vision d'ensemble sans ouvrir dix outils.",
      },
      {
        type: 'callout',
        text: "Commencez par deux de ces tâches. Une fois que l'agent les maîtrise et que vous lui faites confiance, ajoutez les suivantes.",
      },
      { type: 'h2', text: 'Et la confidentialité ?' },
      {
        type: 'p',
        text: "Un agent sérieux n'accède qu'aux outils que vous lui ouvrez, avec des droits limités. Il est construit pour une seule entreprise, et vous pouvez retirer ses accès à tout moment.",
      },
    ],
    faq: [
      {
        q: "Un agent IA convient-il à un indépendant ?",
        a: "Oui, c'est même là qu'il fait le plus de différence : il prend en charge ce que l'indépendant n'a pas le temps de faire quand il est sur le terrain.",
      },
      {
        q: "Peut-on travailler avec un prestataire basé à Genève à distance ?",
        a: "Oui. La mise en place se fait à distance pour toute la Suisse romande et la France ; une rencontre sur place reste possible autour de Genève.",
      },
    ],
  },
  {
    slug: 'creer-agent-ia-entreprise-etapes-cout',
    title: 'Créer un agent IA pour son entreprise : étapes, coût et pièges à éviter',
    seoTitle: 'Créer un agent IA pour son entreprise : étapes, coût, pièges',
    description:
      "Comment créer un agent IA pour son entreprise ? Les étapes de la mise en place, ce qui compose le coût d'un agent IA sur mesure et les erreurs les plus fréquentes.",
    keywords: ['créer un agent IA', 'combien coûte un agent IA', 'agent IA sur mesure', 'mettre en place un agent IA', 'agent IA entreprise'],
    category: 'Agents IA',
    date: '2026-12-07',
    updated: '2026-12-07',
    readingMinutes: 7,
    excerpt:
      "Un agent IA utile ne s'improvise pas. Les étapes pour le créer, ce qui fait varier le prix et les pièges qui font échouer la plupart des projets.",
    content: [
      {
        type: 'p',
        text: "Créer un agent IA pour son entreprise se fait en quatre temps : choisir les tâches, connecter les outils, écrire les règles, puis suivre l'agent pendant ses premières semaines. Le coût dépend surtout du nombre de tâches et d'outils à connecter, et du niveau de suivi souhaité.",
      },
      { type: 'h2', text: 'Étape 1 : choisir les bonnes tâches' },
      {
        type: 'p',
        text: "Partez de votre semaine réelle. Notez ce qui revient, combien de temps ça prend et ce qui est souvent oublié. Les meilleures candidates sont répétitives, bien définies et sans enjeu juridique.",
      },
      { type: 'h2', text: 'Étape 2 : connecter les outils' },
      {
        type: 'p',
        text: "L'agent doit pouvoir lire et écrire là où le travail se fait : messagerie, réseaux sociaux, agenda, documents, logiciel de gestion. Chaque accès est limité à ce dont il a besoin, rien de plus.",
      },
      { type: 'h2', text: 'Étape 3 : écrire ses règles' },
      {
        type: 'p',
        text: "C'est l'étape qui fait la différence entre un gadget et un vrai collaborateur. On décrit votre métier, votre ton, vos tarifs, et surtout trois listes : ce que l'agent fait seul, ce qu'il soumet à votre accord, ce qu'il ne fait jamais.",
      },
      { type: 'h2', text: 'Étape 4 : le suivre et l’améliorer' },
      {
        type: 'p',
        text: "Les premières semaines, on relit ce qu'il produit et on ajuste ses consignes. Un agent bien suivi apprend de vos retours et gagne en autonomie ; un agent laissé seul dès le premier jour finit souvent désactivé.",
      },
      { type: 'h2', text: "Ce qui compose le coût d'un agent IA" },
      {
        type: 'ul',
        items: [
          "La mise en place : analyse de vos tâches, connexion des outils, écriture des règles.",
          "Le fonctionnement : l'usage des services d'intelligence artificielle et des outils connectés.",
          "Le suivi : les ajustements et améliorations au fil des mois.",
        ],
      },
      {
        type: 'p',
        text: "Un agent qui gère deux tâches sur deux outils n'a pas le même coût qu'un agent qui pilote toute la communication et le suivi client d'une PME. C'est pourquoi un devis sérieux part toujours d'un échange sur vos besoins réels.",
      },
      { type: 'h2', text: 'Les pièges à éviter' },
      {
        type: 'ol',
        items: [
          "Vouloir tout automatiser d'un coup : commencez petit, élargissez ensuite.",
          "Laisser l'agent engager l'entreprise sans validation (prix, contrats, réclamations).",
          "Donner des accès trop larges « pour aller plus vite ».",
          "Oublier le suivi : sans retours, l'agent ne progresse pas.",
          "Choisir une solution générique qui ne connaît ni votre métier ni votre ton.",
        ],
      },
      { type: 'h2', text: 'En résumé' },
      {
        type: 'p',
        text: "Un agent IA utile se construit autour de votre activité, avec des règles claires et un suivi régulier. C'est ce qui permet de lui confier de plus en plus de travail en toute confiance.",
      },
    ],
    faq: [
      {
        q: 'Peut-on créer un agent IA soi-même ?',
        a: "C'est possible pour des usages simples, mais connecter les outils, écrire des règles fiables et sécuriser les accès demande du temps et de la méthode. Beaucoup de dirigeants préfèrent se faire accompagner.",
      },
      {
        q: 'Combien coûte un agent IA sur mesure ?',
        a: "Le prix dépend des tâches confiées, des outils à connecter et du suivi souhaité. Un premier échange permet d'établir une proposition claire, mise en place et suivi compris.",
      },
    ],
  },
]
