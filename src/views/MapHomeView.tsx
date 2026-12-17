import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Add,
  ArrowRight,
  CenterCircle,
  ChevronDown,
  ChevronUp,
  Close,
  Earth,
  Information,
  Layers,
  Link as LinkIconGlyph,
  List as ListIconGlyph,
  Location,
  Subtract,
} from '@/components/lime/icon';
import { Icon } from '@/components/lime/icon';
import { Badge } from '@/components/lime/ui/badge';
import { Button } from '@/components/lime/ui/button';
import { Card, CardContent } from '@/components/lime/ui/card';
import { Chip } from '@/components/lime/ui/chip';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/lime/ui/combobox';
import {
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyIcon,
  EmptyTitle,
} from '@/components/lime/ui/empty';
import { Input } from '@/components/lime/ui/input';
import { List, ListItem } from '@/components/lime/ui/list';
import { Segmented, SegmentedItem } from '@/components/lime/ui/segmented';
import { Separator } from '@/components/lime/ui/separator';
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  useSheetSide,
} from '@/components/lime/ui/sheet';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/lime/ui/tooltip';
import {
  LoireAtlantiqueCanvasMap,
  type LoireAtlantiqueCanvasMapHandle,
} from '@/components/map/LoireAtlantiqueCanvasMap';
import { MapScaleBar, type MapScaleBarHandle } from '@/components/map/MapScaleBar';
import type { LinkedArcSpec } from '@/components/map/mapEngine';
import { DELEGATIONS } from '@/data/loireAtlantiqueGeo';
import {
  COMMUNE_BY_CODE,
  DELEGATION_NAME_BY_ID,
  formatNumberFr,
  normalizeText,
  type CommuneStats,
  type CorpusArticle,
  type MapScopeFilter,
} from '@/data/corpus';
import { cn } from '@/lib/lime/utils';

type DirectorySort = 'articles' | 'alpha' | 'uncovered' | 'delegation';
type DrawerMode = 'commune' | 'directory';

interface FilteredCommuneRow {
  stat: CommuneStats;
  activeCount: number;
}

export interface MapHomeViewProps {
  corpus: CorpusArticle[];
  communeStats: CommuneStats[];
  theme: 'light' | 'dark';
  initialCommuneCode: string | null;
  initialIssueNumber: number | null;
  hasActivePlayer: boolean;
  onNavigate: (hash: string) => void;
}

function syncMapHash(communeCode: string | null, issueNumber: number | null): void {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams();
  if (communeCode) params.set('commune', communeCode);
  if (issueNumber !== null) params.set('issue', String(issueNumber));
  const query = params.toString();
  const nextHash = query ? `#/?${query}` : '#/';
  if (window.location.hash !== nextHash) {
    window.history.replaceState(null, '', nextHash);
  }
}

export function MapHomeView({
  corpus,
  communeStats,
  theme,
  initialCommuneCode,
  initialIssueNumber,
  hasActivePlayer,
  onNavigate,
}: MapHomeViewProps) {
  const mapRef = useRef<LoireAtlantiqueCanvasMapHandle | null>(null);
  const scaleBarRef = useRef<MapScaleBarHandle | null>(null);
  const isMobileSheet = useSheetSide('auto') === 'bottom';

  const [scope, setScope] = useState<MapScopeFilter>('carte');
  const [issueFilter, setIssueFilter] = useState<number | null>(initialIssueNumber);
  const [selectedCommuneCode, setSelectedCommuneCode] = useState<string | null>(initialCommuneCode);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(Boolean(initialCommuneCode));
  const [drawerMode, setDrawerMode] = useState<DrawerMode>('commune');
  const [sheetExpanded, setSheetExpanded] = useState<boolean>(false);
  const [hoveredArticleId, setHoveredArticleId] = useState<string | null>(null);
  const [pinnedArticleId, setPinnedArticleId] = useState<string | null>(null);
  const [directorySort, setDirectorySort] = useState<DirectorySort>('articles');
  const [directoryQuery, setDirectoryQuery] = useState('');
  const [comboQuery, setComboQuery] = useState('');
  const [showIntroPill, setShowIntroPill] = useState(() => {
    try {
      return window.sessionStorage.getItem('mag44-map-intro-dismissed') !== '1';
    } catch {
      return true;
    }
  });
  const [showLegend, setShowLegend] = useState(false);
  const [emphasizeUncovered, setEmphasizeUncovered] = useState(false);

  // Sync URL query params (?commune=44027 or ?issue=195) when arriving from another route
  useEffect(() => {
    if (initialCommuneCode && COMMUNE_BY_CODE.has(initialCommuneCode)) {
      setSelectedCommuneCode(initialCommuneCode);
      setPinnedArticleId(null);
      setDrawerMode('commune');
      setDrawerOpen(true);
      setSheetExpanded(false);
      const id = requestAnimationFrame(() => {
        mapRef.current?.flyToCommune(initialCommuneCode, true);
      });
      return () => cancelAnimationFrame(id);
    }
    return undefined;
  }, [initialCommuneCode]);

  useEffect(() => {
    setIssueFilter(initialIssueNumber);
  }, [initialIssueNumber]);

  const isScopeFiltered = scope !== 'carte' || issueFilter !== null;

  // Total counts across the full 20-issue corpus (identifies the 28 silent communes accurately)
  const totalCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of communeStats) {
      map.set(s.commune.code, s.articleCount);
    }
    return map;
  }, [communeStats]);

  // Filtered articles on the map
  const mapArticles = useMemo(() => {
    return corpus.filter((a) => {
      if (a.geoScope !== 'commune-unique' && a.geoScope !== 'multi-communes') return false;
      if (issueFilter !== null && a.issueNumber !== issueFilter) return false;
      if (scope === 'multi-communes' && !a.isMultiCommune) return false;
      if (scope === 'mag195' && !(a.issueNumber === 195 && a.isCuratedPhoto)) return false;
      return true;
    });
  }, [corpus, issueFilter, scope]);

  // Per-commune counts for the active filter
  const articleCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of mapArticles) {
      for (const code of a.communeCodes) {
        map.set(code, (map.get(code) ?? 0) + 1);
      }
    }
    return map;
  }, [mapArticles]);

  // Active highlight subset when filtering by issue, multi-communes, or #195
  const activeCommuneSet = useMemo(() => {
    if (!isScopeFiltered) return null;
    const set = new Set<string>();
    for (const code of articleCounts.keys()) set.add(code);
    return set;
  }, [articleCounts, isScopeFiltered]);

  // Filtered commune rows reflecting the active scope counts
  const filteredCommuneRows = useMemo<FilteredCommuneRow[]>(() => {
    return communeStats.map((stat) => ({
      stat,
      activeCount: articleCounts.get(stat.commune.code) ?? 0,
    }));
  }, [articleCounts, communeStats]);

  // Selected commune stats & articles
  const selectedCommuneStat = useMemo(() => {
    if (!selectedCommuneCode) return null;
    return communeStats.find((s) => s.commune.code === selectedCommuneCode) ?? null;
  }, [communeStats, selectedCommuneCode]);

  const selectedCommuneRow = useMemo(() => {
    if (!selectedCommuneCode) return null;
    return filteredCommuneRows.find((r) => r.stat.commune.code === selectedCommuneCode) ?? null;
  }, [filteredCommuneRows, selectedCommuneCode]);

  const selectedCommuneArticles = useMemo(() => {
    if (!selectedCommuneCode) return [];
    return mapArticles
      .filter((a) => a.communeCodes.includes(selectedCommuneCode))
      .sort((a, b) => {
        if (a.issueNumber !== b.issueNumber) return b.issueNumber - a.issueNumber;
        if (a.isCuratedPhoto !== b.isCuratedPhoto) return a.isCuratedPhoto ? -1 : 1;
        return a.title.localeCompare(b.title, 'fr');
      });
  }, [mapArticles, selectedCommuneCode]);

  const pinnedArticle = useMemo(() => {
    if (!pinnedArticleId) return null;
    return corpus.find((a) => a.id === pinnedArticleId) ?? null;
  }, [corpus, pinnedArticleId]);

  // Multi-commune curved arcs: hovered article > pinned article > selected commune's multi-commune network
  // Persists even when the sheet is collapsed so mobile users can inspect the full-screen map!
  const linkedArcs = useMemo<LinkedArcSpec | null>(() => {
    const focusArticleId = hoveredArticleId ?? pinnedArticleId;
    if (focusArticleId) {
      const target = corpus.find((a) => a.id === focusArticleId);
      if (target && target.communeCodes.length > 1) {
        const fromCode =
          selectedCommuneCode && target.communeCodes.includes(selectedCommuneCode)
            ? selectedCommuneCode
            : target.primaryCommuneCode;
        return {
          fromCode,
          toCodes: target.communeCodes.filter((c) => c !== fromCode),
          emphasis: 'article',
        };
      }
    }
    if (selectedCommuneCode) {
      const coMentioned = new Set<string>();
      for (const a of selectedCommuneArticles) {
        if (!a.isMultiCommune) continue;
        for (const code of a.communeCodes) {
          if (code !== selectedCommuneCode) coMentioned.add(code);
        }
      }
      if (coMentioned.size > 0) {
        return {
          fromCode: selectedCommuneCode,
          toCodes: [...coMentioned].slice(0, 14),
          emphasis: 'commune',
        };
      }
    }
    return null;
  }, [corpus, hoveredArticleId, pinnedArticleId, selectedCommuneArticles, selectedCommuneCode]);

  // Combobox commune search items (sorted & counted by active filtered scope)
  const comboItems = useMemo(() => {
    const q = normalizeText(comboQuery.trim());
    const base = isScopeFiltered
      ? filteredCommuneRows.filter((r) => r.activeCount > 0 || q.length > 0)
      : filteredCommuneRows;
    const sorted = [...base].sort(
      (a, b) =>
        b.activeCount - a.activeCount ||
        a.stat.commune.name.localeCompare(b.stat.commune.name, 'fr')
    );
    if (!q) return sorted.slice(0, 40);
    return sorted
      .filter(
        (r) =>
          normalizeText(r.stat.commune.name).includes(q) ||
          r.stat.commune.postalCode.startsWith(q) ||
          normalizeText(r.stat.delegationName).includes(q)
      )
      .slice(0, 40);
  }, [comboQuery, filteredCommuneRows, isScopeFiltered]);

  // Sortable Par commune directory list (always aligned with active scope counts)
  const directoryRows = useMemo(() => {
    const q = normalizeText(directoryQuery.trim());
    let list = filteredCommuneRows.filter((r) => {
      if (directorySort === 'uncovered') {
        if (r.stat.articleCount > 0) return false;
      } else if (isScopeFiltered && r.activeCount === 0) {
        return false;
      }
      if (!q) return true;
      return (
        normalizeText(r.stat.commune.name).includes(q) ||
        r.stat.commune.postalCode.startsWith(q) ||
        normalizeText(r.stat.delegationName).includes(q)
      );
    });

    if (directorySort === 'articles') {
      list = [...list].sort(
        (a, b) =>
          b.activeCount - a.activeCount ||
          b.stat.articleCount - a.stat.articleCount ||
          a.stat.commune.name.localeCompare(b.stat.commune.name, 'fr')
      );
    } else if (directorySort === 'alpha' || directorySort === 'uncovered') {
      list = [...list].sort((a, b) =>
        a.stat.commune.name.localeCompare(b.stat.commune.name, 'fr')
      );
    } else if (directorySort === 'delegation') {
      list = [...list].sort(
        (a, b) =>
          a.stat.delegationName.localeCompare(b.stat.delegationName, 'fr') ||
          b.activeCount - a.activeCount ||
          a.stat.commune.name.localeCompare(b.stat.commune.name, 'fr')
      );
    }
    return list;
  }, [directoryQuery, directorySort, filteredCommuneRows, isScopeFiltered]);

  const groupedByDelegation = useMemo(() => {
    if (directorySort !== 'delegation') return null;
    return DELEGATIONS.map((del) => ({
      id: del.id,
      name: del.name,
      items: directoryRows.filter((r) => r.stat.commune.delegationId === del.id),
    })).filter((g) => g.items.length > 0);
  }, [directoryRows, directorySort]);

  const handleSelectCommune = useCallback(
    (code: string) => {
      if (!COMMUNE_BY_CODE.has(code)) return;
      setSelectedCommuneCode(code);
      setHoveredArticleId(null);
      setPinnedArticleId(null);
      setDrawerMode('commune');
      setDrawerOpen(true);
      setSheetExpanded(false);
      setEmphasizeUncovered(false);
      syncMapHash(code, issueFilter);
      mapRef.current?.flyToCommune(code, true);
    },
    [issueFilter]
  );

  const handleClearSelection = useCallback(() => {
    setSelectedCommuneCode(null);
    setHoveredArticleId(null);
    setPinnedArticleId(null);
    setDrawerOpen(false);
    syncMapHash(null, issueFilter);
    mapRef.current?.resetView();
  }, [issueFilter]);

  const handleScopeChange = useCallback((nextVal: string) => {
    const nextScope = nextVal as MapScopeFilter;
    setScope(nextScope);
    setEmphasizeUncovered(false);
    setPinnedArticleId(null);
    if (nextScope !== 'carte') {
      setDirectorySort((prev) => (prev === 'uncovered' ? 'articles' : prev));
    }
  }, []);

  const handleOpenDirectory = useCallback((initialSort?: DirectorySort) => {
    if (initialSort) {
      setDirectorySort(initialSort);
      if (initialSort === 'uncovered') {
        setEmphasizeUncovered(true);
      }
    }
    setDrawerMode('directory');
    setDrawerOpen(true);
    setSheetExpanded(false);
  }, []);

  const handleTogglePinArticleArcs = useCallback(
    (article: CorpusArticle) => {
      if (pinnedArticleId === article.id) {
        setPinnedArticleId(null);
        if (selectedCommuneCode) {
          mapRef.current?.flyToCommune(selectedCommuneCode, drawerOpen);
        }
        return;
      }
      setPinnedArticleId(article.id);
      if (isMobileSheet) {
        setSheetExpanded(false);
      }
      mapRef.current?.flyToCommunes(article.communeCodes, true);
    },
    [drawerOpen, isMobileSheet, pinnedArticleId, selectedCommuneCode]
  );

  const handleDismissIntro = () => {
    setShowIntroPill(false);
    try {
      window.sessionStorage.setItem('mag44-map-intro-dismissed', '1');
    } catch {
      // ignore storage errors
    }
  };

  const handleClearIssueFilter = () => {
    setIssueFilter(null);
    syncMapHash(selectedCommuneCode, null);
    if (!selectedCommuneCode) {
      onNavigate('#/');
    }
  };

  // Isolated ref update: zoom never triggers a React re-render of MapHomeView or the drawer
  const handleScaleChange = useCallback((km: number, px: number) => {
    scaleBarRef.current?.update(km, px);
  }, []);

  const uncoveredCount = useMemo(
    () => communeStats.filter((s) => s.articleCount === 0).length,
    [communeStats]
  );

  const scopeLabel =
    scope === 'multi-communes'
      ? 'Multi-communes'
      : scope === 'mag195'
        ? '#195 illustrés'
        : 'Carte · 20 numéros';

  const selectedArticleCountAll = selectedCommuneStat?.articleCount ?? 0;
  const shouldShowIntro =
    showIntroPill && !drawerOpen && issueFilter === null && selectedCommuneCode === null;
  const zoomButtonSize = isMobileSheet ? 'icon-lg' : 'icon';
  const showFloatingSelectionPill =
    !drawerOpen && (selectedCommuneStat !== null || pinnedArticle !== null);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-surface">
      {/* Full-bleed 60-120fps HTML5 Canvas map */}
      <LoireAtlantiqueCanvasMap
        ref={mapRef}
        articleCounts={articleCounts}
        totalCounts={totalCounts}
        selectedCommuneCode={selectedCommuneCode}
        linkedArcs={linkedArcs}
        activeCommuneSet={activeCommuneSet}
        emphasizeUncovered={emphasizeUncovered}
        theme={theme}
        onSelectCommune={handleSelectCommune}
        onScaleChange={handleScaleChange}
      />

      {/* Top stacked status area below floating nav (zero overlap on 390px mobile) */}
      {(shouldShowIntro || issueFilter !== null) && (
        <div className="pointer-events-none fixed inset-x-0 top-18 z-20 flex flex-col items-center gap-2 px-3 sm:top-20">
          {issueFilter !== null && (
            <div className="pointer-events-auto flex items-center gap-2 rounded-control border border-line-strong bg-raised py-1 ps-3 pe-1.5 text-sm shadow-card">
              <Badge variant="accent">N° {issueFilter}</Badge>
              <span className="text-fg-2 tabular-nums">
                {formatNumberFr(mapArticles.length)} articles localisés
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Retirer le filtre de numéro"
                onClick={handleClearIssueFilter}
              >
                <Icon icon={Close} size={16} />
              </Button>
            </div>
          )}

          {shouldShowIntro && (
            <div className="pointer-events-auto inline-flex items-center gap-2 rounded-control border border-line bg-raised py-1.5 ps-3.5 pe-2 text-xs font-medium text-fg shadow-card">
              <span className="tabular-nums">
                1 153 articles · 20 numéros · Cliquez une commune
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Masquer l’indication"
                onClick={handleDismissIntro}
              >
                <Icon icon={Close} size={12} />
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Floating bottom-center area: compact active-selection pill + Lime search/scope bar */}
      <div
        className={cn(
          'pointer-events-none fixed inset-x-0 z-20 flex flex-col items-center gap-2 px-3 sm:px-4',
          hasActivePlayer ? 'bottom-28 sm:bottom-24' : 'bottom-4 sm:bottom-6'
        )}
      >
        {/* Keeps active commune / pinned multi-commune arcs controllable when drawer is collapsed */}
        {showFloatingSelectionPill && (
          <div className="pointer-events-auto flex max-w-full items-center gap-2 rounded-control border border-line-strong bg-raised py-1.5 ps-3 pe-1.5 shadow-card">
            <Icon icon={Location} size={16} className="text-fg" />
            <span className="truncate text-sm font-medium text-fg">
              {pinnedArticle
                ? `${pinnedArticle.communes.length} communes liées · ${pinnedArticle.title}`
                : selectedCommuneStat?.commune.name}
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setDrawerMode('commune');
                setDrawerOpen(true);
              }}
            >
              Rouvrir
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Effacer la sélection sur la carte"
              onClick={handleClearSelection}
            >
              <Icon icon={Close} size={16} />
            </Button>
          </div>
        )}

        <div className="pointer-events-auto flex w-full max-w-3xl flex-wrap items-center gap-2 rounded-panel border border-line bg-raised p-2 shadow-menu sm:flex-nowrap">
          {/* Searchable 207-commune Combobox */}
          <div className="min-w-40 flex-1">
            <Combobox
              items={comboItems}
              value={selectedCommuneRow}
              inputValue={comboQuery}
              onInputValueChange={(val) => setComboQuery(val)}
              itemToStringLabel={(item: FilteredCommuneRow) => item.stat.commune.name}
              onValueChange={(val: FilteredCommuneRow | null) => {
                if (val) {
                  handleSelectCommune(val.stat.commune.code);
                  setComboQuery('');
                }
              }}
            >
              <ComboboxInput
                aria-label="Rechercher une commune de Loire-Atlantique"
                placeholder="Trouver une commune (207)..."
                showClear={comboQuery.length > 0}
              />
              <ComboboxContent>
                <ComboboxEmpty>Aucune commune correspondante.</ComboboxEmpty>
                <ComboboxList>
                  {(item: FilteredCommuneRow) => (
                    <ComboboxItem key={item.stat.commune.code} value={item}>
                      <span className="flex w-full items-center justify-between gap-3 pe-5">
                        <span className="truncate font-medium text-fg">
                          {item.stat.commune.name}
                        </span>
                        <span className="shrink-0 text-xs text-fg-3 tabular-nums">
                          {item.activeCount > 0 ? `${item.activeCount} art.` : '0 mention'}
                        </span>
                      </span>
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>

          {/* Desktop scope Segmented control (distinct name from drawer control) */}
          <div className="hidden md:block">
            <Segmented
              name="map-scope-bar"
              size="sm"
              value={scope}
              onValueChange={handleScopeChange}
              aria-label="Filtrer les articles affichés sur la carte"
            >
              <SegmentedItem value="carte">Carte · 785</SegmentedItem>
              <SegmentedItem value="multi-communes">Multi · 313</SegmentedItem>
              <SegmentedItem value="mag195">#195 illustrés</SegmentedItem>
            </Segmented>
          </div>

          {/* Par commune directory trigger (single Lime primary CTA when drawer is closed) */}
          <Button
            variant={drawerOpen ? 'solid' : 'primary'}
            size="md"
            icon={<Icon icon={ListIconGlyph} size={16} />}
            onClick={() => handleOpenDirectory()}
          >
            Par commune
          </Button>
        </div>
      </div>

      {/* Bottom-right minimal zoom stack (>= 44px mobile hit targets) + isolated metric scale bar */}
      <div
        className={cn(
          'fixed end-3 z-20 flex flex-col items-end gap-2 sm:end-5',
          hasActivePlayer
            ? showFloatingSelectionPill
              ? 'bottom-64 lg:bottom-24'
              : 'bottom-48 lg:bottom-24'
            : showFloatingSelectionPill
              ? 'bottom-40 lg:bottom-6'
              : 'bottom-24 lg:bottom-6'
        )}
      >
        {showLegend && (
          <Card variant="raised" className="w-60 border border-line p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-fg">Densité par commune</span>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Fermer la légende"
                onClick={() => setShowLegend(false)}
              >
                <Icon icon={Close} size={16} />
              </Button>
            </div>
            <div className="flex flex-col gap-2 text-xs text-fg-2">
              <div className="flex items-center gap-2">
                <span className="size-3.5 rounded-sm border border-dashed border-line-strong bg-surface" />
                <span>0 mention ({uncoveredCount} communes)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="size-3.5 rounded-sm border border-line-strong bg-page" />
                <span>1 à 2 articles</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="size-3.5 rounded-sm border border-line-strong bg-surface-2" />
                <span>3 à 5 articles</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="size-3.5 rounded-sm border border-line-strong bg-surface-3" />
                <span>6 à 14 articles</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="size-3.5 rounded-sm border border-line-strong bg-ink" />
                <span>15 articles et plus</span>
              </div>
              <Separator />
              <div className="flex items-center gap-2">
                <span className="size-3.5 rounded-sm border border-accent-line bg-accent-wash" />
                <span>Commune sélectionnée / liens</span>
              </div>
            </div>
            <Chip
              pressed={emphasizeUncovered}
              onPressedChange={(pressed) => setEmphasizeUncovered(pressed)}
              className="w-full justify-center"
            >
              Surligner les 28 sans mention
            </Chip>
          </Card>
        )}

        <div className="flex flex-col gap-1 rounded-panel border border-line bg-raised p-1 shadow-card">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size={zoomButtonSize}
                  aria-label="Zoomer sur la carte"
                  onClick={() => mapRef.current?.zoomIn()}
                />
              }
            >
              <Icon icon={Add} size={20} />
            </TooltipTrigger>
            <TooltipContent side="left">Zoomer</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size={zoomButtonSize}
                  aria-label="Dézoomer sur la carte"
                  onClick={() => mapRef.current?.zoomOut()}
                />
              }
            >
              <Icon icon={Subtract} size={20} />
            </TooltipTrigger>
            <TooltipContent side="left">Dézoomer</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size={zoomButtonSize}
                  aria-label="Recentrer le 44"
                  onClick={() => {
                    mapRef.current?.resetView();
                    setHoveredArticleId(null);
                  }}
                />
              }
            >
              <Icon icon={CenterCircle} size={20} />
            </TooltipTrigger>
            <TooltipContent side="left">Recentrer le 44</TooltipContent>
          </Tooltip>

          <Separator />

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant={showLegend ? 'secondary' : 'ghost'}
                  size={zoomButtonSize}
                  aria-label="Afficher la légende cartographique"
                  onClick={() => setShowLegend((v) => !v)}
                />
              }
            >
              <Icon icon={Layers} size={20} />
            </TooltipTrigger>
            <TooltipContent side="left">Légende et densité</TooltipContent>
          </Tooltip>
        </div>

        {/* Isolated scale bar: never re-renders MapHomeView or the 278-card drawer */}
        <MapScaleBar ref={scaleBarRef} />
      </div>

      {/* Non-blocking on-demand Lime Sheet (half-height peek on mobile, right 400px on desktop) */}
      <Sheet
        side="auto"
        modal={false}
        open={drawerOpen}
        onOpenChange={(open) => {
          setDrawerOpen(open);
          if (!open) {
            setHoveredArticleId(null);
          }
        }}
      >
        <SheetContent
          showBackdrop={false}
          bottomHeight={sheetExpanded ? 'full' : 'half'}
        >
          {drawerMode === 'commune' && selectedCommuneStat ? (
            <>
              <SheetHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="neutral">{selectedCommuneStat.delegationName}</Badge>
                  <Badge variant={selectedCommuneArticles.length > 0 ? 'accent' : 'outline'}>
                    {selectedCommuneArticles.length > 0
                      ? `${selectedCommuneArticles.length} article${selectedCommuneArticles.length > 1 ? 's' : ''}`
                      : '0 mention'}
                  </Badge>
                  {isScopeFiltered && (
                    <Badge variant="outline">{scopeLabel}</Badge>
                  )}
                </div>
                <SheetTitle>{selectedCommuneStat.commune.name}</SheetTitle>
                <SheetDescription>
                  Code postal {selectedCommuneStat.commune.postalCode} ·{' '}
                  {formatNumberFr(selectedCommuneStat.commune.population)} habitants (INSEE 2023)
                </SheetDescription>
              </SheetHeader>

              <div
                data-base-ui-swipe-ignore=""
                className="flex items-center justify-between gap-2 border-y border-line px-5 py-2"
              >
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<Icon icon={ListIconGlyph} size={16} />}
                  onClick={() => setDrawerMode('directory')}
                >
                  Toutes les communes
                </Button>

                {isMobileSheet ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Icon icon={sheetExpanded ? ChevronDown : ChevronUp} size={16} />}
                    onClick={() => setSheetExpanded((v) => !v)}
                  >
                    {sheetExpanded ? 'Voir la carte' : 'Agrandir'}
                  </Button>
                ) : (
                  selectedCommuneArticles.some((a) => a.isMultiCommune) && (
                    <span className="text-xs text-fg-3">
                      Survolez ou épinglez les liens
                    </span>
                  )
                )}
              </div>

              <SheetBody className="py-4">
                {selectedArticleCountAll === 0 ? (
                  <Empty>
                    <EmptyIcon>
                      <Icon icon={Location} size={24} />
                    </EmptyIcon>
                    <EmptyTitle>Aucune mention détectée</EmptyTitle>
                    <EmptyDescription>
                      {selectedCommuneStat.commune.name} fait partie des 28 communes sans mention
                      détectée dans les 20 derniers numéros (#176 à #195). Les articles de la
                      délégation {selectedCommuneStat.delegationName} et les 346 sujets Tout le 44
                      restent disponibles.
                    </EmptyDescription>
                    <EmptyActions>
                      <Button
                        variant="primary"
                        size="md"
                        onClick={() => {
                          setDrawerOpen(false);
                          onNavigate(
                            `#/articles?delegation=${encodeURIComponent(selectedCommuneStat.commune.delegationId)}`
                          );
                        }}
                      >
                        Voir la délégation
                      </Button>
                      <Button
                        variant="secondary"
                        size="md"
                        onClick={() => {
                          setDrawerOpen(false);
                          onNavigate('#/articles?scope=departemental');
                        }}
                      >
                        Articles Tout le 44 (346)
                      </Button>
                    </EmptyActions>
                  </Empty>
                ) : selectedCommuneArticles.length === 0 ? (
                  <Empty>
                    <EmptyIcon>
                      <Icon icon={Information} size={24} />
                    </EmptyIcon>
                    <EmptyTitle>Aucun article pour ce filtre</EmptyTitle>
                    <EmptyDescription>
                      {selectedCommuneStat.commune.name} compte {selectedArticleCountAll} article
                      {selectedArticleCountAll > 1 ? 's' : ''} sur les 20 numéros, masqué
                      {selectedArticleCountAll > 1 ? 's' : ''} par le filtre actif.
                    </EmptyDescription>
                    <EmptyActions>
                      <Button
                        variant="primary"
                        size="md"
                        onClick={() => {
                          setScope('carte');
                          setIssueFilter(null);
                          syncMapHash(selectedCommuneCode, null);
                        }}
                      >
                        Afficher tous les articles
                      </Button>
                    </EmptyActions>
                  </Empty>
                ) : (
                  <div className="flex flex-col gap-3">
                    {selectedCommuneArticles.map((article, idx) => {
                      const isPinned = pinnedArticleId === article.id;
                      return (
                        <Card
                          key={article.id}
                          variant={isPinned ? 'outline' : 'surface'}
                          className="p-4"
                          onMouseEnter={() => {
                            if (article.isMultiCommune) setHoveredArticleId(article.id);
                          }}
                          onMouseLeave={() => {
                            if (hoveredArticleId === article.id) setHoveredArticleId(null);
                          }}
                        >
                          {article.isCuratedPhoto && (
                            <div className="overflow-hidden rounded-md bg-surface-2">
                              <img
                                src={article.imageUrl}
                                alt={article.title}
                                loading="lazy"
                                className="aspect-video w-full object-cover"
                              />
                            </div>
                          )}

                          <CardContent className="gap-2.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge variant="neutral">{article.rubrique}</Badge>
                              <Badge variant="outline">
                                {article.issueLabel} · {article.publishedDate}
                              </Badge>
                              {article.isMultiCommune && (
                                <Badge variant="accent">
                                  {article.communes.length} communes
                                </Badge>
                              )}
                            </div>

                            <h3 className="text-base leading-snug font-semibold text-fg">
                              {article.title}
                            </h3>

                            <p className="line-clamp-3 text-sm leading-normal text-fg-2">
                              {article.excerpt}
                            </p>

                            {/* Multi-commune arc pin control (works on touch, click, and keyboard) + commune jump chips */}
                            {article.communeCodes.length > 1 && (
                              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                <Chip
                                  pressed={isPinned}
                                  onPressedChange={() => handleTogglePinArticleArcs(article)}
                                >
                                  <Icon icon={LinkIconGlyph} size={12} />
                                  {isPinned ? 'Liens épinglés' : 'Voir les liens'}
                                </Chip>

                                {article.communeCodes.map((code, cIdx) => {
                                  const name = article.communes[cIdx] ?? code;
                                  const isCurrent = code === selectedCommuneCode;
                                  return (
                                    <Chip
                                      key={code}
                                      pressed={isCurrent}
                                      onPressedChange={() => {
                                        if (!isCurrent) {
                                          handleSelectCommune(code);
                                        }
                                      }}
                                    >
                                      {name}
                                    </Chip>
                                  );
                                })}
                              </div>
                            )}

                            <div className="flex items-center justify-between gap-2 pt-1">
                              <span className="text-xs text-fg-3 tabular-nums">
                                {article.readingMinutes} min de lecture
                              </span>
                              <Button
                                variant={idx === 0 ? 'primary' : 'secondary'}
                                size="sm"
                                onClick={() => {
                                  setDrawerOpen(false);
                                  onNavigate(`#/articles/${encodeURIComponent(article.slug)}`);
                                }}
                              >
                                Lire l’article
                                <Icon icon={ArrowRight} size={16} />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </SheetBody>
            </>
          ) : (
            <>
              <SheetHeader>
                <SheetTitle>Par commune</SheetTitle>
                <SheetDescription>
                  {directorySort === 'uncovered'
                    ? `${uncoveredCount} communes sans mention détectée dans les 20 numéros`
                    : isScopeFiltered
                      ? `${directoryRows.length} communes dans ${scopeLabel} · ${formatNumberFr(mapArticles.length)} articles`
                      : '207 communes de Loire-Atlantique · 179 citées, 28 sans mention détectée'}
                </SheetDescription>
              </SheetHeader>

              {/* data-base-ui-swipe-ignore prevents Drawer swipe gesture from swallowing radio/chip taps */}
              <div
                data-base-ui-swipe-ignore=""
                className="flex flex-col gap-3 border-b border-line px-5 pb-4"
              >
                <div className="flex items-center gap-2">
                  <div className="flex-1">
                    <Input
                      aria-label="Filtrer la liste des 207 communes"
                      placeholder="Nom de commune ou code postal..."
                      value={directoryQuery}
                      onChange={(e) => setDirectoryQuery(e.target.value)}
                    />
                  </div>
                  {isMobileSheet && (
                    <Button
                      variant="secondary"
                      size="icon"
                      aria-label={sheetExpanded ? 'Réduire le panneau pour voir la carte' : 'Agrandir le panneau'}
                      onClick={() => setSheetExpanded((v) => !v)}
                    >
                      <Icon icon={sheetExpanded ? ChevronDown : ChevronUp} size={16} />
                    </Button>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <Chip
                    pressed={directorySort === 'articles'}
                    onPressedChange={() => {
                      setDirectorySort('articles');
                      setEmphasizeUncovered(false);
                    }}
                  >
                    Articles ↓
                  </Chip>
                  <Chip
                    pressed={directorySort === 'alpha'}
                    onPressedChange={() => {
                      setDirectorySort('alpha');
                      setEmphasizeUncovered(false);
                    }}
                  >
                    A→Z
                  </Chip>
                  <Chip
                    pressed={directorySort === 'uncovered'}
                    onPressedChange={() => {
                      setDirectorySort('uncovered');
                      setEmphasizeUncovered(true);
                    }}
                  >
                    Sans mention ({uncoveredCount})
                  </Chip>
                  <Chip
                    pressed={directorySort === 'delegation'}
                    onPressedChange={() => {
                      setDirectorySort('delegation');
                      setEmphasizeUncovered(false);
                    }}
                  >
                    Délégation
                  </Chip>
                </div>

                {/* Mobile scope switch inside drawer (distinct name + swipe-ignored) */}
                <div className="md:hidden">
                  <Segmented
                    name="map-scope-drawer"
                    size="sm"
                    fill
                    value={scope}
                    onValueChange={handleScopeChange}
                    aria-label="Portée sur la carte"
                  >
                    <SegmentedItem value="carte">Carte</SegmentedItem>
                    <SegmentedItem value="multi-communes">Multi</SegmentedItem>
                    <SegmentedItem value="mag195">#195</SegmentedItem>
                  </Segmented>
                </div>
              </div>

              <SheetBody className="px-2 py-2">
                {directoryRows.length === 0 ? (
                  <Empty>
                    <EmptyIcon>
                      <Icon icon={Earth} size={24} />
                    </EmptyIcon>
                    <EmptyTitle>Aucune commune trouvée</EmptyTitle>
                    <EmptyDescription>
                      Essayez un autre nom ou changez de filtre pour afficher les communes.
                    </EmptyDescription>
                  </Empty>
                ) : groupedByDelegation ? (
                  <div className="flex flex-col gap-5 px-3 py-2">
                    {groupedByDelegation.map((group) => (
                      <section key={group.id} className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="text-lg font-semibold text-fg">{group.name}</h2>
                          <Badge variant="neutral">{group.items.length} communes</Badge>
                        </div>
                        <List variant="grouped">
                          {group.items.map(({ stat, activeCount }) => (
                            <ListItem
                              key={stat.commune.code}
                              title={stat.commune.name}
                              description={
                                isScopeFiltered
                                  ? `${stat.commune.postalCode} · ${stat.articleCount} au total`
                                  : `${stat.commune.postalCode} · ${formatNumberFr(stat.commune.population)} hab.`
                              }
                              trailing={
                                <Badge variant={activeCount > 0 ? 'neutral' : 'outline'}>
                                  {activeCount}
                                </Badge>
                              }
                              chevron
                              onClick={() => handleSelectCommune(stat.commune.code)}
                            />
                          ))}
                        </List>
                      </section>
                    ))}
                  </div>
                ) : (
                  <List variant="plain">
                    {directoryRows.map(({ stat, activeCount }) => (
                      <ListItem
                        key={stat.commune.code}
                        title={stat.commune.name}
                        description={
                          isScopeFiltered
                            ? `${DELEGATION_NAME_BY_ID[stat.commune.delegationId]} · ${stat.articleCount} au total`
                            : `${DELEGATION_NAME_BY_ID[stat.commune.delegationId]} · ${formatNumberFr(stat.commune.population)} hab.`
                        }
                        trailing={
                          <Badge variant={activeCount > 0 ? 'neutral' : 'outline'}>
                            {activeCount > 0 ? `${activeCount} art.` : '0'}
                          </Badge>
                        }
                        chevron
                        onClick={() => handleSelectCommune(stat.commune.code)}
                      />
                    ))}
                  </List>
                )}
              </SheetBody>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
