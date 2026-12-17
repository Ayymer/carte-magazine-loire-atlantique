import { useCallback, useEffect, useMemo, useState } from 'react';
import { StickyAudioPlayer } from '@/components/audio/StickyAudioPlayer';
import { GlobalSearchDialog } from '@/components/layout/GlobalSearchDialog';
import { TopNav } from '@/components/layout/TopNav';
import { Icon, WarningFilled } from '@/components/lime/icon';
import { Button } from '@/components/lime/ui/button';
import {
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyIcon,
  EmptyTitle,
} from '@/components/lime/ui/empty';
import { Skeleton } from '@/components/lime/ui/skeleton';
import { TooltipProvider } from '@/components/lime/ui/tooltip';
import {
  buildCommuneStats,
  buildIssueSummaries,
  computeCorpusMetrics,
  loadCorpus,
  type ArchiveScopeFilter,
  type CorpusArticle,
} from '@/data/corpus';
import type { DelegationId } from '@/data/loireAtlantiqueGeo';
import { resolvePodcastEpisodes, type PodcastEpisode } from '@/data/podcasts';
import { LimePortalProvider } from '@/lib/lime/portal';
import { useHashRoute } from '@/lib/router';
import { AboutView } from '@/views/AboutView';
import { ArticleDetailView } from '@/views/ArticleDetailView';
import { ArticlesView } from '@/views/ArticlesView';
import { MagazineView } from '@/views/MagazineView';
import { MapHomeView } from '@/views/MapHomeView';
import { PodcastsView } from '@/views/PodcastsView';

type ThemeMode = 'light' | 'dark';

const VALID_ARCHIVE_SCOPES = new Set<ArchiveScopeFilter>([
  'tous',
  'localises',
  'commune-unique',
  'multi-communes',
  'departemental',
  'delegation',
]);

const VALID_DELEGATIONS = new Set<DelegationId>([
  'chateaubriant',
  'saint-nazaire',
  'ancenis',
  'nantes',
  'pays-de-retz',
  'vignoble',
]);

function readInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem('mag44-theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export function App() {
  const { route, navigate } = useHashRoute();

  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);
  const [corpus, setCorpus] = useState<CorpusArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  // Persistent podcast concept player state (simulated timer, zero synthetic TTS)
  const [activeEpisodeId, setActiveEpisodeId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  // Sync data-theme on <html> + persist
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('mag44-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const fetchData = useCallback(() => {
    setLoading(true);
    setLoadError(null);
    loadCorpus()
      .then((data) => {
        setCorpus(data);
        setLoading(false);
      })
      .catch((err) => {
        setLoadError(err instanceof Error ? err.message : 'Erreur de chargement du corpus.');
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Global Cmd+K / Ctrl+K quick search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const metrics = useMemo(() => computeCorpusMetrics(corpus), [corpus]);
  const communeStats = useMemo(() => buildCommuneStats(corpus), [corpus]);
  const issueSummaries = useMemo(() => buildIssueSummaries(corpus), [corpus]);
  const podcastEpisodes = useMemo(() => resolvePodcastEpisodes(corpus), [corpus]);

  const activeEpisode = useMemo(
    () =>
      activeEpisodeId
        ? podcastEpisodes.find((ep) => ep.id === activeEpisodeId) ?? null
        : null,
    [activeEpisodeId, podcastEpisodes]
  );

  // Simulated timer for honest Phase 3 audio concept player (silent, zero TTS)
  useEffect(() => {
    if (!isPlaying || !activeEpisode) return undefined;
    const interval = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= activeEpisode.durationSec) {
          setIsPlaying(false);
          return activeEpisode.durationSec;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [activeEpisode, isPlaying]);

  const handleSelectEpisode = useCallback(
    (episode: PodcastEpisode) => {
      if (episode.id === activeEpisodeId) {
        setIsPlaying((prev) => !prev);
        return;
      }
      setActiveEpisodeId(episode.id);
      setElapsedSec(0);
      setIsPlaying(true);
    },
    [activeEpisodeId]
  );

  const handleTogglePlay = useCallback(() => {
    if (!activeEpisode) return;
    if (!isPlaying && elapsedSec >= activeEpisode.durationSec) {
      setElapsedSec(0);
    }
    setIsPlaying((prev) => !prev);
  }, [activeEpisode, elapsedSec, isPlaying]);

  const handleClosePlayer = useCallback(() => {
    setIsPlaying(false);
    setActiveEpisodeId(null);
    setElapsedSec(0);
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const hasActivePlayer = activeEpisode !== null;

  // Route query params
  const mapCommuneParam = route.name === 'map' ? route.params.get('commune') : null;
  const mapIssueRaw = route.name === 'map' ? route.params.get('issue') : null;
  const mapIssueParam =
    mapIssueRaw && /^\d+$/.test(mapIssueRaw) ? Number.parseInt(mapIssueRaw, 10) : null;

  const rawArticleScope = route.name === 'articles' ? route.params.get('scope') : null;
  const initialArticleScope: ArchiveScopeFilter =
    rawArticleScope && VALID_ARCHIVE_SCOPES.has(rawArticleScope as ArchiveScopeFilter)
      ? (rawArticleScope as ArchiveScopeFilter)
      : 'tous';

  const rawArticleDelegation = route.name === 'articles' ? route.params.get('delegation') : null;
  const initialArticleDelegation: DelegationId | null =
    rawArticleDelegation && VALID_DELEGATIONS.has(rawArticleDelegation as DelegationId)
      ? (rawArticleDelegation as DelegationId)
      : null;

  const initialArticleRubrique = route.name === 'articles' ? route.params.get('rubrique') : null;

  return (
    <div className="lime min-h-dvh bg-page text-fg" data-theme={theme}>
      <LimePortalProvider>
        <TooltipProvider>
          <TopNav
            route={route}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onOpenSearch={() => setSearchOpen(true)}
            onNavigate={navigate}
          />

          {loading ? (
            <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 pt-24 pb-16 sm:px-6">
              <Skeleton className="h-9 w-72" />
              <Skeleton className="h-5 w-full max-w-xl" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Skeleton className="h-56 w-full" />
                <Skeleton className="h-56 w-full" />
                <Skeleton className="h-56 w-full" />
              </div>
            </main>
          ) : loadError ? (
            <main className="mx-auto w-full max-w-2xl px-4 pt-24 pb-16 sm:px-6">
              <Empty>
                <EmptyIcon>
                  <Icon icon={WarningFilled} size={24} />
                </EmptyIcon>
                <EmptyTitle>Impossible de charger les articles</EmptyTitle>
                <EmptyDescription>{loadError}</EmptyDescription>
                <EmptyActions>
                  <Button variant="primary" size="md" onClick={fetchData}>
                    Réessayer
                  </Button>
                </EmptyActions>
              </Empty>
            </main>
          ) : (
            <>
              {route.name === 'map' && (
                <MapHomeView
                  corpus={corpus}
                  communeStats={communeStats}
                  theme={theme}
                  initialCommuneCode={mapCommuneParam}
                  initialIssueNumber={mapIssueParam}
                  hasActivePlayer={hasActivePlayer}
                  onNavigate={navigate}
                />
              )}

              {route.name === 'articles' && (
                <ArticlesView
                  corpus={corpus}
                  metrics={metrics}
                  initialScope={initialArticleScope}
                  initialDelegation={initialArticleDelegation}
                  initialRubrique={initialArticleRubrique}
                  hasActivePlayer={hasActivePlayer}
                  onNavigate={navigate}
                />
              )}

              {route.name === 'article' && (
                <ArticleDetailView
                  slug={route.slug}
                  corpus={corpus}
                  podcastEpisodes={podcastEpisodes}
                  hasActivePlayer={hasActivePlayer}
                  onPlayEpisode={handleSelectEpisode}
                  onNavigate={navigate}
                />
              )}

              {route.name === 'podcasts' && (
                <PodcastsView
                  episodes={podcastEpisodes}
                  activeEpisodeId={activeEpisodeId}
                  isPlaying={isPlaying}
                  hasActivePlayer={hasActivePlayer}
                  onSelectEpisode={handleSelectEpisode}
                  onNavigate={navigate}
                />
              )}

              {(route.name === 'magazine' || route.name === 'magazine-issue') && (
                <MagazineView
                  issues={issueSummaries}
                  corpus={corpus}
                  selectedIssueNumber={
                    route.name === 'magazine-issue' ? route.issueNumber : null
                  }
                  hasActivePlayer={hasActivePlayer}
                  onNavigate={navigate}
                />
              )}

              {route.name === 'about' && (
                <AboutView
                  metrics={metrics}
                  hasActivePlayer={hasActivePlayer}
                  onNavigate={navigate}
                />
              )}
            </>
          )}

          {/* Persistent sticky Lime audio player bar across all tabs */}
          {activeEpisode && (
            <StickyAudioPlayer
              episode={activeEpisode}
              isPlaying={isPlaying}
              elapsedSec={elapsedSec}
              onTogglePlay={handleTogglePlay}
              onSeek={setElapsedSec}
              onClose={handleClosePlayer}
              onNavigate={navigate}
            />
          )}

          {/* Global Cmd+K search dialog (always mounted per dialog-controlled rule) */}
          <GlobalSearchDialog
            open={searchOpen}
            onOpenChange={setSearchOpen}
            corpus={corpus}
            communeStats={communeStats}
            onNavigate={navigate}
          />
        </TooltipProvider>
      </LimePortalProvider>
    </div>
  );
}
