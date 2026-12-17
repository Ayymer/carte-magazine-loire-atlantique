import type { DelegationId } from './loireAtlantiqueGeo';
import type { MarkerIconKind } from './articles';

export type GeoScopeId =
  | 'commune-unique'
  | 'multi-communes'
  | 'delegation'
  | 'departemental';

export type ScopeFilter = 'tous' | 'carte' | 'multi-communes' | 'tout-le-44';

export interface CorpusArticle {
  id: string;
  slug: string;
  issueNumber: number;
  issueLabel: string;
  publishedDate: string;
  isoDate: string;
  rubrique: string;
  title: string;
  excerpt: string;
  paragraphs: string[];
  geoScope: GeoScopeId;
  geoScopeLabel: string;
  communeCodes: string[];
  communes: string[];
  primaryCommuneCode: string;
  primaryCommune: string;
  isMultiCommune: boolean;
  delegationId: DelegationId | null;
  delegationIds: DelegationId[];
  delegationLabels: string[];
  coordinates: { lon: number; lat: number } | null;
  markerIcon: MarkerIconKind;
  readingMinutes: number;
  imageUrl: string;
  imagePosition?: string;
  isCuratedPhoto: boolean;
  pdfUrl: string;
  calameoUrl: string;
  issuePageUrl: string;
  pageRef: string;
}

export const ISSUE_NUMBERS: number[] = Array.from({ length: 20 }, (_, i) => 195 - i);

export const RUBRIQUE_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  'Près de chez vous': { bg: '#E8F3EB', text: '#1F5A38', dot: '#1F5A38' },
  'Grand Dossier': { bg: '#EFEBE4', text: '#5B4636', dot: '#7C5D46' },
  Agenda: { bg: '#EDF2F7', text: '#2B4C7E', dot: '#3B66A6' },
  'Quoi de neuf ?': { bg: '#E6F4F1', text: '#165E57', dot: '#1D7A71' },
  'Vos initiatives': { bg: '#FEF3E2', text: '#8C4E03', dot: '#C26D05' },
  'En images': { bg: '#F3ECEF', text: '#6B2D4B', dot: '#8E3E65' },
  Portrait: { bg: '#F4EDE6', text: '#6D3B26', dot: '#9A5437' },
  "C'est voté": { bg: '#E9EEF5', text: '#283F63', dot: '#3B5C8F' },
  'Je me souviens': { bg: '#F2EFE6', text: '#5D5236', dot: '#84744B' },
  "Je m'engage": { bg: '#EAF5EE', text: '#1B5E3A', dot: '#278352' },
  'À votre service': { bg: '#EDF4EC', text: '#2E5930', dot: '#427C45' },
  'Bon à savoir': { bg: '#F5F1E6', text: '#6B5621', dot: '#9A7C30' },
  'La BD': { bg: '#F5ECE9', text: '#7A3524', dot: '#B04E36' },
  Édito: { bg: '#EFEFEF', text: '#3F4742', dot: '#5B6760' },
  'Au quotidien': { bg: '#ECF3F0', text: '#275242', dot: '#397660' },
  'Tribunes politiques': { bg: '#F1F2F1', text: '#4C5450', dot: '#6D7772' },
};

export function getRubriqueStyle(rubrique: string) {
  return (
    RUBRIQUE_COLORS[rubrique] ?? {
      bg: '#EEF2EF',
      text: '#364A3E',
      dot: '#4E6B5A',
    }
  );
}

let cachedCorpus: CorpusArticle[] | null = null;

export async function loadCorpus(): Promise<CorpusArticle[]> {
  if (cachedCorpus) return cachedCorpus;
  const res = await fetch('./data/corpus-20-issues.json');
  if (!res.ok) {
    throw new Error(`Impossible de charger le corpus (${res.status})`);
  }
  const data = (await res.json()) as CorpusArticle[];
  cachedCorpus = data;
  return data;
}
