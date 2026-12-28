import type { Question, Theme, ThemeId } from '../domain/types'

const FR_WAY = 'FR WAY'
const GUIDE = 'Guide du personnel (tes notes)'
/** Les sigles PN, AP et SP ne figurent pas dans le guide, qui ne cite que F-1, F-2 et F-3. */
const GRADES = 'Grades internes Uniqlo'
const SITE = 'uniqlo.com'
const TORAY = 'Toray'

type Choices = Question['choices']

// ---------------------------------------------------------------- Couleurs

interface Color {
  code: string
  /** Libellé de l'étiquette, suivi du français. */
  name: string
  /** Teinte approximative, pour la pastille. */
  hex: string
}

const colors: Color[] = [
  { code: '00', name: 'White (blanc)', hex: '#ffffff' },
  { code: '02', name: 'Light Gray (gris clair)', hex: '#d3d3d3' },
  { code: '03', name: 'Grey (gris)', hex: '#a3a3a3' },
  { code: '08', name: 'Dark Gray (gris foncé)', hex: '#4d4d4d' },
  { code: '09', name: 'Black (noir)', hex: '#111111' },
  { code: '10', name: 'Pink (rose)', hex: '#f8d3da' },
  { code: '11', name: 'Pink (rose)', hex: '#f3b6c2' },
  { code: '12', name: 'Pink (rose)', hex: '#ea94a6' },
  { code: '15', name: 'Red (rouge)', hex: '#c4161c' },
  { code: '18', name: 'Wine (bordeaux)', hex: '#6d1a2d' },
  { code: '30', name: 'Natural (naturel)', hex: '#e9e0cf' },
  { code: '31', name: 'Beige (beige)', hex: '#d6c3a1' },
  { code: '34', name: 'Brown (marron)', hex: '#9a7350' },
  { code: '37', name: 'Brown (marron)', hex: '#7a5436' },
  { code: '39', name: 'Dark Brown (marron foncé)', hex: '#46301f' },
  { code: '40', name: 'Cream (crème)', hex: '#f8efcf' },
  { code: '43', name: 'Yellow (jaune)', hex: '#f0c732' },
  { code: '52', name: 'Green (vert)', hex: '#a3c79a' },
  { code: '53', name: 'Green (vert)', hex: '#6fa56b' },
  { code: '54', name: 'Green (vert)', hex: '#4b8450' },
  { code: '58', name: 'Dark Green (vert foncé)', hex: '#1f4a34' },
  { code: '60', name: 'Light Blue (bleu clair)', hex: '#b5d3ea' },
  { code: '61', name: 'Blue (bleu)', hex: '#8ab6dc' },
  { code: '64', name: 'Blue (bleu)', hex: '#4f8cc4' },
  { code: '65', name: 'Blue (bleu)', hex: '#2f6fb0' },
  { code: '68', name: 'Blue (bleu)', hex: '#1f4f92' },
  { code: '69', name: 'Navy (bleu marine)', hex: '#1b2540' },
  { code: '70', name: 'Light Purple (violet clair)', hex: '#cfc0e0' },
  { code: '74', name: 'Purple (violet)', hex: '#75509b' },
]

/** Une seule entrée par nom : deux choix ne peuvent donc jamais désigner la même couleur. */
const distinctColors = colors.filter((c, i) => colors.findIndex((o) => o.name === c.name) === i)

const codesFor = (name: string) => colors.filter((c) => c.name === name).map((c) => c.code)

/**
 * Bonne réponse suivie de 3 voisines dans la liste. `shift` fait varier la place
 * de la bonne réponse parmi ses voisines, pour qu'elle ne soit pas toujours au milieu.
 */
function withNeighbours(list: readonly string[], answer: string, shift: number): Choices {
  const wanted = list.indexOf(answer) - (shift % 4)
  const start = Math.max(0, Math.min(wanted, list.length - 4))
  const others = list.slice(start, start + 4).filter((value) => value !== answer)
  return [answer, ...others] as Choices
}

const codeToColor: Question[] = colors.map((color, i) => {
  const codes = codesFor(color.name)
  const shared = codes.length > 1
  return {
    id: `couleur-${color.code}-nom`,
    theme: 'couleurs',
    prompt: `À quelle couleur correspond le code ${color.code} ?`,
    choices: withNeighbours(distinctColors.map((c) => c.name), color.name, i),
    explanation:
      `${color.code} = ${color.name}.` +
      (shared ? ` Plusieurs codes portent ce nom : ${codes.join(', ')}.` : ' Un seul code de la liste porte ce nom.'),
    source: SITE,
    verified: true,
  }
})

/** Seulement des couleurs dont le nom correspond à un code unique. */
const colorToCode: Question[] = ['00', '09', '30', '31', '69'].map((code, i) => {
  const color = colors.find((c) => c.code === code)!
  return {
    id: `couleur-${code}-code`,
    theme: 'couleurs',
    prompt: `Quel est le code de la couleur ${color.name} ?`,
    choices: withNeighbours(distinctColors.map((c) => c.code), code, i + 1),
    explanation: `${color.name} = ${code}.`,
    source: SITE,
    verified: true,
    swatch: color.hex,
  }
})

// ----------------------------------------------------------------- Tailles

const sizes = [
  { code: '002', name: 'XS' },
  { code: '003', name: 'S' },
  { code: '004', name: 'M' },
  { code: '005', name: 'L' },
  { code: '006', name: 'XL' },
  { code: '007', name: 'XXL' },
  { code: '008', name: '3XL' },
]
const sizeCodes = sizes.map((s) => s.code)
const sizeNames = sizes.map((s) => s.name)

const sizeQuestions: Question[] = sizes.flatMap((size, i): Question[] => [
  {
    id: `taille-${size.code}-nom`,
    theme: 'tailles',
    prompt: `Quelle taille correspond au code ${size.code} ?`,
    choices: withNeighbours(sizeNames, size.name, i),
    explanation: `${size.code} = ${size.name}. Repère : M = 004, puis un code de plus par taille au-dessus.`,
    source: SITE,
    verified: true,
  },
  {
    id: `taille-${size.code}-code`,
    theme: 'tailles',
    prompt: `Quel est le code de la taille ${size.name} ?`,
    choices: withNeighbours(sizeCodes, size.code, i + 2),
    explanation: `${size.name} = ${size.code}. La série va de 002 (XS) à 008 (3XL).`,
    source: SITE,
    verified: true,
  },
])

// --------------------------------------------------------------- Principes

const managementPrinciples = [
  'Répondre aux besoins de nos clients et créer de nouveaux clients.',
  'Mettre les bonnes idées en pratique, faire bouger le monde, changer la société et y contribuer.',
  "Rester autonome et indépendant, libre de l’influence de toute autre entreprise.",
  "Regarder les faits en face, s’adapter à l’évolution des temps et être moteur du changement.",
  "Laisser les employés agir de leur propre initiative et prendre conscience de leurs erreurs ; créer une organisation souple qui donne la priorité au travail d’équipe et au respect de chacun.",
  "Mobiliser les talents du monde entier et établir une identité d’entreprise unique. Devenir réellement mondial en développant des produits et des activités à l’attrait universel.",
  'Accorder la plus grande importance aux produits et à la surface de vente, seuls points de contact direct avec le client.',
  "Veiller à ce que tous les employés et tous les services ne fassent qu’un, en faisant ce qui est le mieux pour l’ensemble de l’entreprise.",
  "Faire preuve de rapidité, de motivation et d’une capacité à innover et à exécuter.",
  "Placer l’équité au-dessus de l’intérêt personnel, récompenser le bon travail, sanctionner les mauvais comportements et évaluer strictement sur les résultats.",
  'Améliorer les capacités de gestion et éliminer à fond le gaspillage pour atteindre une grande efficacité et des dividendes élevés, tout en restant attentif à la rentabilité.',
  "Analyser à fond les succès et les échecs passés, en retenir les leçons et s’y référer dans les actions suivantes.",
  'Être proactif et se lancer des défis. Ne pas fuir les difficultés ni éviter la concurrence.',
  'Se consacrer au professionnalisme et gagner grâce à des résultats supérieurs.',
  "Avoir une vision cohérente et à long terme, partagée par tous les employés. Pratiquer sans faillir les bases, faire ce qui est juste et correct, avancer dans la bonne direction et aller jusqu’au bout.",
  "Reconnaître que les clients emportent chez eux non seulement nos produits, mais aussi l’attitude de l’entreprise. Être sensible et regarder au-delà des apparences pour chercher l’essentiel.",
  "Toujours penser de façon positive, investir et placer de grands espoirs dans l’avenir, et dynamiser son entourage.",
  "Veiller à ce que chaque personne, chaque équipe et l’entreprise entière aient un but, une raison d’être et un concept clairs.",
  "Exiger le plus haut niveau d’éthique dans son activité et son travail.",
  "Être son critique le plus exigeant. Réexaminer et repenser ses actions et sa façon de faire pour s’améliorer et se renouveler.",
  "Éliminer toute discrimination au travail, notamment selon l’origine, la nationalité, l’âge ou le genre.",
  'Développer de nouvelles activités en synergie et devenir numéro un dans ces domaines.',
  "Garder une approche par projet et éviter de dresser des frontières. L’organisation existe pour que le travail soit fait ; employés et partenaires existent pour répondre aux besoins des clients.",
]

// ------------------------------------------------------- Questions rédigées

type Row = [id: string, prompt: string, choices: Choices, explanation: string, source?: string]

const build = (theme: ThemeId, defaultSource: string, rows: Row[]): Question[] =>
  rows.map(([id, prompt, choices, explanation, source = defaultSource]) => ({
    id, theme, prompt, choices, explanation, source, verified: true,
  }))

const frwayQuestions = build('frway', FR_WAY, [
  ['frway-devise', 'Quelle est la devise du groupe Fast Retailing ?', [
    'Changer les vêtements. Changer les idées reçues. Changer le monde.',
    'Changer la mode. Changer les habitudes. Changer la société.',
    'Changer les magasins. Changer les clients. Changer le monde.',
    'Changer les vêtements. Changer les prix. Changer le quotidien.',
  ], "Du plus concret au plus large : les vêtements, les idées reçues, puis le monde."],
  ['frway-mission-1', 'Quels vêtements la première mission du groupe veut-elle créer ?', [
    "D’excellents vêtements, à la valeur nouvelle et unique",
    'Des vêtements de luxe, produits en séries très limitées',
    'Des vêtements tendance, renouvelés chaque semaine en rayon',
    'Des vêtements techniques, réservés aux sportifs exigeants',
  ], "Et permettre aux gens du monde entier d’éprouver la joie, le bonheur et la satisfaction de les porter."],
  ['frway-mission-2', 'Selon la deuxième mission, comment le groupe cherche-t-il à grandir ?', [
    'En harmonie avec la société',
    'En rachetant ses rivaux',
    'En restant au Japon',
    'En réduisant ses équipes',
  ], "La deuxième mission : enrichir la vie des gens par des activités uniques, et se développer en harmonie avec la société."],
  ['frway-mission-role', "Qu’exprime la « Mission » du groupe ?", [
    "Sa raison d’être",
    'Son plan de vente',
    'Son règlement',
    'Son histoire',
  ], "La Mission dit pourquoi le groupe existe et ce que son activité apporte au monde."],
  ['frway-valeurs-role', 'À quoi servent les « Valeurs » du groupe ?', [
    'De référence pour prendre les décisions',
    'De barème pour calculer les primes',
    'De slogan pour la publicité',
    'De liste de contrôle à l’ouverture',
  ], "Elles guident les décisions par lesquelles le groupe accomplit sa mission."],
  ['frway-valeurs-nombre', 'Combien de valeurs (« Nos valeurs ») le FR WAY compte-t-il ?', ['4', '3', '6', '23'],
    '4 valeurs, 6 principes, 23 principes de management.'],
  ['frway-principes-nombre', 'Combien de principes (« Nos principes », hors management) le FR WAY compte-t-il ?', ['6', '4', '10', '23'],
    '4 valeurs, 6 principes, 23 principes de management.'],
  ['frway-aerc', 'Dans le FR WAY, que résume le sigle AERC ?', [
    'Les 4 valeurs', 'Les 6 principes', 'Les 3 promesses', 'Les 2 missions',
  ], "Une lettre par valeur, d’après les initiales anglaises : 4 lettres, 4 valeurs."],
  ['frway-dpamca', 'Dans le FR WAY, que résume le sigle DPA MCA ?', [
    'Les 6 principes', 'Les 4 valeurs', 'Les 3 promesses', 'Les 2 missions',
  ], "Une lettre par principe, d’après les initiales anglaises : 6 lettres, 6 principes."],
  ['frway-valeur-client', 'Selon la première valeur, de quel point de vue aborder les problèmes ?', [
    'Celui du client', 'Celui du fournisseur', 'Celui des actionnaires', 'Celui du responsable',
  ], 'Première valeur : aborder les problèmes du point de vue du client.'],
  ['frway-valeur-innovation', "Quelle valeur va avec « l’innovation » dans la même phrase du FR WAY ?", [
    'Le défi', 'La prudence', 'La tradition', 'La discrétion',
  ], "Deuxième valeur : accueillir l’innovation et les défis."],
  ['frway-valeur-individus', 'Pourquoi, selon les valeurs, respecter et soutenir chaque personne ?', [
    "Pour faire grandir l’entreprise et les personnes",
    'Pour réduire le nombre de responsables en magasin',
    'Pour que chacun travaille sans dépendre des autres',
    "Pour départager les employés lors d’une promotion",
  ], "La croissance visée est double : celle de l’entreprise et celle de chacun."],
  ['frway-valeur-ethique', "Complète la quatrième valeur : s’engager pour des normes éthiques et…", [
    'la droiture', 'la rapidité', 'la rentabilité', 'la créativité',
  ], "Quatrième valeur : s’engager pour l’éthique et la droiture, c’est-à-dire agir correctement."],
  ['frway-principe-client', 'Que demande le premier des 6 principes ?', [
    'Tout faire pour nos clients',
    'Vendre le plus possible',
    'Privilégier les clients fidèles',
    'Laisser les clients seuls',
  ], "Premier principe : faire tout ce qui est possible pour nos clients."],
  ['frway-principe-excellence', "Le deuxième principe demande de rechercher l’excellence et de viser…", [
    'le plus haut niveau possible',
    'la moyenne des magasins',
    'un résultat acceptable',
    'le record de la veille',
  ], "Rechercher l’excellence, c’est viser le plus haut niveau de réussite possible."],
  ['frway-principe-diversite', 'Selon les 6 principes, comment obtenir de solides résultats ?', [
    "Par la diversité et le travail d’équipe",
    'Par la compétition entre vendeurs',
    'Par la spécialisation de chacun',
    'Par un contrôle permanent des employés',
  ], "Troisième principe : des résultats solides en favorisant la diversité et le travail d’équipe."],
  ['frway-principe-vitesse', 'Comment faut-il agir en toute chose, selon le quatrième principe ?', [
    'Avec rapidité et détermination',
    'Avec lenteur et prudence',
    "Avec l’accord du siège",
    'Avec discrétion et retenue',
  ], "Quatrième principe : agir vite et de façon décidée dans tout ce que nous faisons."],
  ['frway-principe-reel', 'Sur quoi le cinquième principe fonde-t-il la conduite de l’activité ?', [
    'Le marché actuel, les produits et les faits',
    "L’intuition, la tradition et l’expérience",
    'Les tendances de la saison précédente',
    'Les décisions prises par les concurrents',
  ], "Cinquième principe : travailler de façon très concrète, à partir du marché actuel, des produits et des faits."],
  ['frway-principe-citoyen', 'Le sixième principe demande d’agir avec éthique et intégrité, en tant que…', [
    'citoyens du monde', 'ambassadeurs du Japon', 'experts de la mode', 'représentants syndicaux',
  ], "Sixième principe : agir en citoyens du monde, avec éthique et intégrité."],
  ['frway-lifewear-definition', 'Comment Uniqlo décrit-il LifeWear ?', [
    'Des vêtements simples et de qualité, pour tous les jours',
    'Des vêtements de sport, pour les athlètes professionnels',
    'Des vêtements de créateurs, pour les grandes occasions',
    'Des vêtements de travail, pour les métiers en extérieur',
  ], "LifeWear : des vêtements du quotidien, simples, de qualité, pensés pour améliorer la vie de chacun.", SITE],
  ['frway-lifewear-evolution', 'Laquelle de ces descriptions correspond à LifeWear ?', [
    'Ingénieux dans le détail et toujours en évolution',
    'Luxueux dans la matière et produit en série limitée',
    'Voyant dans le style et renouvelé chaque semaine',
    'Figé dans sa forme et identique depuis sa création',
  ], "La définition officielle insiste sur l’ingéniosité des détails, les besoins de la vie et l’évolution permanente.", SITE],
  ['frway-lifewear-phrase', 'Complète : « LifeWear. Des vêtements pour une vie meilleure, … »', [
    'pour tous, chaque jour',
    'pour les jeunes, en ville',
    'pour la famille, le week-end',
    "pour le sport, toute l’année",
  ], "« Pour tous » rappelle Made for All ; « chaque jour » rappelle que ce sont des vêtements du quotidien.", GUIDE],
  ['frway-mfa-outils', 'Dans le texte Made for All, Uniqlo est une « boîte à outils » pour…', [
    'vivre', 'vendre', 'voyager', 'créer',
  ], "« Une boîte à outils pour vivre » : l’une des 6 formules de Made for All.", GUIDE],
  ['frway-mfa-beaute', 'Selon Made for All, où Uniqlo trouve-t-il la beauté ?', [
    "Dans l’extrême praticité",
    'Dans la rareté',
    'Dans les logos visibles',
    'Dans la richesse des ornements',
  ], "Uniqlo, c’est « la beauté dans l’extrême praticité ».", GUIDE],
  ['frway-message', 'Comment le message de marque présente-t-il Uniqlo ?', [
    'Une nouvelle entreprise japonaise',
    'Une ancienne maison de couture',
    'Un distributeur sportif',
    'Un fabricant textile européen',
  ], "Une nouvelle entreprise japonaise qui veut faire vivre au monde entier la joie de porter d’excellents vêtements décontractés.", GUIDE],
  ['frway-vision-prix', 'Selon « Notre mission et vision », à quel prix proposer des vêtements basiques de qualité ?', [
    'Au prix le plus bas du marché',
    'Au prix moyen du marché',
    'Au prix des grandes marques',
    'Au prix choisi par le magasin',
  ], "Des vêtements décontractés, basiques et de qualité, au prix le plus bas du marché.", GUIDE],
  ['frway-vision-pour-qui', 'Selon « Notre mission et vision », à qui les vêtements doivent-ils convenir ?', [
    "À n’importe qui, n’importe où, n’importe quand",
    'Aux jeunes adultes des grandes villes, en semaine',
    'Aux clients réguliers, dans leur pays de résidence',
    'Aux familles nombreuses, pendant les vacances scolaires',
  ], "À la mode et adaptés à tous, partout et à tout moment.", GUIDE],
  ['frway-vision-croissance', 'Quelle croissance annuelle des ventes et des bénéfices le texte « Notre mission et vision » du guide vise-t-il ?', [
    '30 %', '3 %', '10 %', '50 %',
  ], "30 % par an, pour devenir numéro un mondial du vêtement décontracté. C’est l’objectif écrit dans le guide, pas un résultat actuel.", GUIDE],
  ['frway-vision-environnement', "Qu’est-ce que « Notre mission et vision » oppose à un cadre de travail agréable, où l’équipe innove ?", [
    'Une organisation bureaucratique',
    'Une entreprise trop internationale',
    'Un magasin ouvert tous les jours',
    'Une équipe de petite taille',
  ], "Le but : des employés de premier plan qui innovent en équipe, plutôt qu’une organisation bureaucratique.", GUIDE],
])

const managementRows: [id: string, prompt: string, choices: Choices, explanation: string][] = [
  ['01', 'que faut-il faire, en plus de répondre aux besoins des clients ?', [
    'Créer de nouveaux clients', 'Augmenter les prix de vente', 'Réduire le choix en rayon', 'Copier les autres marques',
  ], 'Répondre aux besoins des clients actuels ne suffit pas : il faut aussi en gagner de nouveaux.'],
  ['02', 'que faut-il faire des bonnes idées ?', [
    'Les mettre en pratique', 'Les garder confidentielles', 'Les réserver aux responsables', "Les noter pour l’année suivante",
  ], "Une bonne idée n’a d’effet sur la société que si elle est appliquée."],
  ['03', "quelle position l’entreprise doit-elle garder face aux autres entreprises ?", [
    "L’indépendance", 'La subordination', "L’imitation", 'La discrétion',
  ], 'Rester autonome et indépendant, sans subir l’influence d’une autre entreprise.'],
  ['04', "que faire face à l’évolution des temps ?", [
    "S’adapter et être moteur du changement",
    'Attendre que la situation se stabilise',
    'Protéger les méthodes qui ont fait leurs preuves',
    'Suivre les concurrents avec un temps de retard',
  ], 'Trois temps : voir les faits en face, s’adapter, puis provoquer le changement.'],
  ['05', "quel type d’organisation faut-il créer ?", [
    "Souple, fondée sur l’équipe et le respect",
    'Stricte, fondée sur la hiérarchie et le contrôle',
    'Centralisée, où le siège décide de chaque détail',
    'Individuelle, où chacun suit ses propres objectifs',
  ], "Les employés agissent de leur propre initiative et apprennent de leurs erreurs, dans une organisation souple."],
  ['06', 'comment devenir réellement mondial ?', [
    "Avec des produits à l’attrait universel",
    'Avec une marque différente dans chaque pays',
    'Avec des magasins dans les seules capitales',
    'Avec des équipes venues du seul pays d’origine',
  ], 'Des talents du monde entier, une identité unique et des produits qui plaisent partout.'],
  ['07', 'quels sont les deux seuls points de contact direct avec le client ?', [
    'Les produits et la surface de vente',
    'La publicité et le site internet',
    'La caisse et les cabines d’essayage',
    'Le service client et les réseaux sociaux',
  ], "C’est pour cela que le produit et la surface de vente passent avant tout."],
  ['08', "quel intérêt doit guider l’ensemble des employés et des services ?", [
    "Celui de toute l’entreprise", 'Celui de leur propre service', 'Celui du magasin le plus proche', 'Celui du responsable direct',
  ], "Tous les employés et services ne font qu’un."],
  ['09', 'quelles qualités faut-il posséder, avec la capacité à innover et à exécuter ?', [
    'La rapidité et la motivation', 'La patience et la retenue', 'La prudence et la discrétion', "L’ancienneté et l’autorité",
  ], 'Aller vite, avoir envie, innover et concrétiser.'],
  ['10', 'sur quoi faut-il évaluer strictement les personnes ?', [
    'Leurs résultats', 'Leur ancienneté', 'Leur popularité', 'Leurs diplômes',
  ], "L’équité d’abord : on récompense le bon travail, on sanctionne les mauvais comportements."],
  ['11', "que faut-il éliminer pour gagner en efficacité ?", [
    'Le gaspillage', 'La formation', 'La publicité', 'La concurrence',
  ], 'Moins de gaspillage, plus d’efficacité, avec un œil sur la rentabilité.'],
  ['12', 'que faut-il analyser à fond ?', [
    'Les succès et les échecs passés', 'Les échecs, mais pas les succès', 'Les résultats du mois en cours', 'Les rumeurs sur les concurrents',
  ], 'Les deux sont utiles : on en garde les leçons pour les actions suivantes.'],
  ['13', 'quelle attitude adopter face aux difficultés et à la concurrence ?', [
    'Ne pas les fuir', 'Les contourner', 'Les signaler et attendre', 'Les laisser aux experts',
  ], 'Être proactif et se lancer des défis.'],
  ['14', 'comment faut-il gagner ?', [
    'Par le professionnalisme et les résultats',
    'Par la chance et le sens des occasions',
    'Par des prix toujours plus élevés',
    'Par la critique publique des concurrents',
  ], 'Le professionnalisme se prouve par des résultats supérieurs.'],
  ['15', "quelle vision l’ensemble des employés doit-il partager ?", [
    'Une vision cohérente, à long terme',
    'Une vision souple, revue chaque semaine',
    'Une vision propre à chaque magasin',
    'Une vision limitée aux ventes du mois',
  ], 'Une vision durable, appuyée chaque jour sur la pratique des bases.'],
  ['16', "qu’emportent les clients chez eux, en plus de nos produits ?", [
    "L’attitude de l’entreprise",
    'Une réduction pour leur prochain achat',
    'Un souvenir de la décoration du magasin',
    'Les conseils imprimés sur le ticket',
  ], "Le client achète aussi ce que l’entreprise représente : il faut viser l’essentiel, pas les apparences."],
  ['17', 'quel état d’esprit garder en permanence ?', [
    'Positif', 'Méfiant', 'Neutre', 'Nostalgique',
  ], "Penser positif, croire en l’avenir et dynamiser son entourage."],
  ['18', 'qui doit avoir un but et une raison d’être clairs ?', [
    "Chaque personne, chaque équipe et l’entreprise",
    'Le responsable du magasin et son adjoint seulement',
    'Le siège, qui les transmet en cas de besoin',
    'Les nouveaux employés, pendant leur formation',
  ], 'Trois niveaux : la personne, l’équipe, l’entreprise entière.'],
  ['19', "que faut-il exiger au plus haut niveau dans l’activité et le travail ?", [
    "L’éthique", 'Le silence', 'La polyvalence', "L’élégance",
  ], "C’est le principe de l’éthique : le plus haut niveau, sans exception."],
  ['20', 'qui doit être ton critique le plus exigeant ?', [
    'Toi-même', 'Ton client', 'Ton collègue', 'Ton responsable',
  ], "Se remettre en question soi-même pour s’améliorer et se renouveler."],
  ['21', 'que faut-il éliminer au travail ?', [
    'Toute discrimination', 'Toute initiative', 'Toute critique', 'Toute hiérarchie',
  ], "Notamment selon l’origine, la nationalité, l’âge ou le genre."],
  ['22', 'quelles nouvelles activités faut-il développer ?', [
    'Des activités en synergie entre elles',
    'Des activités sans lien entre elles',
    'Des activités copiées sur les concurrents',
    'Des activités réservées au marché local',
  ], 'Elles se renforcent entre elles, pour devenir numéro un dans leur domaine.'],
  ['23', "quelle façon de travailler faut-il garder ?", [
    'Par projet, sans dresser de frontières',
    'Par service, sans croiser les compétences',
    'Par ancienneté, sans mélanger les grades',
    'Par habitude, sans modifier les méthodes',
  ], "L’organisation existe pour que le travail soit fait et que les besoins des clients soient satisfaits."],
]

/** Intitulés courts pour les questions sur les numéros : [numéro, bonne réponse, 3 autres principes]. */
const numberRows: [number, Choices][] = [
  [1, ['Les besoins des clients', "L’élimination du gaspillage", 'La vision à long terme', "L’indépendance de l’entreprise"]],
  [7, ['Les produits et la surface de vente', "L’élimination de toute discrimination", 'Les succès et les échecs passés', 'La pensée positive']],
  [21, ['La lutte contre la discrimination', 'Les talents du monde entier', 'Les produits et la surface de vente', "L’indépendance de l’entreprise"]],
]

const managementQuestions = [
  ...build('management', FR_WAY, managementRows.map(([number, prompt, choices, explanation]): Row => [
    `management-${number}`,
    `Principe de management n° ${Number(number)} : ${prompt}`,
    choices,
    explanation,
    // Le n° 5 vient du guide : dans l'autre support, il répète le n° 4.
    number === '05' ? GUIDE : FR_WAY,
  ])),
  ...build('management', FR_WAY, numberRows.map(([number, choices]): Row => [
    `management-numero-${number}`,
    `De quoi parle le principe de management n° ${number} ?`,
    choices,
    `N° ${number} : ${managementPrinciples[number - 1]}`,
  ])),
]

const serviceQuestions = build('service', GUIDE, [
  ['service-nombre', 'Combien de règles la politique de base compte-t-elle ?', ['6', '3', '4', '10'],
    '6 règles de base, à ne pas confondre avec les 3 promesses.'],
  ['service-aimable', 'Que demande la règle « Service aimable » ?', [
    'Servir avec gentillesse et le sourire',
    'Offrir un cadeau aux clients réguliers',
    'Accompagner chaque client dans les cabines',
    'Proposer un article en plus à chaque vente',
  ], 'Première règle de la politique de base : la gentillesse et le sourire.'],
  ['service-courtoisie', 'Outre la politesse, à quoi la règle « Courtoisie » demande-t-elle de veiller ?', [
    'À saluer les clients', 'À ranger les rayons', 'À noter les ventes', 'À compter le stock',
  ], 'Courtoisie : être poli et ne pas oublier de saluer les clients.'],
  ['service-proprete', 'Que demande la règle « Propreté » ?', [
    'Tout garder propre',
    'Nettoyer seulement le soir',
    'Laisser le ménage aux nouveaux',
    'Nettoyer seulement les vitrines',
  ], 'La règle porte sur tout, pas seulement sur une zone ou un moment de la journée.'],
  ['service-rapide', 'Que demande la règle « Rapide et énergique » ?', [
    "D’agir vite et avec énergie",
    'De parler fort',
    'De courir en rayon',
    'De finir avant les autres',
  ], 'La vitesse et le dynamisme vont ensemble.'],
  ['service-zero', 'Que vise la règle « Zéro » ?', [
    'Aucune rupture de stock et aucun article qui se vend mal',
    'Aucune erreur de caisse et aucun retard dans la journée',
    'Aucun client sans achat et aucune cabine inoccupée le week-end',
    'Aucun carton en réserve et aucun article plié en rayon',
  ], 'Deux zéros : zéro rupture, zéro article à rotation lente.'],
  ['service-client-dabord', 'Selon la sixième règle, quelle place occupent les clients ?', [
    'La priorité absolue, toujours',
    'La priorité, sauf en cas d’affluence',
    'La deuxième place, après le rangement',
    'La même place que les objectifs de vente',
  ], '« Le client passe toujours en premier » : sans exception.'],
  ['service-sourire-regle', 'De quelle règle le sourire relève-t-il ?', [
    'Service aimable', 'Zéro', 'Propreté', 'Rapide et énergique',
  ], 'Service aimable = gentillesse + sourire.'],
  ['service-saluer-regle', 'Dans la politique de base, quelle règle cite le fait de saluer les clients ?', [
    'Courtoisie', 'Propreté', 'Zéro', 'Rapide et énergique',
  ], 'Le salut est cité dans la règle « Courtoisie », la deuxième.'],
  ['service-intrus', "Laquelle ne fait PAS partie des 6 règles de la politique de base ?", [
    'Discrétion', 'Courtoisie', 'Propreté', 'Service aimable',
  ], 'Les 6 règles : service aimable, courtoisie, propreté, rapide et énergique, zéro, le client en premier.'],
  ['service-premiere', 'Quelle règle ouvre la liste de la politique de base ?', [
    'Service aimable', 'Propreté', 'Zéro', 'Rapide et énergique',
  ], 'Ordre : service aimable, courtoisie, propreté, rapide et énergique, zéro, le client en premier.'],
  ['service-cas-invendu', 'Un modèle reste en rayon et ne se vend presque plus. Quelle règle est directement concernée ?', [
    'Zéro', 'Courtoisie', 'Service aimable', 'Propreté',
  ], '« Zéro » vise les ruptures, mais aussi les articles qui se vendent mal.'],
  ['service-cas-lenteur', "L’équipe travaille lentement et sans entrain. Quelle règle oublie-t-elle ?", [
    'Rapide et énergique', 'Zéro', 'Propreté', 'Courtoisie',
  ], 'Cette règle demande à la fois de la vitesse et de l’énergie.'],
  ['service-promesses-nombre', 'Combien de promesses Uniqlo fait-il à ses clients dans le guide ?', ['3', '2', '4', '6'],
    '3 promesses aux clients, 6 règles de base pour les équipes.'],
  ['service-promesse-surface', 'Selon la première promesse, comment doit être la surface de vente ?', [
    'Propre', 'Silencieuse', 'Très colorée', 'Peu éclairée',
  ], 'Première promesse : garder une surface de vente propre.'],
  ['service-promesse-stock', 'Pour quels articles la deuxième promesse vise-t-elle à éviter les ruptures ?', [
    'Les articles annoncés en publicité',
    'Les articles des collections passées',
    'Les articles vendus en ligne seulement',
    'Les articles les plus chers du magasin',
  ], "Un client attiré par une publicité doit trouver l’article en magasin."],
  ['service-commun', 'Quel sujet figure à la fois dans les 6 règles et dans les 3 promesses ?', [
    'La propreté', 'Le sourire', 'La rapidité', 'La politesse',
  ], 'Troisième règle de base et première promesse : la propreté est citée deux fois.'],
  ['service-zero-promesse', "En quoi la règle « Zéro » est-elle plus large que la promesse sur les ruptures ?", [
    'Elle ne se limite pas aux articles annoncés',
    'Elle concerne aussi la politesse envers les clients',
    'Elle s’applique seulement pendant les promotions',
    'Elle porte sur le ménage de la surface de vente',
  ], 'La promesse cite les articles annoncés en publicité ; la règle dit : rien en rupture.'],
])

const gradeQuestions = build('grades', GUIDE, [
  ['grades-ap-sens', 'Que signifie AP ?', ['Advanced Partner', 'Assistant Partner', 'Associate Partner', 'Active Partner'],
    'AP = Advanced Partner, le grade F-2, juste après PN.', GRADES],
  ['grades-pn-sens', 'Que signifie PN ?', ['Partner', 'Planner', 'Personnel', 'Permanent'],
    'PN = Partner, le grade F-1.', GRADES],
  ['grades-ap-niveau', 'À quel grade correspond AP ?', ['F-2', 'F-1', 'F-3', 'F-4'], 'PN = F-1, AP = F-2, SP = F-3.', GRADES],
  ['grades-pn-niveau', 'À quel grade correspond PN ?', ['F-1', 'F-2', 'F-3', 'F-4'], 'PN = F-1, AP = F-2, SP = F-3.', GRADES],
  ['grades-sp-niveau', 'À quel grade correspond SP ?', ['F-3', 'F-1', 'F-2', 'F-4'], 'PN = F-1, AP = F-2, SP = F-3.', GRADES],
  ['grades-f1-operations', 'Comment un F-1 (PN) réalise-t-il les opérations de base du magasin ?', [
    'Selon le manuel',
    'Selon ses habitudes',
    'Selon les demandes des clients',
    'Selon les objectifs du siège',
  ], 'F-1 : suivre le manuel. F-2 : atteindre un haut niveau de service et de productivité.'],
  ['grades-f1-suit', 'Que doit suivre un F-1 (PN), en plus de la politique de base ?', [
    'La mission, les valeurs et les principes',
    "Le budget et les marges de l’ensemble du magasin",
    'Les plans de formation de ses collègues',
    'Les instructions de chaque fournisseur',
  ], "Le F-1 connaît la politique de base et suit la mission, les valeurs et les principes d’Uniqlo."],
  ['grades-f2-operations', 'À quel niveau un F-2 (AP) réalise-t-il les opérations de base ?', [
    'Un haut niveau de service et de productivité',
    'Un niveau suffisant, avec l’aide d’un collègue',
    'Un niveau débutant, en suivant chaque étape',
    'Un niveau expert, mais sur une seule tâche',
  ], 'Les opérations sont les mêmes que pour le F-1 : c’est le niveau attendu qui monte.'],
  ['grades-f2-role', 'Quel rôle un F-2 (AP) joue-t-il auprès du personnel ?', [
    'Il sert de modèle et peut former',
    'Il recrute et fixe les salaires',
    'Il valide les congés et les contrats',
    'Il remplace le responsable régional',
  ], 'Être un modèle et pouvoir former les autres : le cœur du grade AP.'],
  ['grades-f1-f2', "Qu’est-ce qui apparaît dans les attentes du F-2 (AP), mais pas dans celles du F-1 (PN) ?", [
    'Former les autres employés',
    'Connaître la politique de base',
    'Réaliser les opérations de base',
    'Assurer l’intérim du responsable',
  ], "Former est attendu dès le F-2. L’intérim du responsable, lui, concerne le F-3."],
  ['grades-f3-interim', 'Quel grade peut assurer l’intérim du responsable de magasin pendant une période donnée ?', [
    'F-3', 'F-2', 'F-1', "N’importe quel grade",
  ], "D’après le guide, c’est le F-3 (SP), pour des périodes définies."],
  ['grades-f3-gestion', 'Que peut gérer un F-3 (SP), sur instructions du responsable de magasin ?', [
    'Certaines divisions de produits ou zones',
    'Plusieurs magasins de la même région',
    'La publicité nationale de la marque',
    'La fabrication des nouveaux produits',
  ], 'Le F-3 gère une partie du magasin : des divisions de produits ou des zones.'],
  ['grades-dev-etapes', 'Quelles sont les 3 étapes du développement du personnel, dans l’ordre ?', [
    'Motivation, formation, évaluation',
    'Formation, évaluation, motivation',
    'Évaluation, motivation, formation',
    'Recrutement, formation, promotion',
  ], "On prépare et on motive, on forme, puis on évalue."],
  ['grades-dev-motivation', "Laquelle de ces actions fait partie de l’étape « Motivation » ?", [
    'Fixer un objectif de formation',
    'Mettre en œuvre la formation',
    'Apprécier les résultats obtenus',
    'Donner un feedback à la personne',
  ], "Motivation : déterminer les capacités, fixer l’objectif, établir le plan de formation."],
  ['grades-dev-evaluation', "De quoi se compose l’étape « Évaluation » ?", [
    'Une appréciation et un feedback',
    'Un objectif et un plan de formation',
    'Un examen écrit et un classement',
    'Une démonstration et un manuel',
  ], "Évaluer ne suffit pas : il faut aussi en parler avec la personne."],
  ['grades-ojt-debut', "Par quoi commence la préparation de l’OJT (formation sur le poste) ?", [
    'Proposer un plan de formation',
    'Faire une démonstration de la tâche',
    'Évaluer le travail déjà terminé',
    'Remplir la section commentaires',
  ], "Étape 1 : proposer le plan. Étape 2 : l’intégrer au WNS et au DWS."],
  ['grades-ojt-objectifs', "Pendant l’OJT, que fait-on en premier avec la personne formée ?", [
    'Expliquer les objectifs des tâches',
    'Faire la démonstration des gestes',
    'Passer en revue le manuel',
    'Confirmer que la tâche est terminée',
  ], "Le pourquoi avant le comment : objectifs, travail préalable, manuel, puis démonstration."],
  ['grades-ojt-demonstration', 'En OJT, que fait-on juste après avoir revu les procédures et les points de vigilance du manuel ?', [
    'Une démonstration',
    'Un plan de formation',
    'Une revue finale',
    'Un feedback individuel',
  ], 'On explique avec le manuel, puis on montre.'],
  ['grades-ojt-repeter', "En OJT, jusqu’à quand faut-il répéter les instructions ?", [
    'Jusqu’à ce que les standards soient atteints',
    'Jusqu’à la fin de la journée de travail prévue',
    'Jusqu’à trois fois, puis changer de personne',
    'Jusqu’à ce que le manuel ait été lu en entier',
  ], "C’est l’atteinte des standards qui compte, pas le nombre de répétitions."],
  ['grades-ojt-suivi', "Lors du suivi de l’OJT, que vérifie-t-on après chaque tâche ?", [
    'Qu’elle a été réalisée selon les standards',
    'Qu’elle a été finie avant celle des collègues',
    'Qu’elle a été faite sans utiliser le manuel',
    'Qu’elle a plu aux clients présents en magasin',
  ], 'On vérifie le respect des standards, on évalue et on donne un feedback individuel.'],
  ['grades-ojt-revue', "À qui demande-t-on la revue finale des objectifs de l’OJT ?", [
    'Au responsable du magasin',
    'À la personne formée elle-même',
    'Au plus ancien des vendeurs',
    'Au service client du siège',
  ], "Dernière étape : le responsable du magasin vérifie que les objectifs de formation sont atteints."],
])

const extraSizeQuestions = build('tailles', SITE, [
  ['taille-cas-dessus', 'Un client essaie un L, trop petit. Quel code chercher pour la taille juste au-dessus ?', ['006', '004', '005', '007'],
    'L = 005, donc la taille au-dessus, XL, porte le code 006.'],
  ['taille-cas-dessous', 'Une cliente essaie un S, trop grand. Quel code chercher pour la taille juste en dessous ?', ['002', '001', '003', '004'],
    'S = 003, donc la taille en dessous, XS, porte le code 002.'],
  ['taille-serie', 'À quelles tailles correspond la série 003, 004, 005 ?', ['S, M, L', 'XS, S, M', 'M, L, XL', 'L, XL, XXL'],
    'S = 003, M = 004, L = 005.'],
  ['taille-article', 'Combien de chiffres le code article compte-t-il (exemple : 424873) ?', ['6', '3', '4', '8'],
    '6 chiffres pour l’article, 2 pour la couleur, 3 pour la taille.'],
])

const productQuestions = build('produits', TORAY, [
  ['produit-toray', 'Avec quelle entreprise Uniqlo a-t-il développé HEATTECH ?', ['Toray', 'Teijin', 'Asahi Kasei', 'Gore-Tex'],
    'Toray est le partenaire stratégique d’Uniqlo pour les matières.'],
  ['produit-toray-annee', 'Depuis quelle année Toray et Uniqlo sont-ils partenaires stratégiques ?', ['2006', '1996', '2012', '2016'],
    'Le partenariat stratégique date de 2006.'],
  ['produit-prototypes', 'Selon Toray, combien de prototypes le développement de HEATTECH a-t-il demandé ?', [
    'Plus de 10 000', 'Environ 100', 'Environ 500', 'Moins de 2 000',
  ], 'Plus de 10 000 prototypes : HEATTECH est le fruit d’une longue mise au point.'],
  ['produit-heattech-nombre', 'De combien de fibres le tissu HEATTECH présenté par Toray se compose-t-il ?', ['4', '2', '3', '6'],
    'Rayonne, acrylique, polyester et polyuréthane.'],
  ['produit-heattech-rayonne', 'Dans HEATTECH, quel est le rôle de la rayonne ?', [
    "Convertir l’humidité du corps en chaleur",
    "Rendre le tissu élastique et près du corps",
    'Protéger le tissu contre la pluie et le vent',
    'Fixer durablement la couleur du vêtement',
  ], "La rayonne absorbe l’humidité du corps et produit de la chaleur."],
  ['produit-heattech-acrylique', "Dans HEATTECH, quel est le rôle de l’acrylique fin ?", [
    "Retenir l’air chaud", 'Absorber les odeurs', 'Donner de l’élasticité', 'Repousser l’eau de pluie',
  ], "Ses fibres très fines, environ un dixième d’un cheveu, retiennent l’air chaud."],
  ['produit-heattech-polyester', 'Dans HEATTECH, quel est le rôle du polyester ?', [
    'Absorber et sécher vite', 'Produire de la chaleur', 'Apporter de l’élasticité', 'Bloquer totalement le vent',
  ], 'Le polyester absorbe la transpiration et sèche rapidement.'],
  ['produit-heattech-polyurethane', 'Dans HEATTECH, quelle fibre apporte l’élasticité ?', [
    'Le polyuréthane', 'La rayonne', "L’acrylique", 'Le polyester',
  ], 'Polyuréthane = élasticité. Rayonne = chaleur, acrylique = air chaud, polyester = séchage.'],
  ['produit-extra-warm', 'Par rapport au HEATTECH classique, le HEATTECH Extra Warm est environ…', [
    '1,5 fois plus chaud', '2,25 fois plus chaud', '3 fois plus chaud', '5 fois plus chaud',
  ], 'Extra Warm : environ 1,5 fois. Ultra Warm : environ 2,25 fois.', SITE],
  ['produit-ultra-warm', 'Par rapport au HEATTECH classique, le HEATTECH Ultra Warm est environ…', [
    '2,25 fois plus chaud', '1,5 fois plus chaud', '4 fois plus chaud', '10 fois plus chaud',
  ], 'Ultra Warm est le niveau le plus chaud des trois : environ 2,25 fois le classique.', SITE],
  ['produit-gamme-ordre', 'Quel est l’ordre de la gamme HEATTECH, du moins chaud au plus chaud ?', [
    'HEATTECH, Extra Warm, Ultra Warm',
    'HEATTECH, Ultra Warm, Extra Warm',
    'Extra Warm, HEATTECH, Ultra Warm',
    'Ultra Warm, Extra Warm, HEATTECH',
  ], 'Classique, puis Extra (environ 1,5 fois), puis Ultra (environ 2,25 fois).', SITE],
  ['produit-ultra-warm-temperature', 'Pour quelles températures Uniqlo indique-t-il le HEATTECH Ultra Warm ?', [
    'De -20 à 10 °C', 'De -5 à 15 °C', 'De 5 à 20 °C', 'De 10 à 25 °C',
  ], 'Ultra Warm : de -20 à 10 °C. Extra Warm : de -5 à 15 °C.', SITE],
  ['produit-airism', "Quel est l’atout de l’AIRism homme ?", [
    'Il évacue vite la transpiration',
    'Il convertit l’humidité en chaleur',
    'Il protège de la pluie et du vent',
    'Il retient l’air chaud près du corps',
  ], "AIRism : un tissu respirant, lisse et frais, qui évacue vite la transpiration."],
  ['produit-airism-matiere', "Quelle fibre Toray fournit-il pour l’AIRism homme ?", [
    'Un polyester très fin', 'Une laine très fine', 'Un coton biologique épais', 'Un nylon enduit épais',
  ], "Un polyester d’environ un douzième de l’épaisseur d’un cheveu."],
  ['produit-uld-coque', 'De quelle matière est faite la coque de l’Ultra Light Down ?', [
    'De fils de nylon fins', 'De fils de coton épais', 'De laine mérinos tissée', 'De cuir synthétique souple',
  ], "Des fils de nylon d’environ un dixième d’un cheveu : c’est ce qui allège la doudoune."],
  ['produit-uld-sachet', "Grâce au tissu pressé à chaud, de quoi l’Ultra Light Down n’a-t-il plus besoin ?", [
    'De sachet interne à duvet', 'De fermeture éclair', 'De coutures latérales', 'De pochette de rangement',
  ], "Le tissu retient lui-même le duvet : moins de couches, donc moins de poids."],
  ['produit-uld-pochette', "Comment l’Ultra Light Down se transporte-t-il facilement ?", [
    'Plié dans sa pochette', 'Roulé dans une ceinture', 'Suspendu à un cintre fourni', 'Emballé sous vide en boîte',
  ], 'Léger, il se plie et se range dans sa pochette.'],
  ['produit-dryex-structure', 'Quelle particularité du tissu DRY-EX l’aide à rester respirant ?', [
    'Une maille à structure en arches',
    'Une doublure en duvet recyclé',
    'Une coque en nylon pressé à chaud',
    'Une couche isolante en acrylique',
  ], "DRY-EX : une maille respirante en arches, et un séchage rapide."],
  ['produit-dryex-pet', "D’où provenait le polyester recyclé de la ligne DRY-EX printemps/été 2020 ?", [
    'De bouteilles en plastique PET',
    'De filets de pêche abandonnés',
    'De pneus usagés broyés en fils',
    'De chutes de coton des ateliers',
  ], 'Des bouteilles PET recyclées en fibre de polyester (ligne printemps/été 2020).'],
])

export const verifiedQuestions: Question[] = [
  ...frwayQuestions,
  ...managementQuestions,
  ...serviceQuestions,
  ...gradeQuestions,
  ...codeToColor,
  ...colorToCode,
  ...sizeQuestions,
  ...extraSizeQuestions,
  ...productQuestions,
]

// ------------------------------------------------------------------ Fiches

export const verifiedThemes: Theme[] = [
  {
    id: 'frway',
    title: 'FR WAY',
    subtitle: 'Devise, missions, valeurs, principes et LifeWear',
    sections: [
      { title: 'Devise', text: 'Changer les vêtements. Changer les idées reçues. Changer le monde.', verified: true },
      {
        title: 'Les 2 missions',
        text: "La mission exprime la raison d’être du groupe et ce que son activité apporte au monde.",
        items: [
          "Créer d’excellents vêtements, à la valeur nouvelle et unique, et permettre aux gens du monde entier d’éprouver la joie, le bonheur et la satisfaction de les porter.",
          "Enrichir la vie des gens grâce à nos activités uniques, et chercher à grandir et à développer l’entreprise en harmonie avec la société.",
        ],
        ordered: true,
        verified: true,
      },
      {
        title: 'Les 4 valeurs (AERC)',
        text: 'Les valeurs servent de référence pour prendre les décisions. AERC reprend leurs initiales anglaises.',
        items: [
          'Aborder les problèmes du point de vue du client.',
          "Accueillir l’innovation et les défis.",
          "Respecter et soutenir chaque personne, pour faire grandir l’entreprise et les individus.",
          "S’engager pour des normes éthiques et la droiture.",
        ],
        ordered: true,
        verified: true,
      },
      {
        title: 'Les 6 principes (DPA MCA)',
        text: 'DPA MCA reprend leurs initiales anglaises.',
        items: [
          'Faire tout ce qui est possible pour nos clients.',
          "Rechercher l’excellence et viser le plus haut niveau de réussite possible.",
          "Obtenir de solides résultats en favorisant la diversité et le travail d’équipe.",
          'Agir avec rapidité et détermination dans tout ce que nous faisons.',
          'Travailler de façon très concrète, à partir du marché actuel, des produits et des faits.',
          'Agir en citoyens du monde, avec éthique et intégrité.',
        ],
        ordered: true,
        verified: true,
      },
      {
        title: 'LifeWear',
        text: "Des vêtements conçus pour améliorer la vie de chacun : simples, de qualité, pour tous les jours. Une beauté pratique, des détails ingénieux, une réflexion sur les besoins de la vie, et une évolution permanente. En une phrase : des vêtements pour une vie meilleure, pour tous, chaque jour.",
        verified: true,
      },
      {
        title: 'Made for All (conçu pour tous)',
        items: [
          'Uniqlo, ce sont les éléments du style.',
          "Uniqlo, c’est une boîte à outils pour vivre.",
          'Uniqlo, ce sont des vêtements en accord avec vos valeurs.',
          "Uniqlo, c’est la façon dont le futur s’habille.",
          "Uniqlo, c’est la beauté dans l’extrême praticité.",
          "Uniqlo, c’est le vêtement dans l’absolu.",
        ],
        verified: true,
      },
      {
        title: 'Message de marque',
        text: "Uniqlo est une nouvelle entreprise japonaise dont la mission est de permettre aux gens du monde entier d’éprouver la joie, le bonheur et la satisfaction de porter d’excellents vêtements décontractés.",
        verified: true,
      },
      {
        title: 'Notre mission et vision',
        items: [
          'Proposer des vêtements décontractés, basiques et de qualité, au prix le plus bas du marché.',
          "Des vêtements à la mode, qui conviennent à n’importe qui, n’importe où et n’importe quand.",
          'Un modèle de gestion qui maîtrise les coûts, simplifie les calendriers de production et réduit au minimum les prix de vente.',
          "Un cadre de travail agréable, où des employés de premier plan innovent en équipe, plutôt qu’une organisation bureaucratique.",
          "Devenir numéro un mondial du vêtement décontracté en visant 30 % de croissance annuelle des ventes et des bénéfices (objectif écrit dans le guide, sans date).",
        ],
        verified: true,
      },
    ],
  },
  {
    id: 'management',
    title: 'Principes de management',
    subtitle: 'Les 23 principes',
    sections: [{ title: 'Les 23 principes', items: managementPrinciples, ordered: true, verified: true }],
  },
  {
    id: 'service',
    title: 'Service client',
    subtitle: 'Les 6 règles de base et les 3 promesses',
    sections: [
      {
        title: 'La politique de base : 6 règles',
        items: [
          'Service aimable : servir les clients avec gentillesse et le sourire.',
          'Courtoisie : être poli et veiller à saluer les clients.',
          'Propreté : tout garder propre.',
          'Rapide et énergique : agir vite et avec énergie.',
          'Zéro : rien en rupture de stock et aucun article qui se vend mal.',
          'Le client passe toujours en premier : il est la priorité absolue.',
        ],
        ordered: true,
        verified: true,
      },
      {
        title: 'Les 3 promesses',
        items: [
          'Garder la surface de vente propre.',
          'Éviter les ruptures de stock sur les articles annoncés en publicité.',
          'Accepter les retours et les échanges pendant 30 jours.',
        ],
        ordered: true,
        verified: true,
      },
    ],
  },
  {
    id: 'grades',
    title: 'Grades et formation',
    subtitle: 'PN, AP, SP, développement du personnel et OJT',
    sections: [
      {
        title: 'Ce qui est attendu à chaque grade',
        table: {
          head: ['Grade', 'Attentes'],
          rows: [
            ['F-1 : PN (Partner)', "Connaît la politique de base et réalise les opérations de base selon le manuel. Suit la mission, les valeurs et les principes d’Uniqlo."],
            ['F-2 : AP (Advanced Partner)', 'Connaît la politique de base et réalise les opérations de base à un haut niveau de service et de productivité. Sert de modèle et peut former les autres.'],
            ['F-3 : SP', "Peut assurer l’intérim du responsable de magasin pendant des périodes définies. Peut gérer certaines divisions de produits ou zones, sur instructions du responsable."],
          ],
        },
        verified: true,
      },
      {
        title: 'Développement du personnel',
        items: [
          "Motivation : déterminer les capacités, fixer l’objectif de formation, établir le plan de formation.",
          'Formation : la mettre en œuvre.',
          'Évaluation : apprécier les résultats et donner un feedback.',
        ],
        ordered: true,
        verified: true,
      },
      {
        title: 'OJT (formation sur le poste) : les 10 étapes',
        text: 'Étapes 1 et 2 : préparation. Étapes 3 à 8 : formation. Étapes 9 et 10 : suivi.',
        items: [
          'Proposer un plan de formation.',
          'Intégrer les plans de formation des personnes formées dans le WNS et le DWS.',
          'Expliquer les objectifs des tâches.',
          'Donner les instructions sur le travail à terminer au préalable.',
          'Passer en revue les procédures et les points de vigilance selon le manuel.',
          'Faire une démonstration.',
          "Répéter les instructions jusqu’à ce que les standards soient atteints.",
          'Remplir la section commentaires.',
          'Après chaque tâche, confirmer qu’elle est réalisée selon les standards, évaluer et donner un feedback individuel.',
          'Demander au responsable du magasin une revue finale : les objectifs de formation sont-ils atteints ?',
        ],
        ordered: true,
        verified: true,
      },
    ],
  },
  {
    id: 'couleurs',
    title: 'Codes couleurs',
    subtitle: 'Les codes à 2 chiffres',
    sections: [
      {
        title: 'Les codes couleurs',
        text: "Codes relevés sur uniqlo.com. Plusieurs codes peuvent porter le même nom. Les pastilles sont approximatives : la teinte réelle change selon l’article.",
        swatches: colors,
        verified: true,
      },
    ],
  },
  {
    id: 'tailles',
    title: 'Codes tailles',
    subtitle: 'Les codes à 3 chiffres',
    sections: [
      {
        title: 'Les codes tailles',
        text: "Codes relevés sur une fiche produit d’uniqlo.com. Repère : M = 004, puis un code de plus par taille au-dessus.",
        table: { head: ['Code', 'Taille'], rows: sizes.map((s) => [s.code, s.name]) },
        verified: true,
      },
      {
        title: 'Reconnaître les codes',
        items: [
          'Article : 6 chiffres, par exemple 424873.',
          'Couleur : 2 chiffres, par exemple 09 pour Black (noir).',
          'Taille : 3 chiffres, par exemple 004 pour M.',
        ],
        verified: true,
      },
    ],
  },
  {
    id: 'produits',
    title: 'Produits et matières',
    subtitle: 'HEATTECH, AIRism, Ultra Light Down et DRY-EX',
    sections: [
      {
        title: 'Le partenariat avec Toray',
        text: 'Toray est le partenaire stratégique d’Uniqlo depuis 2006. Le développement de HEATTECH a demandé plus de 10 000 prototypes.',
        verified: true,
      },
      {
        title: 'HEATTECH : 4 fibres, 4 rôles',
        table: {
          head: ['Fibre', 'Rôle'],
          rows: [
            ['Rayonne', "Absorbe l’humidité du corps et la convertit en chaleur"],
            ['Acrylique fin', "Retient l’air chaud (environ 1/10 de l’épaisseur d’un cheveu)"],
            ['Polyester', 'Absorbe et sèche vite'],
            ['Polyuréthane', "Apporte l’élasticité"],
          ],
        },
        verified: true,
      },
      {
        title: 'HEATTECH : les niveaux de chaleur',
        table: {
          head: ['Niveau', 'Chaleur', 'Températures'],
          rows: [
            ['Extra Warm', 'Environ 1,5 fois le classique', 'De -5 à 15 °C'],
            ['Ultra Warm', 'Environ 2,25 fois le classique', 'De -20 à 10 °C'],
          ],
        },
        verified: true,
      },
      {
        title: 'AIRism homme',
        text: "Polyester fin de Toray (environ 1/12 de l’épaisseur d’un cheveu). Évacue vite la transpiration, respirant, toucher lisse et frais.",
        verified: true,
      },
      {
        title: 'Ultra Light Down',
        items: [
          "Coque en fils de nylon fins (environ 1/10 de l’épaisseur d’un cheveu).",
          'Tissu pressé à chaud : plus besoin de sachet interne à duvet.',
          'Léger, se plie dans sa pochette.',
          'Duvet recyclé à partir des articles rapportés par les clients, depuis l’automne/hiver 2020.',
        ],
        verified: true,
      },
      {
        title: 'DRY-EX',
        text: 'Séchage rapide et maille respirante à structure en arches. La ligne printemps/été 2020 utilisait du polyester issu de bouteilles PET recyclées.',
        verified: true,
      },
    ],
  },
]
