import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Headphones,
  Image as ImageIcon,
  LocateFixed,
  Minus,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import type { Article } from '../data/articles';
import {
  DELEGATIONS,
  DEPT_44_OUTLINE_PATH,
  MAP_VIEWBOX,
  NEIGHBOR_DEPARTMENTS,
  RIVERS,
  WATER_FEATURES,
  projectCoord,
  type DelegationId,
} from '../data/loireAtlantiqueGeo';
import { EditorialArtwork } from './EditorialArtwork';

interface LoireAtlantiqueMapProps {
  articles: Article[];
  hoveredArticleId: string | null;
  selectedPinArticleId: string | null;
  selectedDelegation: DelegationId | null;
  onHoverArticle: (id: string | null) => void;
  onSelectPin: (id: string | null) => void;
  onOpenArticle: (article: Article) => void;
  onSelectDelegation: (id: DelegationId | null) => void;
}

const DEFAULT_CENTER = { x: 486, y: 428 };
const MIN_ZOOM = 0.85;
const MAX_ZOOM = 2.6;

export const LoireAtlantiqueMap: React.FC<LoireAtlantiqueMapProps> = ({
  articles,
  hoveredArticleId,
  selectedPinArticleId,
  selectedDelegation,
  onHoverArticle,
  onSelectPin,
  onOpenArticle,
  onSelectDelegation,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 720, height: 700 });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoveredDelegation, setHoveredDelegation] = useState<DelegationId | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    origPanX: 0,
    origPanY: 0,
  });

  // Measure map container smoothly for 1:1 SVG <-> HTML overlay alignment
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: rect.width, height: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Compute projection scale so Loire-Atlantique (from Île Dumet to Varades) fits comfortably with margin
  const baseScale = useMemo(() => {
    return Math.min(size.width / 930, size.height / 780);
  }, [size.width, size.height]);

  const scale = baseScale * zoom;

  const viewBox = useMemo(() => {
    const centerX = DEFAULT_CENTER.x - pan.x / scale;
    const centerY = DEFAULT_CENTER.y - pan.y / scale;
    const vw = size.width / scale;
    const vh = size.height / scale;
    return {
      vx: centerX - vw / 2,
      vy: centerY - vh / 2,
      vw,
      vh,
    };
  }, [pan.x, pan.y, scale, size.width, size.height]);

  const svgToPx = useCallback(
    (sx: number, sy: number) => ({
      x: (sx - viewBox.vx) * scale,
      y: (sy - viewBox.vy) * scale,
    }),
    [viewBox.vx, viewBox.vy, scale]
  );

  // Dynamic km scale bar matching assets/map-loire-atlantique-reference.png
  const scaleBar = useMemo(() => {
    const targetKm = zoom >= 1.8 ? 20 : zoom >= 1.25 ? 30 : 50;
    const pxWidth = (MAP_VIEWBOX.pxFor50Km / 50) * targetKm * scale;
    const clampedPx = Math.max(76, Math.min(180, pxWidth));
    return { km: targetKm, width: clampedPx };
  }, [zoom, scale]);

  const handleZoomIn = () => {
    setZoom((z) => Math.min(MAX_ZOOM, Number((z * 1.28).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(MIN_ZOOM, Number((z / 1.28).toFixed(2)));
      if (next <= 1.02) {
        setPan({ x: 0, y: 0 });
      }
      return next;
    });
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Pointer pan handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a, [data-map-interactive="true"]')) {
      return;
    }
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    const maxPanX = size.width * 0.45 * zoom;
    const maxPanY = size.height * 0.45 * zoom;
    setPan({
      x: Math.max(-maxPanX, Math.min(maxPanX, dragRef.current.origPanX + dx)),
      y: Math.max(-maxPanY, Math.min(maxPanY, dragRef.current.origPanY + dy)),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if capture already released
    }
  };

  // Compute screen coordinates for each visible article pin
  const pinPositions = useMemo(() => {
    // Taper optical offset smoothly as user zooms in
    const offsetFactor = Math.max(0, 1 - (zoom - 1) * 0.8);
    return articles.map((article) => {
      const base = projectCoord(article.coordinates.lon, article.coordinates.lat);
      const sx = base.x + (article.pinOffset?.dx ?? 0) * offsetFactor;
      const sy = base.y + (article.pinOffset?.dy ?? 0) * offsetFactor;
      const px = svgToPx(sx, sy);
      return { article, sx, sy, px };
    });
  }, [articles, svgToPx, zoom]);

  const selectedPinData = useMemo(
    () => pinPositions.find((p) => p.article.id === selectedPinArticleId) ?? null,
    [pinPositions, selectedPinArticleId]
  );

  // Compute smart non-clipping popover placement
  const popoverStyle = useMemo(() => {
    if (!selectedPinData) return null;
    const cardW = 286;
    const cardH = 264;
    const pad = 14;
    let left = selectedPinData.px.x - cardW / 2;
    left = Math.max(pad, Math.min(size.width - cardW - pad, left));

    const preferAbove = selectedPinData.px.y > cardH + 34;
    let top = preferAbove
      ? selectedPinData.px.y - cardH - 28
      : selectedPinData.px.y + 26;
    top = Math.max(pad, Math.min(size.height - cardH - pad, top));

    return { left, top, width: cardW };
  }, [selectedPinData, size.width, size.height]);

  const activeDelegationObj = selectedDelegation
    ? DELEGATIONS.find((d) => d.id === selectedDelegation)
    : null;

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative h-full w-full select-none overflow-hidden bg-[#DCECE2] ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      aria-label="Carte interactive des articles du magazine en Loire-Atlantique"
    >
      {/* Interactive Cartographic SVG Layer */}
      <svg
        viewBox={`${viewBox.vx} ${viewBox.vy} ${viewBox.vw} ${viewBox.vh}`}
        className="block h-full w-full"
        role="img"
        aria-label="Carte de la Loire-Atlantique et de ses six délégations territoriales"
        onClick={() => {
          if (!dragRef.current.moved) {
            onSelectPin(null);
          }
        }}
      >
        <defs>
          {/* Delicate Brière marsh texture pattern matching reference cartography */}
          <pattern id="marsh-pattern" width="8" height="8" patternUnits="userSpaceOnUse">
            <path
              d="M1 4 H4 M5 7 H7.5 M2 1.5 H3.5"
              stroke="#7B9A85"
              strokeWidth="0.7"
              strokeOpacity="0.6"
              strokeLinecap="round"
            />
          </pattern>
        </defs>

        {/* Ocean / Water background */}
        <rect
          x={viewBox.vx - 400}
          y={viewBox.vy - 400}
          width={viewBox.vw + 800}
          height={viewBox.vh + 800}
          fill="#DCECE2"
        />

        {/* Neighboring departments in calm pale sage (#CDE2CC) */}
        <g aria-hidden="true">
          {NEIGHBOR_DEPARTMENTS.map((dept) => (
            <path
              key={dept.code}
              d={dept.path}
              fill="#CDE2CC"
              stroke="#4D7458"
              strokeOpacity="0.45"
              strokeWidth={1.15 / zoom}
              strokeLinejoin="round"
            />
          ))}
        </g>

        {/* Loire-Atlantique: 6 Interactive Délégations Territoriales */}
        <g>
          {DELEGATIONS.map((del) => {
            const isActive = selectedDelegation === del.id;
            const isHovered = hoveredDelegation === del.id;
            const fill = isActive
              ? '#D7E9DC'
              : isHovered
                ? '#E5F0E7'
                : '#F2F7F3';

            return (
              <path
                key={del.id}
                d={del.path}
                fill={fill}
                fillOpacity={selectedDelegation && !isActive ? 0.88 : 1}
                stroke={isActive ? '#1F5A38' : '#7B9A85'}
                strokeWidth={(isActive ? 1.85 : 1.15) / zoom}
                strokeLinejoin="round"
                className="cursor-pointer transition-colors duration-200"
                onMouseEnter={() => setHoveredDelegation(del.id)}
                onMouseLeave={() => setHoveredDelegation((prev) => (prev === del.id ? null : prev))}
                onClick={(e) => {
                  e.stopPropagation();
                  if (dragRef.current.moved) return;
                  onSelectPin(null);
                  onSelectDelegation(isActive ? null : del.id);
                }}
              >
                <title>{del.name} — cliquer pour filtrer</title>
              </path>
            );
          })}
        </g>

        {/* Cartographic Water Features: Brière marshes, Lac de Grand-Lieu, Loire estuary & rivers */}
        <g pointerEvents="none" aria-hidden="true">
          {/* Grande Brière marshland */}
          <path
            d={WATER_FEATURES.briere}
            fill="#DCECE2"
            stroke="#7B9A85"
            strokeWidth={0.85 / zoom}
            strokeOpacity="0.7"
          />
          <path d={WATER_FEATURES.briere} fill="url(#marsh-pattern)" opacity="0.85" />

          {/* Lac de Grand-Lieu */}
          <path
            d={WATER_FEATURES.grandLieu}
            fill="#DCECE2"
            stroke="#7B9A85"
            strokeWidth={0.9 / zoom}
            strokeOpacity="0.85"
          />

          {/* Rivers (Loire, Erdre, Sèvre Nantaise, Vilaine, Don, Isac, Acheneau, Maine) */}
          {RIVERS.map((river) => (
            <path
              key={river.id}
              d={river.path}
              fill="none"
              stroke={river.major ? '#B6D5C4' : '#9DC1AC'}
              strokeWidth={(river.major ? 4.2 : 1.5) / zoom}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={river.major ? 0.95 : 0.72}
            />
          ))}
          {RIVERS.filter((r) => r.major).map((river) => (
            <path
              key={`${river.id}-edge`}
              d={river.path}
              fill="none"
              stroke="#DCECE2"
              strokeWidth={2.2 / zoom}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {/* Loire estuary water channel */}
          <path
            d={WATER_FEATURES.loireEstuary}
            fill="#DCECE2"
            stroke="#8FB39B"
            strokeWidth={0.75 / zoom}
            strokeOpacity="0.7"
          />
        </g>

        {/* Loire-Atlantique crisp deep forest green outer border (#2C5E3B) */}
        <path
          d={DEPT_44_OUTLINE_PATH}
          fill="none"
          stroke="#2C5E3B"
          strokeWidth={2.15 / zoom}
          strokeLinejoin="round"
          strokeLinecap="round"
          pointerEvents="none"
        />

        {/* Subtle Cartographic Delegation Labels */}
        <g pointerEvents="none" aria-hidden="true">
          {DELEGATIONS.map((del) => {
            const isActive = selectedDelegation === del.id;
            return (
              <text
                key={`label-${del.id}`}
                x={del.labelX}
                y={del.labelY}
                textAnchor="middle"
                fill={isActive ? '#1F5A38' : '#4B6355'}
                fillOpacity={isActive ? 0.95 : 0.62}
                fontSize={10.5 / zoom}
                fontWeight={isActive ? 700 : 600}
                letterSpacing={0.8 / zoom}
                style={{ textTransform: 'uppercase' }}
              >
                {del.shortName}
              </text>
            );
          })}
          {/* Atlantic Ocean water label */}
          <text
            x={152}
            y={525}
            textAnchor="middle"
            fill="#4B6355"
            fillOpacity="0.48"
            fontSize={10 / zoom}
            fontStyle="italic"
            letterSpacing={1.4 / zoom}
          >
            Océan Atlantique
          </text>
        </g>
      </svg>

      {/* Airbnb-style Floating Pill Pins (sharp HTML overlay synced to exact WGS84 coordinates) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {pinPositions.map(({ article, px }) => {
          const isHovered = hoveredArticleId === article.id;
          const isSelected = selectedPinArticleId === article.id;
          const isActive = isHovered || isSelected;

          // Skip rendering pins well outside viewport
          if (px.x < -80 || px.x > size.width + 80 || px.y < -50 || px.y > size.height + 50) {
            return null;
          }

          return (
            <button
              key={article.id}
              type="button"
              data-map-interactive="true"
              style={{
                left: `${px.x}px`,
                top: `${px.y}px`,
                zIndex: isSelected ? 30 : isHovered ? 25 : article.isFlagship ? 15 : 10,
              }}
              onMouseEnter={() => onHoverArticle(article.id)}
              onMouseLeave={() => onHoverArticle(null)}
              onClick={(e) => {
                e.stopPropagation();
                onSelectPin(isSelected ? null : article.id);
              }}
              aria-label={`${article.commune} : ${article.title} (${article.pinLabel})`}
              aria-pressed={isSelected}
              className={`focus-ring pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap transition-all duration-150 sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-[12px] ${
                isActive
                  ? 'scale-110 border-[#1F5A38] bg-[#1F5A38] text-white shadow-[0_8px_22px_rgba(22,66,41,0.34)]'
                  : 'border-[#DDE7DF] bg-white/98 text-[#14261C] shadow-[0_2px_10px_rgba(20,38,28,0.14)] hover:scale-105 hover:border-[#1F5A38]/50 hover:text-[#1F5A38]'
              }`}
            >
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : article.isFlagship
                      ? 'bg-[#E8F3EB] text-[#1F5A38]'
                      : 'bg-[#F2F7F3] text-[#4B6355]'
                }`}
              >
                {article.pinTone === 'audio' ? (
                  <Headphones className="h-2.5 w-2.5" />
                ) : article.pinTone === 'images' ? (
                  <ImageIcon className="h-2.5 w-2.5" />
                ) : article.pinTone === 'pratique' ? (
                  <Sparkles className="h-2.5 w-2.5" />
                ) : (
                  <Clock className="h-2.5 w-2.5" />
                )}
              </span>
              <span>{article.pinLabel}</span>
            </button>
          );
        })}

        {/* Airbnb Floating Mini-Card Popover on Pin Click */}
        {selectedPinData && popoverStyle && (
          <div
            data-map-interactive="true"
            role="dialog"
            aria-label={`Aperçu : ${selectedPinData.article.title}`}
            style={{
              left: `${popoverStyle.left}px`,
              top: `${popoverStyle.top}px`,
              width: `${popoverStyle.width}px`,
            }}
            onClick={(e) => e.stopPropagation()}
            className="animate-popover pointer-events-auto absolute z-40 overflow-hidden rounded-2xl border border-[#DDE7DF] bg-white shadow-[0_18px_46px_rgba(20,38,28,0.22)]"
          >
            {/* Visual Header */}
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F2F7F3]">
              <EditorialArtwork variant={selectedPinData.article.illustration} />
              <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#14261C] shadow-xs">
                {selectedPinData.article.rubrique}
              </span>
              <button
                type="button"
                onClick={() => onSelectPin(null)}
                aria-label="Fermer l'aperçu"
                className="focus-ring absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#14261C] shadow-xs transition-colors hover:bg-white hover:text-[#1F5A38]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Mini-card Body */}
            <div className="space-y-2 p-3.5">
              <div className="flex items-center justify-between gap-2 text-[11.5px]">
                <span className="truncate font-semibold text-[#1F5A38]">
                  {selectedPinData.article.commune}
                </span>
                <span className="shrink-0 text-[#4B6355]">
                  {selectedPinData.article.readingMinutes} min · Audio
                </span>
              </div>

              <h3 className="font-editorial line-clamp-2 text-[16.5px] leading-[1.25] font-semibold text-[#14261C]">
                {selectedPinData.article.title}
              </h3>

              <button
                type="button"
                onClick={() => onOpenArticle(selectedPinData.article)}
                className="focus-ring mt-1 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#1F5A38] px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#164229]"
              >
                Lire l’article
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Top-left floating delegation indicator / hint */}
      <div
        data-map-interactive="true"
        className="pointer-events-auto absolute left-3.5 top-3.5 z-20 flex max-w-[calc(100%-76px)] items-center gap-2"
      >
        {activeDelegationObj ? (
          <div className="inline-flex items-center gap-2 rounded-full border border-[#1F5A38]/25 bg-white/95 px-3 py-1.5 text-[12px] font-semibold text-[#1F5A38] shadow-[0_2px_12px_rgba(20,38,28,0.1)] backdrop-blur-xs">
            <span className="h-2 w-2 rounded-full bg-[#1F5A38]" />
            <span>Délégation : {activeDelegationObj.name}</span>
            <button
              type="button"
              onClick={() => onSelectDelegation(null)}
              aria-label="Afficher toute la Loire-Atlantique"
              className="focus-ring ml-0.5 rounded-full p-0.5 text-[#4B6355] hover:bg-[#E8F3EB] hover:text-[#1F5A38]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 rounded-full border border-[#DDE7DF] bg-white/92 px-3 py-1.5 text-[12px] font-medium text-[#4B6355] shadow-[0_2px_10px_rgba(20,38,28,0.08)] backdrop-blur-xs">
            <span className="h-2 w-2 rounded-full bg-[#2C5E3B]" />
            <span className="truncate">
              {hoveredDelegation
                ? `Filtrer : ${DELEGATIONS.find((d) => d.id === hoveredDelegation)?.name}`
                : 'Cliquez sur une délégation ou un repère'}
            </span>
          </div>
        )}
      </div>

      {/* Top-right Zoom & Reset Controls */}
      <div
        data-map-interactive="true"
        className="pointer-events-auto absolute right-3.5 top-3.5 z-20 flex flex-col overflow-hidden rounded-2xl border border-[#DDE7DF] bg-white/95 shadow-[0_4px_16px_rgba(20,38,28,0.12)] backdrop-blur-xs"
      >
        <button
          type="button"
          onClick={handleZoomIn}
          disabled={zoom >= MAX_ZOOM}
          aria-label="Zoomer sur la carte"
          className="focus-ring flex h-9 w-9 items-center justify-center text-[#14261C] transition-colors hover:bg-[#F7FAF8] hover:text-[#1F5A38] disabled:opacity-40"
        >
          <Plus className="h-4 w-4" />
        </button>
        <span className="h-px w-full bg-[#DDE7DF]" />
        <button
          type="button"
          onClick={handleZoomOut}
          disabled={zoom <= MIN_ZOOM}
          aria-label="Dézoomer la carte"
          className="focus-ring flex h-9 w-9 items-center justify-center text-[#14261C] transition-colors hover:bg-[#F7FAF8] hover:text-[#1F5A38] disabled:opacity-40"
        >
          <Minus className="h-4 w-4" />
        </button>
        {(zoom !== 1 || pan.x !== 0 || pan.y !== 0) && (
          <>
            <span className="h-px w-full bg-[#DDE7DF]" />
            <button
              type="button"
              onClick={handleResetView}
              aria-label="Réinitialiser la vue de la carte"
              title="Réinitialiser la vue"
              className="focus-ring flex h-9 w-9 items-center justify-center text-[#1F5A38] transition-colors hover:bg-[#E8F3EB]"
            >
              <LocateFixed className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {/* Bottom-left Crisp Minimalist km Scale Bar (mirroring assets/map-loire-atlantique-reference.png) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-4 z-10 rounded-lg bg-[#DCECE2]/85 px-2.5 py-1.5 backdrop-blur-[2px]"
      >
        <div
          className="mb-1 flex items-center justify-between text-[10px] font-semibold tracking-tight text-[#14261C]"
          style={{ width: `${scaleBar.width}px` }}
        >
          <span>0</span>
          <span className="text-[9.5px] font-medium text-[#4B6355]">(km)</span>
          <span>{scaleBar.km}</span>
        </div>
        <div
          className="flex h-[6px] overflow-hidden border border-[#14261C] bg-white"
          style={{ width: `${scaleBar.width}px` }}
        >
          <div className="w-1/4 bg-[#14261C]" />
          <div className="w-1/4 bg-white" />
          <div className="w-1/4 bg-[#14261C]" />
          <div className="w-1/4 bg-white" />
        </div>
      </div>
    </div>
  );
};
