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

export type MarkerIconKind =
  | 'bike'
  | 'heart'
  | 'bird'
  | 'trees'
  | 'waves'
  | 'utensils'
  | 'school'
  | 'home'
  | 'coins'
  | 'sprout'
  | 'camera'
  | 'landmark';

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
  /** Code INSEE officiel de la commune (pour surligner le polygone exact sur la carte) */
  communeCode: string;
  delegationId: DelegationId;
  delegationLabel: string;
  issueNumber: string;
  pageRef: string;
  publishedDate: string;
  authorCredit: string;
  photoCredit: string;
  rubrique: string;
  categories: CategoryId[];
  format: Exclude<FormatFilter, 'tous'>;
  pinLabel: string;
  pinTone: 'reading' | 'audio' | 'images' | 'pratique';
  markerIcon: MarkerIconKind;
  readingMinutes: number;
  audioDuration: string;
  hasAudio: boolean;
  isFlagship: boolean;
  flagshipOrder?: number;
  sourceType: 'mag-195';
  coordinates: {
    lon: number;
    lat: number;
  };
  localQuestion: string;
  excerpt: string;
  imageUrl: string;
  /** Alignement CSS object-position pour cadrer proprement les portraits */
  imagePosition?: string;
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
    communeCode: '44027',
    delegationId: 'chateaubriant',
    delegationLabel: 'Pays de Châteaubriant',
    issueNumber: 'N° 195',
    pageRef: 'p. 8 & 13',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    photoCredit: '© Paul Pascal',
    rubrique: 'Grand Dossier',
    categories: ['grand-dossier', 'mobilite', 'audio'],
    format: 'lecture-courte',
    pinLabel: '3 min',
    pinTone: 'reading',
    markerIcon: 'bike',
    readingMinutes: 3,
    audioDuration: '2 min 45',
    hasAudio: true,
    isFlagship: true,
    flagshipOrder: 1,
    sourceType: 'mag-195',
    coordinates: { lon: -1.5558, lat: 47.3922 },
    localQuestion: '« À Casson, comment continuer à se déplacer en milieu rural sans voiture ? »',
    excerpt:
      'La communauté de communes d’Erdre et Gesvres expérimente avec Fleeta et Alisée la découverte et le prêt de vélos électriques adaptés pour les seniors.',
    imageUrl: './images/mag195/casson-velo.jpg',
    imagePosition: 'object-center',
    practicalSummary: {
      headline: 'Tester un vélo électrique adapté et s’informer sur les aides à l’autonomie',
      points: [
        'La Communauté de communes d’Erdre et Gesvres (CCEG) expérimente la découverte et le prêt de vélos électriques adaptés (selle surbaissée, tandem côte à côte, tricycle, vélo XS) avec Fleeta, l’association Alisée et des ergothérapeutes.',
        'Soutenu par le Département via la commission des financeurs de la prévention de la perte d’autonomie, le projet prépare un service de location longue durée.',
        'Les 21 CLIC de Loire-Atlantique informent gratuitement les seniors et leurs proches sur les droits, aides financières (APA) et solutions de mobilité.',
      ],
      contacts: [
        {
          label: 'Bien vieillir en Loire-Atlantique',
          detail: 'Aides financières, services à domicile, logements seniors et CLIC',
          url: 'https://www.loire-atlantique.fr/bienvieillir',
        },
        {
          label: 'Trouver votre CLIC de proximité',
          detail: '21 centres locaux d’information et de coordination dans le 44',
          url: 'https://www.loire-atlantique.fr/clic',
        },
      ],
    },
    storyParagraphs: [
      'Tous les spécialistes du vieillissement s’accordent sur ce point : bouger, sortir, voir du monde est le meilleur rempart à l’entrée dans la dépendance. Mais encore faut-il être mobile ! Quand on vit à domicile, en milieu rural et qu’on ne peut plus conduire, c’est plus compliqué.',
      '« La génération des baby-boomers a grandi avec le développement de la voiture et a construit sa mobilité avec elle, explique Niels Launay, géographe au Gérontopôle des Pays de la Loire. Il faut trouver le levier qui va inciter les personnes âgées à modifier leurs comportements pour sortir de chez elles. Ce levier, c’est de les accompagner ! »',
      'Un message bien compris par la communauté de communes d’Erdre et Gesvres (CCEG) qui expérimente la découverte et le prêt de vélos électriques adaptés. En octobre, Maxime Bureau, salarié de Fleeta, prestataire de la CCEG, a fait tester des vélos à selle surbaissée, un tandem côte à côte, un tricycle et un vélo XS à un groupe d’habitantes âgées de Casson.',
      '« Il faut accompagner les seniors en milieu rural à une mobilité active du quotidien, explique Maxime Bureau. On passe à côté du sujet si on réserve le vélo électrique aux actifs des grandes villes. L’intérêt est global car cela améliore aussi les capacités physiques et cognitives. » Soutenu par le Département, l’association Alisée et des ergothérapeutes, le dispositif ouvre la voie à la location longue durée.',
    ],
    quote: {
      text: '« C’est vraiment formidable ! » — Michelle, habitante de Casson, lors de l’essai du tricycle électrique adapté.',
      author: 'Grand Dossier « Les vieux sont dans la place », Mag #195 p. 13',
    },
    audioTranscript:
      'Grand dossier du numéro 195 à Casson : comment continuer à se déplacer sans voiture en milieu rural ? La communauté de communes d’Erdre et Gesvres expérimente avec Fleeta, l’association Alisée et le soutien du Département des vélos électriques adaptés, tricycles et tandems côte à côte pour maintenir la mobilité active des seniors.',
  },
  {
    id: 'art-nantes-elise-guenego',
    slug: 'nantes-elise-guenego-maison-des-enfants',
    title: 'Élise Guénégo, la pédiatre qui panse le réel',
    commune: 'Nantes',
    communeCode: '44109',
    delegationId: 'nantes',
    delegationLabel: 'Nantes',
    issueNumber: 'N° 195',
    pageRef: 'p. 28–29',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    photoCredit: '© Karoll Petit / Iris pictures',
    rubrique: 'Portrait',
    categories: ['portrait', 'enfance-solidarites', 'audio'],
    format: 'audio',
    pinLabel: 'Audio · 4 min',
    pinTone: 'audio',
    markerIcon: 'heart',
    readingMinutes: 4,
    audioDuration: '3 min 40',
    hasAudio: true,
    isFlagship: true,
    flagshipOrder: 2,
    sourceType: 'mag-195',
    coordinates: { lon: -1.5536, lat: 47.2184 },
    localQuestion: '« Où accompagner gratuitement un enfant de 6 à 11 ans en difficulté à Nantes ? »',
    excerpt:
      'Sur le modèle de la Maison des ados, la Maison des Enfants a ouvert début novembre à Nantes. La pédiatre Élise Guénégo y défend une médecine sociale et collective.',
    imageUrl: './images/mag195/nantes-elise-guenego.jpg',
    imagePosition: 'object-[center_18%]',
    practicalSummary: {
      headline: 'La Maison des Enfants : un lieu unique en France pour les 6–11 ans',
      points: [
        'Née de la collaboration entre la Ville de Nantes, l’ARS, le CHU de Nantes et le Département de Loire-Atlantique, elle complète l’action de la PMI (0–6 ans) et de la Maison des ados (11–21 ans).',
        'Infirmières, éducateurs, psychologues et médecins reçoivent gratuitement les enfants de 6 à 11 ans et leurs familles, notamment sur les problématiques de santé mentale.',
        'Accueil avec ou sans rendez-vous au 6 rue Suzanne Képès à Nantes (dispositif appelé à essaimer ailleurs en Loire-Atlantique).',
      ],
      contacts: [
        {
          label: 'Maison des Enfants · 6 rue Suzanne Képès, Nantes',
          detail: 'Accueil gratuit des 6–11 ans et de leurs familles, avec ou sans rendez-vous',
          url: 'https://maisondesenfants.fr',
        },
        {
          label: 'PMI & Solidarités · Département 44',
          detail: 'Accompagnement des familles de 0 à 6 ans partout en Loire-Atlantique',
          url: 'https://www.loire-atlantique.fr',
        },
      ],
    },
    storyParagraphs: [
      'Élément moteur de la toute nouvelle Maison des Enfants ouverte début novembre à Nantes, la pédiatre Élise Guénégo partage un constat inquiétant : 15 % des 8 à 9 ans sont en surpoids, un enfant sur huit présente un trouble en santé mentale, et les passages aux urgences pour motif psychiatrique ont bondi de 36 % en cinq ans.',
      'Depuis son début de carrière à Nantes dans les années 2000, la Guérandaise a exercé au CHU, à la Protection maternelle infantile (PMI) du Département puis en cabinet libéral aux Dervallières. Dans toutes ses expériences, un trait commun : la dimension sociale et systémique du soin.',
      '« Les enfants et les parents ne savent plus comment gérer toutes les injonctions contradictoires : le cadre éducatif, les écrans, la course permanente contre le temps… », observe-t-elle. Mais elle refuse tout fatalisme, portée par le travail d’équipe du réseau pédiatrique et médico-social nantais.',
      'À rebours de la tendance « No kids », elle rappelle que la santé mentale des enfants est un enjeu collectif : « L’offre de soin, la santé, c’est important, mais il faut aussi du lien social, du soutien aux parents, un sens du collectif et une vraie place laissée aux enfants. »',
    ],
    quote: {
      text: '« La santé des enfants, reflet de la société. Le travail en équipe, ça sauve les enfants mais aussi les professionnels. »',
      author: 'Dr Élise Guénégo, pédiatre à la Maison des Enfants (Mag #195 p. 29)',
    },
    audioTranscript:
      'Portrait à Nantes de la pédiatre Élise Guénégo, qui participe à l’ouverture de la Maison des Enfants, 6 rue Suzanne Képès. Unique en France, cette structure gratuite soutenue par le Département accueille avec ou sans rendez-vous les enfants de 6 à 11 ans et leurs parents.',
  },
  {
    id: 'art-dumet-biodiversite',
    slug: 'ile-dumet-refuge-biodiversite',
    title: 'Dumet, une île refuge pour la biodiversité',
    commune: 'Piriac-sur-Mer · Île Dumet',
    communeCode: '44125',
    delegationId: 'saint-nazaire',
    delegationLabel: 'Saint-Nazaire',
    issueNumber: 'N° 195',
    pageRef: 'p. 23–27',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    photoCredit: '© Paul Pascal / Olivier Penard',
    rubrique: 'En images',
    categories: ['nature-littoral', 'grand-dossier'],
    format: 'en-images',
    pinLabel: 'En images',
    pinTone: 'images',
    markerIcon: 'bird',
    readingMinutes: 3,
    audioDuration: '2 min 50',
    hasAudio: true,
    isFlagship: true,
    flagshipOrder: 3,
    sourceType: 'mag-195',
    coordinates: { lon: -2.6214, lat: 47.4116 },
    localQuestion: '« Comment l’arrêté de protection de l’île Dumet fait-il revenir les oiseaux marins ? »',
    excerpt:
      'À 6 km au large de Piriac-sur-Mer, l’unique île maritime de Loire-Atlantique (8 ha) est protégée du 1er mars au 31 juillet : en deux ans, les goélands ont plus que doublé.',
    imageUrl: './images/mag195/dumet-ile.jpg',
    imagePosition: 'object-center',
    practicalSummary: {
      headline: 'Visiter et respecter l’île Dumet, Espace naturel sensible',
      points: [
        'Acquise en 1992 par le Conservatoire du littoral, l’île Dumet (8 hectares) est cogérée par le Département de Loire-Atlantique et la commune de Piriac-sur-Mer.',
        'Depuis 2024, un arrêté préfectoral interdit totalement l’accès au public du 1er mars au 31 juillet inclus pour permettre la nidification des oiseaux marins (eider à duvet, sternes, goélands, cormorans huppés).',
        'Le reste de l’année, seuls les sentiers aménagés entre les forts sont ouverts afin de limiter le piétinement ; le ramassage des coraux et algues est proscrit.',
      ],
      contacts: [
        {
          label: 'L’île Dumet · Département de Loire-Atlantique',
          detail: 'Règlementation d’accès, faune protégée et suivi naturaliste',
          url: 'https://www.loire-atlantique.fr/ile-dumet',
        },
      ],
    },
    storyParagraphs: [
      'Cette année, Olivier Penard a relié plus d’une trentaine de fois le port de Piriac-sur-Mer à l’île Dumet. Technicien en milieux naturels sensibles pour le Département et assermenté, il veille sur ce rocher de huit hectares, seule et unique île maritime de Loire-Atlantique.',
      'Depuis 2024, Dumet bénéficie d’un arrêté préfectoral de protection : elle est totalement interdite au public du 1er mars au 31 juillet inclus. Le reste de l’année, seule une partie balisée est accessible. En deux ans, le nombre de goélands a plus que doublé et les cormorans huppés sont revenus.',
      'Dumet constitue l’unique site de reproduction en France de l’eider à duvet, accueille sternes nicheuses et pouillots véloces en migration, tandis que grands dauphins et phoques gris fréquentent ses abords.',
      'Sur place, Olivier Penard privilégie la pédagogie avec les promeneurs : « Ce que je cherche, c’est l’adhésion des visiteurs afin qu’ils en parlent ensuite autour d’eux. Globalement, les locaux comprennent tout à fait notre démarche. »',
    ],
    quote: {
      text: '« En deux ans, le nombre de goélands sur l’île a plus que doublé et les cormorans huppés sont revenus. »',
      author: 'Olivier Penard, technicien milieux naturels sensibles au Département (Mag #195 p. 25)',
    },
    audioTranscript:
      'Reportage en images sur l’île Dumet au large de Piriac-sur-Mer. Cogérée par le Département et la commune, cette île de huit hectares interdite d’accès du 1er mars au 31 juillet voit le retour spectaculaire des oiseaux marins sous la veille du technicien Olivier Penard.',
  },
  {
    id: 'art-cellier-chauves-souris',
    slug: 'le-cellier-gite-et-couvert-chauves-souris',
    title: 'Le gîte et le couvert pour les chauves-souris',
    commune: 'Le Cellier',
    communeCode: '44028',
    delegationId: 'ancenis',
    delegationLabel: "Pays d'Ancenis",
    issueNumber: 'N° 195',
    pageRef: 'p. 17',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    photoCredit: '© Paul Pascal',
    rubrique: 'Près de chez vous',
    categories: ['pres-de-chez-vous', 'nature-littoral'],
    format: 'lecture-courte',
    pinLabel: '2 min',
    pinTone: 'reading',
    markerIcon: 'trees',
    readingMinutes: 2,
    audioDuration: '2 min 10',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'mag-195',
    coordinates: { lon: -1.3601, lat: 47.3375 },
    localQuestion: '« Comment le Département protège-t-il les 18 espèces de chauves-souris au Cellier ? »',
    excerpt:
      'Dans la coulée du Refou au Cellier, le Département et le Groupe mammalogique breton suivent par radio-pistage Barbastelles et Oreillards roux pour préserver leurs arbres gîtes.',
    imageUrl: './images/mag195/cellier-chauves-souris.jpg',
    imagePosition: 'object-[center_20%]',
    practicalSummary: {
      headline: 'Préserver les gîtes arboricoles et la biodiversité en Pays d’Ancenis',
      points: [
        'Sur le terrain départemental de la coulée du Refou au Cellier vivent 18 espèces de chauves-souris, dont des Barbastelles et des Oreillards roux.',
        'Grâce à une convention de 3 ans entre le Département et le Groupe mammalogique breton (GMB), 4 individus équipés d’émetteurs de 0,35 g permettent de repérer et marquer les arbres gîtes afin qu’ils ne soient pas coupés.',
        'En parallèle, 6 collèges du Pays d’Ancenis bénéficient de 6 000 € via « Mon collège engagé pour l’environnement ».',
      ],
      contacts: [
        {
          label: 'Délégation Ancenis · Département 44',
          detail: 'Actualités locales et Espaces naturels sensibles en Pays d’Ancenis',
          url: 'https://www.loire-atlantique.fr/delegation-ancenis',
        },
      ],
    },
    storyParagraphs: [
      'Avec sa drôle d’antenne maintenue au-dessus de sa tête, Clovis Gaudichon, salarié du Groupe mammalogique breton (GMB), arpente la coulée du Refou au Cellier aux côtés de Yann Deniaud, technicien espaces naturels sensibles du Département.',
      'Sur ce terrain départemental cohabitent pas moins de 18 espèces de chauves-souris. Quatre mammifères — deux Barbastelles et deux Oreillards roux — ont été équipés de minuscules émetteurs de 0,35 gramme pour localiser avec précision les fissures d’arbres où ils reposent et hibernent.',
      'Inoffensives pour les humains, les chauves-souris consomment chaque nuit le tiers de leur poids en insectes mais ne donnent naissance qu’à un seul petit par an, ce qui les rend très vulnérables aux pesticides et aux coupes forestières.',
      '« Nous marquons d’un signe les arbres où nous repérons leurs gîtes, pour qu’ils ne soient pas coupés dans le cadre de la gestion forestière », explique Yann Deniaud. Le GMB et le Département coopèrent ainsi depuis 2014.',
    ],
    audioTranscript:
      'Près de chez vous au Cellier, dans le Pays d’Ancenis : dans la coulée du Refou, le Département et le Groupe mammalogique breton suivent par radio-pistage les Barbastelles et Oreillards roux afin de marquer et protéger leurs arbres gîtes.',
  },
  {
    id: 'art-saffre-canal',
    slug: 'saffre-curage-canal-nantes-a-brest',
    title: 'Le canal s’offre une cure',
    commune: 'Saffré',
    communeCode: '44149',
    delegationId: 'chateaubriant',
    delegationLabel: 'Pays de Châteaubriant',
    issueNumber: 'N° 195',
    pageRef: 'p. 18',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    photoCredit: '© Paul Pascal',
    rubrique: 'Près de chez vous',
    categories: ['pres-de-chez-vous', 'nature-littoral'],
    format: 'lecture-courte',
    pinLabel: 'Pratique',
    pinTone: 'pratique',
    markerIcon: 'waves',
    readingMinutes: 3,
    audioDuration: '2 min 20',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'mag-195',
    coordinates: { lon: -1.5793, lat: 47.4914 },
    localQuestion: '« Quels travaux de curage lance le Département sur le canal de Nantes à Brest ? »',
    excerpt:
      'À Bout de Bois (Saffré), un bateau faucardeur ouvre un chantier de dix ans et 5 M€ pour retirer 50 000 m³ de sédiments sur les 73 km du canal en Loire-Atlantique.',
    imageUrl: './images/mag195/saffre-canal.jpg',
    imagePosition: 'object-center',
    practicalSummary: {
      headline: 'Programme de curage 2026–2036 du canal de Nantes à Brest',
      points: [
        'Objectif : retirer près de 50 000 m³ de sédiments sur les 73 km de canal situés en Loire-Atlantique pour garantir 1,20 m de tirant d’eau et freiner les plantes invasives (élodée, jussie).',
        'Première phase hivernale (jusqu’en 2030) entre les écluses de la Tindière et de la Remaudais (~20 000 m³ retirés, puis valorisés sur des sols agricoles voisins).',
        'Montant global investi par le Département : environ 5 millions d’euros sur dix ans. À noter aussi à Saint-Mars-du-Désert : nouvelle école départementale de multisports adaptés le mercredi (14h45–16h).',
      ],
      contacts: [
        {
          label: 'Suivi du curage du canal · Département 44',
          detail: 'Calendrier des phases de travaux et informations de navigation',
          url: 'https://www.loire-atlantique.fr/curage-canal',
        },
        {
          label: 'Délégation Châteaubriant & multisports adaptés',
          detail: 'Actualités du nord du département et inscriptions ASD',
          url: 'https://www.loire-atlantique.fr/delegation-chateaubriant',
        },
      ],
    },
    storyParagraphs: [
      'En septembre dernier, un étrange engin s’activait dans le canal de Nantes à Brest, au niveau de Bout de Bois à Saffré : un bateau faucardeur spécialisé dans la coupe des plantes invasives, prélude aux grands travaux de curage lancés par le Département.',
      '« Le canal de Nantes à Brest est un ouvrage artificiel dont les écluses successives favorisent l’envasement, explique Julien Havot Broekarts, ingénieur canal du Département, particulièrement entre les biefs n° 4 et n° 8 alimentés par un faible débit du lac de Vioreau. »',
      'Retenus par les écluses, feuilles et sédiments diminuent progressivement la hauteur d’eau et favorisent élodée et jussie. Le Département engage donc un programme de dix ans pour retirer près de 50 000 m³ de sédiments sur les 73 kilomètres du canal en Loire-Atlantique et garantir 1,20 m de tirant d’eau.',
      'Réalisée en période hivernale entre les écluses de la Tindière et de la Remaudais jusqu’en 2030, la première phase retirera 20 000 m³ de sédiments qui seront réutilisés sur des terres agricoles voisines, pour un investissement global d’environ 5 millions d’euros.',
    ],
    quote: {
      text: '« Retirer près de 50 000 m³ de sédiments sur les 73 kilomètres de canal. »',
      author: 'Julien Havot Broekarts, ingénieur canal du Département (Mag #195 p. 18)',
    },
    audioTranscript:
      'À Saffré, au lieu-dit Bout de Bois, le Département lance un chantier de curage de dix ans et cinq millions d’euros sur le canal de Nantes à Brest afin de retirer cinquante mille mètres cubes de sédiments et restaurer la navigation.',
  },
  {
    id: 'art-nantes-en-roue-libre',
    slug: 'nantes-en-roue-libre-velo-insertion',
    title: 'En roue libre : se remettre en selle pour l’emploi',
    commune: 'Nantes · Rezé',
    communeCode: '44109',
    delegationId: 'nantes',
    delegationLabel: 'Nantes',
    issueNumber: 'N° 195',
    pageRef: 'p. 19',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    photoCredit: '© C. Pillot',
    rubrique: 'Près de chez vous',
    categories: ['pres-de-chez-vous', 'mobilite', 'enfance-solidarites'],
    format: 'lecture-courte',
    pinLabel: '3 min',
    pinTone: 'reading',
    markerIcon: 'bike',
    readingMinutes: 3,
    audioDuration: '2 min 25',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'mag-195',
    coordinates: { lon: -1.5645, lat: 47.2065 },
    localQuestion: '« Comment le programme En roue libre aide-t-il les allocataires du RSA à reprendre le vélo ? »',
    excerpt:
      'Pendant quatre mois à Nantes et Rezé, le Département a accompagné une dizaine d’allocataires du RSA à vélo vers les ateliers d’insertion : trois ont déjà retrouvé un emploi.',
    imageUrl: './images/mag195/nantes-en-roue-libre.jpg',
    imagePosition: 'object-center',
    practicalSummary: {
      headline: 'Mobilité vélo et accompagnement vers l’emploi dans l’agglo nantaise',
      points: [
        'Créée par les chargés d’accompagnement emploi du Département (UDIE), l’action collective En roue libre combine remise en selle sécurisée (vélos prêtés + éducateurs sportifs) et visites d’entreprises.',
        'Des aides financières départementales peuvent soutenir l’achat d’un vélo à assistance électrique pour accéder à un poste.',
        'Sept Unités départementales insertion emploi (UDIE) accompagnent les allocataires du RSA partout en Loire-Atlantique.',
      ],
      contacts: [
        {
          label: 'Unités départementales insertion emploi (UDIE)',
          detail: 'Accompagnement personnalisé à l’emploi et solutions de mobilité',
          url: 'https://www.loire-atlantique.fr/UDIE',
        },
        {
          label: 'Délégation Nantes · Département 44',
          detail: 'Actions locales dans l’agglomération nantaise',
          url: 'https://www.loire-atlantique.fr/delegation-nantes',
        },
      ],
    },
    storyParagraphs: [
      'Cyrille Lecoq et Chrystelle Pillot, chargés d’accompagnement à l’emploi d’allocataires du RSA pour le Département à Nantes et Rezé, partagent le même constat : même dans l’agglomération, les temps de transport trop longs freinent le retour à l’emploi.',
      'Durant quatre mois, deux demi-journées par semaine, une dizaine de participants ont suivi le programme En roue libre : d’abord des séances de remise en selle encadrées par deux éducateurs sportifs avec des vélos du Département, puis des trajets à vélo vers des visites d’entreprises, des ateliers emploi et des sorties culturelles.',
      'Allocataire du RSA pendant dix-huit mois, la Rezéenne Ella n’osait plus pédaler après une chute. « Les séances du début nous ont remis des bases de sécurité. J’ai retrouvé du travail dans le maraîchage, à Saint-Sébastien-sur-Loire, et j’y vais à vélo, 14 km aller-retour. Je gagne 15 min par trajet par rapport au bus. »',
      'Trois participants du groupe ont déjà retrouvé un travail depuis cet été, dont l’un grâce à une aide financière obtenue pour l’achat d’un vélo électrique adapté à son métier physique.',
    ],
    quote: {
      text: '« À vélo, je gagne 15 min par trajet par rapport au bus. »',
      author: 'Ella, participante du programme En roue libre à Rezé (Mag #195 p. 19)',
    },
    audioTranscript:
      'Dans l’agglomération nantaise, le programme En roue libre du Département permet à des allocataires du RSA de reprendre confiance à vélo pour lever les freins de mobilité vers l’emploi.',
  },
  {
    id: 'art-pornic-familles',
    slug: 'pornic-consultation-familiale-pays-de-retz',
    title: 'Aider les familles en crise en Pays de Retz',
    commune: 'Pornic',
    communeCode: '44131',
    delegationId: 'pays-de-retz',
    delegationLabel: 'Pays de Retz',
    issueNumber: 'N° 195',
    pageRef: 'p. 20',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    photoCredit: '© Paul Pascal',
    rubrique: 'Près de chez vous',
    categories: ['pres-de-chez-vous', 'enfance-solidarites'],
    format: 'lecture-courte',
    pinLabel: 'Pratique',
    pinTone: 'pratique',
    markerIcon: 'heart',
    readingMinutes: 3,
    audioDuration: '2 min 20',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'mag-195',
    coordinates: { lon: -2.0519, lat: 47.1224 },
    localQuestion: '« Où trouver un soutien thérapeutique familial à tarif adapté en Pays de Retz ? »',
    excerpt:
      'Depuis 30 ans à Pornic, Consultation familiale en Pays de Retz accompagne couples et familles en difficulté grâce au soutien du Département, de 10 à 100 € selon les ressources.',
    imageUrl: './images/mag195/pornic-familles.jpg',
    imagePosition: 'object-[center_18%]',
    practicalSummary: {
      headline: 'Consultation familiale à Pornic & Forum RSA à Chaumes-en-Retz',
      points: [
        'L’association Consultation familiale en Pays de Retz (1 bis rue Jean Sarment à Pornic) propose des thérapies familiales et de couple à tarif modulé selon les ressources (10 à 100 €).',
        'Plus de 160 personnes accompagnées en 2025 par les deux thérapeutes Joseph Golly et Marie Thibaud, dont près de la moitié concernée par des violences intrafamiliales.',
        'Autre rendez-vous en Pays de Retz : Forum des solutions pour les allocataires du RSA le 8 décembre (9h30–12h30) à la salle Ellipse de Chaumes-en-Retz (Chéméré) — UDIE Pays de Retz : 02 28 25 01 20.',
      ],
      contacts: [
        {
          label: 'Consultation familiale en Pays de Retz · Pornic',
          detail: '1 bis rue Jean Sarment, Pornic — Tél. 06 77 13 39 98',
        },
        {
          label: 'Délégation Pays de Retz · Département 44',
          detail: 'UDIE Pays de Retz (02 28 25 01 20) et solidarités locales',
          url: 'https://www.loire-atlantique.fr/delegation-pays-retz',
        },
      ],
    },
    storyParagraphs: [
      'Depuis trente ans à Pornic, l’association Consultation familiale en Pays de Retz aide des familles, des couples ou des personnes en souffrance psychologique à retrouver de la confiance pour traverser leurs difficultés.',
      '« Une crise familiale avec un ado, des disputes récurrentes sont des symptômes, explique Joseph Golly, cofondateur et thérapeute. Nous essayons d’aider les personnes à comprendre les interactions qui causent ce dysfonctionnement puis à co-construire des solutions à l’échelle de la famille. »',
      'Grâce au soutien de la commune de Pornic, des intercommunalités et du Département, les consultations sont accessibles à un tarif adapté aux ressources, de 10 à 100 euros. Orientées par les écoles, médecins ou CMP, plus de 160 personnes ont été reçues en 2025.',
      '« Ce soutien à la parentalité touche vraiment toutes les familles, des jeunes couples aux seniors de toutes catégories sociales », souligne Catherine Proffit, la présidente.',
    ],
    quote: {
      text: '« Des jeunes couples aux seniors de toutes catégories sociales. »',
      author: 'Catherine Proffit, présidente de Consultation familiale en Pays de Retz (Mag #195 p. 20)',
    },
    audioTranscript:
      'À Pornic, l’association Consultation familiale en Pays de Retz accompagne depuis trente ans les familles et couples en difficulté grâce à des tarifs adaptés soutenus par le Département. Contact au 06 77 13 39 98.',
  },
  {
    id: 'art-saint-nazaire-le24',
    slug: 'saint-nazaire-le-24-refuge-femmes',
    title: 'Le 24, refuge déjà indispensable pour les femmes',
    commune: 'Saint-Nazaire',
    communeCode: '44184',
    delegationId: 'saint-nazaire',
    delegationLabel: 'Saint-Nazaire',
    issueNumber: 'N° 195',
    pageRef: 'p. 21',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    photoCredit: '© Karoll Petit / Iris Pictures',
    rubrique: 'Près de chez vous',
    categories: ['pres-de-chez-vous', 'enfance-solidarites', 'audio'],
    format: 'audio',
    pinLabel: 'Audio · 2 min',
    pinTone: 'audio',
    markerIcon: 'heart',
    readingMinutes: 3,
    audioDuration: '2 min 20',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'mag-195',
    coordinates: { lon: -2.2137, lat: 47.2735 },
    localQuestion: '« Où trouver un accueil d’écoute et de mise à l’abri à Saint-Nazaire pour les femmes victimes de violences ? »',
    excerpt:
      'Ouvert il y a un an rue d’Anjou à Saint-Nazaire et géré par SOlidarités femmes en Loire-Atlantique, Le 24 a déjà accueilli 922 femmes et reçu 629 appels d’écoute.',
    imageUrl: './images/mag195/saint-nazaire-le24.jpg',
    imagePosition: 'object-center',
    practicalSummary: {
      headline: 'Le 24 : accueil de jour, écoute et permanences à Saint-Nazaire',
      points: [
        'Géré par SOlidarités femmes en Loire-Atlantique (avec la Ville de Saint-Nazaire, le Département et la CAF), Le 24 accueille les femmes victimes de violences et leurs enfants au 24 rue d’Anjou.',
        'En un an : 922 femmes accueillies en accueil de jour, 629 appels sur la ligne d’écoute sociale, 90 enfants accompagnés et 40 femmes hébergées.',
        'Des permanences de l’association, de France Victimes et de la CAF sont proposées sur place en toute confidentialité.',
      ],
      contacts: [
        {
          label: 'Le 24 · 24 rue d’Anjou, Saint-Nazaire',
          detail: 'Ligne d’écoute : 02 21 82 00 24 — le24@solidaritefemmes-la.fr',
        },
        {
          label: 'Délégation Saint-Nazaire · Département 44',
          detail: 'Solidarités et dispositifs de protection sur le bassin nazairien',
          url: 'https://www.loire-atlantique.fr/delegation-saintnazaire',
        },
      ],
    },
    storyParagraphs: [
      'Il y a presque un an ouvrait Le 24, un nouvel espace dédié aux femmes victimes de violences et à leurs enfants au 24 rue d’Anjou à Saint-Nazaire, géré par l’association SOlidarités femmes en Loire-Atlantique.',
      'Le bilan de cette première année confirme l’urgence du lieu : 922 femmes de la région nazairienne ou du Sud Loire sont venues à l’accueil de jour, 629 ont appelé la ligne d’écoute téléphonique et 90 enfants ont accompagné leur mère.',
      '« La plupart viennent en secret et ne veulent pas mettre les enfants en difficulté, explique Maggie Hélion, animatrice jeunesse. Elles préparent leur départ et ont besoin de conseils et d’une pause. On voit même certaines femmes tellement traumatisées qu’elles viennent juste dormir. »',
      'Des permanences de France Victimes et de la CAF complètent l’accompagnement. Créé par la mairie de Saint-Nazaire avec le soutien du Département et de la CAF, Le 24 répond à un besoin vital tout en alertant sur le manque de logements d’urgence.',
    ],
    quote: {
      text: '« Près de 1 000 femmes accueillies en un an. »',
      author: 'Le 24, SOlidarités femmes en Loire-Atlantique (Mag #195 p. 21)',
    },
    audioTranscript:
      'À Saint-Nazaire, Le 24 fête sa première année au 24 rue d’Anjou. Géré par Solidarités femmes en Loire-Atlantique avec le soutien du Département, ce refuge a accueilli 922 femmes victimes de violences. Ligne d’écoute au 02 21 82 00 24.',
  },
  {
    id: 'art-clisson-cantine-bio',
    slug: 'clisson-college-cacault-80-pourcent-bio',
    title: '80 % de produits bio à la cantine du collège Cacault',
    commune: 'Clisson',
    communeCode: '44043',
    delegationId: 'vignoble',
    delegationLabel: 'Vignoble',
    issueNumber: 'N° 195',
    pageRef: 'p. 22',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    photoCredit: '© Paul Pascal',
    rubrique: 'Près de chez vous',
    categories: ['pres-de-chez-vous', 'enfance-solidarites', 'vos-initiatives'],
    format: 'lecture-courte',
    pinLabel: '2 min',
    pinTone: 'reading',
    markerIcon: 'utensils',
    readingMinutes: 2,
    audioDuration: '2 min 10',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'mag-195',
    coordinates: { lon: -1.2708, lat: 47.0975 },
    localQuestion: '« Comment la cantine du collège Cacault à Clisson atteint-elle 80 % de bio et 50 % de local ? »',
    excerpt:
      'Rénové par le Département, le collège Cacault de Clisson et le chef Franck Rouzière servent plus de 80 % de bio et 50 % de local, tout en maîtrisant les prix.',
    imageUrl: './images/mag195/clisson-cantine-bio.jpg',
    imagePosition: 'object-[center_18%]',
    practicalSummary: {
      headline: 'Bien manger au collège dans le Vignoble & médiathèque Mozaïk au Landreau',
      points: [
        'Au collège Cacault (Clisson), les repas dépassent 80 % de produits bio et 50 % de produits locaux, avec un menu végétarien hebdomadaire et des portions adaptées à chaque appétit.',
        'Les cinq collèges publics du Vignoble ont obtenu le label Établissement bio engagé.',
        'À noter aussi dans le Vignoble : la médiathèque Mozaïk du Landreau a rouvert deux fois plus grande, avec une subvention départementale de 93 000 €.',
      ],
      contacts: [
        {
          label: 'Bien manger au collège · Département 44',
          detail: 'Tarification solidaire et démarche bio/local dans les collèges publics',
          url: 'https://www.loire-atlantique.fr/bien-manger-au-college',
        },
        {
          label: 'Délégation Vignoble · Département 44',
          detail: 'Actualités locales à Clisson, Le Landreau et dans tout le Vignoble',
          url: 'https://www.loire-atlantique.fr/delegation-vignoble',
        },
      ],
    },
    storyParagraphs: [
      'Le collège Cacault à Clisson vient d’être rénové par le Département, mais en cuisine, sa transition vers le bio et le local dure depuis plus de dix ans. L’équipe de restauration dirigée par le chef Franck Rouzière a patiemment bâti un réseau de producteurs locaux et de menus de saison.',
      'Le résultat dépasse largement les seuils légaux : plus de 80 % de produits bio et plus de 50 % de produits locaux dans les assiettes, tout en gardant un strict contrôle des coûts.',
      '« La première étape, c’est d’impliquer les élèves. Nous faisons visiter les cuisines à tous les élèves de 6e, nous sensibilisons pour éviter le gaspillage et nous remplissons les assiettes selon les appétits de chacun », explique Franck Rouzière.',
      'Pour absorber la hausse des prix, l’équipe propose un menu végétarien hebdomadaire et cuisine les légumes frais en réduisant les stocks industriels. Comme les quatre autres collèges publics du Vignoble, Cacault a décroché le label Établissement bio engagé.',
    ],
    quote: {
      text: '« Nous faisons visiter les cuisines à tous les élèves de 6e. »',
      author: 'Franck Rouzière, chef de cuisine au collège Cacault de Clisson (Mag #195 p. 22)',
    },
    audioTranscript:
      'À Clisson dans le Vignoble, le chef Franck Rouzière et l’équipe du collège Cacault servent plus de 80 pour cent de produits bio et 50 pour cent de produits locaux, un engagement labellisé dans tous les collèges publics du Vignoble.',
  },
  {
    id: 'art-saint-sebastien-college',
    slug: 'saint-sebastien-college-angela-davis',
    title: 'Le nouveau collège bois Angela-Davis à Saint-Sébastien-sur-Loire',
    commune: 'Saint-Sébastien-sur-Loire',
    communeCode: '44190',
    delegationId: 'nantes',
    delegationLabel: 'Nantes',
    issueNumber: 'N° 195',
    pageRef: 'p. 4',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    photoCredit: '© Karoll Petit / Iris pictures',
    rubrique: "C'est voté",
    categories: ['cest-vote', 'enfance-solidarites', 'nature-littoral'],
    format: 'en-images',
    pinLabel: 'En images',
    pinTone: 'images',
    markerIcon: 'school',
    readingMinutes: 2,
    audioDuration: '2 min 05',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'mag-195',
    coordinates: { lon: -1.4997, lat: 47.203 },
    localQuestion: '« À quoi ressemble le nouveau collège Angela-Davis financé par le Département ? »',
    excerpt:
      'Après deux ans de travaux et 24 M€ investis, les 400 élèves de l’ex-collège Îles-de-Loire font leur rentrée dans un bâtiment composé à 60 % de bois et une cour paysagère.',
    imageUrl: './images/mag195/saint-sebastien-college.jpg',
    imagePosition: 'object-center',
    practicalSummary: {
      headline: 'Le Département et les collèges publics en 2026',
      points: [
        '24 millions d’euros investis à Saint-Sébastien-sur-Loire : structure en U à 60 % bois, isolation laine de bois, chaufferie bois, photovoltaïque, 1 000 m² d’espaces végétalisés et capacité jusqu’à 700 élèves.',
        'Le nom Angela-Davis a été choisi par les élèves et personnels : 25 des 82 collèges publics du 44 portent désormais le nom d’une femme remarquable.',
        'Au total en 2026 : 39 M€ dédiés à l’entretien et la construction des collèges, et 20 cours déjà végétalisées (+ 4 en cours).',
      ],
      contacts: [
        {
          label: 'Collège Angela-Davis · Département 44',
          detail: 'Architecture bois, performance énergétique et cour paysagère',
          url: 'https://www.loire-atlantique.fr/college-angela-davis',
        },
      ],
    },
    storyParagraphs: [
      'La rentrée a eu une saveur particulière pour les 400 élèves de l’ancien collège public Îles-de-Loire à Saint-Sébastien-sur-Loire. Après deux ans de travaux et 24 millions d’euros investis par le Département, les collégiens ont pris place dans un bâtiment neuf, lumineux et composé à 60 % de bois.',
      'Conçue en forme de U pour une haute performance énergétique, la construction associe isolation en laine de bois, chaufferie bois, brise-soleil et panneaux photovoltaïques. La cour paysagère accueillera 31 essences d’arbres et arbustes, 1 000 m² de pleine terre végétalisée et 500 m² semi-perméables.',
      'Capable d’accueillir jusqu’à 700 élèves, l’établissement soulage aussi les effectifs du collège René-Bernier. À l’initiative du Département, élèves et personnels l’ont rebaptisé Angela-Davis en hommage à la militante américaine des droits civiques.',
    ],
    audioTranscript:
      'À Saint-Sébastien-sur-Loire, le Département a investi 24 millions d’euros pour bâtir le nouveau collège Angela-Davis, composé à 60 pour cent de bois avec mille mètres carrés de cour végétalisée.',
  },
  {
    id: 'art-saint-nazaire-residence',
    slug: 'saint-nazaire-blain-nouveaux-chez-moi-seniors',
    title: 'De nouveaux « chez-moi » pour bien vieillir',
    commune: 'Saint-Nazaire · Blain',
    communeCode: '44184',
    delegationId: 'saint-nazaire',
    delegationLabel: 'Saint-Nazaire',
    issueNumber: 'N° 195',
    pageRef: 'p. 11',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    photoCredit: '© Paul Pascal',
    rubrique: 'Grand Dossier',
    categories: ['grand-dossier', 'enfance-solidarites', 'audio'],
    format: 'audio',
    pinLabel: 'Audio · 3 min',
    pinTone: 'audio',
    markerIcon: 'home',
    readingMinutes: 3,
    audioDuration: '2 min 45',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'mag-195',
    coordinates: { lon: -2.255, lat: 47.296 },
    localQuestion: '« Quelles alternatives entre le domicile seul et l’Ehpad existent en Loire-Atlantique ? »',
    excerpt:
      'Résidences autonomie comme Les Jardins à Saint-Nazaire (1 505 places) et habitats inclusifs partagés comme à Blain (24 lieux ouverts) réinventent le chez-soi des seniors.',
    imageUrl: './images/mag195/saint-nazaire-residence.jpg',
    imagePosition: 'object-center',
    practicalSummary: {
      headline: 'Résidences autonomie, habitat inclusif et APA en 2026',
      points: [
        '1 505 places en résidences autonomie existent déjà en Loire-Atlantique (logements indépendants sécurisés, sans médicalisation lourde) et le Département finance de nouveaux projets.',
        '24 habitats inclusifs (comme les 12 logements VYV3 à Blain avec espace partagé et animatrice de vie partagée) sont ouverts grâce au financement départemental.',
        'En 2026, le Département consacre 50 M€ à l’APA à domicile et 66,5 M€ à l’APA en établissement, et crée une attestation officielle du rôle d’aidant·e.',
      ],
      contacts: [
        {
          label: 'Logements seniors & APA · Département 44',
          detail: 'Annuaire des résidences autonomie, habitats inclusifs et attestation aidant·e',
          url: 'https://www.loire-atlantique.fr/apa',
        },
        {
          label: 'Portail Bien vieillir',
          detail: 'Toutes les aides et les 21 CLIC du département',
          url: 'https://www.loire-atlantique.fr/bienvieillir',
        },
      ],
    },
    storyParagraphs: [
      'En 2036, 42 % des seniors de Loire-Atlantique auront plus de 75 ans. Pour anticiper cette transition, de nouvelles formes d’habitat intermédiaire se multiplient entre la maison isolée et l’Ehpad.',
      'À la résidence autonomie Les Jardins de Saint-Nazaire, Éliane, 84 ans, a retrouvé la sérénité après son veuvage et un AVC : « Ici, dans mon studio de 32 m², je ne suis plus isolée. Avec les auxiliaires de vie et les activités entre résidents, je me sens entourée tout en ayant mon chez-moi : chaque mercredi, mon petit-fils vient déjeuner. »',
      'Autre formule en plein essor : l’habitat inclusif. À Blain, 12 logements VYV3 Pays de la Loire partagent un espace commun animé du lundi au vendredi par Nathalie, accompagnatrice de vie partagée financée par le Département.',
      'Locataire depuis 2021, Madeleine, 87 ans, confie : « J’ai été soulagée d’arriver ici, de participer à des activités. Je vois mal mais je sais que Nathalie anticipe nos difficultés. Et elle nous booste ! » Vingt-quatre habitats de ce type sont aujourd’hui ouverts dans le département.',
    ],
    quote: {
      text: '« Je me sens entourée tout en ayant mon chez-moi : chaque mercredi, mon petit-fils vient déjeuner. »',
      author: 'Éliane, 84 ans, résidente aux Jardins à Saint-Nazaire (Mag #195 p. 11)',
    },
    audioTranscript:
      'Grand dossier Bien vieillir à Saint-Nazaire et Blain : résidences autonomie et habitats inclusifs offrent aux seniors des logements indépendants entourés d’une vie collective animée, avec le soutien financier du Département.',
  },
  {
    id: 'art-reze-vert-praud',
    slug: 'reze-sante-par-activite-ehpad-vert-praud',
    title: 'La santé par l’activité aux Jardins du Vert Praud',
    commune: 'Rezé',
    communeCode: '44143',
    delegationId: 'nantes',
    delegationLabel: 'Nantes',
    issueNumber: 'N° 195',
    pageRef: 'p. 12',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    photoCredit: '© Paul Pascal',
    rubrique: 'Grand Dossier',
    categories: ['grand-dossier', 'enfance-solidarites'],
    format: 'lecture-courte',
    pinLabel: '2 min',
    pinTone: 'reading',
    markerIcon: 'home',
    readingMinutes: 2,
    audioDuration: '2 min 15',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'mag-195',
    coordinates: { lon: -1.5500, lat: 47.1767 },
    localQuestion: '« Comment maintenir l’autonomie et le lien social des personnes âgées en Ehpad ou à domicile ? »',
    excerpt:
      'Premier Ehpad du 44 doté d’un pôle d’activités de soins adaptés, Les Jardins du Vert Praud à Rezé proposent des animations 6 jours sur 7, ouverts sur le quartier de Ragon.',
    imageUrl: './images/mag195/reze-vert-praud.jpg',
    imagePosition: 'object-[center_20%]',
    practicalSummary: {
      headline: 'Prévention cognitive, animations et lien local pour les seniors',
      points: [
        '73 % des plus de 85 ans vivent encore à domicile, souvent avec le soutien de l’APA délivrée par le Département.',
        'À Rezé, l’Ehpad Les Jardins du Vert Praud mobilise quatre animatrices 6 j/7 (cuisine, ateliers cognitifs, échanges avec la maison de quartier de Ragon et Rezé Seniors).',
        'Pour les seniors à domicile, l’Orpan (Association des seniors nantais, 2 000 adhérents) organise stages santé, sports adaptés et déambulations urbaines dans les 11 quartiers.',
      ],
      contacts: [
        {
          label: 'Orpan · Association des seniors nantais',
          detail: 'Stages prévention santé, ateliers culturels et mobilité douce',
          url: 'https://www.orpan.fr',
        },
        {
          label: 'Métiers de l’autonomie · Département 44',
          detail: 'Plateforme d’information sur les métiers du soin et de l’accompagnement',
          url: 'https://www.loire-atlantique.fr/metiers-autonomie',
        },
      ],
    },
    storyParagraphs: [
      'Tablier rouge et verre doseur en main, André prépare une tarte au thon pour l’apéro d’accueil des nouveaux résidents des Jardins du Vert Praud à Rezé. Ici, rester actif est au cœur du projet de soin.',
      '« Nous avons été le premier établissement de Loire-Atlantique à obtenir le financement pour un pôle d’activités de soins adaptés, explique Lucile Baron, directrice. Quatre animatrices proposent des activités 6 jours sur 7, matin et après-midi, afin d’activer différentes zones du cerveau et de stabiliser les troubles cognitifs. »',
      'Ouvert sur le quartier de Ragon et bientôt voisin d’une crèche, l’établissement cultive le lien extérieur — un enjeu partagé à domicile par l’Orpan à Nantes, dont les 2 000 adhérents participent à des ateliers santé et des déambulations urbaines.',
    ],
    audioTranscript:
      'À Rezé, l’Ehpad Les Jardins du Vert Praud mise sur des activités variées six jours sur sept et l’ouverture sur le quartier pour préserver l’autonomie des résidents, en écho aux actions de prévention de l’Orpan.',
  },
  {
    id: 'art-treillieres-amap',
    slug: 'treillieres-25-ans-amap-loire-atlantique',
    title: 'Depuis 25 ans, les Amap cultivent les liens',
    commune: 'Treillières',
    communeCode: '44209',
    delegationId: 'chateaubriant',
    delegationLabel: 'Pays de Châteaubriant',
    issueNumber: 'N° 195',
    pageRef: 'p. 32–33',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    photoCredit: '© Paul Pascal',
    rubrique: 'Vos initiatives',
    categories: ['vos-initiatives', 'nature-littoral'],
    format: 'lecture-courte',
    pinLabel: '3 min',
    pinTone: 'reading',
    markerIcon: 'sprout',
    readingMinutes: 3,
    audioDuration: '2 min 30',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'mag-195',
    coordinates: { lon: -1.6261, lat: 47.3185 },
    localQuestion: '« Comment fonctionnent les Amap en Loire-Atlantique pour acheter bio et local en direct ? »',
    excerpt:
      'De Treillières (+200 familles et 40 producteurs) à La Chapelle-Glain, Carquefou, Clisson, Paimbœuf ou Guémené-Penfao, la Loire-Atlantique est l’un des départements les plus actifs.',
    imageUrl: './images/mag195/treillieres-amap.jpg',
    imagePosition: 'object-[center_20%]',
    practicalSummary: {
      headline: 'Rejoindre une Amap près de chez vous en Loire-Atlantique',
      points: [
        'En Amap (Association pour le maintien d’une agriculture paysanne), les familles s’engagent en direct auprès de producteurs bio et locaux, sans intermédiaire.',
        'Créée il y a plus de 20 ans, l’Amap de Treillières réunit plus de 200 familles et 40 producteurs — l’une des plus importantes de France.',
        'De nouvelles Amap naissent encore, comme à Carquefou en 2024, aux côtés des collectifs de Clisson, Paimbœuf, Guémené-Penfao ou du GAEC Ferme du Moulin à La Chapelle-Glain.',
      ],
      contacts: [
        {
          label: 'Réseau des Amap de Loire-Atlantique',
          detail: 'Carte des Amap et contrats producteurs dans toutes les communes du 44',
          url: 'https://www.amap44.org',
        },
      ],
    },
    storyParagraphs: [
      'Les Amap (Associations pour le maintien d’une agriculture paysanne) fêtent leurs 25 ans, et la Loire-Atlantique figure parmi les territoires les plus dynamiques de France.',
      'À Treillières, Loïc raconte : « Nous avons créé l’Amap il y a plus de 20 ans. Avec plus de 200 familles et 40 producteurs, elle est devenue l’une des plus importantes de France. Il n’y a pas d’intermédiaire : le travail des paysans est rémunéré à sa juste valeur. »',
      'Côté producteurs, Estelle (GAEC Ferme du Moulin à La Chapelle-Glain) confirme cette sécurité : « Les amapiens comprennent les aléas climatiques et sont fidèles au poste. »',
      'À Carquefou, Clisson, Paimbœuf ou Guémené-Penfao, habitants et agricultrices témoignent d’un même rendez-vous hebdomadaire convivial qui redonne une vraie valeur à l’alimentation du quotidien.',
    ],
    quote: {
      text: '« En Amap, leur travail est rémunéré à sa juste valeur et on y rencontre des producteurs heureux ! »',
      author: 'Loïc, cofondateur de l’Amap de Treillières (Mag #195 p. 33)',
    },
    audioTranscript:
      'Depuis 25 ans, les Amap cultivent les circuits courts en Loire-Atlantique : témoignages à Treillières, La Chapelle-Glain, Carquefou, Clisson, Paimbœuf et Guémené-Penfao sur amap44.org.',
  },
  {
    id: 'art-moneko-monnaie-locale',
    slug: 'nantes-moneko-monnaie-locale-44',
    title: 'Moneko, pour le local par le local',
    commune: 'Nantes · Loire-Atlantique',
    communeCode: '44109',
    delegationId: 'nantes',
    delegationLabel: 'Nantes',
    issueNumber: 'N° 195',
    pageRef: 'p. 30',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    photoCredit: '© Paul Pascal',
    rubrique: 'Vos initiatives',
    categories: ['vos-initiatives'],
    format: 'lecture-courte',
    pinLabel: '2 min',
    pinTone: 'reading',
    markerIcon: 'coins',
    readingMinutes: 2,
    audioDuration: '2 min 10',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'mag-195',
    coordinates: { lon: -1.529, lat: 47.224 },
    localQuestion: '« Comment payer en Moneko chez les commerçants et producteurs de Loire-Atlantique ? »',
    excerpt:
      'Deuxième monnaie locale de France avec 1,7 million de Moneko échangés en 2026, la MLC 44 fait circuler les richesses trois à quatre fois sur le territoire.',
    imageUrl: './images/mag195/moneko-44.jpg',
    imagePosition: 'object-center',
    practicalSummary: {
      headline: 'Adhérer et utiliser le Moneko en liquide ou sur smartphone',
      points: [
        '1 euro = 1 Moneko (adhésion annuelle de 12 € à l’association MLC 44 pour accéder à l’annuaire des bars, cafés, commerces et producteurs partenaires).',
        'Un Moneko circule en moyenne 3 à 4 fois localement en Loire-Atlantique avant reconversion, et les euros déposés financent des projets éthiques et solidaires.',
        'Moneko est aussi associé à la caisse commune de l’alimentation et propose des temps d’éducation populaire.',
      ],
      contacts: [
        {
          label: 'Moneko · Monnaie locale complémentaire du 44',
          detail: 'Annuaire des commerces partenaires, application et adhésion',
          url: 'https://www.moneko.org',
        },
      ],
    },
    storyParagraphs: [
      'Et si, au lieu d’un euro, vous payiez votre café ou vos légumes en Moneko ? Pour Aline Barrault, coordinatrice à la MLC 44, la différence est immédiate : « Un euro dépensé repart quasi instantanément hors de Loire-Atlantique ; un Moneko circule trois à quatre fois localement. »',
      'Utilisable en billets papier ou via une application mobile, la monnaie locale s’appuie sur une parité simple (1 € = 1 Moneko) et un réseau grandissant de commerces, artisans, marchés et lieux culturels partout dans le 44.',
      'Deuxième plus importante monnaie locale de France, Moneko devrait franchir 1 700 000 unités échangées en 2026 (contre 1,4 million en 2025). Les euros de réserve sont placés sur des fonds finançant exclusivement des projets éthiques et solidaires.',
    ],
    quote: {
      text: '« Une monnaie non spéculative qui finance des projets éthiques et solidaires. »',
      author: 'Aline Barrault, coordinatrice MLC 44 (Mag #195 p. 30)',
    },
    audioTranscript:
      'Initiative en Loire-Atlantique : Moneko, deuxième monnaie locale de France, fait circuler les dépenses chez les commerçants et producteurs du département en billets ou via application sur moneko.org.',
  },
  {
    id: 'art-repousse-arbres',
    slug: 'repousse-deuxieme-vie-pour-les-arbres',
    title: 'Une deuxième vie pour les arbres avec Repousse',
    commune: 'Vallons-de-l’Erdre · Ancenis',
    communeCode: '44180',
    delegationId: 'ancenis',
    delegationLabel: "Pays d'Ancenis",
    issueNumber: 'N° 195',
    pageRef: 'p. 31 & 7',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    photoCredit: '© Paul Pascal',
    rubrique: 'Vos initiatives',
    categories: ['vos-initiatives', 'nature-littoral'],
    format: 'lecture-courte',
    pinLabel: '2 min',
    pinTone: 'reading',
    markerIcon: 'sprout',
    readingMinutes: 2,
    audioDuration: '2 min 00',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'mag-195',
    coordinates: { lon: -1.178, lat: 47.526 },
    localQuestion: '« Comment adopter gratuitement des jeunes arbres sauvés de chantiers ou planter des haies ? »',
    excerpt:
      'Fondée par Marion Huet, l’association Repousse a déjà sauvé et offert 17 000 jeunes arbres en trois ans et anime des chantiers participatifs de plantation de haies.',
    imageUrl: './images/mag195/repousse-arbres.jpg',
    imagePosition: 'object-[center_18%]',
    practicalSummary: {
      headline: 'Sauver, donner et planter des arbres & soutien à l’insertion locale',
      points: [
        'Repousse récupère les jeunes pousses menacées sur des chantiers et les invendus de pépinières pour les offrir gratuitement : 17 000 arbres déjà replantés en trois ans.',
        'L’association organise des plantations participatives de haies avec fermes, communes, lycéens et personnes en situation de handicap.',
        'À Vallons-de-l’Erdre également (p. 7), la recyclerie Trocantons fait partie des 43 projets d’insertion soutenus par le Département (450 000 € votés en 2026).',
      ],
      contacts: [
        {
          label: 'Association Repousse',
          detail: 'Donner des repousses, adopter des arbres ou rejoindre un chantier',
          url: 'https://www.repousse.org',
        },
      ],
    },
    storyParagraphs: [
      'Face aux étés caniculaires, l’ex-graphiste Marion Huet a imaginé Repousse : une association qui sauve un maximum de jeunes arbres destinés à être broyés sur des chantiers ou invendus en pépinière, pour les offrir gratuitement.',
      '« J’ai mis une annonce pour celles et ceux qui ont des repousses chez eux et on a très vite été débordés ! » En trois ans, 17 000 arbres ont déjà trouvé une nouvelle terre d’accueil.',
      'Repousse organise aussi des chantiers de plantation participatifs pour des fermes ou des communes en mêlant lycéens et personnes en situation de handicap : « Le GIEC préconise de planter un kilomètre de haies par an et par village, alors nous œuvrons dans ce sens ! »',
    ],
    audioTranscript:
      'Fondée par Marion Huet, l’association Repousse a déjà sauvé et offert 17 000 jeunes arbres en trois ans et organise des chantiers participatifs de plantation de haies en Loire-Atlantique.',
  },
  {
    id: 'art-repairs-44',
    slug: 'repairs-44-entraide-jeunes-protection-enfance',
    title: 'Repairs! 44 : « J’ai voulu rendre un peu de cette chance »',
    commune: 'Nantes · Loire-Atlantique',
    communeCode: '44109',
    delegationId: 'nantes',
    delegationLabel: 'Nantes',
    issueNumber: 'N° 195',
    pageRef: 'p. 34',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    photoCredit: '© Paul Pascal',
    rubrique: 'Portrait',
    categories: ['portrait', 'enfance-solidarites', 'vos-initiatives'],
    format: 'lecture-courte',
    pinLabel: '3 min',
    pinTone: 'reading',
    markerIcon: 'heart',
    readingMinutes: 3,
    audioDuration: '2 min 30',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'mag-195',
    coordinates: { lon: -1.582, lat: 47.235 },
    localQuestion: '« Quel soutien existe pour les jeunes majeurs sortant de l’aide sociale à l’enfance ? »',
    excerpt:
      'À 27 ans, Cyril Pinguet s’engage bénévolement à Repairs! 44 pour accompagner les 18–25 ans issus de la protection de l’enfance vers le logement, la formation et l’autonomie.',
    imageUrl: './images/mag195/repairs44.jpg',
    imagePosition: 'object-[center_18%]',
    practicalSummary: {
      headline: 'Contacter Repairs! 44 ou devenir hébergeur solidaire',
      points: [
        '36 % des 18–25 ans sans domicile fixe sont issus de l’aide sociale à l’enfance : Repairs! 44 accompagne ces jeunes majeurs par la pair-aidance et ses cinq salariés.',
        'Temps conviviaux contre l’isolement, accès aux droits (logement, formation, santé) et séjour annuel « Pair’iple ».',
        'L’association recherche des bénévoles ayant connu la protection de l’enfance ainsi que 6 à 8 hébergeurs solidaires (accueils de 3 à 6 semaines).',
      ],
      contacts: [
        {
          label: 'Association Repairs! 44',
          detail: 'Tél. 02 53 78 29 96 — Instagram @repairs_44',
        },
      ],
    },
    storyParagraphs: [
      'À 27 ans, Cyril Pinguet est administrateur bénévole de Repairs! 44, association d’entraide par et pour les jeunes issus de la protection de l’enfance. Lui-même suivi dès la naissance, il est aujourd’hui directeur de périscolaire.',
      '« En intégrant Repairs! 44, j’ai voulu rendre un peu de cette chance que j’avais eue et m’engager auprès de jeunes pour qui la sortie de la protection de l’enfance à 18 ans est vraiment difficile », confie-t-il.',
      'Sans famille sur qui s’appuyer à la majorité, l’association offre des temps conviviaux, un accompagnement au droit commun (logement, formation, santé, aides) avec ses cinq salariés, et recherche aussi 6 à 8 hébergeurs solidaires prêts à accueillir un jeune pour trois à six semaines.',
    ],
    quote: {
      text: '« Rejoignez-nous : c’est chouette, c’est stimulant ! »',
      author: 'Cyril Pinguet, administrateur bénévole de Repairs! 44 (Mag #195 p. 34)',
    },
    audioTranscript:
      'Je m’engage, page 34 : Cyril Pinguet, 27 ans, est bénévole chez Repairs! 44 pour accompagner les jeunes sortant de la protection de l’enfance. L’association recherche aussi des hébergeurs solidaires au 02 53 78 29 96.',
  },
  {
    id: 'art-cest-vote-insertion-snsm',
    slug: 'loire-atlantique-insertion-snsm-mediations',
    title: 'Insertion durable, 13 médiateurs au collège & sauvetage en mer',
    commune: 'La Turballe · Le Croisic',
    communeCode: '44211',
    delegationId: 'saint-nazaire',
    delegationLabel: 'Saint-Nazaire',
    issueNumber: 'N° 195',
    pageRef: 'p. 6–7 & 21',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    photoCredit: '© Marina Le Ray (illustration)',
    rubrique: "C'est voté",
    categories: ['cest-vote', 'nature-littoral', 'enfance-solidarites'],
    format: 'lecture-courte',
    pinLabel: 'Pratique',
    pinTone: 'pratique',
    markerIcon: 'landmark',
    readingMinutes: 3,
    audioDuration: '2 min 20',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'mag-195',
    coordinates: { lon: -2.4886, lat: 47.3506 },
    localQuestion: '« Quelles décisions majeures l’assemblée départementale a-t-elle votées en septembre et octobre 2026 ? »',
    excerpt:
      '300 000 € pour les sauveteurs en mer (SNSM), 2,6 M€ pour les pontons de La Turballe, 450 000 € pour 43 structures d’insertion et 13 médiateurs dans les collèges.',
    imageUrl: './images/mag195/insertion-44.jpg',
    imagePosition: 'object-center',
    practicalSummary: {
      headline: 'Trois votes clés du Département à l’automne 2026',
      points: [
        'Sauvetage en mer (SNSM) : 150 000 € pour le Pôle national de formation à Saint-Nazaire + 150 000 € pour l’achat d’une vedette et la rénovation d’un semi-rigide (stations de La Turballe, Le Croisic, Pornichet et Pornic), plus 2,6 M€ de pontons pour le parc éolien à La Turballe.',
        'Insertion durable : 450 000 € pour 43 projets locaux (Jardin de Cocagne à Nantes, Trocantons à Vallons-de-l’Erdre, Jardin d’Esia dans le Vignoble, Re-Pare à Saint-Nazaire).',
        'Éducation : cofinancement de 13 médiateurs (association Optima) dans 13 collèges de Nantes, Rezé, Saint-Herblain, Châteaubriant et Saint-Nazaire pour prévenir le décrochage.',
      ],
      contacts: [
        {
          label: 'Décisions & sessions · Département de Loire-Atlantique',
          detail: 'Retrouvez l’ensemble des votes de l’assemblée départementale',
          url: 'https://www.loire-atlantique.fr',
        },
      ],
    },
    storyParagraphs: [
      'Côté littoral, 190 bénévoles de la SNSM (dont 120 sauveteurs embarqués répartis à La Turballe, Le Croisic, Pornichet et Pornic) portent secours toute l’année en mer. Après 150 000 € pour le Pôle national de formation à Saint-Nazaire, le Département vote 150 000 € supplémentaires pour moderniser vedette et semi-rigide — en complément de 2,6 M€ de pontons à La Turballe pour la maintenance du parc éolien en mer.',
      'Pour l’insertion professionnelle, 43 structures locales se partagent 450 000 € afin d’améliorer leurs conditions de travail et s’adapter au climat : serres au Jardin de Cocagne, isolation à la recyclerie Trocantons, photovoltaïque au Jardin d’Esia dans le Vignoble, location solidaire de voitures avec Re-Pare à Saint-Nazaire.',
      'Enfin, dans 13 collèges de quartiers prioritaires (Nantes, Rezé, Saint-Herblain, Châteaubriant, Saint-Nazaire), le Département cofinance 13 médiateurs gérés par l’association Optima : un tiers de leur temps au collège, un tiers dans les écoles primaires et un tiers dans le quartier.',
    ],
    quote: {
      text: '« Investir dans la sécurité, ça sauve des vies. »',
      author: 'Jean-Luc Séchet, vice-président Agriculture, mer, littoral et ports (Mag #195 p. 7)',
    },
    audioTranscript:
      'C’est voté à l’automne 2026 : trois cent mille euros pour la SNSM sur le littoral, deux millions six cent mille euros de pontons à La Turballe, quatre cent cinquante mille euros pour 43 projets d’insertion et treize médiateurs dans les collèges.',
  },
  {
    id: 'art-archives-200-photos',
    slug: 'nantes-exposition-200-photos-archives-grand-lieu',
    title: '200 photos pour 200 ans d’histoire & rendez-vous d’automne',
    commune: 'Bouaye · Lac de Grand-Lieu',
    communeCode: '44018',
    delegationId: 'pays-de-retz',
    delegationLabel: 'Pays de Retz',
    issueNumber: 'N° 195',
    pageRef: 'p. 44–45',
    publishedDate: 'Nov–Déc 2026',
    authorCredit: 'Rédaction Loire-Atlantique',
    photoCredit: '© Gaël Arnaud / Archives 44',
    rubrique: 'En images',
    categories: ['nature-littoral', 'pres-de-chez-vous'],
    format: 'en-images',
    pinLabel: 'En images',
    pinTone: 'images',
    markerIcon: 'camera',
    readingMinutes: 2,
    audioDuration: '2 min 00',
    hasAudio: true,
    isFlagship: false,
    sourceType: 'mag-195',
    coordinates: { lon: -1.6732, lat: 47.1477 },
    localQuestion: '« Quelles expositions et sorties familiales propose le Département en novembre et décembre 2026 ? »',
    excerpt:
      'Exposition 200 photographies aux Archives, visite « Les années Guerlain » à la Maison du lac de Grand-Lieu (Bouaye), Festival des 3 Continents et Culture Bar-Bars.',
    imageUrl: './images/mag195/archives-200-photos.jpg',
    imagePosition: 'object-[center_18%]',
    practicalSummary: {
      headline: 'L’agenda culturel gratuit et familial du Département (Nov–Déc 2026)',
      points: [
        'Exposition « 200 photographies pour 200 ans d’histoire » aux Archives départementales jusqu’au 18 décembre (ouvertures dominicales exceptionnelles les 8, 22 nov. et 6 déc., ateliers à Saint-Nazaire les 15–16 janv. 2027).',
        'À Bouaye, la Maison du lac de Grand-Lieu propose « Fin de saison : les années Guerlain ! » le 28 novembre à 16h (visite + goûter en famille).',
        'Également : exposition photo « Figures imposées, figures libres » à l’Hôtel du Département (jusqu’au 25 nov.), vente de 7 000 livres à 2 € le 28 nov., et collecte de jouets neufs Noël solidaire du 2 au 18 déc.',
      ],
      contacts: [
        {
          label: 'Archives départementales de Loire-Atlantique',
          detail: 'Exposition 200 photos et ateliers collaboratifs avec Chimène Denneulin',
          url: 'https://archives.loire-atlantique.fr',
        },
        {
          label: 'La Maison du lac de Grand-Lieu · Bouaye',
          detail: 'Visite « Les années Guerlain ! » et découvertes nature',
          url: 'https://www.maisondulacdegrandlieu.com',
        },
        {
          label: 'Agenda complet du Département',
          detail: 'Toutes les sorties gratuites et culturelles en Loire-Atlantique',
          url: 'https://www.loire-atlantique.fr/agenda',
        },
      ],
    },
    storyParagraphs: [
      'Face au succès de l’exposition « 200 photographies pour 200 ans d’histoire », les Archives départementales ouvrent exceptionnellement quatre dimanches après-midi (de 14h30 à 18h) jusqu’au 18 décembre, tandis que l’artiste Chimène Denneulin prolonge l’œuvre collaborative en janvier 2027 autour de Saint-Nazaire et Cap Atlantique.',
      'Au bord du lac de Grand-Lieu à Bouaye, avant sa fermeture hivernale, la Maison du lac invite les familles le 28 novembre à 16h à plonger dans « les années Guerlain » — quand le parfumeur Jean-Pierre Guerlain s’y installa en 1960 — avec coulisses du Pavillon et goûter convivial.',
      'Cet agenda d’automne réunit aussi l’exposition gratuite « Figures imposées, figures libres » (Hôtel du Département, quai Ceineray), le 48e Festival des 3 Continents (20–28 nov.), la 27e édition de Culture Bar-Bars (25–29 nov.) et la grande vente de 7 000 livres à 2 € de la BDLA le 28 novembre.',
    ],
    audioTranscript:
      'L’agenda d’automne du Département : exposition 200 photographies aux Archives, visite familiale des années Guerlain à la Maison du lac de Grand-Lieu à Bouaye le 28 novembre, et Festival des 3 Continents.',
  },
];

export const FLAGSHIP_ARTICLES = ARTICLES.filter((a) => a.isFlagship).sort(
  (a, b) => (a.flagshipOrder ?? 99) - (b.flagshipOrder ?? 99)
);
