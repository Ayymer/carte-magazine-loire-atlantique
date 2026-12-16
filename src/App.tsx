import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Compass, List, Map as MapIcon, RotateCcw, Search, X } from 'lucide-react';
import { ARTICLES, FLAGSHIP_ARTICLES, type Article } from './data/articles';
import { DELEGATIONS, type DelegationId } from './data/loireAtlantiqueGeo';
import { PondGridCard } from './components/PondGridCard';
import { LoireAtlantiqueMap } from './components/LoireAtlantiqueMap';
import { ArticleReaderModal, type ReaderTab } from './components/ArticleReaderModal';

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
  const [selectedDelegation, setSelectedDelegation] = useState<DelegationId | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredArticleId, setHoveredArticleId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');

  // Reader & Parcours 10 min state
  const [openArticleId, setOpenArticleId] = useState<string | null>(null);
  const [readerInitialTab, setReaderInitialTab] = useState<ReaderTab>('pratique');
  const [parcoursIndex, setParcoursIndex] = useState<number | null>(null);

  // Ensure calm light theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
  }, []);

  // Deep-link support #article=<slug>
  useEffect(() => {
    const syncFromHash = () => {
      const slug = getSlugFromHash();
      if (!slug) {
        setOpenArticleId(null);
        setParcoursIndex(null);
        return;
      }
      const found = ARTICLES.find((a) => a.slug === slug);
      if (found) setOpenArticleId(found.id);
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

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
    (article: Article, tab: ReaderTab = 'pratique', parcoursStep: number | null = null) => {
      setReaderInitialTab(tab);
      setOpenArticleId(article.id);
      setParcoursIndex(parcoursStep);
      updateUrlHash(article.slug);
    },
    [updateUrlHash]
  );

  const handleCloseReader = useCallback(() => {
    setOpenArticleId(null);
    setParcoursIndex(null);
    updateUrlHash(null);
  }, [updateUrlHash]);

  const handleStartParcours = useCallback(() => {
    const first = FLAGSHIP_ARTICLES[0];
    if (first) handleOpenArticle(first, 'pratique', 0);
  }, [handleOpenArticle]);

  const filteredArticles = useMemo(() => {
    const q = normalizeText(searchQuery.trim());
    return ARTICLES.filter((art) => {
      if (selectedDelegation && art.delegationId !== selectedDelegation) return false;
      if (q) {
        const hay = normalizeText(
          `${art.title} ${art.commune} ${art.delegationLabel} ${art.rubrique} ${art.localQuestion} ${art.excerpt}`
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedDelegation, searchQuery]);

  const openArticle = useMemo(
    () => (openArticleId ? ARTICLES.find((a) => a.id === openArticleId) ?? null : null),
    [openArticleId]
  );

  const readerNav = useMemo(() => {
    if (!openArticle) return { next: null as Article | null };
    if (parcoursIndex !== null) {
      return { next: FLAGSHIP_ARTICLES[parcoursIndex + 1] ?? null };
    }
    const pool = filteredArticles.length > 0 ? filteredArticles : ARTICLES;
    const idx = pool.findIndex((a) => a.id === openArticle.id);
    return { next: pool[(idx + 1) % pool.length] ?? ARTICLES[0] };
  }, [openArticle, parcoursIndex, filteredArticles]);

  const handleNextInReader = () => {
    if (parcoursIndex !== null) {
      const nextArt = FLAGSHIP_ARTICLES[parcoursIndex + 1];
      if (nextArt) handleOpenArticle(nextArt, 'pratique', parcoursIndex + 1);
      else handleCloseReader();
      return;
    }
    if (readerNav.next) handleOpenArticle(readerNav.next, 'pratique', null);
  };

  const handlePrevInReader = () => {
    if (parcoursIndex !== null && parcoursIndex > 0) {
      const prevArt = FLAGSHIP_ARTICLES[parcoursIndex - 1];
      if (prevArt) handleOpenArticle(prevArt, 'pratique', parcoursIndex - 1);
    }
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[var(--ds-background-secondary)] text-[var(--ds-foreground-primary)]">
      {/* Simple, Clear Top Bar for Wide Public */}
      <header className="flex shrink-0 items-center justify-between gap-3 px-3.5 py-2.5 sm:px-4">
        {/* Brand */}
        <button
          type="button"
          onClick={() => {
            setSelectedDelegation(null);
            setSearchQuery('');
          }}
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
              Loire-Atlantique
            </span>
            <span className="block text-[11px] text-[var(--ds-foreground-tertiary)]">
              Le Magazine · N° 195
            </span>
          </div>
        </button>

        {/* Simple Search Input */}
        <div className="hidden max-w-[380px] flex-1 items-center gap-2 rounded-[9px] border border-[var(--ds-border-subtle)] bg-[var(--ds-background-primary)] px-3 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:flex">
          <Search className="h-4 w-4 shrink-0 text-[var(--ds-foreground-tertiary)]" />
          <input
            id="mag-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher une commune ou un sujet…"
            aria-label="Rechercher une commune ou un sujet"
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

        {/* Right: Parcours 10 min + Mobile Map/List Toggle */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleStartParcours}
            className="focus-ring inline-flex items-center gap-1.5 rounded-[9px] bg-[var(--ds-accent)] px-3 py-1.5 text-[12.5px] font-medium text-white shadow-xs transition-colors hover:bg-[var(--ds-accent-hover)]"
          >
            <Compass className="h-4 w-4" />
            <span>Parcours 10 min</span>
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

      {/* Main Pond-style Rounded White 2-Pane Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden px-2 pb-2 sm:px-3 sm:pb-3">
        <div
          style={{ boxShadow: 'var(--ds-shadow-window)' }}
          className="flex min-h-0 min-w-0 flex-1 overflow-hidden rounded-[14px] bg-[var(--ds-background-primary)]"
        >
          {/* LEFT PANE: Territory Pills + Clean Photo Grid */}
          <section
            aria-label="Articles du magazine"
            className={`flex min-h-0 flex-col border-[var(--ds-border-subtle)] lg:flex lg:w-[46%] lg:border-r ${
              mobileView === 'map' ? 'hidden' : 'w-full'
            }`}
          >
            {/* Mobile search input */}
            <div className="flex items-center gap-2 border-b border-[var(--ds-border-subtle)] px-3.5 py-2 sm:hidden">
              <Search className="h-4 w-4 shrink-0 text-[var(--ds-foreground-tertiary)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher une commune ou un sujet…"
                aria-label="Rechercher une commune ou un sujet"
                className="w-full min-w-0 bg-transparent text-[13px] text-[var(--ds-foreground-primary)] placeholder:text-[var(--ds-foreground-tertiary)] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Effacer la recherche"
                  className="rounded-full p-0.5 text-[var(--ds-foreground-tertiary)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Simple Territory Filter Pills (plain French, 1-click) */}
            <div className="no-scrollbar flex shrink-0 items-center gap-1.5 overflow-x-auto border-b border-[var(--ds-border-subtle)] px-3.5 py-2.5">
              <button
                type="button"
                onClick={() => setSelectedDelegation(null)}
                className={`focus-ring shrink-0 rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                  selectedDelegation === null
                    ? 'bg-[var(--ds-accent)] text-white'
                    : 'bg-[var(--ds-surface-primary)] text-[var(--ds-foreground-secondary)] hover:bg-[var(--ds-surface-secondary)]'
                }`}
              >
                Tout ({ARTICLES.length})
              </button>
              {DELEGATIONS.map((del) => {
                const active = selectedDelegation === del.id;
                return (
                  <button
                    key={del.id}
                    type="button"
                    onClick={() => setSelectedDelegation(active ? null : del.id)}
                    className={`focus-ring shrink-0 rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                      active
                        ? 'bg-[var(--ds-accent)] text-white'
                        : 'bg-[var(--ds-surface-primary)] text-[var(--ds-foreground-secondary)] hover:bg-[var(--ds-surface-secondary)]'
                    }`}
                  >
                    {del.shortName}
                  </button>
                );
              })}
            </div>

            {/* Clean Photo Grid */}
            <div className="pond-scroll flex-1 overflow-y-auto p-3.5 sm:p-4">
              {filteredArticles.length > 0 ? (
                <div className="grid grid-cols-2 gap-x-3.5 gap-y-5 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                  {filteredArticles.map((article) => (
                    <PondGridCard
                      key={article.id}
                      article={article}
                      isHovered={hoveredArticleId === article.id}
                      onHoverChange={(h) => setHoveredArticleId(h ? article.id : null)}
                      onOpen={() => handleOpenArticle(article, 'pratique', null)}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex h-full min-h-[240px] flex-col items-center justify-center text-center">
                  <p className="text-[14px] font-medium text-[var(--ds-foreground-primary)]">
                    Aucun article trouvé
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDelegation(null);
                      setSearchQuery('');
                    }}
                    className="focus-ring mt-3 inline-flex items-center gap-1.5 rounded-[8px] bg-[var(--ds-accent)] px-3 py-1.5 text-[12.5px] font-medium text-white hover:bg-[var(--ds-accent-hover)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Afficher tous les articles
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* RIGHT PANE: Clean, Zero-Overlap 207-Commune Interactive Map */}
          <section
            aria-label="Carte de la Loire-Atlantique"
            className={`min-h-0 flex-1 lg:block ${mobileView === 'map' ? 'block w-full' : 'hidden'}`}
          >
            <LoireAtlantiqueMap
              articles={filteredArticles}
              hoveredArticleId={hoveredArticleId}
              selectedDelegation={selectedDelegation}
              onHoverArticle={setHoveredArticleId}
              onOpenArticle={(art) => handleOpenArticle(art, 'pratique', null)}
              onSelectDelegation={setSelectedDelegation}
            />
          </section>
        </div>
      </div>

      {/* Calm Accessible Article Reader */}
      {openArticle && (
        <ArticleReaderModal
          article={openArticle}
          initialTab={readerInitialTab}
          onClose={handleCloseReader}
          onNextArticle={handleNextInReader}
          onPrevArticle={parcoursIndex !== null ? handlePrevInReader : undefined}
          nextArticleTitle={readerNav.next?.title}
          parcours={
            parcoursIndex !== null
              ? {
                  active: true,
                  index: parcoursIndex,
                  total: FLAGSHIP_ARTICLES.length,
                }
              : null
          }
        />
      )}
    </div>
  );
};

export default App;
