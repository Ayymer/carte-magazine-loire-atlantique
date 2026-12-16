import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Compass, List, Map as MapIcon, RotateCcw } from 'lucide-react';
import {
  ARTICLES,
  FLAGSHIP_ARTICLES,
  type Article,
  type CategoryId,
  type FormatFilter,
} from './data/articles';
import type { DelegationId } from './data/loireAtlantiqueGeo';
import { Header } from './components/Header';
import { CategoryStrip } from './components/CategoryStrip';
import { ArticleCard } from './components/ArticleCard';
import { LoireAtlantiqueMap } from './components/LoireAtlantiqueMap';
import { ArticleReaderModal, type ReaderTab } from './components/ArticleReaderModal';

const BOOKMARKS_KEY = 'carte-mag-la-44:bookmarks';

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function loadBookmarks(): string[] {
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function getSlugFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash;
  const match = hash.match(/^#article=([a-z0-9-]+)$/i);
  return match ? match[1] : null;
}

export const App: React.FC = () => {
  const [selectedDelegation, setSelectedDelegation] = useState<DelegationId | null>(null);
  const [activeCategory, setActiveCategory] = useState<CategoryId>('tout');
  const [formatFilter, setFormatFilter] = useState<FormatFilter>('tous');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);

  const [bookmarks, setBookmarks] = useState<string[]>(loadBookmarks);
  const [hoveredArticleId, setHoveredArticleId] = useState<string | null>(null);
  const [selectedPinArticleId, setSelectedPinArticleId] = useState<string | null>(null);

  // Reader & Parcours 10 min state
  const [openArticleId, setOpenArticleId] = useState<string | null>(null);
  const [readerInitialTab, setReaderInitialTab] = useState<ReaderTab>('pratique');
  const [parcoursIndex, setParcoursIndex] = useState<number | null>(null);

  // Mobile (< 1024px) view mode: 'list' or 'map'
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');

  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  // Sync bookmarks to localStorage (no account, local only)
  useEffect(() => {
    try {
      window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore storage quota/privacy restrictions
    }
  }, [bookmarks]);

  // Open deep-linked article from #article=<slug> on load & hashchange
  useEffect(() => {
    const syncFromHash = () => {
      const slug = getSlugFromHash();
      if (!slug) {
        setOpenArticleId(null);
        setParcoursIndex(null);
        return;
      }
      const found = ARTICLES.find((a) => a.slug === slug);
      if (found) {
        setOpenArticleId(found.id);
      }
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
      setSelectedPinArticleId(article.id);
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
    if (first) {
      handleOpenArticle(first, 'pratique', 0);
    }
  }, [handleOpenArticle]);

  const handleToggleBookmark = useCallback((articleId: string) => {
    setBookmarks((prev) =>
      prev.includes(articleId) ? prev.filter((id) => id !== articleId) : [...prev, articleId]
    );
  }, []);

  const articleCountsByDelegation = useMemo(() => {
    const counts = {
      chateaubriant: 0,
      'saint-nazaire': 0,
      ancenis: 0,
      nantes: 0,
      'pays-de-retz': 0,
      vignoble: 0,
    } as Record<DelegationId, number>;
    for (const art of ARTICLES) {
      counts[art.delegationId] += 1;
    }
    return counts;
  }, []);

  // Filtered articles powering BOTH the left editorial grid AND the right interactive map
  const filteredArticles = useMemo(() => {
    const q = normalizeText(searchQuery.trim());
    return ARTICLES.filter((art) => {
      if (selectedDelegation && art.delegationId !== selectedDelegation) {
        return false;
      }
      if (savedOnly && !bookmarks.includes(art.id)) {
        return false;
      }
      if (!savedOnly && activeCategory !== 'tout') {
        if (activeCategory === 'audio') {
          if (!art.hasAudio && art.format !== 'audio') return false;
        } else if (!art.categories.includes(activeCategory)) {
          return false;
        }
      }
      if (formatFilter !== 'tous') {
        if (formatFilter === 'audio') {
          if (art.format !== 'audio' && !art.categories.includes('audio')) return false;
        } else if (art.format !== formatFilter) {
          return false;
        }
      }
      if (q) {
        const haystack = normalizeText(
          `${art.title} ${art.commune} ${art.delegationLabel} ${art.rubrique} ${art.localQuestion} ${art.excerpt} ${art.practicalSummary.headline}`
        );
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [selectedDelegation, activeCategory, formatFilter, searchQuery, savedOnly, bookmarks]);

  // Clear selected pin if it's filtered out
  useEffect(() => {
    if (selectedPinArticleId && !filteredArticles.some((a) => a.id === selectedPinArticleId)) {
      setSelectedPinArticleId(null);
    }
  }, [filteredArticles, selectedPinArticleId]);

  // Clicking a pin on the map highlights and smoothly scrolls the matching card in desktop list
  const handleSelectPin = useCallback((id: string | null) => {
    setSelectedPinArticleId(id);
    if (id && window.innerWidth >= 1024) {
      const cardEl = cardRefs.current[id];
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }, []);

  const handleResetAll = () => {
    setSelectedDelegation(null);
    setActiveCategory('tout');
    setFormatFilter('tous');
    setSearchQuery('');
    setSavedOnly(false);
    setSelectedPinArticleId(null);
  };

  const openArticle = useMemo(
    () => (openArticleId ? ARTICLES.find((a) => a.id === openArticleId) ?? null : null),
    [openArticleId]
  );

  // Next / prev article resolution for Reader & Parcours 10 min
  const readerNav = useMemo(() => {
    if (!openArticle) return { next: null as Article | null, prev: null as Article | null };
    if (parcoursIndex !== null) {
      return {
        next: FLAGSHIP_ARTICLES[parcoursIndex + 1] ?? null,
        prev: parcoursIndex > 0 ? FLAGSHIP_ARTICLES[parcoursIndex - 1] : null,
      };
    }
    const pool = filteredArticles.length > 0 ? filteredArticles : ARTICLES;
    const idx = pool.findIndex((a) => a.id === openArticle.id);
    const next = pool[(idx + 1) % pool.length] ?? ARTICLES[0];
    return { next, prev: null };
  }, [openArticle, parcoursIndex, filteredArticles]);

  const handleNextInReader = () => {
    if (parcoursIndex !== null) {
      const nextStep = parcoursIndex + 1;
      const nextArt = FLAGSHIP_ARTICLES[nextStep];
      if (nextArt) {
        handleOpenArticle(nextArt, 'pratique', nextStep);
      } else {
        handleCloseReader();
      }
      return;
    }
    if (readerNav.next) {
      handleOpenArticle(readerNav.next, 'pratique', null);
    }
  };

  const handlePrevInReader = () => {
    if (parcoursIndex !== null && parcoursIndex > 0) {
      const prevStep = parcoursIndex - 1;
      const prevArt = FLAGSHIP_ARTICLES[prevStep];
      if (prevArt) {
        handleOpenArticle(prevArt, 'pratique', prevStep);
      }
    }
  };

  return (
    <div id="top" className="min-h-screen bg-white text-[#14261C]">
      {/* Unified Sticky Top Chrome (Airbnb Header + Category Strip) */}
      <div className="sticky top-0 z-40 bg-white">
        <Header
          selectedDelegation={selectedDelegation}
          onSelectDelegation={(id) => {
            setSelectedDelegation(id);
            setSelectedPinArticleId(null);
          }}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          formatFilter={formatFilter}
          onFormatFilterChange={setFormatFilter}
          onStartParcours={handleStartParcours}
          articleCountsByDelegation={articleCountsByDelegation}
        />

        <CategoryStrip
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          selectedDelegation={selectedDelegation}
          onClearDelegation={() => setSelectedDelegation(null)}
          searchQuery={searchQuery}
          onClearSearch={() => setSearchQuery('')}
          formatFilter={formatFilter}
          onClearFormat={() => setFormatFilter('tous')}
          savedOnly={savedOnly}
          onToggleSavedOnly={() => setSavedOnly((v) => !v)}
          savedCount={bookmarks.length}
          resultCount={filteredArticles.length}
          onResetAll={handleResetAll}
        />
      </div>

      {/* Main Split-Screen Workspace (Desktop 52/48) + Responsive Mobile Map/List */}
      <main className="mx-auto max-w-[1680px]">
        <div className="lg:flex lg:items-start">
          {/* LEFT PANE: Editorial Grid (~52% on Desktop) */}
          <section
            aria-label="Liste des articles du magazine"
            className={`w-full px-4 pb-24 pt-5 sm:px-6 lg:block lg:w-[52%] lg:pb-12 ${
              mobileView === 'map' ? 'hidden' : 'block'
            }`}
          >
            {/* Calm Parcours 10 min editorial banner (only shown when no restrictive filter is hiding stories) */}
            {!selectedDelegation && !searchQuery.trim() && activeCategory === 'tout' && !savedOnly && (
              <div className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-[#DDE7DF] bg-[#F7FAF8] p-4 sm:flex-row sm:items-center">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-wider text-[#1F5A38]">
                    <Compass className="h-3.5 w-3.5" />
                    <span>Numéro 195 · Nov–Déc 2026</span>
                  </div>
                  <p className="font-editorial text-[18px] font-semibold text-[#14261C]">
                    L’essentiel du magazine en 10 minutes
                  </p>
                  <p className="text-[13px] text-[#4B6355]">
                    3 récits phares à Casson, Nantes et l’île Dumet — lecture courte ou audio, du début à la fin.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleStartParcours}
                  className="focus-ring inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#1F5A38] px-4 py-2.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#164229] sm:self-center"
                >
                  Démarrer (3 récits)
                </button>
              </div>
            )}

            {/* Editorial Cards Grid (2 cards per row on sm+) */}
            {filteredArticles.length > 0 ? (
              <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2">
                {filteredArticles.map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    isHovered={hoveredArticleId === article.id}
                    isSelected={selectedPinArticleId === article.id}
                    isBookmarked={bookmarks.includes(article.id)}
                    onHoverChange={(hovered) =>
                      setHoveredArticleId(hovered ? article.id : null)
                    }
                    onSelect={() => handleOpenArticle(article, 'pratique', null)}
                    onToggleBookmark={(e) => {
                      e.stopPropagation();
                      handleToggleBookmark(article.id);
                    }}
                    cardRef={(el) => {
                      cardRefs.current[article.id] = el;
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#DDE7DF] bg-[#F7FAF8] px-6 py-16 text-center">
                <p className="font-editorial text-[22px] font-semibold text-[#14261C]">
                  Aucun article ne correspond à ces critères
                </p>
                <p className="mt-2 max-w-md text-[14px] text-[#4B6355]">
                  Essayez d’élargir votre recherche à toute la Loire-Atlantique ou de réinitialiser les filtres actifs.
                </p>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="focus-ring mt-5 inline-flex items-center gap-2 rounded-full bg-[#1F5A38] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#164229]"
                >
                  <RotateCcw className="h-4 w-4" />
                  Afficher les 12 articles
                </button>
              </div>
            )}

            {/* Calm Public-Service Editorial Footer */}
            <footer className="mt-12 border-t border-[#DDE7DF] pt-6 text-[12.5px] leading-relaxed text-[#4B6355]">
              <p className="font-semibold text-[#14261C]">
                Loire-Atlantique, le magazine du Département — N° 195 (Nov–Déc 2026)
              </p>
              <p className="mt-1">
                Prototype de lecture cartographique de service public : articles datés et signés par la rédaction départementale, accès libre sans création de compte, sans publicité et sans traceur.
              </p>
            </footer>
          </section>

          {/* RIGHT PANE: Sticky Full-Height Interactive Green Map (~48% on Desktop, Full-Bleed on Mobile Map mode) */}
          <aside
            aria-label="Carte interactive de la Loire-Atlantique"
            className={`w-full border-[#DDE7DF] lg:sticky lg:top-[184px] lg:block lg:h-[calc(100vh-184px)] lg:w-[48%] lg:border-l ${
              mobileView === 'map'
                ? 'block h-[calc(100vh-236px)] min-h-[460px]'
                : 'hidden'
            }`}
          >
            <LoireAtlantiqueMap
              articles={filteredArticles}
              hoveredArticleId={hoveredArticleId}
              selectedPinArticleId={selectedPinArticleId}
              selectedDelegation={selectedDelegation}
              onHoverArticle={setHoveredArticleId}
              onSelectPin={handleSelectPin}
              onOpenArticle={(art) => handleOpenArticle(art, 'pratique', null)}
              onSelectDelegation={(id) => {
                setSelectedDelegation(id);
                setSelectedPinArticleId(null);
              }}
            />
          </aside>
        </div>
      </main>

      {/* Mobile Floating Centered Airbnb Toggle Pill ("Afficher la carte" / "Afficher la liste") */}
      <div className="pointer-events-none fixed bottom-5 left-0 right-0 z-30 flex justify-center lg:hidden">
        <button
          type="button"
          onClick={() => setMobileView((v) => (v === 'list' ? 'map' : 'list'))}
          className="focus-ring pointer-events-auto inline-flex items-center gap-2 rounded-full bg-[#1F5A38] px-5 py-3 text-[13.5px] font-semibold text-white shadow-[0_10px_28px_rgba(20,38,28,0.28)] transition-transform active:scale-95 hover:bg-[#164229]"
        >
          {mobileView === 'list' ? (
            <>
              <span>Afficher la carte</span>
              <MapIcon className="h-4 w-4" />
            </>
          ) : (
            <>
              <span>Afficher la liste</span>
              <List className="h-4 w-4" />
            </>
          )}
        </button>
      </div>

      {/* Accessible Article Reader Modal / Drawer */}
      {openArticle && (
        <ArticleReaderModal
          article={openArticle}
          initialTab={readerInitialTab}
          isBookmarked={bookmarks.includes(openArticle.id)}
          onToggleBookmark={() => handleToggleBookmark(openArticle.id)}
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
