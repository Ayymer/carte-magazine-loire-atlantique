import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ListFilter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  ARTICLES,
  CATEGORIES,
  FLAGSHIP_ARTICLES,
  type Article,
  type CategoryId,
  type FormatFilter,
} from './data/articles';
import { DELEGATIONS, type DelegationId } from './data/loireAtlantiqueGeo';
import { PondChrome, type WorkspaceViewMode } from './components/PondChrome';
import { PondRail, type RailSection } from './components/PondRail';
import { PondSidebar } from './components/PondSidebar';
import { PondGridCard } from './components/PondGridCard';
import { PondInspector } from './components/PondInspector';
import { LoireAtlantiqueMap } from './components/LoireAtlantiqueMap';
import { ArticleReaderModal, type ReaderTab } from './components/ArticleReaderModal';
import { CommandMenu } from './components/CommandMenu';

const BOOKMARKS_KEY = 'carte-mag-la-44:bookmarks';
const THEME_KEY = 'carte-mag-la-44:theme';

interface FilterSnapshot {
  delegation: DelegationId | null;
  category: CategoryId;
  format: FormatFilter;
  savedOnly: boolean;
  viewMode: WorkspaceViewMode;
}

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

function loadTheme(): 'light' | 'dark' {
  try {
    const raw = window.localStorage.getItem(THEME_KEY);
    return raw === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function getSlugFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const match = window.location.hash.match(/^#article=([a-z0-9-]+)$/i);
  return match ? match[1] : null;
}

export const App: React.FC = () => {
  // Pond workspace chrome state
  const [theme, setTheme] = useState<'light' | 'dark'>(loadTheme);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [viewMode, setViewMode] = useState<WorkspaceViewMode>('grid');
  const [compactGrid, setCompactGrid] = useState(false);
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const [commandMenuOpen, setCommandMenuOpen] = useState(false);

  // Filters
  const [selectedDelegation, setSelectedDelegation] = useState<DelegationId | null>(null);
  const [activeCategory, setActiveCategory] = useState<CategoryId>('tout');
  const [formatFilter, setFormatFilter] = useState<FormatFilter>('tous');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);

  // Selection, hover, bookmarks
  const [bookmarks, setBookmarks] = useState<string[]>(loadBookmarks);
  const [selectedArticleId, setSelectedArticleId] = useState<string>(ARTICLES[0].id);
  const [hoveredArticleId, setHoveredArticleId] = useState<string | null>(null);
  const [selectedPinArticleId, setSelectedPinArticleId] = useState<string | null>(null);

  // Full Reader & Parcours 10 min state
  const [openArticleId, setOpenArticleId] = useState<string | null>(null);
  const [readerInitialTab, setReaderInitialTab] = useState<ReaderTab>('pratique');
  const [parcoursIndex, setParcoursIndex] = useState<number | null>(null);

  // Navigation history stack (Pond back/forward buttons)
  const [history, setHistory] = useState<FilterSnapshot[]>([
    { delegation: null, category: 'tout', format: 'tous', savedOnly: false, viewMode: 'grid' },
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const cardRefs = useRef<Record<string, HTMLElement | null>>({});
  const filterBtnRef = useRef<HTMLDivElement>(null);

  // Apply theme to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Persist bookmarks locally
  useEffect(() => {
    try {
      window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore
    }
  }, [bookmarks]);

  // Close filter popover on outside click
  useEffect(() => {
    if (!filterPopoverOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (filterBtnRef.current && !filterBtnRef.current.contains(e.target as Node)) {
        setFilterPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [filterPopoverOpen]);

  // Global ⌘K / Ctrl+K shortcut for Pond Command Menu
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandMenuOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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
      if (found) {
        setSelectedArticleId(found.id);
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

  const pushSnapshot = useCallback(
    (next: Partial<FilterSnapshot>) => {
      const snapshot: FilterSnapshot = {
        delegation: next.delegation !== undefined ? next.delegation : selectedDelegation,
        category: next.category !== undefined ? next.category : activeCategory,
        format: next.format !== undefined ? next.format : formatFilter,
        savedOnly: next.savedOnly !== undefined ? next.savedOnly : savedOnly,
        viewMode: next.viewMode !== undefined ? next.viewMode : viewMode,
      };
      setSelectedDelegation(snapshot.delegation);
      setActiveCategory(snapshot.category);
      setFormatFilter(snapshot.format);
      setSavedOnly(snapshot.savedOnly);
      setViewMode(snapshot.viewMode);
      setSelectedPinArticleId(null);

      setHistory((prev) => {
        const sliced = prev.slice(0, historyIndex + 1);
        return [...sliced, snapshot];
      });
      setHistoryIndex((i) => i + 1);
    },
    [selectedDelegation, activeCategory, formatFilter, savedOnly, viewMode, historyIndex]
  );

  const applySnapshotOnly = (snap: FilterSnapshot) => {
    setSelectedDelegation(snap.delegation);
    setActiveCategory(snap.category);
    setFormatFilter(snap.format);
    setSavedOnly(snap.savedOnly);
    setViewMode(snap.viewMode);
    setSelectedPinArticleId(null);
  };

  const handleGoBack = () => {
    if (historyIndex <= 0) return;
    const prevIdx = historyIndex - 1;
    setHistoryIndex(prevIdx);
    applySnapshotOnly(history[prevIdx]);
  };

  const handleGoForward = () => {
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    setHistoryIndex(nextIdx);
    applySnapshotOnly(history[nextIdx]);
  };

  const handleOpenArticle = useCallback(
    (article: Article, tab: ReaderTab = 'pratique', parcoursStep: number | null = null) => {
      setSelectedArticleId(article.id);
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
    if (first) {
      handleOpenArticle(first, 'pratique', 0);
    }
  }, [handleOpenArticle]);

  const handleToggleBookmark = useCallback((articleId: string) => {
    setBookmarks((prev) =>
      prev.includes(articleId) ? prev.filter((id) => id !== articleId) : [...prev, articleId]
    );
  }, []);

  const countsByDelegation = useMemo(() => {
    const counts = {
      chateaubriant: 0,
      'saint-nazaire': 0,
      ancenis: 0,
      nantes: 0,
      'pays-de-retz': 0,
      vignoble: 0,
    } as Record<DelegationId, number>;
    for (const a of ARTICLES) counts[a.delegationId] += 1;
    return counts;
  }, []);

  const countsByCategory = useMemo(() => {
    const counts = {} as Record<CategoryId, number>;
    for (const cat of CATEGORIES) {
      if (cat.id === 'tout') {
        counts[cat.id] = ARTICLES.length;
      } else if (cat.id === 'audio') {
        counts[cat.id] = ARTICLES.filter((a) => a.hasAudio || a.format === 'audio').length;
      } else {
        counts[cat.id] = ARTICLES.filter((a) => a.categories.includes(cat.id)).length;
      }
    }
    return counts;
  }, []);

  // Filtered stories shared across Pond Grid, Interactive Map, and Inspector
  const filteredArticles = useMemo(() => {
    const q = normalizeText(searchQuery.trim());
    return ARTICLES.filter((art) => {
      if (selectedDelegation && art.delegationId !== selectedDelegation) return false;
      if (savedOnly && !bookmarks.includes(art.id)) return false;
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
        const hay = normalizeText(
          `${art.title} ${art.commune} ${art.delegationLabel} ${art.rubrique} ${art.localQuestion} ${art.excerpt} ${art.practicalSummary.headline}`
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedDelegation, activeCategory, formatFilter, searchQuery, savedOnly, bookmarks]);

  // Keep selectedArticleId synced with filtered list when possible
  const selectedArticle = useMemo(() => {
    const direct = filteredArticles.find((a) => a.id === selectedArticleId);
    if (direct) return direct;
    return filteredArticles[0] ?? ARTICLES.find((a) => a.id === selectedArticleId) ?? ARTICLES[0];
  }, [filteredArticles, selectedArticleId]);

  const handlePickRandom = () => {
    const pool = filteredArticles.length > 1 ? filteredArticles : ARTICLES;
    const candidates = pool.filter((a) => a.id !== selectedArticle?.id);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? pool[0];
    if (chosen) {
      setSelectedArticleId(chosen.id);
      setSelectedPinArticleId(chosen.id);
      setInspectorOpen(true);
    }
  };

  const handleResetAll = () => {
    setSearchQuery('');
    pushSnapshot({
      delegation: null,
      category: 'tout',
      format: 'tous',
      savedOnly: false,
    });
  };

  // Determine active rail highlight & breadcrumb label
  const activeRailSection: RailSection = savedOnly
    ? 'saved'
    : viewMode === 'map'
      ? 'map'
      : activeCategory === 'audio' || formatFilter === 'audio'
        ? 'audio'
        : formatFilter === 'en-images'
          ? 'images'
          : 'library';

  const breadcrumbLabel = useMemo(() => {
    if (savedOnly) return 'À lire';
    if (selectedDelegation) {
      return DELEGATIONS.find((d) => d.id === selectedDelegation)?.name ?? 'Loire-Atlantique';
    }
    if (activeCategory !== 'tout') {
      return CATEGORIES.find((c) => c.id === activeCategory)?.label ?? 'Tous les récits';
    }
    if (formatFilter === 'lecture-courte') return 'Lecture courte';
    if (formatFilter === 'en-images') return 'En images';
    if (formatFilter === 'audio') return 'Audio';
    return 'Tous les récits';
  }, [savedOnly, selectedDelegation, activeCategory, formatFilter]);

  const hasActiveFilters = Boolean(
    selectedDelegation || activeCategory !== 'tout' || formatFilter !== 'tous' || savedOnly || searchQuery.trim()
  );

  // Reader modal navigation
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

  const handleToggleSidebarResponsive = () => {
    if (window.innerWidth < 1024) {
      setMobileSidebarOpen((v) => !v);
    } else {
      setSidebarOpen((v) => !v);
    }
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[var(--ds-background-secondary)] text-[var(--ds-foreground-primary)]">
      {/* 1. POND TOP WINDOW CHROME BAR */}
      <PondChrome
        sidebarOpen={sidebarOpen}
        onToggleSidebar={handleToggleSidebarResponsive}
        inspectorOpen={inspectorOpen}
        onToggleInspector={() => setInspectorOpen((v) => !v)}
        canGoBack={historyIndex > 0}
        canGoForward={historyIndex < history.length - 1}
        onGoBack={handleGoBack}
        onGoForward={handleGoForward}
        breadcrumbLabel={breadcrumbLabel}
        breadcrumbCount={filteredArticles.length}
        viewMode={viewMode}
        onViewModeChange={(mode) => pushSnapshot({ viewMode: mode })}
        onOpenCommandMenu={() => setCommandMenuOpen(true)}
        onStartParcours={handleStartParcours}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
      />

      {/* 2. POND WORKSPACE SHELL: Far-Left Rail + Rounded Inner 3-Pane Window */}
      <div className="flex min-h-0 flex-1 overflow-hidden pb-1.5 pl-1.5 pr-1.5 sm:pb-2 sm:pl-0 sm:pr-2">
        {/* Far-left Icon Rail (desktop/tablet) */}
        <PondRail
          activeSection={activeRailSection}
          viewMode={viewMode}
          savedCount={bookmarks.length}
          onSelectLibrary={() => {
            setSearchQuery('');
            pushSnapshot({
              delegation: null,
              category: 'tout',
              format: 'tous',
              savedOnly: false,
              viewMode: 'grid',
            });
          }}
          onSelectMap={() => pushSnapshot({ viewMode: 'map' })}
          onSelectAudio={() =>
            pushSnapshot({
              delegation: null,
              category: 'audio',
              format: 'tous',
              savedOnly: false,
              viewMode: viewMode === 'map' ? 'grid' : viewMode,
            })
          }
          onSelectImages={() =>
            pushSnapshot({
              delegation: null,
              category: 'tout',
              format: 'en-images',
              savedOnly: false,
              viewMode: viewMode === 'map' ? 'grid' : viewMode,
            })
          }
          onSelectSaved={() =>
            pushSnapshot({
              delegation: null,
              category: 'tout',
              format: 'tous',
              savedOnly: true,
              viewMode: 'grid',
            })
          }
          onStartParcours={handleStartParcours}
          onPickRandom={handlePickRandom}
        />

        {/* Rounded Inner White Workspace Frame (Pond's signature container) */}
        <div
          style={{ boxShadow: 'var(--ds-shadow-window)' }}
          className="flex min-h-0 min-w-0 flex-1 overflow-hidden rounded-[12px] bg-[var(--ds-background-primary)]"
        >
          {/* Left Library Sidebar (Desktop) */}
          {sidebarOpen && (
            <div className="hidden h-full lg:block">
              <PondSidebar
                activeCategory={activeCategory}
                selectedDelegation={selectedDelegation}
                formatFilter={formatFilter}
                savedOnly={savedOnly}
                savedCount={bookmarks.length}
                countsByDelegation={countsByDelegation}
                countsByCategory={countsByCategory}
                onResetAll={handleResetAll}
                onSelectCategory={(cat) => pushSnapshot({ category: cat, savedOnly: false })}
                onSelectDelegation={(del) => pushSnapshot({ delegation: del, savedOnly: false })}
                onSelectFormat={(fmt) => pushSnapshot({ format: fmt, savedOnly: false })}
                onToggleSavedOnly={(en) => pushSnapshot({ savedOnly: en })}
                onStartParcours={handleStartParcours}
                onPickRandom={handlePickRandom}
              />
            </div>
          )}

          {/* CENTER STAGE: Pond Inline Search Chrome + Gallery / Split / Map */}
          <main className="flex min-h-0 min-w-0 flex-1 flex-col bg-[var(--ds-background-primary)]">
            {/* Pond 44px Search & Filter Toolbar */}
            <div className="flex h-[44px] shrink-0 items-center justify-between gap-2 border-b border-[var(--ds-border-subtle)] px-3.5">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <Search className="h-[14px] w-[14px] shrink-0 text-[var(--ds-foreground-tertiary)]" />
                <input
                  id="mag-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher une commune, un sujet, une question…"
                  aria-label="Rechercher dans la bibliothèque du magazine"
                  className="w-full min-w-0 bg-transparent text-[13px] text-[var(--ds-foreground-primary)] placeholder:text-[var(--ds-foreground-tertiary)] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Effacer la recherche"
                    className="focus-ring flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[var(--ds-foreground-tertiary)] hover:bg-[var(--ds-surface-secondary)] hover:text-[var(--ds-foreground-primary)]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              {/* Active Filter Chips (compact inline Pond chips) */}
              {hasActiveFilters && (
                <div className="hidden items-center gap-1 xl:flex">
                  {selectedDelegation && (
                    <button
                      type="button"
                      onClick={() => pushSnapshot({ delegation: null })}
                      className="inline-flex items-center gap-1 rounded-[6px] bg-[var(--ds-accent-tint)] px-2 py-0.5 text-[11px] font-medium text-[var(--ds-accent-foreground)]"
                    >
                      {DELEGATIONS.find((d) => d.id === selectedDelegation)?.shortName}
                      <X className="h-2.5 w-2.5" />
                    </button>
                  )}
                  {activeCategory !== 'tout' && (
                    <button
                      type="button"
                      onClick={() => pushSnapshot({ category: 'tout' })}
                      className="inline-flex items-center gap-1 rounded-[6px] bg-[var(--ds-surface-secondary)] px-2 py-0.5 text-[11px] font-medium text-[var(--ds-foreground-primary)]"
                    >
                      {CATEGORIES.find((c) => c.id === activeCategory)?.label}
                      <X className="h-2.5 w-2.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="px-1 text-[11px] text-[var(--ds-foreground-tertiary)] hover:text-[var(--ds-foreground-primary)]"
                  >
                    Réinitialiser
                  </button>
                </div>
              )}

              {/* Right Pond Toolbar Actions: Filter Popover + Density */}
              <div className="relative flex shrink-0 items-center gap-0.5" ref={filterBtnRef}>
                <button
                  type="button"
                  onClick={() => setFilterPopoverOpen((v) => !v)}
                  aria-expanded={filterPopoverOpen}
                  aria-label="Filtrer par format"
                  title="Filtrer par format"
                  className={`focus-ring flex h-7 w-7 items-center justify-center rounded-[7px] transition-colors ${
                    formatFilter !== 'tous' || filterPopoverOpen
                      ? 'bg-[var(--ds-accent-tint)] text-[var(--ds-accent-foreground)]'
                      : 'text-[var(--ds-foreground-tertiary)] hover:bg-[var(--ds-surface-secondary)] hover:text-[var(--ds-foreground-primary)]'
                  }`}
                >
                  <ListFilter className="h-[14px] w-[14px]" />
                </button>

                {viewMode !== 'map' && (
                  <button
                    type="button"
                    onClick={() => setCompactGrid((c) => !c)}
                    aria-pressed={compactGrid}
                    aria-label="Densité de la grille"
                    title={compactGrid ? 'Grille standard' : 'Grille compacte'}
                    className={`focus-ring hidden h-7 w-7 items-center justify-center rounded-[7px] transition-colors sm:flex ${
                      compactGrid
                        ? 'bg-[var(--ds-surface-secondary)] text-[var(--ds-foreground-primary)]'
                        : 'text-[var(--ds-foreground-tertiary)] hover:bg-[var(--ds-surface-secondary)] hover:text-[var(--ds-foreground-primary)]'
                    }`}
                  >
                    <SlidersHorizontal className="h-[14px] w-[14px]" />
                  </button>
                )}

                {/* Pond Filter Menu Popover */}
                {filterPopoverOpen && (
                  <div
                    role="dialog"
                    aria-label="Filtrer les récits par format"
                    style={{ boxShadow: 'var(--ds-shadow-popover)' }}
                    className="animate-popover absolute right-0 top-[calc(100%+6px)] z-40 w-[210px] rounded-[10px] bg-[var(--ds-background-elevated)] p-1.5"
                  >
                    <div className="px-2 py-1 text-[11px] font-medium text-[var(--ds-foreground-tertiary)]">
                      Format
                    </div>
                    {(
                      [
                        { id: 'tous', label: 'Tous les formats' },
                        { id: 'lecture-courte', label: 'Lecture courte' },
                        { id: 'audio', label: 'Audio' },
                        { id: 'en-images', label: 'En images' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          pushSnapshot({ format: opt.id });
                          setFilterPopoverOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-[7px] px-2 py-1.5 text-left text-[12.5px] transition-colors ${
                          formatFilter === opt.id
                            ? 'bg-[var(--ds-accent-tint)] font-medium text-[var(--ds-accent-foreground)]'
                            : 'text-[var(--ds-foreground-primary)] hover:bg-[var(--ds-surface-primary)]'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {formatFilter === opt.id && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[var(--ds-accent)]" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* STAGE CANVAS: Grid, Split (Grid + Map), or Full Map */}
            <div className="flex min-h-0 flex-1 overflow-hidden">
              {/* Pond Visual Archive Grid (shown in 'grid' and 'split' modes) */}
              {viewMode !== 'map' && (
                <div
                  className={`pond-scroll flex-1 overflow-y-auto p-4 ${
                    viewMode === 'split' ? 'border-r border-[var(--ds-border-subtle)]' : ''
                  }`}
                >
                  {filteredArticles.length > 0 ? (
                    <div
                      className={`grid gap-x-3.5 gap-y-5 ${
                        viewMode === 'split'
                          ? 'grid-cols-2 xl:grid-cols-2'
                          : compactGrid
                            ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5'
                            : 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-4'
                      }`}
                    >
                      {filteredArticles.map((article) => (
                        <PondGridCard
                          key={article.id}
                          article={article}
                          compact={compactGrid}
                          isSelected={selectedArticle?.id === article.id}
                          isHovered={hoveredArticleId === article.id}
                          isBookmarked={bookmarks.includes(article.id)}
                          onHoverChange={(h) => setHoveredArticleId(h ? article.id : null)}
                          onSelect={() => {
                            setSelectedArticleId(article.id);
                            setSelectedPinArticleId(article.id);
                            // On narrow mobile screens without side inspector, tap opens the calm reader directly
                            if (window.innerWidth < 1024) {
                              handleOpenArticle(article, 'pratique', null);
                            }
                          }}
                          onOpenReader={() => handleOpenArticle(article, 'pratique', null)}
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
                    <div className="flex h-full min-h-[280px] flex-col items-center justify-center text-center">
                      <p className="text-[14px] font-medium text-[var(--ds-foreground-primary)]">
                        Aucun récit trouvé
                      </p>
                      <p className="mt-1 max-w-xs text-[12.5px] text-[var(--ds-foreground-tertiary)]">
                        Essayez une autre commune, délégation ou réinitialisez les filtres actifs.
                      </p>
                      <button
                        type="button"
                        onClick={handleResetAll}
                        className="focus-ring mt-4 inline-flex items-center gap-1.5 rounded-[8px] bg-[var(--ds-accent)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--ds-accent-contrast)] hover:bg-[var(--ds-accent-hover)]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Afficher les 12 récits
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Interactive Green Loire-Atlantique Map (shown in 'split' and 'map' modes) */}
              {viewMode !== 'grid' && (
                <div className={viewMode === 'split' ? 'hidden w-[52%] lg:block' : 'flex-1'}>
                  <LoireAtlantiqueMap
                    articles={filteredArticles}
                    hoveredArticleId={hoveredArticleId}
                    selectedPinArticleId={selectedPinArticleId}
                    selectedDelegation={selectedDelegation}
                    onHoverArticle={setHoveredArticleId}
                    onSelectPin={(id) => {
                      setSelectedPinArticleId(id);
                      if (id) {
                        setSelectedArticleId(id);
                        const cardEl = cardRefs.current[id];
                        cardEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                      }
                    }}
                    onOpenArticle={(art) => handleOpenArticle(art, 'pratique', null)}
                    onSelectDelegation={(del) => pushSnapshot({ delegation: del, savedOnly: false })}
                  />
                </div>
              )}
            </div>
          </main>

          {/* RIGHT POND INSPECTOR (Desktop) */}
          {inspectorOpen && (
            <div className="hidden h-full lg:block">
              <PondInspector
                article={selectedArticle}
                isBookmarked={Boolean(selectedArticle && bookmarks.includes(selectedArticle.id))}
                onToggleBookmark={handleToggleBookmark}
                onOpenFullReader={(art, tab) => handleOpenArticle(art, tab ?? 'pratique', null)}
                onSelectDelegation={(del) => pushSnapshot({ delegation: del, savedOnly: false })}
                onSelectCategory={(cat) => pushSnapshot({ category: cat, savedOnly: false })}
                onSelectArticle={(id) => {
                  setSelectedArticleId(id);
                  setSelectedPinArticleId(id);
                }}
                onOpenMapView={() => pushSnapshot({ viewMode: 'map' })}
              />
            </div>
          )}
        </div>
      </div>

      {/* MOBILE SLIDE-OVER SIDEBAR DRAWER */}
      {mobileSidebarOpen && (
        <div
          role="presentation"
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-50 flex bg-black/35 backdrop-blur-[2px] lg:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="h-full max-w-[82vw] shadow-2xl"
          >
            <PondSidebar
              activeCategory={activeCategory}
              selectedDelegation={selectedDelegation}
              formatFilter={formatFilter}
              savedOnly={savedOnly}
              savedCount={bookmarks.length}
              countsByDelegation={countsByDelegation}
              countsByCategory={countsByCategory}
              onResetAll={handleResetAll}
              onSelectCategory={(cat) => pushSnapshot({ category: cat, savedOnly: false })}
              onSelectDelegation={(del) => pushSnapshot({ delegation: del, savedOnly: false })}
              onSelectFormat={(fmt) => pushSnapshot({ format: fmt, savedOnly: false })}
              onToggleSavedOnly={(en) => pushSnapshot({ savedOnly: en })}
              onStartParcours={handleStartParcours}
              onPickRandom={handlePickRandom}
              onAfterMobileSelect={() => setMobileSidebarOpen(false)}
            />
          </div>
        </div>
      )}

      {/* POND ⌘K COMMAND MENU */}
      <CommandMenu
        open={commandMenuOpen}
        theme={theme}
        onClose={() => setCommandMenuOpen(false)}
        onSelectArticle={(art) => {
          setSelectedArticleId(art.id);
          setSelectedPinArticleId(art.id);
          handleOpenArticle(art, 'pratique', null);
        }}
        onSelectDelegation={(del) => pushSnapshot({ delegation: del, savedOnly: false })}
        onChangeViewMode={(mode) => pushSnapshot({ viewMode: mode })}
        onStartParcours={handleStartParcours}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
      />

      {/* FULL ACCESSIBLE ARTICLE READER & PARCOURS 10 MIN MODAL */}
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
