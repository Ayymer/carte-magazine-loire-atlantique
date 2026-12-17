import type { CorpusArticle } from './corpus';

export interface PodcastChapter {
  label: string;
  startSec: number;
}

export interface PodcastEpisodeSeed {
  id: string;
  articleSlug: string;
  episodeNumber: string;
  subtitle: string;
  durationSec: number;
  chapters: PodcastChapter[];
}

export interface PodcastEpisode extends PodcastEpisodeSeed {
  article: CorpusArticle;
  transcriptExcerpts: string[];
}

export const PODCAST_EPISODE_SEEDS: PodcastEpisodeSeed[] = [
  {
    id: 'ep-01-casson',
    articleSlug: 'n195-se-deplacer-sans-la-voiture',
    episodeNumber: 'Épisode 01',
    subtitle: 'À Casson, comment continuer à bouger sans voiture au quotidien ?',
    durationSec: 185,
    chapters: [
      { label: 'Introduction', startSec: 0 },
      { label: 'Sur le terrain à Casson', startSec: 45 },
      { label: 'Infos pratiques', startSec: 130 },
    ],
  },
  {
    id: 'ep-02-elise-guenego',
    articleSlug: 'n195-elise-guenego-la-pediatre-qui-panse-le-reel',
    episodeNumber: 'Épisode 02',
    subtitle: 'Portrait de la pédiatre engagée pour la protection de l’enfance à Nantes.',
    durationSec: 230,
    chapters: [
      { label: 'Introduction', startSec: 0 },
      { label: 'La Maison des Enfants', startSec: 55 },
      { label: 'Repères et ressources', startSec: 165 },
    ],
  },
  {
    id: 'ep-03-dumet',
    articleSlug: 'n195-dumet-une-ile-refuge-pour-la-biodiversite',
    episodeNumber: 'Épisode 03',
    subtitle: 'Au large de Piriac-sur-Mer, la seule île maritime de Loire-Atlantique.',
    durationSec: 160,
    chapters: [
      { label: 'Introduction', startSec: 0 },
      { label: 'Faune et littoral préservé', startSec: 40 },
      { label: 'Accès et visite', startSec: 115 },
    ],
  },
  {
    id: 'ep-04-saffre-canal',
    articleSlug: 'n195-saffre-le-canal-s-offre-une-cure',
    episodeNumber: 'Épisode 04',
    subtitle: 'Travaux et entretien du canal de Nantes à Brest autour de Saffré.',
    durationSec: 195,
    chapters: [
      { label: 'Introduction', startSec: 0 },
      { label: 'Le chantier sur le canal', startSec: 50 },
      { label: 'Infos pratiques', startSec: 140 },
    ],
  },
  {
    id: 'ep-05-clisson-cantine',
    articleSlug: 'n195-clisson-80-de-produits-bio-a-la-cantine',
    episodeNumber: 'Épisode 05',
    subtitle: 'Dans les cuisines du collège Cacault à Clisson, circuits courts et bio.',
    durationSec: 175,
    chapters: [
      { label: 'Introduction', startSec: 0 },
      { label: 'En cuisine au collège', startSec: 45 },
      { label: 'Infos pratiques', startSec: 125 },
    ],
  },
  {
    id: 'ep-06-amap-25-ans',
    articleSlug: 'n195-depuis-25-ans-les-amap-cultivent-les-liens',
    episodeNumber: 'Épisode 06',
    subtitle: 'De La Chapelle-Glain à Clisson, 25 ans de paniers solidaires en 44.',
    durationSec: 215,
    chapters: [
      { label: 'Introduction', startSec: 0 },
      { label: 'Six communes en lien', startSec: 55 },
      { label: 'Rejoindre une Amap', startSec: 155 },
    ],
  },
];

export function resolvePodcastEpisodes(corpus: CorpusArticle[]): PodcastEpisode[] {
  const bySlug = new Map(corpus.map((a) => [a.slug, a]));
  const episodes: PodcastEpisode[] = [];

  for (const seed of PODCAST_EPISODE_SEEDS) {
    const article = bySlug.get(seed.articleSlug);
    if (!article) continue;
    const paragraphs = article.paragraphs.filter((p) => p.trim().length > 0);
    // Split long single paragraphs into clean 3-part synced excerpts if needed
    let transcriptExcerpts = paragraphs;
    if (paragraphs.length < 3) {
      const full = paragraphs.join(' ');
      const sentences = full.split(/(?<=[.!?])\s+/).filter(Boolean);
      const chunkSize = Math.max(1, Math.ceil(sentences.length / 3));
      transcriptExcerpts = [
        sentences.slice(0, chunkSize).join(' '),
        sentences.slice(chunkSize, chunkSize * 2).join(' '),
        sentences.slice(chunkSize * 2).join(' '),
      ].filter(Boolean);
    }
    episodes.push({
      ...seed,
      article,
      transcriptExcerpts,
    });
  }
  return episodes;
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
