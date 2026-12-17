import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Add,
  ArrowRight,
  CenterCircle,
  Close,
  Earth,
  Information,
  Layers,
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
} from '@/components/lime/ui/sheet';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/lime/ui/tooltip';
import {
  LoireAtlantiqueCanvasMap,
  type LoireAtlantiqueCanvasMapHandle,
} from '@/components/map/LoireAtlantiqueCanvasMap';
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

export interface MapHomeViewProps {
  corpus: CorpusArticle[];
  communeStats: CommuneStats[];
  theme: 'light' | 'dark';
  initialCommuneCode: string | null;
  initialIssueNumber: number | null;
  hasActivePlayer: boolean;
  onNavigate: (hash: string) => void;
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

  const [scope, setScope] = useState<MapScopeFilter>('carte');
  const [issueFilter, setIssueFilter] = useState<number | null>(initialIssueNumber);
  const [selectedCommuneCode, setSelectedCommuneCode] = useState<string | null>(initialCommuneCode);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(Boolean(initialCommuneCode));
  const [drawerMode, setDrawerMode] = useState<DrawerMode>('commune');
  const [hoveredArticleId, setHoveredArticleId] = useState<string | null>(null);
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
  const [scaleInfo, setScaleInfo] = useState<{ km: number; px: number }>({ km: 20, px: 76 });

  // Sync URL query params (?commune=44027 or ?issue=195) when arriving from another view
  useEffect(() => {
    if (initialCommuneCode && COMMUNE_BY_CODE.has(initialCommuneCode)) {
      setSelectedCommuneCode(initialCommuneCode);
      setDrawerMode('commune');
      setDrawerOpen(true);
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

  // Total counts across the full 20-issue corpus (used to identify the 28 silent communes accurately)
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

  // Per-commune counts for the current filter
  const articleCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of mapArticles) {
      for (const code of a.communeCodes) {
        map.set(code, (map.get(code) ?? 0) + 1);
      }
    }
    return map;
  }, [mapArticles]);

  // Optional active highlight subset when filtering by issue, multi-communes, or #195
  const activeCommuneSet = useMemo(() => {
    if (issueFilter === null && scope === 'carte') return null;
    const set = new Set<string>();
    for (const code of articleCounts.keys()) set.add(code);
    return set;
  }, [articleCounts, issueFilter, scope]);

  // Articles for the selected commune
  const selectedCommuneStat = useMemo(() => {
    if (!selectedCommuneCode) return null;
    return communeStats.find((s) => s.commune.code === selectedCommuneCode) ?? null;
  }, [communeStats, selectedCommuneCode]);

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

  // Multi-commune curved arcs: either from the hovered article or from the selected commune's co-mentioned communes
  const linkedArcs = useMemo<LinkedArcSpec | null>(() => {
    if (hoveredArticleId) {
      const hovered = corpus.find((a) => a.id === hoveredArticleId);
      if (hovered && hovered.communeCodes.length > 1) {
        const fromCode =
          selectedCommuneCode && hovered.communeCodes.includes(selectedCommuneCode)
            ? selectedCommuneCode
            : hovered.primaryCommuneCode;
        return {
          fromCode,
          toCodes: hovered.communeCodes.filter((c) => c !== fromCode),
          emphasis: 'article',
        };
      }
    }
    if (selectedCommuneCode && drawerOpen && drawerMode === 'commune') {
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
  }, [corpus, drawerMode, drawerOpen, hoveredArticleId, selectedCommuneArticles, selectedCommuneCode]);

  // Combobox commune search items
  const comboItems = useMemo(() => {
    const q = normalizeText(comboQuery.trim());
    const sorted = [...communeStats].sort((a, b) => b.articleCount - a.articleCount);
    if (!q) return sorted.slice(0, 40);
    return sorted
      .filter(
        (s) =>
          normalizeText(s.commune.name).includes(q) ||
          s.commune.postalCode.startsWith(q) ||
          normalizeText(s.delegationName).includes(q)
      )
      .slice(0, 40);
  }, [comboQuery, communeStats]);

  // Sortable Par commune directory list
  const directoryStats = useMemo(() => {
    const q = normalizeText(directoryQuery.trim());
    let list = communeStats.filter((s) => {
      if (directorySort === 'uncovered' && s.articleCount > 0) return false;
      if (!q) return true;
      return (
        normalizeText(s.commune.name).includes(q) ||
        s.commune.postalCode.startsWith(q) ||
        normalizeText(s.delegationName).includes(q)
      );
    });

    if (directorySort === 'articles') {
      list = [...list].sort(
        (a, b) =>
          b.articleCount - a.articleCount ||
          a.commune.name.localeCompare(b.commune.name, 'fr')
      );
    } else if (directorySort === 'alpha' || directorySort === 'uncovered') {
      list = [...list].sort((a, b) => a.commune.name.localeCompare(b.commune.name, 'fr'));
    } else if (directorySort === 'delegation') {
      list = [...list].sort(
        (a, b) =>
          a.delegationName.localeCompare(b.delegationName, 'fr') ||
          b.articleCount - a.articleCount ||
          a.commune.name.localeCompare(b.commune.name, 'fr')
      );
    }
    return list;
  }, [communeStats, directoryQuery, directorySort]);

  // Group by delegation when delegation sort is active
  const groupedByDelegation = useMemo(() => {
    if (directorySort !== 'delegation') return null;
    return DELEGATIONS.map((del) => ({
      id: del.id,
      name: del.name,
      items: directoryStats.filter((s) => s.commune.delegationId === del.id),
    })).filter((g) => g.items.length > 0);
  }, [directorySort, directoryStats]);

  const handleSelectCommune = useCallback(
    (code: string) => {
      if (!COMMUNE_BY_CODE.has(code)) return;
      setSelectedCommuneCode(code);
      setHoveredArticleId(null);
      setDrawerMode('commune');
      setDrawerOpen(true);
      setEmphasizeUncovered(false);
      mapRef.current?.flyToCommune(code, true);
    },
    []
  );

  const handleOpenDirectory = useCallback((initialSort?: DirectorySort) => {
    if (initialSort) {
      setDirectorySort(initialSort);
      if (initialSort === 'uncovered') {
        setEmphasizeUncovered(true);
      }
    }
    setDrawerMode('directory');
    setDrawerOpen(true);
  }, []);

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
    onNavigate('#/');
  };

  const handleScaleChange = useCallback((km: number, px: number) => {
    setScaleInfo({ km, px });
  }, []);

  const uncoveredCount = useMemo(
    () => communeStats.filter((s) => s.articleCount === 0).length,
    [communeStats]
  );

  const selectedArticleCountAll = selectedCommuneStat?.articleCount ?? 0;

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

      {/* Non-blocking dismissible intro pill under the floating top nav */}
      {showIntroPill && !drawerOpen && (
        <div className="pointer-events-none fixed inset-x-0 top-16 z-20 flex justify-center px-4 sm:top-20">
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
        </div>
      )}

      {/* Active issue filter pill (when coming from Le Mag' -> Voir ce numéro sur la carte) */}
      {issueFilter !== null && (
        <div className="pointer-events-none fixed start-4 top-20 z-20 flex items-center gap-2 sm:top-20">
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
        </div>
      )}

      {/* Floating bottom-center Lime search / scope / Par commune control pill */}
      <div
        className={cn(
          'pointer-events-none fixed inset-x-0 z-20 flex justify-center px-3 sm:px-4',
          hasActivePlayer ? 'bottom-24 sm:bottom-24' : 'bottom-4 sm:bottom-6'
        )}
      >
        <div className="pointer-events-auto flex w-full max-w-3xl flex-wrap items-center gap-2 rounded-panel border border-line bg-raised p-2 shadow-menu sm:flex-nowrap">
          {/* Searchable 207-commune Combobox */}
          <div className="min-w-44 flex-1">
            <Combobox
              items={comboItems}
              value={selectedCommuneStat}
              inputValue={comboQuery}
              onInputValueChange={(val) => setComboQuery(val)}
              itemToStringLabel={(item: CommuneStats) => item.commune.name}
              onValueChange={(val: CommuneStats | null) => {
                if (val) {
                  handleSelectCommune(val.commune.code);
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
                  {(item: CommuneStats) => (
                    <ComboboxItem key={item.commune.code} value={item}>
                      <span className="flex w-full items-center justify-between gap-3 pe-5">
                        <span className="truncate font-medium text-fg">{item.commune.name}</span>
                        <span className="shrink-0 text-xs text-fg-3 tabular-nums">
                          {item.articleCount > 0 ? `${item.articleCount} art.` : '0 mention'}
                        </span>
                      </span>
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>

          {/* Quick scope Segmented control */}
          <div className="hidden md:block">
            <Segmented
              size="sm"
              value={scope}
              onValueChange={(val) => {
                setScope(val as MapScopeFilter);
                setEmphasizeUncovered(false);
              }}
              aria-label="Filtrer les articles affichés sur la carte"
            >
              <SegmentedItem value="carte">Carte · 785</SegmentedItem>
              <SegmentedItem value="multi-communes">Multi · 313</SegmentedItem>
              <SegmentedItem value="mag195">#195 illustrés</SegmentedItem>
            </Segmented>
          </div>

          {/* Par commune directory trigger (single Lime primary CTA on map view when drawer closed) */}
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

      {/* Bottom-right minimal zoom stack + metric scale bar + density legend toggle */}
      <div
        className={cn(
          'fixed end-3 z-20 flex flex-col items-end gap-2 sm:end-5',
          hasActivePlayer ? 'bottom-40 sm:bottom-24' : 'bottom-24 sm:bottom-6'
        )}
      >
        {/* Expandable compact choropleth legend */}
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
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <span className="size-3.5 rounded-sm border border-dashed border-line-strong bg-surface" />
                  <span>0 mention ({uncoveredCount} communes)</span>
                </span>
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

        {/* Zoom + Recenter + Legend button stack */}
        <div className="flex flex-col gap-1 rounded-panel border border-line bg-raised p-1 shadow-card">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Zoomer sur la carte"
                  onClick={() => mapRef.current?.zoomIn()}
                />
              }
            >
              <Icon icon={Add} size={16} />
            </TooltipTrigger>
            <TooltipContent side="left">Zoomer</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Dézoomer sur la carte"
                  onClick={() => mapRef.current?.zoomOut()}
                />
              }
            >
              <Icon icon={Subtract} size={16} />
            </TooltipTrigger>
            <TooltipContent side="left">Dézoomer</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Recentrer le 44"
                  onClick={() => {
                    mapRef.current?.resetView();
                    setHoveredArticleId(null);
                  }}
                />
              }
            >
              <Icon icon={CenterCircle} size={16} />
            </TooltipTrigger>
            <TooltipContent side="left">Recentrer le 44</TooltipContent>
          </Tooltip>

          <Separator />

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant={showLegend ? 'secondary' : 'ghost'}
                  size="icon-sm"
                  aria-label="Afficher la légende cartographique"
                  onClick={() => setShowLegend((v) => !v)}
                />
              }
            >
              <Icon icon={Layers} size={16} />
            </TooltipTrigger>
            <TooltipContent side="left">Légende et densité</TooltipContent>
          </Tooltip>
        </div>

        {/* Metric scale bar */}
        <div
          aria-hidden="true"
          className="hidden items-center gap-2 rounded-control border border-line bg-raised px-2.5 py-1 text-xs font-medium text-fg-2 shadow-card sm:flex"
        >
          <span
            style={{ '--scale-w': `${scaleInfo.px}px` } as React.CSSProperties}
            className="block h-1.5 w-(--scale-w) border-x border-b border-fg-2"
          />
          <span className="tabular-nums">{scaleInfo.km} km</span>
        </div>
      </div>

      {/* On-demand right Lime Sheet (mobile bottom sheet) — always mounted */}
      <Sheet
        side="auto"
        open={drawerOpen}
        onOpenChange={(open) => {
          setDrawerOpen(open);
          if (!open) {
            setHoveredArticleId(null);
          }
        }}
      >
        <SheetContent>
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
                </div>
                <SheetTitle>{selectedCommuneStat.commune.name}</SheetTitle>
                <SheetDescription>
                  Code postal {selectedCommuneStat.commune.postalCode} ·{' '}
                  {formatNumberFr(selectedCommuneStat.commune.population)} habitants (INSEE 2023)
                </SheetDescription>
              </SheetHeader>

              <div className="flex items-center justify-between gap-2 border-y border-line px-5 py-2.5">
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<Icon icon={ListIconGlyph} size={16} />}
                  onClick={() => setDrawerMode('directory')}
                >
                  Toutes les communes
                </Button>
                {selectedCommuneArticles.some((a) => a.isMultiCommune) && (
                  <span className="text-xs text-fg-3">
                    Survolez un article multi-communes
                  </span>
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
                        }}
                      >
                        Afficher tous les articles
                      </Button>
                    </EmptyActions>
                  </Empty>
                ) : (
                  <div className="flex flex-col gap-3">
                    {selectedCommuneArticles.map((article, idx) => (
                      <Card
                        key={article.id}
                        variant="surface"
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

                          {/* Clickable multi-commune chips flying directly on the Canvas */}
                          {article.communeCodes.length > 1 && (
                            <div className="flex flex-wrap items-center gap-1.5 pt-1">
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
                    ))}
                  </div>
                )}
              </SheetBody>
            </>
          ) : (
            <>
              <SheetHeader>
                <SheetTitle>Par commune</SheetTitle>
                <SheetDescription>
                  207 communes de Loire-Atlantique · 179 citées, 28 sans mention détectée
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-col gap-3 border-b border-line px-5 pb-4">
                <Input
                  aria-label="Filtrer la liste des 207 communes"
                  placeholder="Nom de commune ou code postal..."
                  value={directoryQuery}
                  onChange={(e) => setDirectoryQuery(e.target.value)}
                />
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

                {/* Mobile scope switch inside drawer too */}
                <div className="md:hidden">
                  <Segmented
                    size="sm"
                    fill
                    value={scope}
                    onValueChange={(val) => setScope(val as MapScopeFilter)}
                    aria-label="Portée sur la carte"
                  >
                    <SegmentedItem value="carte">Carte</SegmentedItem>
                    <SegmentedItem value="multi-communes">Multi</SegmentedItem>
                    <SegmentedItem value="mag195">#195</SegmentedItem>
                  </Segmented>
                </div>
              </div>

              <SheetBody className="px-2 py-2">
                {directoryStats.length === 0 ? (
                  <Empty>
                    <EmptyIcon>
                      <Icon icon={Earth} size={24} />
                    </EmptyIcon>
                    <EmptyTitle>Aucune commune trouvée</EmptyTitle>
                    <EmptyDescription>
                      Essayez un autre nom ou effacez le filtre pour afficher les 207 communes.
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
                          {group.items.map((stat) => (
                            <ListItem
                              key={stat.commune.code}
                              title={stat.commune.name}
                              description={`${stat.commune.postalCode} · ${formatNumberFr(stat.commune.population)} hab.`}
                              trailing={
                                <Badge variant={stat.articleCount > 0 ? 'neutral' : 'outline'}>
                                  {stat.articleCount}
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
                    {directoryStats.map((stat) => (
                      <ListItem
                        key={stat.commune.code}
                        title={stat.commune.name}
                        description={`${DELEGATION_NAME_BY_ID[stat.commune.delegationId]} · ${formatNumberFr(stat.commune.population)} hab.`}
                        trailing={
                          <Badge variant={stat.articleCount > 0 ? 'neutral' : 'outline'}>
                            {stat.articleCount > 0 ? `${stat.articleCount} art.` : '0'}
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
