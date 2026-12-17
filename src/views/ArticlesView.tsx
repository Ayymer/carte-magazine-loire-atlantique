import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Close,
  Document,
  Location,
  Search,
} from '@/components/lime/icon';
import { Icon } from '@/components/lime/icon';
import { Badge } from '@/components/lime/ui/badge';
import { Button } from '@/components/lime/ui/button';
import { Card, CardContent } from '@/components/lime/ui/card';
import { Chip } from '@/components/lime/ui/chip';
import {
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyIcon,
  EmptyTitle,
} from '@/components/lime/ui/empty';
import { Input } from '@/components/lime/ui/input';
import { Segmented, SegmentedItem } from '@/components/lime/ui/segmented';
import { Separator } from '@/components/lime/ui/separator';
import { DELEGATIONS, type DelegationId } from '@/data/loireAtlantiqueGeo';
import {
  formatNumberFr,
  normalizeText,
  type ArchiveScopeFilter,
  type CorpusArticle,
  type CorpusMetrics,
} from '@/data/corpus';
import { cn } from '@/lib/lime/utils';

type ArchiveSort = 'recent' | 'commune' | 'issue';

const PAGE_SIZE = 24;

export interface ArticlesViewProps {
  corpus: CorpusArticle[];
  metrics: CorpusMetrics;
  initialScope: ArchiveScopeFilter;
  initialDelegation: DelegationId | null;
  initialRubrique: string | null;
  hasActivePlayer: boolean;
  onNavigate: (hash: string) => void;
}

export function ArticlesView({
  corpus,
  metrics,
  initialScope,
  initialDelegation,
  initialRubrique,
  hasActivePlayer,
  onNavigate,
}: ArticlesViewProps) {
  const [scope, setScope] = useState<ArchiveScopeFilter>(initialScope);
  const [delegation, setDelegation] = useState<DelegationId | null>(initialDelegation);
  const [rubrique, setRubrique] = useState<string | null>(initialRubrique);
  const [sort, setSort] = useState<ArchiveSort>('recent');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setScope(initialScope);
  }, [initialScope]);

  useEffect(() => {
    setDelegation(initialDelegation);
  }, [initialDelegation]);

  useEffect(() => {
    setRubrique(initialRubrique);
  }, [initialRubrique]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [scope, delegation, rubrique, sort, query]);

  // Curated #195 illustrated hero & editorial photo grid
  const curatedStories = useMemo(
    () => corpus.filter((a) => a.issueNumber === 195 && a.isCuratedPhoto),
    [corpus]
  );

  const heroArticle = useMemo(() => {
    return (
      curatedStories.find((a) => a.slug === 'n195-se-deplacer-sans-la-voiture') ??
      curatedStories[0] ??
      corpus[0]
    );
  }, [corpus, curatedStories]);

  const featuredGrid = useMemo(() => {
    if (!heroArticle) return [];
    return curatedStories.filter((a) => a.id !== heroArticle.id).slice(0, 6);
  }, [curatedStories, heroArticle]);

  const topRubriques = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of corpus) {
      counts.set(a.rubrique, (counts.get(a.rubrique) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 9);
  }, [corpus]);

  const hasActiveFilter =
    scope !== 'tous' || delegation !== null || rubrique !== null || query.trim().length > 0;

  const filteredArchive = useMemo(() => {
    const q = normalizeText(query.trim());
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];

    const matched = corpus.filter((a) => {
      if (
        scope === 'localises' &&
        a.geoScope !== 'commune-unique' &&
        a.geoScope !== 'multi-communes'
      ) {
        return false;
      }
      if (scope === 'commune-unique' && a.geoScope !== 'commune-unique') return false;
      if (scope === 'multi-communes' && a.geoScope !== 'multi-communes') return false;
      if (scope === 'departemental' && a.geoScope !== 'departemental') return false;
      if (scope === 'delegation' && a.geoScope !== 'delegation') return false;

      if (delegation && !a.delegationIds.includes(delegation)) return false;
      if (rubrique && a.rubrique !== rubrique) return false;

      if (tokens.length > 0) {
        const hay = normalizeText(
          `${a.title} ${a.rubrique} ${a.communes.join(' ')} ${a.primaryCommune} ${a.issueLabel} ${a.excerpt}`
        );
        if (!tokens.every((t) => hay.includes(t))) return false;
      }
      return true;
    });

    if (sort === 'commune') {
      return [...matched].sort(
        (a, b) =>
          a.primaryCommune.localeCompare(b.primaryCommune, 'fr') ||
          b.issueNumber - a.issueNumber
      );
    }
    if (sort === 'issue') {
      return [...matched].sort(
        (a, b) => a.issueNumber - b.issueNumber || a.title.localeCompare(b.title, 'fr')
      );
    }
    return [...matched].sort(
      (a, b) => b.issueNumber - a.issueNumber || a.id.localeCompare(b.id)
    );
  }, [corpus, delegation, query, rubrique, scope, sort]);

  const visibleArticles = filteredArchive.slice(0, visibleCount);
  const remaining = filteredArchive.length - visibleArticles.length;

  const resetFilters = () => {
    setScope('tous');
    setDelegation(null);
    setRubrique(null);
    setQuery('');
  };

  return (
    <main
      className={cn(
        'mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 pt-8 sm:px-6 sm:pt-12',
        hasActivePlayer ? 'pb-36' : 'pb-16'
      )}
    >
      {/* Editorial page header */}
      <div className="flex flex-col gap-3">
        <h1 className="text-2xl leading-tight font-semibold tracking-tight text-fg sm:text-3xl">
          Articles et archives du Mag’
        </h1>
        <p className="max-w-2xl text-base text-fg-2">
          Les {formatNumberFr(metrics.total)} articles des 20 derniers numéros (#176 à #195) en
          texte intégral, dont {formatNumberFr(metrics.localized)} localisés sur la carte et{' '}
          {formatNumberFr(metrics.departemental)} sujets Tout le 44.
        </p>
      </div>

      {/* Atmos Featured Lead Story (#195) — shown when no deep archive filter is active */}
      {!hasActiveFilter && heroArticle && (
        <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <a
            href={`#/articles/${encodeURIComponent(heroArticle.slug)}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(`#/articles/${encodeURIComponent(heroArticle.slug)}`);
            }}
            className="block overflow-hidden rounded-panel bg-surface lg:col-span-7"
          >
            <img
              src={heroArticle.imageUrl}
              alt={heroArticle.title}
              className="aspect-video w-full object-cover"
            />
          </a>

          <div className="flex flex-col gap-4 lg:col-span-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">{heroArticle.rubrique}</Badge>
              <Badge variant="neutral">
                {heroArticle.issueLabel} · {heroArticle.publishedDate}
              </Badge>
            </div>

            <h2 className="text-2xl leading-tight font-semibold tracking-tight text-fg">
              {heroArticle.title}
            </h2>

            <p className="text-base leading-normal text-fg-2">{heroArticle.excerpt}</p>

            <div className="flex flex-wrap items-center gap-2">
              {heroArticle.communeCodes.map((code, idx) => (
                <Chip
                  key={code}
                  onPressedChange={() =>
                    onNavigate(`#/?commune=${encodeURIComponent(code)}`)
                  }
                >
                  <Icon icon={Location} size={16} />
                  {heroArticle.communes[idx]}
                </Chip>
              ))}
              <span className="text-sm text-fg-3 tabular-nums">
                {heroArticle.readingMinutes} min de lecture
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <Button
                variant="primary"
                size="lg"
                onClick={() =>
                  onNavigate(`#/articles/${encodeURIComponent(heroArticle.slug)}`)
                }
              >
                Lire l’article
                <Icon icon={ArrowRight} size={16} />
              </Button>
              {heroArticle.primaryCommuneCode && (
                <Button
                  variant="secondary"
                  size="lg"
                  icon={<Icon icon={Location} size={16} />}
                  onClick={() =>
                    onNavigate(
                      `#/?commune=${encodeURIComponent(heroArticle.primaryCommuneCode)}`
                    )
                  }
                >
                  Voir sur la carte
                </Button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Atmos Curated Photo Grid (#195) */}
      {!hasActiveFilter && featuredGrid.length > 0 && (
        <section className="flex flex-col gap-5">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-xl font-semibold tracking-tight text-fg">
              Reportages illustrés du numéro 195
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate('#/magazine/195')}
            >
              Tout le N° 195
              <Icon icon={ArrowRight} size={16} />
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredGrid.map((article) => (
              <article key={article.id} className="flex flex-col gap-3">
                <a
                  href={`#/articles/${encodeURIComponent(article.slug)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`#/articles/${encodeURIComponent(article.slug)}`);
                  }}
                  className="block overflow-hidden rounded-panel bg-surface"
                >
                  <img
                    src={article.imageUrl}
                    alt={article.title}
                    loading="lazy"
                    className="aspect-video w-full object-cover"
                  />
                </a>
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="neutral">{article.rubrique}</Badge>
                    <span className="text-xs text-fg-3">
                      {article.primaryCommune}
                    </span>
                  </div>
                  <a
                    href={`#/articles/${encodeURIComponent(article.slug)}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`#/articles/${encodeURIComponent(article.slug)}`);
                    }}
                    className="text-lg leading-snug font-semibold text-fg hover:underline"
                  >
                    {article.title}
                  </a>
                  <p className="line-clamp-2 text-sm text-fg-2">{article.excerpt}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <Separator />

      {/* Full 20-issue searchable library (1,153 articles including all 346 Tout le 44) */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-semibold tracking-tight text-fg">
              Bibliothèque des 20 numéros
            </h2>
            <p className="text-sm text-fg-2 tabular-nums">
              {formatNumberFr(filteredArchive.length)} article
              {filteredArchive.length > 1 ? 's' : ''} affiché
              {filteredArchive.length > 1 ? 's' : ''} sur {formatNumberFr(metrics.total)}
            </p>
          </div>

          <Segmented
            size="sm"
            value={sort}
            onValueChange={(v) => setSort(v as ArchiveSort)}
            aria-label="Trier la bibliothèque d’articles"
          >
            <SegmentedItem value="recent">Plus récents</SegmentedItem>
            <SegmentedItem value="commune">Par commune</SegmentedItem>
            <SegmentedItem value="issue">Par numéro</SegmentedItem>
          </Segmented>
        </div>

        {/* Search + Scope filters */}
        <div className="flex flex-col gap-4 rounded-panel bg-surface p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex-1">
              <Input
                aria-label="Rechercher dans les 1 153 articles"
                placeholder="Rechercher un titre, une commune, une rubrique, un sujet..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            {hasActiveFilter && (
              <Button
                variant="outline"
                size="md"
                icon={<Icon icon={Close} size={16} />}
                onClick={resetFilters}
              >
                Réinitialiser
              </Button>
            )}
          </div>

          {/* Scope chips — clearly surfacing all 346 Tout le 44 articles */}
          <div className="flex flex-wrap items-center gap-2">
            <Chip
              pressed={scope === 'tous'}
              onPressedChange={() => setScope('tous')}
            >
              Tous ({formatNumberFr(metrics.total)})
            </Chip>
            <Chip
              pressed={scope === 'localises'}
              onPressedChange={() => setScope('localises')}
            >
              Localisés ({formatNumberFr(metrics.localized)})
            </Chip>
            <Chip
              pressed={scope === 'multi-communes'}
              onPressedChange={() => setScope('multi-communes')}
            >
              Multi-communes ({formatNumberFr(metrics.multiCommunes)})
            </Chip>
            <Chip
              pressed={scope === 'departemental'}
              onPressedChange={() => setScope('departemental')}
            >
              Tout le 44 ({formatNumberFr(metrics.departemental)})
            </Chip>
            <Chip
              pressed={scope === 'delegation'}
              onPressedChange={() => setScope('delegation')}
            >
              Délégations ({formatNumberFr(metrics.delegation)})
            </Chip>
          </div>

          {/* Delegation chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            {DELEGATIONS.map((del) => (
              <Chip
                key={del.id}
                pressed={delegation === del.id}
                onPressedChange={(pressed) => setDelegation(pressed ? del.id : null)}
              >
                {del.shortName}
              </Chip>
            ))}
          </div>

          {/* Top rubrique chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            {topRubriques.map(([name, count]) => (
              <Chip
                key={name}
                pressed={rubrique === name}
                onPressedChange={(pressed) => setRubrique(pressed ? name : null)}
              >
                {name} ({count})
              </Chip>
            ))}
          </div>
        </div>

        {/* Results grid */}
        {visibleArticles.length === 0 ? (
          <Empty>
            <EmptyIcon>
              <Icon icon={Search} size={24} />
            </EmptyIcon>
            <EmptyTitle>Aucun article ne correspond à ces critères</EmptyTitle>
            <EmptyDescription>
              Élargissez la recherche ou réinitialisez les filtres pour parcourir les 1 153
              articles.
            </EmptyDescription>
            <EmptyActions>
              <Button variant="solid" size="md" onClick={resetFilters}>
                Tout afficher
              </Button>
            </EmptyActions>
          </Empty>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {visibleArticles.map((article) => (
                <Card key={article.id} variant="outline" className="justify-between p-5">
                  <CardContent className="gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="neutral">{article.rubrique}</Badge>
                      <Badge variant="outline">{article.issueLabel}</Badge>
                      {article.geoScope === 'departemental' && (
                        <Badge variant="outline">Tout le 44</Badge>
                      )}
                      {article.isMultiCommune && (
                        <Badge variant="accent">
                          {article.communes.length} communes
                        </Badge>
                      )}
                    </div>

                    <a
                      href={`#/articles/${encodeURIComponent(article.slug)}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`#/articles/${encodeURIComponent(article.slug)}`);
                      }}
                      className="text-base leading-snug font-semibold text-fg hover:underline"
                    >
                      {article.title}
                    </a>

                    <p className="line-clamp-3 text-sm text-fg-2">{article.excerpt}</p>
                  </CardContent>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                    <div className="flex min-w-0 items-center gap-1.5 text-xs text-fg-3">
                      <Icon
                        icon={article.primaryCommuneCode ? Location : Document}
                        size={16}
                      />
                      <span className="truncate">{article.primaryCommune}</span>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        onNavigate(`#/articles/${encodeURIComponent(article.slug)}`)
                      }
                    >
                      Lire
                      <Icon icon={ArrowRight} size={16} />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>

            {remaining > 0 && (
              <div className="flex justify-center pt-2">
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                >
                  Charger plus ({formatNumberFr(remaining)} restants)
                </Button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
