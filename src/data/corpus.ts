import { COMMUNES_44, type CommuneGeo } from './communes44Geo';
import { DELEGATIONS, type DelegationId } from './loireAtlantiqueGeo';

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

export type GeoScopeId =
  | 'commune-unique'
  | 'multi-communes'
  | 'delegation'
  | 'departemental';

export type MapScopeFilter = 'carte' | 'multi-communes' | 'mag195';

export type ArchiveScopeFilter =
  | 'tous'
  | 'localises'
  | 'commune-unique'
  | 'multi-communes'
  | 'departemental'
  | 'delegation';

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
  /** Precomputed normalized full-text haystack (title, metadata, communes, excerpt, paragraphs) */
  searchText?: string;
}

export interface CommuneStats {
  commune: CommuneGeo;
  delegationName: string;
  articleCount: number;
  singleCount: number;
  multiCount: number;
  latestIssue: number | null;
}

export interface IssueSummary {
  issueNumber: number;
  issueLabel: string;
  publishedDate: string;
  isoDate: string;
  coverUrl: string;
  pdfUrl: string;
  calameoUrl: string;
  issuePageUrl: string;
  totalArticles: number;
  localizedArticles: number;
  multiCommuneArticles: number;
  departementalArticles: number;
  localizedPct: number;
  communesCovered: number;
}

export interface CorpusMetrics {
  total: number;
  communeUnique: number;
  multiCommunes: number;
  localized: number;
  localizedPct: number;
  delegation: number;
  delegationPct: number;
  departemental: number;
  departementalPct: number;
  communesCovered: number;
  communesTotal: number;
  communesCoveredPct: number;
  communesUncovered: number;
  uncoveredPopulation: number;
}

export const ISSUE_NUMBERS: number[] = Array.from({ length: 20 }, (_, i) => 195 - i);

export const DELEGATION_NAME_BY_ID: Record<DelegationId, string> = Object.fromEntries(
  DELEGATIONS.map((d) => [d.id, d.name])
) as Record<DelegationId, string>;

export const COMMUNE_BY_CODE: Map<string, CommuneGeo> = new Map(
  COMMUNES_44.map((c) => [c.code, c])
);

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function getArticleSearchText(article: CorpusArticle): string {
  if (article.searchText !== undefined) return article.searchText;
  return normalizeText(
    `${article.title} ${article.rubrique} ${article.communes.join(' ')} ${article.primaryCommune} ${article.delegationLabels.join(' ')} ${article.issueLabel} ${article.publishedDate} ${article.excerpt} ${article.paragraphs.join(' ')}`
  );
}

let cachedCorpus: CorpusArticle[] | null = null;

export async function loadCorpus(): Promise<CorpusArticle[]> {
  if (cachedCorpus) return cachedCorpus;
  const res = await fetch('./data/corpus-20-issues.json');
  if (!res.ok) {
    throw new Error(`Impossible de charger le corpus (${res.status})`);
  }
  const raw = (await res.json()) as CorpusArticle[];
  const data = raw.map((article) => ({
    ...article,
    searchText: normalizeText(
      `${article.title} ${article.rubrique} ${article.communes.join(' ')} ${article.primaryCommune} ${article.delegationLabels.join(' ')} ${article.issueLabel} ${article.publishedDate} ${article.excerpt} ${article.paragraphs.join(' ')}`
    ),
  }));
  cachedCorpus = data;
  return data;
}

export function computeCorpusMetrics(corpus: CorpusArticle[]): CorpusMetrics {
  const total = corpus.length;
  let communeUnique = 0;
  let multiCommunes = 0;
  let delegation = 0;
  let departemental = 0;
  const covered = new Set<string>();

  for (const a of corpus) {
    if (a.geoScope === 'commune-unique') communeUnique += 1;
    else if (a.geoScope === 'multi-communes') multiCommunes += 1;
    else if (a.geoScope === 'delegation') delegation += 1;
    else departemental += 1;
    for (const code of a.communeCodes) covered.add(code);
  }

  const localized = communeUnique + multiCommunes;
  const communesTotal = COMMUNES_44.length;
  const communesCovered = covered.size;
  const uncoveredList = COMMUNES_44.filter((c) => !covered.has(c.code));
  const uncoveredPopulation = uncoveredList.reduce((sum, c) => sum + c.population, 0);

  return {
    total,
    communeUnique,
    multiCommunes,
    localized,
    localizedPct: total ? Math.round((localized / total) * 1000) / 10 : 0,
    delegation,
    delegationPct: total ? Math.round((delegation / total) * 1000) / 10 : 0,
    departemental,
    departementalPct: total ? Math.round((departemental / total) * 1000) / 10 : 0,
    communesCovered,
    communesTotal,
    communesCoveredPct: communesTotal ? Math.round((communesCovered / communesTotal) * 1000) / 10 : 0,
    communesUncovered: uncoveredList.length,
    uncoveredPopulation,
  };
}

export function buildCommuneStats(corpus: CorpusArticle[]): CommuneStats[] {
  const counts = new Map<
    string,
    { total: number; single: number; multi: number; latestIssue: number | null }
  >();

  for (const a of corpus) {
    for (const code of a.communeCodes) {
      const prev = counts.get(code) ?? { total: 0, single: 0, multi: 0, latestIssue: null };
      prev.total += 1;
      if (a.isMultiCommune) prev.multi += 1;
      else prev.single += 1;
      if (prev.latestIssue === null || a.issueNumber > prev.latestIssue) {
        prev.latestIssue = a.issueNumber;
      }
      counts.set(code, prev);
    }
  }

  return COMMUNES_44.map((commune) => {
    const entry = counts.get(commune.code);
    return {
      commune,
      delegationName: DELEGATION_NAME_BY_ID[commune.delegationId],
      articleCount: entry?.total ?? 0,
      singleCount: entry?.single ?? 0,
      multiCount: entry?.multi ?? 0,
      latestIssue: entry?.latestIssue ?? null,
    };
  });
}

export function buildIssueSummaries(corpus: CorpusArticle[]): IssueSummary[] {
  const byIssue = new Map<number, CorpusArticle[]>();
  for (const a of corpus) {
    const list = byIssue.get(a.issueNumber) ?? [];
    list.push(a);
    byIssue.set(a.issueNumber, list);
  }

  return ISSUE_NUMBERS.map((issueNumber) => {
    const items = byIssue.get(issueNumber) ?? [];
    const first = items[0];
    const localized = items.filter(
      (a) => a.geoScope === 'commune-unique' || a.geoScope === 'multi-communes'
    );
    const multi = items.filter((a) => a.geoScope === 'multi-communes');
    const dep = items.filter((a) => a.geoScope === 'departemental');
    const communes = new Set<string>();
    for (const a of localized) {
      for (const code of a.communeCodes) communes.add(code);
    }

    return {
      issueNumber,
      issueLabel: first?.issueLabel ?? `N° ${issueNumber}`,
      publishedDate: first?.publishedDate ?? '',
      isoDate: first?.isoDate ?? '',
      coverUrl: `./covers/mag-${issueNumber}.jpg`,
      pdfUrl: first?.pdfUrl ?? '',
      calameoUrl: first?.calameoUrl ?? '',
      issuePageUrl: first?.issuePageUrl ?? '',
      totalArticles: items.length,
      localizedArticles: localized.length,
      multiCommuneArticles: multi.length,
      departementalArticles: dep.length,
      localizedPct: items.length ? Math.round((localized.length / items.length) * 100) : 0,
      communesCovered: communes.size,
    };
  });
}

export function getRelatedArticles(
  article: CorpusArticle,
  corpus: CorpusArticle[],
  limit = 3
): CorpusArticle[] {
  const codeSet = new Set(article.communeCodes);
  const scored: { article: CorpusArticle; score: number }[] = [];

  for (const candidate of corpus) {
    if (candidate.id === article.id) continue;
    let score = 0;
    const sharedCommunes = candidate.communeCodes.filter((c) => codeSet.has(c)).length;
    if (sharedCommunes > 0) score += 10 + sharedCommunes * 3;
    if (candidate.rubrique === article.rubrique) score += 4;
    if (candidate.delegationId && candidate.delegationId === article.delegationId) score += 2;
    if (candidate.isCuratedPhoto) score += 2;
    if (score > 0) {
      score += candidate.issueNumber * 0.01;
      scored.push({ article: candidate, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.article);
}

export function formatNumberFr(value: number): string {
  return value.toLocaleString('fr-FR');
}
