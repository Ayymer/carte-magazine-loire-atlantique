import type { DelegationId } from './loireAtlantiqueGeo';

export type CategoryId =
  | 'tout'
  | 'grand-dossier'
  | 'pres-de-chez-vous'
  | 'mobilite'
  | 'nature-littoral'
  | 'enfance-solidarites'
  | 'portrait'
  | 'vos-initiatives'
  | 'cest-vote'
  | 'audio';

export type FormatFilter = 'tous' | 'lecture-courte' | 'audio' | 'en-images';

export type IllustrationVariant =
  | 'casson-velo'
  | 'nantes-enfance'
  | 'dumet-ile'
  | 'ancenis-loire'
  | 'varades-tiers-lieu'
  | 'chateaubriant-maison'
  | 'saint-nazaire-college'
  | 'briere-marais'
  | 'pornic-littoral'
  | 'grand-lieu-lac'
  | 'clisson-garenne'
  | 'vallet-cantines';

export interface PracticalContact {
  label: string;
  detail: string;
  url?: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  commune: string;
  delegationId: DelegationId;
  delegationLabel: string;
  issueNumber: string;
  publishedDate: string;
  authorCredit: string;
  rubrique: string;
  categories: CategoryId[];
  format: Exclude<FormatFilter, 'tous'>;
  pinLabel: string;
  pinTone: 'reading' | 'audio' | 'images' | 'pratique';
  readingMinutes: number;
  audioDuration: string;
  hasAudio: boolean;
  isFlagship: boolean;
  flagshipOrder?: number;
  /** 'mag-195' = récit réel du N° 195 ; 'demo-territorial' = fiche territoriale illustrative prête à être remplacée par l'inventaire éditorial */
  sourceType: 'mag-195' | 'demo-territorial';
  coordinates: {
    lon: number;
    lat: number;
  };
  /** Décalage optique optionnel en pixels SVG à zoom 1 pour éviter tout chevauchement entre deux communes proches */
  pinOffset?: {
    dx: number;
    dy: number;
  };
  localQuestion: string;
  excerpt: string;
  illustration: IllustrationVariant;
  practicalSummary: {
    headline: string;
    points: string[];
    contacts: PracticalContact[];
  };
  storyParagraphs: string[];
  quote?: {
    text: string;
    author: string;
  };
  audioTranscript: string;
}

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'tout', label: 'Tout' },
  { id: 'grand-dossier', label: 'Grand Dossier' },
  { id: 'pres-de-chez-vous', label: 'Près de chez vous' },
  { id: 'mobilite', label: 'Mobilité' },
  { id: 'nature-littoral', label: 'Nature & Littoral' },
  { id: 'enfance-solidarites', label: 'Enfance & Solidarités' },
  { id: 'portrait', label: 'Portrait' },
  { id: 'vos-initiatives', label: 'Vos initiatives' },
  { id: 'cest-vote', label: "C'est voté" },
  { id: 'audio', label: 'Audio' },
];

export const ARTICLES: Article[] = [
  {
    id: 'art-casson-mobilite',
    slug: 'casson-se-deplacer-sans-voiture',
    title: 'Se déplacer sans la voiture à Casson',
    commune: 'Casson',
    delegationId: 'chateaubriant',
    delegationLabel: 'Pays de Châteaubriant',
    issueNumber: 'N° 195',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    rubrique: 'Grand Dossier',
    categories: ['grand-dossier', 'mobilite', 'audio'],
    format: 'lecture-courte',
    pinLabel: '3 min',
    pinTone: 'reading',
    readingMinutes: 3,
    audioDuration: '2 min 40',
    hasAudio: true,
    isFlagship: true,
    flagshipOrder: 1,
    sourceType: 'mag-195',
    coordinates: { lon: -1.5594, lat: 47.3864 },
    localQuestion: '« À Casson, comment se déplacer sans voiture ? »',
    excerpt:
      'Vélos électriques adaptés, essais gratuits et accompagnement de proximité : dans le pays d’Erdre et Gesvres, des solutions concrètes redonnent de l’autonomie au quotidien.',
    illustration: 'casson-velo',
    practicalSummary: {
      headline: 'Essayer un vélo électrique adapté et trouver une aide mobilité en Erdre & Gesvres',
      points: [
        'La Communauté de communes d’Erdre & Gesvres (CCEG) propose, avec le service Fleeta et l’association Alisée, des prêts et locations longue durée de vélos à assistance électrique (VAE) classiques ou stables (tricycles, vélos à cadre bas).',
        'Des séances de prise en main rassurantes sont organisées localement pour reprendre confiance en selle, même après plusieurs années sans pédaler.',
        'Le CLIC Erdre & Gesvres oriente gratuitement les personnes âgées ou à mobilité réduite vers les transports solidaires et les aides départementales à l’autonomie.',
      ],
      contacts: [
        {
          label: 'CCEG · Service Mobilités & location Fleeta',
          detail: 'Essais et location longue durée de VAE sur les 12 communes d’Erdre & Gesvres',
          url: 'https://www.cceg.fr',
        },
        {
          label: 'Association Alisée · Conseils mobilité douce',
          detail: 'Ateliers de remise en selle et accompagnement à l’achat',
          url: 'https://www.alisee.org',
        },
        {
          label: 'CLIC Erdre & Gesvres & Département',
          detail: 'Orientation seniors et transports solidaires — loire-atlantique.fr',
          url: 'https://www.loire-atlantique.fr',
        },
      ],
    },
    storyParagraphs: [
      'Pendant longtemps, à Casson, habiter hors du centre-bourg signifiait dépendre de la voiture pour le moindre trajet : aller chercher son pain, rejoindre la pharmacie ou rendre visite à des proches. Quand conduire devient plus fatigant ou trop coûteux, le risque d’isolement grandit vite.',
      'Pour y répondre sans discours abstrait, la Communauté de communes d’Erdre & Gesvres, épaulée par l’association Alisée et l’opérateur Fleeta, a misé sur l’essai concret : des vélos à assistance électrique à enjambement bas, voire des tricycles stables, loués à tarif accessible avec un accompagnement personnalisé.',
      'Michelle, habitante de la commune, a franchi le pas après un échange avec le CLIC. En quelques sorties encadrées sur les petites routes autour de Casson, l’appréhension des faux plats et du démarrage a laissé place au plaisir de rouler au grand air.',
      'En complément des aménagements cyclables soutenus par le Département sur les liaisons intercommunales, ces solutions de proximité montrent qu’en territoire rural aussi, une autre mobilité quotidienne est possible dès lors qu’on peut la tester en confiance.',
    ],
    quote: {
      text: '« Je pensais ne plus jamais remonter sur un vélo. Avec l’assistance électrique et le cadre bas, j’ai retrouvé mes trajets jusqu’au bourg sans demander à personne. »',
      author: 'Michelle, habitante de Casson',
    },
    audioTranscript:
      'À Casson, dans le Pays de Châteaubriant, se déplacer sans voiture devient une réalité concrète. Grâce aux vélos électriques adaptés proposés par la communauté de communes Erdre et Gesvres avec Fleeta et l’association Alisée, et à l’accompagnement du CLIC, des habitantes comme Michelle retrouvent leur autonomie pour leurs trajets quotidiens vers le bourg et le marché.',
  },
  {
    id: 'art-nantes-elise-guenego',
    slug: 'nantes-elise-guenego-maison-des-enfants',
    title: 'Élise Guénégo, la pédiatre qui panse le réel',
    commune: 'Nantes',
    delegationId: 'nantes',
    delegationLabel: 'Nantes',
    issueNumber: 'N° 195',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    rubrique: 'Portrait',
    categories: ['portrait', 'enfance-solidarites', 'audio'],
    format: 'audio',
    pinLabel: 'Audio · 3 min',
    pinTone: 'audio',
    readingMinutes: 4,
    audioDuration: '3 min 10',
    hasAudio: true,
    isFlagship: true,
    flagshipOrder: 2,
    sourceType: 'mag-195',
    coordinates: { lon: -1.5536, lat: 47.2184 },
    localQuestion: '« Où accompagner un enfant de 6 à 11 ans en difficulté à Nantes ? »',
    excerpt:
      'À la Maison des Enfants de Nantes, soutenue par le Département, la pédiatre Élise Guénégo accueille sans stigmatisation les enfants fragilisés et leurs parents.',
    illustration: 'nantes-enfance',
    practicalSummary: {
      headline: 'Un lieu ressource gratuit et bienveillant pour les enfants de 6 à 11 ans',
      points: [
        'La Maison des Enfants à Nantes accueille les enfants de 6 à 11 ans présentant des signes de mal-être, d’anxiété, de difficultés scolaires ou relationnelles.',
        'L’équipe pluridisciplinaire (pédiatre, psychologues, éducateurs, orthophonistes en lien avec le réseau local) reçoit aussi les parents pour évaluer sereinement la situation.',
        'L’accès se fait sans frais pour les familles, sur orientation d’un médecin, de l’école, de la PMI ou directement sur prise de contact téléphonique.',
      ],
      contacts: [
        {
          label: 'Maison des Enfants · Nantes',
          detail: 'Accueil, écoute et bilans pluridisciplinaires pour les 6–11 ans',
          url: 'https://www.loire-atlantique.fr',
        },
        {
          label: 'Centres médico-sociaux & PMI du Département',
          detail: 'Orientation gratuite près de chez vous partout en Loire-Atlantique',
          url: 'https://www.loire-atlantique.fr/solidarites',
        },
      ],
    },
    storyParagraphs: [
      'Dans son cabinet lumineux de la Maison des Enfants à Nantes, la docteure Élise Guénégo prend d’abord le temps d’écouter ce qui ne se lit pas sur une courbe de croissance : un sommeil haché, des maux de ventre le lundi matin, une colère qui déborde en classe.',
      'Ici, on accueille les enfants de 6 à 11 ans avant que les difficultés ne s’enkystent. Soutenue par le Département de Loire-Atlantique dans le cadre de ses missions de prévention et de protection de l’enfance, la structure crée un pont précieux entre la médecine pédiatrique, l’école et le soutien à la parentalité.',
      'Avec ses collègues, Élise Guénégo refuse les étiquettes hâtives. Chaque consultation associe les parents comme partenaires à part entière, pour décrypter le quotidien de l’enfant et bâtir un accompagnement sur mesure.',
      '« Quand un enfant sent qu’on comprend ce qu’il traverse sans le juger, quelque chose s’apaise déjà dans la pièce », résume la pédiatre. Une médecine de terrain, patiente et profondément humaine.',
    ],
    quote: {
      text: '« Soigner un enfant, c’est regarder son corps, mais aussi son école, sa famille et tout ce qui pèse sur ses épaules de petit humain. »',
      author: 'Dr Élise Guénégo, pédiatre à la Maison des Enfants',
    },
    audioTranscript:
      'Portrait à Nantes d’Élise Guénégo, pédiatre à la Maison des Enfants. Soutenue par le Département de Loire-Atlantique, cette structure accompagne gratuitement les enfants de six à onze ans en difficulté scolaire, émotionnelle ou familiale, en travaillant main dans la main avec les parents et les écoles.',
  },
  {
    id: 'art-dumet-biodiversite',
    slug: 'ile-dumet-refuge-biodiversite',
    title: 'Dumet, une île refuge pour la biodiversité',
    commune: 'Piriac-sur-Mer · Île Dumet',
    delegationId: 'saint-nazaire',
    delegationLabel: 'Saint-Nazaire',
    issueNumber: 'N° 195',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    rubrique: 'En images',
    categories: ['nature-littoral', 'grand-dossier'],
    format: 'en-images',
    pinLabel: 'En images',
    pinTone: 'images',
    readingMinutes: 3,
    audioDuration: '2 min 20',
    hasAudio: true,
    isFlagship: true,
    flagshipOrder: 3,
    sourceType: 'mag-195',
    coordinates: { lon: -2.6214, lat: 47.4116 },
    pinOffset: { dx: -6, dy: -6 },
    localQuestion: '« Comment le Département protège-t-il les milieux naturels sensibles du littoral ? »',
    excerpt:
      'À 6 km au large de Piriac-sur-Mer, l’unique île maritime de Loire-Atlantique est un sanctuaire préservé par les équipes Espaces naturels sensibles du Département.',
    illustration: 'dumet-ile',
    practicalSummary: {
      headline: 'Visiter l’île Dumet en respectant la faune protégée',
      points: [
        'Propriété du Conservatoire du littoral, les 8 hectares de l’île Dumet sont gérés au quotidien par le Département de Loire-Atlantique au titre des Espaces naturels sensibles (ENS).',
        'Du printemps à la fin de l’été, la zone de nidification des oiseaux marins (sternes, tadornes, goélands bruns) est strictement balisée : il est demandé de rester sur le sentier autorisé et de ne pas débarquer d’animaux domestiques.',
        'Des sorties nature gratuites sont programmées toute l’année sur le littoral de la presqu’île guérandaise pour découvrir ces milieux fragiles avec des guides naturalistes.',
      ],
      contacts: [
        {
          label: 'Espaces naturels sensibles · Loire-Atlantique',
          detail: 'Carte des sites protégés et agenda des sorties nature gratuites',
          url: 'https://nature.loire-atlantique.fr',
        },
        {
          label: 'Conservatoire du littoral',
          detail: 'Charte de bonne conduite pour les plaisanciers autour de l’île Dumet',
          url: 'https://www.conservatoire-du-littoral.fr',
        },
      ],
    },
    storyParagraphs: [
      'À six kilomètres des côtes de Piriac-sur-Mer, l’île Dumet dessine une silhouette basse entre ciel et houle. C’est la seule véritable île maritime de Loire-Atlantique : huit hectares de landes salées, de sable blond et de vieux forts qui servent d’escale vitale aux oiseaux migrateurs.',
      'Tout au long de l’année, Olivier Penard, technicien milieux naturels sensibles au Département, traverse le bras de mer pour suivre l’état des dunes, recenser les couvées et entretenir les ganivelles en bois qui protègent la végétation du piétinement.',
      'Le travail de préservation se joue aussi dans le dialogue avec les plaisanciers et les kayakistes. Un simple dérangement pendant la période de reproduction peut faire abandonner une couvée entière ; quelques gestes simples suffisent pourtant à partager ce patrimoine sans l’abîmer.',
      'Grâce à cette gestion patiente menée avec le Conservatoire du littoral, Dumet demeure un observatoire vivant de la santé du littoral atlantique — fragile, libre et ouvert à ceux qui respectent son silence.',
    ],
    quote: {
      text: '« Protéger Dumet, ce n’est pas mettre l’île sous cloche : c’est apprendre à y poser le pied sur la pointe des sens. »',
      author: 'Olivier Penard, technicien milieux naturels sensibles au Département',
    },
    audioTranscript:
      'Reportage en images sur l’île Dumet, au large de Piriac-sur-Mer. Gérée comme Espace naturel sensible par le Département de Loire-Atlantique avec le technicien Olivier Penard, cette île de huit hectares abrite oiseaux marins et dunes fragiles, ouverts aux visiteurs attentifs aux règles de quiétude.',
  },
  {
    id: 'art-ancenis-velo',
    slug: 'ancenis-liaisons-cyclables-loire',
    title: 'À vélo le long de la Loire et au quotidien autour d’Ancenis',
    commune: 'Ancenis-Saint-Géréon',
    delegationId: 'ancenis',
    delegationLabel: "Pays d'Ancenis",
    issueNumber: 'N° 195',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    rubrique: 'Près de chez vous',
    categories: ['pres-de-chez-vous', 'mobilite'],
    format: 'lecture-courte',
    pinLabel: 'Pratique',
    pinTone: 'pratique',
    readingMinutes: 2,
    audioDuration: '2 min 05',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'demo-territorial',
    coordinates: { lon: -1.1774, lat: 47.366 },
    pinOffset: { dx: -18, dy: 14 },
    localQuestion: '« Quelles liaisons cyclables sécurisées relient Ancenis aux communes voisines ? »',
    excerpt:
      'De la gare d’Ancenis aux levées de la Loire, de nouveaux tronçons sécurisés facilitent les trajets domicile-travail comme les sorties en famille.',
    illustration: 'ancenis-loire',
    practicalSummary: {
      headline: 'Circuler à vélo en sécurité autour d’Ancenis-Saint-Géréon',
      points: [
        'Le réseau cyclable départemental relie progressivement les bourgs du Pays d’Ancenis à la gare SNCF et à l’itinéraire de La Loire à Vélo.',
        'Des abris vélos sécurisés sont accessibles en gare d’Ancenis-Saint-Géréon pour combiner vélo et TER vers Nantes ou Angers.',
        'Une carte interactive des itinéraires cyclables sécurisés de Loire-Atlantique permet de préparer ses trajets du quotidien.',
      ],
      contacts: [
        {
          label: 'Carte des pistes cyclables · Département 44',
          detail: 'Itinéraires aménagés et travaux en cours sur le réseau départemental',
          url: 'https://www.loire-atlantique.fr/velo',
        },
        {
          label: 'Communauté de communes du Pays d’Ancenis (COMPA)',
          detail: 'Location de VAE et stationnement vélo en gare',
          url: 'https://www.pays-ancenis.com',
        },
      ],
    },
    storyParagraphs: [
      'Au bord du fleuve, le pont d’Ancenis voit passer chaque matin de plus en plus de cyclistes équipés de sacoches et de gilets fluo. Le vélo n’est plus réservé aux balades estivales de La Loire à Vélo : il s’invite dans les trajets quotidiens vers la gare, les collèges et les zones d’emploi.',
      'Pour accompagner cet essor, le Département et la Communauté de communes du Pays d’Ancenis aménagent des liaisons continues et des traversées apaisées, en traitant en priorité les points noirs routiers aux entrées de bourg.',
      'Ces aménagements s’accompagnent d’une signalétique jalonnée claire, indiquant les temps de parcours en minutes à vélo — souvent bien plus courts qu’on ne l’imagine.',
    ],
    audioTranscript:
      'Autour d’Ancenis-Saint-Géréon, de nouvelles liaisons cyclables sécurisées facilitent les déplacements quotidiens vers la gare et les communes voisines, en lien avec le réseau départemental et La Loire à Vélo.',
  },
  {
    id: 'art-varades-tiers-lieu',
    slug: 'varades-tiers-lieu-intergenerationnel',
    title: 'À Varades, un lieu où les générations cuisinent et réparent ensemble',
    commune: 'Loireauxence · Varades',
    delegationId: 'ancenis',
    delegationLabel: "Pays d'Ancenis",
    issueNumber: 'N° 195',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    rubrique: 'Vos initiatives',
    categories: ['vos-initiatives', 'enfance-solidarites', 'audio'],
    format: 'audio',
    pinLabel: 'Audio · 2 min',
    pinTone: 'audio',
    readingMinutes: 3,
    audioDuration: '2 min 15',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'demo-territorial',
    coordinates: { lon: -1.0315, lat: 47.3845 },
    pinOffset: { dx: 8, dy: -16 },
    localQuestion: '« Où trouver des ateliers solidaires et intergénérationnels en Pays d’Ancenis ? »',
    excerpt:
      'Café-réparation, cuisine partagée et coups de main numériques : à Varades, des habitants font vivre une maison ouverte à tous les âges.',
    illustration: 'varades-tiers-lieu',
    practicalSummary: {
      headline: 'Rejoindre ou proposer un atelier citoyen en Pays d’Ancenis',
      points: [
        'Les ateliers de réparation d’objets, d’aide numérique et de cuisine collective sont ouverts gratuitement ou à prix libre, sans inscription complexe.',
        'Le Département soutient les initiatives citoyennes locales via ses appels à projets solidarités et vie associative.',
        'Les maisons de quartier et centres sociaux du Pays d’Ancenis recensent chaque mois les permanences ouvertes à tous.',
      ],
      contacts: [
        {
          label: 'Budget participatif & initiatives citoyennes · Département 44',
          detail: 'Découvrir et soutenir les projets portés par les habitants',
          url: 'https://participer.loire-atlantique.fr',
        },
        {
          label: 'Espace de vie sociale · Loireauxence',
          detail: 'Calendrier des cafés-réparation et ateliers partagés à Varades',
          url: 'https://www.loireauxence.fr',
        },
      ],
    },
    storyParagraphs: [
      'Un samedi matin par mois à Varades, l’odeur des tartes aux pommes se mêle au cliquetis des tournevis. Autour des grandes tables, des retraités bricoleurs aident des jeunes familles à réparer un grille-pain ou une lampe de chevet, tandis que deux collégiens accompagnent une voisine pour classer ses démarches sur tablette.',
      'Né de l’envie toute simple de rompre l’isolement sans créer une structure lourde, ce rendez-vous de proximité a reçu un coup de pouce départemental pour s’équiper en outils et en matériel de cuisine.',
      'Ici, personne n’est seulement bénéficiaire : chacun apporte un savoir-faire, une recette ou un peu de temps. C’est souvent autour d’un café chaud que naissent les plus belles entraides de village.',
    ],
    audioTranscript:
      'À Varades, commune déléguée de Loireauxence, un lieu convivial rassemble jeunes familles, collégiens et retraités autour d’ateliers de réparation, de cuisine partagée et d’entraide numérique.',
  },
  {
    id: 'art-chateaubriant-maison-dept',
    slug: 'chateaubriant-guichet-proximite-aides',
    title: 'À Châteaubriant, un accueil de proximité pour y voir clair dans ses droits',
    commune: 'Châteaubriant',
    delegationId: 'chateaubriant',
    delegationLabel: 'Pays de Châteaubriant',
    issueNumber: 'N° 195',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    rubrique: 'Près de chez vous',
    categories: ['pres-de-chez-vous', 'enfance-solidarites'],
    format: 'lecture-courte',
    pinLabel: 'Pratique',
    pinTone: 'pratique',
    readingMinutes: 2,
    audioDuration: '2 min 00',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'demo-territorial',
    coordinates: { lon: -1.3762, lat: 47.717 },
    localQuestion: '« Où être accompagné gratuitement pour les aides sociales et l’autonomie à Châteaubriant ? »',
    excerpt:
      'Aide au logement, autonomie des proches âgés, soutien aux familles : les agents de la délégation de Châteaubriant accueillent sans rendez-vous ou sur place.',
    illustration: 'chateaubriant-maison',
    practicalSummary: {
      headline: 'Des réponses humaines et gratuites sur le territoire de Châteaubriant',
      points: [
        'La Délégation Châteaubriant et les Espaces départementaux des solidarités (EDS) accompagnent les habitants pour l’APA, la MDPH, le RSA, le Fonds de solidarité logement (FSL) et la protection maternelle et infantile.',
        'Des permanences de proximité ont lieu dans les communes rurales pour éviter de longs déplacements.',
        'Un premier échange confidentiel permet de vérifier ses droits sans craindre les formulaires administratifs.',
      ],
      contacts: [
        {
          label: 'Délégation Châteaubriant · Département de Loire-Atlantique',
          detail: '10 rue d’Ancenis, 44110 Châteaubriant — Accueil du lundi au vendredi',
          url: 'https://www.loire-atlantique.fr/delegation-chateaubriant',
        },
        {
          label: 'Annuaire des Espaces départementaux des solidarités',
          detail: 'Trouver votre permanence sociale la plus proche par commune',
          url: 'https://www.loire-atlantique.fr/eds',
        },
      ],
    },
    storyParagraphs: [
      'Quand un parent perd en autonomie, qu’une facture d’énergie s’alourdit ou qu’une naissance bouleverse l’organisation du foyer, savoir à quelle porte frapper fait toute la différence. Beaucoup d’habitants renoncent encore à des aides auxquelles ils ont pourtant droit, faute d’un interlocuteur clair.',
      'À Châteaubriant, les équipes de la délégation départementale et des Espaces départementaux des solidarités reçoivent en face à face pour démêler les démarches, réunir les justificatifs et orienter vers le bon dispositif dès le premier rendez-vous.',
      'Parce que le service public ne doit pas être uniquement derrière un écran, des travailleurs sociaux tiennent aussi des permanences régulières dans les bourgs voisins du nord du département.',
    ],
    audioTranscript:
      'À Châteaubriant, la délégation départementale et les Espaces départementaux des solidarités accueillent gratuitement les habitants pour les aider dans leurs démarches liées au logement, à la famille ou à l’autonomie des personnes âgées.',
  },
  {
    id: 'art-saint-nazaire-colleges',
    slug: 'saint-nazaire-colleges-cours-fraiches',
    title: 'Des cours de collèges plus fraîches et végétalisées sur le littoral',
    commune: 'Saint-Nazaire',
    delegationId: 'saint-nazaire',
    delegationLabel: 'Saint-Nazaire',
    issueNumber: 'N° 195',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    rubrique: "C'est voté",
    categories: ['cest-vote', 'enfance-solidarites', 'nature-littoral'],
    format: 'lecture-courte',
    pinLabel: '2 min',
    pinTone: 'reading',
    readingMinutes: 2,
    audioDuration: '1 min 55',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'demo-territorial',
    coordinates: { lon: -2.2137, lat: 47.2735 },
    pinOffset: { dx: 10, dy: 4 },
    localQuestion: '« Quels travaux le Département finance-t-il dans les collèges nazairiens en 2026–2027 ? »',
    excerpt:
      'Désimperméabilisation des cours, plantations d’arbres et rénovation énergétique : l’assemblée départementale vote une nouvelle tranche d’investissements.',
    illustration: 'saint-nazaire-college',
    practicalSummary: {
      headline: 'Ce que le Département réalise dans les collèges publics du bassin nazairien',
      points: [
        'Le Département finance la transformation des cours bitumées en cours végétalisées avec îlots d’ombre, bancs en bois et récupération des eaux de pluie.',
        'Les collégiens et équipes éducatives participent au dessin des nouveaux espaces pour mieux partager la cour entre activités calmes et sportives.',
        'En parallèle, les travaux d’isolation thermique et de ventilation naturelle réduisent les consommations d’énergie des bâtiments scolaires.',
      ],
      contacts: [
        {
          label: 'Plan collèges · Département de Loire-Atlantique',
          detail: 'Suivi des chantiers et décisions votées par l’assemblée départementale',
          url: 'https://www.loire-atlantique.fr/colleges',
        },
      ],
    },
    storyParagraphs: [
      'Fini le grand rectangle de bitume brûlant dès le mois de mai. Dans plusieurs collèges publics du bassin de Saint-Nazaire, les pelleteuses laissent place à des sols perméables, des arbres adaptés au vent marin et des assises abritées.',
      'Votés en session départementale, ces aménagements répondent à un double objectif : adapter les établissements aux étés plus chauds et apaiser le climat scolaire en diversifiant les usages de la cour de récréation.',
      'Pensés avec les élèves délégués, les enseignants et les agents départementaux, ces espaces deviennent aussi des supports concrets pour observer le cycle de l’eau et la biodiversité au quotidien.',
    ],
    audioTranscript:
      'C’est voté à Saint-Nazaire : le Département poursuit la végétalisation des cours de collèges et la rénovation thermique des bâtiments, avec des espaces conçus en lien avec les élèves et les équipes éducatives.',
  },
  {
    id: 'art-briere-sentiers',
    slug: 'saint-lyphard-sentiers-marais-briere',
    title: 'Préserver les roselières et les sentiers d’observation de la Grande Brière',
    commune: 'Saint-Lyphard · Brière',
    delegationId: 'saint-nazaire',
    delegationLabel: 'Saint-Nazaire',
    issueNumber: 'N° 195',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    rubrique: 'Nature & Littoral',
    categories: ['nature-littoral', 'pres-de-chez-vous'],
    format: 'en-images',
    pinLabel: 'En images',
    pinTone: 'images',
    readingMinutes: 3,
    audioDuration: '2 min 30',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'demo-territorial',
    coordinates: { lon: -2.3075, lat: 47.3976 },
    pinOffset: { dx: 10, dy: -8 },
    localQuestion: '« Quels sentiers nature découvrir en Brière sans déranger la faune ? »',
    excerpt:
      'Entre villages de chaumières et canaux silencieux, les observatoires en bois et sentiers balisés invitent à explorer la deuxième zone humide de France.',
    illustration: 'briere-marais',
    practicalSummary: {
      headline: 'Découvrir les marais de Brière à pied ou en chaland toute l’année',
      points: [
        'Depuis Kerhinet (Saint-Lyphard) ou Bréca, plusieurs boucles pédestres balisées et accessibles en famille longent les prairies humides sans perturber les zones de quiétude.',
        'Le Parc naturel régional de Brière, soutenu par le Département, propose des animations saisonnières autour de la gestion de l’eau et des oiseaux paludicoles.',
        'En automne et en hiver, des bottes imperméables et une paire de jumelles suffisent pour observer hérons, spatules et busards des roseaux.',
      ],
      contacts: [
        {
          label: 'Parc naturel régional de Brière',
          detail: 'Cartes des sentiers, observatoires et sorties guidées',
          url: 'https://www.parc-naturel-briere.com',
        },
        {
          label: 'Randonnées en Loire-Atlantique',
          detail: 'Fiches itinéraires gratuites du Département',
          url: 'https://nature.loire-atlantique.fr',
        },
      ],
    },
    storyParagraphs: [
      'À l’aube, quand la brume glisse encore sur les canaux de la Grande Brière, seuls le cri d’un héron et le bruissement des roseaux troublent le calme du marais. Ici, la gestion fine des niveaux d’eau est un équilibre patient entre biodiversité, pâturage traditionnel et accueil du public.',
      'Autour de Saint-Lyphard et du village de Kerhinet, les sentiers balisés et les platelages en bois permettent d’entrer au cœur du paysage sans piétiner les berges fragiles.',
      'Partenaire historique du Parc naturel régional de Brière, le Département accompagne l’entretien de ces cheminements et la restauration des prairies humides, véritables éponges naturelles qui protègent aussi les communes voisines lors des fortes pluies.',
    ],
    audioTranscript:
      'Autour de Saint-Lyphard, dans le Parc naturel régional de Brière, des sentiers balisés et des observatoires permettent de découvrir les roselières et les oiseaux du marais tout en respectant l’équilibre fragile de cette zone humide.',
  },
  {
    id: 'art-pornic-littoral',
    slug: 'pornic-sentier-cotier-mobilites',
    title: 'Sentier côtier et navettes : mieux partager le littoral du Pays de Retz',
    commune: 'Pornic',
    delegationId: 'pays-de-retz',
    delegationLabel: 'Pays de Retz',
    issueNumber: 'N° 195',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    rubrique: 'Mobilité',
    categories: ['mobilite', 'nature-littoral', 'pres-de-chez-vous'],
    format: 'lecture-courte',
    pinLabel: '3 min',
    pinTone: 'reading',
    readingMinutes: 3,
    audioDuration: '2 min 20',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'demo-territorial',
    coordinates: { lon: -2.103, lat: 47.1156 },
    localQuestion: '« Comment rejoindre la côte de Jade à pied, à vélo ou en car Aléop ? »',
    excerpt:
      'Confortement du sentier des douaniers, continuité de la Vélodyssée et lignes de cars : le Pays de Retz mise sur des accès plus doux à l’océan.',
    illustration: 'pornic-littoral',
    practicalSummary: {
      headline: 'Rejoindre Pornic et les criques de la côte de Jade sans stress',
      points: [
        'La ligne TER Nantes–Pornic et les lignes de cars régionaux Aléop desservent les bourgs du Pays de Retz toute l’année.',
        'Le sentier littoral (GR 8) et l’itinéraire vélo Vélocéan sont régulièrement restaurés par le Département et les communes pour lutter contre l’érosion des falaises.',
        'Des parkings de délestage en retrait du rivage évitent la saturation des criques et préservent la flore côtière.',
      ],
      contacts: [
        {
          label: 'Destineo · Calculateur d’itinéraires Pays de la Loire',
          detail: 'Horaires TER, cars Aléop et itinéraires vélo combinés',
          url: 'https://www.destineo.fr',
        },
        {
          label: 'Sentiers littoraux · Département 44',
          detail: 'État des tronçons et déviations temporaires sur le littoral',
          url: 'https://nature.loire-atlantique.fr',
        },
      ],
    },
    storyParagraphs: [
      'Des pêcheries sur pilotis aux petites criques de schiste, le littoral de Pornic attire promeneurs et habitants bien au-delà des seuls mois d’été. Mais la houle hivernale et la fréquentation soutenue mettent les falaises à rude épreuve.',
      'En partenariat avec Pornic Agglo Pays de Retz, les équipes départementales réaménagent les tronçons exposés du sentier côtier, reculent certaines portions fragilisées et sécurisent les liaisons cyclables de Vélocéan.',
      'Relier plus facilement les gares, les bourgs rétro-littoraux et les plages permet de profiter de la côte de Jade autrement — sans passer son après-midi à chercher une place de stationnement.',
    ],
    audioTranscript:
      'À Pornic et sur la côte de Jade, l’entretien du sentier des douaniers, les liaisons Vélocéan et les dessertes TER et Aléop permettent de rejoindre l’océan en douceur tout en protégeant les falaises côtières.',
  },
  {
    id: 'art-grand-lieu-biodiversite',
    slug: 'machecoul-lac-grand-lieu-observation',
    title: 'Autour du lac de Grand-Lieu, observer les oiseaux au fil des saisons',
    commune: 'Machecoul-Saint-Même · Grand-Lieu',
    delegationId: 'pays-de-retz',
    delegationLabel: 'Pays de Retz',
    issueNumber: 'N° 195',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    rubrique: 'Nature & Littoral',
    categories: ['nature-littoral', 'audio'],
    format: 'audio',
    pinLabel: 'Audio · 2 min',
    pinTone: 'audio',
    readingMinutes: 3,
    audioDuration: '2 min 25',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'demo-territorial',
    coordinates: { lon: -1.8225, lat: 46.9935 },
    localQuestion: '« Où observer la biodiversité du lac de Grand-Lieu en famille ? »',
    excerpt:
      'Plus grand lac naturel de plaine en hiver, Grand-Lieu se dévoile depuis ses observatoires gratuits, sa maison pédagogique et ses chemins de bocage.',
    illustration: 'grand-lieu-lac',
    practicalSummary: {
      headline: 'Points d’observation ouverts au public autour du lac de Grand-Lieu',
      points: [
        'La Maison du Lac de Grand-Lieu (Bouaye) et l’observatoire de Passay offrent des points de vue équipés de longues-vues pour observer hérons, spatules et grands cormorans.',
        'Au sud du lac, vers Machecoul-Saint-Même et Saint-Philbert-de-Grand-Lieu, des boucles pédestres traversent le marais breton et les prairies bocagères.',
        'L’accès au cœur de la réserve naturelle reste réglementé pour garantir la tranquillité de plus de 270 espèces d’oiseaux recensées.',
      ],
      contacts: [
        {
          label: 'La Maison du Lac de Grand-Lieu',
          detail: 'Visites guidées, observatoire panoramique et expositions familiales',
          url: 'https://www.maisondulacdegrandlieu.com',
        },
        {
          label: 'Espaces naturels sensibles · Loire-Atlantique',
          detail: 'Découvrir les sites naturels ouverts autour de Grand-Lieu',
          url: 'https://nature.loire-atlantique.fr',
        },
      ],
    },
    storyParagraphs: [
      'De la fin de l’automne au début du printemps, le lac de Grand-Lieu double presque de surface et recouvre les prairies basses environnantes. Pour des milliers d’oiseaux migrateurs, ce vaste miroir d’eau douce peu profonde est un garde-manger irremplaçable.',
      'Parce que le lac est largement ceinturé de marais boisés, il se mérite. Plutôt que de chercher à s’en approcher en voiture, les observatoires aménagés et les sentiers reliant Machecoul-Saint-Même à Passay offrent des fenêtres respectueuses sur ce sanctuaire discret.',
      'Soutenu par le Département, ce maillage de sites pédagogiques permet aux habitants — et particulièrement aux scolaires — de comprendre pourquoi préserver les zones humides protège aussi notre ressource en eau potable.',
    ],
    audioTranscript:
      'Entre Machecoul-Saint-Même et les rives du lac de Grand-Lieu, des observatoires et sentiers pédagogiques permettent d’admirer en famille l’une des plus riches réserves ornithologiques de France, sans déranger ses habitants à plumes.',
  },
  {
    id: 'art-clisson-garenne-lemot',
    slug: 'clisson-domaine-garenne-lemot-culture',
    title: 'Au Domaine de la Garenne Lemot, la culture en accès libre toute l’année',
    commune: 'Clisson',
    delegationId: 'vignoble',
    delegationLabel: 'Vignoble',
    issueNumber: 'N° 195',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    rubrique: 'Près de chez vous',
    categories: ['pres-de-chez-vous', 'vos-initiatives'],
    format: 'en-images',
    pinLabel: 'En images',
    pinTone: 'images',
    readingMinutes: 2,
    audioDuration: '2 min 00',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'demo-territorial',
    coordinates: { lon: -1.2836, lat: 47.0872 },
    pinOffset: { dx: -8, dy: 10 },
    localQuestion: '« Quelles sorties culturelles gratuites propose le Département dans le Vignoble ? »',
    excerpt:
      'Parc paysager sur les bords de la Sèvre Nantaise, expositions contemporaines et ateliers en famille : le domaine départemental vit au rythme des quatre saisons.',
    illustration: 'clisson-garenne',
    practicalSummary: {
      headline: 'Visiter gratuitement le Domaine départemental de la Garenne Lemot',
      points: [
        'Le parc paysager de 13 hectares, ses fabriques d’inspiration italienne et la Maison du jardinier sont ouverts gratuitement toute l’année.',
        'La Villa Lemot accueille des expositions d’art contemporain, des rencontres d’artistes et des ateliers familles à tarif libre ou gratuit.',
        'Le site est accessible à pied en 15 minutes depuis la gare TER de Clisson (tram-train direct depuis Nantes).',
      ],
      contacts: [
        {
          label: 'Domaine de la Garenne Lemot · Grand Patrimoine de Loire-Atlantique',
          detail: 'Horaires d’ouverture, expositions et agenda des ateliers gratuits',
          url: 'https://domaine-garenne-lemot.loire-atlantique.fr',
        },
      ],
    },
    storyParagraphs: [
      'Surplombant les rochers granitiques de la Sèvre Nantaise, le Domaine de la Garenne Lemot déploie ses allées d’arbres centenaires, ses colonnes antiques et ses points de vue sur le château de Clisson. En automne et en hiver, la lumière rasante révèle toute la poésie de ce parc romantique né au début du XIXe siècle.',
      'Propriété du Département, le lieu n’est pas un musée figé : on y croise des promeneurs matinaux, des classes venues dessiner devant la Villa, et des visiteurs curieux des résidences d’artistes contemporains.',
      'Accessible en tram-train depuis Nantes comme à vélo par les rives de la Sèvre, le domaine incarne l’idée d’un patrimoine vivant, gratuit et ouvert à tous les habitants du Vignoble.',
    ],
    audioTranscript:
      'À Clisson, le Domaine départemental de la Garenne Lemot offre gratuitement toute l’année son parc paysager au bord de la Sèvre Nantaise, ses expositions d’art contemporain et ses ateliers ouverts aux familles.',
  },
  {
    id: 'art-vallet-cantines',
    slug: 'vallet-cantines-colleges-produits-locaux',
    title: 'Plus de produits locaux et bio dans les cantines des collèges du Vignoble',
    commune: 'Vallet',
    delegationId: 'vignoble',
    delegationLabel: 'Vignoble',
    issueNumber: 'N° 195',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    rubrique: "C'est voté",
    categories: ['cest-vote', 'vos-initiatives', 'enfance-solidarites'],
    format: 'lecture-courte',
    pinLabel: 'Pratique',
    pinTone: 'pratique',
    readingMinutes: 3,
    audioDuration: '2 min 10',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'demo-territorial',
    coordinates: { lon: -1.2669, lat: 47.1614 },
    pinOffset: { dx: 12, dy: -8 },
    localQuestion: '« D’où viennent les produits servis dans les restaurants scolaires des collèges ? »',
    excerpt:
      'Maraîchers, producteurs laitiers et chefs cuisiniers de collèges travaillent en circuit court pour servir des repas faits maison à tarif solidaire.',
    illustration: 'vallet-cantines',
    practicalSummary: {
      headline: 'Restauration scolaire : qualité locale et tarification solidaire au collège',
      points: [
        'Les cuisines des collèges publics de Loire-Atlantique préparent sur place des repas intégrant une part croissante de produits frais, bio et issus de fermes du département.',
        'La tarification solidaire départementale adapte le prix du repas au quotient familial de chaque foyer.',
        'Un travail anti-gaspillage mené avec les élèves et les équipes de cuisine permet de réinvestir les économies dans la qualité des ingrédients.',
      ],
      contacts: [
        {
          label: 'Restauration dans les collèges · Département 44',
          detail: 'Barème de tarification solidaire et démarche Agrilocal44',
          url: 'https://www.loire-atlantique.fr/restauration-scolaire',
        },
        {
          label: 'Plateforme Agrilocal44',
          detail: 'Mise en relation directe entre producteurs locaux et cuisines collectives',
          url: 'https://www.agrilocal44.fr',
        },
      ],
    },
    storyParagraphs: [
      'À six heures trente dans la cuisine d’un collège du Vignoble, près de Vallet, les caisses de courges, de pommes et de yaourts fermiers arrivent directement de producteurs situés à moins de trente kilomètres. Ici, on épluche, on mijote et on ajuste les menus au fil des récoltes.',
      'Grâce à la plateforme départementale Agrilocal44 et aux engagements votés par le Département, les chefs de cuisine disposent d’outils simples pour commander en circuit court auprès des agriculteurs du territoire, tout en garantissant des débouchés stables aux fermes locales.',
      'Pour les familles, la tarification solidaire veille à ce que cette montée en qualité reste accessible à tous : bien manger au collège demeure un service public du quotidien.',
    ],
    audioTranscript:
      'Autour de Vallet et dans tout le Vignoble, les collèges publics s’approvisionnent davantage auprès des maraîchers et éleveurs de proximité grâce à Agrilocal44, tout en maintenant une tarification solidaire pour les familles.',
  },
];

export const FLAGSHIP_ARTICLES = ARTICLES.filter((a) => a.isFlagship).sort(
  (a, b) => (a.flagshipOrder ?? 99) - (b.flagshipOrder ?? 99)
);
