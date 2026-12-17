import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  ChevronDown,
  Globe,
  Layers,
  List,
  Map as MapIcon,
  MapPin,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import {
  ISSUE_NUMBERS,
  loadCorpus,
  type CorpusArticle,
  type ScopeFilter,
} from './data/corpus';
import { DELEGATIONS, type DelegationId } from './data/loireAtlantiqueGeo';
import { COMMUNES_44 } from './data/communes44Geo';
import { PondGridCard } from './components/PondGridCard';
import { LoireAtlantiqueMap } from './components/LoireAtlantiqueMap';
import { ArticleReaderModal } from './components/ArticleReaderModal';

const PAGE_SIZE = 36;

const COMMUNE_BY_CODE = new Map(COMMUNES_44.map((c) => [c.code, c]));

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function getSlugFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const match = window.location.hash.match(/^#article=([a-z0-9-]+)$/i);
  return match ? match[1] : null;
}

export const App: React.FC = () => {
  const [corpus, setCorpus] = useState<CorpusArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Filters
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('tous');
  const [selectedIssue, setSelectedIssue] = useState<number | 'all'>('all');
  const [selectedRubrique, setSelectedRubrique] = useState<string>('all');
  const [selectedDelegation, setSelectedDelegation] = useState<DelegationId | null>(null);
  const [selectedCommuneCode, setSelectedCommuneCode] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // UI state
  const [hoveredArticleId, setHoveredArticleId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [showStatsBar, setShowStatsBar] = useState(false);
  const [openArticleId, setOpenArticleId] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    loadCorpus()
      .then((data) => {
        setCorpus(data);
        setLoading(false);
      })
      .catch((err) => {
        setLoadError(err instanceof Error ? err.message : 'Erreur de chargement');
        setLoading(false);
      });
  }, []);

  // Deep-link #article=<slug>
  useEffect(() => {
    if (corpus.length === 0) return;
    const syncFromHash = () => {
      const slug = getSlugFromHash();
      if (!slug) {
        setOpenArticleId(null);
        return;
      }
      const found = corpus.find((a) => a.slug === slug);
      if (found) setOpenArticleId(found.id);
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [corpus]);

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [scopeFilter, selectedIssue, selectedRubrique, selectedDelegation, selectedCommuneCode, searchQuery]);

  const updateUrlHash = useCallback((slug: string | null) => {
    if (typeof window === 'undefined') return;
    if (slug) {
      const target = `#article=${slug}`;
      if (window.location.hash !== target) {
        window.history.replaceState(null, '', target);
      }
    } else if (window.location.hash.startsWith('#article=')) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }
  }, []);

  const handleOpenArticle = useCallback(
    (article: CorpusArticle) => {
      setOpenArticleId(article.id);
      updateUrlHash(article.slug);
    },
    [updateUrlHash]
  );

  const handleCloseReader = useCallback(() => {
    setOpenArticleId(null);
    updateUrlHash(null);
  }, [updateUrlHash]);

  const handleResetFilters = useCallback(() => {
    setScopeFilter('tous');
    setSelectedIssue('all');
    setSelectedRubrique('all');
    setSelectedDelegation(null);
    setSelectedCommuneCode(null);
    setSearchQuery('');
  }, []);

  // Dynamic rubrique list sorted by count
  const rubriques = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of corpus) {
      counts.set(a.rubrique, (counts.get(a.rubrique) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [corpus]);

  // Global corpus KPIs
  const corpusStats = useMemo(() => {
    const total = corpus.length;
    const single = corpus.filter((a) => a.geoScope === 'commune-unique').length;
    const multi = corpus.filter((a) => a.geoScope === 'multi-communes').length;
    const geo = single + multi;
    const nonGeo = total - geo;
    const covered = new Set(corpus.flatMap((a) => a.communeCodes)).size;
    return { total, single, multi, geo, nonGeo, covered };
  }, [corpus]);

  // Filtered articles (used for both left feed AND map!)
  const filteredArticles = useMemo(() => {
    const q = normalizeText(searchQuery.trim());
    return corpus.filter((art) => {
      if (scopeFilter === 'carte' && art.communeCodes.length === 0) return false;
      if (scopeFilter === 'multi-communes' && !art.isMultiCommune) return false;
      if (scopeFilter === 'tout-le-44' && art.communeCodes.length > 0) return false;
      if (selectedIssue !== 'all' && art.issueNumber !== selectedIssue) return false;
      if (selectedRubrique !== 'all' && art.rubrique !== selectedRubrique) return false;
      if (selectedCommuneCode && !art.communeCodes.includes(selectedCommuneCode)) return false;
      if (selectedDelegation) {
        if (!art.delegationIds.includes(selectedDelegation)) return false;
      }
      if (q) {
        const hay = normalizeText(
          `${art.title} ${art.communes.join(' ')} ${art.delegationLabels.join(' ')} ${art.rubrique} ${art.issueLabel} ${art.publishedDate} ${art.excerpt}`
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    corpus,
    scopeFilter,
    selectedIssue,
    selectedRubrique,
    selectedCommuneCode,
    selectedDelegation,
    searchQuery,
  ]);

  const visibleArticles = useMemo(
    () => filteredArticles.slice(0, visibleCount),
    [filteredArticles, visibleCount]
  );

  const hoveredArticle = useMemo(
    () => (hoveredArticleId ? corpus.find((a) => a.id === hoveredArticleId) ?? null : null),
    [hoveredArticleId, corpus]
  );

  const openArticle = useMemo(
    () => (openArticleId ? corpus.find((a) => a.id === openArticleId) ?? null : null),
    [openArticleId, corpus]
  );

  const nextArticle = useMemo(() => {
    if (!openArticle || filteredArticles.length <= 1) return null;
    const idx = filteredArticles.findIndex((a) => a.id === openArticle.id);
    return filteredArticles[(idx + 1) % filteredArticles.length] ?? null;
  }, [openArticle, filteredArticles]);

  const selectedCommuneObj = selectedCommuneCode
    ? COMMUNE_BY_CODE.get(selectedCommuneCode) ?? null
    : null;

  const hasActiveFilters =
    scopeFilter !== 'tous' ||
    selectedIssue !== 'all' ||
    selectedRubrique !== 'all' ||
    selectedDelegation !== null ||
    selectedCommuneCode !== null ||
    searchQuery.trim() !== '';

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[var(--ds-background-secondary)] text-[var(--ds-foreground-primary)]">
      {/* Top Bar */}
      <header className="flex shrink-0 items-center justify-between gap-3 px-3.5 py-2.5 sm:px-4">
        {/* Brand */}
        <button
          type="button"
          onClick={handleResetFilters}
          className="focus-ring flex shrink-0 items-center gap-2 rounded-[9px] text-left"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[var(--ds-accent)] text-white shadow-xs">
            <svg viewBox="0 0 28 28" className="h-[18px] w-[18px]" fill="none" aria-hidden="true">
              <path
                d="M5 11.5L10.5 7L17 8.5L22.5 13L20.5 19.5L14 21.5L7.5 18.5L5 11.5Z"
                fill="currentColor"
                fillOpacity="0.22"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <circle cx="13.5" cy="14" r="2.2" fill="currentColor" />
            </svg>
          </span>
          <div className="leading-tight">
            <span className="font-editorial block text-[16px] font-semibold text-[var(--ds-foreground-primary)]">
              La Carte du Mag
            </span>
            <span className="block text-[11px] text-[var(--ds-foreground-tertiary)]">
              Base en ligne · 20 numéros (N° 176–195)
            </span>
          </div>
        </button>

        {/* Global Search Input */}
        <div className="hidden max-w-[440px] flex-1 items-center gap-2 rounded-[9px] border border-[var(--ds-border-subtle)] bg-[var(--ds-background-primary)] px-3 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:flex">
          <Search className="h-4 w-4 shrink-0 text-[var(--ds-foreground-tertiary)]" />
          <input
            id="mag-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Chercher une commune, un thème, un numéro…"
            aria-label="Rechercher une commune, un thème ou un numéro"
            className="w-full min-w-0 bg-transparent text-[13px] text-[var(--ds-foreground-primary)] placeholder:text-[var(--ds-foreground-tertiary)] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Effacer la recherche"
              className="rounded-full p-0.5 text-[var(--ds-foreground-tertiary)] hover:bg-[var(--ds-surface-secondary)] hover:text-[var(--ds-foreground-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Right: Corpus Analysis Toggle + Mobile Map/List Toggle */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setShowStatsBar((s) => !s)}
            className={`focus-ring inline-flex items-center gap-1.5 rounded-[9px] border px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
              showStatsBar
                ? 'border-[var(--ds-accent)] bg-[var(--ds-accent)] text-white'
                : 'border-[var(--ds-border-subtle)] bg-[var(--ds-background-primary)] text-[var(--ds-foreground-primary)] hover:border-[var(--ds-accent)]/40'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Audit 20 numéros</span>
            <span className="sm:hidden">Audit</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileView((v) => (v === 'list' ? 'map' : 'list'))}
            className="focus-ring inline-flex items-center gap-1.5 rounded-[9px] border border-[var(--ds-border-subtle)] bg-[var(--ds-background-primary)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--ds-foreground-primary)] lg:hidden"
          >
            {mobileView === 'list' ? (
              <>
                <MapIcon className="h-4 w-4 text-[var(--ds-accent)]" />
                <span>Carte</span>
              </>
            ) : (
              <>
                <List className="h-4 w-4 text-[var(--ds-accent)]" />
                <span>Articles</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Optional Expandable 20-Issue Audit Strip */}
      {showStatsBar && !loading && (
        <div className="mx-2 mb-2 flex flex-wrap items-center justify-between gap-2 rounded-[11px] border border-[#CFE2D4] bg-[#F2F8F4] px-3.5 py-2 text-[12px] text-[#14261C] sm:mx-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>
              <strong>{corpusStats.total}</strong> articles extraits (N°176–195)
            </span>
            <span>
              <strong className="text-[#1F5A38]">{corpusStats.single}</strong> commune unique (
              {Math.round((corpusStats.single / Math.max(1, corpusStats.total)) * 100)} %)
            </span>
            <span>
              <strong className="text-[#B45309]">{corpusStats.multi}</strong> multi-communes (
              {Math.round((corpusStats.multi / Math.max(1, corpusStats.total)) * 100)} %)
            </span>
            <span>
              <strong>{corpusStats.nonGeo}</strong> hors commune / Tout le 44 (
              {Math.round((corpusStats.nonGeo / Math.max(1, corpusStats.total)) * 100)} %)
            </span>
            <span>
              <strong>{corpusStats.covered}/207</strong> communes couvertes (
              {207 - corpusStats.covered} zones blanches)
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowStatsBar(false)}
            aria-label="Masquer le bandeau d'audit"
            className="rounded-full p-1 text-[#4B6355] hover:bg-white/70"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main 2-Pane Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden px-2 pb-2 sm:px-3 sm:pb-3">
        <div
          style={{ boxShadow: 'var(--ds-shadow-window)' }}
          className="flex min-h-0 min-w-0 flex-1 overflow-hidden rounded-[14px] bg-[var(--ds-background-primary)]"
        >
          {/* LEFT PANE: Online Article Base & Filters */}
          <section
            aria-label="Base d'articles du magazine"
            className={`flex min-h-0 flex-col border-[var(--ds-border-subtle)] lg:flex lg:w-[47%] lg:border-r ${
              mobileView === 'map' ? 'hidden' : 'w-full'
            }`}
          >
            {/* Mobile search */}
            <div className="flex items-center gap-2 border-b border-[var(--ds-border-subtle)] px-3.5 py-2 sm:hidden">
              <Search className="h-4 w-4 shrink-0 text-[var(--ds-foreground-tertiary)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Chercher une commune ou un thème…"
                aria-label="Rechercher"
                className="w-full min-w-0 bg-transparent text-[13px] focus:outline-none"
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery('')} className="p-0.5">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Scope Tabs + Issue / Rubrique Selectors */}
            <div className="space-y-2 border-b border-[var(--ds-border-subtle)] px-3.5 py-2.5">
              {/* Row 1: 4 Scope Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'tous', label: 'Tous', count: corpusStats.total, icon: null },
                    { id: 'carte', label: 'Sur la carte', count: corpusStats.geo, icon: MapPin },
                    {
                      id: 'multi-communes',
                      label: 'Multi-communes',
                      count: corpusStats.multi,
                      icon: Layers,
                    },
                    { id: 'tout-le-44', label: 'Tout le 44', count: corpusStats.nonGeo, icon: Globe },
                  ] as const
                ).map((tab) => {
                  const active = scopeFilter === tab.id;
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setScopeFilter(tab.id);
                        if (tab.id === 'tout-le-44') setSelectedCommuneCode(null);
                      }}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
                        active
                          ? tab.id === 'multi-communes'
                            ? 'bg-[#B45309] text-white'
                            : 'bg-[var(--ds-accent)] text-white'
                          : 'bg-[var(--ds-surface-secondary)] text-[var(--ds-foreground-secondary)] hover:text-[var(--ds-foreground-primary)]'
                      }`}
                    >
                      {Icon && <Icon className="h-3 w-3" />}
                      <span>{tab.label}</span>
                      <span className={`text-[10.5px] ${active ? 'opacity-85' : 'opacity-65'}`}>
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Row 2: Issue & Rubrique compact dropdowns + Delegation filter */}
              <div className="flex flex-wrap items-center gap-1.5">
                <div className="relative">
                  <select
                    aria-label="Filtrer par numéro"
                    value={selectedIssue === 'all' ? 'all' : String(selectedIssue)}
                    onChange={(e) =>
                      setSelectedIssue(e.target.value === 'all' ? 'all' : Number(e.target.value))
                    }
                    className="appearance-none rounded-[8px] border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] py-1 pl-2.5 pr-7 text-[11.5px] font-medium text-[var(--ds-foreground-primary)] focus:border-[var(--ds-accent)] focus:outline-none"
                  >
                    <option value="all">Tous les numéros (20)</option>
                    {ISSUE_NUMBERS.map((n) => (
                      <option key={n} value={n}>
                        N° {n}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ds-foreground-tertiary)]" />
                </div>

                <div className="relative">
                  <select
                    aria-label="Filtrer par rubrique"
                    value={selectedRubrique}
                    onChange={(e) => setSelectedRubrique(e.target.value)}
                    className="appearance-none rounded-[8px] border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] py-1 pl-2.5 pr-7 text-[11.5px] font-medium text-[var(--ds-foreground-primary)] focus:border-[var(--ds-accent)] focus:outline-none"
                  >
                    <option value="all">Toutes rubriques</option>
                    {rubriques.map((r) => (
                      <option key={r.name} value={r.name}>
                        {r.name} ({r.count})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ds-foreground-tertiary)]" />
                </div>

                <div className="relative">
                  <select
                    aria-label="Filtrer par délégation"
                    value={selectedDelegation ?? 'all'}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedDelegation(val === 'all' ? null : (val as DelegationId));
                      setSelectedCommuneCode(null);
                    }}
                    className="appearance-none rounded-[8px] border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] py-1 pl-2.5 pr-7 text-[11.5px] font-medium text-[var(--ds-foreground-primary)] focus:border-[var(--ds-accent)] focus:outline-none"
                  >
                    <option value="all">Toute la Loire-Atlantique</option>
                    {DELEGATIONS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ds-foreground-tertiary)]" />
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1 rounded-[8px] px-2 py-1 text-[11.5px] font-medium text-[var(--ds-accent-foreground)] hover:bg-[var(--ds-accent-tint)]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Réinitialiser</span>
                  </button>
                )}
              </div>

              {/* Active Commune Banner + Result Counter */}
              <div className="flex items-center justify-between gap-2 pt-0.5 text-[11.5px] text-[var(--ds-foreground-tertiary)]">
                <div className="flex min-w-0 items-center gap-1.5">
                  {selectedCommuneObj ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F3EB] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#1F5A38]">
                      <MapPin className="h-3 w-3" />
                      <span>
                        {selectedCommuneObj.name} ({selectedCommuneObj.postalCode})
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedCommuneCode(null)}
                        aria-label="Retirer cette commune"
                        className="ml-0.5 rounded-full hover:bg-[#1F5A38]/15"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ) : (
                    <span>
                      {filteredArticles.length} article{filteredArticles.length > 1 ? 's' : ''} affiché
                      {filteredArticles.length > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                {selectedCommuneObj && (
                  <span className="shrink-0 font-medium text-[var(--ds-foreground-primary)]">
                    {filteredArticles.length} résultat{filteredArticles.length > 1 ? 's' : ''}
                  </span>
                )}
              </div>
            </div>

            {/* Scrollable Article Grid */}
            <div className="pond-scroll flex-1 overflow-y-auto px-3.5 py-3">
              {loading ? (
                <div className="flex h-48 items-center justify-center text-[13px] text-[var(--ds-foreground-tertiary)]">
                  Chargement des 20 numéros du magazine…
                </div>
              ) : loadError ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-[13px] text-red-700">
                  {loadError}
                </div>
              ) : filteredArticles.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--ds-border-subtle)] px-6 py-12 text-center">
                  <MapPin className="h-7 w-7 text-[var(--ds-foreground-tertiary)] opacity-60" />
                  <p className="mt-2.5 text-[14px] font-semibold text-[var(--ds-foreground-primary)]">
                    {selectedCommuneObj
                      ? `Aucun article trouvé pour ${selectedCommuneObj.name} sur ces filtres`
                      : 'Aucun article ne correspond à ces critères'}
                  </p>
                  <p className="mt-1 max-w-[340px] text-[12px] text-[var(--ds-foreground-tertiary)]">
                    {selectedCommuneObj
                      ? 'Cette commune fait peut-être partie des 38 communes sans couverture éditoriale sur les 20 derniers numéros.'
                      : 'Essayez d’élargir la recherche ou de réinitialiser les filtres.'}
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--ds-accent)] px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-[var(--ds-accent-hover)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Afficher tous les articles</span>
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {visibleArticles.map((art) => (
                      <PondGridCard
                        key={art.id}
                        article={art}
                        isHovered={hoveredArticleId === art.id}
                        onOpen={() => handleOpenArticle(art)}
                        onHoverChange={(hovered) =>
                          setHoveredArticleId(hovered ? art.id : null)
                        }
                      />
                    ))}
                  </div>

                  {visibleCount < filteredArticles.length && (
                    <div className="mt-4 flex justify-center pb-2">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                        className="focus-ring inline-flex items-center gap-2 rounded-full border border-[var(--ds-border-subtle)] bg-[var(--ds-surface-primary)] px-4 py-2 text-[12.5px] font-semibold text-[var(--ds-foreground-primary)] transition-colors hover:border-[var(--ds-accent)] hover:text-[var(--ds-accent-foreground)]"
                      >
                        <span>
                          Afficher plus ({filteredArticles.length - visibleCount} restants)
                        </span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>

          {/* RIGHT PANE: Interactive 207-Commune Map */}
          <section
            aria-label="Carte des 207 communes de Loire-Atlantique"
            className={`relative min-h-0 flex-1 ${
              mobileView === 'list' ? 'hidden lg:block' : 'block'
            }`}
          >
            <LoireAtlantiqueMap
              articles={filteredArticles}
              hoveredArticle={hoveredArticle}
              selectedCommuneCode={selectedCommuneCode}
              selectedDelegation={selectedDelegation}
              onSelectCommune={(code) => {
                setSelectedCommuneCode(code);
                if (code && scopeFilter === 'tout-le-44') {
                  setScopeFilter('tous');
                }
                if (code) setMobileView('list');
              }}
              onSelectDelegation={(id) => {
                setSelectedDelegation(id);
                setSelectedCommuneCode(null);
              }}
              onOpenArticle={handleOpenArticle}
            />
          </section>
        </div>
      </div>

      {/* Article Reader Modal */}
      {openArticle && (
        <ArticleReaderModal
          article={openArticle}
          onClose={handleCloseReader}
          onNextArticle={() => nextArticle && handleOpenArticle(nextArticle)}
          onSelectCommune={(code) => {
            setSelectedCommuneCode(code);
            if (scopeFilter === 'tout-le-44') setScopeFilter('tous');
          }}
          nextArticleTitle={nextArticle?.title}
        />
      )}
    </div>
  );
};
export default App;
